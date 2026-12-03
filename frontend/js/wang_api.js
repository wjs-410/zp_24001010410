/*
姓名：wangjiashi | 学号：24001010410
时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
说明：商城统一数据访问层（Supabase REST / Auth / RPC 封装）
*/

(function () {
  "use strict";

  var wangDb = window.wang_supabaseClient;
  if (!wangDb) {
    console.error("[wang] 数据层初始化失败：Supabase 客户端不存在");
    return;
  }

  var wangPageSize = 12;
  var wangProfileCache = null;

  /* ---------------- 基础工具 ---------------- */

  function wangLog(tag, data) {
    console.log("[wang-api] " + tag, data);
  }

  function wangError(tag, err) {
    console.error("[wang-api] " + tag, err);
  }

  function wangResult(code, message, data) {
    return { code: code, message: message, data: data };
  }

  function wangMoney(value) {
    var n = Number(value || 0);
    return n.toFixed(2);
  }

  function wangEscape(text) {
    return String(text == null ? "" : text)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function wangParam(name) {
    return new URLSearchParams(window.location.search).get(name);
  }

  /* ---------------- 登录与用户 ---------------- */

  async function wangGetSession() {
    var res = await wangDb.auth.getSession();
    if (res.error) {
      wangError("getSession", res.error);
      return null;
    }
    return res.data.session;
  }

  async function wangGetUser() {
    var session = await wangGetSession();
    return session ? session.user : null;
  }

  async function wangGetProfile(force) {
    if (wangProfileCache && !force) return wangProfileCache;
    var user = await wangGetUser();
    if (!user) return null;
    var res = await wangDb
      .from("wang_profile")
      .select("*")
      .eq("wang_auth_id", user.id)
      .maybeSingle();
    if (res.error) {
      wangError("getProfile", res.error);
      return null;
    }
    wangProfileCache = res.data;
    wangLog("getProfile", res.data);
    return res.data;
  }

  function wangClearProfileCache() {
    wangProfileCache = null;
  }

  async function wangSignIn(email, password) {
    var res = await wangDb.auth.signInWithPassword({ email: email, password: password });
    if (res.error) {
      wangError("signIn", res.error);
      return wangResult(401, res.error.message, null);
    }
    wangClearProfileCache();
    wangLog("signIn", res.data.user);
    return wangResult(0, "登录成功", res.data);
  }

  async function wangSignUp(email, password, nickname) {
    var res = await wangDb.auth.signUp({
      email: email,
      password: password,
      options: { data: { nickname: nickname || "" } }
    });
    if (res.error) {
      wangError("signUp", res.error);
      return wangResult(400, res.error.message, null);
    }
    wangClearProfileCache();
    wangLog("signUp", res.data);
    return wangResult(0, res.data.session ? "注册成功" : "注册成功，请查收邮箱完成验证", res.data);
  }

  async function wangSignOut() {
    var res = await wangDb.auth.signOut();
    wangClearProfileCache();
    if (res.error) {
      wangError("signOut", res.error);
      return wangResult(500, res.error.message, null);
    }
    return wangResult(0, "已退出登录", null);
  }

  async function wangRequireLogin() {
    var user = await wangGetUser();
    if (!user) {
      var back = encodeURIComponent(window.location.pathname.split("/").pop() + window.location.search);
      window.location.href = "login.html?redirect=" + back;
      return null;
    }
    return user;
  }

  async function wangRequireAdmin() {
    var profile = await wangGetProfile();
    if (!profile || profile.wang_role !== "admin") {
      window.location.href = "admin_login.html?redirect=" + encodeURIComponent("admin.html");
      return null;
    }
    return profile;
  }

  /* ---------------- 分类 ---------------- */

  async function wangListCategories() {
    var res = await wangDb.from("wang_category").select("*").order("wang_sort", { ascending: true });
    if (res.error) {
      wangError("listCategories", res.error);
      return wangResult(500, res.error.message, []);
    }
    wangLog("listCategories", res.data);
    return wangResult(0, "ok", res.data || []);
  }

  function wangBuildTree(rows) {
    var firsts = rows.filter(function (r) { return r.wang_level === 1; });
    return firsts.map(function (r) {
      return {
        wang_id: r.wang_id,
        wang_name: r.wang_name,
        wang_icon: r.wang_icon,
        children: rows.filter(function (c) { return c.wang_parent_id === r.wang_id; })
      };
    });
  }

  /* ---------------- 商品 ---------------- */

  async function wangListGoods(options) {
    var opt = options || {};
    var page = Number(opt.page || 1);
    var size = Number(opt.size || wangPageSize);
    var from = (page - 1) * size;
    var query = wangDb.from("wang_goods").select("*,wang_category(wang_name,wang_parent_id)", { count: "exact" });

    if (opt.status !== "all") query = query.eq("wang_status", "on");
    if (opt.categoryId) query = query.eq("wang_category_id", opt.categoryId);
    if (opt.categoryIds && opt.categoryIds.length) query = query.in("wang_category_id", opt.categoryIds);
    if (opt.keyword) query = query.or("wang_title.ilike.%" + opt.keyword + "%,wang_subtitle.ilike.%" + opt.keyword + "%,wang_description.ilike.%" + opt.keyword + "%");
    if (opt.hot) query = query.eq("wang_is_hot", true);
    if (opt.isNew) query = query.eq("wang_is_new", true);
    if (opt.priceMin != null && opt.priceMin !== "") query = query.gte("wang_price", opt.priceMin);
    if (opt.priceMax != null && opt.priceMax !== "") query = query.lte("wang_price", opt.priceMax);

    var sortMap = {
      priceAsc: ["wang_price", true],
      priceDesc: ["wang_price", false],
      salesDesc: ["wang_sales", false],
      newest: ["wang_created_at", false],
      default: ["wang_id", false]
    };
    var sort = sortMap[opt.sort] || sortMap["default"];
    query = query.order(sort[0], { ascending: sort[1] }).range(from, from + size - 1);

    var res = await query;
    if (res.error) {
      wangError("listGoods", res.error);
      return wangResult(500, res.error.message, { list: [], total: 0, page: page, size: size });
    }
    wangLog("listGoods", { total: res.count, page: page, rows: res.data.length });
    return wangResult(0, "ok", {
      list: res.data || [],
      total: res.count || 0,
      page: page,
      size: size,
      pages: Math.max(1, Math.ceil((res.count || 0) / size))
    });
  }

  async function wangGetGoods(id) {
    var res = await wangDb
      .from("wang_goods")
      .select("*,wang_category(wang_id,wang_name,wang_parent_id)")
      .eq("wang_id", id)
      .maybeSingle();
    if (res.error) {
      wangError("getGoods", res.error);
      return wangResult(500, res.error.message, null);
    }
    wangLog("getGoods", res.data);
    return wangResult(0, "ok", res.data);
  }

  async function wangRelatedGoods(categoryId, excludeId, size) {
    var res = await wangDb
      .from("wang_goods")
      .select("*")
      .eq("wang_status", "on")
      .eq("wang_category_id", categoryId)
      .neq("wang_id", excludeId)
      .limit(size || 4);
    if (res.error) {
      wangError("relatedGoods", res.error);
      return [];
    }
    return res.data || [];
  }

  /* ---------------- 购物车 ---------------- */

  async function wangListCart() {
    var profile = await wangGetProfile();
    if (!profile) return wangResult(401, "请先登录", []);
    var res = await wangDb
      .from("wang_cart")
      .select("*,wang_goods(*)")
      .eq("wang_user_id", profile.wang_id)
      .order("wang_created_at", { ascending: false });
    if (res.error) {
      wangError("listCart", res.error);
      return wangResult(500, res.error.message, []);
    }
    wangLog("listCart", res.data);
    return wangResult(0, "ok", res.data || []);
  }

  async function wangAddCart(goodsId, quantity) {
    var profile = await wangGetProfile();
    if (!profile) return wangResult(401, "请先登录", null);
    var qty = Math.max(1, Number(quantity || 1));

    var exist = await wangDb
      .from("wang_cart")
      .select("wang_id,wang_quantity")
      .eq("wang_user_id", profile.wang_id)
      .eq("wang_goods_id", goodsId)
      .maybeSingle();

    var res;
    if (exist.data) {
      res = await wangDb
        .from("wang_cart")
        .update({ wang_quantity: Math.min(99, exist.data.wang_quantity + qty) })
        .eq("wang_id", exist.data.wang_id);
    } else {
      res = await wangDb.from("wang_cart").insert({
        wang_user_id: profile.wang_id,
        wang_goods_id: goodsId,
        wang_quantity: qty
      });
    }

    if (res.error) {
      wangError("addCart", res.error);
      return wangResult(500, res.error.message, null);
    }
    wangLog("addCart", { goodsId: goodsId, quantity: qty });
    return wangResult(0, "已加入购物车", null);
  }

  async function wangUpdateCart(cartId, patch) {
    var res = await wangDb.from("wang_cart").update(patch).eq("wang_id", cartId);
    if (res.error) {
      wangError("updateCart", res.error);
      return wangResult(500, res.error.message, null);
    }
    return wangResult(0, "已更新", null);
  }

  async function wangRemoveCart(cartId) {
    var res = await wangDb.from("wang_cart").delete().eq("wang_id", cartId);
    if (res.error) {
      wangError("removeCart", res.error);
      return wangResult(500, res.error.message, null);
    }
    return wangResult(0, "已删除", null);
  }

  async function wangCountCart() {
    var profile = await wangGetProfile();
    if (!profile) return 0;
    var res = await wangDb
      .from("wang_cart")
      .select("wang_quantity")
      .eq("wang_user_id", profile.wang_id);
    if (res.error) {
      wangError("countCart", res.error);
      return 0;
    }
    return (res.data || []).reduce(function (sum, row) { return sum + Number(row.wang_quantity || 0); }, 0);
  }

  /* ---------------- 收藏 ---------------- */

  async function wangListFavorites() {
    var profile = await wangGetProfile();
    if (!profile) return wangResult(401, "请先登录", []);
    var res = await wangDb
      .from("wang_favorite")
      .select("*,wang_goods(*)")
      .eq("wang_user_id", profile.wang_id)
      .order("wang_created_at", { ascending: false });
    if (res.error) {
      wangError("listFavorites", res.error);
      return wangResult(500, res.error.message, []);
    }
    return wangResult(0, "ok", res.data || []);
  }

  async function wangIsFavorite(goodsId) {
    var profile = await wangGetProfile();
    if (!profile) return false;
    var res = await wangDb
      .from("wang_favorite")
      .select("wang_id")
      .eq("wang_user_id", profile.wang_id)
      .eq("wang_goods_id", goodsId)
      .maybeSingle();
    return !!res.data;
  }

  async function wangToggleFavorite(goodsId) {
    var profile = await wangGetProfile();
    if (!profile) return wangResult(401, "请先登录", null);
    var exist = await wangDb
      .from("wang_favorite")
      .select("wang_id")
      .eq("wang_user_id", profile.wang_id)
      .eq("wang_goods_id", goodsId)
      .maybeSingle();
    var res;
    if (exist.data) {
      res = await wangDb.from("wang_favorite").delete().eq("wang_id", exist.data.wang_id);
      if (!res.error) return wangResult(0, "已取消收藏", { favored: false });
    } else {
      res = await wangDb.from("wang_favorite").insert({
        wang_user_id: profile.wang_id,
        wang_goods_id: goodsId
      });
      if (!res.error) return wangResult(0, "收藏成功", { favored: true });
    }
    wangError("toggleFavorite", res.error);
    return wangResult(500, res.error.message, null);
  }

  async function wangCountFavorite() {
    var profile = await wangGetProfile();
    if (!profile) return 0;
    var res = await wangDb
      .from("wang_favorite")
      .select("wang_id", { count: "exact", head: true })
      .eq("wang_user_id", profile.wang_id);
    return res.count || 0;
  }

  /* ---------------- 后台 ---------------- */

  async function wangAdminStats() {
    var res = await wangDb.rpc("wang_admin_stats");
    if (res.error) {
      wangError("adminStats", res.error);
      return wangResult(500, res.error.message, null);
    }
    wangLog("adminStats", res.data);
    return wangResult(0, "ok", res.data);
  }

  async function wangAdminList(table, options) {
    var opt = options || {};
    var page = Number(opt.page || 1);
    var size = Number(opt.size || 10);
    var from = (page - 1) * size;
    var query = wangDb.from(table).select(opt.select || "*", { count: "exact" });
    if (opt.keyword && opt.keywordField) {
      query = query.ilike(opt.keywordField, "%" + opt.keyword + "%");
    }
    if (opt.eq) {
      Object.keys(opt.eq).forEach(function (key) {
        query = query.eq(key, opt.eq[key]);
      });
    }
    var orderField = opt.orderField || "wang_id";
    query = query.order(orderField, { ascending: opt.ascending !== false }).range(from, from + size - 1);
    var res = await query;
    if (res.error) {
      wangError("adminList:" + table, res.error);
      return wangResult(500, res.error.message, { list: [], total: 0, pages: 1 });
    }
    return wangResult(0, "ok", {
      list: res.data || [],
      total: res.count || 0,
      pages: Math.max(1, Math.ceil((res.count || 0) / size))
    });
  }

  async function wangAdminInsert(table, row) {
    var res = await wangDb.from(table).insert(row).select();
    if (res.error) {
      wangError("adminInsert:" + table, res.error);
      return wangResult(500, res.error.message, null);
    }
    return wangResult(0, "新增成功", res.data);
  }

  async function wangAdminUpdate(table, id, patch) {
    var res = await wangDb.from(table).update(patch).eq("wang_id", id).select();
    if (res.error) {
      wangError("adminUpdate:" + table, res.error);
      return wangResult(500, res.error.message, null);
    }
    return wangResult(0, "保存成功", res.data);
  }

  async function wangAdminDelete(table, id) {
    var res = await wangDb.from(table).delete().eq("wang_id", id);
    if (res.error) {
      wangError("adminDelete:" + table, res.error);
      return wangResult(500, res.error.message, null);
    }
    return wangResult(0, "删除成功", null);
  }

  /* ---------------- 导出 ---------------- */

  window.wangApi = {
    client: wangDb,
    pageSize: wangPageSize,
    log: wangLog,
    error: wangError,
    money: wangMoney,
    escape: wangEscape,
    param: wangParam,
    getSession: wangGetSession,
    getUser: wangGetUser,
    getProfile: wangGetProfile,
    clearProfileCache: wangClearProfileCache,
    signIn: wangSignIn,
    signUp: wangSignUp,
    signOut: wangSignOut,
    requireLogin: wangRequireLogin,
    requireAdmin: wangRequireAdmin,
    listCategories: wangListCategories,
    buildTree: wangBuildTree,
    listGoods: wangListGoods,
    getGoods: wangGetGoods,
    relatedGoods: wangRelatedGoods,
    listCart: wangListCart,
    addCart: wangAddCart,
    updateCart: wangUpdateCart,
    removeCart: wangRemoveCart,
    countCart: wangCountCart,
    listFavorites: wangListFavorites,
    isFavorite: wangIsFavorite,
    toggleFavorite: wangToggleFavorite,
    countFavorite: wangCountFavorite,
    adminStats: wangAdminStats,
    adminList: wangAdminList,
    adminInsert: wangAdminInsert,
    adminUpdate: wangAdminUpdate,
    adminDelete: wangAdminDelete
  };

  wangLog("数据层就绪", window.wang_supabaseClient ? "client ok" : "client missing");
})();
