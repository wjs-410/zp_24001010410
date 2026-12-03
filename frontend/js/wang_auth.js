/*
姓名：wangjiashi | 学号：24001010410
时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
说明：登录与注册脚本（表单校验、Supabase Auth、redirect 回跳）
*/

(function () {
  "use strict";

  var wangApi = window.wangApi;
  if (!wangApi) return;

  function wangShowError(id, message) {
    var node = document.getElementById(id);
    if (!node) return;
    node.textContent = message;
    node.classList.remove("wang-hidden");
  }

  function wangClearError(id) {
    var node = document.getElementById(id);
    if (node) node.classList.add("wang-hidden");
  }

  function wangRedirectTarget() {
    var redirect = wangApi.param("redirect");
    if (!redirect) return "index.html";
    return decodeURIComponent(redirect);
  }

  function wangValidateEmail(value) {
    return /^[\w.+-]+@[\w-]+\.[\w.-]+$/.test(value);
  }

  /* ---------------- 登录 ---------------- */
  function wangInitLogin() {
    var form = document.getElementById("wangLoginForm");
    if (!form) return;

    form.addEventListener("submit", async function (event) {
      event.preventDefault();
      var email = document.getElementById("wangLoginEmail").value.trim();
      var password = document.getElementById("wangLoginPassword").value;

      wangClearError("wangLoginEmailError");
      wangClearError("wangLoginPasswordError");

      if (!wangValidateEmail(email)) {
        wangShowError("wangLoginEmailError", "请输入正确的邮箱地址");
        return;
      }
      if (password.length < 6) {
        wangShowError("wangLoginPasswordError", "密码至少 6 位");
        return;
      }

      var btn = document.getElementById("wangLoginSubmit");
      btn.disabled = true;
      btn.textContent = "登录中…";

      var res = await wangApi.signIn(email, password);

      btn.disabled = false;
      btn.textContent = "登 录";

      if (res.code !== 0) {
        wangShowError("wangLoginPasswordError", "登录失败：" + res.message);
        wangToast("登录失败，请检查邮箱和密码", "error");
        return;
      }

      wangToast("登录成功，正在跳转…", "success");
      setTimeout(function () { window.location.href = wangRedirectTarget(); }, 700);
    });
  }

  /* ---------------- 注册 ---------------- */
  function wangInitRegister() {
    var form = document.getElementById("wangRegisterForm");
    if (!form) return;

    form.addEventListener("submit", async function (event) {
      event.preventDefault();
      var email = document.getElementById("wangRegEmail").value.trim();
      var nickname = document.getElementById("wangRegNickname").value.trim();
      var password = document.getElementById("wangRegPassword").value;
      var password2 = document.getElementById("wangRegPassword2").value;

      ["wangRegEmailError", "wangRegPasswordError", "wangRegPassword2Error"].forEach(wangClearError);

      if (!wangValidateEmail(email)) {
        wangShowError("wangRegEmailError", "请输入正确的邮箱地址");
        return;
      }
      if (password.length < 6) {
        wangShowError("wangRegPasswordError", "密码至少 6 位字符");
        return;
      }
      if (password !== password2) {
        wangShowError("wangRegPassword2Error", "两次输入的密码不一致");
        return;
      }

      var btn = document.getElementById("wangRegisterSubmit");
      btn.disabled = true;
      btn.textContent = "注册中…";

      var res = await wangApi.signUp(email, password, nickname);

      btn.disabled = false;
      btn.textContent = "注 册";

      if (res.code !== 0) {
        wangShowError("wangRegEmailError", "注册失败：" + res.message);
        wangToast("注册失败：" + res.message, "error");
        return;
      }

      if (res.data && res.data.session) {
        wangToast("注册成功，正在进入商城…", "success");
        setTimeout(function () { window.location.href = "index.html"; }, 700);
      } else {
        wangToast("注册成功，请登录", "success");
        setTimeout(function () { window.location.href = "login.html"; }, 900);
      }
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    wangInitLogin();
    wangInitRegister();
  });
})();
