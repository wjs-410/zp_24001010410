/*
姓名：wangjiashi | 学号：24001010410
时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
说明：后台分类管理脚本（列表、搜索、层级筛选、分页、新增、编辑、删除）
*/

(function () {
  "use strict";

  var wangApi = window.wangApi;
  if (!wangApi) return;

  var wangState = { page: 1, keyword: "", level: "" };
  var wangAll = [];

  function wangNameOf(id) {
    var hit = wangAll.find(function (item) { return item.wang_id === id; });
    return hit ? hit.wang_name : "—";
  }

  async function wangLoadAll() {
    var res = await wangApi.listCategories();
    wangAll = res.data || [];
  }

  async function wangLoadList() {
    var tbody = document.getElementById("wangCatTbody");
    tbody.innerHTML = '<tr><td colspan="8" style="text-align:center;color:#999">加载中…</td></tr>';
    var eq = {};
    if (wangState.level) eq.wang_level = Number(wangState.level);

    var res = await wangApi.adminList("wang_category", {
      page: wangState.page,
      size: 10,
      keyword: wangState.keyword,
      keywordField: "wang_name",
      eq: eq,
      orderField: "wang_sort",
      ascending: true
    });
    var data = res.data;
    var list = data.list || [];
    document.getElementById("wangCatEmpty").classList.toggle("wang-hidden", list.length > 0);
    await wangLoadAll();

    tbody.innerHTML = list.map(function (cat) {
      return (
        "<tr>" +
          "<td>" + cat.wang_id + "</td>" +
          "<td><i class='bi " + wangApi.escape(cat.wang_icon) + "'></i> " + wangApi.escape(cat.wang_name) + "</td>" +
          "<td>" + wangApi.escape(cat.wang_parent_id ? wangNameOf(cat.wang_parent_id) : "顶级分类") + "</td>" +
          "<td>" + (cat.wang_level === 1 ? "一级" : "二级") + "</td>" +
          "<td>" + cat.wang_sort + "</td>" +
          "<td><code>" + wangApi.escape(cat.wang_icon) + "</code></td>" +
          "<td>" + new Date(cat.wang_created_at).toLocaleDateString("zh-CN") + "</td>" +
          '<td><div class="wang-admin-actions">' +
            '<button type="button" data-edit="' + cat.wang_id + '">编辑</button>' +
            '<button type="button" class="is-danger" data-delete="' + cat.wang_id + '">删除</button>' +
          "</div></td>" +
        "</tr>"
      );
    }).join("");

    window.wangAdmin.pagination(document.getElementById("wangCatPagination"), data.page, data.pages, function (page) {
      wangState.page = page;
      wangLoadList();
    });

    tbody.onclick = async function (event) {
      var editBtn = event.target.closest("[data-edit]");
      var delBtn = event.target.closest("[data-delete]");
      var btn = editBtn || delBtn;
      if (!btn) return;
      var id = Number(btn.dataset.edit || btn.dataset.delete);
      var cat = list.find(function (item) { return item.wang_id === id; });

      if (editBtn) return wangOpenForm(cat);
      if (!window.wangAdmin.confirm("确定删除分类「" + cat.wang_name + "」吗？")) return;
      var resDel = await wangApi.adminDelete("wang_category", id);
      window.wangToast(resDel.message, resDel.code === 0 ? "success" : "error");
      if (resDel.code === 0) wangLoadList();
    };
  }

  function wangOpenForm(cat) {
    var isEdit = !!cat;
    var item = cat || { wang_name: "", wang_parent_id: "", wang_level: 1, wang_sort: 0, wang_icon: "bi-grid" };
    var firsts = wangAll.filter(function (row) { return row.wang_level === 1; });

    var body =
      '<div class="wang-admin-form-grid">' +
        '<div class="wang-field is-full"><label>分类名称 *</label><input class="wang-input" id="c_name" value="' + wangApi.escape(item.wang_name) + '" /></div>' +
        '<div class="wang-field"><label>上级分类</label><select class="wang-select" id="c_parent">' +
          '<option value="">顶级分类（一级）</option>' +
          firsts.map(function (row) {
            return '<option value="' + row.wang_id + '"' + (String(item.wang_parent_id) === String(row.wang_id) ? " selected" : "") + ">" + wangApi.escape(row.wang_name) + "</option>";
          }).join("") +
        "</select></div>" +
        '<div class="wang-field"><label>排序值</label><input class="wang-input" type="number" id="c_sort" value="' + item.wang_sort + '" /></div>' +
        '<div class="wang-field is-full"><label>图标类名（bootstrap-icons）</label><input class="wang-input" id="c_icon" value="' + wangApi.escape(item.wang_icon) + '" /></div>' +
      "</div>";

    window.wangAdmin.openModal(isEdit ? "编辑分类" : "新增分类", body, async function (mask) {
      var name = mask.querySelector("#c_name").value.trim();
      var parent = mask.querySelector("#c_parent").value;
      if (!name) {
        window.wangToast("分类名称不能为空", "error");
        return false;
      }
      var payload = {
        wang_name: name,
        wang_parent_id: parent ? Number(parent) : null,
        wang_level: parent ? 2 : 1,
        wang_sort: Number(mask.querySelector("#c_sort").value) || 0,
        wang_icon: mask.querySelector("#c_icon").value.trim() || "bi-grid"
      };
      var res = isEdit
        ? await wangApi.adminUpdate("wang_category", item.wang_id, payload)
        : await wangApi.adminInsert("wang_category", payload);
      window.wangToast(res.message, res.code === 0 ? "success" : "error");
      if (res.code === 0) wangLoadList();
      return res.code === 0;
    });
  }

  function wangBind() {
    document.getElementById("wangCatSearch").onclick = function () {
      wangState.keyword = document.getElementById("wangCatKeyword").value.trim();
      wangState.level = document.getElementById("wangCatLevel").value;
      wangState.page = 1;
      wangLoadList();
    };
    document.getElementById("wangCatReset").onclick = function () {
      document.getElementById("wangCatKeyword").value = "";
      document.getElementById("wangCatLevel").value = "";
      wangState = { page: 1, keyword: "", level: "" };
      wangLoadList();
    };
    document.getElementById("wangCatAdd").onclick = function () { wangOpenForm(null); };
  }

  document.addEventListener("DOMContentLoaded", async function () {
    var profile = await window.wangAdmin.init("admin_category.html");
    if (!profile) return;
    wangBind();
    await wangLoadAll();
    wangLoadList();
  });
})();
