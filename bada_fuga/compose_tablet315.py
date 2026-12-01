#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Requiem BADA — Tablet Sessions CCCXV · Ninna nanna, in due scale (tablet117 に 12/01 の鍵盤を調合する — A♯ の音階と G♭ の音階)
  届いたもの: 新しい音は無い。依頼は「tablet117に20261201の楽曲を、G♭とA♯の音階に合わせて、薬剤の調合してください」
  読み方 (こちらの判断):
    「tablet117 に」= tablet117 (CXVII · Ninna nanna 10/03; 眠りへの曲) が土台の曲で、表。初めから終わりまで、元の順に鳴る。12/01 の鍵盤 5 つを、そこへ混ぜる。
    「G♭ と A♯ の音階に合わせて」: tablet117 は、黒い鍵盤の所 (変ロ短調 = A♯ の短音階、ヘ短調) と、白い鍵盤の所 (ト長調・ハ長調・ヘ長調) が入れ替わる曲。
      黒い鍵盤の所は、そのままの高さで A♯ の音階に入る。白い鍵盤の所は、テープのように半音だけ移すと G♭ の長音階に入る (ト長調は半音下げ、ヘ長調・ハ長調は半音上げ)。
      終わりの変ロ長調の響きは、4 半音下げると G♭ の長調の和音になる (眠りの終わりなので、ゆっくり低く)。
      それでも残る音階の外の音は、音階のふるい (scala.py; 外の音の高さだけを 18 dB 下げる) で落とす。鍵盤も、その所の音階のふるいに通す。鍵盤は速さも高さもそのまま
    「薬剤の調合」: 量る (音名ごとのエネルギー)、ふるう、決まった比で混ぜる (tablet117 が 4、鍵盤が 1 = 6 dB。約 8 秒の窓ごとに量って、鍵盤のつまみを決める: KN = 量った結果)、確かめる
  置き方: tablet117 は 2 小節から。鍵盤は、CCCXII の並び (A〜E を録った順に) を、tablet117 に対して 1 秒ずつ動かして測った。濁りの少ない位置は、鍵盤の並びを 86 秒早めた所
    (ふるいに通した録音どうしの指数 0.25; 8 秒ごとで 0.34 を超える窓は 201 個のうち 18 個)。この位置だと、鍵盤 A の初めの 93 秒は曲の前に出るので、使わない (A は、録音の 93.0 秒の句の頭から入る)。
    終わりは、tablet117 の最後の響きと、鍵盤 E の消え際が重なる
  使い方: python compose_tablet315.py <wav のフォルダ> <chords315.json (analyze_chords.py の出力)> [score_tablet315.json]
    wav のフォルダ:
      20261107_117000.wav = tablet117.mp4 の音 (ffmpeg -i tablet117.mp4 -vn -ac 2 -ar 44100)。和音の読み取りと画面の波形に使う
      20261107_117001.wav = python scala.py 20261107_117000.wav 20261107_117001.wav 2,4,7,9,11 18   (そのままの高さで A♯ の短音階に: 外 = レ・ミ・ソ・ラ・シ)
      20261107_117002.wav = python scala.py 20261107_117000.wav 20261107_117002.wav 1,3,5,8,10 18   (半音下げると G♭ の長音階に: 元の高さでは、ト長調の外の 5 つ)
      20261107_117003.wav = python scala.py 20261107_117000.wav 20261107_117003.wav 1,3,6,8,11 18   (半音上げると G♭ の長音階に: 元の高さでは、ヘ長調の外の 5 つ)
      20261107_117004.wav = python scala.py 20261107_117000.wav 20261107_117004.wav 1,4,6,8,11 18   (4 半音下げると G♭ の長音階に: 元の高さでは、変ロ長調の外の 5 つ)
      12/01 の鍵盤 A〜E (CCCXII・CCCXIV と同じ wav): 録音のまま 20261201_054211・054655・054927・055230・055401、G♭ のふるい 054212・054656・055231・055402、A♯ のふるい 054657・054929・055232
      新しく: 20261201_054213.wav = scala.py 054211 → 2,4,7,9,11 (A を A♯ に)、20261201_054928.wav = scala.py 054927 → 0,2,4,7,9 (C を G♭ に)、20261201_055403.wav = scala.py 055401 → 2,4,7,9,11 (E を A♯ に)
"""
import sys, os, json, math
import numpy as np
WDIR, CHP = os.path.abspath(sys.argv[1]), sys.argv[2]; OUT = sys.argv[3] if len(sys.argv) > 3 else 'score_tablet315.json'
E = lambda k, v: float(os.environ.get(k, v))
G117 = E('G117', '0.30')                                    # 表の tablet117 の音量 (曲の平均が、これまでの曲と同じ −22 dB のあたりになる量)
GK = E('GK', '0.18')                                        # 鍵盤のつまみの基準 (これに、窓ごとの量 KN を掛ける)
RATIO = E('RATIO', '6.0')                                   # 調合の比: tablet117 は鍵盤より 6 dB 大きい (エネルギーで 4 対 1)
SOLO = E('SOLO', '3.0')
XF = E('XF', '2.5')                                         # 窓の境目で、つまみを動かす時間 (秒; 境目をまたいで)。鍵盤のふるいを入れ替える時も同じ
FIXPEAK = E('FIXPEAK', '1.00')                              # 仕上げの基準 (linear_master; 山 × 1.2515 ÷ FIXPEAK が 1 を超えないこと)
sys.argv = [sys.argv[0], '/dev/null']
from compose import *
import compose
CH = json.load(open(CHP))
BANKP = os.path.join(os.path.dirname(os.path.abspath(OUT)), 'bank_empty.json')         # サンプラーの音は使わない (録音だけ) ので、空の bank
json.dump({'recordings': {}, 'samples': []}, open(BANKP, 'w'))
R117 = '20261107_117000'                                    # tablet117 の音 (そのまま; 和音の読み取りと画面の波形用)
RT = ['20261107_117001', '20261107_117002', '20261107_117003', '20261107_117004']      # ふるいに通した tablet117: そのままで A♯ / 半音下げて G♭ / 半音上げて G♭ / 4 半音下げて G♭
# synth は、wav ごとに全体の rms をそろえる。ふるいに通した写しは、そのままより小さい (帯域 60 Hz〜8 kHz の rms の比を測った) ので、その分を掛けて、元の大きさの関係に戻す
CF = {RT[0]: 0.8391, RT[1]: 0.6725, RT[2]: 0.7907, RT[3]: 0.8021}
RK = ['20261201_054211', '20261201_054655', '20261201_054927', '20261201_055230', '20261201_055401']       # 12/01 の鍵盤 A〜E (録った順; 録音のまま)
RG = ['20261201_054212', '20261201_054656', '20261201_054928', '20261201_055231', '20261201_055402']       # G♭ の長音階のふるいに通したもの
RA = ['20261201_054213', '20261201_054657', '20261201_054929', '20261201_055232', '20261201_055403']       # A♯ の短音階のふるいに通したもの
KNAME = ['05:42', '05:46', '05:49', '05:52', '05:54']; KLEN = [281.1, 145.2, 180.9, 89.0, 216.9]     # 録音の長さ (秒)
BPM = 60
RATE = lambda semis: 2 ** (semis / 12.0)
COL117, COLK = (170, 225, 190), (150, 195, 240)
T0 = 8.0                                        # tablet117 が始まる、曲の秒 (2 小節)。初めの 2 小節は無音
KSHIFT = E('KSHIFT', '86.0')                    # 鍵盤の並び (CCCXII: 3.5 / 285.0 / 430.5 / 606.0 / 695.0 秒) を、これだけ早める
K0 = [k - KSHIFT for k in (3.5, 285.0, 430.5, 606.0, 695.0)]
A_ON = 92.8                                     # 鍵盤 A は、録音の 93.0 秒の句の頭から (その手前の 2 秒は無音)
E_FOUT = 7.5                                    # 鍵盤 E は鳴っているまま録音が切れるので、終わりの 7.5 秒で消す
# tablet117 の区間 (元の始まり, 終わり, 移す半音, 使う写し, 音階): 黒い鍵盤の所はそのまま (A♯)、白い鍵盤の所は半音移す (G♭)。区間の間は 0.7 秒の息つぎ
END117 = 778.0
SEG = [(0.0, 39.0, 0, RT[0], 'A'), (39.7, 92.3, 1, RT[2], 'G'), (93.0, 206.3, 0, RT[0], 'A'), (207.0, 288.3, -1, RT[1], 'G'), (289.0, 299.4, 0, RT[0], 'A'), (300.1, 321.0, -1, RT[1], 'G'),
       (321.7, 469.8, 0, RT[0], 'A'), (470.5, 540.5, -1, RT[1], 'G'), (541.2, 682.5, 0, RT[0], 'A'), (683.2, END117, -4, RT[3], 'G')]
GAP = 0.7
# tablet117 のつまみ (元の秒, 倍率, 動かす時間): 小さい所を上げ、大きい所を下げる (元の曲は、静かな出だしから山まで 20 dB、眠りの段はさらに小さい。鍵盤と 4 対 1 で混ぜられる幅に寄せる。眠りへ小さくなる形は残す)
M117 = [(-100.0, 2.5, 3.0), (7.0, 1.6, 2.0), (16.0, 1.4, 3.0), (40.0, 1.12, 3.0), (76.0, 0.71, 4.0), (103.0, 1.0, 3.0), (116.0, 0.71, 3.0), (142.0, 1.25, 2.0), (164.0, 1.0, 3.0), (184.0, 0.75, 2.0), (190.0, 0.56, 1.5), (195.5, 0.75, 1.5), (204.0, 1.0, 2.0),
        (272.0, 0.8, 2.0), (278.5, 1.0, 2.0), (311.0, 1.4, 3.0), (340.0, 1.0, 4.0), (366.5, 0.71, 1.5), (372.5, 1.0, 1.5), (400.0, 0.8, 3.0), (436.0, 1.0, 3.0), (456.5, 0.71, 1.5), (466.0, 1.4, 2.0), (480.0, 1.0, 3.0), (534.0, 2.5, 3.0), (560.0, 2.0, 3.0), (588.0, 1.4, 3.0), (600.0, 1.12, 3.0), (668.0, 1.6, 3.0)]
M117 = json.loads(os.environ.get('M117', json.dumps(M117)))
# 鍵盤のつまみ: 録音ごとに、時間の順 (約 8 秒の窓ごと)。量った結果
#   (すべて 1 で書き出して量り、合うまでくり返した。上げるのは +6 dB まで、下げるのは −12 dB まで)
KN = json.loads(os.environ.get('KN', '{"KA":[0.646,0.864,1.368,0.84,1.271,0.612,0.479,0.926,1.966,0.644,1.217,1.633,0.982,0.646,0.954,1.328,1.103,1.418,0.463,0.613,0.767,0.884,0.605,1.171],"KB":[2.0,1.972,1.167,0.749,1.654,1.056,0.756,0.949,1.003,0.866,0.662,1.035,1.217,1.056,0.771,1.343,0.405,0.49],"KC":[1.674,0.94,1.119,0.803,0.96,0.952,1.163,1.958,1.232,1.406,0.986,1.691,1.131,0.874,1.046,0.959,0.757,0.356,0.77,1.419,0.762,0.439,0.722],"KD":[2.0,2.0,0.398,1.036,0.639,0.25,0.315,0.25,0.512,0.492,0.499,0.617],"KE":[1.55,1.153,1.001,1.737,0.675,0.961,0.79,1.132,0.777,0.724,0.299,0.36,0.283,0.471,0.369,0.407,1.815,0.473,0.29,0.561,0.64,0.25,0.25,0.25,0.256,0.25]}'))
HUSH = E('HUSH', '0.5')                         # 息をひそめる窓 (KHUSH): 量った量の半分に決める
# 鍵盤が息をひそめる所 (録音ごとの、録音の秒; 窓のまん中がこの中にある窓): ふるいの後も、音階の中の隣り合う音が 4 秒より長く重なる所
KHUSH = json.loads(os.environ.get('KHUSH', '{"KA":[[155.0,163.4],[171.8,188.0],[250.1,257.8]],"KB":[[0.0,6.3]],"KC":[[56.3,72.4],[88.5,96.5]],"KD":[[14.5,21.7]],"KE":[[8.1,16.2],[24.3,48.6],[129.1,137.0]]}'))
mmss = lambda t: '%d:%02d' % (int(round(t)) // 60, int(round(t)) % 60)
def play(rid, beat, gain, semis, off, dur, lane, color, tag, grp, fin=None, fout=None):
    return dict(rid=rid, beat=beat, gain=gain, semis=semis, off=off, dur=dur, lane=lane, color=color, tag=tag, grp=grp, fin=fin, fout=fout, env=None)
def shade(rid, out):
    """画面の波形: 包絡に、つまみの動きを掛けておく"""
    c = CH[rid]; env = np.asarray(c['env']); t = np.arange(len(env)) * c.get('env_dt', 0.05); gg = np.full(len(env), out[0]['gain'])
    for k in range(1, len(out)):
        a0, a1 = out[k - 1]['gain'], out[k]['gain']; gg = np.where(t >= out[k]['off'], a0 + (a1 - a0) * np.clip((t - out[k]['off']) / max(out[k]['fin'], 1e-6), 0.0, 1.0), gg)
    envp = [round(float(v), 4) for v in env * gg / max(q['gain'] for q in out)]
    for q in out: q['env'] = envp
    return out
TTAG = {('A', 0): 'tablet117 — そのままの高さ (A♯ の音階)。tablet117 が 4、鍵盤が 1', ('G', 1): 'tablet117 — 白い鍵盤の所: 半音上げて (G♭ の音階)', ('G', -1): 'tablet117 — 白い鍵盤の所: 半音下げて (G♭ の音階)',
        ('G', -4): 'tablet117 — 終わりの響き: 4 半音下げて (G♭ の音階)'}
def tape(T_head):
    """tablet117 を、初めから終わりまで 1 回。区間ごとに、速さ (半音) と、使う写し (ふるい) を変える。区間の間 (GAP 秒) は鳴らない。つまみ M117 は、同じ写しどうしのクロスフェードで動かす。
    返すのは (段の並び, 区間ごとの (曲の始まり, 終わり, 半音, 元の始まり, 終わり, 音階))"""
    out = []; log = []; t = T_head; n = len(SEG)
    for k, (a, b, s, rid, tg) in enumerate(SEG):
        r = RATE(s); te_seg = t + (b - a) / r; fi = 1.0; fo = 4.0 if k == n - 1 else 1.2
        start = [m for ms, m, xf in M117 if (ms - a) / r < 3.0 * xf][-1]              # 区間の頭に近すぎるつまみは、頭から掛ける。終わりに近すぎるつまみは、次の区間の頭から
        pts = [(t, start, fi)] + [(t + (ms - a) / r, m, xf) for ms, m, xf in M117 if (ms - a) / r >= 3.0 * xf and (b - ms) / r >= 3.0 * xf]
        tag = TTAG[(tg, s)]
        for j, (ta, mm, xf) in enumerate(pts):
            nxt = pts[j + 1] if j + 1 < len(pts) else None; te = (nxt[0] + nxt[2]) if nxt else te_seg; fo_ = nxt[2] if nxt else fo
            assert xf <= (te - ta) / 3 + 1e-6 and fo_ <= (te - ta) / 2 + 1e-6, ('fade', k, j, ta, te, xf, fo_)          # synth は、入りを長さの 1/3、消えを 1/2 までに切る: 切られないこと
            out.append(play(rid, ta, G117 * CF[rid] * mm, s, a + (ta - t) * r, (te - ta) * r, k % 2, COL117, tag if j == 0 else '', 'T117', fin=xf * r, fout=fo_ * r))
        log.append((t, te_seg, s, a, b, tg)); t = te_seg + GAP
    return shade(R117, out), log
def windows(a, b):
    """tablet117 と混ぜる所 (録音の a〜b 秒) を、約 8 秒の窓に分ける (同じ長さ; 5 秒より短くしない)"""
    n = max(1, int(round((b - a) / 8.0)))
    while n > 1 and (b - a) / n < 5.0: n -= 1
    return [(a + (b - a) * j / n, a + (b - a) * (j + 1) / n) for j in range(n)]
def chain(k, parts, fin0, foutN):
    """鍵盤 k の録音を、時間の順に並べた区切り parts = [(録音の始まり, 終わり, 使う wav, 種類 (pair = tablet117 と混ぜる), 画面に出す名前)] でつなぐ。
    pair は約 8 秒の窓に分ける。区切りと窓の境目では、境目をまたいで XF 秒のクロスフェード (つまみを動かす・wav を入れ替える)。
    返すのは (段の並び, 窓ごとの [段の名前, 曲の始まり, 終わり, 量る所の始まり, 終わり, 量, 種類 (pair・fixed = 息をひそめる窓), 比 dB])"""
    name = 'K' + 'ABCDE'[k]; pl = []
    for a, b, rid, kind, tag in parts:
        ws = windows(a, b) if kind == 'pair' else [(a, b)]
        for j, (wa, wb) in enumerate(ws): pl.append([wa, wb, rid, 'pair' if kind == 'pair1' else kind, tag if j == 0 else ''])          # pair1 = 混ぜる所だが、窓に分けない
    kn = list((KN or {}).get(name) or [1.0] * len(pl)); assert len(kn) == len(pl), (name, len(kn), len(pl)); out = []; wins = []; n = len(pl)
    for j, p in enumerate(pl):
        if p[3] == 'pair' and HUSH < 1.0 and any(ha <= (p[0] + p[1]) / 2 < hb for ha, hb in KHUSH.get(name, [])): p[3] = 'fixed'; kn[j] = kn[j] * HUSH
    for j, (a, b, rid, kind, tag) in enumerate(pl):
        s = a if j == 0 else a - XF / 2; e = b if j == n - 1 else b + XF / 2; fi = fin0 if j == 0 else XF; fo = foutN if j == n - 1 else XF
        assert fi <= (e - s) / 3 + 1e-6 and fo <= (e - s) / 2 + 1e-6, ('fade', name, j, s, e, fi, fo)
        out.append(play(rid, K0[k] + s, GK * kn[j], 0, s, e - s, 3 + k % 2, COLK, tag, name, fin=fi, fout=fo))
        b0 = a + (fi if j == 0 else XF / 2 if kind != 'pair' else 0.0); b1 = b - (fo if j == n - 1 else XF / 2 if kind != 'pair' else 0.0)
        wins.append([name, round(K0[k] + a, 3), round(K0[k] + b, 3), round(K0[k] + b0, 3), round(K0[k] + b1, 3), kn[j], kind, SOLO if kind == 'solo' else RATIO])
    return shade(RK[k], out), wins

# 表: tablet117 (10 区間)
TL, LOG = tape(T0)
TEND = LOG[-1][1]
# 音階の入れ替わり (曲の秒): 息つぎのまん中
BND = [T0] + [(LOG[i][1] + LOG[i + 1][0]) / 2 for i in range(len(LOG) - 1)] + [1e9]
SPANS = [(BND[i], BND[i + 1], LOG[i][5]) for i in range(len(LOG))]
# 裏: 12/01 の鍵盤 5 つ。どこも tablet117 と混ぜるので、その所の音階のふるいに通したものを使う
TP = '12/01 %s の鍵盤 — 土台 (%s のふるいを通して)'
PARTS = []
for k in range(5):
    ka, kb = (A_ON if k == 0 else 0.0), KLEN[k]; ps = []
    for a, b, tg in SPANS:
        la, lb = max(a - K0[k], ka), min(b - K0[k], kb)
        if lb - la > 0.0: ps.append([la, lb, (RG if tg == 'G' else RA)[k], 'pair', TP % (KNAME[k], 'G♭' if tg == 'G' else 'A♯')])
    j = 0
    while j < len(ps):                          # 6 秒より短い切れ端は、隣に付ける (ふるいは隣のもの)
        if ps[j][1] - ps[j][0] < 6.0 and len(ps) > 1:
            if j == 0: ps[1][0] = ps[0][0]; ps.pop(0)
            else: ps[j - 1][1] = ps[j][1]; ps.pop(j)
        else: j += 1
    if k == 4:                                  # 鍵盤 E の最後の 16 秒は 1 つの窓 (終わりの 7.5 秒で消すので)
        assert ps[-1][1] - ps[-1][0] > 24.0; ps.append([kb - 16.0, kb, ps[-1][2], 'pair1', '']); ps[-2][1] = kb - 16.0
    seen = set()
    for p in ps:
        if p[4] in seen: p[4] = ''
        seen.add(p[4])
    PARTS.append([tuple(p) for p in ps])
KL = []; WINS = []
for k in range(5):
    cl, ws = chain(k, PARTS[k], 0.2 if k == 0 else 0.5, E_FOUT if k == 4 else 1.5); KL.append(cl); WINS += ws
PLAYS = TL + [p for kl in KL for p in kl]
KON = K0[0] + A_ON + 0.2; KEND = K0[4] + KLEN[4]; END = max(TEND, KEND)
TOTAL = int(E('TOTAL', str(int(math.ceil((END + 4.0) / 4.0)))))
bar = lambda t: int(t // 4)
SB = [0] + [bar(LOG[i][0]) for i in (1, 2, 3, 6, 7, 8, 9)]
# 和音の表示: tablet117 の読み取りを、移した分だけ動かす (♭ で書く)
FLAT = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B']
def tr(name, semis):
    root = name[:2] if name[1:2] in ('#', 'b') else name[:1]; return FLAT[(PC[root] + semis) % 12] + name[len(root):]
def harm_at(q):
    c = CH[R117]
    for ma, mb, s, a, b, tg in LOG:
        if ma <= q < mb + GAP: return tr(c['chords'][min(int((a + min(q - ma, mb - ma) * RATE(s)) / c['win']), len(c['chords']) - 1)], s)
    for k in range(5):
        if K0[k] <= q < K0[k] + KLEN[k]:
            ck = CH[RK[k]]; return tr(ck['chords'][min(int(max(q - K0[k], 0.0) / ck['win']), len(ck['chords']) - 1)], 0)
    return 'Bbm'
extras = []
def add(v, beat, dbeats, m, gain, label=None, **kw): extras.append(dict(v=v, beat=round(beat, 4), dbeats=round(dbeats, 4), m=int(m), gain=round(gain, 4), label=label, **kw))

def build():
    P_ = Piece(TOTAL)
    for q in range(TOTAL * BPB): P_.harm[q] = harm_at(q)
    for k in range(TOTAL): P_.tempo[k] = BPM; P_.dyn[k] = 0.5
    for v in VOICES: P_.rest_bars(v, 0, TOTAL)
    L = LOG
    P_.section(SB[0], 'I. Rilassamento — tablet117 に、12/01 の鍵盤 (♩=60)', '初めの 2 小節は無音。2 小節から tablet117 (そのままの高さ = A♯ の音階)。%s から 12/01 の鍵盤が土台に。tablet117 が 4、鍵盤が 1' % mmss(KON))
    P_.section(SB[1], 'II. In Sol bemolle — 白い鍵盤の所を、半音上げて', '%s から、tablet117 を半音上げる。白い鍵盤の所が、G♭ の音階に入る。鍵盤は G♭ のふるいを通して' % mmss(L[1][0]))
    P_.section(SB[2], 'III. In La diesis — 黒い鍵盤の所は、そのまま', '%s から、そのままの高さ (A♯ の音階)。山を越えて、暖まりの段の初めまで' % mmss(L[2][0]))
    P_.section(SB[3], 'IV. Calore — 白い鍵盤の所を、半音下げて', '%s から、tablet117 を半音下げる (G♭ の音階)。途中の 10 秒 (%s から) だけ、そのままの高さに戻る' % (mmss(L[3][0]), mmss(L[4][0])))
    P_.section(SB[4], 'V. Raffreddamento — そのまま', '%s から、冷えの段 (ヘ短調)。そのままの高さで、A♯ の音階に入る' % mmss(L[6][0]))
    P_.section(SB[5], 'VI. In Sol bemolle — 白い鍵盤の所を、半音下げて', '%s から、もう一度、半音下げる (G♭ の音階)' % mmss(L[7][0]))
    P_.section(SB[6], 'VII. Sonno — そのまま', '%s から、眠りの段。そのままの高さ (A♯ の音階)' % mmss(L[8][0]))
    P_.section(SB[7], 'VIII. In Sol bemolle — 終わりの響き', '%s から、終わりの響きを 4 半音下げる (変ロ長調の和音が、G♭ の長調の和音に)。ゆっくり低くなって消える。鍵盤は %s に終わる' % (mmss(L[9][0]), mmss(KEND)))
    return P_

def post(P_, events, ex):
    for p in PLAYS:
        rid, sm, off, dur = p['rid'], p['semis'], p['off'], p['dur']; c = CH.get(rid, {}); r = RATE(sm)
        kw = dict(lane=p['lane'], color=list(p['color']), env=p['env'] or c.get('env'), env_dt=c.get('env_dt', 0.05) / r, env_off=off / r, env_faded=bool(p['env']))
        add('REC', p['beat'], dur / r * BPM / 60.0, 0, p['gain'], None, src=os.path.join(WDIR, rid + '.wav'), off=off, fin=p['fin'], fout=p['fout'], semis=sm, rid=rid + '.wav', tag=p['tag'], grp=p['grp'], **kw)   # どれも、これまでのテープと同じ重ね方。テープの移調は速さごと

SNAME = {('A', 0): 'そのまま (A♯)', ('G', 1): '半音上げ (G♭)', ('G', -1): '半音下げ (G♭)', ('G', -4): '4 半音下げ (G♭)'}
SEC = [['%d %s 元の %d〜%d 秒' % (i + 1, SNAME[(l[5], l[2])], l[3], l[4]), max(l[0], KON) if i == 0 else l[0], l[1]] for i, l in enumerate(LOG)] + [['  tablet117 だけ (出だし)', T0, KON], ['  終わりの 30 秒', TEND - 30, TEND], ['  鍵盤 E の消え際', TEND, KEND]]
SA = [[max(l[0], KON), l[1]] for l in LOG if l[5] == 'A']; SG = [[l[0], l[1]] for l in LOG if l[5] == 'G']
META = {'style': 'recsampler', 'bank': BANKP, 'rec_lanes': True, 'legend': [], 'vname': {}, 'reverb': [8.0, 2.0, 0.4], 'linear_master': True, 'fixed_peak': FIXPEAK,
        'title': 'Requiem BADA — CCCXV · Ninna nanna, in due scale',
        'subtitle': 'tablet117 に 12/01 の鍵盤を調合: A♯ の音階と G♭ の音階。♩=60',
        'footer': ['tablet117 (眠りへの曲) が表で、初めから終わりまで鳴る。黒い鍵盤の所はそのまま (A♯ の音階)。白い鍵盤の所は、テープのように半音だけ移す (G♭ の音階)。',
                   '比: tablet117 が 4、12/01 の鍵盤が 1。約 8 秒ごとに量って、鍵盤のつまみを決める。どちらも、その所の音階のふるいに通す (音階の外の音を 18 dB 下げる)。',
                   '鍵盤は速さも高さもそのまま。楽器は何も加えない。これは音楽で、薬ではない。%d 小節。' % TOTAL],
        'dose': {'ratio_db': RATIO, 'solo_db': SOLO, 'xf': XF, 'hush': HUSH, 'lo': 0.25, 'hi': 2.0, 'kstems': ['KA', 'KB', 'KC', 'KD', 'KE'], 'tstems': ['T117'], 'end': END, 'tapes': [[l[0], l[1]] for l in LOG],
                 'pairspans': [[max(l[0], KON), min(l[1], KEND)] for l in LOG], 'windows': WINS, 'sections': SEC, 'k0': K0, 'klen': KLEN, 'log': [list(l) for l in LOG],
                 'views': [['初め', 6, 30]] + [['境目 %d' % (i + 1), int(LOG[i][1] - 6), int(LOG[i + 1][0] + 7)] for i in range(len(LOG) - 1)] + [['終わり', int(TEND - 28), int(END + 6)]],
                 'profiles': [['tablet117 (そのままの所; A♯ のふるい)', 'tape', SA], ['tablet117 (移した所; G♭ のふるい)', 'tape', SG], ['鍵盤 (A♯ のふるい)', 'keys', SA], ['鍵盤 (G♭ のふるい)', 'keys', SG],
                              ['A♯ の所の曲の全部', 'mix', SA], ['G♭ の所の曲の全部', 'mix', SG], ['曲の全部', 'mix', [[T0, END]]]]}}

if __name__ == '__main__':
    compose.main(OUT, seed=315, bpm=BPM, builder=build, meta=META, extras=extras, post=post)
    d = json.load(open(OUT))
    h, rem = divmod(int(round(d['duration'])) + 7, 60); d['meta']['subtitle'] += '、%d 分 %d 秒' % (h, rem); json.dump(d, open(OUT, 'w'), ensure_ascii=False)
    print('bars', d['nbars'], 'duration %.0f s' % d['duration'], 'extras', len(d['extras']), 'fixed_peak', d['meta'].get('fixed_peak'),
          '| tablet117 %.2f〜%.2f | 鍵盤 %s | 段落 %s' % (T0, TEND, ' '.join('%s %.1f〜%.1f' % ('ABCDE'[k], K0[k] + (A_ON if k == 0 else 0.0), K0[k] + KLEN[k]) for k in range(5)), SB))
    for i, (ma, mb, s, a, b, tg) in enumerate(LOG): print('  区間 %2d 曲の %7.2f〜%7.2f 秒 (%s〜%s): %+d 半音 (%s)、元の %6.1f〜%6.1f 秒' % (i + 1, ma, mb, mmss(ma), mmss(mb), s, 'G♭' if tg == 'G' else 'A♯', a, b))
    for k in range(5): print('  鍵盤 %s: %s' % ('ABCDE'[k], ' / '.join('%.1f〜%.1f %s%s' % (K0[k] + p[0], K0[k] + p[1], 'G♭' if p[2] == RG[k] else 'A♯', ' (1 窓)' if p[3] == 'pair1' else '') for p in PARTS[k])))
    print('窓の数: ' + ' '.join('%s %d' % (n, sum(w[0] == n for w in WINS)) for n in ('KA', 'KB', 'KC', 'KD', 'KE')) + ' | pair %d、fixed %d: %s' % (sum(w[6] == 'pair' for w in WINS), sum(w[6] == 'fixed' for w in WINS), ' '.join('%s %.1f〜%.1f' % (w[0], w[1], w[2]) for w in WINS if w[6] == 'fixed')))
    for k, e in enumerate(d['extras']):
        if e['grp'].startswith('T') or e['tag']: print('  %3d %7.2f - %7.2f s  gain %.3f  semis %+d  off %6.2f  fin %.2f fout %.2f  lane %d  %-4s %s' % (k, e['t'], e['t'] + e['d'], e['gain'], e['semis'], e['off'], e['fin'] or 0, e['fout'] or 0, e['lane'], e['grp'], e['tag']))
