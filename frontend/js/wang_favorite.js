/*
姓名：wangjiashi | 学号：24001010410
时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
说明：我的收藏脚本（列表、取消收藏、加入购物车）
*/

(function () {
  "use strict";

  var wangApi = window.wangApi;
  if (!wangApi) return;

  var wangFavRows = [];

  function wangShowLoginTip() {
    document.getElementById("wangFavBox").classList.add("wang-hidden");
    var box = document.getElementById("wangFavEmpty");
    box.classList.remove("wang-hidden");
    box.innerHTML =
      '<div class="wang-login-tip">' +
        '<i class="bi bi-heart"></i>' +
        "<h3>登录后查看收藏</h3>" +
        "<p>收藏喜欢的商品，随时回来查看</p>" +
        '<a class="wang-btn wang-btn-primary" href="login.html?redirect=favorite.html">立即登录</a>' +
      "</div>";
  }

  function wangRender() {
    var grid = document.getElementById("wangFavGrid");
    document.getElementById("wangFavCount").textContent = "共 " + wangFavRows.length + " 件";
    if (!wangFavRows.length) {
      grid.innerHTML = '<div class="wang-empty" style="grid-column:1/-1"><i class="bi bi-heart"></i>还没有收藏任何商品，去逛逛吧<br /><a class="wang-btn wang-btn-primary" style="margin-top:16px" href="list.html">去逛逛</a></div>';
      return;
    }
    grid.innerHTML = wangFavRows.map(function (row) {
      var goods = row.wang_goods;
      return (
        '<article class="wang-goods-card">' +
          '<a class="wang-goods-thumb" href="detail.html?id=' + goods.wang_id + '">' +
            '<img src="' + wangApi.escape(goods.wang_cover) + '" alt="" loading="lazy" />' +
          "</a>" +
          '<div class="wang-goods-body">' +
            '<a class="wang-goods-title" href="detail.html?id=' + goods.wang_id + '">' + wangApi.escape(goods.wang_title) + "</a>" +
            '<div class="wang-goods-meta"><span class="wang-price"><small>¥</small>' + wangApi.money(goods.wang_price) + "</span></div>" +
            '<div style="display:flex;gap:8px;margin-top:10px">' +
              '<button class="wang-btn wang-btn-sm wang-btn-primary" type="button" data-add="' + goods.wang_id + '"><i class="bi bi-cart-plus"></i> 加购</button>' +
              '<button class="wang-btn wang-btn-sm" type="button" data-remove="' + goods.wang_id + '"><i class="bi bi-heartbreak"></i> 取消</button>' +
            "</div>" +
          "</div>" +
        "</article>"
      );
    }).join("");
  }

  async function wangLoad() {
    var res = await wangApi.listFavorites();
    if (res.code === 401) {
      wangShowLoginTip();
      return;
    }
    wangFavRows = (res.data || []).filter(function (row) { return row.wang_goods; });
    wangRender();
  }

  function wangBind() {
    document.getElementById("wangFavGrid").addEventListener("click", async function (event) {
      var addBtn = event.target.closest("[data-add]");
      if (addBtn) {
        var r1 = await wangApi.addCart(Number(addBtn.dataset.add), 1);
        wangToast(r1.message, r1.code === 0 ? "success" : "error");
        if (r1.code === 0) window.wangRefreshCartCount();
        return;
      }
      var removeBtn = event.target.closest("[data-remove]");
      if (removeBtn) {
        var id = Number(removeBtn.dataset.remove);
        var r2 = await wangApi.toggleFavorite(id);
        wangToast(r2.message, r2.code === 0 ? "success" : "error");
        if (r2.code === 0) {
          wangFavRows = wangFavRows.filter(function (row) { return row.wang_goods.wang_id !== id; });
          wangRender();
        }
      }
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    wangBind();
    wangLoad();
  });
})();
