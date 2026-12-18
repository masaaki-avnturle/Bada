#!/usr/bin/env python3
"""tablet_roll_video.py — 「Tablet Sessions」様式(ピアノロール)の動画を作る。

画面: 上段に題名・説明・小節カウンタ、中央にパートごとに色分けした音符のロール(再生線は固定・音符が流れる)、
下段に再生中の和音名・パート凡例・録音マーカー・構成と編曲の説明。

使い方:
  python3 tablet_roll_video.py --audio song.wav --events song.wav.events.json --out song.mp4 \
      [--lyrics song.wav.lyrics.json] [--font-sans NotoSansCJKjp-Regular.otf] [--font-serif NotoSerifCJKjp-Regular.otf]
"""
import argparse, json, math, shutil, subprocess
import numpy as np
from PIL import Image, ImageDraw, ImageFont

COLORS = {"M": (120, 190, 225), "L": (150, 125, 215), "V": (235, 195, 95), "P": (105, 200, 160), "R": (230, 125, 150)}
BG = (13, 15, 22); PANEL = (20, 23, 33); GRID = (38, 42, 56); TEXT = (225, 228, 235); DIM = (140, 146, 162)
NAMES = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"]


def fmt(t):
    return "%d:%02d" % (int(t) // 60, int(t) % 60)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--audio", required=True); ap.add_argument("--events", required=True); ap.add_argument("--out", required=True)
    ap.add_argument("--lyrics", default=None)
    ap.add_argument("--font-sans", default=None); ap.add_argument("--font-serif", default=None)
    ap.add_argument("--size", default="1280x720"); ap.add_argument("--fps", type=int, default=30)
    ap.add_argument("--window", type=float, default=14.0, help="ロールに映る秒数")
    ap.add_argument("--ffmpeg", default=shutil.which("ffmpeg") or "ffmpeg")
    a = ap.parse_args()
    W, H = map(int, a.size.split("x")); fps = a.fps
    meta = json.load(open(a.events)); dur = meta["duration"]
    ev = meta["events"]; bars = meta.get("bars", []); chords = meta.get("chords", []); secs = meta["sections"]
    lyrics = json.load(open(a.lyrics)) if a.lyrics else []
    n_bars = len(bars)

    def F(path, size, fallback="DejaVuSans.ttf"):
        try: return ImageFont.truetype(path or fallback, size)
        except Exception: return ImageFont.load_default()
    f_title = F(a.font_serif or a.font_sans, 26); f_sub = F(a.font_sans, 12); f_sec = F(a.font_sans, 17)
    f_small = F(a.font_sans, 11); f_mono = F(a.font_sans, 13); f_chord = F(a.font_serif or a.font_sans, 18)
    f_lyr = F(a.font_sans, 15)

    # ロールの領域
    RX0, RX1, RY0, RY1 = 42, W - 6, 150, 595
    LO, HI = 24, 108                       # C1 .. C8
    px_semi = (RY1 - RY0) / (HI - LO)
    play_x = RX0 + int((RX1 - RX0) * 0.28)
    px_sec = (RX1 - RX0) / a.window

    def y_of(p): return RY1 - (p - LO) * px_semi
    def x_of(t, now): return play_x + (t - now) * px_sec

    ev.sort(key=lambda e: e["t"])
    starts = np.array([e["t"] for e in ev]); ends = np.array([e["t"] + max(e["d"], 0.05) for e in ev])
    cmd = [a.ffmpeg, "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", "%dx%d" % (W, H), "-r", str(fps),
           "-i", "-", "-i", a.audio, "-c:v", "libx264", "-preset", "medium", "-crf", "22", "-pix_fmt", "yuv420p",
           "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", a.out]
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    n_frames = int(math.ceil(dur * fps))
    static = Image.new("RGB", (W, H), BG)
    d0 = ImageDraw.Draw(static)
    d0.rectangle([RX0, RY0, RX1, RY1], fill=PANEL)
    for p in range(LO, HI + 1, 12):                      # オクターブの横線とラベル
        y = y_of(p); d0.line([(RX0, y), (RX1, y)], fill=GRID)
        d0.text((6, y - 7), "C%d" % (p // 12 - 1), font=f_small, fill=DIM)
    d0.line([(play_x, RY0 - 6), (play_x, RY1 + 10)], fill=(240, 240, 240), width=1)
    # 凡例・脚注(固定)
    ly = RY1 + 42; x = RX0
    for key, label in meta.get("parts", []):
        d0.rectangle([x, ly, x + 9, ly + 9], fill=COLORS.get(key, TEXT)); d0.text((x + 14, ly - 3), label, font=f_small, fill=TEXT)
        x += 14 + int(d0.textlength(label, font=f_small)) + 22
    ly2 = ly + 20; x = RX0
    for mark, label in meta.get("markers", []):
        d0.text((x, ly2 - 3), mark + " " + label, font=f_small, fill=(210, 190, 150))
        x += int(d0.textlength(mark + " " + label, font=f_small)) + 24
    d0.text((RX0, ly2 + 20), meta.get("structure", ""), font=f_small, fill=DIM)
    d0.text((RX0, ly2 + 36), meta.get("arrangement", ""), font=f_small, fill=DIM)
    d0.text((RX0, 12), meta.get("title", ""), font=f_title, fill=TEXT)
    d0.text((RX0, 46), meta.get("subtitle", ""), font=f_sub, fill=DIM)

    for fi in range(n_frames):
        now = fi / fps
        fr = static.copy(); d = ImageDraw.Draw(fr, "RGBA")
        # セクション
        sec = secs[0]
        for s in secs:
            if s["t"] <= now + 0.001: sec = s
        d.text((RX0, 70), sec["title"], font=f_sec, fill=TEXT)
        d.text((RX0, 94), sec["desc"], font=f_sub, fill=DIM)
        # 小節カウンタ・時間・進行バー
        bar_no = int(np.searchsorted(np.array(bars), now, side="right")) if bars else 0
        d.text((W - 190, 12), "Bar %d / %d" % (max(1, bar_no), max(1, n_bars - 1)), font=f_mono, fill=TEXT)
        d.text((W - 190, 32), "%s / %s" % (fmt(now), fmt(dur)), font=f_mono, fill=DIM)
        d.rectangle([W - 190, 52, W - 60, 56], fill=GRID)
        d.rectangle([W - 190, 52, W - 190 + int(130 * now / dur), 56], fill=(220, 180, 90))
        # 小節線と番号、拍の赤点
        t0, t1 = now - (play_x - RX0) / px_sec, now + (RX1 - play_x) / px_sec
        for k, bt in enumerate(bars):
            if t0 - 1 <= bt <= t1 + 1:
                x = x_of(bt, now)
                if RX0 <= x <= RX1:
                    d.line([(x, RY0), (x, RY1)], fill=(48, 52, 70))
                    d.text((x + 3, RY0 + 2), str(k + 1), font=f_small, fill=DIM)
                    d.ellipse([x - 3, RY1 + 6, x + 3, RY1 + 12], fill=(220, 70, 80))
        # セクション開始のリボン
        for s in secs:
            x = x_of(s["t"], now)
            if RX0 - 250 <= x <= RX1:
                d.rectangle([max(RX0, x), RY0 - 14, min(RX1, x + 260), RY0 - 2], fill=(60, 110, 140, 160))
                d.text((max(RX0, x) + 4, RY0 - 15), "▶ " + s["title"].split(" — ")[0], font=f_small, fill=TEXT)
        # 音符
        vis = np.where((starts <= t1) & (ends >= t0))[0]
        for i in vis:
            e = ev[i]; p = e["p"]
            if p < LO or p > HI: continue
            x0 = x_of(e["t"], now); x1 = x_of(e["t"] + max(e["d"], 0.08), now)
            x0, x1 = max(RX0, x0), min(RX1, x1)
            if x1 - x0 < 1: continue
            y = y_of(p); col = COLORS.get(e["part"], TEXT)
            active = e["t"] <= now <= e["t"] + e["d"] + 0.05
            alpha = 235 if active else (190 if e["t"] <= now else 150)
            h = max(2, px_semi * 0.8)
            d.rounded_rectangle([x0, y - h, x1, y], radius=2, fill=col + (alpha,))
            if active: d.rounded_rectangle([x0, y - h - 1, x1, y + 1], radius=2, outline=(255, 255, 255, 120))
        # 和音名(再生線の下)
        ch = ""
        for c in chords:
            if c["t"] <= now + 0.001: ch = c["name"]
        d.text((play_x + 6, RY1 + 14), ch, font=f_chord, fill=(240, 230, 200))
        # 歌詞(ロールの中・上部右側)
        for ly_ in lyrics:
            if ly_["t"] <= now <= ly_["end"]:
                d.rectangle([play_x + 14, RY0 + 18, play_x + 30 + int(d.textlength(ly_["text"], font=f_lyr)), RY0 + 40], fill=(0, 0, 0, 120))
                d.text((play_x + 22, RY0 + 20), ly_["text"], font=f_lyr, fill=(245, 235, 210))
        proc.stdin.write(fr.tobytes())
        if fi % (fps * 30) == 0: print("  %5.1f%%  t=%.0fs" % (100.0 * fi / n_frames, now), flush=True)
    proc.stdin.close(); proc.wait()
    if proc.returncode != 0: raise SystemExit("ffmpeg failed")
    print("wrote", a.out)


if __name__ == "__main__":
    main()
