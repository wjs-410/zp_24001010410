/*
姓名：wangjiashi | 学号：24001010410
时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
说明：全站公共脚本（头部/页脚渲染、搜索联想、购物车角标、返回顶部、Toast、分页与商品卡片）
*/

(function () {
  "use strict";

  var wangApi = window.wangApi;
  var wangUserCache = null;

  function wangEl(id) {
    return document.getElementById(id);
  }

  function wangCurrentPage() {
    var name = window.location.pathname.split("/").pop() || "index.html";
    return name;
  }

  /* ---------------- Toast ---------------- */
  function wangToast(message, type) {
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
    setTimeout(function () {
      item.style.opacity = "0";
      item.style.transform = "translateY(-8px)";
      item.style.transition = "all .3s ease";
      setTimeout(function () { item.remove(); }, 320);
    }, 2200);
  }

  /* ---------------- 头部 ---------------- */
  function wangHeaderHtml() {
    var page = wangCurrentPage();
    function active(name) {
      return page === name ? " is-active" : "";
    }
    return (
      '<div class="wang-topbar"><div class="wang-container wang-topbar-inner">' +
        '<div class="wang-topbar-left"><span><i class="bi bi-geo-alt"></i> 北京</span></div>' +
        '<div class="wang-topbar-right">' +
          '<span id="wangTopUser">你好，<a href="login.html">请登录</a> <a href="register.html" class="wang-red">免费注册</a></span>' +
          '<span class="wang-sep">|</span>' +
          '<a href="profile.html">我的订单</a>' +
          '<span class="wang-sep">|</span>' +
          '<a href="favorite.html">我的收藏</a>' +
          '<span class="wang-sep">|</span>' +
          '<a href="admin_login.html">商家后台</a>' +
          '<span class="wang-sep">|</span>' +
          '<a href="javascript:void(0)" id="wangTopLogout" class="wang-hidden">退出</a>' +
        '</div>' +
      '</div></div>' +
      '<header class="wang-header"><div class="wang-container wang-header-inner">' +
        '<a class="wang-logo" href="index.html">京选<span>商城</span></a>' +
        '<form class="wang-search" id="wangHeaderSearch" autocomplete="off">' +
          '<input type="text" id="wangSearchInput" placeholder="搜索商品，例如：手机、耳机、四件套" />' +
          '<button type="submit"><i class="bi bi-search"></i> 搜索</button>' +
          '<div class="wang-suggest" id="wangSuggest"></div>' +
        '</form>' +
        '<a class="wang-cart-btn" href="cart.html"><i class="bi bi-cart3"></i> 我的购物车 <span class="wang-cart-count" id="wangCartCount">0</span></a>' +
      '</div></header>' +
      '<nav class="wang-nav"><div class="wang-container wang-nav-inner">' +
        '<a href="category.html" class="wang-nav-all"><i class="bi bi-list"></i> 全部商品分类</a>' +
        '<a href="index.html" class="' + active("index.html") + '">首页</a>' +
        '<a href="list.html" class="' + active("list.html") + '">商品列表</a>' +
        '<a href="search.html" class="' + active("search.html") + '">搜索</a>' +
        '<a href="favorite.html" class="' + active("favorite.html") + '">我的收藏</a>' +
        '<a href="profile.html" class="' + active("profile.html") + '">个人中心</a>' +
      '</div></nav>'
    );
  }

  function wangFooterHtml() {
    return (
      '<footer class="wang-footer"><div class="wang-container">' +
        '<div class="wang-footer-cols">' +
          '<div class="wang-footer-col"><h4>购物指南</h4><ul>' +
            '<li><a href="list.html">选购商品</a></li><li><a href="cart.html">加入购物车</a></li>' +
            '<li><a href="profile.html">会员中心</a></li><li><a href="search.html">搜索商品</a></li></ul></div>' +
          '<div class="wang-footer-col"><h4>配送方式</h4><ul>' +
            '<li><p>京选快递 次日达</p></li><li><p>满 99 元包邮</p></li>' +
            '<li><p>支持货到付款</p></li><li><p>偏远地区加收运费</p></li></ul></div>' +
          '<div class="wang-footer-col"><h4>售后服务</h4><ul>' +
            '<li><p>七天无理由退货</p></li><li><p>正品保障</p></li>' +
            '<li><p>全国联保</p></li><li><p>在线客服 9:00-22:00</p></li></ul></div>' +
          '<div class="wang-footer-col"><h4>关于我们</h4><ul>' +
            '<li><p>高级网页设计 I 三级项目</p></li><li><p>姓名：王嘉仕</p></li>' +
            '<li><p>学号：24001010410</p></li><li><p>技术：HTML5 + CSS3 + 原生 JS + Supabase</p></li></ul></div>' +
        '</div>' +
        '<div class="wang-footer-bottom">Copyright © 2026 京选商城 · 课程实践项目 · 姓名：wangjiashi | 学号：24001010410<br />' +
        '本站商品与数据仅用于教学演示，不构成真实交易</div>' +
      '</div></footer>'
    );
  }

  function wangMountLayout() {
    var header = wangEl("wangHeader");
    if (header) header.innerHTML = wangHeaderHtml();
    else {
      var autoHeader = document.createElement("div");
      autoHeader.innerHTML = wangHeaderHtml();
      document.body.insertBefore(autoHeader, document.body.firstChild);
    }

    var footer = wangEl("wangFooter");
    if (footer) footer.innerHTML = wangFooterHtml();
    else {
      var autoFooter = document.createElement("div");
      autoFooter.innerHTML = wangFooterHtml();
      document.body.appendChild(autoFooter);
    }
  }

  /* ---------------- 用户状态 ---------------- */
  async function wangRefreshUser() {
    if (!wangApi) return;
    var profile = await wangApi.getProfile(true);
    wangUserCache = profile;
    var topUser = wangEl("wangTopUser");
    var logout = wangEl("wangTopLogout");
    if (profile) {
      if (topUser) {
        topUser.innerHTML = "你好，" + wangApi.escape(profile.wang_nickname || profile.wang_username) +
          ' <a href="profile.html" class="wang-red">会员中心</a>';
      }
      if (logout) logout.classList.remove("wang-hidden");
    } else if (topUser) {
      topUser.innerHTML = '你好，<a href="login.html">请登录</a> <a href="register.html" class="wang-red">免费注册</a>';
      if (logout) logout.classList.add("wang-hidden");
    }
    return profile;
  }

  async function wangRefreshCartCount() {
    if (!wangApi) return;
    var count = await wangApi.countCart();
    var node = wangEl("wangCartCount");
    if (node) node.textContent = count;
  }

  /* ---------------- 搜索联想 ---------------- */
  function wangBindSearch() {
    var form = wangEl("wangHeaderSearch");
    var input = wangEl("wangSearchInput");
    var panel = wangEl("wangSuggest");
    if (!form || !input) return;

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var keyword = input.value.trim();
      if (!keyword) {
        wangToast("请输入搜索关键词", "error");
        return;
      }
      window.location.href = "search.html?keyword=" + encodeURIComponent(keyword);
    });

    var timer = null;
    input.addEventListener("input", function () {
      var keyword = input.value.trim();
      clearTimeout(timer);
      if (!keyword) {
        panel.classList.remove("is-open");
        return;
      }
      timer = setTimeout(async function () {
        var res = await wangApi.listGoods({ keyword: keyword, size: 6 });
        var list = res.data.list || [];
        if (!list.length) {
          panel.innerHTML = '<div class="wang-suggest-item">没有找到相关商品</div>';
        } else {
          panel.innerHTML = list.map(function (item) {
            return '<div class="wang-suggest-item" data-keyword="' + wangApi.escape(item.wang_title) + '">' +
              '<i class="bi bi-search"></i> ' + wangApi.escape(item.wang_title) + '</div>';
          }).join("");
        }
        panel.classList.add("is-open");
      }, 260);
    });

    panel.addEventListener("click", function (event) {
      var item = event.target.closest(".wang-suggest-item");
      if (!item || !item.dataset.keyword) return;
      input.value = item.dataset.keyword;
      panel.classList.remove("is-open");
      form.dispatchEvent(new Event("submit", { cancelable: true }));
    });

    document.addEventListener("click", function (event) {
      if (!form.contains(event.target)) panel.classList.remove("is-open");
    });
  }

  /* ---------------- 返回顶部 ---------------- */
  function wangBindBackTop() {
    var btn = document.createElement("button");
    btn.className = "wang-backtop";
    btn.type = "button";
    btn.innerHTML = '<i class="bi bi-arrow-up"></i>';
    btn.title = "返回顶部";
    document.body.appendChild(btn);

    window.addEventListener("scroll", function () {
      if (window.scrollY > 420) btn.classList.add("is-show");
      else btn.classList.remove("is-show");
    });

    btn.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* ---------------- 商品卡片 ---------------- */
  function wangGoodsCard(goods) {
    var tags = "";
    if (goods.wang_is_hot) tags += '<span class="wang-tag">热销</span>';
    if (goods.wang_is_new) tags += '<span class="wang-tag wang-tag-new">新品</span>';
    var cover = goods.wang_cover || "images/goods/placeholder.jpg";
    return (
      '<article class="wang-goods-card">' +
        '<a class="wang-goods-thumb" href="detail.html?id=' + goods.wang_id + '" title="' + wangApi.escape(goods.wang_title) + '">' +
          '<img src="' + wangApi.escape(cover) + '" alt="' + wangApi.escape(goods.wang_title) + '" loading="lazy" onerror="this.onerror=null;this.src=\'images/goods/placeholder.jpg\'" />' +
          '<div class="wang-card-tags">' + tags + '</div>' +
        '</a>' +
        '<div class="wang-goods-body">' +
          '<a class="wang-goods-title" href="detail.html?id=' + goods.wang_id + '">' + wangApi.escape(goods.wang_title) + '</a>' +
          '<p class="wang-goods-sub">' + wangApi.escape(goods.wang_subtitle || "") + '</p>' +
          '<div class="wang-goods-meta">' +
            '<span class="wang-price"><small>¥</small>' + wangApi.money(goods.wang_price) +
              (Number(goods.wang_original_price) > Number(goods.wang_price) ? '<del>¥' + wangApi.money(goods.wang_original_price) + '</del>' : '') +
            '</span>' +
            '<span class="wang-goods-sales">已售 ' + (goods.wang_sales || 0) + '</span>' +
          '</div>' +
        '</div>' +
      '</article>'
    );
  }

  /* ---------------- 分页 ---------------- */
  function wangRenderPagination(container, page, pages, onChange) {
    if (!container) return;
    if (pages <= 1) {
      container.innerHTML = "";
      return;
    }
    var html = "";
    html += '<button class="wang-page-btn" data-page="' + (page - 1) + '" ' + (page <= 1 ? "disabled" : "") + '>上一页</button>';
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

  function wangSkeletonGrid(container, count) {
    if (!container) return;
    var html = "";
    for (var i = 0; i < (count || 10); i++) {
      html += '<div class="wang-skeleton wang-skeleton-card"></div>';
    }
    container.innerHTML = html;
  }

  /* ---------------- 初始化 ---------------- */
  document.addEventListener("DOMContentLoaded", function () {
    wangMountLayout();
    wangBindSearch();
    wangBindBackTop();

    var logout = wangEl("wangTopLogout");
    if (logout) {
      logout.addEventListener("click", async function () {
        await wangApi.signOut();
        wangToast("已退出登录", "success");
        setTimeout(function () { window.location.href = "index.html"; }, 600);
      });
    }

    wangRefreshUser().then(wangRefreshCartCount);
  });

  window.wangToast = wangToast;
  window.wangGoodsCard = wangGoodsCard;
  window.wangRenderPagination = wangRenderPagination;
  window.wangSkeletonGrid = wangSkeletonGrid;
  window.wangRefreshUser = wangRefreshUser;
  window.wangRefreshCartCount = wangRefreshCartCount;
})();
