/*
姓名：wangjiashi | 学号：24001010410
时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
说明：Supabase 客户端初始化（供各页面复用）
*/

(function () {
  "use strict";

  // 从 Supabase 项目获取的公开配置
  const yuan_supabaseUrl = "https://kebnbqxycattexsntrxf.supabase.co";
  const yuan_supabaseKey = "sb_publishable_KxB5RQYvhoLqaUQUw0UVKg_vbM9aMYo";

  if (typeof window.supabase === "undefined" || !window.supabase.createClient) {
    console.error("[yuan] supabase-js 未正确加载，请检查 js/supabase.min.js");
    return;
  }

  window.yuan_supabaseClient = window.supabase.createClient(yuan_supabaseUrl, yuan_supabaseKey);
  console.log("[yuan] Supabase 客户端已初始化：", yuan_supabaseUrl);
})();
