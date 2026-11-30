#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Requiem BADA — Tablet Sessions CCCIX · Requiem verso, per sintesi (裏返しのレクイエム、合成で — tablet307 と tablet209 の声を、薬の調合のように、決まった比で結ぶ)
  届いたもの: 新しい音は無い。依頼は「薬の調合みたいに、化学合成してください」。材料は、前の依頼と同じ 2 つ (tablet209 の声と tablet307) と読んだ
  読み方 (こちらの判断): 重ねる (CCCVI) → 料理のように混ぜる (CCCVIII) → 薬の調合のように化学合成する (今回)。だんだん深く 1 つにしていく依頼、と読んだ。
    混ぜた物は、材料がそのまま隣り合っている (CCCVIII: 声の間、曲の全体をさじごとに決めた量だけ下げた。声と曲の差は、秒ごとに見ると 0〜13 dB の間で揺れた)。
    合成した物は、材料が決まった比で結び付いている。それを音に置き換えた:
      はかる (調合):   声は同じ量の 12 包 (どれも −20 dB)。20 小節ごとに 1 包ずつ (切り分けと置く所は CCCVIII と同じ)
      決まった比 (定比例): 声のいる間、曲の言葉の帯域 (250 Hz〜4 kHz) のエネルギーは、その辺り (前後 1 秒) の声の 4 分の 1 (6 dB 下) を超えない。
                          声が小さくなる所では、曲の上限も一緒に下がる (声と曲が、結ばれて一緒に動く)
      余りを除く (精製): 超えた分だけ、超えた瞬間だけ、曲を下げる (11.6 ms ごと; 下げ幅は 10 dB まで)。超えない所は何もしない
      結び付く所:       曲が動くのは言葉の帯域だけ。低い音 (250 Hz より下) と高い音 (4 kHz より上) は CCCVII のまま
  声は作り換えない (高さも速さも音色もそのまま)。曲 (CCCVII: 12/01 の鍵盤 5 つが土台、tablet89 → トラック 18 → トラック 8 が表) も、音の高さや速さは変えない。
  結ぶ仕組みは bond.py (synth.py が、meta の bond を見て使う)。これは音楽で、薬ではない
  使い方: python compose_tablet309.py <wav のフォルダ (CCCVII の 8 つ + 20261107_209000.wav = tablet209 の声)> <chords309.json (analyze_chords.py の出力)> [score_tablet309.json]
"""
import sys, os, json, math
import numpy as np
WDIR, CHP = os.path.abspath(sys.argv[1]), sys.argv[2]; OUT = sys.argv[3] if len(sys.argv) > 3 else 'score_tablet309.json'
E = lambda k, v: float(os.environ.get(k, v))
G89, G18, G8 = E('G89', '0.33'), E('G18', '0.33'), E('G8', '0.33')      # 表のテープの音量 (CCCVII と同じ)
GK = E('GK', '0.18')                                        # 土台の鍵盤の音量 (CCCVII と同じ)
DIPK, RAMP = E('DIPK', '0.2'), E('RAMP', '1.5')             # 鍵盤が息をひそめる時のつまみ / 動かす時間 (CCCVII と同じ)
SOLO, SOLO_X = E('SOLO', '1.5'), E('SOLO_X', '8.0')         # 終わりに鍵盤だけになる所のつまみ / 動かす時間 (CCCVII と同じ)
GV = E('GV', '1.13')                                        # 声の音量 (どの包も −20 dB になる所; CCCVIII と同じ)
HALO = E('HALO', '0.125')                                   # 声と同じ音を、広間の響きにだけ送る量 (CCCVIII と同じ)
RATIO = E('RATIO', '6.0')                                   # 声と曲の比 (dB): 言葉の帯域で、曲は声の 4 分の 1 のエネルギー (6 dB 下) を超えない
EDGES = [250.0, 4000.0]                                     # 結び付く帯域 (言葉の帯域; 境は 1/3 オクターブの幅でなだらか)
DMAX = E('DMAX', '10.0')                                    # 曲を下げる幅の限り (dB)
TAU_V, TAU_M, TAU_R = E('TAU_V', '1.0'), E('TAU_M', '0.05'), E('TAU_R', '0.25')    # 声の平均を取る幅 (前後の秒) / 曲のエネルギーをならす時間 / 曲のつまみが戻る時間
B_FIN = E('B_FIN', '1.0')                                   # 結びを効かせ始める時間: 初めの言葉の 1 秒前から、だんだんに (終わりは、声の切り口のフェードに合わせる)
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

# 声の 12 包 (CCCVIII の 12 さじと同じ切り分け): (声の録音の秒: 言葉の始まり, 言葉の終わり, 次の言葉までの間, その包の音量 dB (録音の全体を 0 として))
DOSE = [(5.42, 23.38, 0.48, -5.33), (23.86, 39.77, 0.42, -3.79), (40.20, 49.41, 1.60, -2.33), (51.02, 70.59, 0.58, -2.60), (71.17, 81.59, 0.94, -0.79), (82.53, 101.52, 0.66, 2.03),
        (102.17, 122.44, 0.32, 1.86), (122.76, 145.49, 0.52, 1.50), (146.01, 166.61, 0.58, 2.05), (167.19, 179.22, 0.46, 1.84), (179.67, 190.61, 1.22, 0.63), (191.83, 195.72, None, -0.79)]
VB0, VSTEP = 4, 20                              # 1 包目は 4 小節から。その後は 20 小節 (80 秒) ごと
V_PRE, V_FIN, V_FOUT, V_LEN = 0.30, 0.25, 1.2, 199.0        # 言葉の 0.3 秒前から入れる / 入りのフェード / 切り口のフェード (次の言葉までの間; 長くても 1.2 秒) / 最後の包は録音の終わりまで
VSPAN = [((VB0 + VSTEP * k) * 4.0, (VB0 + VSTEP * k) * 4.0 + (we - on)) for k, (on, we, gap, lev) in enumerate(DOSE)]         # 言葉が鳴っている所 (曲の秒)

# 曲 (ここから「和音の表示」の前まで、CCCVII と同じ)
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
def play(rid, beat, gain, semis, off, dur, lane, color, tag, grp, fin=None, fout=None, faithful=False, wet=False):
    return dict(rid=rid, beat=beat, gain=gain, semis=semis, off=off, dur=dur, lane=lane, color=color, tag=tag, grp=grp, fin=fin, fout=fout, faithful=faithful, wet=wet, env=None)
def send(p, k, grp):
    """同じ音を、全体の残響にだけ送る (乾いた音は出さない)"""
    return dict(p, gain=p['gain'] * k, faithful=False, wet=True, tag='', grp=grp, env=None)
def shade(rid, out):
    """画面の波形: 包絡に、つまみの動きを掛けておく"""
    c = CH[rid]; env = np.asarray(c['env']); t = np.arange(len(env)) * c.get('env_dt', 0.05); gg = np.full(len(env), out[0]['gain'])
    for k in range(1, len(out)):
        a0, a1 = out[k - 1]['gain'], out[k]['gain']; gg = np.where(t >= out[k]['off'], a0 + (a1 - a0) * np.clip((t - out[k]['off']) / max(out[k]['fin'], 1e-6), 0.0, 1.0), gg)
    envp = [round(float(v), 4) for v in env * gg / max(q['gain'] for q in out)]
    for q in out: q['env'] = envp
    return out
def stretch(rid, T0, a, b, base, lane, color, tag, grp, marks=(), m0=1.0, fin=0.1, fout=1.5):
    """録音の a〜b 秒を、録音の 0 秒が曲の T0 秒に来るように置く (速さはそのまま)。marks = [(録音の秒, そこからの倍率, 動かす時間[, 画面に出す名前])]: つまみは、同じ録音どうしのクロスフェードで動かす"""
    pts = [(a, m0, fin, tag)] + sorted(marks, key=lambda m: m[0]); out = []
    for k, mk in enumerate(pts):
        o, m, xf = mk[:3]; nxt = pts[k + 1] if k + 1 < len(pts) else None; end = (nxt[0] + nxt[2]) if nxt else b
        out.append(play(rid, T0 + o, base * m, 0, o, end - o, lane, color, mk[3] if len(mk) > 3 else '', grp, fin=xf, fout=(nxt[2] if nxt else fout)))
    return shade(rid, out)
def run(rid, T0, semis, end, base, lane, color, tag, grp, marks=(), m0=1.0, fin=0.3, fout=3.0):
    """テープを、曲の T0 秒から続けて回す (semis 半音、速さごと移す)。marks = [(テープの元の秒, そこからの倍率, 動かす時間 (曲の秒)[, 画面に出す名前])]: つまみは、同じテープどうしのクロスフェードで動かす"""
    r = RATE(semis); pts = [(0.0, m0, fin, tag)] + sorted(marks, key=lambda m: m[0]); out = []
    for k, mk in enumerate(pts):
        o, m, xf = mk[:3]; nxt = pts[k + 1] if k + 1 < len(pts) else None; e = (nxt[0] + nxt[2] * r) if nxt else end
        out.append(play(rid, T0 + o / r, base * m, semis, o, e - o, lane, color, mk[3] if len(mk) > 3 else '', grp, fin=xf * r, fout=(nxt[2] if nxt else fout) * r))
    return shade(rid, out)
def dip_marks(dips, L):
    """息をひそめる所 [(始まり, 終わり)] を、つまみの表にする: 始まりの RAMP 秒前から下げ、終わりから RAMP 秒かけて戻す。返すのは (初めの倍率, 表)"""
    m0 = 1.0; marks = []
    for a, b in dips:
        if a <= RAMP: m0 = DIPK
        else: marks.append((a - RAMP, DIPK, RAMP))
        if b < L - RAMP: marks.append((b, 1.0, RAMP))
    return m0, marks

# 声: 12 包。乾いた声 (faithful: 帯域を削らず、作り換えない) と、同じ音を広間の響きにだけ送る分。包ごとに、曲と結ぶ所 (BOND の span) を作る
VL = []; SPANS = []
for k, (on, we, gap, lev) in enumerate(DOSE):
    last = k == len(DOSE) - 1; off = on - V_PRE; fo = 2.0 if last else min(gap, V_FOUT); end = V_LEN if last else we + fo; t0 = VSPAN[k][0] - V_PRE
    p = play(RV, t0, GV * 10 ** (-lev / 20.0), 0, off, end - off, 0, COLV, ('tablet209 の声 — 1 包目 (12 包に分けて、20 小節ごとに。曲と 4 対 1 で結ぶ)' if k == 0 else '声 — %d 包目' % (k + 1)), 'V', fin=V_FIN, fout=fo, faithful=True)
    VL += [p, send(p, HALO, 'VH')]; SPANS.append([round(VSPAN[k][0] - B_FIN, 4), round(t0 + end - off, 4), RATIO, B_FIN, fo])     # 結ぶ所: 初めの言葉の B_FIN 秒前から、声の抜粋の終わりまで。声の平均は、初めの言葉から切り口の前までで取る
# 表: tablet89 の全部 → トラック 18 の全部 → トラック 8 の全部 (G♭ の音階へ移して; CCCVII と同じ)
L89 = [(o, m, 0.5, name) for o, m, name in SEC89]                                   # tablet89 の段落の名前を画面に出す (音は変えない区切り)
T89L = run(R89, T89, S89, END89, G89, 1, COL89, 'tablet89 — 1 半音上げて (G♭ の音階)。I. Requiem', 'T89', marks=M89 + L89, m0=M89_0, fin=1.0, fout=2.0)
T18L = run(R18, T18, S18, END18, G18, 2, COL18, 'トラック 18 — 1 半音上げて (G♭ の音階)', 'T18', marks=M18, m0=M18_0, fin=0.3, fout=3.0)
T8L = run(R8, T8, S8, END8, G8, 3, COL8, 'トラック 8 — 6 半音下げて (G♭ の音階)', 'T8', marks=M8, m0=M8_0, fin=2.0, fout=4.0)
# 裏: 12/01 の鍵盤 5 つ (土台; CCCVII と同じ)
KL = []
for k in range(5):
    m0, marks = dip_marks(DIPS[k], KLEN[k])
    if k == 4: marks = marks + [(E_SOLO, SOLO, SOLO_X, '鍵盤だけ (前に出る)')]
    KL.append(stretch(RK[k], K0[k], 0.0, KLEN[k], GK, 4, COLK, '12/01 %s の鍵盤 — 土台' % KNAME[k], 'K' + 'ABCDE'[k], marks=marks, m0=m0, fin=0.5, fout=(E_FOUT if k == 4 else 1.5)))
PLAYS = VL + T89L + T18L + T8L + [p for kl in KL for p in kl]
# 和音の表示: 表のテープの読み取りを、移した分だけ動かす (♭ で書く)。テープの無い所は、鍵盤の読み取り
FLAT = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B']
def tr(name, semis):
    root = name[:2] if name[1:2] in ('#', 'b') else name[:1]; return FLAT[(PC[root] + semis) % 12] + name[len(root):]
TAPES = [(T89, S89, R89, T89_END), (T18, S18, R18, T18_END), (T8, S8, R8, T8_END)]
def harm_at(q):
    cur = None
    for T0, sm, rid, te in TAPES:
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
    P_.section(SB[0], 'I. Requiem — 声と曲を、決まった比で結ぶ (♩=60)', '初めの 2 小節は無音。2 小節から tablet89。%s (4 小節) に声の 1 包目。%s に 2 包目' % (vs(0), vs(1)))
    P_.section(SB[1], 'II. Fuga', '%s から tablet89 のフーガ。声の 2 包目は %s まで' % (mmss(t89(96.0)), mmss(VSPAN[1][1])))
    P_.section(SB[2], 'III. Requiem', '%s から tablet89 のレクイエム (2 つ目)。%s に声の 3 包目' % (mmss(t89(160.0)), vs(2)))
    P_.section(SB[3], 'IV. Fuga', '%s から tablet89 のフーガ (2 つ目)。%s に声の 4 包目' % (mmss(t89(256.0)), vs(3)))
    P_.section(SB[4], 'V. Stretto', '%s から tablet89 のストレッタ。%s に声の 5 包目' % (mmss(t89(320.0)), vs(4)))
    P_.section(SB[5], 'VI. Amen', '%s から Amen。消えた後の 5 秒は鍵盤だけ' % mmss(t89(368.0)))
    P_.section(SB[6], 'VII. Lacrimosa — トラック 18', '%s からトラック 18。%s に声の 6 包目。%s の 7 包目は、トラック 8 へのつなぎ目をまたぐ' % (mmss(T18), vs(5), vs(6)))
    P_.section(SB[7], 'VIII. Lux aeterna — トラック 8', '%s からトラック 8 (ゆっくり低く)。声は %s・%s・%s・%s に 8〜11 包目' % (mmss(T8), vs(7), vs(8), vs(9), vs(10)))
    P_.section(SB[8], 'IX. In paradisum — 鍵盤と最後の 1 包', '%s にトラック 8 が消える。%s に声の最後の包。鍵盤だけで終わる' % (mmss(T8_END), vs(11)))
    return P_

def post(P_, events, ex):
    for p in PLAYS:
        rid, sm, off, dur = p['rid'], p['semis'], p['off'], p['dur']; c = CH.get(rid, {}); r = RATE(sm)
        kw = dict(lane=p['lane'], color=list(p['color']), env=p['env'] or c.get('env'), env_dt=c.get('env_dt', 0.05) / r, env_off=off / r, env_faded=bool(p['env']))
        add('REC', p['beat'], dur / r * BPM / 60.0, 0, p['gain'], None, src=os.path.join(WDIR, rid + '.wav'), off=off, fin=p['fin'], fout=p['fout'], semis=sm, rid=rid + '.wav', tag=p['tag'], grp=p['grp'],
            **(dict(faithful=True) if p['faithful'] else {}), **(dict(wet_only=True) if p['wet'] else {}), **kw)   # 声: faithful (帯域を削らず、全体の残響を掛けずに前に) と、響きにだけ送る分。鍵盤・テープ: これまでのテープと同じ重ね方

META = {'style': 'recsampler', 'bank': BANKP, 'rec_lanes': True, 'legend': [], 'vname': {}, 'reverb': [8.0, 2.0, 0.4], 'linear_master': True, 'fixed_peak': FIXPEAK,
        'bond': dict(spans=SPANS, edges=EDGES, dmax_db=DMAX, tau_v=TAU_V, tau_m=TAU_M, tau_r=TAU_R),       # 声と曲を結ぶ (bond.py): 声のいる間、曲の言葉の帯域は、声の 6 dB 下を超えない
        'title': 'Requiem BADA — CCCIX · Requiem verso, per sintesi',
        'subtitle': 'tablet307 と tablet209 の声を、決まった比 (4 対 1) で結ぶ。♩=60',
        'footer': ['薬の調合のように: 声は同じ量の 12 包、20 小節ごとに 1 包ずつ。声のいる間、曲の言葉の帯域 (250 Hz〜4 kHz) は、声の 4 分の 1 のエネルギーを超えない。',
                   '超えた分だけ、超えた瞬間だけ、曲が下がる。低い音と高い音は tablet307 のまま。声の高さも速さも音色もそのまま。',
                   '楽器は何も加えない。%d 小節。これは音楽で、薬ではない。' % TOTAL]}
if os.environ.get('BOND', '1') == '0': del META['bond']           # BOND=0: 結ばずに、ただ足す (比べる時に使う)

if __name__ == '__main__':
    compose.main(OUT, seed=309, bpm=BPM, builder=build, meta=META, extras=extras, post=post)
    d = json.load(open(OUT))
    h, rem = divmod(int(round(d['duration'])) + 7, 60); d['meta']['subtitle'] += ' %d 分 %d 秒' % (h, rem); json.dump(d, open(OUT, 'w'), ensure_ascii=False)
    print('bars', d['nbars'], 'duration %.0f s' % d['duration'], 'extras', len(d['extras']), 'fixed_peak', d['meta'].get('fixed_peak'), 'bond', bool(d['meta'].get('bond')),
          '| tablet89 %.2f〜%.2f、トラック 18 %.2f〜%.2f、トラック 8 %.2f〜%.2f | 鍵盤 %s' % (T89, T89_END, T18, T18_END, T8, T8_END, ' '.join('%s %.1f〜%.1f' % ('ABCDE'[k], K0[k], K0[k] + KLEN[k]) for k in range(5))))
    print('声の言葉 (曲の秒): ' + ' '.join('%d:%.1f〜%.1f' % (k + 1, a, b) for k, (a, b) in enumerate(VSPAN)))
    for k, e in enumerate(d['extras']):
        if e['grp'][0] in 'TV' or e['tag']: print('  %3d %7.2f - %7.2f s  gain %.3f  semis %+d  off %6.2f  fin %.2f fout %.2f  lane %d  %-3s %s' % (k, e['t'], e['t'] + e['d'], e['gain'], e['semis'], e['off'], e['fin'] or 0, e['fout'] or 0, e['lane'], e['grp'], e['tag']))
