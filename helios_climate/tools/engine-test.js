#!/usr/bin/env node
/* Helios Climate エンジンの単体テスト: node helios_climate/tools/engine-test.js */
const HC = require("../src/engine.js");
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.error("FAIL: " + m); } };
const near = (a, b, e, m) => ok(Math.abs(a - b) <= e, m + " (got " + a + ", want " + b + ")");

// ガンマ関数
near(HC.gamma(5), 24, 1e-9, "Γ(5)=24");
near(HC.gamma(0.5), Math.sqrt(Math.PI), 1e-10, "Γ(1/2)=√π");
near(HC.gamma(8), 5040, 1e-6, "Γ(8)=7!");
// ガンマ核: 総和 1・最頻値 14 日
const k = HC.gammaKernel(8, 2, 60);
near(k.reduce((a, b) => a + b, 0), 1, 1e-12, "kernel sums to 1");
ok(HC.kernelMode(k) === 14, "kernel mode = 14 days");
near(k.reduce((a, v, i) => a + v * i, 0), 16, 0.05, "kernel mean ≈ kθ = 16");

// Jones 多項式
near(HC.jonesTorus2(1, 0.37), 1, 1e-12, "unknot V=1");
for (const t of [0.2, 0.5, 0.9, 1.7]) {
  near(HC.jonesTorus2(3, t), t + t ** 3 - t ** 4, 1e-10, "trefoil V=t+t^3-t^4 at " + t);
  near(HC.jonesTorus2(5, t), t ** 2 + t ** 4 - t ** 5 + t ** 6 - t ** 7, 1e-9, "T(2,5) (5_1) at " + t);
}
near(HC.jonesTorus2(7, 1), 1, 1e-12, "V(1)=1");

// フレア等級
near(HC.classToFlux("M5.2"), 5.2e-5, 1e-12, "M5.2");
near(HC.classToFlux("X1.0"), 1e-4, 1e-12, "X1.0");
ok(HC.fluxToClass(5.2e-5) === "M5.2", "flux→M5.2");
ok(HC.fluxToClass(2.3e-4) === "X2.3", "flux→X2.3");
ok(HC.fluxToClass(3e-3) === "X30.0", "flux→X30");

// パーサ (配列表 / オブジェクト配列 の両形式)
const kpA = HC.parseKp([["time_tag", "Kp", "a_running", "station_count"], ["2026-12-06 00:00:00.000", "2.33", "9", "8"], ["2026-12-06 03:00:00.000", "5.67", "48", "8"]]);
ok(kpA.length === 2 && kpA[1].kp === 5.67 && kpA[0].t === Date.UTC(2026, 11, 6), "Kp table form");
const kpB = HC.parseKp([{ time_tag: "2026-12-06T00:00:00", Kp: 3.0 }]);
ok(kpB.length === 1 && kpB[0].kp === 3, "Kp object form");
ok(HC.parsePlasma([["time_tag", "density", "speed", "temperature"], ["2026-12-06 00:00:00.000", "4.1", "512.3", "90000"], ["2026-12-06 00:01:00.000", null, null, null]]).length === 1, "plasma skips nulls");
ok(HC.parseXray([{ time_tag: "2026-12-06T00:00:00Z", flux: 1e-6, energy: "0.1-0.8nm" }, { time_tag: "2026-12-06T00:00:00Z", flux: 1e-8, energy: "0.05-0.4nm" }]).length === 1, "xray long band only");
const rt = HC.parsePlasma([{ time_tag: "2026-12-06T00:02:00", proton_speed: 500, proton_density: 3, active: true }, { time_tag: "2026-12-06T00:01:00", proton_speed: 480, proton_density: 4, active: true }, { time_tag: "2026-12-06T00:01:00", proton_speed: 1, proton_density: 1, active: false }]);
ok(rt.length === 2 && rt[0].speed === 480 && rt[1].density === 3, "rtsw plasma form: active only, sorted ascending");
ok(HC.parseMag([{ time_tag: "2026-12-06T00:01:00", bz_gsm: -4.2, bt: 6, active: true }])[0].bz === -4.2, "rtsw mag form");
const fl = HC.parseFlares([{ begin_time: "2026-12-05T01:00:00Z", max_time: "2026-12-05T01:10:00Z", end_time: "2026-12-05T01:30:00Z", max_class: "M2.1", max_xrlong: 2.1e-5 }]);
ok(fl.length === 1 && fl[0].cls === "M2.1" && fl[0].flux === 2.1e-5, "flares");
const loc = HC.parseLocation("S12W45");
ok(loc.lat === -12 && loc.lon === 45, "location S12W45");
ok(HC.parseLocation("N05E60").lon === -60, "east is negative");
const regs = HC.parseRegions([
  { observed_date: "2026-12-05", region: 4300, latitude: 10, longitude: -20, location: "N10E20", area: 300, number_spots: 8, mag_class: "BG", c_xray_events: 2, m_xray_events: 1, x_xray_events: 0 },
  { observed_date: "2026-12-06", region: 4300, latitude: 10, longitude: -7, location: "N10E07", area: 320, number_spots: 9, mag_class: "BGD", c_xray_events: 1, m_xray_events: 0, x_xray_events: 0 },
  { observed_date: "2026-12-06", region: 4301, location: "S20W80", area: 50, number_spots: 2 },
  { observed_date: "2026-12-06", region: null }
]);
ok(regs.length === 3, "regions parsed");
const tr = HC.regionTracks(regs);
near(HC.measuredRate(tr[4300]), 13, 1e-9, "measured rotation 13°/day");
ok(HC.latestRegions(regs).list.length === 2, "latest regions");

// 太陽面幾何
near(HC.rotationRate(0), 14.713 - 0.9856, 1e-9, "equatorial synodic rate");
ok(HC.rotationRate(60) < HC.rotationRate(0), "differential rotation");
ok(HC.diskXY(0, 0).visible && !HC.diskXY(0, 120).visible, "visibility");
near(HC.diskXY(0, 90).x, 1, 1e-12, "west limb x=1");
near(HC.visibility(0, 60), 0.5, 1e-12, "μ = cos 60°");

// 理論レイヤー
const th = HC.regionThermal(regs[0]);
ok(th.E === 12 && th.q === 17 && th.t > 0 && th.t < 1 && th.w > 0 && th.theta > 0, "regionThermal");
ok(HC.regionThermal(regs[0], 100).theta === 0, "far side contributes 0");
const dth = HC.dailyTheta(regs);
ok(dth.length === 2 && dth[0].date === "2026-12-05", "dailyTheta by date");
const proj = HC.projectTheta(HC.latestRegions(regs), 27);
ok(proj.length === 27 && proj[0].date === "2026-12-07" && proj.every((p) => p.theta >= 0), "projectTheta");
ok(proj[10].theta === 0, "all regions behind the limb after 10 days");
{ // インパルス応答: 12/01 に Θ=10、他の日は 0 → 応答は 14 日後に最大
  const ser = []; for (let i = -70; i <= 40; i++) ser.push({ date: HC.addDays("2026-12-01", i), theta: i === 0 ? 10 : 0 });
  const ds = ser.filter((s) => s.date >= "2026-12-01").map((s) => s.date);
  const rs = HC.response(ser, HC.gammaKernel(), ds);
  let bi = 0; rs.forEach((r, i) => { if (r.r > rs[bi].r) bi = i; });
  ok(rs[bi].date === "2026-12-15", "impulse response peaks 14 days later (got " + rs[bi].date + ")");
  near(rs[bi].cover, 1, 1e-9, "full kernel coverage");
}
const flat = HC.response([{ date: "2026-12-01", theta: 4 }, { date: "2026-12-02", theta: 4 }], HC.gammaKernel(), ["2026-12-20"]);
near(flat[0].r, 4, 1e-9, "constant forcing → R = Θ");

// 太陽直下点・日射
const sJ = HC.subsolar(Date.UTC(2026, 5, 21, 12, 0)), sD = HC.subsolar(Date.UTC(2026, 11, 21, 12, 0));
near(sJ.lat, 23.44, 0.15, "June solstice declination");
near(sD.lat, -23.44, 0.15, "December solstice declination");
ok(Math.abs(sJ.lon) < 1.5, "subsolar lon ≈ 0 at 12 UTC");
near(Math.abs(HC.subsolar(Date.UTC(2026, 2, 20, 0, 0)).lon), 180, 3, "subsolar lon ≈ ±180 at 00 UTC");
ok(HC.dailyInsolation(80, -23.4) === 0, "polar night Q=0");
ok(HC.dailyInsolation(-80, -23.4) > HC.dailyInsolation(0, -23.4) * 0.9, "polar day insolation");
near(HC.dailyInsolation(0, 0), 1 / Math.PI, 1e-9, "equator at equinox Q=1/π");

// 地磁気
const eq = HC.geomag(0, 0), np = HC.geomag(89, 0), sp = HC.geomag(-89, 0);
ok(eq.X > 25000 && eq.X < 32000, "equatorial field points north ~29 μT");
ok(np.Z > 50000 && sp.Z < -50000, "Z down at N pole, up at S pole");
near(HC.dipolePole.lat, 80.8, 0.3, "geomagnetic pole latitude");
near(HC.dipolePole.lon, -72.8, 0.5, "geomagnetic pole longitude");
near(HC.geomagLat(HC.dipolePole.lat, HC.dipolePole.lon), 90, 1e-6, "pole has geomag lat 90");
near(Math.abs(HC.geomag(HC.dipolePole.lat, HC.dipolePole.lon).I), 90, 0.01, "dip 90° at the dipole pole");
ok(HC.auroraBoundary(0) === 66 && HC.auroraBoundary(9) === 48, "aurora boundary");
ok(HC.kpLevel(5).g === "G1" && HC.kpLevel(2).sev === 0, "Kp level");

// 全射被覆
const cells = HC.gridCells();
ok(cells.length === 198, "198 grid cells");
const covE = HC.coverage(cells, 0, 2), covW = HC.coverage(cells, -23.4, 2);
ok(covE.ratio === 1, "equinox: every cell is sunlit → surjective");
ok(covW.sun < covW.total && covW.covered >= covW.sun, "winter: polar-night cells not covered by sunlight");
ok(HC.cellHeat(0, 0, 0, 0) > HC.cellHeat(75, 0, -23.4, 0), "heat index ordering");

// 統計
const lr = HC.linreg([1, 2, 3, 4], [2, 4, 6, 8]);
near(lr.slope, 2, 1e-12, "slope"); near(lr.r, 1, 1e-12, "r=1");
ok(HC.linreg([1, 1, 1], [1, 2, 3]) === null, "degenerate x");
ok(HC.ymShift("2026-01", -1) === "2025-12" && HC.ymShift("2025-12", 2) === "2026-02", "ymShift");
{ // ラグ相関: y(d) = x(d−3)
  const xm = {}, ym = {}, keys = [];
  for (let i = 0; i < 60; i++) { const d = HC.addDays("2026-01-01", i); xm[d] = Math.sin(i * 1.3) + Math.cos(i * 0.37); keys.push(d); }
  for (let i = 3; i < 60; i++) ym[keys[i]] = xm[keys[i - 3]];
  const lc = HC.lagCorr(xm, ym, keys, [0, 1, 2, 3, 4], HC.addDays);
  near(lc[3].r, 1, 1e-9, "lag-3 correlation = 1"); ok(Math.abs(lc[0].r) < 0.9, "lag-0 weaker");
}
ok(HC.fitCoupling([{ lag: 0, n: 300, r: 0.02, t: 0.35, slope: 0.001, sdx: 50 }]).kappa === 0, "insignificant → κ=0");
const fc1 = HC.fitCoupling([{ lag: 1, n: 300, r: 0.2, t: 3.5, slope: 0.004, sdx: 50 }]);
near(fc1.kappa, 0.2, 1e-12, "significant → κ = slope·σ");
ok(HC.fitCoupling([{ lag: 1, n: 300, r: 0.9, t: 30, slope: 1, sdx: 50 }]).kappa === 1, "κ clipped to 1");

// 日付
ok(HC.addDays("2026-12-25", 7) === "2027-01-01" && HC.diffDays("2026-12-25", "2026-12-07") === 18, "date math");
ok(HC.dayOfYear("2026-12-25") === 359 && HC.dayOfYear("2024-12-31") === 366, "day of year");
ok(HC.nextChristmas("2026-12-07") === "2026-12-25" && HC.nextChristmas("2026-12-26") === "2027-12-25", "next Christmas");

// 気候値: 30 年ぶんの合成データ (年 0.03°C の上昇)
const arch = { time: [], tmax: [], tmin: [], precip: [], snow: [] };
for (let t = HC.parseYmd("1996-01-01"); t <= HC.parseYmd("2025-12-31"); t += HC.DAY) {
  const d = HC.ymd(t), doy = HC.dayOfYear(d), y = +d.slice(0, 4);
  const base = 10 - 8 * Math.cos(2 * Math.PI * (doy - 15) / 365) + 0.03 * (y - 2010.5);
  arch.time.push(d); arch.tmax.push(base + 4); arch.tmin.push(base - 4);
  arch.precip.push(y % 2 ? 3 : 0); arch.snow.push(doy > 350 && y % 5 === 0 ? 1 : 0);
}
const clim = HC.buildClimatology(arch, 5);
near(clim.trend, 0.03, 0.002, "trend 0.03 °C/yr");
ok(clim.y0 === 1996 && clim.y1 === 2025, "clim years");
const x = clim.doy[359];
ok(x.n === 330, "±5 day window × 30 years = 330 samples");
near(x.pWet, 0.5, 0.01, "P(wet)=0.5"); near(x.pSnow, 0.2, 0.01, "P(snow)=0.2");
ok(clim.doy[196].tmax > clim.doy[15].tmax + 10, "summer warmer than winter");
const mo = HC.monthlyAnomaly(arch.time, arch.tmax);
ok(mo.keys.length === 360 && Math.abs(mo.map["2010-07"]) < 0.05, "monthly anomaly removes season + trend");

// 永遠予測
const nwp = { tmax: 9, tmin: 3, precip: 4, snow: 0, pop: 80, code: 61 };
const e0 = HC.eternal("2026-12-10", "2026-12-07", nwp, clim, null);
ok(e0.method === "nwp" && e0.tmax === 9 && e0.pWet === 0.8 && e0.sky === "rain", "≤9 days: pure NWP");
const e1 = HC.eternal("2026-12-19", "2026-12-07", nwp, clim, null);
ok(e1.method === "blend" && e1.w === 0.75, "12 days: blend weight 0.75");
const e2 = HC.eternal("2026-12-25", "2026-12-07", null, clim, { kappa: 0.5, z: 1 });
ok(e2.method === "clim" && e2.lead === 18, "18 days: climatology");
near(e2.solarAdj, 0.5, 1e-12, "solar adj = κ·z");
near(e2.trendAdj, 0.03 * (2026 - 2010.5), 0.05, "trend adj");
const e3 = HC.eternal("2126-12-25", "2026-12-07", null, clim, { kappa: 0.5, z: null });
ok(e3.trendAdj === HC.TREND_CAP && e3.solarAdj === 0, "100 years: trend capped, no solar term");
ok(HC.eternal("2026-12-25", "2026-12-07", null, null, null).ok === false, "no data → not ok");
const e4 = HC.eternal("2026-12-25", "2026-12-07", null, clim, { kappa: 1, z: 9 });
ok(e4.solarAdj === 1.5, "solar adj clipped to ±1.5°C");
const sc = HC.scoreHit({ tmax: 8, pWet: 0.7, pSnow: 0.1 }, { tmax: 9.5, precip: 2.2, snow: 0 });
ok(sc.hit && sc.tempHit && sc.wetHit && sc.snowHit, "hit");
ok(!HC.scoreHit({ tmax: 8, pWet: 0.7, pSnow: 0.1 }, { tmax: 12, precip: 2, snow: 0 }).hit, "miss by temperature");

// 注意報の目安・天気コード
const names = (d) => HC.advisories(d).map((a) => a.key).join(",");
ok(names({ gust: 5, wind: 3, snow: 0, precip: 0, tmax: 10, tmin: 2 }) === "", "calm → none");
ok(names({ gust: 18, wind: 11, snow: 3, precip: 3, tmax: 0, tmin: -3 }) === "blizzard,wind", "wind + snow → 風雪");
ok(HC.advisories({ gust: 28, wind: 20, snow: 25, precip: 20 }).every((a) => a.sev === 2), "severe");
ok(names({ gust: 3, snow: 0, precip: 120 }) === "hrain", "heavy rain");
ok(HC.wmo(0).ja === "快晴" && HC.wmo(73).ja === "雪" && HC.wmo(95).ja === "雷雨", "WMO codes");

// Open-Meteo 整形・風・格子
const nd = HC.normDaily({ latitude: 51.5, longitude: -0.12, daily: { time: ["2026-12-07", "2026-12-08"], weather_code: [3, 61], temperature_2m_max: [9, 8], temperature_2m_min: [4, null], precipitation_sum: [0, 5], snowfall_sum: [0, 0], wind_speed_10m_max: [5, 9], wind_gusts_10m_max: [11, 17], wind_direction_10m_dominant: [240, 250], precipitation_probability_max: [10, 85] } });
ok(HC.dayOf(nd, "2026-12-07").tmax === 9 && HC.dayOf(nd, "2026-12-08") === null && HC.dayOf(nd, "2027-01-01") === null, "dayOf");
const uv = HC.windUV(10, 270);
near(uv.u, 10, 1e-9, "westerly wind blows east"); near(uv.v, 0, 1e-9, "no meridional part");
const U = cells.map((c) => c.lon), V = cells.map((c) => c.lat);
const sg = HC.sampleGrid(U, V, 12, 33);
near(sg.u, 33, 1e-9, "bilinear lon"); near(sg.v, 12, 1e-9, "bilinear lat");
ok(isFinite(HC.sampleGrid(U, V, 89, 179.9).u), "edge sample finite");

// カタログ・URL
ok(HC.CITIES.length >= 80 && new Set(HC.CITIES.map((c) => c.id)).size === HC.CITIES.length, "unique city ids");
ok(HC.UK_IDS.every((id) => HC.cityById(id).country === "イギリス"), "UK cities");
ok(HC.CITIES.every((c) => Math.abs(c.lat) <= 90 && Math.abs(c.lon) <= 180), "city coordinates in range");
const hosts = new Set(Object.values(HC.url).flat().map((u) => new URL(typeof u !== "function" ? u : u === HC.url.archive ? u({ lat: 1, lon: 2 }, "2020-01-01", "2020-01-02") : u === HC.url.geocode ? u("York") : u([{ lat: 1, lon: 2 }])).host));
ok([...hosts].every((h) => /(^|\.)open-meteo\.com$|^services\.swpc\.noaa\.gov$/.test(h)), "only Open-Meteo / NOAA SWPC hosts");
ok(HC.url.forecast(HC.CITIES.slice(0, 45)).length < 2000, "forecast URL length");

console.log(pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
