/*
姓名：wangjiashi | 学号：24001010410
时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
说明：商品列表页脚本（分类筛选、价格区间、标签、排序、分页、URL 参数同步）
*/

(function () {
  "use strict";

  var wangApi = window.wangApi;
  if (!wangApi) return;

  var state = {
    page: Number(wangApi.param("page") || 1),
    categoryId: wangApi.param("categoryId") || "",
    sort: wangApi.param("sort") || "default",
    hot: wangApi.param("hot") === "1",
    isNew: wangApi.param("isNew") === "1",
    priceMin: "",
    priceMax: ""
  };

  var categoryTree = [];

  function wangSyncUrl() {
    var params = new URLSearchParams();
    if (state.categoryId) params.set("categoryId", state.categoryId);
    if (state.sort !== "default") params.set("sort", state.sort);
    if (state.hot) params.set("hot", "1");
    if (state.isNew) params.set("isNew", "1");
    if (state.page > 1) params.set("page", state.page);
    var query = params.toString();
    history.replaceState(null, "", "list.html" + (query ? "?" + query : ""));
  }

  async function wangLoadCategories() {
    var res = await wangApi.listCategories();
    categoryTree = wangApi.buildTree(res.data || []);
    var box = document.getElementById("wangFilterCats");
    var html = '<button type="button" data-cat="" class="' + (state.categoryId ? "" : "is-active") + '">全部</button>';
    categoryTree.forEach(function (top) {
      html += '<button type="button" data-cat="' + top.wang_id + '" class="' + (String(state.categoryId) === String(top.wang_id) ? "is-active" : "") + '">' + wangApi.escape(top.wang_name) + '</button>';
      top.children.forEach(function (child) {
        html += '<button type="button" data-cat="' + child.wang_id + '" class="' + (String(state.categoryId) === String(child.wang_id) ? "is-active" : "") + '" style="color:#888">' + wangApi.escape(child.wang_name) + '</button>';
      });
    });
    box.innerHTML = html;

    box.addEventListener("click", function (event) {
      var btn = event.target.closest("button[data-cat]");
      if (!btn) return;
      state.categoryId = btn.dataset.cat;
      state.page = 1;
      Array.prototype.forEach.call(box.children, function (b) { b.classList.remove("is-active"); });
      btn.classList.add("is-active");
      wangRenderCrumb();
      wangLoad();
    });
    wangRenderCrumb();
  }

  function wangRenderCrumb() {
    var node = document.getElementById("wangCrumbCat");
    if (!node) return;
    if (!state.categoryId) {
      node.textContent = "";
      return;
    }
    var target = null;
    categoryTree.forEach(function (top) {
      if (String(top.wang_id) === String(state.categoryId)) target = top;
      top.children.forEach(function (child) {
        if (String(child.wang_id) === String(state.categoryId)) target = child;
      });
    });
    node.innerHTML = target ? '<span>/</span><a>' + wangApi.escape(target.wang_name) + '</a>' : "";
  }

  function wangBindPrice() {
    var preset = document.getElementById("wangFilterPrice");
    var ranges = [
      { label: "0-99 元", min: "", max: "99" },
      { label: "100-499 元", min: "100", max: "499" },
      { label: "500-1999 元", min: "500", max: "1999" },
      { label: "2000 元以上", min: "2000", max: "" }
    ];
    preset.innerHTML = ranges.map(function (r, i) {
      return '<button type="button" data-min="' + r.min + '" data-max="' + r.max + '">' + r.label + '</button>';
    }).join("");

    preset.addEventListener("click", function (event) {
      var btn = event.target.closest("button[data-min]");
      if (!btn) return;
      Array.prototype.forEach.call(preset.children, function (b) { b.classList.remove("is-active"); });
      btn.classList.add("is-active");
      state.priceMin = btn.dataset.min;
      state.priceMax = btn.dataset.max;
      document.getElementById("wangPriceMin").value = state.priceMin;
      document.getElementById("wangPriceMax").value = state.priceMax;
      state.page = 1;
      wangLoad();
    });

    document.getElementById("wangPriceApply").addEventListener("click", function () {
      state.priceMin = document.getElementById("wangPriceMin").value.trim();
      state.priceMax = document.getElementById("wangPriceMax").value.trim();
      state.page = 1;
      wangLoad();
    });
  }

  function wangBindTags() {
    var box = document.getElementById("wangFilterTags");
    box.addEventListener("click", function (event) {
      var btn = event.target.closest("button[data-tag]");
      if (!btn) return;
      if (btn.dataset.tag === "hot") state.hot = !state.hot;
      if (btn.dataset.tag === "new") state.isNew = !state.isNew;
      btn.classList.toggle("is-active");
      state.page = 1;
      wangLoad();
    });
    if (state.hot) box.querySelector('[data-tag="hot"]').classList.add("is-active");
    if (state.isNew) box.querySelector('[data-tag="new"]').classList.add("is-active");
  }

  function wangBindSort() {
    var bar = document.getElementById("wangSortBar");
    Array.prototype.forEach.call(bar.querySelectorAll("button[data-sort]"), function (btn) {
      if (btn.dataset.sort === state.sort) btn.classList.add("is-active");
      else btn.classList.remove("is-active");
    });
    bar.addEventListener("click", function (event) {
      var btn = event.target.closest("button[data-sort]");
      if (!btn) return;
      state.sort = btn.dataset.sort;
      state.page = 1;
      wangBindSortState(bar, state.sort);
      wangLoad();
    });
  }

  function wangBindSortState(bar, sort) {
    Array.prototype.forEach.call(bar.querySelectorAll("button[data-sort]"), function (btn) {
      btn.classList.toggle("is-active", btn.dataset.sort === sort);
    });
  }

  async function wangLoad() {
    var grid = document.getElementById("wangListGrid");
    wangSkeletonGrid(grid, 10);
    wangSyncUrl();

    var res = await wangApi.listGoods({
      page: state.page,
      size: 15,
      categoryId: state.categoryId || null,
      sort: state.sort,
      keyword: "",
      hot: state.hot,
      isNew: state.isNew,
      priceMin: state.priceMin,
      priceMax: state.priceMax
    });

    var data = res.data;
    var list = data.list || [];
    document.getElementById("wangSortInfo").textContent = "共 " + data.total + " 件商品";

    if (!list.length) {
      grid.innerHTML = '<div class="wang-empty" style="grid-column:1/-1"><i class="bi bi-inbox"></i>该条件下暂无商品，换个筛选试试</div>';
      document.getElementById("wangListPagination").innerHTML = "";
      return;
    }

    grid.innerHTML = list.map(wangGoodsCard).join("");
    wangRenderPagination(document.getElementById("wangListPagination"), data.page, data.pages, function (page) {
      state.page = page;
      wangLoad();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    wangLoadCategories();
    wangBindPrice();
    wangBindTags();
    wangBindSort();
    wangLoad();
  });
})();
