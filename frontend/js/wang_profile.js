/*
姓名：wangjiashi | 学号：24001010410
时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
说明：个人中心脚本（资料展示与修改、购物车/收藏统计、最近浏览、退出登录）
*/

(function () {
  "use strict";

  var wangApi = window.wangApi;
  if (!wangApi) return;

  var wangProfile = null;

  function wangShowLoginTip() {
    document.getElementById("wangProfileLayout").classList.add("wang-hidden");
    var box = document.getElementById("wangProfileEmpty");
    box.classList.remove("wang-hidden");
    box.innerHTML =
      '<div class="wang-login-tip">' +
        '<i class="bi bi-person-lock"></i>' +
        "<h3>请先登录</h3>" +
        "<p>登录后可管理个人资料、购物车和收藏</p>" +
        '<a class="wang-btn wang-btn-primary" href="login.html?redirect=profile.html">立即登录</a>' +
        '<a class="wang-btn" style="margin-left:10px" href="register.html">免费注册</a>' +
      "</div>";
  }

  async function wangLoadProfile() {
    var user = await wangApi.getUser();
    if (!user) {
      wangShowLoginTip();
      return;
    }
    wangProfile = await wangApi.getProfile(true);
    if (!wangProfile) {
      wangShowLoginTip();
      return;
    }

    document.getElementById("wangProfileName").textContent = wangProfile.wang_nickname || wangProfile.wang_username;
    document.getElementById("wangProfileEmail").textContent = user.email || "";
    document.getElementById("wangProfileUsername").value = wangProfile.wang_username;
    document.getElementById("wangProfileNickname").value = wangProfile.wang_nickname || "";
    document.getElementById("wangProfilePhone").value = wangProfile.wang_phone || "";
    document.getElementById("wangProfileRole").value = wangProfile.wang_role === "admin" ? "管理员" : "普通用户";

    if (wangProfile.wang_avatar) {
      document.getElementById("wangProfileAvatar").innerHTML = '<img src="' + wangApi.escape(wangProfile.wang_avatar) + '" alt="头像" />';
    }

    var cart = await wangApi.countCart();
    var fav = await wangApi.countFavorite();
    document.getElementById("wangProfileCart").textContent = cart;
    document.getElementById("wangProfileFav").textContent = fav;

    wangLoadHistory();
  }

  async function wangLoadHistory() {
    var grid = document.getElementById("wangHistoryGrid");
    var ids = [];
    try {
      ids = JSON.parse(localStorage.getItem("wang_view_history") || "[]");
    } catch (err) {
      ids = [];
    }
    if (!ids.length) {
      grid.innerHTML = '<div class="wang-empty" style="grid-column:1/-1"><i class="bi bi-clock"></i>暂无浏览记录</div>';
      return;
    }
    var rows = [];
    for (var i = 0; i < Math.min(4, ids.length); i++) {
      var res = await wangApi.getGoods(ids[i]);
      if (res.data) rows.push(res.data);
    }
    grid.innerHTML = rows.length
      ? rows.map(wangGoodsCard).join("")
      : '<div class="wang-empty" style="grid-column:1/-1"><i class="bi bi-clock"></i>暂无浏览记录</div>';
  }

  function wangBind() {
    document.getElementById("wangProfileForm").addEventListener("submit", async function (event) {
      event.preventDefault();
      if (!wangProfile) return;
      var nickname = document.getElementById("wangProfileNickname").value.trim();
      var phone = document.getElementById("wangProfilePhone").value.trim();
      if (!nickname) {
        wangToast("昵称不能为空", "error");
        return;
      }
      if (phone && !/^1[3-9]\d{9}$/.test(phone)) {
        wangToast("手机号格式不正确", "error");
        return;
      }
      var res = await wangApi.client
        .from("wang_profile")
        .update({ wang_nickname: nickname, wang_phone: phone })
        .eq("wang_id", wangProfile.wang_id)
        .select()
        .maybeSingle();
      if (res.error) {
        console.error("[wang] 保存资料失败", res.error);
        wangToast("保存失败：" + res.error.message, "error");
        return;
      }
      wangApi.clearProfileCache();
      wangProfile = res.data;
      document.getElementById("wangProfileName").textContent = nickname;
      wangToast("资料已保存", "success");
      window.wangRefreshUser();
    });

    document.getElementById("wangProfileLogout").addEventListener("click", async function () {
      await wangApi.signOut();
      wangToast("已退出登录", "success");
      setTimeout(function () { window.location.href = "index.html"; }, 600);
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    wangBind();
    wangLoadProfile();
  });
})();
