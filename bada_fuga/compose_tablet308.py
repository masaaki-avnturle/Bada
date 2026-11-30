#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Requiem BADA — Tablet Sessions CCCVIII · Requiem verso, a cucchiaiate (裏返しのレクイエムに、声をひとさじずつ — tablet307 に tablet209 の声を、料理のように混ぜる)
  届いたもの: `tablet209_voce_sola.mp3` (前に tablet209 から取り出した光輪様の声) と `tablet307.mp4` (CCCVII)。どちらも前のものと同じファイル。依頼は「料理みたいに混ぜてください」
  読み方 (こちらの判断): これまでの「重ねて」(CCCV・CCCVI) は、声を 1 回、曲の前半の上に載せた。「料理みたいに混ぜる」は、上に載せずに、全体へ行き渡らせること、と読んだ:
    切る:               声を、息つぎの所で 12 に切り分ける (言葉の途中では切らない。声の高さも速さも音色もそのまま、話の順もそのまま)
    数回に分けて加える: 20 小節 (80 秒) ごとに 1 さじずつ。4 小節から 224 小節まで、曲の初めから終わりまで同じ間隔で
    混ぜ込む:           曲は止めない。声の間だけ、曲の全体 (テープも鍵盤も同じだけ) を少し下げる。下げる量は、さじごとに測って決める:
                        声が曲より、さじの平均で 5 dB、4 秒ごとに見ても 2 dB 大きくなる所まで (全部の帯域でも、言葉の帯域 300 Hz〜3.4 kHz でも)。曲がもう静かな所では下げない。
                        重ねた時 (CCCV 9 dB・CCCVI 8 dB) より、声は曲の近くにいる
    なじませる:         声と同じ音を、曲と同じ広間の響きにだけ薄く送る (切り口が、曲の響きの中へ消える)
    味をそろえる:       どのさじも同じ音量に (静かな話し始めのさじは持ち上げる)
  曲は CCCVII と同じ: 12/01 の鍵盤 5 つが土台、tablet89 → トラック 18 → トラック 8 が表 (G♭ の音階へ移して)。声の間のつまみのほかは変えない
  つまみの動かし方: 録音ごとに、元のつまみ (CCCVII) と声の間のつまみを掛け合わせて、1 つのつまみにする。動きは、同じ録音どうしのクロスフェードで作る
  使い方: python compose_tablet308.py <wav のフォルダ (CCCVII の 8 つ + 20261107_209000.wav = tablet209 の声)> <chords308.json (analyze_chords.py の出力)> [score_tablet308.json]
"""
import sys, os, json, math
import numpy as np
WDIR, CHP = os.path.abspath(sys.argv[1]), sys.argv[2]; OUT = sys.argv[3] if len(sys.argv) > 3 else 'score_tablet308.json'
E = lambda k, v: float(os.environ.get(k, v))
G89, G18, G8 = E('G89', '0.33'), E('G18', '0.33'), E('G8', '0.33')      # 表のテープの音量 (CCCVII と同じ)
GK = E('GK', '0.18')                                        # 土台の鍵盤の音量 (CCCVII と同じ)
DIPK, RAMP = E('DIPK', '0.2'), E('RAMP', '1.5')             # 鍵盤が息をひそめる時のつまみ / 動かす時間 (CCCVII と同じ)
SOLO, SOLO_X = E('SOLO', '1.5'), E('SOLO_X', '8.0')         # 終わりに鍵盤だけになる所のつまみ / 動かす時間 (CCCVII と同じ)
GV = E('GV', '1.13')                                        # 声の音量 (どのさじも −20 dB になる所)
HALO = E('HALO', '0.125')                                   # 声と同じ音を、広間の響きにだけ送る量 (乾いた声より 10 dB 小さい響きになる; CCCV と同じ)
RD, RU = E('RD', '2.0'), E('RU', '3.0')                     # 声の前に曲を下げる時間 (言葉の前の 2 秒) / 声の後に戻す時間 (言葉の後の 3 秒)
FIXPEAK = E('FIXPEAK', '1.00')                              # 仕上げの基準 (linear_master; 山が 1 を超えないこと)
sys.argv = [sys.argv[0], '/dev/null']
from compose import *
import compose
CH = json.load(open(CHP))
BANKP = os.path.join(os.path.dirname(os.path.abspath(OUT)), 'bank_empty.json')         # サンプラーの音は使わない (録音だけ) ので、空の bank
json.dump({'recordings': {}, 'samples': []}, open(BANKP, 'w'))
RV, R89, R18, R8 = '20261107_209000', '20261107_089000', '20261107_180000', '20261107_080000'
RK = ['20261201_054211', '20261201_054655', '20261201_054927', '20261201_055230', '20261201_055401']       # 12/01 の鍵盤 A〜E (録った順)
KNAME = ['05:42', '05:46', '05:49', '05:52', '05:54']; KLEN = [281.1, 145.2, 180.9, 89.0, 216.9]     # 録音の長さ (秒)
BPM = 60
RATE = lambda semis: 2 ** (semis / 12.0)
COLV, COL89, COL18, COL8, COLK = (255, 214, 150), (200, 180, 240), (245, 190, 170), (250, 235, 190), (150, 195, 240)

# 声の 12 さじ: (声の録音の秒: 言葉の始まり, 言葉の終わり, 次の言葉までの間, そのさじの音量 dB (録音の全体を 0 として))。
#   切れ目は、同じ言葉を話す響きの無い声 (tablet233 の声) が −38 dB を下回る間。tablet209 の声は、その声より 0.015 秒遅い
SPOON = [(5.42, 23.38, 0.48, -5.33), (23.86, 39.77, 0.42, -3.79), (40.20, 49.41, 1.60, -2.33), (51.02, 70.59, 0.58, -2.60), (71.17, 81.59, 0.94, -0.79), (82.53, 101.52, 0.66, 2.03),
         (102.17, 122.44, 0.32, 1.86), (122.76, 145.49, 0.52, 1.50), (146.01, 166.61, 0.58, 2.05), (167.19, 179.22, 0.46, 1.84), (179.67, 190.61, 1.22, 0.63), (191.83, 195.72, None, -0.79)]
VB0, VSTEP = 4, 20                              # 1 さじ目は 4 小節 (tablet89 の主題が始まる所) から。その後は 20 小節 (80 秒) ごと
V_PRE, V_FIN, V_FOUT, V_LEN = 0.30, 0.25, 1.2, 199.0        # 言葉の 0.3 秒前から入れる / 入りのフェード / 切り口のフェード (次の言葉までの間; 長くても 1.2 秒) / 最後のさじは録音の終わり (自分の響きが消える所) まで
# 声の間に曲を下げる量 (dB; さじごとに、段の音で測って決めた: 声が曲より、さじの平均で 5 dB 以上、4 秒ごとに見ても 2 dB 以上)。0 は下げない (2 さじ目: フーガの入りで、曲がもう静か)
DUCK = [float(x) for x in os.environ.get('DUCK', '3.9,0,5.4,5.8,6.5,4.4,1.1,4.7,5.0,5.0,3.9,6.3').split(',')]
VSPAN = [((VB0 + VSTEP * k) * 4.0, (VB0 + VSTEP * k) * 4.0 + (we - on)) for k, (on, we, gap, lev) in enumerate(SPOON)]        # 言葉が鳴っている所 (曲の秒)

# 曲 (ここから「土台の鍵盤」まで、CCCVII と同じ値)
S89, S18, S8 = 1, 1, -6                         # tablet89 +1 (1.059 倍速)、トラック 18 +1、トラック 8 −6 (0.707 倍速)
T89, T18, T8 = 8.0, 376.0, 512.0                # 始まり (曲の秒)
END89, END18, END8 = 391.0, 143.5, 241.0        # テープの元の、使う終わり
T89_END, T18_END, T8_END = T89 + END89 / RATE(S89), T18 + END18 / RATE(S18), T8 + END8 / RATE(S8)      # 377.05 / 511.45 / 852.82
SEC89 = [(96.0, 1.0, 'II. Fuga'), (160.0, 1.0, 'III. Requiem'), (256.0, 1.0, 'IV. Fuga'), (320.0, 0.8, 'V. Stretto'), (368.0, 1.0, 'Amen')]   # tablet89 の中の段落 (元の秒, その所のつまみ, 名前)
M89_0 = E('M89_0', '2.2')
M89 = [(6.5, 1.0, 1.5), (222.0, 0.88, 4.0), (254.0, 1.0, 1.5), (316.0, 0.8, 3.0), (366.0, 1.0, 1.5)]   # テープのつまみ (テープの元の秒, 倍率, 動かす時間)
M18_0 = 1.0
M18 = [(24.0, 0.75, 2.0), (50.0, 1.0, 2.0), (53.0, 1.3, 2.0), (68.0, 1.0, 3.0)]
M8_0 = E('M8_0', '1.5')
M8 = [(28.0, 1.0, 12.0), (136.0, 0.8, 4.0)]
K0 = [18.0, 299.5, 445.0, 626.0, 715.0]         # 土台の鍵盤の始まり (曲の秒)
DIPS = [[(4, 16), (24, 26), (34, 46), (50, 56), (68, 72), (80, 94), (98, 106), (114, 118), (146, 150), (164, 176), (180, 182), (186, 192), (206, 208), (212, 214), (230, 234)],
        [(8, 16), (20, 22), (28, 34), (44, 54), (76, 82), (86, 90), (108, 114), (120, 124), (138, 142)],
        [(0, 22), (66, 69), (95, 99), (154, 158)],
        [(6, 10), (18, 24), (32, 36), (50, 54), (66, 68), (74, 78)],
        [(2, 38), (42, 48), (55, 59), (82, 86), (112, 120)]]                      # 鍵盤が息をひそめる所 (録音の秒)
E_SOLO, E_FOUT = 122.0, 8.0
SB = [0, 25, 40, 62, 78, 89, 94, 128, 213]      # 段落の始まり (小節)
TOTAL = int(E('TOTAL', '235'))
mmss = lambda t: '%d:%02d' % (int(round(t)) // 60, int(round(t)) % 60)
LOG = []

def play(rid, beat, gain, semis, off, dur, lane, color, tag, grp, fin=None, fout=None, faithful=False, wet=False):
    return dict(rid=rid, beat=beat, gain=gain, semis=semis, off=off, dur=dur, lane=lane, color=color, tag=tag, grp=grp, fin=fin, fout=fout, faithful=faithful, wet=wet, env=None)
def send(p, k, grp):
    """同じ音を、全体の残響にだけ送る (乾いた音は出さない)"""
    return dict(p, gain=p['gain'] * k, faithful=False, wet=True, tag='', grp=grp, env=None)
def level_at(lv0, mv, t):
    """つまみの表 [(動き始め, 動き終わり, その後の倍率)] から、t の時の倍率"""
    v = lv0
    for t0, t1, lv in mv:
        if t >= t1: v = lv
        elif t > t0: return v + (lv - v) * (t - t0) / (t1 - t0)
        else: break
    return v
def fits(fi, flat, fo):
    """synth.py は、入りのフェードを抜粋の長さの 1/3 まで、終わりのフェードを 1/2 までに縮める。縮みが 15% までなら、そのまま置ける"""
    d = fi + flat + fo; return flat > -1e-6 and min(fi, d / 3) >= 0.85 * fi and min(fo, d / 2) >= 0.85 * fo
def lay(rid, T0, semis, a, b, base, lane, color, tag, grp, marks=(), m0=1.0, fin=0.1, fout=1.5):
    """録音の a〜b 秒を、録音の 0 秒が曲の T0 秒に来るように回す (semis 半音、テープのように速さごと移す)。
    marks = [(録音の元の秒, そこからの倍率, 動かす時間 (曲の秒)[, 画面に出す名前])] が元のつまみ (CCCVII)。これに、声の間のつまみ (DUCK) を掛ける。
    つまみの動きは、同じ録音どうしのクロスフェードで作る (動きの間の平らな所が、抜粋 1 つ)。重なる動きは 1 つの動きにまとめ、間が短すぎる時は動きを短くする"""
    r = RATE(semis); src = lambda t: (t - T0) * r; a1, b1 = a + fin * r, b - fout * r
    bm = [(mk[0], mk[0] + mk[2] * r, mk[1], mk[3] if len(mk) > 3 else '') for mk in sorted(marks, key=lambda m: m[0])]
    dm = [m for k, (p0, p1) in enumerate(VSPAN) if DUCK[k] > 0 for m in ((src(p0 - RD), src(p0), 10 ** (-DUCK[k] / 20.0)), (src(p1), src(p1 + RU), 1.0))]
    d0 = 1.0
    for m in dm:
        if m[0] < a1: d0 = m[2]                                             # 録音が入る前に始まっている動き: 初めから、その後の倍率で入る
    dm = [m for m in dm if m[0] >= a1 and m[1] <= b1]
    bcur = lambda t: level_at(m0, [m[:3] for m in bm], t); dcur = lambda t: level_at(d0, dm, t)
    mv = []
    for t0, t1, tg, dk in sorted([(m[0], m[1], m[3], False) for m in bm] + [(m[0], m[1], '', True) for m in dm]):
        if mv and t0 < mv[-1][1] + 1e-6: mv[-1] = [mv[-1][0], max(mv[-1][1], t1), mv[-1][2] or tg, True]        # 重なる動きは 1 つに
        else: mv.append([t0, t1, tg, dk])
    lv0 = m0 * d0; ed = [[a, a1, lv0, tag, False]] + [[t0, t1, bcur(t1) * dcur(t1), tg, dk] for t0, t1, tg, dk in mv] + [[b1, b, None, '', False]]; short = 0
    for j in range(len(ed) - 1):                                            # 声の間のつまみに触れる所で、動きの間の平らな所が短すぎる時は、動きを短くする (元のつまみだけの所は、CCCVII のまま)
        fi, flat, fo = ed[j][1] - ed[j][0], ed[j + 1][0] - ed[j][1], ed[j + 1][1] - ed[j + 1][0]
        if not (ed[j][4] or ed[j + 1][4]) or fits(fi, flat, fo): continue
        short += 1
        if j == 0 and fi > (fi + flat + fo) / 3: fi = (fi + flat + fo) / 3; ed[0][1] = a + fi; flat = ed[1][0] - ed[0][1]       # 録音の入りのフェード: 終わりを早める
        elif fi > (flat + fo) / 2: fi = (flat + fo) / 2; ed[j][0] = ed[j][1] - fi                                               # この平らな所へ入る動き: 始まりを遅らせる (着く時刻は変えない)
        if fo > fi + flat: ed[j + 1][0] += (fo - fi - flat) / 2                                                                 # この平らな所から出る動き: 始まりを遅らせる
    mv = [tuple(m) for m in ed[1:-1]]
    out = [play(rid, T0 + ed[j][0] / r, base * ed[j][2], semis, ed[j][0], ed[j + 1][1] - ed[j][0], lane, color, ed[j][3], grp, fin=ed[j][1] - ed[j][0], fout=ed[j + 1][1] - ed[j + 1][0]) for j in range(len(ed) - 1)]
    # 画面の波形: 包絡に、つまみの動きを掛けておく
    xs, ys, cur = [a], [lv0], lv0
    for t0, t1, lv, _, _ in mv: xs += [t0, t1]; ys += [cur, lv]; cur = lv
    c = CH[rid]; env = np.asarray(c['env']); t = np.arange(len(env)) * c.get('env_dt', 0.05); envp = [round(float(v), 4) for v in env * np.interp(t, xs, ys) / max(ys)]
    for q in out: q['env'] = envp
    LOG.append('%-4s 抜粋 %2d (元のつまみの動き %d、声の間のつまみの動き %d、短くした動き %d) 倍率 %.3f〜%.3f' % (grp, len(out), len(bm), len(dm), short, min(ys), max(ys)))
    return out
def dip_marks(dips, L):
    """息をひそめる所 [(始まり, 終わり)] を、つまみの表にする (CCCVII と同じ): 始まりの RAMP 秒前から下げ、終わりから RAMP 秒かけて戻す。返すのは (初めの倍率, 表)"""
    m0 = 1.0; marks = []
    for a, b in dips:
        if a <= RAMP: m0 = DIPK
        else: marks.append((a - RAMP, DIPK, RAMP))
        if b < L - RAMP: marks.append((b, 1.0, RAMP))
    return m0, marks

# 声: 12 さじ。乾いた声 (faithful: 帯域を削らず、作り換えない) と、同じ音を広間の響きにだけ送る分
VL = []
for k, (on, we, gap, lev) in enumerate(SPOON):
    last = k == len(SPOON) - 1; off = on - V_PRE; fo = 2.0 if last else min(gap, V_FOUT); end = V_LEN if last else we + fo
    p = play(RV, VSPAN[k][0] - V_PRE, GV * 10 ** (-lev / 20.0), 0, off, end - off, 0, COLV, ('tablet209 の声 — 1 さじ目 (12 さじに分けて、20 小節ごとに)' if k == 0 else '声 — %d さじ目' % (k + 1)), 'V', fin=V_FIN, fout=fo, faithful=True)
    VL += [p, send(p, HALO, 'VH')]
# 表: tablet89 の全部 → トラック 18 の全部 → トラック 8 の全部 (G♭ の音階へ移して)。声の間は、つまみが下がる
L89 = [(o, m, 0.5, name) for o, m, name in SEC89]                                   # tablet89 の段落の名前を画面に出す (音は変えない区切り)
T89L = lay(R89, T89, S89, 0.0, END89, G89, 1, COL89, 'tablet89 — 1 半音上げて (G♭ の音階)。I. Requiem', 'T89', marks=M89 + L89, m0=M89_0, fin=1.0, fout=2.0)
T18L = lay(R18, T18, S18, 0.0, END18, G18, 2, COL18, 'トラック 18 — 1 半音上げて (G♭ の音階)', 'T18', marks=M18, m0=M18_0, fin=0.3, fout=3.0)
T8L = lay(R8, T8, S8, 0.0, END8, G8, 3, COL8, 'トラック 8 — 6 半音下げて (G♭ の音階)', 'T8', marks=M8, m0=M8_0, fin=2.0, fout=4.0)
# 裏: 12/01 の鍵盤 5 つ (土台)。テープとぶつかる所では息をひそめる (CCCVII と同じ所)。声の間は、テープと同じだけ下がる
KL = []
for k in range(5):
    m0, marks = dip_marks(DIPS[k], KLEN[k])
    if k == 4: marks = marks + [(E_SOLO, SOLO, SOLO_X, '鍵盤だけ (前に出る)')]
    KL.append(lay(RK[k], K0[k], 0, 0.0, KLEN[k], GK, 4, COLK, '12/01 %s の鍵盤 — 土台' % KNAME[k], 'K' + 'ABCDE'[k], marks=marks, m0=m0, fin=0.5, fout=(E_FOUT if k == 4 else 1.5)))
PLAYS = VL + T89L + T18L + T8L + [p for kl in KL for p in kl]
# 和音の表示: 表のテープの読み取りを、移した分だけ動かす (♭ で書く)。テープの無い所は、鍵盤の読み取り
FLAT = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B']
def tr(name, semis):
    root = name[:2] if name[1:2] in ('#', 'b') else name[:1]; return FLAT[(PC[root] + semis) % 12] + name[len(root):]
SPANS = [(T89, S89, R89, T89_END), (T18, S18, R18, T18_END), (T8, S8, R8, T8_END)]
def harm_at(q):
    cur = None
    for T0, sm, rid, te in SPANS:
        if T0 <= q < te:
            c = CH[rid]; cur = tr(c['chords'][min(int((q - T0) * RATE(sm) / c['win']), len(c['chords']) - 1)], sm)
    if cur is None:
        for k in range(5):
            if K0[k] <= q < K0[k] + KLEN[k]:
                c = CH[RK[k]]; cur = tr(c['chords'][min(int((q - K0[k]) / c['win']), len(c['chords']) - 1)], 0)
    return cur or 'Ebm'
extras = []
def add(v, beat, dbeats, m, gain, label=None, **kw): extras.append(dict(v=v, beat=round(beat, 4), dbeats=round(dbeats, 4), m=int(m), gain=round(gain, 4), label=label, **kw))

def build():
    P_ = Piece(TOTAL); t89 = lambda o: T89 + o / RATE(S89); vs = lambda k: mmss(VSPAN[k][0])
    for q in range(TOTAL * BPB): P_.harm[q] = harm_at(q)
    for k in range(TOTAL): P_.tempo[k] = BPM; P_.dyn[k] = 0.5
    for v in VOICES: P_.rest_bars(v, 0, TOTAL)
    P_.section(SB[0], 'I. Requiem — 声をひとさじずつ (♩=60)', '初めの 2 小節は無音。2 小節から tablet89。%s (4 小節) に声の 1 さじ目。%s に 2 さじ目' % (vs(0), vs(1)))
    P_.section(SB[1], 'II. Fuga', '%s から tablet89 のフーガ。声の 2 さじ目は %s まで' % (mmss(t89(96.0)), mmss(VSPAN[1][1])))
    P_.section(SB[2], 'III. Requiem', '%s から tablet89 のレクイエム (2 つ目)。%s に声の 3 さじ目' % (mmss(t89(160.0)), vs(2)))
    P_.section(SB[3], 'IV. Fuga', '%s から tablet89 のフーガ (2 つ目)。%s に声の 4 さじ目' % (mmss(t89(256.0)), vs(3)))
    P_.section(SB[4], 'V. Stretto', '%s から tablet89 のストレッタ。%s に声の 5 さじ目' % (mmss(t89(320.0)), vs(4)))
    P_.section(SB[5], 'VI. Amen', '%s から Amen。消えた後の 5 秒は鍵盤だけ' % mmss(t89(368.0)))
    P_.section(SB[6], 'VII. Lacrimosa — トラック 18', '%s からトラック 18。%s に声の 6 さじ目。%s の 7 さじ目は、トラック 8 へのつなぎ目をまたぐ' % (mmss(T18), vs(5), vs(6)))
    P_.section(SB[7], 'VIII. Lux aeterna — トラック 8', '%s からトラック 8 (ゆっくり低く)。声は %s・%s・%s・%s に 8〜11 さじ目' % (mmss(T8), vs(7), vs(8), vs(9), vs(10)))
    P_.section(SB[8], 'IX. In paradisum — 鍵盤と最後のひとさじ', '%s にトラック 8 が消える。%s に声の最後のさじ。鍵盤だけで終わる' % (mmss(T8_END), vs(11)))
    return P_

def post(P_, events, ex):
    for p in PLAYS:
        rid, sm, off, dur = p['rid'], p['semis'], p['off'], p['dur']; c = CH.get(rid, {}); r = RATE(sm)
        kw = dict(lane=p['lane'], color=list(p['color']), env=p['env'] or c.get('env'), env_dt=c.get('env_dt', 0.05) / r, env_off=off / r, env_faded=bool(p['env']))
        add('REC', p['beat'], dur / r * BPM / 60.0, 0, p['gain'], None, src=os.path.join(WDIR, rid + '.wav'), off=off, fin=p['fin'], fout=p['fout'], semis=sm, rid=rid + '.wav', tag=p['tag'], grp=p['grp'],
            **(dict(faithful=True) if p['faithful'] else {}), **(dict(wet_only=True) if p['wet'] else {}), **kw)   # 声: faithful (帯域を削らず、全体の残響を掛けずに前に) と、響きにだけ送る分。鍵盤・テープ: これまでのテープと同じ重ね方

META = {'style': 'recsampler', 'bank': BANKP, 'rec_lanes': True, 'legend': [], 'vname': {}, 'reverb': [8.0, 2.0, 0.4], 'linear_master': True, 'fixed_peak': FIXPEAK,
        'title': 'Requiem BADA — CCCVIII · Requiem verso, a cucchiaiate',
        'subtitle': 'tablet307 に、tablet209 の声を 12 さじに分けて混ぜる。♩=60',
        'footer': ['料理のように混ぜる: 声を息つぎの所で 12 に切り分け、20 小節ごとに 1 さじずつ、曲の初めから終わりまで。声の高さも速さも音色もそのまま、話の順もそのまま。',
                   '曲 (CCCVII: 12/01 の鍵盤が土台、tablet89・トラック 18・トラック 8 が表) は止めない。声の間だけ、さじごとに測った分だけ下げる。声は曲と同じ広間の響きへ薄く送る。',
                   '楽器は何も加えない。%d 小節。' % TOTAL]}

if __name__ == '__main__':
    compose.main(OUT, seed=308, bpm=BPM, builder=build, meta=META, extras=extras, post=post)
    d = json.load(open(OUT))
    h, rem = divmod(int(round(d['duration'])) + 7, 60); d['meta']['subtitle'] += ' %d 分 %d 秒' % (h, rem); json.dump(d, open(OUT, 'w'), ensure_ascii=False)
    print('bars', d['nbars'], 'duration %.0f s' % d['duration'], 'extras', len(d['extras']), 'fixed_peak', d['meta'].get('fixed_peak'),
          '| tablet89 %.2f〜%.2f、トラック 18 %.2f〜%.2f、トラック 8 %.2f〜%.2f | 鍵盤 %s' % (T89, T89_END, T18, T18_END, T8, T8_END, ' '.join('%s %.1f〜%.1f' % ('ABCDE'[k], K0[k], K0[k] + KLEN[k]) for k in range(5))))
    print('声の言葉 (曲の秒): ' + ' '.join('%d:%.1f〜%.1f(−%.1f dB)' % (k + 1, a, b, DUCK[k]) for k, (a, b) in enumerate(VSPAN)))
    for l in LOG: print('  ' + l)
    for k, e in enumerate(d['extras']):
        if e['grp'][0] in 'TV' or e['tag']: print('  %3d %7.2f - %7.2f s  gain %.3f  semis %+d  off %6.2f  fin %.2f fout %.2f  lane %d  %-3s %s' % (k, e['t'], e['t'] + e['d'], e['gain'], e['semis'], e['off'], e['fin'] or 0, e['fout'] or 0, e['lane'], e['grp'], e['tag']))
