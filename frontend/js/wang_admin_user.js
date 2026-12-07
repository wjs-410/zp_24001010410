/*
姓名：wangjiashi | 学号：24001010410
时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
说明：后台用户管理脚本（列表、搜索、角色筛选、分页、编辑资料与角色、删除）
*/

(function () {
  "use strict";

  var wangApi = window.wangApi;
  if (!wangApi) return;

  var wangState = { page: 1, keyword: "", role: "" };

  async function wangLoadList() {
    var tbody = document.getElementById("wangUserTbody");
    tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;color:#999">加载中…</td></tr>';
    var eq = {};
    if (wangState.role) eq.wang_role = wangState.role;

    var res = await wangApi.adminList("wang_profile", {
      page: wangState.page,
      size: 10,
      keyword: wangState.keyword,
      keywordField: "wang_username",
      eq: eq,
      orderField: "wang_created_at",
      ascending: false
    });
    var data = res.data;
    var list = data.list || [];
    document.getElementById("wangUserEmpty").classList.toggle("wang-hidden", list.length > 0);

    tbody.innerHTML = list.map(function (user) {
      return (
        "<tr>" +
          "<td>" + user.wang_id + "</td>" +
          "<td>" + wangApi.escape(user.wang_username) + "</td>" +
          "<td>" + wangApi.escape(user.wang_nickname || "—") + "</td>" +
          "<td>" + wangApi.escape(user.wang_phone || "—") + "</td>" +
          '<td><span class="wang-badge ' + (user.wang_role === "admin" ? "wang-badge-admin" : "") + '">' + (user.wang_role === "admin" ? "管理员" : "普通用户") + "</span></td>" +
          "<td>" + new Date(user.wang_created_at).toLocaleDateString("zh-CN") + "</td>" +
          '<td><div class="wang-admin-actions">' +
            '<button type="button" data-edit="' + user.wang_id + '">编辑</button>' +
            '<button type="button" class="is-danger" data-delete="' + user.wang_id + '">删除</button>' +
          "</div></td>" +
        "</tr>"
      );
    }).join("");

    window.wangAdmin.pagination(document.getElementById("wangUserPagination"), data.page, data.pages, function (page) {
      wangState.page = page;
      wangLoadList();
    });

    tbody.onclick = async function (event) {
      var editBtn = event.target.closest("[data-edit]");
      var delBtn = event.target.closest("[data-delete]");
      var btn = editBtn || delBtn;
      if (!btn) return;
      var id = Number(btn.dataset.edit || btn.dataset.delete);
      var user = list.find(function (item) { return item.wang_id === id; });

      if (editBtn) return wangOpenForm(user);
      if (user.wang_role === "admin") {
        window.wangToast("管理员账号不允许在后台删除", "error");
        return;
      }
      if (!window.wangAdmin.confirm("确定删除用户「" + user.wang_username + "」的资料吗？该操作不可恢复。")) return;
      var resDel = await wangApi.adminDelete("wang_profile", id);
      window.wangToast(resDel.message, resDel.code === 0 ? "success" : "error");
      if (resDel.code === 0) wangLoadList();
    };
  }

  function wangOpenForm(user) {
    var isEdit = !!user;
    var item = user || { wang_username: "", wang_nickname: "", wang_phone: "", wang_role: "user" };

    var body =
      '<div class="wang-admin-form-grid">' +
        '<div class="wang-field"><label>用户名 *</label><input class="wang-input" id="u_name" value="' + wangApi.escape(item.wang_username) + '" ' + (isEdit ? "disabled" : "") + " /></div>" +
        '<div class="wang-field"><label>昵称</label><input class="wang-input" id="u_nick" value="' + wangApi.escape(item.wang_nickname) + '" /></div>' +
        '<div class="wang-field"><label>手机号</label><input class="wang-input" id="u_phone" value="' + wangApi.escape(item.wang_phone) + '" maxlength="11" /></div>' +
        '<div class="wang-field"><label>角色</label><select class="wang-select" id="u_role">' +
          '<option value="user"' + (item.wang_role === "user" ? " selected" : "") + ">普通用户</option>" +
          '<option value="admin"' + (item.wang_role === "admin" ? " selected" : "") + ">管理员</option>" +
        "</select></div>" +
      "</div>";

    window.wangAdmin.openModal(isEdit ? "编辑用户资料" : "新增用户资料", body, async function (mask) {
      var phone = mask.querySelector("#u_phone").value.trim();
      if (phone && !/^1[3-9]\d{9}$/.test(phone)) {
        window.wangToast("手机号格式不正确", "error");
        return false;
      }
      var payload = {
        wang_nickname: mask.querySelector("#u_nick").value.trim(),
        wang_phone: phone,
        wang_role: mask.querySelector("#u_role").value
      };
      if (!isEdit) {
        payload.wang_username = mask.querySelector("#u_name").value.trim();
        if (!payload.wang_username) {
          window.wangToast("用户名不能为空", "error");
          return false;
        }
      }
      var res = isEdit
        ? await wangApi.adminUpdate("wang_profile", item.wang_id, payload)
        : await wangApi.adminInsert("wang_profile", payload);
      window.wangToast(res.message, res.code === 0 ? "success" : "error");
      if (res.code === 0) wangLoadList();
      return res.code === 0;
    });
  }

  function wangBind() {
    document.getElementById("wangUserSearch").onclick = function () {
      wangState.keyword = document.getElementById("wangUserKeyword").value.trim();
      wangState.role = document.getElementById("wangUserRole").value;
      wangState.page = 1;
      wangLoadList();
    };
    document.getElementById("wangUserReset").onclick = function () {
      document.getElementById("wangUserKeyword").value = "";
      document.getElementById("wangUserRole").value = "";
      wangState = { page: 1, keyword: "", role: "" };
      wangLoadList();
    };
    document.getElementById("wangUserAdd").onclick = function () { wangOpenForm(null); };
  }

  document.addEventListener("DOMContentLoaded", async function () {
    var profile = await window.wangAdmin.init("admin_user.html");
    if (!profile) return;
    wangBind();
    wangLoadList();
  });
})();
