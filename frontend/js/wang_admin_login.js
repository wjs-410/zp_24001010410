/*
姓名：wangjiashi | 学号：24001010410
时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
说明：后台登录脚本（管理员校验、非管理员拒绝、登录后跳转仪表盘）
*/

(function () {
  "use strict";

  var wangApi = window.wangApi;
  if (!wangApi) return;

  function wangShowError(message) {
    var node = document.getElementById("wangAdminError");
    node.textContent = message;
    node.classList.remove("wang-hidden");
  }

  document.addEventListener("DOMContentLoaded", function () {
    var form = document.getElementById("wangAdminLoginForm");
    form.addEventListener("submit", async function (event) {
      event.preventDefault();
      var email = document.getElementById("wangAdminEmail").value.trim();
      var password = document.getElementById("wangAdminPassword").value;

      if (!email || password.length < 6) {
        wangShowError("请输入正确的管理员邮箱和密码");
        return;
      }

      var btn = document.getElementById("wangAdminSubmit");
      btn.disabled = true;
      btn.textContent = "校验中…";

      var res = await wangApi.signIn(email, password);
      if (res.code !== 0) {
        btn.disabled = false;
        btn.textContent = "进入后台";
        wangShowError("登录失败：" + res.message);
        return;
      }

      var profile = await wangApi.getProfile(true);
      if (!profile || profile.wang_role !== "admin") {
        await wangApi.signOut();
        btn.disabled = false;
        btn.textContent = "进入后台";
        wangShowError("该账号不是管理员，无法进入后台");
        return;
      }

      var redirect = wangApi.param("redirect") || "admin.html";
      window.location.href = redirect;
    });
  });
})();
