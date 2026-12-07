#!/usr/bin/env node
/* 実際の公開 API (Open-Meteo / NOAA SWPC) に接続し、エンジンのパーサが応答を読めるか確認する。
   node helios_climate/tools/live-api-check.js   (Node 18+, ネットワーク必須) */
const HC = require("../src/engine.js");
const get1 = async (u) => { const r = await fetch(u); if (!r.ok) throw new Error("HTTP " + r.status + " " + u); return r.json(); };
// URL が配列のときは、アプリと同じく候補を順に試す
const get = async (u) => {
  let last;
  for (const x of [].concat(u)) { try { const j = await get1(x); if (Array.isArray(u)) console.log("       using " + x); return j; } catch (e) { last = e; console.log("       " + e.message); } }
  throw last;
};
const london = HC.cityById("london");
const checks = [
  ["forecast (3 cities)", HC.url.forecast(HC.CITIES.slice(0, 3)), (j) => { const d = HC.normDaily(j[0]); return Array.isArray(j) && j.length === 3 && d.time.length === 16 && d.tmax[0] != null && d.gust.length === 16 ? d.time[0] + " tmax " + d.tmax[0] : null; }],
  ["forecast + past 92 d", HC.url.forecast([london], 92), (j) => { const d = HC.normDaily(j); return d.time.length >= 100 ? d.time.length + " days" : null; }],
  ["wind grid", HC.url.grid(HC.gridCells().slice(0, 99)), (j) => (j.length === 99 && j[0].daily.wind_direction_10m_dominant.length === 16 ? "99 cells" : null)],
  ["archive", HC.url.archive(london, "2024-12-20", "2024-12-30"), (j) => (j.daily.time.length === 11 && j.daily.snowfall_sum.length === 11 ? "tmax " + j.daily.temperature_2m_max[5] : null)],
  ["geocoding", HC.url.geocode("York"), (j) => (j.results && j.results[0].latitude ? j.results[0].name : null)],
  ["solar regions", HC.url.regions, (j) => { const r = HC.parseRegions(j), l = HC.latestRegions(r); return r.length && l.list.length ? r.length + " rows, " + new Set(r.map((x) => x.date)).size + " dates, latest " + l.date + " (" + l.list.length + " regions)" : null; }],
  ["GOES X-ray", HC.url.xray, (j) => { const a = HC.parseXray(j); return a.length > 100 ? a.length + " pts, now " + HC.fluxToClass(a[a.length - 1].flux) : null; }],
  ["flares", HC.url.flares, (j) => (Array.isArray(j) ? HC.parseFlares(j).length + " flares of " + j.length : null)],
  ["Kp", HC.url.kp, (j) => { const a = HC.parseKp(j); return a.length > 10 ? a.length + " pts, last " + a[a.length - 1].kp : null; }],
  ["solar wind plasma", HC.url.plasma, (j) => { const a = HC.parsePlasma(j); return a.length > 10 ? a.length + " pts, " + a[a.length - 1].speed + " km/s" : null; }],
  ["IMF", HC.url.mag, (j) => { const a = HC.parseMag(j); return a.length > 10 ? a.length + " pts, Bz " + a[a.length - 1].bz : null; }],
  ["solar cycle", HC.url.cycle, (j) => { const a = HC.parseSolarCycle(j); return a.length > 1000 ? a.length + " months, last " + a[a.length - 1].ym + " SSN " + a[a.length - 1].ssn : null; }]
];
(async () => {
  let bad = 0;
  for (const [name, url, test] of checks) {
    try {
      const j = await get(url), r = test(j);
      if (r == null) { bad++; console.log("NG   " + name + " — 応答の形が想定と違います: " + JSON.stringify(j).slice(0, 300)); }
      else console.log("OK   " + name + " — " + r);
    } catch (e) { bad++; console.log("NG   " + name + " — " + e.message); }
    await new Promise((r) => setTimeout(r, 300));
  }
  console.log(bad ? bad + " 件の API チェックに失敗" : "すべての API チェックに成功");
  process.exit(bad ? 1 : 0);
})();
