#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Requiem BADA — Tablet Sessions CCCXXXIX · Sette nastri (7 つの音のミックス。tablet338 を前に置いて、ほかの 6 つを、調を合わせて順に 1 つずつ重ねる)
  届いたもの: tablet338_danza_messa_195_437.mp4 (12 分 3 秒)、tablet89.mp4 (6 分 31 秒)、tablet332.mp4 (7 分 31 秒)、tablet209-4.mp4 (11 分 51 秒)、
              トラック 18 (2 分 29 秒)、トラック 14 (3 分 44 秒)、トラック 8 (4 分 9 秒)。どれも、前に届いたものと同じファイル
  依頼: 「ミックスしてください。」
  読み方 (こちらの判断):
    「ミックス」= 7 つを全部使って、1 つの曲にする。つなげて並べるのではなく、重ねる
    いちばん新しい tablet338 を、初めから終わりまで、できあがった音のまま前に置く (中の鍵盤と 2 人の声は、速さも高さも、そのまま)
    ほかの 6 つは、tablet338 の段落ごとに、1 つずつ順に置く。同じ時に鳴るのは、tablet338 と、もう 1 つだけ
      初め (tablet338 の前)     tablet209 の頭を、そのままの音で。光輪様の声の初めの言葉 (1 つ目の包だけ。18 秒) と、トラック 18
      I.   キルトの曲の下       トラック 14 (10 半音下 = 変ホ短調)
      II.  ミサ曲 1 の下        tablet89 (4 半音下 = 変ロ短調)。続けて、トラック 18 (4 半音下 = 変ロ短調)
      III. ミサ曲 2 の下        トラック 8 (6 半音下。白い鍵盤の音が、変ト長調 = 変ホ短調の音に移る)
      IV.  2 人の声の所         何も重ねない (声が聞こえるように)
      V.   ミサ曲 3 の終わりの下  tablet332 の、賛美歌が黒い鍵盤に戻る節 (そのままの音)
      終わり (tablet338 の後)   tablet332 の終わりを、そのままの音で。賛美歌の白い鍵盤と、光輪様の声の終わりの言葉
    高さは、量って決めた: tablet338 の段落ごとに、20 通りの高さ (12 半音下から 7 半音上まで) で濁りの指数を量って、いちばん濁らない高さにした。どれも、下げる方になった
      下に置く音は、テープのように、速さごと移す。tablet338 の黒い鍵盤の所 (E♭ と B♭ のドローン) に合う調は、変ホ短調と変ロ短調
    置く所も、量って決めた: トラック 14・tablet89・トラック 8 は、頭から置くのが、いちばん濁らなかった。トラック 18 は、元の 1 分ごろから (頭は、初めの tablet209 の中でもう鳴っている)
    大きさも、量って決めた: 下に置く音は、tablet338 より 9 dB 下 (8 秒ごとの差の中央の値)
    「雑音にならないように」「きつい音・金属の高い音は取り除く」は、前からの決まり: 下に置く音 (トラック 14・18・8、tablet89、tablet332) は limpido338.py togli に通す
      トラック 18 は、その上で、ニ短調の外の音を 18 dB 下げる (scala.py。ミサ曲 1 の下で、4 秒だけ濁る所があったため)
      トラック 8 は、元の音の 120 Hz より下を落とす (6 半音下げた後では 85 Hz より下。下げると、いちばん低い帯が、前の音より強くなったため)
      tablet332 の終わりの声の所 (419〜446 秒) は、4 kHz より上を 3 dB 下げる (addolcisci339.py。声の子音の立ち上がりが、きつい音の線を 0.5〜0.8 dB 超えていたため)
    声のいる tablet209 の頭と、tablet332 は、高さも速さも変えない。響きも足さない
  楽器は何も加えない。これは音楽で、薬ではない
  形 (♩=60、1 小節 = 4 秒。12 分 55 秒):
    Preludio       0:08  初めの 2 小節は無音。tablet209 の頭 (声の初めの言葉。0:10 から、トラック 18)。0:26 に消え終わる
    Bordone        0:25  tablet338 が始まる。ドローン (E♭ と B♭)
    I.   Danza     0:32  キルトの曲。下に、トラック 14
    II.  Messa I   1:36  ミサ曲 1。下に、tablet89。3:08 から、トラック 18 (元の 1:02 から)
    III. Messa II  4:36  ミサ曲 2。下に、トラック 8
    IV.  Zeus e la dea  6:28  ミサ曲 3 の白い鍵盤。ゼウスの声と女神様の声。tablet338 だけ
    V.   Messa e danza  9:41  ミサ曲 3 が黒い鍵盤へ。10:08 からキルトの曲が重なる。11:16 から、下に tablet332
    Explicit       12:08  tablet338 が閉じて、tablet332 の終わり。12:20 から、光輪様の声の終わりの言葉
  使い方: python compose_tablet339.py <wav のフォルダ> <chords339.json> [score_tablet339.json]
    wav のフォルダ (どれも 44.1 kHz、ステレオ。t18_s.wav は 16 bit、ほかは 24 bit):
      t338.wav・t209.wav   届いた動画の音を、wav にしたもの
      t89.wav・track14.wav・track08.wav   wav にして、limpido338.py togli に通したもの
      t18_s.wav   トラック 18 を wav にして、limpido338.py togli に通し、scala.py で 1,3,6,8,11 (ニ短調の外の 5 つの音) を 18 dB 下げたもの
      t332.wav    tablet332 の音を wav にして、limpido338.py togli に通し、addolcisci339.py で 419〜446 秒の 4 kHz より上を 3 dB 下げたもの
    chords339.json: analyze_chords.py で、t338.wav・t209.wav・t332.wav を読んだもの (画面の和音の名前)
    環境変数 SOLO339 (例 A,T89): その組だけを鳴らす (量るための段。A = tablet338、P = tablet209、Q = tablet332、T14・T89・T18・T08 = 下に置く音)
"""
import sys, os, json, math
WDIR, CHP = os.path.abspath(sys.argv[1]), sys.argv[2]; OUT = sys.argv[3] if len(sys.argv) > 3 else 'score_tablet339.json'
E = lambda k, v: float(os.environ.get(k, v))
G_A = E('G_A', '1.0')                                        # tablet338 (前。できあがった音のまま。つまみは、初めから終わりまで動かさない)
G_P = E('G_P', '1.2')                                        # tablet209 の頭 (初め。できあがった音のまま。段落の平均が、後の段落と同じくらいになる大きさ)
G_Q1 = E('G_Q1', '0.27')                                     # tablet332 (tablet338 の終わりの下。tablet338 より 9 dB 下)
G_Q2 = E('G_Q2', '0.75')                                     # tablet332 (tablet338 が閉じた後。前に出る)
G_14 = E('G_14', '0.167')                                    # トラック 14 (キルトの曲の下)。下の 4 つは、どれも tablet338 より 9 dB 下になる大きさ (響きの付く道は、そのままの道より 9 dB ほど大きく出る)
G_89 = E('G_89', '0.163')                                    # tablet89 (ミサ曲 1 の下)
G_18 = E('G_18', '0.132')                                    # トラック 18 (ミサ曲 1 の下)
G_08 = E('G_08', '0.144')                                    # トラック 8 (ミサ曲 2 の下)
SOLO = [s for s in os.environ.get('SOLO339', '').split(',') if s]
LEAD = 0.25                                                  # 録音は、音の始まりの 0.25 秒前から
sys.argv = [sys.argv[0], '/dev/null']
from compose import *
import compose
CH = json.load(open(CHP))
BANKP = os.path.join(os.path.dirname(os.path.abspath(OUT)), 'bank_empty.json')
json.dump({'recordings': {}, 'samples': []}, open(BANKP, 'w'))
BPM = 60
RATE = lambda semis: 2 ** (semis / 12.0)
mmss = lambda t: '%d:%02d' % (int(t + 1e-6) // 60, int(t + 1e-6) % 60)
# tablet209 の頭 (tablet209 の秒): 声の初めの音は 13.2 秒。トラック 18 の頭は 15.5 秒ごろ。声の 1 つ目の包 (初めの言葉と続き) は 31.2 秒に終わり、2 つ目は 31.7 秒から。終わりの 2.5 秒で消す
P_ON, P_END, P_FOUT = 13.2, 31.7, 2.5
# tablet338 の中の時刻 (tablet338 の秒。compose_tablet338.py の値)
A_ON, A_Q1, A_M1, A_M2, A_M3 = 8.0, 16.0, 80.0, 260.0, 372.0   # ドローン、キルトの曲、ミサ曲 1・2・3
A_BK, A_Q2, A_EQ2 = 565.3, 592.0, 652.7                        # 黒い鍵盤へ、キルトの曲の 2 回目の始まりと終わり
A_KEND, A_END, A_LEN = 708.8, 711.8, 722.5                     # 鍵盤が消え終わる所、ドローンが閉じる所、使う長さ
A_SKIP, A_FIN = E('A_SKIP', '1.5'), E('A_FIN', '0.5')            # tablet338 の初めのドローンは、1.5 秒遅れて、0.5 秒で入る (tablet209 の消えと、半音でぶつかる時間を短くする。重なるのは、終わりの 1 秒だけ)
A_18 = 172.0                                                   # ミサ曲 1 の下が、tablet89 からトラック 18 に替わる所 (小節の線)
A_Q = 660.0                                                    # tablet332 が下に入る所 (キルトの曲の 2 回目が終わった後の、小節の線)
# tablet332 の中の時刻 (tablet332 の秒): 賛美歌が黒い鍵盤に戻る所 356、白い鍵盤に替わる所 408、声の終わりの言葉 420〜436、消え終わり 446
Q_BK, Q_WH, Q_END = 356.0, 408.0, 446.0
# 曲の秒
T_PRE = 8.0                                                  # 初めの音 (2 小節の無音の後): tablet209 の声
OFF = 16.0                                                   # tablet338 の秒 + 16 = 曲の秒 (4 小節。tablet338 の小節の線が、そのまま曲の小節の線になる)
a2 = lambda t: t + OFF
E_PRE = T_PRE + (P_END - P_ON)                               # tablet209 が消え終わる所
T_A, T_Q1, T_M1, T_M2, T_M3, T_BK, T_Q2, E_Q2 = a2(A_ON), a2(A_Q1), a2(A_M1), a2(A_M2), a2(A_M3), a2(A_BK), a2(A_Q2), a2(A_EQ2)
T_18, T_Q, E_KEY, E_A = a2(A_18), a2(A_Q), a2(A_KEND), a2(A_END)
QOFF = T_Q - Q_BK                                            # tablet332 の秒 + QOFF = 曲の秒
T_WH = Q_WH + QOFF                                           # tablet332 が白い鍵盤に替わる所 (tablet338 のドローンが閉じた後)
X0, X1 = T_WH - 4.0, T_WH + 1.0                              # tablet332 のつまみを、下の大きさから前の大きさへ動かす 5 秒
END_T = float(E('END_T', str(Q_END + QOFF)))                 # tablet332 が消え終わる所
XF = 4.0                                                     # 下の音が替わる所: 4 秒で入れ替わる (境目の 2 秒前から 2 秒後まで)
HEAD = 0.25                                                  # トラックの頭 (どれも 0.5 秒から鳴る) の少し前から
OFF_18 = E('OFF_18', '60.6')                                 # トラック 18 だけは、頭からではなく、元の 1 分ごろから (頭は、初めの tablet209 の中でもう鳴っている。量ると、ここからの方が濁らない)
SEM = {'T14': -10, 'T89': -4, 'T18': -4, 'T08': -6}          # 下に置く音の高さ (半音。速さも一緒に): 量って、いちばん濁らない高さ
LO = {'T08': E('LO_08', '120')}                               # 下に置く音の、低い方の端 (元の音の Hz。書いていない組は 60)。トラック 8 は 120 (下げた後では 85 Hz): 6 半音下げると、20〜60 Hz が前の音より強くなったため

def play(rid, beat, gain, semis, off, dur, grp, fin=None, fout=None, faithful=False):
    return dict(rid=rid, beat=beat, gain=gain, semis=semis, off=off, dur=dur, grp=grp, fin=fin, fout=fout, faithful=faithful, lo=LO.get(grp, 60.0))

PLAYS = []
# 初め: tablet209 の頭を、そのままの音で (ステレオも帯域もそのまま。響きを足さない)
PLAYS.append(play('t209', T_PRE - LEAD, G_P, 0, P_ON - LEAD, (P_END - P_ON) + LEAD, 'P', fin=0.2, fout=P_FOUT, faithful=True))
# 前: tablet338 を、初めから終わりまで、そのままの音で (初めのドローンの 1.5 秒だけ、tablet209 の消えに譲る)
PLAYS.append(play('t338', T_A + A_SKIP, G_A, 0, A_ON + A_SKIP, A_LEN - (A_ON + A_SKIP), 'A', fin=A_FIN, fout=0.5, faithful=True))
# 下: 段落ごとに 1 つずつ。テープのように、速さごと移す。トラック 18 のほかは、頭から
BEDS = [('T14', 'track14', T_Q1, T_M1, HEAD, G_14, 4.0, XF), ('T89', 't89', T_M1, T_18, 0.0, G_89, 12.0, XF), ('T18', 't18_s', T_18, T_M2, OFF_18, G_18, XF, XF), ('T08', 'track08', T_M2, T_M3 - 1.0, HEAD, G_08, XF, 8.0)]
BL = []                                                      # tablet89 だけ、12 秒かけて入る (ミサ曲 1 の初めは、音が 1 つずつ間をあけて鳴る。その間に、下からゆっくり現れる)
for i, (grp, rid, a, b, off, g, fi, fo) in enumerate(BEDS):
    r = RATE(SEM[grp]); first, last = i == 0, i == len(BEDS) - 1
    t0 = a if first else a - XF / 2; t1 = b if last else b + XF / 2                          # 初めの 1 つは、キルトの曲の始まりから。終わりの 1 つは、声の 1 秒前に消え終わる
    PLAYS.append(play(rid, t0, g, SEM[grp], off, (t1 - t0) * r, grp, fin=fi * r, fout=fo * r)); BL.append((grp, rid, t0, t1, SEM[grp], off, off + (t1 - t0) * r))
# tablet332: tablet338 の終わりの下に入り、tablet338 が閉じたら前に出る (同じ音を 2 つ、同じ時刻で重ねて、5 秒でつまみを動かす。標本の位置が同じなので、濁らない)
PLAYS.append(play('t332', T_Q - 2.0, G_Q1, 0, Q_BK - 2.0, (X1 - (T_Q - 2.0)), 'Q', fin=4.0, fout=X1 - X0, faithful=True))
PLAYS.append(play('t332', X0, G_Q2, 0, X0 - QOFF, END_T - X0, 'Q', fin=X1 - X0, fout=1.0, faithful=True))
if SOLO: PLAYS = [p for p in PLAYS if p['grp'] in SOLO]
END = END_T
TOTAL = int(E('TOTAL', str(int(math.ceil((END_T + 1.0) / 4.0)))))
bar = lambda t: int(t // 4)
SB = [0, bar(T_A), bar(T_Q1), bar(T_M1), bar(T_M2), bar(T_M3), bar(T_BK) + 1, bar(T_WH)]
FLAT = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B']
def tr(name):
    root = name[:2] if name[1:2] in ('#', 'b') else name[:1]; return FLAT[PC[root] % 12] + name[len(root):]
def harm_at(q):
    """画面の和音の名前: その時に前にいる音から読んだもの (初めは tablet209、真ん中は tablet338、終わりは tablet332)"""
    rid, t = ('t209', P_ON + max(q - T_PRE, 0.0)) if q < T_A + A_SKIP else ('t338', q - OFF) if q < T_WH else ('t332', q - QOFF)
    c = CH[rid]; return tr(c['chords'][min(int(t / c['win']), len(c['chords']) - 1)])
extras = []
def add(v, beat, dbeats, m, gain, label=None, **kw): extras.append(dict(v=v, beat=round(beat, 4), dbeats=round(dbeats, 4), m=int(m), gain=round(gain, 5), label=label, **kw))

def build():
    P_ = Piece(TOTAL)
    for q in range(TOTAL * BPB): P_.harm[q] = harm_at(q)
    for k in range(TOTAL): P_.tempo[k] = BPM; P_.dyn[k] = 0.5
    for v in VOICES: P_.rest_bars(v, 0, TOTAL)
    P_.section(SB[0], 'Preludio — tablet209 の頭 (♩=60)', '初めの 2 小節は無音。%s に、光輪様の声の初めの言葉。%s から、トラック 18。tablet209 の音を、そのまま' % (mmss(T_PRE), mmss(T_PRE + 15.5 - P_ON)))
    P_.section(SB[1], 'Bordone — tablet338 が始まる', '%s から、tablet338 を、終わりまで、できあがった音のまま。初めはドローン (E♭ と B♭)' % mmss(T_A + A_SKIP))
    P_.section(SB[2], 'I. Danza — tablet338 のキルトの曲。下に、トラック 14', '%s から、キルトの曲 (12/18 の鍵盤)。下に、トラック 14 を、10 半音下げて (変ホ短調。速さは 0.56 倍)' % mmss(T_Q1))
    P_.section(SB[3], 'II. Messa I — tablet338 のミサ曲 1。下に、tablet89、続けてトラック 18', '%s から、下に tablet89 を、4 半音下げて (変ロ短調)。%s から、トラック 18 を、4 半音下げて (変ロ短調)' % (mmss(T_M1), mmss(T_18)))
    P_.section(SB[4], 'III. Messa II — tablet338 のミサ曲 2。下に、トラック 8', '%s から、下にトラック 8 を、6 半音下げて (変ホ短調の音。速さは 0.71 倍)。2 人の声の前に、消える' % mmss(T_M2))
    P_.section(SB[5], 'IV. Zeus e la dea — tablet338 だけ。2 人の声', '%s から、ゼウスの声 (中心 195 Hz) と、女神様の声 (その 437 ÷ 195 倍)。ここには、何も重ねない' % mmss(T_M3))
    P_.section(SB[6], 'V. Messa e danza — tablet338 の終わり。下に、tablet332', '%s から、キルトの曲がミサ曲に重なる。%s から、下に tablet332 の、賛美歌が黒い鍵盤に戻る節 (そのままの音)' % (mmss(T_Q2), mmss(T_Q)))
    P_.section(SB[7], 'Explicit — tablet332 の終わり。光輪様の声の終わりの言葉', '%s に、tablet338 が閉じる。tablet332 の賛美歌 (白い鍵盤) と、%s から、声の終わりの言葉' % (mmss(E_A), mmss(420.0 + QOFF)))
    return P_

def post(P_, events, ex):
    for p in PLAYS:
        r = RATE(p['semis']); kw = dict(faithful=True) if p['faithful'] else dict(lo=p['lo']) if p['lo'] != 60.0 else {}
        add('REC', p['beat'], p['dur'] / r * BPM / 60.0, 0, p['gain'], None, src=os.path.join(WDIR, p['rid'] + '.wav'), off=p['off'], fin=p['fin'], fout=p['fout'], semis=p['semis'], rid=p['rid'] + '.wav', tag='', grp=p['grp'], **kw)

# 画面の録音の帯 (tablet209.mp4 と同じ 1 本の帯): 区間ごとに、鳴っている音の名前
REC_TAGS = [[T_PRE, T_A + A_SKIP, 'tablet209 — 光輪様の声の初めの言葉と、トラック 18 (そのままの音)'],
            [T_A + A_SKIP, T_Q1, 'tablet338 — ドローン (E♭ と B♭)'],
            [T_Q1, T_M1, 'tablet338 — キルトの曲 ／ 下に、トラック 14 (10 半音下)'],
            [T_M1, T_18, 'tablet338 — ミサ曲 1 ／ 下に、tablet89 (4 半音下)'],
            [T_18, T_M2, 'tablet338 — ミサ曲 1 ／ 下に、トラック 18 (4 半音下)'],
            [T_M2, T_M3, 'tablet338 — ミサ曲 2 ／ 下に、トラック 8 (6 半音下)'],
            [T_M3, T_BK, 'tablet338 — ミサ曲 3、ゼウスの声 195 Hz、女神様の声 437 Hz (何も重ねない)'],
            [T_BK, T_Q2, 'tablet338 — ミサ曲 3 (黒い鍵盤へ)'],
            [T_Q2, E_Q2, 'tablet338 — ミサ曲 3 (黒い鍵盤) に、キルトの曲が重なる'],
            [E_Q2, T_Q, 'tablet338 — ミサ曲 3 (黒い鍵盤)'],
            [T_Q, T_WH, 'tablet338 — ミサ曲 3 の終わり ／ 下に、tablet332 (賛美歌の黒い鍵盤の節)'],
            [T_WH, END_T, 'tablet332 — 賛美歌の終わりと、光輪様の声の終わりの言葉 (そのままの音)']]
SEC = [['初め (tablet209)', T_PRE, T_A], ['ドローン', T_A, T_Q1], ['I キルトの曲とトラック 14', T_Q1, T_M1], ['II ミサ曲 1 と tablet89', T_M1, T_18], ['II ミサ曲 1 とトラック 18', T_18, T_M2], ['III ミサ曲 2 とトラック 8', T_M2, T_M3],
       ['IV 2 人の声 (tablet338 だけ)', T_M3, T_BK], ['V ミサ曲 3 (黒)', T_BK, T_Q2], ['V ミサ曲 3 とキルトの曲', T_Q2, E_Q2], ['V 終わりと tablet332', T_Q, E_KEY], ['終わり (tablet332)', T_WH, END_T]]
META = {'style': 'recsampler', 'bank': BANKP, 'legend': [], 'vname': {}, 'reverb': [8.0, 2.0, 0.4], 'linear_master': True, 'fixed_peak': E('FIXPEAK', '1.206'), 'fps': 15,   # 13 分近い曲なので、画面は 1 秒に 15 こま。fixed_peak は、仕上げの大きさ (全体の平均が −22.5 dB になる値。量って決めた)
        'rec_tags': [[round(a, 2), round(b, 2), t] for a, b, t in REC_TAGS],
        'title': 'Requiem BADA — CCCXXXIX · Sette nastri',
        'subtitle': '7 つの音のミックス。tablet338 の下を、ほかの音が 1 つずつ順に流れる。♩=60',
        'footer': ['いちばん新しい tablet338 を、できあがった音のまま前に置いた。ほかの 6 つは、順に 1 つずつ。下に置く 4 つは、調を合わせて、テープのように速さごと下げた。',
                   '2 人の声の所には、何も重ねていない。下に置く音からも、金属の高い音を取り除いた。楽器は何も加えない。これは音楽で、薬ではない。'],
        'dose': {'end': END, 'sections': SEC,
                 'marks': {'pre': T_PRE, 'e_pre': E_PRE, 'a': T_A, 'q1': T_Q1, 'm1': T_M1, 't18': T_18, 'm2': T_M2, 'm3': T_M3, 'bk': T_BK, 'q2': T_Q2, 'e_q2': E_Q2, 'q': T_Q, 'e_key': E_KEY, 'e_a': E_A, 'wh': T_WH, 'x0': X0, 'x1': X1, 'end': END_T, 'off': OFF, 'qoff': QOFF}}}

if __name__ == '__main__':
    compose.main(OUT, seed=339, bpm=BPM, builder=build, meta=META, extras=extras, post=post)
    d = json.load(open(OUT))
    h, rem = divmod(int(d['duration'] + 7.0), 60); d['meta']['subtitle'] += '、%d 分 %d 秒' % (h, rem); json.dump(d, open(OUT, 'w'), ensure_ascii=False)   # 終わりに 7 秒付く
    print('bars', d['nbars'], 'duration %.0f s' % d['duration'], 'extras', len(d['extras']), 'fixed_peak', d['meta'].get('fixed_peak'), '| 段落 %s' % SB + (' | 組 %s だけ' % ','.join(SOLO) if SOLO else ''))
    print('時刻: tablet209 の頭 %.1f〜%.1f、tablet338 %.1f〜%.1f (キルト %.1f、ミサ曲 1 %.1f、ミサ曲 2 %.1f、ミサ曲 3 %.1f、黒い鍵盤へ %.1f、キルトの 2 回目 %.1f〜%.1f)、tablet332 %.1f〜%.1f (白い鍵盤へ %.1f、つまみ %.1f〜%.1f)' % (T_PRE, E_PRE, T_A, E_A, T_Q1, T_M1, T_M2, T_M3, T_BK, T_Q2, E_Q2, T_Q, END_T, T_WH, X0, X1))
    print('下の音: ' + ' / '.join('%s %.1f〜%.1f (%+d、元の %.1f〜%.1f 秒)' % (g, a, b, s, o0, o1) for g, _, a, b, s, o0, o1 in BL))
