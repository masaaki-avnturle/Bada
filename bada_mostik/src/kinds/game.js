/* 型: ゲーム — 合計あて。マスの数を選んで、目標の合計をちょうど作る */
/*LOGIC*/
var LOGIC = {
  // 乱数 (種から決まる。同じ種なら同じ盤)
  rng: function (seed) { return seed * 48271 % 2147483647; },
  // 盤: 1〜9 の数が 16 マス。目標は、どれか 3 マスの合計
  board: function (seed) {
    var s = seed % 2147483646 + 1, cells = [], pick = [];
    for (var i = 0; i < 16; i++) { s = LOGIC.rng(s); cells.push(s % 9 + 1); }
    while (pick.length < 3) { s = LOGIC.rng(s); if (pick.indexOf(s % 16) < 0) pick.push(s % 16); }
    return { cells: cells, target: cells[pick[0]] + cells[pick[1]] + cells[pick[2]], answer: pick.sort(function (a, b) { return a - b; }), next: s };
  },
  sumOf: function (cells, picked) { return picked.reduce(function (s, i) { return s + cells[i]; }, 0); },
  // 連続 n 回目までの連続ボーナスの合計 (閉じた式と、足し上げ)
  bonus: function (n) { return n * (n + 1) / 2; },
  bonusLoop: function (n) { var s = 0; for (var k = 1; k <= n; k++) s += k; return s; },
  // 1 回の得点: 使ったマス 1 つにつき 10 点 + 今の連続回数
  roundScore: function (used, streak) { return 10 * used + streak; },
  // 連続 n 回、毎回 used マスで成功したときの合計
  runScore: function (used, n) { return 10 * used * n + LOGIC.bonus(n); }
};
/*END LOGIC*/
var gmPicked = [], gmMsg = "";
function mountMain(root) {
  var M = store({ seed: 20260101, score: 0, streak: 0, best: 0, cleared: 0 }), b = LOGIC.board(M.seed), sum = LOGIC.sumOf(b.cells, gmPicked);
  root.appendChild(h("h2", { text: "合計あて — マスを選んで、合計をちょうど目標にする" }));
  root.appendChild(h("div", { class: "row" }, h("span", { text: "目標" }), h("span", { class: "big", id: "target", text: b.target }), h("span", { text: "いまの合計" }), h("span", { class: "big", id: "sum", text: sum })));
  root.appendChild(h("div", { class: "cells", id: "cells" }, b.cells.map(function (v, i) {
    return h("button", { type: "button", text: v, "aria-pressed": String(gmPicked.indexOf(i) >= 0), onclick: function () {
      var at = gmPicked.indexOf(i); if (at >= 0) gmPicked.splice(at, 1); else gmPicked.push(i);
      var s = LOGIC.sumOf(b.cells, gmPicked);
      if (s === b.target) { M.streak++; var got = LOGIC.roundScore(gmPicked.length, M.streak); M.score += got; M.cleared++; M.best = Math.max(M.best, M.score); M.seed = b.next; gmPicked = []; gmMsg = "できました。+" + got + " 点 (連続 " + M.streak + " 回)"; }
      else if (s > b.target) { M.streak = 0; gmPicked = []; gmMsg = "目標を超えました。連続が切れました。"; }
      else gmMsg = "";
      redraw();
    } });
  })));
  root.appendChild(h("p", { class: "msg", id: "msg", text: gmMsg }));
  root.appendChild(h("p", { class: "note", id: "count", text: "得点 " + M.score + " · 連続 " + M.streak + " 回 · 解いた数 " + M.cleared + " · 最高 " + M.best + "。得点は、使ったマス 1 つにつき 10 点と、連続の回数です。" }));
  root.appendChild(h("div", { class: "row" }, h("button", { id: "skip", text: "別の盤にする (連続は切れる)", onclick: function () { M.seed = b.next; M.streak = 0; gmPicked = []; gmMsg = ""; redraw(); } }),
    h("button", { id: "reset", text: "得点を 0 に戻す", onclick: function () { M.score = 0; M.streak = 0; M.cleared = 0; gmPicked = []; gmMsg = ""; redraw(); } })));
}
