/*
姓名：wangjiashi | 学号：24001010410
时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
说明：Supabase 客户端初始化（供各页面复用）
*/

(function () {
  "use strict";

  // 从 Supabase 项目获取的公开配置
  const wang_supabaseUrl = "https://kebnbqxycattexsntrxf.supabase.co";
  const wang_supabaseKey = "sb_publishable_KxB5RQYvhoLqaUQUw0UVKg_vbM9aMYo";

  if (typeof window.supabase === "undefined" || !window.supabase.createClient) {
    console.error("[wang] supabase-js 未正确加载，请检查 js/supabase.min.js");
    return;
  }

  window.wang_supabaseClient = window.supabase.createClient(wang_supabaseUrl, wang_supabaseKey);
  console.log("[wang] Supabase 客户端已初始化：", wang_supabaseUrl);
})();
