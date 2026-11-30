/*
姓名：wangjiashi | 学号：24001010410
时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
说明：首页 Canvas 背景动画（粒子连线）
*/

(function () {
  "use strict";

  const yuan_canvas = document.getElementById("yuan_canvas");
  if (!yuan_canvas) {
    return;
  }

  const yuan_ctx = yuan_canvas.getContext("2d");
  const yuan_colors = ["#ff0036", "#ff6a00", "#ff9a3d", "#ffd1c4"];
  const yuan_linkDistance = 130;
  const yuan_mouse = { x: -9999, y: -9999, active: false };

  let yuan_width = 0;
  let yuan_height = 0;
  let yuan_dpr = 1;
  let yuan_particles = [];
  let yuan_rafId = null;

  const yuan_prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 尺寸与 DPR 适配
  function yuan_resize() {
    yuan_dpr = Math.min(window.devicePixelRatio || 1, 2);
    yuan_width = window.innerWidth;
    yuan_height = window.innerHeight;
    yuan_canvas.width = Math.floor(yuan_width * yuan_dpr);
    yuan_canvas.height = Math.floor(yuan_height * yuan_dpr);
    yuan_canvas.style.width = yuan_width + "px";
    yuan_canvas.style.height = yuan_height + "px";
    yuan_ctx.setTransform(yuan_dpr, 0, 0, yuan_dpr, 0, 0);
    yuan_buildParticles();
  }

  // 依据屏幕面积生成粒子
  function yuan_buildParticles() {
    const yuan_area = yuan_width * yuan_height;
    const yuan_count = Math.max(36, Math.min(120, Math.round(yuan_area / 16000)));
    yuan_particles = [];
    for (let yuan_i = 0; yuan_i < yuan_count; yuan_i++) {
      yuan_particles.push({
        x: Math.random() * yuan_width,
        y: Math.random() * yuan_height,
        vx: (Math.random() - 0.5) * 0.45,
        vy: (Math.random() - 0.5) * 0.45,
        r: Math.random() * 1.8 + 0.9,
        color: yuan_colors[Math.floor(Math.random() * yuan_colors.length)]
      });
    }
  }

  // 更新单个粒子位置
  function yuan_updateParticle(yuan_p) {
    yuan_p.x += yuan_p.vx;
    yuan_p.y += yuan_p.vy;

    if (yuan_p.x < -20) yuan_p.x = yuan_width + 20;
    if (yuan_p.x > yuan_width + 20) yuan_p.x = -20;
    if (yuan_p.y < -20) yuan_p.y = yuan_height + 20;
    if (yuan_p.y > yuan_height + 20) yuan_p.y = -20;
  }

  // 绘制粒子与连线
  function yuan_draw() {
    yuan_ctx.clearRect(0, 0, yuan_width, yuan_height);

    for (let yuan_i = 0; yuan_i < yuan_particles.length; yuan_i++) {
      const yuan_p = yuan_particles[yuan_i];
      yuan_updateParticle(yuan_p);

      // 与鼠标的连线
      if (yuan_mouse.active) {
        const yuan_mdx = yuan_p.x - yuan_mouse.x;
        const yuan_mdy = yuan_p.y - yuan_mouse.y;
        const yuan_mdist = Math.sqrt(yuan_mdx * yuan_mdx + yuan_mdy * yuan_mdy);
        if (yuan_mdist < yuan_linkDistance + 40) {
          const yuan_malpha = (1 - yuan_mdist / (yuan_linkDistance + 40)) * 0.5;
          yuan_ctx.strokeStyle = "rgba(255, 106, 0, " + yuan_malpha + ")";
          yuan_ctx.lineWidth = 0.8;
          yuan_ctx.beginPath();
          yuan_ctx.moveTo(yuan_p.x, yuan_p.y);
          yuan_ctx.lineTo(yuan_mouse.x, yuan_mouse.y);
          yuan_ctx.stroke();
        }
      }

      // 粒子之间的连线
      for (let yuan_j = yuan_i + 1; yuan_j < yuan_particles.length; yuan_j++) {
        const yuan_q = yuan_particles[yuan_j];
        const yuan_dx = yuan_p.x - yuan_q.x;
        const yuan_dy = yuan_p.y - yuan_q.y;
        const yuan_dist = Math.sqrt(yuan_dx * yuan_dx + yuan_dy * yuan_dy);
        if (yuan_dist < yuan_linkDistance) {
          const yuan_alpha = (1 - yuan_dist / yuan_linkDistance) * 0.28;
          yuan_ctx.strokeStyle = "rgba(255, 0, 54, " + yuan_alpha + ")";
          yuan_ctx.lineWidth = 0.7;
          yuan_ctx.beginPath();
          yuan_ctx.moveTo(yuan_p.x, yuan_p.y);
          yuan_ctx.lineTo(yuan_q.x, yuan_q.y);
          yuan_ctx.stroke();
        }
      }

      // 粒子本体
      yuan_ctx.beginPath();
      yuan_ctx.fillStyle = yuan_p.color;
      yuan_ctx.globalAlpha = 0.75;
      yuan_ctx.arc(yuan_p.x, yuan_p.y, yuan_p.r, 0, Math.PI * 2);
      yuan_ctx.fill();
      yuan_ctx.globalAlpha = 1;
    }
  }

  // 动画循环
  function yuan_loop() {
    yuan_draw();
    yuan_rafId = window.requestAnimationFrame(yuan_loop);
  }

  function yuan_start() {
    if (yuan_prefersReduced) {
      yuan_draw();
      return;
    }
    if (yuan_rafId === null) {
      yuan_loop();
    }
  }

  function yuan_stop() {
    if (yuan_rafId !== null) {
      window.cancelAnimationFrame(yuan_rafId);
      yuan_rafId = null;
    }
  }

  // 鼠标 / 触摸跟随
  window.addEventListener("mousemove", function (yuan_event) {
    yuan_mouse.x = yuan_event.clientX;
    yuan_mouse.y = yuan_event.clientY;
    yuan_mouse.active = true;
  });

  window.addEventListener("mouseleave", function () {
    yuan_mouse.active = false;
  });

  window.addEventListener("touchmove", function (yuan_event) {
    const yuan_touch = yuan_event.touches[0];
    if (yuan_touch) {
      yuan_mouse.x = yuan_touch.clientX;
      yuan_mouse.y = yuan_touch.clientY;
      yuan_mouse.active = true;
    }
  }, { passive: true });

  // 页面不可见时暂停，节省性能
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) {
      yuan_stop();
    } else {
      yuan_start();
    }
  });

  window.addEventListener("resize", yuan_resize);

  yuan_resize();
  yuan_start();

  console.log("[yuan] 首页 Canvas 背景动画已启动");
  console.log("[yuan] supabase-js 是否加载：", typeof window.supabase !== "undefined");
})();
