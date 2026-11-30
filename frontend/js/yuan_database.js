/*
姓名：wangjiashi | 学号：24001010410
时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
说明：数据库连接页逻辑（调用 Supabase RPC 校验用户名密码）
*/

(function () {
  "use strict";

  const yuan_form = document.getElementById("yuan_db_form");
  const yuan_usernameEl = document.getElementById("yuan_db_username");
  const yuan_passwordEl = document.getElementById("yuan_db_password");
  const yuan_submitEl = document.getElementById("yuan_db_submit");
  const yuan_statusEl = document.getElementById("yuan_db_status");

  if (!yuan_form || !yuan_usernameEl || !yuan_passwordEl || !yuan_submitEl || !yuan_statusEl) {
    return;
  }

  // 显示提示信息
  function yuan_showStatus(yuan_type, yuan_message) {
    yuan_statusEl.textContent = yuan_message;
    yuan_statusEl.classList.remove(
      "yuan_db_status--success",
      "yuan_db_status--error",
      "yuan_db_status--show"
    );
    yuan_statusEl.classList.add("yuan_db_status--show", "yuan_db_status--" + yuan_type);
  }

  // 设置按钮加载状态
  function yuan_setLoading(yuan_loading) {
    yuan_submitEl.disabled = yuan_loading;
    yuan_submitEl.textContent = yuan_loading ? "连接中..." : "连接数据库";
  }

  // 提交校验
  async function yuan_handleSubmit(yuan_event) {
    yuan_event.preventDefault();

    const yuan_username = yuan_usernameEl.value.trim();
    const yuan_password = yuan_passwordEl.value;

    if (!yuan_username || !yuan_password) {
      yuan_showStatus("error", "连接失败：请输入用户名和密码。");
      console.error("[yuan] 数据库连接失败：用户名或密码为空");
      return;
    }

    const yuan_client = window.yuan_supabaseClient;
    if (!yuan_client) {
      yuan_showStatus("error", "连接失败：Supabase 客户端未初始化。");
      console.error("[yuan] 数据库连接失败：Supabase 客户端不可用");
      return;
    }

    yuan_setLoading(true);
    yuan_showStatus("success", "正在连接数据库...");

    const yuan_result = await yuan_client.rpc("yuan_login", {
      p_username: yuan_username,
      p_password: yuan_password
    });

    yuan_setLoading(false);

    if (yuan_result.error) {
      console.error("[yuan] 数据库连接出错：", yuan_result.error);
      yuan_showStatus("error", "连接失败：" + (yuan_result.error.message || "数据库连接异常，请稍后重试。"));
      return;
    }

    console.log("[yuan] 数据库连接结果：", yuan_result.data);

    if (yuan_result.data === true) {
      yuan_showStatus("success", "连接成功：数据库连接正常，欢迎 " + yuan_username + "！");
    } else {
      yuan_showStatus("error", "连接失败：用户名或密码错误，请重新输入。");
    }
  }

  yuan_form.addEventListener("submit", yuan_handleSubmit);

  console.log("[yuan] 数据库连接页初始化完成");
})();
