/*
姓名：wangjiashi | 学号：24001010410
时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
说明：购物车脚本（列表、全选/单选、数量加减、删除、合计、结算演示）
*/

(function () {
  "use strict";

  var wangApi = window.wangApi;
  if (!wangApi) return;

  var wangCartRows = [];

  function wangShowLoginTip() {
    document.getElementById("wangCartBox").classList.add("wang-hidden");
    var box = document.getElementById("wangCartEmpty");
    box.classList.remove("wang-hidden");
    box.innerHTML =
      '<div class="wang-login-tip">' +
        '<i class="bi bi-cart-x"></i>' +
        "<h3>登录后查看购物车</h3>" +
        "<p>登录即可同步你的购物车商品与收藏</p>" +
        '<a class="wang-btn wang-btn-primary" href="login.html?redirect=cart.html">立即登录</a>' +
      "</div>";
  }

  function wangRenderRows() {
    var box = document.getElementById("wangCartRows");
    if (!wangCartRows.length) {
      box.innerHTML = '<div class="wang-empty"><i class="bi bi-cart-x"></i>购物车还是空的，去挑几件好物吧<br /><a class="wang-btn wang-btn-primary" style="margin-top:16px" href="list.html">去逛逛</a></div>';
      document.getElementById("wangCartBar").classList.add("wang-hidden");
      return;
    }
    document.getElementById("wangCartBar").classList.remove("wang-hidden");

    box.innerHTML = wangCartRows.map(function (row) {
      var goods = row.wang_goods || {};
      var price = Number(goods.wang_price || 0);
      return (
        '<div class="wang-cart-row" data-id="' + row.wang_id + '">' +
          '<label class="wang-check"><input type="checkbox" class="wang-cart-check" ' + (row.wang_checked ? "checked" : "") + " /></label>" +
          '<div class="wang-cart-goods">' +
            '<a href="detail.html?id=' + goods.wang_id + '"><img src="' + wangApi.escape(goods.wang_cover || "images/goods/placeholder.jpg") + '" alt="" /></a>' +
            '<div>' +
              '<a href="detail.html?id=' + goods.wang_id + '">' + wangApi.escape(goods.wang_title || "商品已下架") + "</a>" +
              "<p>" + wangApi.escape(goods.wang_subtitle || "") + "</p>" +
            "</div>" +
          "</div>" +
          '<span class="wang-price">¥' + wangApi.money(price) + "</span>" +
          '<div class="wang-qty">' +
            '<button type="button" class="wang-cart-minus">-</button>' +
            '<input type="number" class="wang-cart-qty" value="' + row.wang_quantity + '" min="1" max="99" />' +
            '<button type="button" class="wang-cart-plus">+</button>' +
          "</div>" +
          '<span class="wang-cart-sum">¥' + wangApi.money(price * row.wang_quantity) + "</span>" +
          '<button class="wang-cart-del wang-cart-remove" type="button"><i class="bi bi-trash"></i> 删除</button>' +
        "</div>"
      );
    }).join("");

    wangUpdateSummary();
  }

  function wangUpdateSummary() {
    var selected = wangCartRows.filter(function (row) { return row.wang_checked; });
    var count = selected.reduce(function (sum, row) { return sum + row.wang_quantity; }, 0);
    var amount = selected.reduce(function (sum, row) {
      var price = Number((row.wang_goods || {}).wang_price || 0);
      return sum + price * row.wang_quantity;
    }, 0);
    document.querySelector("#wangCartBar .wang-cart-total strong").textContent = "¥" + wangApi.money(amount);
    document.getElementById("wangCartSelectedInfo").textContent = "已选 " + count + " 件";
    var allChecked = wangCartRows.length > 0 && wangCartRows.every(function (row) { return row.wang_checked; });
    document.getElementById("wangCartAll").checked = allChecked;
    document.getElementById("wangCartAllBottom").checked = allChecked;
  }

  async function wangLoadCart() {
    var res = await wangApi.listCart();
    if (res.code === 401) {
      wangShowLoginTip();
      return;
    }
    wangCartRows = (res.data || []).filter(function (row) { return row.wang_goods; });
    wangRenderRows();
  }

  async function wangToggleChecked(cartId, checked) {
    var row = wangCartRows.find(function (item) { return item.wang_id === cartId; });
    if (!row) return;
    row.wang_checked = checked;
    await wangApi.updateCart(cartId, { wang_checked: checked });
    wangUpdateSummary();
  }

  async function wangChangeQty(cartId, quantity) {
    var row = wangCartRows.find(function (item) { return item.wang_id === cartId; });
    if (!row) return;
    row.wang_quantity = quantity;
    await wangApi.updateCart(cartId, { wang_quantity: quantity });
    wangRenderRows();
  }

  function wangBindEvents() {
    var rows = document.getElementById("wangCartRows");

    rows.addEventListener("click", async function (event) {
      var cartRow = event.target.closest(".wang-cart-row");
      if (!cartRow) return;
      var cartId = Number(cartRow.dataset.id);
      var item = wangCartRows.find(function (row) { return row.wang_id === cartId; });
      if (!item) return;

      if (event.target.classList.contains("wang-cart-minus")) {
        await wangChangeQty(cartId, Math.max(1, item.wang_quantity - 1));
      } else if (event.target.classList.contains("wang-cart-plus")) {
        await wangChangeQty(cartId, Math.min(99, item.wang_quantity + 1));
      } else if (event.target.classList.contains("wang-cart-remove")) {
        var result = await wangApi.removeCart(cartId);
        wangToast(result.message, result.code === 0 ? "success" : "error");
        if (result.code === 0) {
          wangCartRows = wangCartRows.filter(function (row) { return row.wang_id !== cartId; });
          wangRenderRows();
          window.wangRefreshCartCount();
        }
      }
    });

    rows.addEventListener("change", function (event) {
      var cartRow = event.target.closest(".wang-cart-row");
      if (!cartRow) return;
      var cartId = Number(cartRow.dataset.id);
      if (event.target.classList.contains("wang-cart-check")) {
        wangToggleChecked(cartId, event.target.checked);
      } else if (event.target.classList.contains("wang-cart-qty")) {
        wangChangeQty(cartId, Math.min(99, Math.max(1, Number(event.target.value) || 1)));
      }
    });

    function bindAll(id) {
      document.getElementById(id).addEventListener("change", async function (event) {
        var checked = event.target.checked;
        wangCartRows.forEach(function (row) { row.wang_checked = checked; });
        wangRenderRows();
        for (var i = 0; i < wangCartRows.length; i++) {
          await wangApi.updateCart(wangCartRows[i].wang_id, { wang_checked: checked });
        }
      });
    }
    bindAll("wangCartAll");
    bindAll("wangCartAllBottom");

    document.getElementById("wangCartRemoveChecked").onclick = async function () {
      var selected = wangCartRows.filter(function (row) { return row.wang_checked; });
      if (!selected.length) {
        wangToast("请先选择要删除的商品", "error");
        return;
      }
      for (var i = 0; i < selected.length; i++) {
        await wangApi.removeCart(selected[i].wang_id);
      }
      wangToast("已删除选中商品", "success");
      wangCartRows = wangCartRows.filter(function (row) { return !row.wang_checked; });
      wangRenderRows();
      window.wangRefreshCartCount();
    };

    document.getElementById("wangCartCheckout").onclick = function () {
      var selected = wangCartRows.filter(function (row) { return row.wang_checked; });
      if (!selected.length) {
        wangToast("请先选择要结算的商品", "error");
        return;
      }
      wangToast("演示环境：已生成订单，暂不接入真实支付", "success");
    };
  }

  document.addEventListener("DOMContentLoaded", function () {
    wangBindEvents();
    wangLoadCart();
  });
})();
