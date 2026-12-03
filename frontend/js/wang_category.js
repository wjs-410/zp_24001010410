/*
姓名：wangjiashi | 学号：24001010410
时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
说明：商品分类页脚本（左侧分类树、右侧商品、分类与父级联动、排序分页）
*/

(function () {
  "use strict";

  var wangApi = window.wangApi;
  if (!wangApi) return;

  var wangTreeData = [];
  var wangState = {
    categoryId: wangApi.param("categoryId") || "",
    sort: wangApi.param("sort") || "default",
    page: Number(wangApi.param("page") || 1)
  };

  function wangFindCategory(id) {
    var found = null;
    wangTreeData.forEach(function (top) {
      if (String(top.wang_id) === String(id)) found = { node: top, parent: null };
      top.children.forEach(function (child) {
        if (String(child.wang_id) === String(id)) found = { node: child, parent: top };
      });
    });
    return found;
  }

  function wangCategoryIds() {
    if (!wangState.categoryId) return null;
    var found = wangFindCategory(wangState.categoryId);
    if (!found) return null;
    if (found.parent) return [found.node.wang_id];
    return [found.node.wang_id].concat(found.node.children.map(function (c) { return c.wang_id; }));
  }

  async function wangLoadTree() {
    var res = await wangApi.listCategories();
    wangTreeData = wangApi.buildTree(res.data || []);
    var box = document.getElementById("wangTree");
    var html = '<div class="wang-tree-group"><a href="category.html" class="' + (wangState.categoryId ? "" : "is-active") + '"><i class="bi bi-grid-3x3-gap"></i>全部商品</a></div>';
    wangTreeData.forEach(function (top) {
      var topActive = String(top.wang_id) === String(wangState.categoryId);
      html += '<div class="wang-tree-group">' +
        '<a href="category.html?categoryId=' + top.wang_id + '" class="' + (topActive ? "is-active" : "") + '">' +
        '<i class="bi ' + wangApi.escape(top.wang_icon) + '"></i>' + wangApi.escape(top.wang_name) + '</a>' +
        '<div class="wang-tree-children">' +
        top.children.map(function (child) {
          var active = String(child.wang_id) === String(wangState.categoryId);
          return '<a href="category.html?categoryId=' + child.wang_id + '" class="' + (active ? "is-active" : "") + '">' + wangApi.escape(child.wang_name) + '</a>';
        }).join("") +
        '</div></div>';
    });
    box.innerHTML = html;

    var found = wangState.categoryId ? wangFindCategory(wangState.categoryId) : null;
    document.getElementById("wangCategoryCrumb").innerHTML = found ? '<span>/</span><a>' + wangApi.escape(found.node.wang_name) + '</a>' : "";
  }

  async function wangLoadGoods() {
    var grid = document.getElementById("wangCategoryGrid");
    wangSkeletonGrid(grid, 8);
    var ids = wangCategoryIds();
    var res = await wangApi.listGoods({
      page: wangState.page,
      size: 12,
      categoryIds: ids,
      sort: wangState.sort
    });
    var data = res.data;
    var list = data.list || [];
    document.getElementById("wangCategoryInfo").textContent = "共 " + data.total + " 件商品";

    if (!list.length) {
      grid.innerHTML = '<div class="wang-empty" style="grid-column:1/-1"><i class="bi bi-inbox"></i>该分类下暂无商品</div>';
      document.getElementById("wangCategoryPagination").innerHTML = "";
      return;
    }
    grid.innerHTML = list.map(wangGoodsCard).join("");
    wangRenderPagination(document.getElementById("wangCategoryPagination"), data.page, data.pages, function (page) {
      var params = new URLSearchParams();
      if (wangState.categoryId) params.set("categoryId", wangState.categoryId);
      if (wangState.sort !== "default") params.set("sort", wangState.sort);
      params.set("page", page);
      window.location.href = "category.html?" + params.toString();
    });
  }

  function wangBindSort() {
    var bar = document.getElementById("wangCategorySort");
    Array.prototype.forEach.call(bar.querySelectorAll("button[data-sort]"), function (btn) {
      btn.classList.toggle("is-active", btn.dataset.sort === wangState.sort);
    });
    bar.onclick = function (event) {
      var btn = event.target.closest("button[data-sort]");
      if (!btn) return;
      wangState.sort = btn.dataset.sort;
      wangState.page = 1;
      Array.prototype.forEach.call(bar.querySelectorAll("button[data-sort]"), function (item) {
        item.classList.remove("is-active");
      });
      btn.classList.add("is-active");
      wangLoadGoods();
    };
  }

  document.addEventListener("DOMContentLoaded", async function () {
    wangBindSort();
    await wangLoadTree();
    wangLoadGoods();
  });
})();
