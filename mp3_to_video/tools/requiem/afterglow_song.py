#!/usr/bin/env python3
"""afterglow_song.py — 「残光」: レクイエム(録音の旋律)を核にした、歌もののオリジナル曲を作る。

構成(すべてオリジナルの旋律・歌詞):
  序奏(ミニマルなピアノのオスティナート)→ 東洋のテーマ(五音音階の映画音楽風)→ 1 番 → サビ
  → レクイエムの再現(録音 1 の旋律、ヘ短調)→ 2 番 → サビ → 終奏
声は母音(あ・い・う・え・お・ん)だけを歌うフォルマント合成の人工ボーカル。特定の歌手の声ではない。

使い方:
  python3 afterglow_song.py --notes notes/20260920_154001_notes.json --samples piano --out afterglow.wav
  → afterglow.wav / afterglow.wav.events.json(鍵盤表示用)/ afterglow.wav.lyrics.json(歌詞の表示タイミング)
"""
import argparse, json, math, os, random, sys
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt, lfilter

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import requiem_piano as rp

SR = rp.SR
BPM = 66
BEAT = 60.0 / BPM

# ---------------------------------------------------------------- 和音(変ニ長調 / ヘ短調)
CH = {   # 名前: (ルート pc, 構成音 pc)
    "Db": (1, [1, 5, 8]), "Dbadd9": (1, [1, 5, 8, 3]), "Bbm": (10, [10, 1, 5]), "Bbm7": (10, [10, 1, 5, 8]),
    "Gb": (6, [6, 10, 1]), "Gbmaj7": (6, [6, 10, 1, 5]), "Ab": (8, [8, 0, 3]), "Absus": (8, [8, 1, 3]),
    "Fm": (5, [5, 8, 0]), "Ebm": (3, [3, 6, 10]), "Db/F": (5, [1, 5, 8]), "Ab/C": (0, [8, 0, 3]),
}
NOTE = {"C": 0, "Db": 1, "D": 2, "Eb": 3, "E": 4, "F": 5, "Gb": 6, "G": 7, "Ab": 8, "A": 9, "Bb": 10, "B": 11}


def n(s):
    """'Ab4' → MIDI"""
    i = 2 if len(s) > 2 and s[1] == 'b' else 1
    return NOTE[s[:i]] + 12 * (int(s[i:]) + 1)


def bass(ch, octave=2):
    p = CH[ch][0] + 12 * (octave + 1)
    return p if p >= 36 else p + 12


def voicing(ch, low=58):
    """low 以上に積んだ構成音(密集)"""
    out = []
    for pc in CH[ch][1]:
        p = pc + 12 * (low // 12)
        while p < low: p += 12
        out.append(p)
    return sorted(out)


# ---------------------------------------------------------------- 歌詞(オリジナル)と旋律
# (表示用, かな) — かなは 1 文字 1 音節(拗音・促音・長音は前の音にまとめる)
LYRICS = {
    "v1": [("夜明けの前に 消えてく灯り", "よあけのまえに きえてくあかり"),
           ("名前を呼んでも 風は答えない", "なまえをよんでも かぜはこたえない"),
           ("冷たい鍵盤に 残る温もり", "つめたいけんばんに のこるぬくもり"),
           ("あなたの歌が まだ聞こえる", "あなたのうたが まだきこえる")],
    "cho": [("残光よ 空を渡れ", "ざんこうよ そらをわたれ"),
            ("涙の向こうへ", "なみだのむこうへ"),
            ("祈りは 音になって", "いのりは おとになって"),
            ("夜を越えてゆく", "よるをこえてゆく")],
    "v2": [("花は散っても 香りは残る", "はなはちっても かおりはのこる"),
           ("遠い国の 夢のように", "とおいくにの ゆめのように"),
           ("小さな祈りが 川になって", "ちいさないのりが かわになって"),
           ("海へ 海へ 帰ってゆく", "うみへ うみへ かえってゆく")],
}
# 1 行 = 2 小節(8 拍)。(音名, 拍) のリスト。音節数が合わないときは fit() が均す。
MEL = {
    "v1": [[("Ab3", .5), ("Bb3", .5), ("Db4", .5), ("Db4", .5), ("Eb4", .5), ("Db4", .5), ("Bb3", 1), ("Ab3", .5), ("Bb3", .5), ("Db4", .5), ("Eb4", .5), ("F4", .5), ("Eb4", .5), ("Db4", 1)],
           [("Db4", .5), ("Eb4", .5), ("F4", .5), ("F4", .5), ("Eb4", .5), ("Db4", .5), ("Eb4", .5), ("Db4", .5), ("Bb3", .5), ("Db4", .5), ("Eb4", .5), ("Db4", .5), ("Bb3", .5), ("Ab3", .5), ("Bb3", .5), ("Ab3", .5)],
           [("F4", .5), ("F4", .5), ("Eb4", .5), ("F4", .5), ("Ab4", .5), ("Ab4", .25), ("Gb4", .25), ("F4", .5), ("Eb4", .5), ("Db4", .5), ("Eb4", .5), ("F4", .5), ("Eb4", .5), ("Db4", .5), ("Bb3", .5), ("Ab3", 1)],
           [("Ab3", .5), ("Bb3", .5), ("Db4", .5), ("Eb4", .5), ("F4", .5), ("Eb4", .5), ("Db4", 1), ("Eb4", .5), ("F4", .5), ("Eb4", .5), ("Db4", .5), ("Bb3", .5), ("Db4", 1.5)]],
    "cho": [[("Ab4", 1), ("Ab4", .5), ("Bb4", .5), ("Ab4", .5), ("F4", 1.5), ("Eb4", .5), ("F4", .5), ("Ab4", .5), ("Bb4", .5), ("Ab4", .5), ("F4", 1.5)],
            [("Db5", .5), ("Bb4", .5), ("Ab4", .5), ("F4", .5), ("Eb4", .5), ("F4", .5), ("Eb4", .5), ("Db4", 1.5)],
            [("F4", .5), ("Ab4", .5), ("Bb4", .5), ("Ab4", 1.5), ("Ab4", .5), ("Bb4", .5), ("Db5", .5), ("Bb4", .5), ("Ab4", .5), ("F4", 1.5)],
            [("Eb4", .5), ("F4", .5), ("Ab4", .5), ("F4", .5), ("Eb4", .5), ("Db4", .5), ("Eb4", .5), ("Db4", 2.5)]],
}
MEL["v2"] = MEL["v1"]
# 東洋のテーマ(変ニ長調の五音音階: Db Eb F Ab Bb)、4 小節 × 2
THEME = [[("F5", 2), ("Ab5", 1), ("Bb5", 1), ("Ab5", 1.5), ("F5", .5), ("Eb5", 2), ("Db5", 1), ("Eb5", 1), ("F5", 2), ("Eb5", 4)],
         [("Ab5", 2), ("Bb5", 1), ("Db6", 1), ("Bb5", 1.5), ("Ab5", .5), ("F5", 2), ("Eb5", 1), ("F5", 1), ("Eb5", .5), ("Db5", .5), ("Bb4", 1), ("Db5", 4)]]
THEME_CH = [["Db", "Bbm", "Gb", "Ab"], ["Db", "Bbm", "Ebm", "Db"]]
VERSE_CH = ["Db", "Bbm", "Gb", "Ab", "Db", "Bbm", "Gb", "Ab", "Bbm", "Fm", "Gb", "Ab", "Bbm", "Fm", "Gb", "Absus"]
CHO_CH = ["Gb", "Ab", "Db", "Bbm", "Gb", "Ab", "Fm", "Bbm", "Gb", "Ab", "Db", "Db", "Gb", "Ab", "Db", "Absus"]
OSTI_CH = ["Dbadd9", "Bbm7", "Gbmaj7", "Absus"]

VOWEL = {}
for ch_, v in zip("あかさたなはまやらわがざだばぱぁゃ", "a" * 17): VOWEL[ch_] = "a"
for ch_ in "いきしちにひみりぎじぢびぴぃ": VOWEL[ch_] = "i"
for ch_ in "うくすつぬふむゆるぐずづぶぷぅゅ": VOWEL[ch_] = "u"
for ch_ in "えけせてねへめれげぜでべぺぇ": VOWEL[ch_] = "e"
for ch_ in "おこそとのほもよろをごぞどぼぽぉょ": VOWEL[ch_] = "o"
VOWEL["ん"] = "n"


def syllables(kana):
    """かな → [(表示文字, 母音)]"""
    out = []
    for c in kana.replace(" ", ""):
        if c in "ゃゅょぁぃぅぇぉ" and out:
            out[-1] = (out[-1][0] + c, VOWEL[c])
        elif c in "っー":
            if out: out[-1] = (out[-1][0] + c, out[-1][1])
        elif c in VOWEL:
            out.append((c, VOWEL[c]))
    return out


def fit(line, k):
    """旋律の音数を音節数 k に合わせる(多ければ短い音から間引き、少なければ長い音を分ける)"""
    notes = [[n(p), d] for p, d in line]
    while len(notes) > k:
        i = min(range(1, len(notes)), key=lambda j: notes[j][1] + (0.01 if j == len(notes) - 1 else 0))
        notes[i - 1][1] += notes[i][1]; notes.pop(i)
    while len(notes) < k:
        i = max(range(len(notes)), key=lambda j: notes[j][1])
        d = notes[i][1] / 2; notes[i][1] = d; notes.insert(i + 1, [notes[i][0], d])
    return [(p, d) for p, d in notes]


# ---------------------------------------------------------------- 合成ボーカル(フォルマント合成)
FORMANTS = {  # 男声寄り: (F1, F2, F3, F4), 帯域幅
    "a": ((700, 1150, 2650, 3300), (90, 110, 150, 180)),
    "i": ((290, 2150, 2900, 3400), (60, 110, 150, 180)),
    "u": ((320, 760, 2500, 3200), (70, 90, 150, 180)),
    "e": ((430, 1800, 2500, 3300), (70, 100, 140, 180)),
    "o": ((480, 820, 2550, 3200), (80, 90, 150, 180)),
    "n": ((260, 1000, 2300, 3000), (60, 140, 170, 200)),
}
FGAIN = (1.0, 0.55, 0.28, 0.14)


def _bp(f, bw):
    return butter(2, [max(40, f - bw) / (SR / 2), min(SR / 2 - 100, f + bw) / (SR / 2)], btype="band", output="sos")


def voice_phrase(notes, vowels, t0, gain=0.5, breath=0.08):
    """notes: [(midi, start_s, dur_s)], vowels: 対応する母音。レガートで 1 フレーズを合成して (開始秒, 波形) を返す"""
    if not notes: return t0, np.zeros(1, np.float32)
    start = notes[0][1]; end = notes[-1][1] + notes[-1][2] + 0.4
    N = int((end - start) * SR); t = np.arange(N) / SR
    f0 = np.zeros(N); amp = np.zeros(N); vow_idx = np.zeros(N, int)
    vkeys = list(FORMANTS)
    prev_f = 440 * 2 ** ((notes[0][0] - 69) / 12)
    for k, (m, s, d) in enumerate(notes):
        f = 440 * 2 ** ((m - 69) / 12)
        i0, i1 = int((s - start) * SR), int((s - start + d) * SR)
        i1 = min(i1, N)
        if i1 <= i0: continue
        tt = np.arange(i1 - i0) / SR
        glide = f + (prev_f - f) * np.exp(-tt / 0.045)             # ポルタメント
        vib = 1 + 0.022 * np.sin(2 * np.pi * 5.4 * (tt + s)) * np.clip((tt - 0.18) / 0.35, 0, 1)
        f0[i0:i1] = glide * vib
        a = np.minimum(1, tt / 0.06) * np.where(tt > d - 0.08, np.maximum(0.25, (d - tt) / 0.08), 1.0)
        amp[i0:i1] = a * (0.85 + 0.15 * np.sin(2 * np.pi * 5.4 * tt))
        vow_idx[i0:i1] = vkeys.index(vowels[k])
        prev_f = f
    # 最後の音のリリース
    last_end = int((notes[-1][1] + notes[-1][2] - start) * SR)
    rel = np.exp(-(t[last_end:] - t[last_end]) / 0.18) if last_end < N else np.zeros(0)
    amp[last_end:] = amp[max(0, last_end - 1)] * rel
    f0[last_end:] = f0[max(0, last_end - 1)]
    f0 = np.where(f0 > 0, f0, 110.0)
    # 声帯源: 帯域制限した鋸歯状波(高次倍音ほど弱く)
    phase = np.cumsum(2 * np.pi * f0 / SR)
    src = np.zeros(N)
    for h in range(1, 36):
        mask = (h * f0) < 7000
        src += (np.sin(h * phase) / (h ** 1.15)) * mask
    src *= amp
    src += breath * np.random.default_rng(1).standard_normal(N) * amp
    # 母音ごとにフォルマント群へ通して、母音の重みで混ぜる(母音が切り替わる瞬間は短くクロスフェード)
    out = np.zeros(N)
    for vi, vk in enumerate(vkeys):
        w = (vow_idx == vi).astype(float)
        if w.max() == 0: continue
        w = np.convolve(w, np.ones(int(0.03 * SR)) / int(0.03 * SR), "same")
        fs, bws = FORMANTS[vk]
        y = np.zeros(N)
        for f, bw, g in zip(fs, bws, FGAIN):
            y += sosfilt(_bp(f, bw), src) * g
        out += y * w
    out = out / (np.abs(out).max() + 1e-9) * gain
    return start, out.astype(np.float32)


# ---------------------------------------------------------------- パッド(弦のような持続音)
def pad_note(m, dur, gain=0.12):
    N = int(dur * SR); t = np.arange(N) / SR
    f = 440 * 2 ** ((m - 69) / 12)
    y = np.zeros(N)
    for det in (-0.35, 0.0, 0.35):
        ph = 2 * np.pi * f * (2 ** (det / 12)) * t + 0.3 * np.sin(2 * np.pi * 0.13 * t + det)
        for h in range(1, 9):
            y += np.sin(h * ph + 0.2 * h) / (h ** 1.6)
    env = np.minimum(1, t / 1.4) * np.minimum(1, np.maximum(0, (dur - t) / 1.6))
    a = math.exp(-2 * np.pi * 1800 / SR)
    y = lfilter([1 - a], [1, -a], y * env)
    return (y / 3.0 * gain).astype(np.float32)


# ---------------------------------------------------------------- 楽曲の組み立て
ROMAN = {"i": "Fm", "VI": "Db", "iv": "Bbm", "V": "C", "III": "Ab", "VII": "Eb", "iio": "Gdim", "v": "Cm"}
SECTION_INFO = {
    "intro": ("序奏 — ミニマルなオスティナート(変ニ長調)", "左手のルートと 5 度の上で、add9 を含む構成音が 8 分で循環 — 後半に東洋のテーマの断片"),
    "theme": ("東洋のテーマ — 五音音階(Db Eb F Ab Bb)", "映画音楽風の主題を高音域で 2 回 — 2 回目はパッドとオクターブ重ねで広がる"),
    "verse1": ("1 番 — 合成ボーカル(母音のみ)", "バラードの刻み(低音 1・3 拍 + 右手 8 分の和音)の上で、人工の声が歌詞の母音をなぞる"),
    "chorus1": ("サビ — 「残光よ 空を渡れ」", "Gb → Ab → Db → Bbm … 低音オクターブと各拍の和音、パッドが加わる"),
    "requiem": ("レクイエムの再現 — 録音 1 の旋律(ヘ短調)", "9/20 15:40 の録音から取り出した旋律を賛美歌風の和音で — 声は「あー」で上声を重ねる"),
    "verse2": ("2 番 — 「花は散っても 香りは残る」", "1 番と同じ刻みに、薄いパッドが重なる"),
    "chorus2": ("最後のサビ — 「祈りは 音になって」", "右手は 8 分の和音、低音は 2 オクターブ — いちばん厚い響き"),
    "outro": ("終奏 — オスティナートが遠ざかる", "テーマの断片ののち、Db の和音を低音から積んで消える"),
}


def build(notes1):
    ev, pedal, pads, vocals, lyrics, sections = [], [], [], [], [], []
    chords = []
    b = 0.0

    def osti(b0, ch, vel, bars=1):
        """ミニマルなオスティナート: 左手ルート+5度、右手は 9th を含む構成音を 8 分で循環"""
        r = bass(ch); v = voicing(ch, 61)
        pat = [v[0], v[2 % len(v)], v[1], v[-1], v[2 % len(v)], v[1], v[-1], v[0]]
        chords.append((b0, ch))
        for bar in range(bars):
            ev.append((b0 + bar * 4, 4, r, vel, "L")); ev.append((b0 + bar * 4, 4, r + 7, vel - 8, "L"))
            for i in range(8):
                ev.append((b0 + bar * 4 + i * 0.5, 0.5, pat[i], vel - 10 + (4 if i % 4 == 0 else 0), "L"))
            pedal.append(b0 + bar * 4)

    def pulse(b0, ch, vel, bars=1):
        """バラードの刻み: 低音は 1・3 拍、右手は 8 分の和音"""
        r = bass(ch); v = voicing(ch, 58)
        for bar in range(bars):
            bb = b0 + bar * 4
            ev.append((bb, 2, r, vel + 2, "L")); ev.append((bb, 2, r - 12, vel, "L"))
            ev.append((bb + 2, 2, r + 7, vel - 4, "L"))
            for i in range(8):
                for p in v:
                    ev.append((bb + i * 0.5, 0.5, p, vel - 16 + (5 if i % 2 == 0 else 0), "L"))
            pedal.append(bb); pedal.append(bb + 2)

    def big(b0, ch, vel, bars=1):
        """サビ: 低音オクターブ + 右手の和音を各拍 + 分散"""
        r = bass(ch); v = voicing(ch, 60)
        chords.append((b0, ch))
        for bar in range(bars):
            bb = b0 + bar * 4
            ev.append((bb, 4, r, vel + 4, "L")); ev.append((bb, 4, r - 12, vel + 2, "L"))
            for i in range(4):
                for p in v: ev.append((bb + i, 1, p, vel - 10 + (6 if i == 0 else 0), "L"))
                ev.append((bb + i + 0.5, 0.5, r + 12 + (0 if i % 2 == 0 else 7), vel - 14, "L"))
            pedal.append(bb)

    def sing(b0, part, dyn):
        """歌詞 1 セクション(4 行 × 2 小節)を歌わせ、ピアノも旋律をなぞる"""
        for li, ((disp, kana), line) in enumerate(zip(LYRICS[part], MEL[part])):
            syl = syllables(kana)
            notes = fit(line, len(syl))
            bb = b0 + li * 8; t = bb
            vn = []
            for (p, d), (txt, vow) in zip(notes, syl):
                vn.append((p, t * BEAT, d * BEAT * 0.95)); t += d
                ev.append((t - d, d, p + 12, dyn - 22, "M"))            # ピアノが旋律を薄くなぞる
            vocals.append((vn, [s[1] for s in syl], dyn))
            lyrics.append({"t": bb * BEAT - 0.3, "end": t * BEAT + 0.6, "text": disp})

    # --- 序奏: オスティナート 8 小節(後半でテーマの断片)
    sections.append(("intro", b))
    for k in range(8):
        osti(b + k * 4, OSTI_CH[k % 4], 44 + k)
    for i, (p, d) in enumerate([("F5", 2), ("Ab5", 1), ("Bb5", 1), ("Ab5", 1.5), ("F5", .5), ("Eb5", 6)]):
        pass
    tt = b + 16
    for p, d in [("F5", 2), ("Ab5", 1), ("Bb5", 1), ("Ab5", 1.5), ("F5", .5), ("Eb5", 6), ("Db5", 4)]:
        ev.append((tt, d, n(p), 48, "M")); tt += d
    b += 32

    # --- 東洋のテーマ 16 小節(2 回目はパッドとオクターブ重ね)
    sections.append(("theme", b))
    for rep in range(2):
        for ph in range(2):
            b0 = b + rep * 16 + ph * 8
            for k, ch in enumerate(THEME_CH[ph]):
                r = bass(ch); chords.append((b0 + k * 2, ch))
                ev.append((b0 + k * 2, 2, r, 46 + rep * 6, "L")); ev.append((b0 + k * 2, 2, r + 7, 40 + rep * 6, "L"))
                ev.append((b0 + k * 2 + 1, 1, r + 12, 38 + rep * 6, "L"))
                pedal.append(b0 + k * 2)
                if rep == 1:
                    for p in voicing(ch, 53): pads.append((b0 + k * 2, 2.2, p))
            tt = b0
            for p, d in THEME[ph]:
                ev.append((tt, d, n(p), 60 + rep * 10, "M"))
                if rep == 1: ev.append((tt, d, n(p) - 12, 46, "M"))
                tt += d
    b += 32

    # --- 1 番(8 小節)+ 2 小節のつなぎ
    sections.append(("verse1", b))
    for k, ch in enumerate(VERSE_CH): pulse(b + k * 2, ch, 48) if False else None
    for k in range(16):
        ch = VERSE_CH[k]
        r = bass(ch); v = voicing(ch, 58); bb = b + k * 2; chords.append((bb, ch))
        ev.append((bb, 2, r, 50, "L")); ev.append((bb, 2, r - 12, 48, "L"))
        for i in range(4):
            for p in v: ev.append((bb + i * 0.5, 0.5, p, 34 + (5 if i == 0 else 0), "L"))
        pedal.append(bb)
    sing(b, "v1", 78)
    b += 32
    for k, ch in enumerate(["Gb", "Absus"]):
        big(b + k * 4, ch, 52)
        for p in voicing(ch, 53): pads.append((b + k * 4, 4.2, p))
    b += 8

    # --- サビ(8 小節)+ 2 小節
    sections.append(("chorus1", b))
    for k in range(16):
        ch = CHO_CH[k]; bb = b + k * 2; chords.append((bb, ch))
        r = bass(ch); v = voicing(ch, 60)
        ev.append((bb, 2, r, 60, "L")); ev.append((bb, 2, r - 12, 58, "L"))
        for i in range(2):
            for p in v: ev.append((bb + i, 1, p, 46 + (6 if i == 0 else 0), "L"))
            ev.append((bb + i + 0.5, 0.5, r + 12 + (7 if i else 0), 42, "L"))
        for p in voicing(ch, 53): pads.append((bb, 2.2, p))
        pedal.append(bb)
    sing(b, "cho", 92)
    b += 32
    for k, ch in enumerate(["Db", "Ab/C"]):
        osti(b + k * 4, "Dbadd9" if k == 0 else "Absus", 46)
    b += 8

    # --- レクイエムの再現(録音 1 の旋律、ヘ短調、賛美歌風)12 小節
    sections.append(("requiem", b))
    mel = rp.prepare_melody(notes1)
    mel = [(t + b, d, p, e) for (t, d, p, e) in mel if t + d <= 44]
    harm = rp.harmonize(mel, b, 48, seg=4, final="i")
    for k, (b0, c) in enumerate(harm):
        rp.lh_chorale(ev, b0, c, 54 + (8 if 3 <= k <= 8 else 0))
        pedal.append(b0); chords.append((b0, ROMAN.get(c, c)))
        r, t3, f, o = rp.chord_tones(c, rp.bass_of(c))
        for p in (r + 24, t3 + 24, f + 24): pads.append((b0, 4.2, p))
        if 2 <= k <= 9:   # 合成ボーカルが「あー」で和音の上声を歌う
            vocals.append(([(f + 24 if k % 2 else o + 24 - 12 + 12, b0 * BEAT, 3.6 * BEAT)], ["a"], 70))
    for (t, d, p, e) in mel:
        v = int(66 + 30 * e)
        ev.append((t, d, p, v, "R")); ev.append((t, d, p + 12, v - 10, "R"))
    lyrics.append({"t": b * BEAT, "end": (b + 46) * BEAT, "text": "— レクイエム(録音の旋律より)—"})
    b += 48

    # --- 2 番(8 小節)+ つなぎ
    sections.append(("verse2", b))
    for k in range(16):
        ch = VERSE_CH[k]; r = bass(ch); v = voicing(ch, 58); bb = b + k * 2; chords.append((bb, ch))
        ev.append((bb, 2, r, 52, "L")); ev.append((bb, 2, r - 12, 50, "L"))
        for i in range(4):
            for p in v: ev.append((bb + i * 0.5, 0.5, p, 36 + (5 if i == 0 else 0), "L"))
        for p in voicing(ch, 53)[:2]: pads.append((bb, 2.2, p))
        pedal.append(bb)
    sing(b, "v2", 80)
    b += 32
    for k, ch in enumerate(["Gb", "Absus"]):
        big(b + k * 4, ch, 56)
        for p in voicing(ch, 53): pads.append((b + k * 4, 4.2, p))
    b += 8

    # --- 最後のサビ(8 小節)+ 4 小節の引き伸ばし
    sections.append(("chorus2", b))
    for k in range(16):
        ch = CHO_CH[k]; bb = b + k * 2; chords.append((bb, ch))
        r = bass(ch); v = voicing(ch, 60)
        ev.append((bb, 2, r, 64, "L")); ev.append((bb, 2, r - 12, 62, "L"))
        for i in range(4):
            for p in v: ev.append((bb + i * 0.5, 0.5, p, 42 + (8 if i % 2 == 0 else 0), "L"))
        ev.append((bb, 2, r + 24, 50, "L"))
        for p in voicing(ch, 53): pads.append((bb, 2.2, p))
        pedal.append(bb)
    sing(b, "cho", 96)
    b += 32

    # --- 終奏: オスティナートが遠ざかり、最後に鐘
    sections.append(("outro", b))
    for k in range(6):
        osti(b + k * 4, OSTI_CH[k % 4] if k < 4 else "Dbadd9", 46 - k * 5)
    tt = b
    for p, d in [("F5", 2), ("Ab5", 1), ("Bb5", 1), ("Ab5", 1.5), ("F5", .5), ("Eb5", 6), ("Db5", 8)]:
        ev.append((tt, d, n(p), 50, "M")); tt += d
    fin = b + 24
    pedal.append(fin); chords.append((fin, "Db"))
    for i, p in enumerate((n("Db1"), n("Db2"), n("Ab2"), n("Db3"), n("F3"), n("Ab3"), n("Db4"), n("F4"), n("Ab4"), n("Db5"))):
        ev.append((fin + i * 0.3, 12, p, 44 - i, "M" if p >= 60 else "L"))
    for p in (n("Db3"), n("Ab3"), n("F4")): pads.append((fin, 10, p))
    end = fin + 12
    tempo = [(0, BPM), (b - 4, BPM), (fin, 56), (end, 48)]
    return ev, sorted(set(pedal)), pads, vocals, lyrics, tempo, sections, end, sorted(chords)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--notes", required=True, help="録音 1 の音符 JSON")
    ap.add_argument("--samples", required=True)
    ap.add_argument("--out", required=True)
    args = ap.parse_args()
    notes1 = json.load(open(args.notes))
    ev, pedal, pads, vocals, lyrics, tempo, sections, end, chords = build(notes1)
    tfn = rp.make_time_fn(tempo)
    print("score: %d piano events, %d pad notes, %d vocal phrases, %.1f s" % (len(ev), len(pads), len(vocals), tfn(end)))
    for s, bb in sections: print("  %-9s %6.1f s" % (s, tfn(bb)))
    piano = rp.Piano(args.samples)
    x, rendered = rp.render(ev, pedal, tfn, end, piano)
    L = len(x)
    # パッド
    for (bb, d, m) in pads:
        t0 = tfn(bb); y = pad_note(m, tfn(bb + d) - t0)
        i0 = int(t0 * SR); k = min(len(y), L - i0)
        if k > 0:
            pan = max(-0.4, min(0.4, (m - 60) / 40))
            x[i0:i0 + k, 0] += y[:k] * (1 - pan) * 0.7; x[i0:i0 + k, 1] += y[:k] * (1 + pan) * 0.7
    # 合成ボーカル(拍 → 秒 はテンポマップ経由)
    vmix = np.zeros_like(x)
    for (vn, vows, dyn) in vocals:
        vn_s = [(m, tfn(s / BEAT), tfn(s / BEAT + d / BEAT) - tfn(s / BEAT)) for (m, s, d) in vn]
        t0, y = voice_phrase(vn_s, vows, 0, gain=0.42 * (dyn / 100.0))
        i0 = int(t0 * SR); k = min(len(y), L - i0)
        if k > 0:
            vmix[i0:i0 + k, 0] += y[:k]; vmix[i0:i0 + k, 1] += y[:k]
    vmix = rp.reverb(vmix, size=2.0, tau=0.7, mix=0.3)
    x = rp.reverb(x, size=2.4, tau=0.9, mix=0.22) + vmix
    x = rp.master(x)
    audible = np.where(np.abs(x).max(1) > 10 ** (-60 / 20))[0]
    x = x[: min(len(x), audible[-1] + int(2.5 * SR))]
    wavfile.write(args.out, SR, (x * 32767).astype(np.int16))
    for (bb, d, m) in pads:
        rendered.append({"t": round(tfn(bb), 3), "d": round(tfn(bb + d) - tfn(bb), 3), "p": m, "v": 40, "part": "P"})
    for (vn, vows, dyn) in vocals:
        for (m, s, d) in vn:
            rendered.append({"t": round(tfn(s / BEAT), 3), "d": round(tfn((s + d) / BEAT) - tfn(s / BEAT), 3), "p": m, "v": dyn, "part": "V"})
    rendered.sort(key=lambda e: e["t"])
    bars = [round(tfn(k * 4), 3) for k in range(int(end // 4) + 1)]
    meta = {"sr": SR, "duration": len(x) / SR, "bpm": BPM,
            "title": "残光 BADA — Tablet Sessions · Afterglow",
            "subtitle": "9/20 の録音 2 本から作ったヘ短調のレクイエムを核に、ミニマルなオスティナート・五音音階のテーマ・歌もの(合成ボーカル)を一つの曲へ(♩=66)",
            "sections": [{"name": s, "t": round(tfn(bb), 3), "bar": int(bb // 4) + 1,
                          "title": SECTION_INFO[s][0], "desc": SECTION_INFO[s][1]} for s, bb in sections],
            "chords": [{"t": round(tfn(bb), 3), "name": c} for bb, c in chords],
            "bars": bars,
            "parts": [["M", "ピアノ(旋律)"], ["L", "ピアノ(伴奏)"], ["V", "合成ボーカル(母音)"], ["P", "パッド"], ["R", "録音の旋律(9/20 15:40)"]],
            "markers": [["①", "9/20 15:40 録音 1 の旋律 → レクイエムの再現"], ["②", "9/20 15:41 録音 2 → 前作レクイエム第 2 楽章"]],
            "structure": "序奏(オスティナート)→ 東洋のテーマ ×2 → 1 番 → サビ → レクイエムの再現(録音 1・ヘ短調)→ 2 番 → 最後のサビ → 終奏",
            "arrangement": "ピアノ = 88 鍵の実サンプル、声 = フォルマント合成(あ・い・う・え・お・ん)、パッド = 加算合成。歌詞はすべてオリジナル。",
            "events": rendered}
    json.dump(meta, open(args.out + ".events.json", "w"), ensure_ascii=False)
    json.dump(lyrics, open(args.out + ".lyrics.json", "w"), ensure_ascii=False, indent=1)
    print("wrote", args.out, "%.1f s" % (len(x) / SR))


if __name__ == "__main__":
    main()
