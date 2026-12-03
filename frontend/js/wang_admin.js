/*
姓名：wangjiashi | 学号：24001010410
时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
说明：后台公共脚本（侧边栏渲染、鉴权守卫、弹窗、分页、状态切换）
*/

(function () {
  "use strict";

  var wangApi = window.wangApi;
  if (!wangApi) return;

  var wangMenu = [
    { href: "admin.html", icon: "bi-speedometer2", text: "数据仪表盘" },
    { href: "admin_goods.html", icon: "bi-box-seam", text: "商品管理" },
    { href: "admin_category.html", icon: "bi-diagram-3", text: "分类管理" },
    { href: "admin_user.html", icon: "bi-people", text: "用户管理" }
  ];

  if (!window.wangToast) {
    window.wangToast = function (message, type) {
      var wrap = document.querySelector(".wang-toast-wrap");
      if (!wrap) {
        wrap = document.createElement("div");
        wrap.className = "wang-toast-wrap";
        document.body.appendChild(wrap);
      }
      var item = document.createElement("div");
      item.className = "wang-toast" + (type ? " is-" + type : "");
      item.textContent = message;
      wrap.appendChild(item);
      setTimeout(function () { item.remove(); }, 2200);
    };
  }

  function wangCurrentPage() {
    return window.location.pathname.split("/").pop() || "admin.html";
  }

  function wangRenderSidebar(activePage) {
    var side = document.querySelector(".wang-admin-side");
    if (!side) return;
    var page = activePage || wangCurrentPage();
    side.innerHTML =
      '<div class="wang-admin-brand">京选<span>后台</span></div>' +
      '<nav class="wang-admin-menu">' +
        '<div class="wang-admin-menu-title">商城管理</div>' +
        wangMenu.map(function (item) {
          return '<a href="' + item.href + '" class="' + (item.href === page ? "is-active" : "") + '">' +
            '<i class="bi ' + item.icon + '"></i>' + item.text + '</a>';
        }).join("") +
        '<div class="wang-admin-menu-title">快捷入口</div>' +
        '<a href="index.html"><i class="bi bi-shop"></i>返回前台首页</a>' +
        '<a href="javascript:void(0)" id="wangAdminLogout"><i class="bi bi-box-arrow-right"></i>退出登录</a>' +
      '</nav>';
  }

  async function wangGuardAdmin() {
    var profile = await wangApi.requireAdmin();
    if (!profile) return null;
    var topUser = document.querySelector(".wang-admin-user");
    if (topUser) {
      topUser.innerHTML = '<i class="bi bi-person-circle" style="font-size:28px;color:#e1251b"></i>' +
        '<div><strong>' + wangApi.escape(profile.wang_nickname || profile.wang_username) + '</strong>' +
        '<span>管理员</span></div>';
    }
    return profile;
  }

  async function wangInitAdmin(activePage) {
    wangRenderSidebar(activePage);
    var profile = await wangGuardAdmin();
    if (!profile) return null;

    var logout = document.getElementById("wangAdminLogout");
    if (logout) {
      logout.addEventListener("click", async function () {
        await wangApi.signOut();
        window.location.href = "admin_login.html";
      });
    }
    return profile;
  }

  /* ---------------- 弹窗 ---------------- */
  function wangOpenModal(title, bodyHtml, onConfirm) {
    wangCloseModal();
    var mask = document.createElement("div");
    mask.className = "wang-modal-mask wang-admin-modal";
    mask.innerHTML =
      '<div class="wang-modal">' +
        '<div class="wang-modal-head"><h3>' + wangApi.escape(title) + '</h3>' +
          '<button class="wang-modal-close" type="button"><i class="bi bi-x-lg"></i></button></div>' +
        '<div class="wang-modal-body">' + bodyHtml + '</div>' +
        '<div class="wang-modal-foot">' +
          '<button class="wang-btn" type="button" data-cancel>取消</button>' +
          '<button class="wang-btn wang-btn-primary" type="button" data-confirm>保存</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(mask);

    function close() { mask.remove(); }
    mask.querySelector(".wang-modal-close").addEventListener("click", close);
    mask.querySelector("[data-cancel]").addEventListener("click", close);
    mask.addEventListener("click", function (event) {
      if (event.target === mask) close();
    });
    mask.querySelector("[data-confirm]").addEventListener("click", async function () {
      var btn = mask.querySelector("[data-confirm]");
      btn.disabled = true;
      btn.textContent = "保存中…";
      var ok = await onConfirm(mask);
      btn.disabled = false;
      btn.textContent = "保存";
      if (ok) close();
    });
    return mask;
  }

  function wangCloseModal() {
    var exist = document.querySelector(".wang-modal-mask");
    if (exist) exist.remove();
  }

  function wangConfirm(message) {
    return window.confirm(message);
  }

  /* ---------------- 后台分页 ---------------- */
  function wangAdminPagination(container, page, pages, onChange) {
    if (!container) return;
    var html = '<button class="wang-page-btn" data-page="' + (page - 1) + '" ' + (page <= 1 ? "disabled" : "") + '>上一页</button>';
    var start = Math.max(1, page - 2);
    var end = Math.min(pages, start + 4);
    start = Math.max(1, end - 4);
    for (var i = start; i <= end; i++) {
      html += '<button class="wang-page-btn' + (i === page ? " is-active" : "") + '" data-page="' + i + '">' + i + '</button>';
    }
    html += '<button class="wang-page-btn" data-page="' + (page + 1) + '" ' + (page >= pages ? "disabled" : "") + '>下一页</button>';
    html += '<span class="wang-page-info">共 ' + pages + ' 页</span>';
    container.innerHTML = html;
    container.querySelectorAll(".wang-page-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var target = Number(btn.dataset.page);
        if (!btn.disabled && target !== page) onChange(target);
      });
    });
  }

  window.wangAdmin = {
    init: wangInitAdmin,
    openModal: wangOpenModal,
    closeModal: wangCloseModal,
    confirm: wangConfirm,
    pagination: wangAdminPagination
  };
})();
