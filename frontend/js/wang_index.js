/*
姓名：wangjiashi | 学号：24001010410
时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
说明：首页脚本（分类菜单、轮播、秒杀倒计时、推荐楼层切换、Canvas 粒子背景）
*/

(function () {
  "use strict";

  var wangApi = window.wangApi;
  if (!wangApi) return;

  /* ---------------- 分类菜单 ---------------- */
  async function wangLoadCategories() {
    var menu = document.getElementById("wangCatMenu");
    if (!menu) return;
    var res = await wangApi.listCategories();
    var tree = wangApi.buildTree(res.data || []);
    menu.innerHTML = tree.map(function (item) {
      return '<li><a href="list.html?categoryId=' + item.wang_id + '"><i class="bi ' + wangApi.escape(item.wang_icon) + '"></i>' + wangApi.escape(item.wang_name) + '</a></li>';
    }).join("");
  }

  /* ---------------- 轮播 ---------------- */
  function wangInitBanner() {
    var track = document.getElementById("wangBannerTrack");
    var dots = document.getElementById("wangBannerDots");
    var prev = document.getElementById("wangBannerPrev");
    var next = document.getElementById("wangBannerNext");
    if (!track) return;

    var count = track.children.length;
    var index = 0;
    var timer = null;

    dots.innerHTML = Array.from({ length: count }).map(function (_, i) {
      return '<button type="button" data-index="' + i + '"' + (i === 0 ? ' class="is-active"' : "") + "></button>";
    }).join("");

    function go(target) {
      index = (target + count) % count;
      track.style.transform = "translateX(-" + index * 100 + "%)";
      Array.prototype.forEach.call(dots.children, function (dot, i) {
        dot.classList.toggle("is-active", i === index);
      });
    }

    function play() {
      stop();
      timer = setInterval(function () { go(index + 1); }, 4200);
    }

    function stop() {
      if (timer) clearInterval(timer);
    }

    prev.addEventListener("click", function () { go(index - 1); play(); });
    next.addEventListener("click", function () { go(index + 1); play(); });
    dots.addEventListener("click", function (event) {
      var btn = event.target.closest("button[data-index]");
      if (btn) { go(Number(btn.dataset.index)); play(); }
    });
    track.parentNode.addEventListener("mouseenter", stop);
    track.parentNode.addEventListener("mouseleave", play);

    play();
  }

  /* ---------------- 秒杀 ---------------- */
  async function wangLoadSeckill() {
    var box = document.getElementById("wangSeckillList");
    if (!box) return;
    var res = await wangApi.listGoods({ hot: true, size: 5, sort: "salesDesc" });
    var list = res.data.list || [];
    box.innerHTML = list.map(function (g) {
      return (
        '<a class="wang-seckill-item" href="detail.html?id=' + g.wang_id + '">' +
          '<img src="' + wangApi.escape(g.wang_cover) + '" alt="' + wangApi.escape(g.wang_title) + '" loading="lazy" />' +
          '<div>' +
            '<h4>' + wangApi.escape(g.wang_title) + '</h4>' +
            '<span class="wang-price"><small>¥</small>' + wangApi.money(g.wang_price) +
              '<del>¥' + wangApi.money(g.wang_original_price) + '</del></span>' +
          '</div>' +
        '</a>'
      );
    }).join("");
  }

  function wangStartClock() {
    var node = document.getElementById("wangSeckillClock");
    if (!node) return;
    function pad(n) { return n < 10 ? "0" + n : "" + n; }
    function tick() {
      var now = new Date();
      var end = new Date(now);
      end.setHours(23, 59, 59, 0);
      var diff = Math.max(0, end - now);
      var h = Math.floor(diff / 3600000);
      var m = Math.floor((diff % 3600000) / 60000);
      var s = Math.floor((diff % 60000) / 1000);
      node.textContent = pad(h) + ":" + pad(m) + ":" + pad(s);
    }
    tick();
    setInterval(tick, 1000);
  }

  /* ---------------- 推荐楼层 ---------------- */
  async function wangLoadRecommend(sort) {
    var grid = document.getElementById("wangRecommendGrid");
    if (!grid) return;
    window.wangSkeletonGrid(grid, 10);
    var res = await wangApi.listGoods({ size: 10, sort: sort || "default" });
    var list = res.data.list || [];
    if (!list.length) {
      grid.innerHTML = '<div class="wang-empty" style="grid-column:1/-1"><i class="bi bi-inbox"></i>暂无推荐商品</div>';
      return;
    }
    grid.innerHTML = list.map(window.wangGoodsCard).join("");
  }

  function wangBindFloorTabs() {
    var tabs = document.getElementById("wangFloorTabs");
    if (!tabs) return;
    tabs.addEventListener("click", function (event) {
      var btn = event.target.closest("button[data-tab]");
      if (!btn) return;
      Array.prototype.forEach.call(tabs.children, function (item) {
        item.classList.remove("is-active");
      });
      btn.classList.add("is-active");
      wangLoadRecommend(btn.dataset.tab);
    });
  }

  /* ---------------- 首屏问候 ---------------- */
  async function wangHeroGreeting() {
    var node = document.getElementById("wangHeroGreeting");
    if (!node) return;
    var profile = await wangApi.getProfile();
    if (profile) {
      node.textContent = "Hi，" + (profile.wang_nickname || profile.wang_username) + "，欢迎回来";
      var actions = document.querySelector(".wang-user-actions");
      if (actions) actions.innerHTML = '<a class="wang-btn wang-btn-sm wang-btn-primary" href="profile.html">进入会员中心</a>';
    }
  }

  /* ---------------- Canvas 粒子 ---------------- */
  function wangInitCanvas() {
    var canvas = document.getElementById("wangHeroCanvas");
    if (!canvas) return;
    var ctx = canvas.getContext("2d");
    var host = canvas.parentNode;
    var points = [];
    var raf = null;
    var running = true;

    function resize() {
      var rect = host.getBoundingClientRect();
      canvas.width = rect.width;
      canvas.height = rect.height;
    }

    function reset() {
      points = [];
      var count = Math.min(70, Math.floor(canvas.width / 20));
      for (var i = 0; i < count; i++) {
        points.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          vx: (Math.random() - 0.5) * 0.45,
          vy: (Math.random() - 0.5) * 0.45,
          r: Math.random() * 1.8 + 0.8
        });
      }
    }

    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (var i = 0; i < points.length; i++) {
        var p = points[i];
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(225,37,27,0.45)";
        ctx.fill();

        for (var j = i + 1; j < points.length; j++) {
          var q = points[j];
          var dx = p.x - q.x;
          var dy = p.y - q.y;
          var dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 110) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = "rgba(225,37,27," + (0.12 * (1 - dist / 110)).toFixed(3) + ")";
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }
      raf = requestAnimationFrame(draw);
    }

    function start() {
      if (running) return;
      running = true;
      draw();
    }

    function stop() {
      running = false;
      if (raf) cancelAnimationFrame(raf);
      raf = null;
    }

    resize();
    reset();
    draw();

    window.addEventListener("resize", function () {
      stop();
      resize();
      reset();
      start();
    });

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) stop();
      else start();
    });
  }

  /* ---------------- 启动 ---------------- */
  document.addEventListener("DOMContentLoaded", function () {
    wangLoadCategories();
    wangInitBanner();
    wangLoadSeckill();
    wangStartClock();
    wangLoadRecommend("default");
    wangBindFloorTabs();
    wangHeroGreeting();
    wangInitCanvas();
  });
})();
