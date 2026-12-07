/*
 * app.js — Helios Climate の画面 (DOM / Canvas)。計算は engine.js (HC) に委譲。
 */
(function () {
  "use strict";
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const f1 = (v, u) => (v == null || !isFinite(v) ? "—" : v.toFixed(1) + (u || ""));
  const f0 = (v, u) => (v == null || !isFinite(v) ? "—" : Math.round(v) + (u || ""));
  const pct = (v) => (v == null || !isFinite(v) ? "—" : Math.round(v * 100) + "%");
  const COL = {
    ink: "#efefef", ink2: "#9c9c9c", grid: "#303030", axis: "#474747", surface: "#191919",
    blue: "#338ced", orange: "#e76624", aqua: "#00a888", yellow: "#d28e05", violet: "#9887ef",
    good: "#0aac23", warn: "#fbb315", serious: "#f18a59", crit: "#dc3c3d"
  };
  const SEV = [null, { c: COL.warn, ja: "注意報級" }, { c: COL.crit, ja: "警報級" }];

  function localToday() {
    const d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  const S = {
    today: localToday(), day: 0, tab: "earth",
    layers: { temp: true, wind: true, mag: false, rain: true, adv: true, night: true },
    cities: {}, grid: null, solar: {}, place: HC.cityById("london"), sel: "london",
    stamps: {}, errors: {}, clim: {}, placeFc: {}
  };

  /* ───────── 保存域 ───────── */
  const store = {
    get(k) { try { return JSON.parse(localStorage.getItem("hc:" + k)); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem("hc:" + k, JSON.stringify(v)); } catch (e) { /* 容量超過は無視 */ } }
  };
  /* キャッシュ付き取得。失敗時は古いキャッシュを返し stale を立てる */
  async function cached(key, ttlMin, loader) {
    const c = store.get("c:" + key);
    if (c && Date.now() - c.t < ttlMin * 60000 && !S.force) return { d: c.d, t: c.t, stale: false };
    try {
      const d = await loader();
      store.set("c:" + key, { t: Date.now(), d });
      return { d, t: Date.now(), stale: false };
    } catch (e) {
      if (c) return { d: c.d, t: c.t, stale: true, error: e };
      throw e;
    }
  }
  async function getJSON(url) {
    const r = await fetch(url, { cache: "no-store" });
    if (!r.ok) throw new Error("HTTP " + r.status);
    return r.json();
  }
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  /* ───────── データ取得 ───────── */
  async function loadCities() {
    const res = await cached("cities", 180, async () => {
      const out = {};
      for (let i = 0; i < HC.CITIES.length; i += 45) {
        const part = HC.CITIES.slice(i, i + 45);
        let j = await getJSON(HC.url.forecast(part));
        if (!Array.isArray(j)) j = [j];
        part.forEach((c, k) => { if (j[k]) out[c.id] = HC.normDaily(j[k]); });
        await sleep(150);
      }
      return out;
    });
    S.cities = res.d; S.stamps.weather = res; return res;
  }
  async function loadGrid() {
    const res = await cached("grid", 180, async () => {
      const cells = HC.gridCells();
      const g = { time: null, U: [], V: [], T: [], SP: [] };
      const all = [];
      for (let i = 0; i < cells.length; i += 99) {
        let j = await getJSON(HC.url.grid(cells.slice(i, i + 99)));
        if (!Array.isArray(j)) j = [j];
        all.push(...j);
        await sleep(150);
      }
      g.time = all[0].daily.time;
      for (let d = 0; d < g.time.length; d++) {
        const U = [], V = [], T = [], SP = [];
        all.forEach((o) => {
          const sp = o.daily.wind_speed_10m_max[d], di = o.daily.wind_direction_10m_dominant[d];
          if (sp == null || di == null) { U.push(null); V.push(null); SP.push(null); }
          else { const w = HC.windUV(sp, di); U.push(+w.u.toFixed(2)); V.push(+w.v.toFixed(2)); SP.push(sp); }
          T.push(o.daily.temperature_2m_max[d]);
        });
        g.U.push(U); g.V.push(V); g.T.push(T); g.SP.push(SP);
      }
      return g;
    });
    S.grid = res.d; S.stamps.grid = res; return res;
  }
  /* 直近 24 時間を約 300 点に間引く */
  function thin(a) {
    if (!a.length) return a;
    const t1 = a[a.length - 1].t, b = a.filter((o) => o.t >= t1 - HC.DAY), st = Math.max(1, Math.ceil(b.length / 300));
    return b.filter((_, i) => i % st === 0 || i === b.length - 1);
  }
  async function loadSolar() {
    const U = HC.url, so = S.solar, errs = [];
    const one = async (key, ttl, url, parse) => {
      try {
        const r = await cached("sw:" + key, ttl, async () => {
          let last;
          for (const u of [].concat(url)) {
            try { const d = parse(await getJSON(u)); if (d.length || !Array.isArray(url)) return d; last = new Error("empty"); } catch (e) { last = e; }
          }
          throw last;
        });
        so[key] = r.d; S.stamps["sw:" + key] = r;
        if (r.stale) errs.push(key);
      } catch (e) { errs.push(key); if (!so[key]) so[key] = []; }
    };
    await Promise.all([
      one("regions", 120, U.regions, HC.parseRegions),
      one("xray", 20, U.xray, (j) => { const a = HC.parseXray(j); return a.filter((_, i) => i % 5 === 0 || i === a.length - 1); }),
      one("flares", 20, U.flares, HC.parseFlares),
      one("kp", 30, U.kp, HC.parseKp),
      one("plasma", 20, U.plasma, (j) => thin(HC.parsePlasma(j))),
      one("mag", 20, U.mag, (j) => thin(HC.parseMag(j))),
      one("cycle", 1440, U.cycle, (j) => HC.parseSolarCycle(j).slice(-12 * 80))
    ]);
    S.errors.solar = errs;
    deriveSolar();
  }
  function deriveSolar() {
    const so = S.solar;
    so.tracks = HC.regionTracks(so.regions || []);
    so.latest = HC.latestRegions(so.regions || []);
    so.kpNow = so.kp && so.kp.length ? so.kp[so.kp.length - 1].kp : 0;
    so.kernel = HC.gammaKernel(8, 2, 60);
    const obs = HC.dailyTheta(so.regions || []);
    const proj = so.latest.date ? HC.projectTheta(so.latest, 27) : [];
    so.thetaObs = obs; so.thetaProj = proj;
    const series = obs.concat(proj);
    const dates = series.map((s) => s.date);
    so.resp = HC.response(series, so.kernel, dates);
    const rv = so.resp.map((r) => r.r);
    so.rMean = HC.mean(rv); so.rSd = HC.sd(rv);
  }
  function solarZ(date) {
    const so = S.solar;
    if (!so.resp || !so.resp.length || !(so.rSd > 0)) return null;
    const r = so.resp.find((x) => x.date === date);
    return r ? (r.r - so.rMean) / so.rSd : null;
  }

  /* 地点ごとの予報 (過去 92 日つき) */
  const pkey = (p) => p.lat.toFixed(2) + "," + p.lon.toFixed(2);
  async function placeForecast(p) {
    const k = pkey(p);
    const r = await cached("pf:" + k, 180, async () => HC.normDaily(await getJSON(HC.url.forecast([p], 92))));
    S.placeFc[k] = r.d; return r.d;
  }
  /* 平年値 (過去 30 年) と月別アノマリ */
  async function placeClim(p) {
    const k = pkey(p);
    if (S.clim[k]) return S.clim[k];
    const y = +S.today.slice(0, 4);
    const r = await cached("clim:" + k, 60 * 24 * 60, async () => {
      const j = await getJSON(HC.url.archive(p, (y - 30) + "-01-01", (y - 1) + "-12-31"));
      const d = j.daily;
      const arch = { time: d.time, tmax: d.temperature_2m_max, tmin: d.temperature_2m_min, precip: d.precipitation_sum, snow: d.snowfall_sum };
      const mean = arch.tmax.map((v, i) => (v == null || arch.tmin[i] == null ? null : (v + arch.tmin[i]) / 2));
      const mo = HC.monthlyAnomaly(arch.time, mean);
      const mm = {};
      for (const q of mo.keys) mm[q] = +mo.map[q].toFixed(2);
      return { clim: HC.buildClimatology(arch, 5), monthly: mm };
    });
    S.clim[k] = r.d; return r.d;
  }
  /* 月次 SSN と月別気温アノマリのラグ相関 → 結合係数 κ */
  function coupling(p) {
    const c = S.clim[pkey(p)], cyc = S.solar.cycle || [];
    if (!c || !cyc.length) return null;
    const xm = {};
    for (const o of cyc) xm[o.ym] = o.ssn;
    const keys = Object.keys(c.monthly).sort();
    const corr = HC.lagCorr(xm, c.monthly, keys, [0, 1, 2, 3, 4, 5, 6], HC.ymShift);
    return { corr, fit: HC.fitCoupling(corr) };
  }
  function kappaFor(p) {
    const set = store.get("kappa") || { mode: "auto", manual: 0 };
    if (set.mode === "manual") return { kappa: +set.manual || 0, mode: "manual" };
    const c = coupling(p);
    return { kappa: c ? c.fit.kappa : 0, mode: "auto", fit: c ? c.fit : null };
  }

  /* ───────── ツールチップ ───────── */
  const tip = $("#tip");
  function showTip(ev, html) {
    tip.innerHTML = html; tip.style.display = "block";
    const w = tip.offsetWidth, h = tip.offsetHeight;
    let x = ev.clientX + 14, y = ev.clientY + 14;
    if (x + w > innerWidth - 6) x = ev.clientX - w - 14;
    if (y + h > innerHeight - 6) y = ev.clientY - h - 14;
    tip.style.left = Math.max(4, x) + "px"; tip.style.top = Math.max(4, y) + "px";
  }
  const hideTip = () => { tip.style.display = "none"; };

  /* ───────── Canvas 共通 ───────── */
  function fit(cv, hCss) {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.max(240, cv.clientWidth || cv.parentElement.clientWidth);
    const h = hCss || cv.clientHeight || 200;
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    cv.style.height = h + "px";
    const ctx = cv.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w, h };
  }

  /* ───────── 汎用チャート (折れ線 / 棒, ホバー付き) ─────────
     opt: {series:[{name,color,pts:[[x,y]],dash,bar,colorFn}], xFmt, yFmt, yLog, yMin, yMax,
           h, hlines:[{y,label}], vlines:[{x,label}], cats:[...] (カテゴリ軸)} */
  function chart(cv, opt) {
    cv._opt = opt;
    const { ctx, w, h } = fit(cv, opt.h || 200);
    const m = { l: 46, r: 12, t: 10, b: 24 };
    const all = [];
    opt.series.forEach((s) => s.pts.forEach((p) => { if (p[1] != null && isFinite(p[1])) all.push(p); }));
    ctx.clearRect(0, 0, w, h);
    if (!all.length) {
      ctx.fillStyle = COL.ink2; ctx.font = "12px sans-serif"; ctx.textAlign = "center";
      ctx.fillText("データなし", w / 2, h / 2); cv._geo = null; return;
    }
    const cat = !!opt.cats;
    let x0 = Math.min(...all.map((p) => p[0])), x1 = Math.max(...all.map((p) => p[0]));
    if (cat) { x0 = -0.5; x1 = opt.cats.length - 0.5; }
    if (opt.xMin != null) x0 = opt.xMin; if (opt.xMax != null) x1 = opt.xMax;
    if (x1 === x0) x1 = x0 + 1;
    const ty = opt.yLog ? (v) => Math.log10(Math.max(v, 1e-12)) : (v) => v;
    let y0 = Math.min(...all.map((p) => ty(p[1]))), y1 = Math.max(...all.map((p) => ty(p[1])));
    const hasBar = opt.series.some((s) => s.bar);
    if (hasBar && !opt.yLog) { y0 = Math.min(0, y0); y1 = Math.max(0, y1); }
    if (opt.yMin != null) y0 = ty(opt.yMin); if (opt.yMax != null) y1 = ty(opt.yMax);
    if (y1 === y0) { y1 += 1; y0 -= opt.yLog || hasBar ? 0 : 1; }
    if (opt.yMin == null && opt.yMax == null && !opt.yLog) { const pad = (y1 - y0) * 0.08; y1 += pad; if (y0 < 0 || !hasBar) y0 -= pad; }
    const X = (x) => m.l + (x - x0) / (x1 - x0) * (w - m.l - m.r);
    const Y = (y) => h - m.b - (ty(y) - y0) / (y1 - y0) * (h - m.t - m.b);
    cv._geo = { X, Y, x0, x1, m, w, h };
    // 目盛
    ctx.font = "11px sans-serif"; ctx.textBaseline = "middle";
    const yf = opt.yFmt || ((v) => (Math.abs(v) >= 100 ? v.toFixed(0) : +v.toFixed(2) + ""));
    const ticks = [];
    if (opt.yLog) for (let e = Math.ceil(y0); e <= Math.floor(y1); e++) ticks.push(Math.pow(10, e));
    else {
      const raw = (y1 - y0) / 4, mag = Math.pow(10, Math.floor(Math.log10(raw))), n = raw / mag;
      const step = (n < 1.5 ? 1 : n < 3.5 ? 2 : n < 7.5 ? 5 : 10) * mag;
      for (let v = Math.ceil(y0 / step) * step; v <= y1 + 1e-9; v += step) ticks.push(Math.abs(v) < 1e-9 ? 0 : v);
    }
    ticks.forEach((v) => {
      const y = Y(v);
      ctx.strokeStyle = COL.grid; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(m.l, y + 0.5); ctx.lineTo(w - m.r, y + 0.5); ctx.stroke();
      ctx.fillStyle = COL.ink2; ctx.textAlign = "right"; ctx.fillText(yf(v), m.l - 6, y);
    });
    (opt.hlines || []).forEach((l) => {
      const y = Y(l.y); if (y < m.t || y > h - m.b) return;
      ctx.strokeStyle = COL.axis; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(m.l, y); ctx.lineTo(w - m.r, y); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = COL.ink2; ctx.textAlign = "left"; ctx.fillText(l.label, m.l + 4, y - 7);
    });
    // x 軸
    ctx.strokeStyle = COL.axis; ctx.beginPath(); ctx.moveTo(m.l, h - m.b + 0.5); ctx.lineTo(w - m.r, h - m.b + 0.5); ctx.stroke();
    ctx.fillStyle = COL.ink2; ctx.textAlign = "center"; ctx.textBaseline = "top";
    const xf = opt.xFmt || ((v) => v);
    if (cat) {
      const every = Math.ceil(opt.cats.length / Math.max(2, Math.floor((w - m.l - m.r) / 44)));
      opt.cats.forEach((c, i) => { if (i % every === 0) ctx.fillText(c, X(i), h - m.b + 6); });
    } else {
      const nt = Math.max(2, Math.floor((w - m.l - m.r) / 90));
      for (let i = 0; i <= nt; i++) { const v = x0 + (x1 - x0) * i / nt; ctx.fillText(xf(v), clampX(X(v), w), h - m.b + 6); }
    }
    (opt.vlines || []).forEach((l) => {
      const x = X(l.x); if (x < m.l || x > w - m.r) return;
      ctx.strokeStyle = COL.axis; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(x, m.t); ctx.lineTo(x, h - m.b); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = COL.ink2; ctx.textAlign = x > w - 80 ? "right" : "left"; ctx.textBaseline = "top"; ctx.fillText(l.label, x + (x > w - 80 ? -4 : 4), m.t);
    });
    // 系列
    opt.series.forEach((s) => {
      const pts = s.pts.filter((p) => p[1] != null && isFinite(p[1]));
      if (s.bar) {
        const n = Math.max(1, s.pts.length);
        const bw = Math.max(2, Math.min(28, (w - m.l - m.r) / n - 2));
        const base = Y(opt.yLog ? Math.pow(10, y0) : HC.clamp(0, y0, y1));
        pts.forEach((p) => {
          const x = X(p[0]), y = Y(p[1]);
          ctx.fillStyle = s.colorFn ? s.colorFn(p[1]) : s.color;
          const top = Math.min(y, base), hh = Math.max(1, Math.abs(base - y)), rr = Math.min(4, bw / 2, hh);
          ctx.beginPath();
          if (ctx.roundRect) ctx.roundRect(x - bw / 2, top, bw, hh, y <= base ? [rr, rr, 0, 0] : [0, 0, rr, rr]); else ctx.rect(x - bw / 2, top, bw, hh);
          ctx.fill();
        });
      } else {
        ctx.strokeStyle = s.color; ctx.lineWidth = 2; ctx.lineJoin = "round"; ctx.setLineDash(s.dash ? [5, 4] : []);
        ctx.beginPath();
        pts.forEach((p, i) => { const x = X(p[0]), y = Y(p[1]); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); });
        ctx.stroke(); ctx.setLineDash([]);
      }
    });
    if (!cv._bound) {
      cv._bound = true;
      cv.addEventListener("mousemove", (ev) => chartHover(cv, ev));
      cv.addEventListener("mouseleave", () => { hideTip(); chart(cv, cv._opt); });
      cv.addEventListener("touchstart", (ev) => { const t = ev.touches[0]; chartHover(cv, { clientX: t.clientX, clientY: t.clientY }); }, { passive: true });
    }
  }
  const clampX = (x, w) => Math.max(30, Math.min(w - 30, x));
  function chartHover(cv, ev) {
    const o = cv._opt, g = cv._geo; if (!o || !g) return;
    const rect = cv.getBoundingClientRect(), mx = ev.clientX - rect.left;
    let best = null;
    o.series.forEach((s) => s.pts.forEach((p) => { if (p[1] == null) return; const d = Math.abs(g.X(p[0]) - mx); if (!best || d < best.d) best = { d, x: p[0] }; }));
    if (!best) return;
    chart(cv, o);
    const ctx = cv.getContext("2d"), x = g.X(best.x);
    ctx.strokeStyle = COL.ink2; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x + 0.5, g.m.t); ctx.lineTo(x + 0.5, g.h - g.m.b); ctx.stroke();
    const yf = o.tipFmt || o.yFmt || ((v) => +v.toFixed(2) + "");
    let html = "<b>" + esc(o.cats ? o.cats[best.x] : (o.xTip || o.xFmt || String)(best.x)) + "</b>";
    o.series.forEach((s) => {
      const p = s.pts.find((q) => q[0] === best.x);
      if (!p || p[1] == null) return;
      const c = s.colorFn ? s.colorFn(p[1]) : s.color;
      html += '<div><i class="sw" style="background:' + c + '"></i>' + esc(s.name) + "：<b>" + esc(yf(p[1])) + "</b></div>";
      if (!s.bar) { ctx.fillStyle = s.color; ctx.strokeStyle = COL.surface; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, g.Y(p[1]), 4, 0, 7); ctx.fill(); ctx.stroke(); }
    });
    showTip(ev, html);
  }
  function legend(items) {
    return '<div class="legend">' + items.map((i) => '<span><i class="sw' + (i.dash ? " dash" : "") + '" style="' + (i.dash ? "border-color:" : "background:") + i.color + '"></i>' + esc(i.name) + "</span>").join("") + "</div>";
  }
  const dfmt = (ms) => { const d = new Date(ms); return (d.getUTCMonth() + 1) + "/" + d.getUTCDate(); };
  const dtfmt = (ms) => { const d = new Date(ms); return (d.getUTCMonth() + 1) + "/" + d.getUTCDate() + " " + String(d.getUTCHours()).padStart(2, "0") + ":" + String(d.getUTCMinutes()).padStart(2, "0") + " UTC"; };

  /* ───────── 色 ───────── */
  const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const mixc = (a, b, t) => { const A = hex(a), B = hex(b); return "rgb(" + A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(",") + ")"; };
  /* 気温: 青 ↔ 中立灰 ↔ 赤 の発散配色 (中点 10°C, ±30°C) */
  function tempColor(t) {
    if (t == null) return "#555";
    const z = HC.clamp((t - 10) / 30, -1, 1);
    return z < 0 ? mixc("#5a5a5a", "#338ced", Math.pow(-z, 0.7)) : mixc("#5a5a5a", "#eb6263", Math.pow(z, 0.7));
  }
  /* 受熱: 単色 (橙) の濃淡 */
  const heatColor = (v) => mixc("#2a1c12", "#f7a64e", HC.clamp(v, 0, 1));

  /* ───────── 世界地図 ───────── */
  const LAND = window.HC_LAND || [];
  const map = { cv: $("#map"), fx: $("#mapfx"), w: 0, h: 0, parts: [], raf: 0 };
  const PX = (lon) => (lon + 180) / 360 * map.w;
  const PY = (lat) => (90 - lat) / 180 * map.h;
  function drawLand(ctx, px, py, fill, stroke) {
    ctx.beginPath();
    for (const r of LAND) {
      // 日付変更線をまたぐ輪は経度を連続化し、±360° ずらして 2 回描く
      let wrap = false, prev = r[0], acc = 0;
      const lon = [];
      for (let i = 0; i < r.length; i += 2) {
        const d = r[i] - prev;
        if (d > 360) { acc -= 720; wrap = true; } else if (d < -360) { acc += 720; wrap = true; }
        prev = r[i]; lon.push((r[i] + acc) / 2);
      }
      for (const off of (wrap ? [0, lon[0] > 0 ? -360 : 360] : [0])) {
        for (let i = 0; i < r.length; i += 2) { const x = px(lon[i / 2] + off), y = py(r[i + 1] / 2); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
        ctx.closePath();
      }
    }
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 0.8; ctx.stroke(); }
  }
  function arrow(ctx, x, y, dx, dy, color, lw) {
    const L = Math.hypot(dx, dy); if (L < 1) return;
    const ux = dx / L, uy = dy / L, hx = x + dx, hy = y + dy, a = Math.min(5, L * 0.45);
    ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = lw || 1.4;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(hx, hy); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx - ux * a - uy * a * 0.6, hy - uy * a + ux * a * 0.6);
    ctx.lineTo(hx - ux * a + uy * a * 0.6, hy - uy * a - ux * a * 0.6); ctx.closePath(); ctx.fill();
  }
  function cityDay(id, day) {
    const nd = S.cities[id]; if (!nd || !nd.time.length) return null;
    // 予報配列の先頭が「現地の今日」。day はそこからの日数
    return HC.dayOf(nd, nd.time[Math.min(day, nd.time.length - 1)]);
  }
  function drawMap() {
    const wrap = map.cv.parentElement, wcss = wrap.clientWidth, hcss = Math.round(wcss / 2);
    wrap.style.height = hcss + "px";
    const { ctx, w, h } = fit(map.cv, hcss);
    fit(map.fx, hcss);
    map.w = w; map.h = h;
    ctx.fillStyle = "#0e1622"; ctx.fillRect(0, 0, w, h);
    drawLand(ctx, PX, PY, "#232a2c", "#4a5557");
    const L = S.layers, G = HC.GRID, g = S.grid, d = S.day;
    // 気温分布 (格子)
    if (L.temp && g && g.T[d]) {
      ctx.globalAlpha = 0.33;
      const cw = G.dlon / 360 * w, ch = G.dlat / 180 * h, sub = 4;
      for (let j = 0; j < G.nlat * sub; j++) for (let i = 0; i < G.nlon * sub; i++) {
        const lat = G.lat0 - G.dlat / 2 + (j + 0.5) * G.dlat / sub, lon = G.lon0 - G.dlon / 2 + (i + 0.5) * G.dlon / sub;
        const t = HC.sampleGrid(g.T[d], g.T[d], lat, lon).u;
        ctx.fillStyle = tempColor(t);
        ctx.fillRect(PX(lon) - cw / sub / 2, PY(lat) - ch / sub / 2, cw / sub + 0.6, ch / sub + 0.6);
      }
      ctx.globalAlpha = 1;
      drawLand(ctx, PX, PY, null, "#6b7779");
    }
    // 経緯線
    ctx.strokeStyle = "rgba(255,255,255,0.07)"; ctx.lineWidth = 1;
    for (let lo = -150; lo <= 150; lo += 30) { ctx.beginPath(); ctx.moveTo(PX(lo), 0); ctx.lineTo(PX(lo), h); ctx.stroke(); }
    for (let la = -60; la <= 60; la += 30) { ctx.beginPath(); ctx.moveTo(0, PY(la)); ctx.lineTo(w, PY(la)); ctx.stroke(); }
    // 夜側 (現在時刻、day=0 のみ)
    if (L.night && d === 0) {
      const sub = HC.subsolar(Date.now());
      ctx.fillStyle = "rgba(0,0,0,0.34)";
      const st = 3;
      for (let la = -90; la < 90; la += st) for (let lo = -180; lo < 180; lo += st) {
        if (HC.cosZenith(la + st / 2, lo + st / 2, sub) < 0) ctx.fillRect(PX(lo), PY(la + st), st / 360 * w + 0.5, st / 180 * h + 0.5);
      }
      ctx.fillStyle = "#ffd75e"; ctx.strokeStyle = "#191919"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(PX(sub.lon), PY(sub.lat), 7, 0, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = COL.ink; ctx.font = "11px sans-serif"; ctx.textAlign = "left"; ctx.textBaseline = "middle";
      ctx.fillText("太陽直下点", PX(sub.lon) + 11, PY(sub.lat));
    }
    // 風ベクトル (格子点の矢印)
    if (L.wind && g && g.U[d]) {
      HC.gridCells().forEach((c, k) => {
        const u = g.U[d][k], v = g.V[d][k]; if (u == null) return;
        const s = Math.min(18, 3 + Math.hypot(u, v) * 1.1), n = Math.hypot(u, v) || 1;
        arrow(ctx, PX(c.lon), PY(c.lat), u / n * s, -v / n * s, "rgba(239,239,239,0.75)", 1.3);
      });
    }
    // 地磁気ベクトル + オーロラ帯
    if (L.mag) {
      for (let la = -75; la <= 75; la += 15) for (let lo = -170; lo <= 170; lo += 20) {
        const b = HC.geomag(la, lo), s = 5 + 14 * b.H / 31000;
        arrow(ctx, PX(lo) + 6, PY(la) + 6, Math.sin(b.D * HC.D2R) * s, -Math.cos(b.D * HC.D2R) * s, COL.violet, 1.5);
      }
      const bd = HC.auroraBoundary(S.solar.kpNow || 0);
      ctx.fillStyle = "rgba(0,168,136,0.22)";
      const st = 3;
      for (let la = -90; la < 90; la += st) for (let lo = -180; lo < 180; lo += st) {
        const gm = Math.abs(HC.geomagLat(la + st / 2, lo + st / 2));
        if (gm >= bd && gm <= bd + 9) ctx.fillRect(PX(lo), PY(la + st), st / 360 * w + 0.5, st / 180 * h + 0.5);
      }
      const p = HC.dipolePole;
      [[p.lat, p.lon, "地磁気北極"], [-p.lat, HC.wrap180(p.lon + 180), "地磁気南極"]].forEach((q) => {
        ctx.strokeStyle = COL.violet; ctx.lineWidth = 2; ctx.beginPath();
        ctx.moveTo(PX(q[1]) - 6, PY(q[0])); ctx.lineTo(PX(q[1]) + 6, PY(q[0])); ctx.moveTo(PX(q[1]), PY(q[0]) - 6); ctx.lineTo(PX(q[1]), PY(q[0]) + 6); ctx.stroke();
        ctx.fillStyle = COL.ink; ctx.font = "11px sans-serif"; ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.fillText(q[2], PX(q[1]) + 9, PY(q[0]));
      });
    }
    // 都市: 降水量の円・気温の点・注意報
    map.hit = [];
    HC.CITIES.forEach((c) => {
      const cd = cityDay(c.id, d); if (!cd) return;
      const x = PX(c.lon), y = PY(c.lat);
      if (L.rain && cd.precip >= 0.5) {
        const r = 4 + Math.sqrt(cd.precip) * 2.2;
        ctx.fillStyle = "rgba(51,140,237,0.30)"; ctx.strokeStyle = "rgba(51,140,237,0.9)"; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.stroke();
      }
      if (L.temp) {
        ctx.fillStyle = tempColor(cd.tmax); ctx.strokeStyle = c.id === S.sel ? "#ffffff" : "#191919"; ctx.lineWidth = c.id === S.sel ? 2.5 : 1.5;
        ctx.beginPath(); ctx.arc(x, y, c.id === S.sel ? 6 : 4.5, 0, 7); ctx.fill(); ctx.stroke();
      }
      if (L.adv) {
        const a = HC.advisories(cd);
        if (a.length) {
          const sev = Math.max(...a.map((q) => q.sev));
          ctx.fillStyle = SEV[sev].c; ctx.strokeStyle = "#191919"; ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.moveTo(x, y - 17); ctx.lineTo(x + 7, y - 5); ctx.lineTo(x - 7, y - 5); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = "#0b0b0b"; ctx.font = "bold 9px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("!", x, y - 9.5);
        }
      }
      map.hit.push({ x, y, c, cd });
    });
    // 主要都市の直接ラベル (選択都市のみ気温つき)
    const sc = HC.cityById(S.sel), scd = sc && cityDay(sc.id, d);
    if (sc && scd) {
      ctx.font = "bold 12px sans-serif"; ctx.textBaseline = "middle";
      const x = PX(sc.lon), y = PY(sc.lat), txt = sc.name + " " + f0(scd.tmax, "°") + "/" + f0(scd.tmin, "°");
      const tw = ctx.measureText(txt).width, lx = x + tw + 16 > w ? x - tw - 12 : x + 10;
      ctx.fillStyle = "rgba(11,11,11,0.8)"; ctx.fillRect(lx - 3, y - 9, tw + 6, 18);
      ctx.fillStyle = COL.ink; ctx.textAlign = "left"; ctx.fillText(txt, lx, y);
    }
    const lab = $("#daylabel");
    const dt = g && g.time[d] ? g.time[d] : HC.addDays(S.today, d);
    lab.textContent = dt + (d === 0 ? "（今日）" : "（" + d + " 日後）");
  }
  /* 気流の粒子アニメーション */
  function animate() {
    cancelAnimationFrame(map.raf);
    const run = () => {
      map.raf = requestAnimationFrame(run);
      if (S.tab !== "earth" || !S.layers.wind || !S.grid || !S.grid.U[S.day] || document.hidden) return;
      const ctx = map.fx.getContext("2d"), w = map.w, h = map.h, U = S.grid.U[S.day], V = S.grid.V[S.day];
      ctx.globalCompositeOperation = "destination-out"; ctx.fillStyle = "rgba(0,0,0,0.06)"; ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = "source-over"; ctx.strokeStyle = "rgba(200,225,255,0.55)"; ctx.lineWidth = 1;
      const N = Math.round(HC.clamp(w * h / 700, 300, 1400));
      while (map.parts.length < N) map.parts.push({ lon: Math.random() * 360 - 180, lat: Math.random() * 160 - 80, age: Math.random() * 90 });
      map.parts.length = N;
      ctx.beginPath();
      for (const p of map.parts) {
        const s = HC.sampleGrid(U, V, p.lat, p.lon);
        const nl = p.lon + s.u * 0.035 / Math.max(0.25, Math.cos(p.lat * HC.D2R)), nt = p.lat + s.v * 0.035;
        if (++p.age > 110 || nt > 85 || nt < -85 || nl > 180 || nl < -180 || Math.hypot(s.u, s.v) < 0.05) {
          p.lon = Math.random() * 360 - 180; p.lat = Math.random() * 160 - 80; p.age = 0; continue;
        }
        ctx.moveTo(PX(p.lon), PY(p.lat)); ctx.lineTo(PX(nl), PY(nt));
        p.lon = nl; p.lat = nt;
      }
      ctx.stroke();
    };
    run();
  }
  function clearFx() { const c = map.fx.getContext("2d"); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, map.fx.width, map.fx.height); c.restore(); }
  function mapHover(ev) {
    const r = map.fx.getBoundingClientRect(), mx = ev.clientX - r.left, my = ev.clientY - r.top;
    let best = null;
    (map.hit || []).forEach((q) => { const dd = Math.hypot(q.x - mx, q.y - my); if (dd < 14 && (!best || dd < best.dd)) best = { dd, q }; });
    if (best) {
      const { c, cd } = best.q, a = HC.advisories(cd), wm = HC.wmo(cd.code);
      showTip(ev, "<b>" + esc(c.name) + "</b>（" + esc(c.country) + "）<br>" + wm.icon + " " + wm.ja
        + "<br>最高 <b>" + f1(cd.tmax, "°C") + "</b> / 最低 <b>" + f1(cd.tmin, "°C") + "</b>"
        + "<br>降水量 " + f1(cd.precip, " mm") + " ・ 降雪 " + f1(cd.snow, " cm")
        + "<br>最大風速 " + f1(cd.wind, " m/s") + " ・ 瞬間 " + f1(cd.gust, " m/s")
        + (a.length ? "<br>" + a.map((q) => '<span class="chip" style="border-color:' + SEV[q.sev].c + '">⚠ ' + q.ja + "</span>").join(" ") : ""));
      map.fx.style.cursor = "pointer"; return best.q.c;
    }
    map.fx.style.cursor = "crosshair";
    const lon = mx / map.w * 360 - 180, lat = 90 - my / map.h * 180, b = HC.geomag(lat, lon);
    let html = "<b>" + Math.abs(lat).toFixed(1) + "°" + (lat >= 0 ? "N" : "S") + " " + Math.abs(lon).toFixed(1) + "°" + (lon >= 0 ? "E" : "W") + "</b>";
    if (S.grid && S.grid.U[S.day]) {
      const s = HC.sampleGrid(S.grid.U[S.day], S.grid.V[S.day], lat, lon), sp = Math.hypot(s.u, s.v);
      const dir = (Math.atan2(-s.u, -s.v) * HC.R2D + 360) % 360;
      html += "<br>気流 " + sp.toFixed(1) + " m/s（" + Math.round(dir) + "° から）";
    }
    html += "<br>地磁気 F " + Math.round(b.F) + " nT ・ 偏角 " + b.D.toFixed(1) + "° ・ 伏角 " + b.I.toFixed(1) + "°"
      + "<br>地磁気緯度 " + HC.geomagLat(lat, lon).toFixed(1) + "°";
    showTip(ev, html); return null;
  }

  /* ───────── 地球タブ ───────── */
  function renderEarth() {
    drawMap();
    const c = HC.cityById(S.sel), nd = c && S.cities[c.id], box = $("#citydetail");
    if (!c || !nd) { box.innerHTML = '<p class="muted">都市を地図または一覧から選ぶと、16 日間の予報が表示されます。</p>'; return; }
    const cd = cityDay(c.id, S.day), wm = cd ? HC.wmo(cd.code) : { icon: "", ja: "" }, adv = cd ? HC.advisories(cd) : [];
    box.innerHTML = "<h3>" + esc(c.name) + " <small>" + esc(c.country) + " ・ " + (cd ? cd.date : "") + "</small></h3>"
      + '<div class="tiles">'
      + tile("天気", wm.icon + " " + wm.ja) + tile("最高気温", f1(cd && cd.tmax, " °C")) + tile("最低気温", f1(cd && cd.tmin, " °C"))
      + tile("降水量", f1(cd && cd.precip, " mm")) + tile("降雪", f1(cd && cd.snow, " cm")) + tile("最大瞬間風速", f1(cd && cd.gust, " m/s"))
      + "</div>"
      + (adv.length ? '<p class="advline">' + adv.map(advChip).join(" ") + ' <span class="muted">（予報値からの機械判定による目安。公式の注意報・警報ではありません）</span></p>' : "")
      + "<h4>気温（16 日間）</h4>" + legend([{ name: "最高気温", color: COL.orange }, { name: "最低気温", color: COL.blue }]) + '<canvas id="c_temp" class="chart"></canvas>'
      + "<h4>降水量 [mm]</h4>" + '<canvas id="c_rain" class="chart"></canvas>'
      + "<h4>最大瞬間風速 [m/s]</h4>" + '<canvas id="c_gust" class="chart"></canvas>';
    const cats = nd.time.map((t) => +t.slice(5, 7) + "/" + +t.slice(8, 10));
    const pts = (a) => a.map((v, i) => [i, v]);
    chart($("#c_temp"), { cats, h: 190, yFmt: (v) => v.toFixed(0) + "°", tipFmt: (v) => v.toFixed(1) + " °C", series: [{ name: "最高気温", color: COL.orange, pts: pts(nd.tmax) }, { name: "最低気温", color: COL.blue, pts: pts(nd.tmin) }] });
    chart($("#c_rain"), { cats, h: 140, tipFmt: (v) => v.toFixed(1) + " mm", series: [{ name: "降水量", color: COL.blue, bar: true, pts: pts(nd.precip) }] });
    chart($("#c_gust"), { cats, h: 140, tipFmt: (v) => v.toFixed(1) + " m/s", hlines: [{ y: 15, label: "強風の目安 15 m/s" }], series: [{ name: "最大瞬間風速", color: COL.aqua, pts: pts(nd.gust) }] });
  }
  const tile = (k, v, sub) => '<div class="tile"><div class="k">' + esc(k) + '</div><div class="v">' + v + "</div>" + (sub ? '<div class="s">' + sub + "</div>" : "") + "</div>";
  const advChip = (q) => '<span class="chip" style="border-color:' + SEV[q.sev].c + '"><i class="dot" style="background:' + SEV[q.sev].c + '"></i>⚠ ' + esc(q.ja) + "（" + SEV[q.sev].ja + "）</span>";

  /* ───────── 各国・地域タブ ───────── */
  function renderRegions() {
    const area = $("#areasel").value, q = $("#citysearch").value.trim(), only = $("#advonly").checked;
    const rows = [];
    HC.CITIES.forEach((c) => {
      if (area && c.area !== area) return;
      if (q && !(c.name + c.country).includes(q)) return;
      const cd = cityDay(c.id, S.day); if (!cd) return;
      const a = HC.advisories(cd); if (only && !a.length) return;
      const wm = HC.wmo(cd.code);
      rows.push('<tr data-id="' + c.id + '"' + (c.id === S.sel ? ' class="sel"' : "") + "><td><b>" + esc(c.name) + '</b><div class="muted">' + esc(c.country) + "</div></td>"
        + "<td>" + wm.icon + " " + wm.ja + "</td>"
        + '<td class="n"><i class="dot" style="background:' + tempColor(cd.tmax) + '"></i>' + f1(cd.tmax) + "</td>"
        + '<td class="n"><i class="dot" style="background:' + tempColor(cd.tmin) + '"></i>' + f1(cd.tmin) + "</td>"
        + '<td class="n">' + f1(cd.precip) + '</td><td class="n">' + f1(cd.snow) + '</td><td class="n">' + f1(cd.wind) + '</td><td class="n">' + f1(cd.gust) + "</td>"
        + "<td>" + (a.length ? a.map(advChip).join(" ") : '<span class="muted">なし</span>') + "</td></tr>");
    });
    $("#regtable tbody").innerHTML = rows.join("") || '<tr><td colspan="9" class="muted">該当なし（データ未取得の可能性があります）</td></tr>';
    const dt = S.grid && S.grid.time[S.day] ? S.grid.time[S.day] : HC.addDays(S.today, S.day);
    $("#regday").textContent = dt;
  }

  /* ───────── 太陽タブ ───────── */
  function drawDisk(cv, size, opts) {
    const { ctx, w, h } = fit(cv, size);
    const cx = w / 2, cy = h / 2, R = Math.min(w, h) / 2 - 16;
    ctx.clearRect(0, 0, w, h);
    const gr = ctx.createRadialGradient(cx, cy, R * 0.1, cx, cy, R);
    gr.addColorStop(0, "#ffcf6b"); gr.addColorStop(0.75, "#f29a2e"); gr.addColorStop(1, "#c8641a");
    ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill();
    ctx.strokeStyle = "rgba(60,25,0,0.28)"; ctx.lineWidth = 1;
    for (let la = -60; la <= 60; la += 30) { ctx.beginPath(); for (let lo = -90; lo <= 90; lo += 5) { const p = HC.diskXY(la, lo); const x = cx + p.x * R, y = cy - p.y * R; if (lo === -90) ctx.moveTo(x, y); else ctx.lineTo(x, y); } ctx.stroke(); }
    for (let lo = -60; lo <= 60; lo += 30) { ctx.beginPath(); for (let la = -90; la <= 90; la += 5) { const p = HC.diskXY(la, lo); const x = cx + p.x * R, y = cy - p.y * R; if (la === -90) ctx.moveTo(x, y); else ctx.lineTo(x, y); } ctx.stroke(); }
    ctx.fillStyle = COL.ink2; ctx.font = "11px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText("N", cx, cy - R - 8); ctx.fillText("S", cx, cy + R + 9); ctx.fillText("E", cx - R - 9, cy); ctx.fillText("W", cx + R + 9, cy);
    const so = S.solar, hit = [];
    (so.latest ? so.latest.list : []).forEach((r) => {
      const p = HC.diskXY(r.lat, r.lon); if (!p.visible) return;
      const x = cx + p.x * R, y = cy - p.y * R, rad = HC.clamp(2.5 + Math.sqrt(r.area) / 3.2, 3, 16);
      if (opts && opts.tracks) {
        const tr = so.tracks[r.region] || [];
        ctx.strokeStyle = "rgba(25,25,25,0.75)"; ctx.lineWidth = 2; ctx.beginPath();
        tr.forEach((t, i) => { const q = HC.diskXY(t.lat, t.lon); const tx = cx + q.x * R, ty = cy - q.y * R; if (i) ctx.lineTo(tx, ty); else ctx.moveTo(tx, ty); });
        ctx.stroke();
        ctx.setLineDash([3, 3]); ctx.strokeStyle = "rgba(25,25,25,0.6)"; ctx.beginPath(); ctx.moveTo(x, y);
        for (let k = 1; k <= 3; k++) { const lon = r.lon + HC.rotationRate(r.lat) * k; if (lon > 90) break; const q = HC.diskXY(r.lat, lon); ctx.lineTo(cx + q.x * R, cy - q.y * R); }
        ctx.stroke(); ctx.setLineDash([]);
      }
      ctx.fillStyle = "#1c1108"; ctx.strokeStyle = "rgba(255,240,210,0.9)"; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.ellipse(x, y, rad * Math.max(0.35, Math.cos(r.lon * HC.D2R)), rad, 0, 0, 7); ctx.fill(); ctx.stroke();
      if (!opts || opts.labels !== false) { ctx.fillStyle = "#191919"; ctx.font = "bold 11px sans-serif"; ctx.textAlign = "center"; ctx.fillText(String(r.region), x, y - rad - 8); }
      hit.push({ x, y, r, rad });
    });
    cv._hit = hit; cv._geo = { cx, cy, R };
    return { cx, cy, R, hit };
  }
  function renderSun() {
    const so = S.solar, xr = so.xray || [], fl = so.flares || [], kp = so.kp || [], pl = so.plasma || [], mg = so.mag || [], cy = so.cycle || [];
    const lastX = xr.length ? xr[xr.length - 1] : null;
    const big = fl.reduce((a, b) => (!a || b.flux > a.flux ? b : a), null);
    const lvl = HC.kpLevel(so.kpNow || 0), lastP = pl.length ? pl[pl.length - 1] : null, lastM = mg.length ? mg[mg.length - 1] : null, lastC = cy.length ? cy[cy.length - 1] : null;
    $("#suntiles").innerHTML =
      tile("現在の X 線等級", lastX ? HC.fluxToClass(lastX.flux) : "—", lastX ? dtfmt(lastX.t) : "未取得")
      + tile("最大フレア（7 日間）", big ? esc(big.cls) : "—", big ? dtfmt(big.t) : "フレア記録なし")
      + tile("Kp 指数", kp.length ? f1(so.kpNow) : "—", kp.length ? lvl.ja + (lvl.g !== "—" ? "（" + lvl.g + "）" : "") : "未取得")
      + tile("太陽風速度", lastP ? f0(lastP.speed, " km/s") : "—", lastP ? "密度 " + f1(lastP.density, " /cm³") : "未取得")
      + tile("惑星間磁場 Bz", lastM ? f1(lastM.bz, " nT") : "—", lastM ? (lastM.bz < -5 ? "南向き（磁気嵐が起きやすい）" : "北向き〜弱い") : "未取得")
      + tile("黒点相対数（月平均）", lastC ? f0(lastC.ssn) : "—", lastC ? lastC.ym + " ・ F10.7 " + f0(lastC.f107) : "未取得")
      + tile("活動領域の数", so.latest && so.latest.date ? String(so.latest.list.length) : "—", so.latest && so.latest.date ? so.latest.date + " 観測" : "未取得");
    drawDisk($("#disk"), Math.min(420, $("#disk").parentElement.clientWidth), { tracks: true });
    // 領域表
    const rows = (so.latest ? so.latest.list : []).slice().sort((a, b) => b.area - a.area).map((r) => {
      const th = HC.regionThermal(r), mr = HC.measuredRate(so.tracks[r.region]), model = HC.rotationRate(r.lat);
      const cm = -r.lon / model, loc = (r.lat >= 0 ? "N" : "S") + String(Math.abs(Math.round(r.lat))).padStart(2, "0") + (r.lon >= 0 ? "W" : "E") + String(Math.abs(Math.round(r.lon))).padStart(2, "0");
      return "<tr><td><b>" + r.region + "</b></td><td>" + loc + '</td><td class="n">' + f0(r.area) + '</td><td class="n">' + f0(r.spots) + "</td><td>" + esc(r.magClass || "—") + "</td>"
        + '<td class="n">' + r.c + " / " + r.m + " / " + r.x + '</td><td class="n">' + (mr == null ? "—" : mr.toFixed(1)) + " / " + model.toFixed(1) + "</td>"
        + "<td>" + (cm > 0.5 ? cm.toFixed(1) + " 日後" : cm < -0.5 ? (-cm).toFixed(1) + " 日前" : "ほぼ正面") + '</td><td class="n">' + th.w.toFixed(3) + '</td><td class="n">' + th.theta.toFixed(2) + "</td></tr>";
    });
    $("#regtab tbody").innerHTML = rows.join("") || '<tr><td colspan="10" class="muted">活動領域データなし</td></tr>';
    chart($("#c_xray"), {
      h: 210, yLog: true, yMin: 1e-8, yMax: 1e-3, xFmt: dfmt, xTip: dtfmt,
      yFmt: (v) => ({ "-8": "A", "-7": "B", "-6": "C", "-5": "M", "-4": "X", "-3": "X10" }[Math.round(Math.log10(v))] || ""), tipFmt: (v) => HC.fluxToClass(v) + "（" + v.toExponential(1) + " W/m²）",
      vlines: fl.filter((f) => f.flux >= 1e-5).slice(-6).map((f) => ({ x: f.t, label: f.cls })),
      series: [{ name: "X 線フラックス 0.1–0.8 nm", color: COL.orange, pts: xr.map((o) => [o.t, o.flux]) }]
    });
    const kpc = (v) => (v >= 7 ? COL.crit : v >= 5 ? COL.serious : v >= 4 ? COL.warn : COL.good);
    chart($("#c_kp"), { h: 170, yMin: 0, yMax: 9, xFmt: dfmt, xTip: dtfmt, tipFmt: (v) => v.toFixed(2) + "（" + HC.kpLevel(v).ja + "）", hlines: [{ y: 5, label: "磁気嵐 (Kp≥5)" }], series: [{ name: "Kp", color: COL.good, bar: true, colorFn: kpc, pts: kp.map((o) => [o.t, o.kp]) }] });
    chart($("#c_sw"), { h: 170, xFmt: dtfmt, tipFmt: (v) => Math.round(v) + " km/s", series: [{ name: "太陽風速度", color: COL.blue, pts: pl.map((o) => [o.t, o.speed]) }] });
    chart($("#c_bz"), { h: 170, xFmt: dtfmt, tipFmt: (v) => v.toFixed(1) + " nT", hlines: [{ y: 0, label: "" }], series: [{ name: "Bz (GSM)", color: COL.aqua, pts: mg.map((o) => [o.t, o.bz]) }] });
    const c2 = cy.slice(-12 * 33), ymx = (ym) => +ym.slice(0, 4) + (+ym.slice(5, 7) - 0.5) / 12;
    chart($("#c_cycle"), {
      h: 210, xFmt: (v) => Math.round(v) + "年", xTip: (v) => Math.floor(v) + "年" + (Math.floor((v % 1) * 12) + 1) + "月", tipFmt: (v) => v.toFixed(1),
      series: [{ name: "月平均黒点相対数", color: COL.blue, pts: c2.map((o) => [ymx(o.ym), o.ssn]) }, { name: "13 か月平滑値", color: COL.orange, pts: c2.filter((o) => o.smoothed != null && o.smoothed >= 0).map((o) => [ymx(o.ym), o.smoothed]) }]
    });
  }
  function diskHover(ev) {
    const cv = ev.currentTarget, r = cv.getBoundingClientRect(), mx = ev.clientX - r.left, my = ev.clientY - r.top;
    const q = (cv._hit || []).find((p) => Math.hypot(p.x - mx, p.y - my) < p.rad + 6);
    if (!q) return hideTip();
    const t = HC.regionThermal(q.r);
    showTip(ev, "<b>活動領域 " + q.r.region + "</b><br>面積 " + f0(q.r.area) + "（百万分の一半球）・黒点 " + f0(q.r.spots) + " 個<br>磁場型 " + esc(q.r.magClass || "—")
      + "<br>フレア C/M/X：" + q.r.c + " / " + q.r.m + " / " + q.r.x
      + (q.r.pm != null ? "<br>発生確率 M " + q.r.pm + "% ・ X " + (q.r.px == null ? "—" : q.r.px) + "%" : "")
      + "<br>Jones 重み w = " + t.w.toFixed(3) + "（T(2," + t.q + "), t=" + t.t.toFixed(3) + "）<br>Θ 寄与 " + t.theta.toFixed(2));
  }

  /* ───────── 太陽→地球 結合タブ ───────── */
  function drawLink() {
    const cv = $("#linkcv"), wcss = cv.parentElement.clientWidth, narrow = wcss < 720;
    const H = narrow ? 560 : 340, { ctx, w, h } = fit(cv, H);
    ctx.clearRect(0, 0, w, h);
    const so = S.solar, kp = so.kpNow || 0, sub = HC.subsolar(Date.now());
    const R = narrow ? Math.min(110, w / 2 - 30) : 120, sx = narrow ? w / 2 : R + 34, sy = narrow ? R + 26 : h / 2;
    const mw = narrow ? w - 16 : Math.min(w - (2 * R + 110), 620), mh = mw / 2, mx0 = narrow ? 8 : w - mw - 8, my0 = narrow ? h - mh - 26 : (h - mh) / 2;
    const ex = (lon) => mx0 + (lon + 180) / 360 * mw, ey = (lat) => my0 + (90 - lat) / 180 * mh;
    // 地球: 受熱セル
    const G = HC.GRID, cells = HC.gridCells();
    cells.forEach((c) => {
      ctx.fillStyle = heatColor(HC.cellHeat(c.lat, c.lon, sub.lat, kp));
      ctx.fillRect(ex(c.lon - G.dlon / 2), ey(c.lat + G.dlat / 2), G.dlon / 360 * mw + 0.5, G.dlat / 180 * mh + 0.5);
    });
    drawLand(ctx, ex, ey, null, "rgba(239,239,239,0.55)");
    ctx.strokeStyle = COL.axis; ctx.lineWidth = 1; ctx.strokeRect(mx0 + 0.5, my0 + 0.5, mw, mh);
    // オーロラ帯境界
    const bd = HC.auroraBoundary(kp);
    ctx.fillStyle = COL.aqua;
    for (let lo = -180; lo < 180; lo += 2) for (const sgn of [1, -1]) {
      let best = null;
      for (let la = 40; la <= 89; la += 1) { const dgm = Math.abs(Math.abs(HC.geomagLat(sgn * la, lo)) - bd); if (!best || dgm < best.d) best = { d: dgm, la: sgn * la }; }
      ctx.fillRect(ex(lo), ey(best.la), 1.6, 1.6);
    }
    // 太陽
    const gr = ctx.createRadialGradient(sx, sy, R * 0.1, sx, sy, R);
    gr.addColorStop(0, "#ffcf6b"); gr.addColorStop(0.75, "#f29a2e"); gr.addColorStop(1, "#c8641a");
    ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(sx, sy, R, 0, 7); ctx.fill();
    const list = so.latest ? so.latest.list : [];
    const ths = list.map((r) => HC.regionThermal(r)), tmax = Math.max(1e-9, ...ths.map((t) => t.theta));
    const tx = ex(sub.lon), tyy = ey(sub.lat);
    list.forEach((r, i) => {
      const p = HC.diskXY(r.lat, r.lon); if (!p.visible) return;
      const x = sx + p.x * R, y = sy - p.y * R, a = 0.18 + 0.6 * ths[i].theta / tmax;
      // 日射経路 → 太陽直下点
      ctx.strokeStyle = "rgba(247,166,78," + a.toFixed(2) + ")"; ctx.lineWidth = 1 + 2.5 * ths[i].theta / tmax;
      ctx.beginPath(); ctx.moveTo(x, y);
      if (narrow) ctx.bezierCurveTo(x, y + 80, tx, tyy - 80, tx, tyy); else ctx.bezierCurveTo(x + 120, y, tx - 120, tyy, tx, tyy);
      ctx.stroke();
      // 磁気圏経路 → 南北のオーロラ帯
      const pl = HC.dipolePole;
      [[pl.lat - (90 - bd) * 0.6, pl.lon], [-pl.lat + (90 - bd) * 0.6, HC.wrap180(pl.lon + 180)]].forEach((q) => {
        ctx.strokeStyle = "rgba(0,168,136," + (0.12 + 0.35 * ths[i].theta / tmax).toFixed(2) + ")"; ctx.lineWidth = 1;
        const qx = ex(q[1]), qy = ey(q[0]);
        ctx.beginPath(); ctx.moveTo(x, y);
        if (narrow) ctx.bezierCurveTo(x, y + 60, qx, qy - 60, qx, qy); else ctx.bezierCurveTo(x + 90, y, qx - 90, qy, qx, qy);
        ctx.stroke();
      });
      ctx.fillStyle = "#1c1108"; ctx.strokeStyle = "rgba(255,240,210,0.9)"; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(x, y, HC.clamp(2 + Math.sqrt(r.area) / 4, 2.5, 11), 0, 7); ctx.fill(); ctx.stroke();
    });
    ctx.fillStyle = "#ffd75e"; ctx.strokeStyle = "#191919"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(tx, tyy, 5, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = COL.ink2; ctx.font = "11px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "top";
    ctx.fillText("太陽面（活動領域）", sx, sy + R + 6);
    ctx.fillText("地球の受熱指数（日射経路 ＋ 磁気圏経路）", mx0 + mw / 2, my0 + mh + 6);
    const cov = HC.coverage(cells, sub.lat, kp);
    const cur = so.resp && so.resp.find((r) => r.date === (so.latest && so.latest.date));
    const z = so.latest ? solarZ(so.latest.date) : null, th0 = so.thetaObs && so.thetaObs.length ? so.thetaObs[so.thetaObs.length - 1].theta : null;
    $("#linktiles").innerHTML =
      tile("太陽熱指数 Θ（最新）", th0 == null ? "—" : th0.toFixed(2), so.latest && so.latest.date ? so.latest.date : "未取得")
      + tile("遅延応答 R（最新）", cur ? cur.r.toFixed(2) : "—", z == null ? "" : "標準化偏差 z = " + z.toFixed(2))
      + tile("応答が最大になる遅れ", HC.kernelMode(so.kernel || HC.gammaKernel()) + " 日", "ガンマ核 k=8, θ=2 日")
      + tile("写像の被覆率", pct(cov.ratio), cov.covered + " / " + cov.total + " セル" + (cov.ratio >= 1 ? "（全射）" : ""))
      + tile("日射経路 / 磁気圏経路", cov.sun + " / " + cov.mag + " セル", "Kp " + f1(kp) + "・オーロラ帯境界 " + f0(bd) + "°");
    // Θ と R の時系列
    const tp = (a, k) => a.map((o) => [HC.parseYmd(o.date), o[k]]);
    const obs = so.thetaObs || [], proj = so.thetaProj || [];
    chart($("#c_theta"), {
      h: 210, xFmt: dfmt, tipFmt: (v) => v.toFixed(2),
      vlines: so.latest && so.latest.date ? [{ x: HC.parseYmd(so.latest.date), label: "最新観測" }] : [],
      series: [
        { name: "Θ 観測", color: COL.orange, pts: tp(obs, "theta") },
        { name: "Θ 見通し（差動回転による先送り）", color: COL.orange, dash: true, pts: (obs.length ? [[HC.parseYmd(obs[obs.length - 1].date), obs[obs.length - 1].theta]] : []).concat(tp(proj, "theta")) },
        { name: "遅延応答 R", color: COL.blue, pts: tp(so.resp || [], "r") }
      ]
    });
    const kn = (so.kernel || HC.gammaKernel()).slice(0, 46);
    chart($("#c_kernel"), { h: 170, xFmt: (v) => Math.round(v) + "日", tipFmt: (v) => (v * 100).toFixed(1) + "%", yFmt: (v) => (v * 100).toFixed(0) + "%", vlines: [{ x: 14, label: "14 日" }], series: [{ name: "重み g(τ)", color: COL.blue, pts: kn.map((v, i) => [i, v]) }] });
  }
  async function runVerify() {
    const out = $("#verifyout"), p = S.place;
    out.innerHTML = '<p class="muted">' + esc(p.name) + " の過去 30 年の観測値を取得しています…</p>";
    try {
      await placeClim(p);
      const fc = await placeFc(p);
      const c = coupling(p);
      if (!c) { out.innerHTML = '<p class="err">黒点相対数データが未取得のため検証できません。</p>'; return; }
      const fit = c.fit, b = fit.best;
      // 日別: Θ 観測と気温アノマリのラグ相関 (0–21 日)
      const an = HC.runningAnomaly(fc.tmax, 10), ym = {}, xm = {};
      fc.time.forEach((t, i) => { if (t <= S.today && an[i] != null) ym[t] = an[i]; });
      (S.solar.thetaObs || []).forEach((o) => { xm[o.date] = o.theta; });
      const lags = []; for (let i = 0; i <= 21; i++) lags.push(i);
      const dc = HC.lagCorr(xm, ym, Object.keys(ym).sort(), lags, HC.addDays).filter((q) => q.n >= 8 && q.r != null);
      out.innerHTML =
        "<h4>月次：黒点相対数 と " + esc(p.name) + " の気温アノマリ（季節・トレンド除去, 過去 30 年）</h4>"
        + '<canvas id="c_lagm" class="chart"></canvas>'
        + '<p>最大の相関はラグ <b>' + (b ? b.lag : "—") + " か月</b>で r = <b>" + (b && b.r != null ? b.r.toFixed(3) : "—") + "</b>（n = " + (b ? b.n : 0) + ", t = " + (b && b.t != null ? b.t.toFixed(2) : "—") + "）。"
        + (fit.significant
          ? ' 統計的に有意（|t| ≥ 2）なので、結合係数 <b>κ = ' + fit.kappa.toFixed(2) + " °C/σ</b> を自動補正に使います。"
          : ' <b>統計的に有意な結合は検出されませんでした</b>（|t| < 2）。自動モードでは補正 κ = 0 とします。')
        + "</p>"
        + "<h4>日次：太陽熱指数 Θ と 最高気温アノマリのラグ相関（0〜21 日）</h4>"
        + (dc.length ? '<canvas id="c_lagd" class="chart"></canvas><p class="muted">標本数 n = ' + Math.min(...dc.map((q) => q.n)) + "〜" + Math.max(...dc.map((q) => q.n)) + " 日。Θ の観測履歴が短いあいだは偶然の相関が大きく出ます。アプリを使い続けるほど履歴が蓄積されます。</p>"
          : '<p class="muted">Θ の観測履歴がまだ短く（8 日未満の重なり）、日次のラグ相関は計算できません。</p>');
      const rc = (v) => (v >= 0 ? COL.orange : COL.blue);
      chart($("#c_lagm"), { h: 170, cats: c.corr.map((q) => q.lag + "か月"), yMin: -0.3, yMax: 0.3, tipFmt: (v) => "r = " + v.toFixed(3), series: [{ name: "相関係数", color: COL.orange, bar: true, colorFn: rc, pts: c.corr.map((q, i) => [i, q.r]) }] });
      if (dc.length) chart($("#c_lagd"), { h: 170, cats: dc.map((q) => q.lag + "日"), yMin: -1, yMax: 1, tipFmt: (v) => "r = " + v.toFixed(2), vlines: [{ x: dc.findIndex((q) => q.lag === 14), label: "14 日" }].filter((v) => v.x >= 0), series: [{ name: "相関係数", color: COL.orange, bar: true, colorFn: rc, pts: dc.map((q, i) => [i, q.r]) }] });
      renderKappa();
    } catch (e) { out.innerHTML = '<p class="err">取得に失敗しました：' + esc(e.message) + "</p>"; }
  }
  const placeFc = placeForecast;
  function renderKappa() {
    const set = store.get("kappa") || { mode: "auto", manual: 0 }, k = kappaFor(S.place);
    $("#kmode").value = set.mode; $("#kman").value = set.manual; $("#kman").disabled = set.mode !== "manual";
    $("#kval").textContent = "κ = " + k.kappa.toFixed(2) + " °C/σ" + (set.mode === "auto" ? (k.fit ? (k.fit.significant ? "（自動・有意）" : "（自動・有意な結合なし → 0）") : "（自動・未検証 → 0）") : "（手動）");
  }
  function renderLink() { $$(".placename").forEach((e) => { e.textContent = S.place.name; }); drawLink(); renderKappa(); }

  /* ───────── 永遠予測タブ ───────── */
  async function forecastFor(p, target) {
    const lead = HC.diffDays(target, S.today);
    let nwp = null, clim = null, note = [];
    if (lead >= -92 && lead <= 15) {
      try { const nd = await placeFc(p); nwp = HC.dayOf(nd, target); } catch (e) { note.push("数値予報の取得に失敗"); }
    }
    try { clim = (await placeClim(p)).clim; } catch (e) { note.push("平年値の取得に失敗"); }
    const k = kappaFor(p);
    if (lead < 0) return { past: true, obs: nwp, clim, lead, note };
    const z = solarZ(target);
    const fc = HC.eternal(target, S.today, nwp, clim, { kappa: k.kappa, z });
    return { fc, clim, lead, note, kappa: k, z };
  }
  const METHOD = { nwp: "数値予報（16 日先まで）", blend: "数値予報 ＋ 平年値のブレンド", clim: "平年値（過去 30 年）＋ 長期トレンド" };
  function fcCard(p, target, r) {
    if (r.past) {
      const o = r.obs;
      return '<div class="fccard"><h3>' + esc(p.name) + " <small>" + target + "（過去の日付）</small></h3>"
        + (o ? '<div class="tiles">' + tile("実況", HC.wmo(o.code).icon + " " + HC.wmo(o.code).ja) + tile("最高気温", f1(o.tmax, " °C")) + tile("最低気温", f1(o.tmin, " °C")) + tile("降水量", f1(o.precip, " mm")) + tile("降雪", f1(o.snow, " cm")) + "</div>"
          : '<p class="muted">92 日より前の実況はこの画面では表示しません（平年値のみ参照できます）。</p>') + "</div>";
    }
    const f = r.fc;
    if (!f || !f.ok) return '<div class="fccard"><h3>' + esc(p.name) + '</h3><p class="err">データを取得できませんでした（' + esc(r.note.join("・") || "通信エラー") + "）。</p></div>";
    const sky = f.code != null ? HC.wmo(f.code) : HC.SKY[f.sky];
    const xmas = target.slice(5) === "12-25";
    return '<div class="fccard"><h3>' + (xmas ? "🎄 " : "") + esc(p.name) + " <small>" + esc(p.country || "") + " ・ " + target + "（" + (f.lead === 0 ? "今日" : f.lead + " 日後") + "）</small></h3>"
      + '<div class="fcmain"><div class="fcicon">' + sky.icon + '</div><div><div class="fcsky">' + esc(sky.ja) + '</div><div class="fct"><span class="hi">' + f1(f.tmax, "°C") + '</span> / <span class="lo">' + f1(f.tmin, "°C") + '</span> <small>±' + f1(f.spread, "°C") + "</small></div></div></div>"
      + '<div class="tiles">'
      + tile("降水確率", pct(f.pWet), meter(f.pWet, COL.blue))
      + tile(xmas ? "ホワイトクリスマス確率" : "降雪確率", pct(f.pSnow), meter(f.pSnow, COL.aqua))
      + tile("予想降水量", f1(f.precip, " mm"))
      + tile("太陽フレア補正", (f.solarAdj >= 0 ? "+" : "") + f.solarAdj.toFixed(2) + " °C", r.z == null ? "予測地平（約 27 日）の外 → 0" : "κ " + r.kappa.kappa.toFixed(2) + " × z " + r.z.toFixed(2))
      + tile("長期トレンド", (f.trendAdj >= 0 ? "+" : "") + f.trendAdj.toFixed(2) + " °C", r.clim ? (r.clim.trend * 10).toFixed(2) + " °C/10年" : "平年値なし")
      + "</div>"
      + '<p class="muted">方式：' + METHOD[f.method] + (f.method === "blend" ? "（数値予報の重み " + pct(f.w) + "）" : "")
      + (f.climN ? " ・ 平年値の標本 " + f.climN + " 日分（同じ時期 ±5 日 × 30 年）" : "") + (r.note.length ? " ・ " + esc(r.note.join("・")) : "") + "</p></div>";
  }
  const meter = (v, c) => '<span class="meter"><i style="width:' + Math.round(HC.clamp(v || 0, 0, 1) * 100) + "%;background:" + c + '"></i></span>';
  async function runEternal(places, target, save) {
    const out = $("#eternalout");
    out.innerHTML = '<p class="muted">計算しています…（初回は地点ごとに過去 30 年の観測値を取得します）</p>';
    const cards = [];
    for (const p of places) {
      const r = await forecastFor(p, target);
      cards.push(fcCard(p, target, r));
      if (save && r.fc && r.fc.ok) logAdd(p, target, r.fc);
      out.innerHTML = cards.join("");
    }
    renderLog();
  }
  function logAdd(p, target, f) {
    const log = store.get("log") || [];
    const id = pkey(p) + "|" + target + "|" + S.today;
    if (log.some((e) => e.id === id)) return;
    log.unshift({ id, place: { name: p.name, lat: p.lat, lon: p.lon }, target, issued: S.today, fc: { tmax: +f.tmax.toFixed(1), tmin: +f.tmin.toFixed(1), pWet: +f.pWet.toFixed(2), pSnow: +f.pSnow.toFixed(2), sky: f.sky, method: f.method } });
    store.set("log", log.slice(0, 200));
  }
  async function verifyLog() {
    const log = store.get("log") || [];
    for (const e of log) {
      if (e.obs || e.target >= S.today) continue;
      try {
        const age = HC.diffDays(S.today, e.target);
        let o = null;
        if (age <= 90) o = HC.dayOf(await placeFc(e.place), e.target);
        else {
          const j = await getJSON(HC.url.archive(e.place, e.target, e.target)), d = j.daily;
          if (d && d.temperature_2m_max[0] != null) o = { tmax: d.temperature_2m_max[0], tmin: d.temperature_2m_min[0], precip: d.precipitation_sum[0] || 0, snow: d.snowfall_sum[0] || 0 };
        }
        if (o) { e.obs = { tmax: o.tmax, tmin: o.tmin, precip: o.precip, snow: o.snow }; e.score = HC.scoreHit(e.fc, e.obs); }
      } catch (err) { /* 次回に再試行 */ }
    }
    store.set("log", log); renderLog();
  }
  function renderLog() {
    const log = store.get("log") || [], done = log.filter((e) => e.score);
    const hits = done.filter((e) => e.score.hit).length;
    $("#logsum").innerHTML = log.length
      ? "記録 " + log.length + " 件 ・ 答え合わせ済み " + done.length + " 件" + (done.length ? " ・ <b>的中 " + hits + " 件（" + pct(hits / done.length) + "）</b>" : "")
      : "まだ記録がありません。予測を実行して「記録する」を押すと、当日を過ぎたあとに自動で答え合わせできます。";
    $("#logtable tbody").innerHTML = log.slice(0, 60).map((e) => {
      const s = e.score;
      return "<tr><td>" + esc(e.place.name) + "</td><td>" + e.target + "</td><td>" + e.issued + "（" + HC.diffDays(e.target, e.issued) + " 日前）</td>"
        + "<td>" + HC.SKY[e.fc.sky].icon + " " + f1(e.fc.tmax, "°") + " / " + f1(e.fc.tmin, "°") + " ・ 降水 " + pct(e.fc.pWet) + "</td>"
        + "<td>" + (e.obs ? f1(e.obs.tmax, "°") + " / " + f1(e.obs.tmin, "°") + " ・ " + f1(e.obs.precip, " mm") + (e.obs.snow > 0 ? " ・ 雪" : "") : '<span class="muted">' + (e.target >= S.today ? "当日待ち" : "未照合") + "</span>") + "</td>"
        + "<td>" + (s ? '<span class="chip" style="border-color:' + (s.hit ? COL.good : COL.crit) + '">' + (s.hit ? "✔ 的中" : "✘ 外れ") + "</span> <span class=\"muted\">誤差 " + (s.dT >= 0 ? "+" : "") + s.dT.toFixed(1) + "°C</span>" : "—") + "</td></tr>";
    }).join("");
  }
  function renderEternal() {
    $$(".placename").forEach((e) => { e.textContent = S.place.name; });
    if (!$("#tdate").value) $("#tdate").value = HC.nextChristmas(S.today);
    $("#xmasbtn").textContent = "🎄 イギリスのクリスマス（" + HC.nextChristmas(S.today) + "）を予測";
    renderLog();
  }

  /* ───────── 状態表示・タブ ───────── */
  function status() {
    const st = S.stamps, parts = [], hm = (t) => new Date(t).toLocaleString("ja-JP", { month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" });
    if (st.weather) parts.push("気象 " + hm(st.weather.t) + (st.weather.stale ? "（保存データ）" : ""));
    if (st["sw:kp"]) parts.push("宇宙天気 " + hm(st["sw:kp"].t) + (st["sw:kp"].stale ? "（保存データ）" : ""));
    const errs = [];
    if (S.errors.weather) errs.push("気象データ");
    if (S.errors.grid) errs.push("気流格子");
    if (S.errors.solar && S.errors.solar.length) errs.push("宇宙天気の一部（" + S.errors.solar.length + " 系列）");
    $("#status").innerHTML = (parts.join(" ・ ") || "データ未取得") + (errs.length ? ' <span class="err">⚠ 取得できなかったデータ：' + errs.join("、") + "（通信状況を確認して「更新」を押してください）</span>" : "");
  }
  function render() {
    status();
    if (S.tab === "earth") renderEarth();
    else if (S.tab === "regions") renderRegions();
    else if (S.tab === "sun") renderSun();
    else if (S.tab === "link") renderLink();
    else if (S.tab === "eternal") renderEternal();
  }
  function setTab(t) {
    S.tab = t;
    $$(".tab").forEach((b) => b.classList.toggle("on", b.dataset.tab === t));
    $$(".page").forEach((p) => p.classList.toggle("on", p.id === "p_" + t));
    hideTip(); render();
  }
  function setDay(d) {
    S.day = d; $$(".dayslider").forEach((e) => { e.value = d; }); clearFx(); map.parts = []; render();
  }
  function selectCity(id) {
    S.sel = id; const c = HC.cityById(id); if (c) { S.place = c; $$(".placesel").forEach((e) => { e.value = id; }); }
  }
  async function refresh(force) {
    S.force = !!force; S.today = localToday();
    $("#refresh").disabled = true; $("#status").textContent = "データを取得しています…";
    const jobs = [
      loadCities().then(() => { S.errors.weather = S.stamps.weather.stale; }, () => { S.errors.weather = true; }).then(render),
      loadGrid().then(() => { S.errors.grid = S.stamps.grid.stale; }, () => { S.errors.grid = true; }).then(render),
      loadSolar().then(render, render)
    ];
    await Promise.all(jobs);
    S.force = false; $("#refresh").disabled = false; render();
    verifyLog();
  }

  /* ───────── 初期化 ───────── */
  function init() {
    const opts = HC.CITIES.map((c) => '<option value="' + c.id + '">' + esc(c.name) + "（" + esc(c.country) + "）</option>").join("");
    $$(".placesel").forEach((e) => { e.innerHTML = opts; e.value = S.sel; e.addEventListener("change", () => { selectCity(e.value); render(); }); });
    const areas = Array.from(new Set(HC.CITIES.map((c) => c.area)));
    $("#areasel").innerHTML = '<option value="">すべての地域</option>' + areas.map((a) => "<option>" + a + "</option>").join("");
    $$(".tab").forEach((b) => b.addEventListener("click", () => setTab(b.dataset.tab)));
    $$(".dayslider").forEach((e) => e.addEventListener("input", () => setDay(+e.value)));
    $$(".layer").forEach((e) => { e.checked = S.layers[e.dataset.layer]; e.addEventListener("change", () => { S.layers[e.dataset.layer] = e.checked; clearFx(); render(); }); });
    ["#areasel", "#citysearch", "#advonly"].forEach((s) => $(s).addEventListener("input", renderRegions));
    $("#regtable").addEventListener("click", (ev) => { const tr = ev.target.closest("tr[data-id]"); if (tr) { selectCity(tr.dataset.id); setTab("earth"); $("#citydetail").scrollIntoView({ behavior: "smooth", block: "start" }); } });
    map.fx.addEventListener("mousemove", mapHover);
    map.fx.addEventListener("mouseleave", hideTip);
    map.fx.addEventListener("click", (ev) => { const c = mapHover(ev); if (c) { selectCity(c.id); render(); } });
    $("#disk").addEventListener("mousemove", diskHover); $("#disk").addEventListener("mouseleave", hideTip);
    $("#refresh").addEventListener("click", () => refresh(true));
    $("#verifybtn").addEventListener("click", runVerify);
    $("#kmode").addEventListener("change", () => { const s = store.get("kappa") || { manual: 0 }; s.mode = $("#kmode").value; store.set("kappa", s); renderKappa(); });
    $("#kman").addEventListener("input", () => { const s = store.get("kappa") || { mode: "manual" }; s.manual = +$("#kman").value; store.set("kappa", s); renderKappa(); });
    const tgt = () => $("#tdate").value;
    $("#gobtn").addEventListener("click", () => { if (tgt()) runEternal([S.place], tgt(), false); });
    $("#savebtn").addEventListener("click", () => { if (tgt()) runEternal([S.place], tgt(), true); });
    $("#xmasbtn").addEventListener("click", () => { const t = HC.nextChristmas(S.today); $("#tdate").value = t; runEternal(HC.UK_IDS.map(HC.cityById), t, true); });
    $$("[data-plus]").forEach((b) => b.addEventListener("click", () => {
      const v = b.dataset.plus, y = +S.today.slice(0, 4);
      $("#tdate").value = v.endsWith("y") ? (y + parseInt(v, 10)) + S.today.slice(4) : HC.addDays(S.today, parseInt(v, 10));
      runEternal([S.place], tgt(), false);
    }));
    $("#geobtn").addEventListener("click", async () => {
      const q = $("#geoq").value.trim(), box = $("#geores"); if (!q) return;
      box.textContent = "検索中…";
      try {
        const j = await getJSON(HC.url.geocode(q)), rs = j.results || [];
        box.innerHTML = rs.length ? rs.map((r, i) => '<button class="btn sm" data-i="' + i + '">' + esc(r.name) + "（" + esc([r.admin1, r.country].filter(Boolean).join("・")) + "）</button>").join(" ") : "見つかりませんでした。";
        $$("button", box).forEach((b) => b.addEventListener("click", () => {
          const r = rs[+b.dataset.i];
          S.place = { id: null, name: r.name, country: r.country || "", lat: r.latitude, lon: r.longitude };
          box.innerHTML = "地点を <b>" + esc(r.name) + "</b> に設定しました。"; render();
        }));
      } catch (e) { box.textContent = "検索に失敗しました（" + e.message + "）"; }
    });
    $("#verlog").addEventListener("click", verifyLog);
    $("#clearlog").addEventListener("click", () => { if (confirm("予測の記録をすべて消去しますか？")) { store.set("log", []); renderLog(); } });
    let rt = 0;
    window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => { map.parts = []; render(); }, 150); });
    setTab("earth"); animate(); refresh(false);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
