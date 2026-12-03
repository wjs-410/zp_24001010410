/*
姓名：wangjiashi | 学号：24001010410
时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
说明：商品详情页脚本（URL 传参加载、图集切换、放大镜、数量加减、加购、收藏、相关推荐）
*/

(function () {
  "use strict";

  var wangApi = window.wangApi;
  if (!wangApi) return;

  var wangGoods = null;
  var wangQty = 1;

  function wangRenderGallery(goods) {
    var images = (goods.wang_images && goods.wang_images.length) ? goods.wang_images.slice() : [goods.wang_cover];
    if (!images.length || !images[0]) images = ["images/goods/placeholder.jpg"];

    var mainImg = document.getElementById("wangGalleryImg");
    mainImg.src = images[0];

    var thumbs = document.getElementById("wangGalleryThumbs");
    thumbs.innerHTML = images.map(function (src, index) {
      return '<img src="' + wangApi.escape(src) + '" data-index="' + index + '" class="' + (index === 0 ? "is-active" : "") + '" alt="缩略图" />';
    }).join("");

    thumbs.onclick = function (event) {
      var img = event.target.closest("img[data-index]");
      if (!img) return;
      Array.prototype.forEach.call(thumbs.children, function (item) { item.classList.remove("is-active"); });
      img.classList.add("is-active");
      mainImg.src = img.src;
    };

    wangInitZoom(mainImg);
  }

  function wangInitZoom(mainImg) {
    var main = document.getElementById("wangGalleryMain");
    var lens = document.getElementById("wangZoomLens");
    var panel = document.getElementById("wangZoomPanel");
    if (!main || window.innerWidth < 1360) return;

    main.addEventListener("mouseenter", function () {
      lens.style.display = "block";
      panel.style.display = "block";
      panel.style.backgroundImage = "url('" + mainImg.src + "')";
      panel.style.backgroundSize = main.offsetWidth * 2.2 + "px " + main.offsetHeight * 2.2 + "px";
    });

    main.addEventListener("mouseleave", function () {
      lens.style.display = "none";
      panel.style.display = "none";
    });

    main.addEventListener("mousemove", function (event) {
      var rect = main.getBoundingClientRect();
      var x = event.clientX - rect.left;
      var y = event.clientY - rect.top;
      var lensW = lens.offsetWidth;
      var lensH = lens.offsetHeight;
      var left = Math.max(0, Math.min(x - lensW / 2, rect.width - lensW));
      var top = Math.max(0, Math.min(y - lensH / 2, rect.height - lensH));
      lens.style.left = left + "px";
      lens.style.top = top + "px";
      var ratio = 2.2;
      panel.style.backgroundPosition = "-" + left * ratio + "px -" + top * ratio + "px";
    });
  }

  async function wangLoadDetail() {
    var id = wangApi.param("id");
    if (!id) {
      document.getElementById("wangDetailTitle").textContent = "缺少商品 id 参数";
      return;
    }
    if (!/^\d+$/.test(id)) {
      document.getElementById("wangDetailTitle").textContent = "商品不存在或已下架";
      return;
    }
    var res = await wangApi.getGoods(id);
    if (!res.data) {
      document.getElementById("wangDetailTitle").textContent = "商品不存在或已下架";
      return;
    }
    wangGoods = res.data;

    document.title = wangGoods.wang_title + " - 京选商城";
    document.getElementById("wangDetailTitle").textContent = wangGoods.wang_title;
    document.getElementById("wangDetailSub").textContent = wangGoods.wang_subtitle || "京选自营 · 品质保障";
    document.getElementById("wangDetailPrice").textContent = wangApi.money(wangGoods.wang_price);
    document.getElementById("wangDetailOriginal").textContent =
      Number(wangGoods.wang_original_price) > Number(wangGoods.wang_price) ? "¥" + wangApi.money(wangGoods.wang_original_price) : "";
    document.getElementById("wangDetailSales").textContent = wangGoods.wang_sales || 0;
    document.getElementById("wangDetailStock").textContent = wangGoods.wang_stock || 0;

    var tags = (wangGoods.wang_tags || []).slice();
    if (wangGoods.wang_is_hot) tags.unshift("热销爆款");
    if (wangGoods.wang_is_new) tags.unshift("新品首发");
    document.getElementById("wangDetailTags").innerHTML = tags.map(function (tag) {
      return "<span>" + wangApi.escape(tag) + "</span>";
    }).join("");

    var crumb = document.getElementById("wangDetailCrumb");
    var catName = wangGoods.wang_category ? wangGoods.wang_category.wang_name : "商品";
    var catId = wangGoods.wang_category ? wangGoods.wang_category.wang_id : "";
    crumb.innerHTML = '<a href="index.html">首页</a><span>/</span><a href="list.html?categoryId=' + catId + '">' + wangApi.escape(catName) + '</a><span>/</span><a>' + wangApi.escape(wangGoods.wang_title) + '</a>';

    wangRenderGallery(wangGoods);
    wangRenderPanel("desc");

    var related = await wangApi.relatedGoods(wangGoods.wang_category_id, wangGoods.wang_id, 5);
    document.getElementById("wangRelatedGrid").innerHTML = related.length
      ? related.map(wangGoodsCard).join("")
      : '<div class="wang-empty" style="grid-column:1/-1"><i class="bi bi-inbox"></i>暂无相关推荐</div>';

    var fav = await wangApi.isFavorite(wangGoods.wang_id);
    wangUpdateFavButton(fav);
    wangSaveHistory(wangGoods.wang_id);
  }

  function wangSaveHistory(goodsId) {
    try {
      var ids = JSON.parse(localStorage.getItem("wang_view_history") || "[]");
      ids = ids.filter(function (id) { return String(id) !== String(goodsId); });
      ids.unshift(Number(goodsId));
      localStorage.setItem("wang_view_history", JSON.stringify(ids.slice(0, 12)));
    } catch (err) {
      console.error("[wang] 浏览历史写入失败", err);
    }
  }

  function wangRenderPanel(tab) {
    var panel = document.getElementById("wangDetailPanel");
    if (!wangGoods) return;
    if (tab === "desc") {
      panel.innerHTML =
        "<h3 style='font-size:16px;margin-bottom:12px'>商品介绍</h3>" +
        "<p>" + wangApi.escape(wangGoods.wang_description || "暂无详细介绍") + "</p>" +
        "<p style='margin-top:14px;color:#666'>" +
        "本商品由京选自营仓直发，支持七天无理由退货。下单后 18:00 前付款当日发出，一般 1-2 天送达。" +
        "</p>";
    } else if (tab === "spec") {
      var rows = [
        ["商品编号", "WANG-" + wangGoods.wang_id],
        ["商品分类", wangGoods.wang_category ? wangGoods.wang_category.wang_name : "—"],
        ["商品标签", (wangGoods.wang_tags || []).join(" / ") || "—"],
        ["当前售价", "¥" + wangApi.money(wangGoods.wang_price)],
        ["市场价", "¥" + wangApi.money(wangGoods.wang_original_price)],
        ["库存数量", wangGoods.wang_stock + " 件"],
        ["累计销量", wangGoods.wang_sales + " 件"],
        ["上架状态", wangGoods.wang_status === "on" ? "在售" : "已下架"]
      ];
      panel.innerHTML = '<table class="wang-spec-table"><tbody>' + rows.map(function (row) {
        return "<tr><th>" + row[0] + "</th><td>" + wangApi.escape(String(row[1])) + "</td></tr>";
      }).join("") + "</tbody></table>";
    } else {
      panel.innerHTML =
        "<h3 style='font-size:16px;margin-bottom:12px'>售后说明</h3>" +
        "<p>1. 七天无理由退货：签收后 7 天内，商品保持完好可申请退货。</p>" +
        "<p>2. 质量问题：自签收之日起 15 天内可换货，运费由平台承担。</p>" +
        "<p>3. 全国联保：数码家电类商品享受品牌官方联保服务。</p>" +
        "<p>4. 客服支持：右下角智能客服 9:00-22:00 在线，也可在个人中心提交售后申请。</p>";
    }
  }

  function wangUpdateFavButton(favored) {
    var btn = document.getElementById("wangFavBtn");
    if (!btn) return;
    btn.innerHTML = favored
      ? '<i class="bi bi-heart-fill" style="color:#e1251b"></i> 已收藏'
      : '<i class="bi bi-heart"></i> 收藏';
    btn.dataset.favored = favored ? "1" : "0";
  }

  async function wangDoAddCart() {
    var result = await wangApi.addCart(wangGoods.wang_id, wangQty);
    if (result.code === 401) {
      wangToast("请先登录后再加入购物车", "error");
      setTimeout(function () { window.location.href = "login.html?redirect=" + encodeURIComponent("detail.html?id=" + wangGoods.wang_id); }, 700);
      return false;
    }
    wangToast(result.message, result.code === 0 ? "success" : "error");
    if (result.code === 0) window.wangRefreshCartCount();
    return result.code === 0;
  }

  function wangBindActions() {
    var input = document.getElementById("wangQtyInput");
    document.getElementById("wangQtyMinus").onclick = function () {
      wangQty = Math.max(1, Number(input.value) - 1);
      input.value = wangQty;
    };
    document.getElementById("wangQtyPlus").onclick = function () {
      wangQty = Math.min(99, Number(input.value) + 1);
      input.value = wangQty;
    };
    input.onchange = function () {
      wangQty = Math.min(99, Math.max(1, Number(input.value) || 1));
      input.value = wangQty;
    };

    document.getElementById("wangAddCart").onclick = async function () {
      if (wangGoods) await wangDoAddCart();
    };

    document.getElementById("wangBuyNow").onclick = async function () {
      if (!wangGoods) return;
      var ok = await wangDoAddCart();
      if (ok) setTimeout(function () { window.location.href = "cart.html"; }, 500);
    };

    document.getElementById("wangFavBtn").onclick = async function () {
      if (!wangGoods) return;
      var result = await wangApi.toggleFavorite(wangGoods.wang_id);
      if (result.code === 401) {
        wangToast("请先登录后再收藏", "error");
        setTimeout(function () { window.location.href = "login.html"; }, 700);
        return;
      }
      wangToast(result.message, result.code === 0 ? "success" : "error");
      if (result.code === 0) wangUpdateFavButton(result.data.favored);
    };

    var tabs = document.getElementById("wangDetailTabs");
    tabs.onclick = function (event) {
      var btn = event.target.closest("button[data-tab]");
      if (!btn) return;
      Array.prototype.forEach.call(tabs.children, function (item) { item.classList.remove("is-active"); });
      btn.classList.add("is-active");
      wangRenderPanel(btn.dataset.tab);
    };
  }

  document.addEventListener("DOMContentLoaded", function () {
    wangBindActions();
    wangLoadDetail();
  });
})();
