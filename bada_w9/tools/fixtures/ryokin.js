// 料金の計算 (見本のソースコード)
function total(price, count) {
  const sub = price * count;
  return sub * 1.1;
}
const perHead = (total, people) => Math.ceil(total / people);
let label = "合計";
let i = i + 1;
