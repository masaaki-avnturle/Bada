#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Requiem BADA — Tablet Sessions CCCXII · Requiem verso, in due scale (裏返しのレクイエム、2 つの音階で — G♭ の音階のトラック 16 と A♯ の音階のトラック 8 を、12/01 の鍵盤に、決まった比で調合する)
  届いたもの: `16 トラック 16.wma` (CCXXVIII・CCXXX で使った、08・14・18 と同じ CD の曲; ハ短調、5 分 3 秒)・`08 トラック 8.wma`・`tablet307.mp4` (CCCVII)。
    依頼は「薬の調合みたいに、曲を、G♭とA♯の音階で作ってください」(CCCXI と同じ言葉で、材料が違う)。これは音楽で、薬ではない
  読み方 (こちらの判断; CCCXI と同じ考え方):
    材料 = tablet307 の骨組み (テープが表、12/01 の鍵盤 5 つが土台。鍵盤は録った順に、速さも高さもそのまま) と、届いた 2 つのトラック。
      tablet307 で表にいた tablet89 とトラック 18 は、今回は届いていないので使わない
    「G♭ と A♯ の音階で」= トラック 16 (ハ短調) は 3 半音上げて G♭ の長音階、トラック 8 (イ短調) は 1 半音上げて A♯ の短音階 (CCCXI と同じ: 新しいトラックが G♭、トラック 8 が A♯)。
      逆の組 (トラック 16 を 2 半音下げて A♯、トラック 8 を 6 半音下げて G♭ = tablet307 のまま) も測った: 12/01 の鍵盤は G♭ が中心なので、A♯ のトラック 16 はファが鍵盤の G♭ と半音でぶつかる
      (8 秒ごとの濁りの指数が 0.34 を超える窓: 逆の組は 83 個のうち 14〜20 個。今回の組は、3 つの区間を合わせて 179 個のうち 7 個)
    形 = G♭ → A♯ → G♭ の 3 部。トラック 16 を 2 回使う (初めと終わり)。その間と前後は、鍵盤だけ (4 か所)
    「薬の調合みたいに」= 量って、ふるって、決まった比で混ぜる (CCCXI と同じ):
      ふるう — テープは、移す前に、音階のふるい (scala.py) に通す。テープと混ぜる所では、鍵盤も、その所の音階のふるいに通したものを使う (CCCX と同じ)。
        12/01 の鍵盤は、音階の外のミ・レ・ドを多く弾く (音の 14〜37% が外)。そのまま混ぜると、半分近い時間でテープとぶつかる。鍵盤だけの所は、録音のまま (ふるわない)
      量って、決まった比で — tablet307 と同じに、テープが表: テープ 4 に対して鍵盤 1 (エネルギーの比; 6 dB)。約 8 秒の窓ごとに、テープと鍵盤を量って、鍵盤のつまみを決める (KN = 量った結果)。
        鍵盤だけになる所は、テープの平均より 3 dB 小さく
  使い方: python compose_tablet312.py <wav のフォルダ> <chords312.json (analyze_chords.py の出力)> [score_tablet312.json]
    wav のフォルダ: 20261201_054211.wav・054655・054927・055230・055401 = soften282.py を通した 12/01 の録音 A〜E (CCCVII と同じ)
                    20261201_054212.wav・054656・055231・055402 = A・B・D・E を G♭ の長音階のふるいに: python scala.py <録音> <出す wav> 0,2,4,7,9 18
                    20261201_054657.wav・054929 = B・C を A♯ の短音階のふるいに: python scala.py <録音> <出す wav> 2,4,7,9,11 18
                    20261107_160001.wav = python scala.py <トラック 16 の wav> 20261107_160001.wav 1,4,6,9,11 18 (3 半音上げると G♭ の長音階の外になる音を下げる)
                    20261107_080001.wav = python scala.py <トラック 8 の wav>  20261107_080001.wav 1,3,6,8,10 18 (1 半音上げると A♯ の短音階の外になる音を下げる; CCCXI と同じ)
"""
import sys, os, json, math
import numpy as np
WDIR, CHP = os.path.abspath(sys.argv[1]), sys.argv[2]; OUT = sys.argv[3] if len(sys.argv) > 3 else 'score_tablet312.json'
E = lambda k, v: float(os.environ.get(k, v))
G16, G8 = E('G16', '0.33'), E('G8', '0.33')                 # 表のテープの音量 (CCCVII と同じ)
GK = E('GK', '0.18')                                        # 鍵盤のつまみの基準 (これに、窓ごとの量 KN を掛ける)
RATIO = E('RATIO', '6.0')                                   # 調合の比: テープは鍵盤より 6 dB 大きい (エネルギーで 4 対 1)
SOLO = E('SOLO', '3.0')                                     # 鍵盤だけになる所: テープの平均より 3 dB 小さく
XF = E('XF', '2.5')                                         # 窓の境目で、つまみを動かす時間 (秒; 境目をまたいで)。鍵盤を、録音のまま ⇄ ふるいに通したもの に入れ替える時も同じ
FIXPEAK = E('FIXPEAK', '1.00')                              # 仕上げの基準 (linear_master; 山 × 1.2515 ÷ FIXPEAK が 1 を超えないこと)
sys.argv = [sys.argv[0], '/dev/null']
from compose import *
import compose
CH = json.load(open(CHP))
BANKP = os.path.join(os.path.dirname(os.path.abspath(OUT)), 'bank_empty.json')         # サンプラーの音は使わない (録音だけ) ので、空の bank
json.dump({'recordings': {}, 'samples': []}, open(BANKP, 'w'))
R16, R8 = '20261107_160001', '20261107_080001'
RK = ['20261201_054211', '20261201_054655', '20261201_054927', '20261201_055230', '20261201_055401']       # 12/01 の鍵盤 A〜E (録った順; 録音のまま)
RG = {0: '20261201_054212', 1: '20261201_054656', 3: '20261201_055231', 4: '20261201_055402'}              # G♭ の長音階のふるいに通したもの
RA = {1: '20261201_054657', 2: '20261201_054929'}                                                          # A♯ の短音階のふるいに通したもの
KNAME = ['05:42', '05:46', '05:49', '05:52', '05:54']; KLEN = [281.1, 145.2, 180.9, 89.0, 216.9]     # 録音の長さ (秒)
BPM = 60
RATE = lambda semis: 2 ** (semis / 12.0)
COL16, COL8, COLK = (170, 225, 190), (250, 235, 190), (150, 195, 240)
# 土台の鍵盤: 録った順に、初めから終わりまで。始まり (曲の秒) は tablet307 より 14.5 秒早い (鍵盤 A の最初の音 = 録音の 4.5 秒が、2 小節 = 8.0 秒に鳴る。初めの 2 小節は無音)
SHIFT = 14.5
CUT_D = 5.5                                     # 鍵盤 D の録音は、初めの 6.5 秒が無音。tablet307 ではテープが重なっていたが、今回は鍵盤だけの所なので、D と E を 5.5 秒前へ寄せる (C が切れた 1 秒後に D の最初の音)
K0 = [18.0 - SHIFT, 299.5 - SHIFT, 445.0 - SHIFT, 626.0 - SHIFT - CUT_D, 715.0 - SHIFT - CUT_D]         # 3.5 / 285.0 / 430.5 / 606.0 / 695.0
A_ON, D_ON = 4.2, 6.0                           # 鍵盤 A と D は、最初の音の手前から (それより前は、部屋の音だけ)
E_FOUT = 7.5                                    # 鍵盤 E は鳴っているまま録音が切れるので、終わりの 7.5 秒で消す
# 表のテープ: 始まり (曲の秒) は、1 秒ずつ動かして、濁りの指数の小さい所 (ふるいに通した鍵盤と比べて)
S16, S8 = 3, 1                                  # トラック 16 +3 (1.19 倍速; G♭ の長音階)、トラック 8 +1 (1.06 倍速; A♯ の短音階)
T16A, T8, T16B = E('T16A', '64.0'), E('T8', '381.0'), E('T16B', '644.5')      # 指数 0.22 / 0.24 / 0.22 (2 回目は、D・E と一緒に 5.5 秒前へ)
END16, END8 = 300.5, 241.0                      # テープの元の、使う終わり (自分の終わりの音まで)
T16A_END, T8_END, T16B_END = T16A + END16 / RATE(S16), T8 + END8 / RATE(S8), T16B + END16 / RATE(S16)      # 316.70 / 608.47 / 897.20
# テープのつまみ (テープの元の秒, 倍率, 動かす時間): 小さい所を上げ、大きい所を下げる (山を作らない)
M16_0 = E('M16_0', '2.5')                       # トラック 16 の静かな出だし (元の 0〜8 秒は、全体より 11〜12 dB 小さい) を持ち上げる
M16 = [(7.0, 1.0, 5.0), (265.0, 0.71, 3.0), (289.5, 0.5, 3.0)]      # 元の 8 秒から戻す。終わりの盛り上がり (元の 268 秒から +2〜+4 dB、292 秒から +6〜+9 dB) は下げる
M8_0 = E('M8_0', '1.5')                         # トラック 8 の静かな出だし (元の 0〜30 秒は 4〜7 dB 小さい)
M8 = [(28.0, 1.0, 10.0), (136.0, 0.8, 4.0)]     # 元の 28 秒から戻す。後半 (元の 135 秒から; 2〜3 dB 大きい) は下げる (CCCVII と同じ)
# 鍵盤のつまみ: 録音ごとに、時間の順 (鍵盤だけの所は 1 つ、テープと混ぜる所は約 8 秒の窓ごと)。量った結果
#   (すべて 1 で書き出して量り、合うまで 3 回くり返した。上げるのは +6 dB まで、下げるのは −12 dB まで: 鍵盤がほとんど鳴っていない窓、テープがごく小さい窓は、そこで止まる)
KN = json.loads(os.environ.get('KN', '{"KA":[1.343,0.446,0.72,1.577,2.0,0.877,1.098,1.044,1.214,0.299,2.0,0.582,0.841,2.0,0.885,1.49,0.765,0.895,1.013,1.334,0.25,0.878,1.284,0.535,0.6,0.883,0.794,0.638,0.281],"KB":[0.814,1.915,0.779,0.768,1.205,0.446,0.738,0.9,0.592,0.442,1.091],"KC":[1.734,0.822,0.867,0.717,0.657,1.026,1.13,2.0,0.943,0.267,0.71,1.35,1.206,1.053,0.731,1.175,0.887,0.711,0.904,1.633,0.668,0.25,0.882],"KD":[1.42,0.337,0.539,0.651,1.07,0.683,1.159],"KE":[1.962,1.69,0.584,2.0,2.0,0.808,0.91,1.254,1.104,0.79,0.415,1.103,0.25,0.861,1.013,0.972,2.0,1.87,0.891,0.78,0.337,0.429,0.538,0.935,0.597,0.942]}'))
# 鍵盤が息をひそめる窓 (録音ごとの、窓の番号): ふるいの後も、音階の中の隣り合う音 (鍵盤のシ = C♭ とテープのシ♭、鍵盤のファとテープの G♭) が 4 秒より長くぶつかる所。
#   そこだけ、量った量の半分 (HUSH) に決める (テープより 12 dB 小さくなる)。1:12〜1:28、5:01〜5:17、11:43〜11:59、12:56〜13:04 の 7 つの窓
HUSH = E('HUSH', '0.5')
KFIX = {'KA': [2, 3], 'KB': [2, 3], 'KE': [1, 2, 10]}
SB = [0, 16, 79, 95, 152, 161, 224]             # 段落の始まり (小節)
TOTAL = int(E('TOTAL', '230'))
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
def run(rid, T0, semis, end, base, lane, color, tag, grp, marks=(), m0=1.0, fin=0.3, fout=3.0):
    """テープを、曲の T0 秒から続けて回す (semis 半音、速さごと移す)。marks = [(テープの元の秒, そこからの倍率, 動かす時間 (曲の秒))]: つまみは、同じテープどうしのクロスフェードで動かす"""
    r = RATE(semis); pts = [(0.0, m0, fin, tag)] + sorted(marks, key=lambda m: m[0]); out = []
    for k, mk in enumerate(pts):
        o, m, xf = mk[:3]; nxt = pts[k + 1] if k + 1 < len(pts) else None; e = (nxt[0] + nxt[2] * r) if nxt else end
        out.append(play(rid, T0 + o / r, base * m, semis, o, e - o, lane, color, mk[3] if len(mk) > 3 else '', grp, fin=xf * r, fout=(nxt[2] if nxt else fout) * r))
    return shade(rid, out)
def windows(a, b):
    """テープと混ぜる所 (録音の a〜b 秒) を、約 8 秒の窓に分ける (同じ長さ; 5 秒より短くしない)"""
    n = max(1, int(round((b - a) / 8.0)))
    while n > 1 and (b - a) / n < 5.0: n -= 1
    return [(a + (b - a) * j / n, a + (b - a) * (j + 1) / n) for j in range(n)]
def chain(k, parts, fin0, foutN):
    """鍵盤 k の録音を、時間の順に並べた区切り parts = [(録音の始まり, 終わり, 使う wav, 種類 (solo = 鍵盤だけ / pair = テープと混ぜる), 画面に出す名前)] でつなぐ。
    pair は約 8 秒の窓に分ける。区切りと窓の境目では、境目をまたいで XF 秒のクロスフェード (つまみを動かす・wav を入れ替える)。
    返すのは (段の並び, 窓ごとの [段の名前, 曲の始まり, 終わり, 量る所の始まり, 終わり, 量, 種類 (pair・solo・fixed = 息をひそめる窓), 比 dB])"""
    name = 'K' + 'ABCDE'[k]; pl = []
    for a, b, rid, kind, tag in parts:
        ws = windows(a, b) if kind == 'pair' else [(a, b)]
        for j, (wa, wb) in enumerate(ws): pl.append([wa, wb, rid, kind, tag if j == 0 else ''])
    kn = list((KN or {}).get(name) or [1.0] * len(pl)); assert len(kn) == len(pl), (name, len(kn), len(pl)); out = []; wins = []; n = len(pl); fx = KFIX.get(name, []) if HUSH < 1.0 else []
    for j in fx: pl[j][3] = 'fixed'; kn[j] = kn[j] * HUSH
    for j, (a, b, rid, kind, tag) in enumerate(pl):
        s = a if j == 0 else a - XF / 2; e = b if j == n - 1 else b + XF / 2; fi = fin0 if j == 0 else XF; fo = foutN if j == n - 1 else XF
        assert fi <= (e - s) / 3 + 1e-6 and fo <= (e - s) / 2 + 1e-6, ('fade', name, j, s, e, fi, fo)          # synth は、入りを長さの 1/3、消えを 1/2 までに切る: 切られないこと
        out.append(play(rid, K0[k] + s, GK * kn[j], 0, s, e - s, 3 + k % 2, COLK, tag, name, fin=fi, fout=fo))
        b0 = a + (fi if j == 0 else XF / 2 if kind != 'pair' else 0.0); b1 = b - (fo if j == n - 1 else XF / 2 if kind != 'pair' else 0.0)
        wins.append([name, round(K0[k] + a, 3), round(K0[k] + b, 3), round(K0[k] + b0, 3), round(K0[k] + b1, 3), kn[j], kind, SOLO if kind == 'solo' else RATIO])
    return shade(RK[k], out), wins

# 表: トラック 16 (G♭) → トラック 8 (A♯) → トラック 16 (G♭) をもう一度
T16AL = run(R16, T16A, S16, END16, G16, 0, COL16, 'トラック 16 — 3 半音上げて (G♭ の音階)。テープ 4 に鍵盤 1', 'T16', marks=M16, m0=M16_0, fin=1.0, fout=1.0)
T8L = run(R8, T8, S8, END8, G8, 1, COL8, 'トラック 8 — 1 半音上げて (A♯ の音階)。テープ 4 に鍵盤 1', 'T8', marks=M8, m0=M8_0, fin=2.0, fout=4.0)
T16BL = run(R16, T16B, S16, END16, G16, 0, COL16, 'トラック 16 — もう一度 (G♭ の音階)。テープ 4 に鍵盤 1', 'T16', marks=M16, m0=M16_0, fin=1.0, fout=1.0)
# 裏: 12/01 の鍵盤 5 つ (土台)。テープと混ぜる所は、その所の音階のふるいに通したもの。鍵盤だけの所は、録音のまま
kt = lambda k, t: t - K0[k]                      # 曲の秒 → 鍵盤 k の録音の秒
TS, TP = '12/01 %s の鍵盤 — 鍵盤だけ (録音のまま)', '12/01 %s の鍵盤 — 土台 (%s のふるいを通して)'
PARTS = [[(A_ON, kt(0, T16A), RK[0], 'solo', TS % KNAME[0]), (kt(0, T16A), KLEN[0], RG[0], 'pair', TP % (KNAME[0], 'G♭'))],
         [(0.0, kt(1, T16A_END), RG[1], 'pair', TP % (KNAME[1], 'G♭')), (kt(1, T16A_END), kt(1, T8), RK[1], 'solo', TS % KNAME[1]), (kt(1, T8), KLEN[1], RA[1], 'pair', TP % (KNAME[1], 'A♯'))],
         [(0.0, kt(2, T8_END) - 5.0, RA[2], 'pair', TP % (KNAME[2], 'A♯')), (kt(2, T8_END) - 5.0, KLEN[2], RK[2], 'solo', TS % KNAME[2])],   # 鍵盤 C は、トラック 8 が消えた 2.5 秒後に終わる: テープの最後の 5 秒から、鍵盤が前に出る
         [(D_ON, kt(3, T16B), RK[3], 'solo', TS % KNAME[3]), (kt(3, T16B), KLEN[3], RG[3], 'pair', TP % (KNAME[3], 'G♭'))],
         [(0.0, kt(4, T16B_END), RG[4], 'pair', TP % (KNAME[4], 'G♭')), (kt(4, T16B_END), KLEN[4], RK[4], 'solo', TS % KNAME[4])]]
KL = []; WINS = []
for k in range(5):
    cl, ws = chain(k, PARTS[k], 0.2 if k in (0, 3) else 0.5, E_FOUT if k == 4 else 1.5); KL.append(cl); WINS += ws
PLAYS = T16AL + T8L + T16BL + [p for kl in KL for p in kl]
# 和音の表示: 表のテープの読み取りを、移した分だけ動かす (♭ で書く)。テープの無い所は、鍵盤の読み取り
FLAT = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B']
def tr(name, semis):
    root = name[:2] if name[1:2] in ('#', 'b') else name[:1]; return FLAT[(PC[root] + semis) % 12] + name[len(root):]
SPANS = [(T16A, S16, R16, T16A_END), (T8, S8, R8, T8_END), (T16B, S16, R16, T16B_END)]
def harm_at(q):
    cur = None
    for T0, sm, rid, te in SPANS:
        if T0 <= q < te:
            c = CH[rid]; cur = tr(c['chords'][min(int((q - T0) * RATE(sm) / c['win']), len(c['chords']) - 1)], sm)
    if cur is None:
        for k in range(5):
            if K0[k] <= q < K0[k] + KLEN[k]:
                c = CH[RK[k]]; cur = tr(c['chords'][min(int((q - K0[k]) / c['win']), len(c['chords']) - 1)], 0)
    return cur or 'Gb'
extras = []
def add(v, beat, dbeats, m, gain, label=None, **kw): extras.append(dict(v=v, beat=round(beat, 4), dbeats=round(dbeats, 4), m=int(m), gain=round(gain, 4), label=label, **kw))

def build():
    P_ = Piece(TOTAL)
    for q in range(TOTAL * BPB): P_.harm[q] = harm_at(q)
    for k in range(TOTAL): P_.tempo[k] = BPM; P_.dyn[k] = 0.5
    for v in VOICES: P_.rest_bars(v, 0, TOTAL)
    P_.section(SB[0], 'I. Introitus — 鍵盤だけ (♩=60)', '初めの 2 小節は無音。2 小節から 12/01 05:42 の鍵盤 (録音のまま)')
    P_.section(SB[1], 'II. In Sol bemolle — トラック 16 が表に', '%s から、トラック 16 (3 半音上げて、G♭ の音階)。テープ 4 に鍵盤 1。鍵盤は G♭ のふるいを通して、土台に。%s に 2 つ目の録音 (05:46) へ' % (mmss(T16A), mmss(K0[1])))
    P_.section(SB[2], 'III. Interludium — 鍵盤だけ', '%s にトラック 16 が終わる。05:46 の鍵盤だけ (録音のまま)' % mmss(T16A_END))
    P_.section(SB[3], 'IV. In La diesis — トラック 8 が表に', '%s から、トラック 8 (1 半音上げて、A♯ の音階)。鍵盤は A♯ のふるいを通して。%s に 3 つ目の録音 (05:49) へ' % (mmss(T8), mmss(K0[2])))
    P_.section(SB[4], 'V. Interludium — 鍵盤だけ', '%s にトラック 8 が終わる。%s から 4 つ目の録音 (05:52) だけ' % (mmss(T8_END), mmss(K0[3] + D_ON)))
    P_.section(SB[5], 'VI. In Sol bemolle — トラック 16 がもう一度', '%s から、トラック 16 をもう一度 (G♭ の音階)。%s に 5 つ目の録音 (05:54) へ' % (mmss(T16B), mmss(K0[4])))
    P_.section(SB[6], 'VII. In paradisum — 鍵盤だけ', '%s にトラック 16 が終わる。05:54 の鍵盤だけで終わる (録音のまま)' % mmss(T16B_END))
    return P_

def post(P_, events, ex):
    for p in PLAYS:
        rid, sm, off, dur = p['rid'], p['semis'], p['off'], p['dur']; c = CH.get(rid, {}); r = RATE(sm)
        kw = dict(lane=p['lane'], color=list(p['color']), env=p['env'] or c.get('env'), env_dt=c.get('env_dt', 0.05) / r, env_off=off / r, env_faded=bool(p['env']))
        add('REC', p['beat'], dur / r * BPM / 60.0, 0, p['gain'], None, src=os.path.join(WDIR, rid + '.wav'), off=off, fin=p['fin'], fout=p['fout'], semis=sm, rid=rid + '.wav', tag=p['tag'], grp=p['grp'], **kw)   # どれも、これまでのテープと同じ重ね方。テープの移調は速さごと

META = {'style': 'recsampler', 'bank': BANKP, 'rec_lanes': True, 'legend': [], 'vname': {}, 'reverb': [8.0, 2.0, 0.4], 'linear_master': True, 'fixed_peak': FIXPEAK,
        'title': 'Requiem BADA — CCCXII · Requiem verso, in due scale',
        'subtitle': '12/01 の鍵盤を土台に、G♭ の音階のトラック 16 と、A♯ の音階のトラック 8 を調合して。♩=60',
        'footer': ['調合: テープは、音階のふるいに通してから (音階の外の音を 18 dB 下げる)、テープのように移す。トラック 16 は 3 半音上げて G♭ の音階、トラック 8 は 1 半音上げて A♯ の音階。',
                   '比: テープ 4 に対して鍵盤 1。約 8 秒ごとに量って、鍵盤のつまみを決める。テープと混ぜる所では、鍵盤も同じ音階のふるいに通す。鍵盤だけの所は、録音のまま。',
                   '鍵盤は速さも高さもそのまま。楽器は何も加えない。これは音楽で、薬ではない。%d 小節。' % TOTAL],
        'dose': {'ratio_db': RATIO, 'solo_db': SOLO, 'xf': XF, 'k0': K0, 'klen': KLEN, 'tapes': [[T16A, T16A_END], [T8, T8_END], [T16B, T16B_END]], 'windows': WINS}}

if __name__ == '__main__':
    compose.main(OUT, seed=312, bpm=BPM, builder=build, meta=META, extras=extras, post=post)
    d = json.load(open(OUT))
    h, rem = divmod(int(round(d['duration'])) + 7, 60); d['meta']['subtitle'] += '、%d 分 %d 秒' % (h, rem); json.dump(d, open(OUT, 'w'), ensure_ascii=False)
    print('bars', d['nbars'], 'duration %.0f s' % d['duration'], 'extras', len(d['extras']), 'fixed_peak', d['meta'].get('fixed_peak'),
          '| トラック 16 %.2f〜%.2f、トラック 8 %.2f〜%.2f、トラック 16 %.2f〜%.2f | 鍵盤 %s' % (T16A, T16A_END, T8, T8_END, T16B, T16B_END, ' '.join('%s %.1f〜%.1f' % ('ABCDE'[k], K0[k], K0[k] + KLEN[k]) for k in range(5))))
    print('窓の数: ' + ' '.join('%s %d' % (n, sum(w[0] == n for w in WINS)) for n in ('KA', 'KB', 'KC', 'KD', 'KE')) + ' | pair %d、solo %d、fixed %d: %s' % (sum(w[6] == 'pair' for w in WINS), sum(w[6] == 'solo' for w in WINS), sum(w[6] == 'fixed' for w in WINS), ' '.join('%s %.1f〜%.1f' % (w[0], w[1], w[2]) for w in WINS if w[6] == 'fixed')))
    for k, e in enumerate(d['extras']):
        if e['grp'].startswith('T') or e['tag']: print('  %3d %7.2f - %7.2f s  gain %.3f  semis %+d  off %6.2f  fin %.2f fout %.2f  lane %d  %-3s %s' % (k, e['t'], e['t'] + e['d'], e['gain'], e['semis'], e['off'], e['fin'] or 0, e['fout'] or 0, e['lane'], e['grp'], e['tag']))
