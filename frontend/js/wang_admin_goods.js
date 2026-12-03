/*
姓名：wangjiashi | 学号：24001010410
时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
说明：后台商品管理脚本（列表、搜索、分类与状态筛选、分页、新增、编辑、删除、上下架）
*/

(function () {
  "use strict";

  var wangApi = window.wangApi;
  if (!wangApi) return;

  var wangState = { page: 1, keyword: "", categoryId: "", status: "" };
  var wangCategories = [];

  function wangOptions(selected) {
    var html = '<option value="">请选择分类</option>';
    wangCategories.forEach(function (cat) {
      var prefix = cat.wang_level === 2 ? "　└ " : "";
      html += '<option value="' + cat.wang_id + '"' + (String(selected) === String(cat.wang_id) ? " selected" : "") + ">" + prefix + wangApi.escape(cat.wang_name) + "</option>";
    });
    return html;
  }

  async function wangLoadCategories() {
    var res = await wangApi.listCategories();
    wangCategories = res.data || [];
    var select = document.getElementById("wangGoodsCategory");
    select.innerHTML = '<option value="">全部分类</option>' + wangCategories.map(function (cat) {
      return '<option value="' + cat.wang_id + '">' + (cat.wang_level === 2 ? "　└ " : "") + wangApi.escape(cat.wang_name) + "</option>";
    }).join("");
  }

  async function wangLoadList() {
    var tbody = document.getElementById("wangGoodsTbody");
    tbody.innerHTML = '<tr><td colspan="9" style="text-align:center;color:#999">加载中…</td></tr>';
    var eq = {};
    if (wangState.categoryId) eq.wang_category_id = wangState.categoryId;
    if (wangState.status) eq.wang_status = wangState.status;

    var res = await wangApi.adminList("wang_goods", {
      page: wangState.page,
      size: 10,
      keyword: wangState.keyword,
      keywordField: "wang_title",
      eq: eq,
      select: "*,wang_category(wang_name)",
      orderField: "wang_id",
      ascending: false
    });
    var data = res.data;
    var list = data.list || [];
    document.getElementById("wangGoodsEmpty").classList.toggle("wang-hidden", list.length > 0);

    tbody.innerHTML = list.map(function (goods) {
      return (
        "<tr>" +
          "<td>" + goods.wang_id + "</td>" +
          '<td><img class="wang-thumb" src="' + wangApi.escape(goods.wang_cover) + '" alt="" /></td>' +
          '<td style="max-width:280px"><div style="font-weight:600">' + wangApi.escape(goods.wang_title) + "</div>" +
            '<div class="wang-muted" style="font-size:12px">' + wangApi.escape(goods.wang_subtitle || "") + "</div></td>" +
          "<td>" + wangApi.escape(goods.wang_category ? goods.wang_category.wang_name : "—") + "</td>" +
          '<td class="wang-red">¥' + wangApi.money(goods.wang_price) + "</td>" +
          "<td>" + goods.wang_stock + "</td>" +
          "<td>" + goods.wang_sales + "</td>" +
          '<td><span class="wang-badge ' + (goods.wang_status === "on" ? "wang-badge-on" : "wang-badge-off") + '">' + (goods.wang_status === "on" ? "在售" : "已下架") + "</span></td>" +
          '<td><div class="wang-admin-actions">' +
            '<button type="button" data-edit="' + goods.wang_id + '">编辑</button>' +
            '<button type="button" data-toggle="' + goods.wang_id + '">' + (goods.wang_status === "on" ? "下架" : "上架") + "</button>" +
            '<button type="button" class="is-danger" data-delete="' + goods.wang_id + '">删除</button>' +
          "</div></td>" +
        "</tr>"
      );
    }).join("");

    window.wangAdmin.pagination(document.getElementById("wangGoodsPagination"), data.page, data.pages, function (page) {
      wangState.page = page;
      wangLoadList();
    });

    tbody.onclick = async function (event) {
      var editBtn = event.target.closest("[data-edit]");
      var delBtn = event.target.closest("[data-delete]");
      var toggleBtn = event.target.closest("[data-toggle]");
      var btn = editBtn || delBtn || toggleBtn;
      if (!btn) return;
      var id = Number(btn.dataset.edit || btn.dataset.delete || btn.dataset.toggle || 0);
      if (!id) return;

      var goods = list.find(function (item) { return item.wang_id === id; });
      if (editBtn) return wangOpenForm(goods);
      if (toggleBtn) {
        var nextStatus = goods.wang_status === "on" ? "off" : "on";
        var resToggle = await wangApi.adminUpdate("wang_goods", id, { wang_status: nextStatus });
        window.wangToast(resToggle.message, resToggle.code === 0 ? "success" : "error");
        if (resToggle.code === 0) wangLoadList();
        return;
      }
      if (delBtn) {
        if (!window.wangAdmin.confirm("确定删除商品「" + goods.wang_title + "」吗？该操作不可恢复。")) return;
        var resDel = await wangApi.adminDelete("wang_goods", id);
        window.wangToast(resDel.message, resDel.code === 0 ? "success" : "error");
        if (resDel.code === 0) wangLoadList();
      }
    };
  }

  function wangOpenForm(goods) {
    var isEdit = !!goods;
    var item = goods || {
      wang_title: "", wang_subtitle: "", wang_category_id: "", wang_price: "", wang_original_price: "",
      wang_stock: 0, wang_sales: 0, wang_cover: "images/goods/g01.jpg", wang_images: [], wang_description: "",
      wang_tags: [], wang_is_hot: false, wang_is_new: false, wang_status: "on"
    };

    var body =
      '<div class="wang-admin-form-grid">' +
        '<div class="wang-field is-full"><label>商品标题 *</label><input class="wang-input" id="f_title" value="' + wangApi.escape(item.wang_title) + '" /></div>' +
        '<div class="wang-field is-full"><label>副标题</label><input class="wang-input" id="f_subtitle" value="' + wangApi.escape(item.wang_subtitle) + '" /></div>' +
        '<div class="wang-field"><label>所属分类 *</label><select class="wang-select" id="f_category">' + wangOptions(item.wang_category_id) + "</select></div>" +
        '<div class="wang-field"><label>状态</label><select class="wang-select" id="f_status">' +
          '<option value="on"' + (item.wang_status === "on" ? " selected" : "") + ">在售</option>" +
          '<option value="off"' + (item.wang_status === "off" ? " selected" : "") + ">已下架</option></select></div>" +
        '<div class="wang-field"><label>售价（元）*</label><input class="wang-input" type="number" id="f_price" value="' + item.wang_price + '" /></div>' +
        '<div class="wang-field"><label>市场价（元）</label><input class="wang-input" type="number" id="f_original" value="' + item.wang_original_price + '" /></div>' +
        '<div class="wang-field"><label>库存</label><input class="wang-input" type="number" id="f_stock" value="' + item.wang_stock + '" /></div>' +
        '<div class="wang-field"><label>销量</label><input class="wang-input" type="number" id="f_sales" value="' + item.wang_sales + '" /></div>' +
        '<div class="wang-field is-full"><label>封面图路径</label><input class="wang-input" id="f_cover" value="' + wangApi.escape(item.wang_cover) + '" /></div>' +
        '<div class="wang-field is-full"><label>标签（英文逗号分隔）</label><input class="wang-input" id="f_tags" value="' + wangApi.escape((item.wang_tags || []).join(",")) + '" /></div>' +
        '<div class="wang-field is-full"><label>商品描述</label><textarea class="wang-textarea" id="f_desc">' + wangApi.escape(item.wang_description) + "</textarea></div>" +
        '<div class="wang-field is-full" style="display:flex;gap:20px">' +
          '<label class="wang-check"><input type="checkbox" id="f_hot"' + (item.wang_is_hot ? " checked" : "") + " /> 热销</label>" +
          '<label class="wang-check"><input type="checkbox" id="f_new"' + (item.wang_is_new ? " checked" : "") + " /> 新品</label>" +
        "</div>" +
      "</div>";

    window.wangAdmin.openModal(isEdit ? "编辑商品" : "新增商品", body, async function (mask) {
      var payload = {
        wang_title: mask.querySelector("#f_title").value.trim(),
        wang_subtitle: mask.querySelector("#f_subtitle").value.trim(),
        wang_category_id: Number(mask.querySelector("#f_category").value) || null,
        wang_price: Number(mask.querySelector("#f_price").value) || 0,
        wang_original_price: Number(mask.querySelector("#f_original").value) || 0,
        wang_stock: Number(mask.querySelector("#f_stock").value) || 0,
        wang_sales: Number(mask.querySelector("#f_sales").value) || 0,
        wang_cover: mask.querySelector("#f_cover").value.trim(),
        wang_description: mask.querySelector("#f_desc").value.trim(),
        wang_tags: mask.querySelector("#f_tags").value.split(",").map(function (t) { return t.trim(); }).filter(Boolean),
        wang_is_hot: mask.querySelector("#f_hot").checked,
        wang_is_new: mask.querySelector("#f_new").checked,
        wang_status: mask.querySelector("#f_status").value
      };
      if (!payload.wang_title) {
        window.wangToast("商品标题不能为空", "error");
        return false;
      }
      if (!payload.wang_category_id) {
        window.wangToast("请选择商品分类", "error");
        return false;
      }
      if (!payload.wang_images.length) payload.wang_images = payload.wang_cover ? [payload.wang_cover] : [];

      var res = isEdit
        ? await wangApi.adminUpdate("wang_goods", item.wang_id, payload)
        : await wangApi.adminInsert("wang_goods", payload);

      window.wangToast(res.message, res.code === 0 ? "success" : "error");
      if (res.code === 0) wangLoadList();
      return res.code === 0;
    });
  }

  function wangBind() {
    document.getElementById("wangGoodsSearch").onclick = function () {
      wangState.keyword = document.getElementById("wangGoodsKeyword").value.trim();
      wangState.categoryId = document.getElementById("wangGoodsCategory").value;
      wangState.status = document.getElementById("wangGoodsStatus").value;
      wangState.page = 1;
      wangLoadList();
    };
    document.getElementById("wangGoodsReset").onclick = function () {
      document.getElementById("wangGoodsKeyword").value = "";
      document.getElementById("wangGoodsCategory").value = "";
      document.getElementById("wangGoodsStatus").value = "";
      wangState = { page: 1, keyword: "", categoryId: "", status: "" };
      wangLoadList();
    };
    document.getElementById("wangGoodsKeyword").addEventListener("keydown", function (event) {
      if (event.key === "Enter") document.getElementById("wangGoodsSearch").click();
    });
    document.getElementById("wangGoodsAdd").onclick = function () { wangOpenForm(null); };
  }

  document.addEventListener("DOMContentLoaded", async function () {
    var profile = await window.wangAdmin.init("admin_goods.html");
    if (!profile) return;
    wangBind();
    await wangLoadCategories();
    wangLoadList();
  });
})();
