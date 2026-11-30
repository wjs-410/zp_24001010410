/*
姓名：wangjiashi | 学号：24001010410
时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
说明：新闻列表页逻辑（从 Supabase 读取 yuan_news 表并渲染）
*/

(function () {
  "use strict";

  const yuan_listEl = document.getElementById("yuan_news_list");
  const yuan_filtersEl = document.getElementById("yuan_news_filters");
  const yuan_totalEl = document.getElementById("yuan_news_total");

  let yuan_allNews = [];
  let yuan_currentCategory = "全部";

  // 各分类对应的封面图（图片位于 frontend/images/）
  const yuan_coverMap = {
    "平台动态": "images/news-platform.jpg",
    "品牌资讯": "images/news-brand.jpg",
    "技术前沿": "images/news-tech.jpg",
    "物流仓储": "images/news-logistics.jpg",
    "消费趋势": "images/news-trend.jpg",
    "营销活动": "images/news-marketing.jpg"
  };
  const yuan_defaultCover = "images/news-platform.jpg";

  function yuan_coverOf(yuan_category) {
    return yuan_coverMap[yuan_category] || yuan_defaultCover;
  }

  // HTML 转义，避免注入
  function yuan_escapeHtml(yuan_value) {
    return String(yuan_value == null ? "" : yuan_value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  // 日期格式化：2026-11-12
  function yuan_formatDate(yuan_value) {
    if (!yuan_value) return "-";
    const yuan_date = new Date(yuan_value);
    if (isNaN(yuan_date.getTime())) return "-";
    const yuan_y = yuan_date.getFullYear();
    const yuan_m = String(yuan_date.getMonth() + 1).padStart(2, "0");
    const yuan_d = String(yuan_date.getDate()).padStart(2, "0");
    return yuan_y + "-" + yuan_m + "-" + yuan_d;
  }

  // 阅读量格式化
  function yuan_formatViews(yuan_value) {
    const yuan_num = Number(yuan_value) || 0;
    if (yuan_num >= 10000) {
      return (yuan_num / 10000).toFixed(1) + " 万";
    }
    return String(yuan_num);
  }

  // 加载新闻数据
  async function yuan_loadNews() {
    const yuan_client = window.yuan_supabaseClient;

    if (!yuan_client) {
      console.error("[yuan] Supabase 客户端不可用，无法加载新闻数据");
      yuan_renderError("数据加载失败", "Supabase 客户端未初始化，请检查脚本引入。");
      return;
    }

    const yuan_result = await yuan_client
      .from("yuan_news")
      .select("*")
      .order("yuan_published_at", { ascending: false });

    if (yuan_result.error) {
      console.error("[yuan] 查询新闻列表失败：", yuan_result.error);
      yuan_renderError("数据加载失败", yuan_result.error.message || "请稍后重试。");
      return;
    }

    yuan_allNews = yuan_result.data || [];
    console.log("[yuan] 新闻列表数据（共 " + yuan_allNews.length + " 条）：", yuan_allNews);

    if (yuan_totalEl) {
      yuan_totalEl.textContent = String(yuan_allNews.length);
    }

    yuan_renderFilters();
    yuan_renderList();
  }

  // 渲染分类筛选
  function yuan_renderFilters() {
    if (!yuan_filtersEl) return;

    const yuan_categories = ["全部"];
    yuan_allNews.forEach(function (yuan_item) {
      if (yuan_item.yuan_category && yuan_categories.indexOf(yuan_item.yuan_category) === -1) {
        yuan_categories.push(yuan_item.yuan_category);
      }
    });

    yuan_filtersEl.innerHTML = yuan_categories
      .map(function (yuan_cat) {
        const yuan_active = yuan_cat === yuan_currentCategory ? " yuan_news_filter--active" : "";
        return (
          '<button type="button" class="yuan_news_filter' + yuan_active + '" data-yuan-category="' +
          yuan_escapeHtml(yuan_cat) + '">' + yuan_escapeHtml(yuan_cat) + "</button>"
        );
      })
      .join("");

    Array.prototype.forEach.call(
      yuan_filtersEl.querySelectorAll(".yuan_news_filter"),
      function (yuan_btn) {
        yuan_btn.addEventListener("click", function () {
          yuan_currentCategory = yuan_btn.getAttribute("data-yuan-category");
          yuan_renderFilters();
          yuan_renderList();
        });
      }
    );
  }

  // 渲染列表
  function yuan_renderList() {
    if (!yuan_listEl) return;

    const yuan_filtered = yuan_allNews.filter(function (yuan_item) {
      return yuan_currentCategory === "全部" || yuan_item.yuan_category === yuan_currentCategory;
    });

    if (yuan_filtered.length === 0) {
      yuan_listEl.innerHTML =
        '<div class="yuan_news_empty"><strong>暂无新闻</strong>当前分类下还没有内容。</div>';
      return;
    }

    yuan_listEl.innerHTML = yuan_filtered
      .map(function (yuan_item, yuan_index) {
        const yuan_featuredClass = yuan_item.yuan_is_featured ? " yuan_news_item--featured" : "";
        const yuan_featuredBadge = yuan_item.yuan_is_featured
          ? '<span class="yuan_news_featured">精选</span>'
          : "";
        const yuan_tags = Array.isArray(yuan_item.yuan_tags) && yuan_item.yuan_tags.length
          ? yuan_item.yuan_tags
              .map(function (yuan_tag) {
                return '<span class="yuan_news_tag">' + yuan_escapeHtml(yuan_tag) + "</span>";
              })
              .join("")
          : "";

        return (
          '<article class="yuan_news_item' + yuan_featuredClass + '" style="animation-delay:' +
          (yuan_index * 0.04).toFixed(2) + 's">' +
            '<div class="yuan_news_item__cover-wrap">' +
              '<img class="yuan_news_item__cover" src="' + yuan_coverOf(yuan_item.yuan_category) +
              '" alt="' + yuan_escapeHtml(yuan_item.yuan_category) + '配图" loading="lazy" />' +
              '<span class="yuan_news_item__no">' + String(yuan_index + 1).padStart(2, "0") + "</span>" +
            "</div>" +
            '<div class="yuan_news_item__body">' +
              '<div class="yuan_news_item__top">' +
                '<span class="yuan_news_tag">' + yuan_escapeHtml(yuan_item.yuan_category) + "</span>" +
                yuan_featuredBadge +
                yuan_tags +
              "</div>" +
              '<h2 class="yuan_news_item__title">' + yuan_escapeHtml(yuan_item.yuan_title) + "</h2>" +
              '<p class="yuan_news_item__summary">' + yuan_escapeHtml(yuan_item.yuan_summary) + "</p>" +
              '<div class="yuan_news_item__meta">' +
                "<span>" + yuan_escapeHtml(yuan_item.yuan_author) + "</span>" +
                '<span class="yuan_news_item__dot"></span>' +
                "<span>" + yuan_formatDate(yuan_item.yuan_published_at) + "</span>" +
                '<span class="yuan_news_item__dot"></span>' +
                "<span>" + yuan_formatViews(yuan_item.yuan_views) + " 次阅读</span>" +
              "</div>" +
            "</div>" +
          "</article>"
        );
      })
      .join("");
  }

  // 错误状态
  function yuan_renderError(yuan_title, yuan_message) {
    if (!yuan_listEl) return;
    yuan_listEl.innerHTML =
      '<div class="yuan_news_empty"><strong>' + yuan_escapeHtml(yuan_title) + "</strong>" +
      yuan_escapeHtml(yuan_message) + "</div>";
  }

  yuan_loadNews();

  console.log("[yuan] 新闻列表页初始化完成");
})();
