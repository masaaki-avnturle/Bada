/*
 * engine.js — Helios Climate (ヘリオス永遠気候予測) の計算エンジン
 *
 * DOM に依存しない純粋関数だけを置く (Node からもテスト可能)。
 *   ・ガンマ関数 / ガンマ核 (平均 14 日の遅延応答)
 *   ・Jones 多項式 (トーラス結び目 T(2,q)) による「熱感知」重み
 *   ・太陽面の幾何 (黒点の投影・差動回転による移動予測)
 *   ・地磁気 (IGRF-14 双極子項) ベクトル / オーロラ帯
 *   ・太陽直下点 / 日平均日射 (全射被覆の計算)
 *   ・NOAA SWPC / Open-Meteo 応答のパーサ
 *   ・気候値 (平年値)・トレンド・永遠予測の合成・的中判定
 *   ・統計 (相関・回帰・ラグ相関)
 */
(function (root) {
  "use strict";
  const HC = {};
  const D2R = Math.PI / 180, R2D = 180 / Math.PI;
  const DAY = 86400000;
  HC.D2R = D2R; HC.R2D = R2D; HC.DAY = DAY;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  HC.clamp = clamp;

  /* ───────── 日付 ───────── */
  HC.ymd = function (d) {            // Date(UTC) → "YYYY-MM-DD"
    return new Date(d).toISOString().slice(0, 10);
  };
  HC.parseYmd = function (s) {       // "YYYY-MM-DD" → UTC ミリ秒
    const m = /^(-?\d{1,6})-(\d{2})-(\d{2})/.exec(s);
    if (!m) return NaN;
    const d = new Date(Date.UTC(2000, +m[2] - 1, +m[3]));
    d.setUTCFullYear(+m[1]);
    return d.getTime();
  };
  HC.addDays = (s, n) => HC.ymd(HC.parseYmd(s) + n * DAY);
  HC.diffDays = (a, b) => Math.round((HC.parseYmd(a) - HC.parseYmd(b)) / DAY);
  HC.dayOfYear = function (s) {
    const t = HC.parseYmd(s), d = new Date(t);
    return Math.round((t - Date.UTC(d.getUTCFullYear(), 0, 1)) / DAY) + 1;
  };

  /* ───────── ガンマ関数 (Lanczos, g=7) ───────── */
  const LG = [0.99999999999980993, 676.5203681218851, -1259.1392167224028,
    771.32342877765313, -176.61502916214059, 12.507343278686905,
    -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
  HC.lgamma = function (x) {
    if (x < 0.5) return Math.log(Math.PI / Math.abs(Math.sin(Math.PI * x))) - HC.lgamma(1 - x);
    x -= 1;
    let a = LG[0];
    const t = x + 7.5;
    for (let i = 1; i < 9; i++) a += LG[i] / (x + i);
    return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(a);
  };
  HC.gamma = (x) => Math.exp(HC.lgamma(x));

  /* ガンマ核 g(τ) = τ^(k-1) e^(-τ/θ) / (Γ(k) θ^k)。平均 kθ、最頻値 (k-1)θ。
     既定は k=8, θ=2 → 最頻値 14 日 (= 2 週間の遅延応答)。離散化して総和 1 に正規化。 */
  HC.gammaPdf = function (tau, k, theta) {
    if (tau <= 0) return 0;
    return Math.exp((k - 1) * Math.log(tau) - tau / theta - HC.lgamma(k) - k * Math.log(theta));
  };
  HC.gammaKernel = function (k, theta, n) {
    k = k || 8; theta = theta || 2; n = n || 60;
    const w = [];
    let s = 0;
    for (let i = 0; i <= n; i++) { const v = HC.gammaPdf(i, k, theta); w.push(v); s += v; }
    return w.map((v) => v / s);
  };
  HC.kernelMode = function (w) {
    let bi = 0;
    for (let i = 1; i < w.length; i++) if (w[i] > w[bi]) bi = i;
    return bi;
  };

  /* ───────── Jones 多項式 (トーラス結び目 T(2,q), q 奇数) ─────────
     V(t) = t^((q-1)/2) · (1 − t^3 − t^(q+1) + t^(q+2)) / (1 − t^2)
     q=1: 自明結び目 V=1 / q=3: 三葉結び目 V = t + t^3 − t^4            */
  HC.jonesTorus2 = function (q, t) {
    if (q <= 1) return 1;
    if (Math.abs(1 - t * t) < 1e-9) {
      // t→1 の極限は 1 (結び目の Jones 多項式は V(1)=1)
      return 1;
    }
    return Math.pow(t, (q - 1) / 2) * (1 - Math.pow(t, 3) - Math.pow(t, q + 1) + Math.pow(t, q + 2)) / (1 - t * t);
  };

  /* ───────── フレア等級 ───────── */
  const CLS = { A: 1e-8, B: 1e-7, C: 1e-6, M: 1e-5, X: 1e-4 };
  HC.classToFlux = function (c) {
    if (!c) return 0;
    const m = /^([ABCMX])\s*([\d.]+)?/i.exec(String(c).trim());
    if (!m) return 0;
    return CLS[m[1].toUpperCase()] * (m[2] ? parseFloat(m[2]) : 1);
  };
  HC.fluxToClass = function (f) {
    if (!(f > 0)) return "—";
    const L = ["A", "B", "C", "M", "X"];
    let i = clamp(Math.floor(Math.log10(f) + 8), 0, 4);
    return L[i] + (f / CLS[L[i]]).toFixed(1);
  };

  /* ───────── SWPC 応答のパーサ ─────────
     products/*.json は [[header...],[row...]...] 形式と [{...}] 形式の両方があり得るので吸収。 */
  HC.tableToObjects = function (j) {
    if (!Array.isArray(j) || !j.length) return [];
    if (Array.isArray(j[0])) {
      const h = j[0].map(String);
      return j.slice(1).map((r) => { const o = {}; h.forEach((k, i) => { o[k] = r[i]; }); return o; });
    }
    return j;
  };
  const num = (v) => { const x = parseFloat(v); return isFinite(x) ? x : null; };
  HC.num = num;
  const tms = (s) => {
    if (s == null) return NaN;
    s = String(s).trim().replace(" ", "T");
    if (!/[zZ]|[+-]\d\d:?\d\d$/.test(s)) s += "Z";
    return Date.parse(s);
  };
  HC.tms = tms;

  HC.parseKp = function (j) {
    return HC.tableToObjects(j).map((o) => ({
      t: tms(o.time_tag), kp: num(o.Kp != null ? o.Kp : (o.kp_index != null ? o.kp_index : o.kp))
    })).filter((o) => isFinite(o.t) && o.kp != null);
  };
  HC.parsePlasma = function (j) {
    // products/solar-wind (density, speed) と json/rtsw (proton_density, proton_speed) の両形式
    return HC.tableToObjects(j).filter((o) => o && o.active !== false)
      .map((o) => ({ t: tms(o.time_tag), density: num(o.density != null ? o.density : o.proton_density), speed: num(o.speed != null ? o.speed : o.proton_speed) }))
      .filter((o) => isFinite(o.t) && o.speed != null && o.speed > 0).sort((a, b) => a.t - b.t);
  };
  HC.parseMag = function (j) {
    return HC.tableToObjects(j).filter((o) => o && o.active !== false)
      .map((o) => ({ t: tms(o.time_tag), bz: num(o.bz_gsm), bt: num(o.bt) }))
      .filter((o) => isFinite(o.t) && o.bz != null).sort((a, b) => a.t - b.t);
  };
  HC.parseXray = function (j) {         // GOES 長波長 (0.1–0.8 nm) のみ
    return (Array.isArray(j) ? j : []).filter((o) => o && o.energy === "0.1-0.8nm")
      .map((o) => ({ t: tms(o.time_tag), flux: num(o.flux) }))
      .filter((o) => isFinite(o.t) && o.flux > 0);
  };
  HC.parseFlares = function (j) {
    return (Array.isArray(j) ? j : []).map((o) => ({
      t: tms(o.max_time || o.time_tag || o.begin_time),
      begin: tms(o.begin_time), end: tms(o.end_time),
      cls: o.max_class || o.current_class || "",
      flux: num(o.max_xrlong) || HC.classToFlux(o.max_class)
    })).filter((o) => isFinite(o.t) && o.cls);
  };
  HC.parseSolarCycle = function (j) {
    return (Array.isArray(j) ? j : []).map((o) => ({
      ym: o["time-tag"], ssn: num(o.ssn), f107: num(o["f10.7"]), smoothed: num(o.smoothed_ssn)
    })).filter((o) => o.ym && o.ssn != null && o.ssn >= 0);
  };
  /* "N12W45" → {lat:12, lon:45} (lon は中央子午線から西が正) */
  HC.parseLocation = function (s) {
    const m = /^([NS])(\d{1,2})([EW])(\d{1,3})/i.exec(String(s || "").trim());
    if (!m) return null;
    return { lat: (m[1].toUpperCase() === "N" ? 1 : -1) * +m[2], lon: (m[3].toUpperCase() === "W" ? 1 : -1) * +m[4] };
  };
  HC.parseRegions = function (j) {
    const out = [];
    for (const o of (Array.isArray(j) ? j : [])) {
      if (!o || o.region == null || !o.observed_date) continue;
      let lat = num(o.latitude), lon = num(o.longitude);
      const loc = HC.parseLocation(o.location);
      if (loc) { lat = loc.lat; lon = loc.lon; }
      if (lat == null || lon == null) continue;
      out.push({
        date: String(o.observed_date).slice(0, 10), region: +o.region, lat, lon,
        area: num(o.area) || 0, spots: num(o.number_spots) || 0,
        spotClass: o.spot_class || "", magClass: o.mag_class || "",
        c: num(o.c_xray_events) || 0, m: num(o.m_xray_events) || 0, x: num(o.x_xray_events) || 0,
        pc: num(o.c_flare_probability), pm: num(o.m_flare_probability), px: num(o.x_flare_probability)
      });
    }
    return out;
  };
  /* 領域番号ごとに日付順の軌跡へ */
  HC.regionTracks = function (regs) {
    const by = {};
    for (const r of regs) (by[r.region] = by[r.region] || []).push(r);
    for (const k in by) by[k].sort((a, b) => (a.date < b.date ? -1 : 1));
    return by;
  };
  HC.latestRegions = function (regs) {
    let last = "";
    for (const r of regs) if (r.date > last) last = r.date;
    return { date: last, list: regs.filter((r) => r.date === last) };
  };

  /* ───────── 太陽面の幾何 ───────── */
  /* 太陽面座標 (B0 無視): x 西が正, y 北が正, 単位円。裏側は visible=false */
  HC.diskXY = function (lat, lon) {
    const la = lat * D2R, lo = lon * D2R;
    return { x: Math.sin(lo) * Math.cos(la), y: Math.sin(la), visible: Math.cos(lo) * Math.cos(la) > 0 };
  };
  /* 差動回転 (Snodgrass & Ulrich 1990) の会合周期角速度 [°/日] */
  HC.rotationRate = function (lat) {
    const s = Math.sin(lat * D2R), s2 = s * s;
    return 14.713 - 2.396 * s2 - 1.787 * s2 * s2 - 0.9856;
  };
  HC.wrap180 = (x) => ((x + 180) % 360 + 360) % 360 - 180;
  HC.predictLon = (lat, lon, days) => HC.wrap180(lon + HC.rotationRate(lat) * days);
  /* 軌跡から実測の経度移動速度 [°/日] (最小二乗) */
  HC.measuredRate = function (track) {
    if (!track || track.length < 2) return null;
    const x = track.map((r) => HC.parseYmd(r.date) / DAY);
    let y = [track[0].lon];
    for (let i = 1; i < track.length; i++) y.push(y[i - 1] + HC.wrap180(track[i].lon - track[i - 1].lon));
    const f = HC.linreg(x, y);
    return f ? f.slope : null;
  };
  /* 地球向きの可視度 μ = cos(中心からの角距離)。裏側は 0 */
  HC.visibility = function (lat, lon) {
    return Math.max(0, Math.cos(lon * D2R) * Math.cos(lat * D2R));
  };

  /* ───────── 理論レイヤー: Jones 熱感知と太陽熱指数 Θ ─────────
     活動領域 r について
        E_r = C + 10·M + 100·X       (フレア指数: 等級ごとに 10 倍のエネルギー)
        t_r = exp(−1/(1+E_r))         (ボルツマン因子 e^(−ΔE/kT) に相当, 0<t<1)
        q_r = 2·min(黒点数,12) + 1     (黒点群を T(2,q_r) トーラス結び目と見なす)
        w_r = |V_{T(2,q_r)}(t_r)|     (Jones 多項式の熱感知重み)
        Θ   = Σ_r (面積_r/100) · w_r · μ_r      (μ: 地球向き可視度)              */
  HC.regionThermal = function (r, lonOverride) {
    const E = r.c + 10 * r.m + 100 * r.x;
    const t = Math.exp(-1 / (1 + E));
    const q = 2 * Math.min(Math.max(0, Math.round(r.spots)), 12) + 1;
    const w = Math.abs(HC.jonesTorus2(q, t));
    const mu = HC.visibility(r.lat, lonOverride == null ? r.lon : lonOverride);
    return { E, t, q, w, mu, theta: (r.area / 100) * w * mu };
  };
  /* 観測日ごとの Θ */
  HC.dailyTheta = function (regs) {
    const by = {};
    for (const r of regs) by[r.date] = (by[r.date] || 0) + HC.regionThermal(r).theta;
    return Object.keys(by).sort().map((d) => ({ date: d, theta: by[d] }));
  };
  /* 現在の領域を差動回転で先送りした Θ の将来値 (裏側に回ると μ=0 → 寄与 0) */
  HC.projectTheta = function (latest, days) {
    const out = [];
    for (let k = 1; k <= days; k++) {
      let s = 0;
      for (const r of latest.list) {
        const lon0 = r.lon + HC.rotationRate(r.lat) * k;          // 巻き戻さず連続角で評価
        const lon = HC.wrap180(lon0);
        s += HC.regionThermal(r, lon).theta;
      }
      out.push({ date: HC.addDays(latest.date, k), theta: s, projected: true });
    }
    return out;
  };
  /* 応答 R(d) = Σ_τ Θ(d−τ)·g(τ)。欠測日は系列平均で補う。
     series: [{date, theta}] (日付昇順・連続でなくてよい) → [{date, r, cover}] */
  HC.response = function (series, kernel, dates) {
    const m = {};
    let mean = 0;
    for (const s of series) { m[s.date] = s.theta; mean += s.theta; }
    mean = series.length ? mean / series.length : 0;
    return dates.map((d) => {
      let r = 0, cover = 0;
      for (let tau = 0; tau < kernel.length; tau++) {
        const v = m[HC.addDays(d, -tau)];
        if (v != null) { r += v * kernel[tau]; cover += kernel[tau]; }
        else r += mean * kernel[tau];
      }
      return { date: d, r, cover };
    });
  };

  /* ───────── 太陽直下点・日射 ───────── */
  HC.subsolar = function (ms) {
    const d = new Date(ms);
    const n = (ms - Date.UTC(d.getUTCFullYear(), 0, 1)) / DAY;           // 年初からの日数
    const g = 2 * Math.PI * n / 365.2422;
    const decl = (0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g)
      - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g)
      - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g)) * R2D;
    const eot = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g)
      - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));        // 均時差 [分]
    const utcMin = d.getUTCHours() * 60 + d.getUTCMinutes() + d.getUTCSeconds() / 60;
    const lon = HC.wrap180(-(utcMin + eot - 720) / 4);
    return { lat: decl, lon };
  };
  /* 太陽天頂角の余弦 */
  HC.cosZenith = function (lat, lon, sub) {
    return Math.sin(lat * D2R) * Math.sin(sub.lat * D2R)
      + Math.cos(lat * D2R) * Math.cos(sub.lat * D2R) * Math.cos((lon - sub.lon) * D2R);
  };
  /* 日平均日射の無次元量 Q(φ,δ) = (h0 sinφ sinδ + cosφ cosδ sin h0)/π  (0..~0.4) */
  HC.dailyInsolation = function (lat, decl) {
    const p = lat * D2R, dl = decl * D2R;
    const c = -Math.tan(p) * Math.tan(dl);
    const h0 = c >= 1 ? 0 : (c <= -1 ? Math.PI : Math.acos(c));
    return Math.max(0, (h0 * Math.sin(p) * Math.sin(dl) + Math.cos(p) * Math.cos(dl) * Math.sin(h0)) / Math.PI);
  };

  /* ───────── 地磁気 (IGRF-14, 2025.0 の双極子項 n=1) [nT] ───────── */
  const G10 = -29350.0, G11 = -1410.3, H11 = 4545.5;
  HC.IGRF1 = { g10: G10, g11: G11, h11: H11 };
  HC.geomag = function (lat, lon) {
    const th = (90 - lat) * D2R, ph = lon * D2R;
    const c = G11 * Math.cos(ph) + H11 * Math.sin(ph);
    const X = -G10 * Math.sin(th) + c * Math.cos(th);         // 北向き
    const Y = G11 * Math.sin(ph) - H11 * Math.cos(ph);        // 東向き
    const Z = -2 * (G10 * Math.cos(th) + c * Math.sin(th));   // 下向き
    const H = Math.hypot(X, Y);
    return { X, Y, Z, H, F: Math.hypot(H, Z), D: Math.atan2(Y, X) * R2D, I: Math.atan2(Z, H) * R2D };
  };
  HC.dipolePole = (function () {            // 地磁気北極 (地心双極子)
    const colat = Math.atan2(Math.hypot(G11, H11), -G10) * R2D;
    const lon = HC.wrap180(Math.atan2(H11, G11) * R2D + 180);
    return { lat: 90 - colat, lon };
  })();
  HC.geomagLat = function (lat, lon) {
    const p = HC.dipolePole;
    const s = Math.sin(lat * D2R) * Math.sin(p.lat * D2R)
      + Math.cos(lat * D2R) * Math.cos(p.lat * D2R) * Math.cos((lon - p.lon) * D2R);
    return Math.asin(clamp(s, -1, 1)) * R2D;
  };
  /* オーロラ帯の赤道側境界 (地磁気緯度) の目安: 66° − 2°·Kp */
  HC.auroraBoundary = (kp) => 66 - 2 * clamp(kp || 0, 0, 9);
  HC.kpLevel = function (kp) {
    if (kp >= 8) return { g: "G4–G5", ja: "猛烈な磁気嵐", sev: 3 };
    if (kp >= 7) return { g: "G3", ja: "強い磁気嵐", sev: 3 };
    if (kp >= 6) return { g: "G2", ja: "中程度の磁気嵐", sev: 2 };
    if (kp >= 5) return { g: "G1", ja: "弱い磁気嵐", sev: 1 };
    if (kp >= 4) return { g: "—", ja: "やや活発", sev: 0 };
    return { g: "—", ja: "静穏", sev: 0 };
  };

  /* ───────── 全射被覆: 太陽熱が届く地球格子セルの割合 ─────────
     セルは (a) 日平均日射 Q>0 (日射経路) または (b) オーロラ帯より極側 (磁気圏経路) で
     「像に含まれる」と数える。両経路で全セルが覆われれば被覆率 100% (= 全射)。 */
  HC.coverage = function (cells, decl, kp) {
    let n = 0, sun = 0, mag = 0;
    const b = HC.auroraBoundary(kp);
    for (const c of cells) {
      const q = HC.dailyInsolation(c.lat, decl) > 1e-6;
      const a = Math.abs(HC.geomagLat(c.lat, c.lon)) >= b;
      if (q) sun++;
      if (a) mag++;
      if (q || a) n++;
    }
    return { total: cells.length, covered: n, sun, mag, ratio: cells.length ? n / cells.length : 0 };
  };
  /* セルの受熱指数 (0..1 目安): 日射経路 Q/0.4 と磁気圏経路 (Kp/9) の大きい方 */
  HC.cellHeat = function (lat, lon, decl, kp) {
    const q = HC.dailyInsolation(lat, decl) / 0.4;
    const a = Math.abs(HC.geomagLat(lat, lon)) >= HC.auroraBoundary(kp) ? clamp((kp || 0) / 9, 0.05, 1) : 0;
    return clamp(Math.max(q, a), 0, 1);
  };

  /* ───────── 統計 ───────── */
  HC.mean = (a) => (a.length ? a.reduce((s, v) => s + v, 0) / a.length : NaN);
  HC.sd = function (a) {
    if (a.length < 2) return NaN;
    const m = HC.mean(a);
    return Math.sqrt(a.reduce((s, v) => s + (v - m) * (v - m), 0) / (a.length - 1));
  };
  HC.linreg = function (x, y) {
    const n = Math.min(x.length, y.length);
    if (n < 2) return null;
    let sx = 0, sy = 0;
    for (let i = 0; i < n; i++) { sx += x[i]; sy += y[i]; }
    const mx = sx / n, my = sy / n;
    let sxx = 0, sxy = 0, syy = 0;
    for (let i = 0; i < n; i++) {
      const dx = x[i] - mx, dy = y[i] - my;
      sxx += dx * dx; sxy += dx * dy; syy += dy * dy;
    }
    if (sxx === 0) return null;
    const slope = sxy / sxx, r = syy === 0 ? 0 : sxy / Math.sqrt(sxx * syy);
    const t = n > 2 && Math.abs(r) < 1 ? r * Math.sqrt((n - 2) / (1 - r * r)) : (Math.abs(r) >= 1 ? Infinity : 0);
    return { slope, intercept: my - slope * mx, r, n, t };
  };
  /* y(d) と x(d−lag) の相関。xs, ys は {date(またはキー): 値} の辞書、keys は昇順キー配列、
     shift(key, -lag) でキーをずらす */
  HC.lagCorr = function (xm, ym, keys, lags, shift) {
    return lags.map((lag) => {
      const X = [], Y = [];
      for (const k of keys) {
        const y = ym[k], x = xm[shift(k, -lag)];
        if (y != null && x != null && isFinite(x) && isFinite(y)) { X.push(x); Y.push(y); }
      }
      const f = HC.linreg(X, Y);
      return { lag, n: X.length, r: f ? f.r : null, t: f ? f.t : null, slope: f ? f.slope : null, sdx: HC.sd(X) };
    });
  };
  /* 移動平均からの偏差 (日別気温の短期アノマリ) */
  HC.runningAnomaly = function (vals, half) {
    return vals.map((v, i) => {
      if (v == null) return null;
      let s = 0, n = 0;
      for (let j = Math.max(0, i - half); j <= Math.min(vals.length - 1, i + half); j++) {
        if (vals[j] != null) { s += vals[j]; n++; }
      }
      return n > 2 ? v - s / n : null;
    });
  };
  HC.ymShift = function (ym, n) {            // "YYYY-MM" を n か月ずらす
    const y = +ym.slice(0, 4), m = +ym.slice(5, 7) - 1 + n;
    const yy = y + Math.floor(m / 12), mm = ((m % 12) + 12) % 12;
    return yy + "-" + String(mm + 1).padStart(2, "0");
  };
  /* 日別系列 → 月平均 → 月別平年差 (季節除去) → 線形トレンド除去 */
  HC.monthlyAnomaly = function (dates, vals) {
    const acc = {};
    for (let i = 0; i < dates.length; i++) {
      if (vals[i] == null) continue;
      const k = dates[i].slice(0, 7);
      (acc[k] = acc[k] || [0, 0]); acc[k][0] += vals[i]; acc[k][1]++;
    }
    const keys = Object.keys(acc).filter((k) => acc[k][1] >= 20).sort();
    const mon = {};
    for (const k of keys) { const m = k.slice(5); (mon[m] = mon[m] || []).push(acc[k][0] / acc[k][1]); }
    const mm = {};
    for (const m in mon) mm[m] = HC.mean(mon[m]);
    const an = keys.map((k) => acc[k][0] / acc[k][1] - mm[k.slice(5)]);
    const xs = keys.map((_, i) => i);
    const f = HC.linreg(xs, an);
    const out = {};
    keys.forEach((k, i) => { out[k] = an[i] - (f ? f.intercept + f.slope * i : 0); });
    return { keys, map: out };
  };
  /* 結合係数 κ [°C / (SSN の 1σ)]: |t|≥2 のときのみ採用、±1°C に制限 */
  HC.fitCoupling = function (corr) {
    let best = null;
    for (const c of corr) if (c.r != null && c.n >= 24 && (!best || Math.abs(c.t) > Math.abs(best.t))) best = c;
    if (!best) return { kappa: 0, significant: false, best: null };
    const significant = Math.abs(best.t) >= 2;
    const kappa = significant ? clamp(best.slope * best.sdx, -1, 1) : 0;
    return { kappa, significant, best };
  };

  /* ───────── 気候値 (平年値) ─────────
     arch: {time[], tmax[], tmin[], precip[], snow[]} (日別・複数年)
     → 通日 1..366 ごとに ±win 日窓の統計と、年平均気温のトレンド [°C/年] */
  HC.buildClimatology = function (arch, win) {
    win = win == null ? 5 : win;
    const B = [];
    for (let i = 0; i <= 366; i++) B.push({ tmax: [], tmin: [], pr: [], sn: [], yr: [] });
    const yearAcc = {};
    for (let i = 0; i < arch.time.length; i++) {
      const d = arch.time[i], doy = HC.dayOfYear(d), y = +d.slice(0, 4);
      const tx = arch.tmax[i], tn = arch.tmin[i];
      if (tx == null || tn == null) continue;
      (yearAcc[y] = yearAcc[y] || [0, 0]); yearAcc[y][0] += (tx + tn) / 2; yearAcc[y][1]++;
      for (let k = -win; k <= win; k++) {
        let j = doy + k;
        if (j < 1) j += 365; if (j > 365) j -= 365;
        const b = B[j];
        b.tmax.push(tx); b.tmin.push(tn);
        b.pr.push(arch.precip[i] == null ? 0 : arch.precip[i]);
        b.sn.push(arch.snow[i] == null ? 0 : arch.snow[i]);
        b.yr.push(y);
      }
    }
    B[366] = B[365];
    const ys = Object.keys(yearAcc).map(Number).filter((y) => yearAcc[y][1] >= 330).sort((a, b) => a - b);
    const f = HC.linreg(ys, ys.map((y) => yearAcc[y][0] / yearAcc[y][1]));
    const doy = [null];
    for (let i = 1; i <= 366; i++) {
      const b = B[i], n = b.tmax.length;
      if (!n) { doy.push(null); continue; }
      const r1 = (x) => Math.round(x * 100) / 100;
      doy.push({
        n, tmax: r1(HC.mean(b.tmax)), tmin: r1(HC.mean(b.tmin)),
        sdmax: r1(HC.sd(b.tmax)), sdmin: r1(HC.sd(b.tmin)),
        pr: r1(HC.mean(b.pr)),
        pWet: r1(b.pr.filter((v) => v >= 1).length / n),
        pSnow: r1(b.sn.filter((v) => v > 0).length / n),
        sn: r1(HC.mean(b.sn))
      });
    }
    return {
      doy, y0: ys[0], y1: ys[ys.length - 1],
      midYear: ys.length ? (ys[0] + ys[ys.length - 1]) / 2 : null,
      trend: f ? f.slope : 0, trendT: f ? f.t : 0
    };
  };

  /* ───────── 永遠予測の合成 ─────────
     target: "YYYY-MM-DD" / today: "YYYY-MM-DD"
     nwp: その日の数値予報 {tmax,tmin,precip,snow,pop,code,gust,wind} または null
     clim: buildClimatology の結果 または null
     solar: {kappa, z} — z は目標日の太陽応答 R の標準化偏差 (予測地平外は null)      */
  HC.TREND_CAP = 3;                 // トレンド外挿の上限 [°C]
  HC.eternal = function (target, today, nwp, clim, solar) {
    const lead = HC.diffDays(target, today);
    const year = +target.slice(0, target.indexOf("-", 1));
    let c = null, trendAdj = 0;
    if (clim) {
      c = clim.doy[HC.dayOfYear(target)] || null;
      if (c && clim.midYear != null) trendAdj = clamp(clim.trend * (year - clim.midYear), -HC.TREND_CAP, HC.TREND_CAP);
    }
    // 数値予報の重み: 9 日先まで 1、15 日先で 0.5、それ以降は 0
    let w = 0;
    if (nwp && lead >= 0 && lead <= 15) w = lead <= 9 ? 1 : 1 - 0.5 * (lead - 9) / 6;
    if (!c) w = nwp ? 1 : 0;
    if (!nwp && !c) return { ok: false, lead, method: "none" };
    const mix = (a, b) => (w >= 1 || b == null ? a : (w <= 0 || a == null ? b : w * a + (1 - w) * b));
    const cT = c ? { tmax: c.tmax + trendAdj, tmin: c.tmin + trendAdj } : {};
    let tmax = mix(nwp ? nwp.tmax : null, cT.tmax), tmin = mix(nwp ? nwp.tmin : null, cT.tmin);
    const nPop = nwp ? (nwp.pop != null ? nwp.pop / 100 : (nwp.precip >= 1 ? 0.8 : 0.15)) : null;
    const nSnow = nwp ? (nwp.snow > 0 ? Math.max(0.6, nPop || 0) : 0.03) : null;
    const pWet = mix(nPop, c ? c.pWet : null);
    const pSnow = mix(nSnow, c ? c.pSnow : null);
    const precip = mix(nwp ? nwp.precip : null, c ? c.pr : null);
    let solarAdj = 0;
    if (solar && solar.z != null && isFinite(solar.z) && solar.kappa) solarAdj = clamp(solar.kappa * solar.z, -1.5, 1.5);
    tmax += solarAdj; tmin += solarAdj;
    const sdmax = c ? c.sdmax : null;
    const spread = w >= 1 ? 1 + 0.25 * Math.max(0, lead) : (sdmax != null ? sdmax : 4);
    let sky;
    if (pSnow >= 0.5) sky = "snow"; else if (pWet >= 0.5) sky = "rain"; else if (pWet >= 0.3) sky = "cloud"; else sky = "fair";
    const method = w >= 1 ? "nwp" : (w > 0 ? "blend" : "clim");
    return {
      ok: true, lead, method, w, tmax, tmin, precip, pWet, pSnow, sky, spread,
      trendAdj, solarAdj, climN: c ? c.n : 0, code: w >= 1 && nwp ? nwp.code : null
    };
  };
  HC.SKY = {
    snow: { icon: "❄", ja: "雪" }, rain: { icon: "☔", ja: "雨" },
    cloud: { icon: "☁", ja: "曇り時々雨" }, fair: { icon: "☀", ja: "晴れ〜曇り (降水なし)" }
  };
  /* 的中判定: 最高気温 ±2°C 以内 かつ 降水有無 (1mm 以上) が一致 */
  HC.scoreHit = function (fc, obs) {
    const dT = fc.tmax - obs.tmax;
    const fWet = fc.pWet >= 0.5, oWet = obs.precip >= 1;
    const fSnow = fc.pSnow >= 0.5, oSnow = obs.snow > 0;
    return { dT, tempHit: Math.abs(dT) <= 2, wetHit: fWet === oWet, snowHit: fSnow === oSnow, hit: Math.abs(dT) <= 2 && fWet === oWet };
  };

  /* ───────── 天気コード (WMO 4677 → Open-Meteo) ───────── */
  HC.wmo = function (c) {
    if (c == null) return { icon: "·", ja: "—" };
    if (c === 0) return { icon: "☀", ja: "快晴" };
    if (c <= 2) return { icon: "🌤", ja: "晴れ" };
    if (c === 3) return { icon: "☁", ja: "曇り" };
    if (c <= 48) return { icon: "🌫", ja: "霧" };
    if (c <= 57) return { icon: "🌦", ja: "霧雨" };
    if (c <= 67) return { icon: "🌧", ja: "雨" };
    if (c <= 77) return { icon: "❄", ja: "雪" };
    if (c <= 82) return { icon: "🌧", ja: "にわか雨" };
    if (c <= 86) return { icon: "🌨", ja: "にわか雪" };
    return { icon: "⛈", ja: "雷雨" };
  };

  /* ───────── 注意報の目安 (公式発表ではなく、予報値からの機械判定) ─────────
     d: {gust, wind [m/s], snow [cm], precip [mm], tmax, tmin}
     sev: 1=注意報級 2=警報級 */
  HC.advisories = function (d) {
    const a = [];
    const gust = d.gust || 0, wind = d.wind || 0, snow = d.snow || 0, pr = d.precip || 0;
    if (snow >= 1 && (wind >= 10 || gust >= 15)) a.push({ key: "blizzard", ja: snow >= 10 && gust >= 25 ? "暴風雪" : "風雪", icon: "🌬❄", sev: snow >= 10 && gust >= 25 ? 2 : 1 });
    if (gust >= 25) a.push({ key: "storm", ja: "暴風", icon: "🌪", sev: 2 });
    else if (gust >= 15) a.push({ key: "wind", ja: "強風", icon: "💨", sev: 1 });
    if (snow >= 20) a.push({ key: "hsnow", ja: "大雪 (警報級)", icon: "☃", sev: 2 });
    else if (snow >= 5) a.push({ key: "snow", ja: "大雪", icon: "❄", sev: 1 });
    if (pr >= 100) a.push({ key: "hrain", ja: "大雨 (警報級)", icon: "🌊", sev: 2 });
    else if (pr >= 50) a.push({ key: "rain", ja: "大雨", icon: "☔", sev: 1 });
    if (d.tmax != null && d.tmax >= 35) a.push({ key: "heat", ja: "猛暑", icon: "🥵", sev: d.tmax >= 40 ? 2 : 1 });
    if (d.tmin != null && d.tmin <= -15) a.push({ key: "cold", ja: "低温", icon: "🥶", sev: d.tmin <= -25 ? 2 : 1 });
    return a;
  };

  /* ───────── Open-Meteo 応答の整形 ───────── */
  HC.normDaily = function (j) {
    const d = (j && j.daily) || {};
    const g = (k) => d[k] || [];
    return {
      lat: j && j.latitude, lon: j && j.longitude, tz: j && j.timezone,
      time: g("time"), code: g("weather_code"), tmax: g("temperature_2m_max"), tmin: g("temperature_2m_min"),
      precip: g("precipitation_sum"), snow: g("snowfall_sum"), wind: g("wind_speed_10m_max"),
      gust: g("wind_gusts_10m_max"), wdir: g("wind_direction_10m_dominant"), pop: g("precipitation_probability_max"),
      current: (j && j.current) || null
    };
  };
  HC.dayOf = function (nd, date) {
    const i = nd.time.indexOf(date);
    if (i < 0) return null;
    const v = (a) => (a[i] == null ? null : a[i]);
    if (v(nd.tmax) == null || v(nd.tmin) == null) return null;
    return { date, code: v(nd.code), tmax: v(nd.tmax), tmin: v(nd.tmin), precip: v(nd.precip) || 0, snow: v(nd.snow) || 0, wind: v(nd.wind), gust: v(nd.gust), wdir: v(nd.wdir), pop: v(nd.pop) };
  };
  /* 風向 (気象学的: 吹いてくる方位) と風速 → 東向き u・北向き v */
  HC.windUV = function (speed, dirFrom) {
    const r = dirFrom * D2R;
    return { u: -speed * Math.sin(r), v: -speed * Math.cos(r) };
  };
  /* 全球格子 */
  HC.GRID = { lon0: -170, dlon: 20, nlon: 18, lat0: -75, dlat: 15, nlat: 11 };
  HC.gridCells = function () {
    const G = HC.GRID, c = [];
    for (let j = 0; j < G.nlat; j++) for (let i = 0; i < G.nlon; i++) c.push({ lat: G.lat0 + j * G.dlat, lon: G.lon0 + i * G.dlon, i, j });
    return c;
  };
  /* 格子の u,v を双一次補間 (経度は周期、緯度は端で固定) */
  HC.sampleGrid = function (U, V, lat, lon) {
    const G = HC.GRID;
    let fx = (HC.wrap180(lon) - G.lon0) / G.dlon;
    let fy = clamp((lat - G.lat0) / G.dlat, 0, G.nlat - 1);
    const i0 = Math.floor(fx), j0 = Math.min(G.nlat - 2, Math.floor(fy));
    const tx = fx - i0, ty = fy - j0;
    const ix = (i) => ((i % G.nlon) + G.nlon) % G.nlon;
    const at = (A, i, j) => { const v = A[j * G.nlon + ix(i)]; return v == null ? 0 : v; };
    const bil = (A) => at(A, i0, j0) * (1 - tx) * (1 - ty) + at(A, i0 + 1, j0) * tx * (1 - ty)
      + at(A, i0, j0 + 1) * (1 - tx) * ty + at(A, i0 + 1, j0 + 1) * tx * ty;
    return { u: bil(U), v: bil(V) };
  };

  /* ───────── 地点カタログ ───────── */
  // [id, 都市, 国・地域, 緯度, 経度, 地域区分]
  const C = [
    ["tokyo", "東京", "日本", 35.68, 139.76, "アジア"], ["sapporo", "札幌", "日本", 43.06, 141.35, "アジア"],
    ["osaka", "大阪", "日本", 34.69, 135.5, "アジア"], ["naha", "那覇", "日本", 26.21, 127.68, "アジア"],
    ["seoul", "ソウル", "韓国", 37.57, 126.98, "アジア"], ["beijing", "北京", "中国", 39.9, 116.4, "アジア"],
    ["shanghai", "上海", "中国", 31.23, 121.47, "アジア"], ["hongkong", "香港", "中国", 22.32, 114.17, "アジア"],
    ["taipei", "台北", "台湾", 25.03, 121.57, "アジア"], ["ulaanbaatar", "ウランバートル", "モンゴル", 47.89, 106.91, "アジア"],
    ["manila", "マニラ", "フィリピン", 14.6, 120.98, "アジア"], ["hanoi", "ハノイ", "ベトナム", 21.03, 105.85, "アジア"],
    ["bangkok", "バンコク", "タイ", 13.76, 100.5, "アジア"], ["singapore", "シンガポール", "シンガポール", 1.35, 103.82, "アジア"],
    ["jakarta", "ジャカルタ", "インドネシア", -6.21, 106.85, "アジア"], ["delhi", "ニューデリー", "インド", 28.61, 77.21, "アジア"],
    ["mumbai", "ムンバイ", "インド", 19.08, 72.88, "アジア"], ["dhaka", "ダッカ", "バングラデシュ", 23.81, 90.41, "アジア"],
    ["karachi", "カラチ", "パキスタン", 24.86, 67.0, "アジア"], ["almaty", "アルマトイ", "カザフスタン", 43.24, 76.89, "アジア"],
    ["tehran", "テヘラン", "イラン", 35.69, 51.39, "中東"], ["riyadh", "リヤド", "サウジアラビア", 24.71, 46.68, "中東"],
    ["dubai", "ドバイ", "UAE", 25.2, 55.27, "中東"], ["istanbul", "イスタンブール", "トルコ", 41.01, 28.98, "中東"],
    ["jerusalem", "エルサレム", "イスラエル", 31.77, 35.21, "中東"],
    ["london", "ロンドン", "イギリス", 51.51, -0.13, "ヨーロッパ"], ["edinburgh", "エディンバラ", "イギリス", 55.95, -3.19, "ヨーロッパ"],
    ["cardiff", "カーディフ", "イギリス", 51.48, -3.18, "ヨーロッパ"], ["belfast", "ベルファスト", "イギリス", 54.6, -5.93, "ヨーロッパ"],
    ["manchester", "マンチェスター", "イギリス", 53.48, -2.24, "ヨーロッパ"],
    ["dublin", "ダブリン", "アイルランド", 53.35, -6.26, "ヨーロッパ"], ["paris", "パリ", "フランス", 48.86, 2.35, "ヨーロッパ"],
    ["berlin", "ベルリン", "ドイツ", 52.52, 13.41, "ヨーロッパ"], ["madrid", "マドリード", "スペイン", 40.42, -3.7, "ヨーロッパ"],
    ["rome", "ローマ", "イタリア", 41.9, 12.5, "ヨーロッパ"], ["amsterdam", "アムステルダム", "オランダ", 52.37, 4.9, "ヨーロッパ"],
    ["zurich", "チューリッヒ", "スイス", 47.38, 8.54, "ヨーロッパ"], ["vienna", "ウィーン", "オーストリア", 48.21, 16.37, "ヨーロッパ"],
    ["warsaw", "ワルシャワ", "ポーランド", 52.23, 21.01, "ヨーロッパ"], ["stockholm", "ストックホルム", "スウェーデン", 59.33, 18.07, "ヨーロッパ"],
    ["oslo", "オスロ", "ノルウェー", 59.91, 10.75, "ヨーロッパ"], ["helsinki", "ヘルシンキ", "フィンランド", 60.17, 24.94, "ヨーロッパ"],
    ["reykjavik", "レイキャビク", "アイスランド", 64.15, -21.94, "ヨーロッパ"], ["athens", "アテネ", "ギリシャ", 37.98, 23.73, "ヨーロッパ"],
    ["kyiv", "キーウ", "ウクライナ", 50.45, 30.52, "ヨーロッパ"], ["moscow", "モスクワ", "ロシア", 55.76, 37.62, "ヨーロッパ"],
    ["novosibirsk", "ノボシビルスク", "ロシア", 55.01, 82.93, "アジア"], ["vladivostok", "ウラジオストク", "ロシア", 43.12, 131.89, "アジア"],
    ["cairo", "カイロ", "エジプト", 30.04, 31.24, "アフリカ"], ["casablanca", "カサブランカ", "モロッコ", 33.57, -7.59, "アフリカ"],
    ["lagos", "ラゴス", "ナイジェリア", 6.52, 3.38, "アフリカ"], ["addis", "アディスアベバ", "エチオピア", 9.03, 38.74, "アフリカ"],
    ["nairobi", "ナイロビ", "ケニア", -1.29, 36.82, "アフリカ"], ["kinshasa", "キンシャサ", "コンゴ民主共和国", -4.44, 15.27, "アフリカ"],
    ["johannesburg", "ヨハネスブルグ", "南アフリカ", -26.2, 28.05, "アフリカ"], ["capetown", "ケープタウン", "南アフリカ", -33.92, 18.42, "アフリカ"],
    ["newyork", "ニューヨーク", "アメリカ", 40.71, -74.01, "北米"], ["washington", "ワシントンD.C.", "アメリカ", 38.91, -77.04, "北米"],
    ["chicago", "シカゴ", "アメリカ", 41.88, -87.63, "北米"], ["houston", "ヒューストン", "アメリカ", 29.76, -95.37, "北米"],
    ["denver", "デンバー", "アメリカ", 39.74, -104.99, "北米"], ["losangeles", "ロサンゼルス", "アメリカ", 34.05, -118.24, "北米"],
    ["seattle", "シアトル", "アメリカ", 47.61, -122.33, "北米"], ["anchorage", "アンカレッジ", "アメリカ", 61.22, -149.9, "北米"],
    ["honolulu", "ホノルル", "アメリカ", 21.31, -157.86, "北米"], ["toronto", "トロント", "カナダ", 43.65, -79.38, "北米"],
    ["vancouver", "バンクーバー", "カナダ", 49.28, -123.12, "北米"], ["mexico", "メキシコシティ", "メキシコ", 19.43, -99.13, "北米"],
    ["havana", "ハバナ", "キューバ", 23.11, -82.37, "北米"],
    ["bogota", "ボゴタ", "コロンビア", 4.71, -74.07, "南米"], ["lima", "リマ", "ペルー", -12.05, -77.04, "南米"],
    ["saopaulo", "サンパウロ", "ブラジル", -23.55, -46.63, "南米"], ["brasilia", "ブラジリア", "ブラジル", -15.79, -47.88, "南米"],
    ["buenosaires", "ブエノスアイレス", "アルゼンチン", -34.6, -58.38, "南米"], ["santiago", "サンティアゴ", "チリ", -33.45, -70.67, "南米"],
    ["sydney", "シドニー", "オーストラリア", -33.87, 151.21, "オセアニア"], ["perth", "パース", "オーストラリア", -31.95, 115.86, "オセアニア"],
    ["darwin", "ダーウィン", "オーストラリア", -12.46, 130.84, "オセアニア"], ["auckland", "オークランド", "ニュージーランド", -36.85, 174.76, "オセアニア"],
    ["suva", "スバ", "フィジー", -18.14, 178.44, "オセアニア"],
    ["mcmurdo", "マクマード基地", "南極", -77.85, 166.67, "極地"], ["nuuk", "ヌーク", "グリーンランド", 64.18, -51.72, "極地"]
  ];
  HC.CITIES = C.map((c) => ({ id: c[0], name: c[1], country: c[2], lat: c[3], lon: c[4], area: c[5] }));
  HC.cityById = (id) => HC.CITIES.find((c) => c.id === id) || null;
  HC.UK_IDS = ["london", "edinburgh", "cardiff", "belfast", "manchester"];
  /* 次のクリスマス (12/25) の日付 */
  HC.nextChristmas = function (today) {
    const y = +today.slice(0, 4);
    return today <= y + "-12-25" ? y + "-12-25" : (y + 1) + "-12-25";
  };

  /* ───────── API URL ───────── */
  const DAILY = "weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,snowfall_sum,wind_speed_10m_max,wind_gusts_10m_max,wind_direction_10m_dominant,precipitation_probability_max";
  const co = (pts, k) => pts.map((p) => p[k].toFixed(2)).join(",");
  HC.url = {
    forecast: (pts, past) => "https://api.open-meteo.com/v1/forecast?latitude=" + co(pts, "lat") + "&longitude=" + co(pts, "lon")
      + "&daily=" + DAILY + "&current=temperature_2m,wind_speed_10m,wind_direction_10m,weather_code"
      + "&wind_speed_unit=ms&timezone=auto&forecast_days=16" + (past ? "&past_days=" + past : ""),
    grid: (pts) => "https://api.open-meteo.com/v1/forecast?latitude=" + co(pts, "lat") + "&longitude=" + co(pts, "lon")
      + "&daily=wind_speed_10m_max,wind_direction_10m_dominant,temperature_2m_max&wind_speed_unit=ms&timezone=GMT&forecast_days=16",
    archive: (p, start, end) => "https://archive-api.open-meteo.com/v1/archive?latitude=" + p.lat.toFixed(2) + "&longitude=" + p.lon.toFixed(2)
      + "&start_date=" + start + "&end_date=" + end
      + "&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,snowfall_sum&timezone=auto",
    geocode: (q) => "https://geocoding-api.open-meteo.com/v1/search?count=6&language=ja&name=" + encodeURIComponent(q),
    regions: "https://services.swpc.noaa.gov/json/solar_regions.json",
    xray: "https://services.swpc.noaa.gov/json/goes/primary/xrays-3-day.json",
    flares: "https://services.swpc.noaa.gov/json/goes/primary/xray-flares-7-day.json",
    kp: "https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json",
    // 太陽風は提供ファイルが入れ替わることがあるため、候補を順に試す
    plasma: ["https://services.swpc.noaa.gov/products/solar-wind/plasma-1-day.json",
      "https://services.swpc.noaa.gov/json/rtsw/rtsw_wind_1m.json",
      "https://services.swpc.noaa.gov/products/solar-wind/plasma-7-day.json"],
    mag: ["https://services.swpc.noaa.gov/products/solar-wind/mag-1-day.json",
      "https://services.swpc.noaa.gov/json/rtsw/rtsw_mag_1m.json",
      "https://services.swpc.noaa.gov/products/solar-wind/mag-7-day.json"],
    cycle: "https://services.swpc.noaa.gov/json/solar-cycle/observed-solar-cycle-indices.json"
  };

  root.HC = HC;
  if (typeof module !== "undefined" && module.exports) module.exports = HC;
})(typeof globalThis !== "undefined" ? globalThis : this);
