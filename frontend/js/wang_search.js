/*
姓名：wangjiashi | 学号：24001010410
时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
说明：搜索结果页脚本（关键词搜索、搜索历史、热门搜索、排序、分页、空状态）
*/

(function () {
  "use strict";

  var wangApi = window.wangApi;
  if (!wangApi) return;

  var WANG_HISTORY_KEY = "wang_search_history";
  var wangKeyword = wangApi.param("keyword") || "";
  var wangSort = wangApi.param("sort") || "default";
  var wangPage = Number(wangApi.param("page") || 1);
  var wangTotal = 0;

  var wangHotWords = ["降噪耳机", "5G 手机", "轻薄笔记本", "变频空调", "精华液", "每日坚果", "四件套", "跑步机"];

  function wangReadHistory() {
    try {
      return JSON.parse(localStorage.getItem(WANG_HISTORY_KEY) || "[]");
    } catch (err) {
      return [];
    }
  }

  function wangWriteHistory(keyword) {
    var list = wangReadHistory().filter(function (item) { return item !== keyword; });
    list.unshift(keyword);
    localStorage.setItem(WANG_HISTORY_KEY, JSON.stringify(list.slice(0, 8)));
  }

  function wangRenderHistory() {
    var box = document.getElementById("wangHistory");
    var list = wangReadHistory();
    if (!list.length) {
      box.innerHTML = '<span class="wang-muted" style="font-size:13px">暂无搜索历史</span>';
      return;
    }
    box.innerHTML = list.map(function (item) {
      return '<button type="button" data-keyword="' + wangApi.escape(item) + '">' + wangApi.escape(item) + '</button>';
    }).join("") + '<button type="button" data-clear="1" style="color:#999"><i class="bi bi-trash"></i> 清空</button>';

    box.onclick = function (event) {
      var btn = event.target.closest("button");
      if (!btn) return;
      if (btn.dataset.clear) {
        localStorage.removeItem(WANG_HISTORY_KEY);
        wangRenderHistory();
        return;
      }
      if (btn.dataset.keyword) {
        window.location.href = "search.html?keyword=" + encodeURIComponent(btn.dataset.keyword);
      }
    };
  }

  function wangRenderHot() {
    var box = document.getElementById("wangHotWords");
    box.innerHTML = wangHotWords.map(function (word) {
      return '<button type="button" data-keyword="' + wangApi.escape(word) + '">' + wangApi.escape(word) + '</button>';
    }).join("");
    box.onclick = function (event) {
      var btn = event.target.closest("button[data-keyword]");
      if (btn) window.location.href = "search.html?keyword=" + encodeURIComponent(btn.dataset.keyword);
    };
  }

  async function wangSearch() {
    var grid = document.getElementById("wangSearchGrid");
    var info = document.getElementById("wangSearchInfo");
    var crumb = document.getElementById("wangSearchCrumb");

    if (!wangKeyword) {
      grid.innerHTML = '<div class="wang-empty" style="grid-column:1/-1"><i class="bi bi-search"></i>请输入关键词开始搜索</div>';
      info.textContent = "请输入关键词";
      document.getElementById("wangSearchPagination").innerHTML = "";
      return;
    }

    wangWriteHistory(wangKeyword);
    wangRenderHistory();
    crumb.textContent = " / " + wangKeyword;
    info.textContent = "正在搜索「" + wangKeyword + "」…";
    wangSkeletonGrid(grid, 10);

    var res = await wangApi.listGoods({
      keyword: wangKeyword,
      sort: wangSort,
      page: wangPage,
      size: 15
    });
    var data = res.data;
    var list = data.list || [];
    wangTotal = data.total;
    info.innerHTML = "关键词「<strong>" + wangApi.escape(wangKeyword) + "</strong>」共找到 <strong>" + data.total + "</strong> 件商品";

    if (!list.length) {
      grid.innerHTML =
        '<div class="wang-empty" style="grid-column:1/-1"><i class="bi bi-emoji-frown"></i>' +
        '没有找到与「' + wangApi.escape(wangKeyword) + '」相关的商品<br />' +
        '<span style="font-size:13px">换个关键词试试，或看看下面的热门搜索</span></div>';
      document.getElementById("wangSearchPagination").innerHTML = "";
      return;
    }

    grid.innerHTML = list.map(wangGoodsCard).join("");
    wangRenderPagination(document.getElementById("wangSearchPagination"), data.page, data.pages, function (page) {
      window.location.href = "search.html?keyword=" + encodeURIComponent(wangKeyword) + "&sort=" + wangSort + "&page=" + page;
    });
  }

  function wangBindSort() {
    var bar = document.getElementById("wangSearchSort");
    Array.prototype.forEach.call(bar.querySelectorAll("button[data-sort]"), function (btn) {
      btn.classList.toggle("is-active", btn.dataset.sort === wangSort);
    });
    bar.onclick = function (event) {
      var btn = event.target.closest("button[data-sort]");
      if (!btn) return;
      window.location.href = "search.html?keyword=" + encodeURIComponent(wangKeyword) + "&sort=" + btn.dataset.sort;
    };
  }

  document.addEventListener("DOMContentLoaded", function () {
    wangRenderHistory();
    wangRenderHot();
    wangBindSort();
    wangSearch();
  });
})();
