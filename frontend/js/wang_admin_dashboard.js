/*
姓名：wangjiashi | 学号：24001010410
时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
说明：后台仪表盘脚本（统计卡片、ECharts 图表、真实统计接口数据）
*/

(function () {
  "use strict";

  var wangApi = window.wangApi;
  if (!wangApi) return;

  var wangCharts = [];

  function wangInitChart(node, option) {
    if (!node || !window.echarts) return;
    var chart = window.echarts.init(node);
    chart.setOption(option);
    wangCharts.push(chart);
    window.addEventListener("resize", function () { chart.resize(); });
  }

  function wangRenderCharts(stats) {
    var red = "#e1251b";
    var palette = ["#e1251b", "#ff7a45", "#ffc53d", "#36cfc9", "#597ef7", "#9254de", "#f759ab", "#73d13d"];

    wangInitChart(document.getElementById("wangChartCategory"), {
      tooltip: { trigger: "item", formatter: "{b}：{c} 件（{d}%）" },
      legend: { bottom: 0, itemWidth: 10, itemHeight: 10, textStyle: { fontSize: 12 } },
      color: palette,
      series: [{
        type: "pie",
        radius: ["42%", "68%"],
        center: ["50%", "45%"],
        avoidLabelOverlap: true,
        itemStyle: { borderColor: "#fff", borderWidth: 2, borderRadius: 6 },
        label: { formatter: "{b}\n{c} 件", fontSize: 11 },
        data: stats.categories || []
      }]
    });

    var recent = stats.recent || [];
    wangInitChart(document.getElementById("wangChartRecent"), {
      tooltip: { trigger: "axis" },
      grid: { left: 40, right: 20, top: 30, bottom: 40 },
      xAxis: { type: "category", data: recent.map(function (item) { return item.date; }), axisLine: { lineStyle: { color: "#ddd" } } },
      yAxis: { type: "value", minInterval: 1, splitLine: { lineStyle: { color: "#f2f2f2" } } },
      series: [{
        type: "bar",
        data: recent.map(function (item) { return item.value; }),
        barWidth: 18,
        itemStyle: {
          borderRadius: [6, 6, 0, 0],
          color: {
            type: "linear", x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [{ offset: 0, color: "#ff7a45" }, { offset: 1, color: red }]
          }
        }
      }]
    });

    var price = stats.price || [];
    wangInitChart(document.getElementById("wangChartPrice"), {
      tooltip: { trigger: "axis" },
      grid: { left: 40, right: 20, top: 30, bottom: 40 },
      xAxis: { type: "category", data: price.map(function (item) { return item.name; }), axisLabel: { fontSize: 11 } },
      yAxis: { type: "value", minInterval: 1, splitLine: { lineStyle: { color: "#f2f2f2" } } },
      series: [{
        type: "bar",
        data: price.map(function (item) { return item.value; }),
        barWidth: 26,
        itemStyle: { borderRadius: [6, 6, 0, 0], color: "#597ef7" }
      }]
    });

    var hot = (stats.hot || []).slice().reverse();
    wangInitChart(document.getElementById("wangChartHot"), {
      tooltip: { trigger: "axis", axisPointer: { type: "shadow" } },
      grid: { left: 150, right: 30, top: 20, bottom: 30 },
      xAxis: { type: "value", splitLine: { lineStyle: { color: "#f2f2f2" } } },
      yAxis: {
        type: "category",
        data: hot.map(function (item) {
          return item.name.length > 12 ? item.name.slice(0, 12) + "…" : item.name;
        }),
        axisLabel: { fontSize: 11 }
      },
      series: [{
        type: "bar",
        data: hot.map(function (item) { return item.value; }),
        barWidth: 14,
        itemStyle: { borderRadius: [0, 7, 7, 0], color: "#ff7a45" }
      }]
    });
  }

  document.addEventListener("DOMContentLoaded", async function () {
    var profile = await window.wangAdmin.init("admin.html");
    if (!profile) return;

    var res = await wangApi.adminStats();
    if (res.code !== 0 || !res.data) {
      window.wangToast("统计数据加载失败，请检查控制台", "error");
      return;
    }

    var totals = res.data.totals || {};
    document.getElementById("wangStatGoods").textContent = totals.goods || 0;
    document.getElementById("wangStatUsers").textContent = totals.users || 0;
    document.getElementById("wangStatCarts").textContent = totals.carts || 0;
    document.getElementById("wangStatSales").textContent = totals.sales || 0;

    wangRenderCharts(res.data);
  });
})();
