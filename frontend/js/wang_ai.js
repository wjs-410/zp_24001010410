/*
姓名：wangjiashi | 学号：24001010410
时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
说明：全站 AI 客服（悬浮窗、多轮对话、商品检索增强、SSE 流式输出、商品卡片、本地兜底）
*/

(function () {
  "use strict";

  var wangApi = window.wangApi;
  if (!wangApi) return;

  /* 公开的无密钥大模型接口（OpenAI 兼容协议，支持 SSE 流式输出） */
  var WANG_AI_ENDPOINT = "https://text.pollinations.ai/openai";
  var WANG_AI_MODEL = "openai";

  var wangAiHistory = [];
  var wangAiBusy = false;
  var wangAiOpened = false;
  var wangAiPanel = null;
  var wangAiBody = null;

  var wangQuickQuestions = ["推荐一款降噪耳机", "手机有什么优惠", "退货规则是什么", "运费怎么算"];

  /* ---------------- 结构 ---------------- */
  function wangBuildWidget() {
    var fab = document.createElement("button");
    fab.className = "wang-ai-fab";
    fab.type = "button";
    fab.innerHTML = '<i class="bi bi-robot"></i> 智能客服';
    document.body.appendChild(fab);

    var panel = document.createElement("section");
    panel.className = "wang-ai-panel";
    panel.innerHTML =
      '<div class="wang-ai-head">' +
        '<i class="bi bi-stars" style="font-size:22px"></i>' +
        '<div><h3>京选智能客服</h3><p>商品推荐 · 售后咨询 · 实时响应</p></div>' +
        '<button class="wang-ai-close" type="button" title="收起"><i class="bi bi-x-lg"></i></button>' +
      '</div>' +
      '<div class="wang-ai-body" id="wangAiBody"></div>' +
      '<div class="wang-ai-quick" id="wangAiQuick">' +
        wangQuickQuestions.map(function (q) {
          return '<button type="button" data-q="' + wangApi.escape(q) + '">' + wangApi.escape(q) + '</button>';
        }).join("") +
      '</div>' +
      '<div class="wang-ai-foot">' +
        '<textarea id="wangAiInput" placeholder="输入你的问题，回车发送"></textarea>' +
        '<button class="wang-ai-send" type="button" id="wangAiSend">发送</button>' +
      '</div>';
    document.body.appendChild(panel);

    wangAiPanel = panel;
    wangAiBody = panel.querySelector("#wangAiBody");

    function openPanel() {
      panel.classList.add("is-open");
      if (!wangAiOpened) {
        wangAiOpened = true;
        wangAddMessage("bot", "你好，我是京选智能客服小京。可以帮你挑商品、查优惠和售后规则，也能直接把商品加入购物车。");
      }
      setTimeout(function () {
        var input = panel.querySelector("#wangAiInput");
        if (input) input.focus();
      }, 200);
    }

    fab.addEventListener("click", function () {
      if (panel.classList.contains("is-open")) panel.classList.remove("is-open");
      else openPanel();
    });

    panel.querySelector(".wang-ai-close").addEventListener("click", function () {
      panel.classList.remove("is-open");
    });

    panel.querySelector("#wangAiQuick").addEventListener("click", function (event) {
      var btn = event.target.closest("button[data-q]");
      if (btn) wangSend(btn.dataset.q);
    });

    panel.querySelector("#wangAiSend").addEventListener("click", function () {
      var input = panel.querySelector("#wangAiInput");
      wangSend(input.value);
    });

    panel.querySelector("#wangAiInput").addEventListener("keydown", function (event) {
      if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();
        wangSend(event.target.value);
      }
    });

    wangAiBody.addEventListener("click", async function (event) {
      var addBtn = event.target.closest("[data-add-cart]");
      if (!addBtn) return;
      var id = Number(addBtn.dataset.addCart);
      var result = await wangApi.addCart(id, 1);
      if (result.code === 401) {
        wangToast("请先登录后再加入购物车", "error");
        setTimeout(function () { window.location.href = "login.html"; }, 700);
        return;
      }
      wangToast(result.message, result.code === 0 ? "success" : "error");
      if (result.code === 0) window.wangRefreshCartCount();
    });
  }

  /* ---------------- 消息渲染 ---------------- */
  function wangFormatText(text) {
    var safe = wangApi.escape(text);
    safe = safe.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
    safe = safe.replace(/\n/g, "<br />");
    return safe;
  }

  function wangAddMessage(role, text, goods) {
    if (!wangAiBody) return null;
    var row = document.createElement("div");
    row.className = "wang-ai-msg" + (role === "user" ? " is-user" : "");
    var bubble = document.createElement("div");
    bubble.className = "wang-ai-bubble";
    bubble.textContent = text;
    if (goods && goods.length) {
      var box = document.createElement("div");
      box.className = "wang-ai-goods";
      box.innerHTML = goods.map(function (g) {
        return (
          '<div class="wang-ai-goods-item">' +
            '<img src="' + wangApi.escape(g.wang_cover || "images/goods/placeholder.jpg") + '" alt="" />' +
            '<div>' +
              '<strong>' + wangApi.escape(g.wang_title) + '</strong>' +
              '<span class="wang-price">¥' + wangApi.money(g.wang_price) + '</span>' +
              '<div style="margin-top:4px;display:flex;gap:8px">' +
                '<a class="wang-btn wang-btn-sm" href="detail.html?id=' + g.wang_id + '">查看详情</a>' +
                '<button class="wang-btn wang-btn-sm wang-btn-primary" type="button" data-add-cart="' + g.wang_id + '">加入购物车</button>' +
              '</div>' +
            '</div>' +
          '</div>'
        );
      }).join("");
      bubble.appendChild(box);
    }
    row.appendChild(bubble);
    wangAiBody.appendChild(row);
    wangAiBody.scrollTop = wangAiBody.scrollHeight;
    return { row: row, bubble: bubble };
  }

  function wangAddTyping() {
    if (!wangAiBody) return null;
    var row = document.createElement("div");
    row.className = "wang-ai-msg";
    row.innerHTML = '<div class="wang-ai-bubble"><span class="wang-ai-typing"><span></span><span></span><span></span></span></div>';
    wangAiBody.appendChild(row);
    wangAiBody.scrollTop = wangAiBody.scrollHeight;
    return row;
  }

  /* ---------------- 商品检索增强 ---------------- */
  function wangDetectKeyword(text) {
    var dict = [
      ["耳机", "耳机"], ["手机", "手机"], ["笔记本", "笔记本"], ["电脑", "笔记本"],
      ["空调", "空调"], ["洗衣机", "洗衣机"], ["料理", "料理机"], ["面霜", "面霜"],
      ["精华", "精华"], ["坚果", "坚果"], ["咖啡", "咖啡"], ["四件套", "四件套"],
      ["枕", "护颈枕"], ["跑步", "跑步"], ["积木", "积木"], ["纸尿裤", "纸尿裤"],
      ["包", "单肩包"], ["鞋", "跑步鞋"], ["夹克", "夹克"], ["连衣裙", "连衣裙"]
    ];
    for (var i = 0; i < dict.length; i++) {
      if (text.indexOf(dict[i][0]) >= 0) return dict[i][1];
    }
    return null;
  }

  async function wangRetrieveGoods(text) {
    var keyword = wangDetectKeyword(text);
    if (!keyword && /推荐|买什么|哪个好|想买|有什么/.test(text)) keyword = "京选";
    if (!keyword) return [];
    var res = await wangApi.listGoods({ keyword: keyword, size: 3, sort: "salesDesc" });
    return res.data.list || [];
  }

  function wangSystemPrompt(goods) {
    var base =
      "你是京选商城的智能客服“小京”，商城是京东风格的购物网站。请用中文回答，语气亲切、简洁，控制在 120 字以内，可用分点表达。" +
      "商城规则：满 99 元包邮；支持七天无理由退货；18:00 前下单当日发货；数码家电全国联保；支持在线支付与货到付款。" +
      "如果用户询问商品，只能推荐下面提供的商品，不要编造商品名称、价格或库存；没有合适商品时如实说明并引导用户去商品列表页。";
    if (goods && goods.length) {
      var lines = goods.map(function (g) {
        return "- " + g.wang_title + "，价格 " + g.wang_price + " 元，库存 " + g.wang_stock + "，标签：" + ((g.wang_tags || []).join("/") || "无");
      });
      base += "\n当前检索到的商品：\n" + lines.join("\n");
    }
    return base;
  }

  /* ---------------- 发送 ---------------- */
  async function wangSend(rawText) {
    var text = String(rawText || "").trim();
    if (!text || wangAiBusy) return;
    var input = document.getElementById("wangAiInput");
    if (input) input.value = "";
    var quick = document.getElementById("wangAiQuick");
    if (quick) quick.style.display = "none";

    wangAiBusy = true;
    wangAiHistory.push({ role: "user", content: text });
    wangAddMessage("user", text);

    var typing = wangAddTyping();
    var goods = [];
    var answer = "";
    var holder = null;

    try {
      goods = await wangRetrieveGoods(text);

      var messages = [{ role: "system", content: wangSystemPrompt(goods) }];
      wangAiHistory.slice(-9).forEach(function (item) {
        messages.push({ role: item.role, content: item.content });
      });

      var res = await fetch(WANG_AI_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model: WANG_AI_MODEL, stream: true, messages: messages })
      });
      if (!res.ok || !res.body) throw new Error("AI 接口返回 " + res.status);

      if (typing) typing.remove();
      holder = wangAddMessage("bot", "");

      var reader = res.body.getReader();
      var decoder = new TextDecoder("utf-8");
      var buffer = "";

      while (true) {
        var chunk = await reader.read();
        if (chunk.done) break;
        buffer += decoder.decode(chunk.value, { stream: true });
        var lines = buffer.split("\n");
        buffer = lines.pop();
        for (var i = 0; i < lines.length; i++) {
          var line = lines[i].trim();
          if (!line.startsWith("data:")) continue;
          var payload = line.slice(5).trim();
          if (!payload || payload === "[DONE]") continue;
          var obj = JSON.parse(payload);
          var delta = obj.choices && obj.choices[0] && obj.choices[0].delta;
          if (delta && delta.content) {
            answer += delta.content;
            holder.bubble.textContent = answer.replace(/\*\*/g, "");
            wangAiBody.scrollTop = wangAiBody.scrollHeight;
          }
        }
      }

      if (!answer) throw new Error("AI 未返回内容");

      holder.bubble.innerHTML = wangFormatText(answer);
      if (goods.length) {
        var box = document.createElement("div");
        box.className = "wang-ai-goods";
        box.innerHTML = goods.map(function (g) {
          return (
            '<div class="wang-ai-goods-item">' +
              '<img src="' + wangApi.escape(g.wang_cover || "images/goods/placeholder.jpg") + '" alt="" />' +
              '<div>' +
                '<strong>' + wangApi.escape(g.wang_title) + '</strong>' +
                '<span class="wang-price">¥' + wangApi.money(g.wang_price) + '</span>' +
                '<div style="margin-top:4px;display:flex;gap:8px">' +
                  '<a class="wang-btn wang-btn-sm" href="detail.html?id=' + g.wang_id + '">查看详情</a>' +
                  '<button class="wang-btn wang-btn-sm wang-btn-primary" type="button" data-add-cart="' + g.wang_id + '">加入购物车</button>' +
                '</div>' +
              '</div>' +
            '</div>'
          );
        }).join("");
        holder.bubble.appendChild(box);
        wangAiBody.scrollTop = wangAiBody.scrollHeight;
      }
      wangAiHistory.push({ role: "assistant", content: answer });
    } catch (err) {
      console.error("[wang-ai] 在线模型不可用，切换本地兜底：", err);
      if (typing) typing.remove();
      if (holder) holder.row.remove();
      await wangLocalAnswer(text);
    } finally {
      wangAiBusy = false;
    }
  }

  /* ---------------- 本地兜底 ---------------- */
  async function wangLocalAnswer(text) {
    var faq = null;
    if (/退货|退款|售后|换货/.test(text)) {
      faq = "支持七天无理由退货：签收后 7 天内、商品保持完好即可在“个人中心 - 我的订单”发起退货；质量问题由京选承担运费。";
    } else if (/运费|包邮|物流|快递|发货/.test(text)) {
      faq = "京选快递满 99 元包邮，偏远地区需补运费；现货商品 18:00 前下单当天发货，一般 1-2 天送达。";
    } else if (/优惠|活动|促销|折扣|券/.test(text)) {
      faq = "当前活动：精选数码满 2000 减 100，美妆个护第二件半价，食品生鲜满 199 减 30。";
    } else if (/发票|支付|付款|货到/.test(text)) {
      faq = "支持在线支付与货到付款，订单完成后可在个人中心申请电子发票。";
    }

    var goods = await wangRetrieveGoods(text);
    if (goods.length) {
      wangAddMessage("bot", "为你找到 " + goods.length + " 件相关商品，可直接查看详情或加入购物车。" + (faq ? "\n" + faq : ""), goods);
      return;
    }
    if (faq) {
      wangAddMessage("bot", faq);
      return;
    }
    wangAddMessage("bot", "我可以帮你：① 按关键词推荐商品（如“推荐降噪耳机”）；② 查询退换货、运费、优惠规则；③ 把商品加入购物车。你也可以直接告诉我预算和用途。");
  }

  /* ---------------- 启动 ---------------- */
  document.addEventListener("DOMContentLoaded", function () {
    wangBuildWidget();
  });
})();
