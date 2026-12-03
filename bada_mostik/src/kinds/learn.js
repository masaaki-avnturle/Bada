/* 型: 学習 — カードの出題と採点、間隔をあけた復習 */
/*LOGIC*/
var LOGIC = {
  // 箱 k のカードは 2k−1 日後に復習する (1, 3, 5, 7 … 日)
  interval: function (box) { return 2 * box - 1; },
  next: function (box, correct) { return correct ? box + 1 : 1; },
  due: function (card, day) { return card.due <= day; },
  // n 回続けて正解したときの、最初からの日数 (閉じた式と、足し上げ)
  daysToMaster: function (n) { return n * n; },
  daysLoop: function (n) { var s = 0; for (var k = 1; k <= n; k++) s += 2 * k - 1; return s; },
  // 正答率を分数 [分子, 分母] で返す (百分率)
  percentRatio: function (correct, total) { return [correct * 100, total]; }
};
/*END LOGIC*/
var lnShow = false;
function mountMain(root) {
  var M = store({ cards: [], right: 0, asked: 0 }), day = Math.floor(Date.now() / 86400000);
  var due = M.cards.filter(function (c) { return LOGIC.due(c, day); }), cur = due[0];
  root.appendChild(h("h2", { text: "今日の出題 — 残り " + due.length + " 枚" }));
  if (cur) {
    var answer = function (ok) { M.asked++; if (ok) M.right++; cur.box = LOGIC.next(cur.box, ok); cur.due = day + LOGIC.interval(cur.box); lnShow = false; redraw(); };
    root.appendChild(h("div", { class: "card", id: "quiz" }, h("p", { class: "big", id: "front", text: cur.front }),
      lnShow ? h("p", { id: "back", text: cur.back }) : null,
      h("div", { class: "row" }, lnShow ? [h("button", { id: "right", text: "○ 合っていた", onclick: function () { answer(true); } }), h("button", { id: "wrong", text: "× 違っていた", onclick: function () { answer(false); } })]
        : h("button", { class: "primary", id: "reveal", text: "答えを見る", onclick: function () { lnShow = true; redraw(); } })),
      h("p", { class: "note", text: "箱 " + cur.box + "。正解すると箱 " + (cur.box + 1) + " に進み、" + LOGIC.interval(cur.box + 1) + " 日後にまた出ます。間違えると箱 1 に戻ります。" })));
  } else root.appendChild(h("p", { class: "note", id: "quiz", text: M.cards.length ? "今日の分は終わりました。" : "カードがありません。下で追加するか、見本を入れてください。" }));
  var pr = M.asked ? LOGIC.percentRatio(M.right, M.asked) : null;
  root.appendChild(h("p", { class: "note", id: "count", text: "カード " + M.cards.length + " 枚 · 答えた回数 " + M.asked + (pr ? " · 正答率 " + Math.round(pr[0] / pr[1]) + "%" : "") + "。復習の間隔は 1, 3, 5, 7 … 日で、n 回続けて正解すると最初から n² 日後になります。" }));
  var front = h("input", { id: "title", class: "wide", placeholder: "問題 (表)", required: true, "aria-label": "問題" }), back = h("input", { class: "wide", placeholder: "答え (裏)", required: true, "aria-label": "答え" });
  root.appendChild(h("h2", { text: "カードを追加" }));
  root.appendChild(h("form", { onsubmit: function (e) { e.preventDefault(); M.cards.push({ front: front.value.trim(), back: back.value.trim(), box: 1, due: day }); redraw(); } }, front, back, h("button", { class: "primary wide", text: "追加" })));
  if (PLAN.deck && PLAN.deck.length) root.appendChild(h("div", { class: "row" }, h("button", { id: "sample", text: "見本を入れる (数学の ○× " + PLAN.deck.length + " 問)", onclick: function () { PLAN.deck.forEach(function (d) { M.cards.push({ front: d.front, back: d.back, box: 1, due: day }); }); redraw(); } }),
    h("span", { class: "note", text: "見本の問題は未知事前エンジンが想像し、答えは検証器が判定したものです。" })));
  root.appendChild(h("h2", { text: "カードの一覧" }));
  root.appendChild(h("ul", { id: "list" }, M.cards.map(function (c) { return h("li", {}, h("span", { class: "t", text: c.front }), h("span", { class: "m", text: "箱 " + c.box + " · " + (c.due <= day ? "今日" : (c.due - day) + " 日後") }), h("button", { text: "削除", onclick: function () { M.cards.splice(M.cards.indexOf(c), 1); redraw(); } })); })));
}
