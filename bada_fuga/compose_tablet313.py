#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Requiem BADA — Tablet Sessions CCCXIII · La traccia 14, in due scale (トラック 14 を全面に — tablet311 のトラック 14 を表のテープにして、初めから終わりまで鳴らす)
  届いたもの: 新しい音は無い。依頼は「tablet311のトラック14を全面にしてください」
  読み方 (こちらの判断):
    「全面に」= 前に出して、曲の全体に鳴らす (全面に出す)。CCCXI では、トラック 14 は裏 (鍵盤 4 に対して 1) で、前半だけ、鍵盤がミの和音へ行く所では止まっていた。
      今回は、トラック 14 が表 (テープ 4 に対して鍵盤 1)。止まらずに、初めから終わりまで 2 回まわる。1 回目は 2 半音上げて G♭ の長音階、2 回目は 3 半音下げて A♯ の短音階
      (トラック 14 は嬰ハ短調。2 半音上げても 3 半音下げても、同じふるいを通したテープが音階に入る)。CCCXI の後半にいたトラック 8 は、場所をトラック 14 に譲る
    鍵盤 (11/29 の C・D) は土台。速さも高さもそのまま。テープが止まらないので、テープと混ぜる所では、鍵盤を同じ音階のふるいに通したものにする (CCCXII と同じ)。
      鍵盤が白い鍵盤へ行く所 (C に 1 つ、D に旋律が 3 つ) は、録音のまま: CCCIV・CCCXI と同じに、テープの方が半音だけ下がる (1 回目は +1 でシ♭ も抜いたテープ、2 回目は −4 = 白い鍵盤だけ)
    比は CCCXII と同じ: テープ 4 に対して鍵盤 1 (6 dB)。約 8 秒の窓ごとに量って、鍵盤のつまみを決める (KN = 量った結果)。鍵盤だけになる所 (D の出だしの 17 秒) は、テープの平均より 3 dB 小さく
  形: テープが先に始まる (2 小節)。8.7 秒後に鍵盤 C。C が切れた後、テープは自分の終わりまで鳴り、最後の和音 (E♭・G♭・B♭) の 1.6 秒後に、鍵盤 D が同じ B♭ (= A♯) から始まる (CCCXI と同じ)。
    D の出だしのミが消えた所 (D の 20.5 秒) から、2 回目のテープ。D が終わった後、テープだけが残って、自分の終わり方で消える
    テープの頭は、0.5 秒ずつ動かして、濁りの指数の小さい所: 1 回目は C の −4.0 秒 (CCCXI と同じ; 指数 0.25、8 秒ごとで 0.34 を超える窓は無い)、2 回目は D の 20.5 秒 (0.24、42 個のうち 3 個)
  使い方: python compose_tablet313.py <wav のフォルダ> <chords313.json (analyze_chords.py の出力)> [score_tablet313.json]
    wav のフォルダ: 20261129_091735.wav・20261129_092038.wav = soften282.py を通した 11/29 の録音 (CCCIV と同じ)
                    20261129_091736.wav = python scala.py 20261129_091735.wav 20261129_091736.wav 0,2,4,7,9 18   (鍵盤 C を G♭ の長音階のふるいに)
                    20261129_092039.wav = python scala.py 20261129_092038.wav 20261129_092039.wav 2,4,7,9,11 18  (鍵盤 D を A♯ の短音階のふるいに)
                    20261107_140000.wav・20261107_140001.wav = ふるいに通したトラック 14 (CCCXI と同じ: 7 つの音 / 白い鍵盤の所用の 6 つの音)
"""
import sys, os, json, math
import numpy as np
WDIR, CHP = os.path.abspath(sys.argv[1]), sys.argv[2]; OUT = sys.argv[3] if len(sys.argv) > 3 else 'score_tablet313.json'
E = lambda k, v: float(os.environ.get(k, v))
G14 = E('G14', '0.33')                                      # 表のテープの音量 (CCCXII のテープと同じ)
GK = E('GK', '0.2')                                         # 鍵盤のつまみの基準 (これに、窓ごとの量 KN を掛ける)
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
RK = ['20261129_091735', '20261129_092038']                 # 11/29 の鍵盤 C (09:17)・D (09:20)。録音のまま
RS = ['20261129_091736', '20261129_092039']                 # C を G♭ の長音階のふるいに / D を A♯ の短音階のふるいに通したもの
R14, R14H = '20261107_140000', '20261107_140001'            # ふるいに通したトラック 14 (7 つの音 / 6 つの音)
KNAME = ['09:17', '09:20']
BPM = 60
RATE = lambda semis: 2 ** (semis / 12.0)
COL14, COLK = (170, 225, 190), [(150, 195, 240), (245, 215, 150)]
# 鍵盤 C: 最初の和音は録音の 4.69 秒。174.8 秒で、音が鳴っているまま切れる。鍵盤 D: 最初の音は 3.65 秒の A♯。193.9 秒で終わる
C_ON, C_FIRST, C_END, C_FOUT = 4.45, 4.69, 174.8, 1.2
D_ON, D_FIRST, D_END, D_FOUT = 3.40, 3.65, 193.9, 3.0
CWHITE = (99.0, 110.5)                          # C の白い鍵盤の所
WS1, WS2, WS3 = (56.0, 65.0), (99.0, 125.0), (156.0, 168.0)   # D の白い鍵盤の旋律 3 つ
END14, CHORD14 = 222.3, 215.25                  # トラック 14 の音の終わり / 最後の和音 (元の秒)
C14, D14 = E('C14', '-4.0'), E('D14', '20.5')   # テープの頭 (元の 0 秒): 1 回目は C の −4.0 秒、2 回目は D の 20.5 秒
T1 = 8.0                                        # 1 回目のテープが始まる、曲の秒 (2 小節)。初めの 2 小節は無音
TC0 = T1 - C14                                  # 12.0: C の録音の c 秒は、曲の c + 12.0 秒 (最初の和音は 16.7 秒)
# テープのつまみ (テープの元の秒, 倍率, 動かす時間): 大きい所を下げる (山を作らない)。元の 56〜60 秒を −2.5 dB、116〜127 秒と再現部 (158〜176 秒) を −3 dB、いちばん大きい所 (194〜200 秒) を −6 dB
M14 = [(54.5, 0.75, 2.0), (61.5, 1.0, 2.0), (115.0, 0.71, 2.0), (127.5, 1.0, 2.0), (157.0, 0.71, 3.0), (176.5, 1.0, 3.0), (193.5, 0.5, 2.0), (200.5, 1.0, 3.0)]
LIFTK = E('LIFTK', '3.95')                     # D の白い鍵盤の旋律 2 の、初めのごく小さな 12 秒: 量らずに、CCCIV と同じ音量に決める (CCCIV の 0.28 × 9 dB = 基準の 3.95 倍)。ここはテープが自分で休む所で、鍵盤が前に出る
KHUSH = {'KD': [(136.0, 142.0)]}                # 鍵盤が息をひそめる所 (録音の秒): 鍵盤の G♭ とテープのファ (どちらも A♯ の音階の中) が 4 秒より長くぶつかる所。窓の量を半分に
# 鍵盤のつまみ: 録音ごとに、時間の順 (鍵盤だけの所は 1 つ、テープと混ぜる所は約 8 秒の窓ごと)。量った結果
#   (すべて 1 で書き出して量り、合うまでくり返した。上げるのは +6 dB まで、下げるのは −12 dB まで)
KN = json.loads(os.environ.get('KN', '{"KC":[1.905,1.017,0.761,1.098,0.495,1.159,0.684,0.284,0.688,0.651,0.679,0.521,0.614,0.491,0.411,0.972,0.879,0.733,0.729,0.532,0.646],"KD":[1.373,0.25,0.585,0.495,0.73,1.564,0.769,0.372,0.63,0.471,3.95,0.478,1.045,0.438,0.588,0.654,0.468,1.416,1.539,0.25,0.671,0.57]}'))
HUSH = E('HUSH', '0.5')                         # 息をひそめる窓 (KHUSH): 量った量の半分に決める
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
def tape_pass(T_head, segs, grp):
    """表のテープを 1 回、初めから終わりまで回す。T_head = テープの元の 0 秒が鳴る、曲の秒。
    segs = [(曲の始まり, 終わり (None = テープの終わりまで), 半音, 使う wav, 入る時間, 消える時間, 画面の名前)]: 区間ごとに速さ (半音) を変える。
    区間の間 (0.7 秒) は鳴らないが、テープは初めの区間の速さで回り続ける。つまみ M14 は、同じテープどうしのクロスフェードで動かす。
    返すのは (段の並び, 区間ごとの (曲の始まり, 終わり, 半音, テープの元の始まり, 終わり))"""
    out = []; pos = 0.0; t = T_head; base = RATE(segs[0][2]); log = []
    for a, b, s, r_id, fi, fo, tag in segs:
        pos += (a - t) * base; r = RATE(s)
        if b is None: b = a + (END14 - pos) / r
        p_end = pos + (b - a) * r
        start = ([1.0] + [m for ms, m, xf in M14 if (ms - pos) / r < 3.0 * xf])[-1]          # 区間の頭に近すぎるつまみは、頭から掛ける。終わりに近すぎるつまみは、次の区間の頭から
        pts = [(a, start, fi)] + [(a + (ms - pos) / r, m, xf) for ms, m, xf in M14 if (ms - pos) / r >= 3.0 * xf and (p_end - ms) / r >= 3.0 * xf]
        for j, (ta, mm, xf) in enumerate(pts):
            nxt = pts[j + 1] if j + 1 < len(pts) else None; te = (nxt[0] + nxt[2]) if nxt else b; fo_ = nxt[2] if nxt else fo
            assert xf <= (te - ta) / 3 + 1e-6 and fo_ <= (te - ta) / 2 + 1e-6, ('fade', grp, a, j, ta, te, xf, fo_)
            out.append(play(r_id, ta, G14 * mm, s, pos + (ta - a) * r, (te - ta) * r, 0, COL14, tag if j == 0 else '', grp, fin=xf * r, fout=fo_ * r))
        log.append((a, b, s, pos, p_end)); pos = p_end; t = b
    return shade(R14, out), log
def windows(a, b):
    """テープと混ぜる所 (録音の a〜b 秒) を、約 8 秒の窓に分ける (同じ長さ; 5 秒より短くしない)"""
    n = max(1, int(round((b - a) / 8.0)))
    while n > 1 and (b - a) / n < 5.0: n -= 1
    return [(a + (b - a) * j / n, a + (b - a) * (j + 1) / n) for j in range(n)]
def chain(k, K0, parts, fin0, foutN):
    """鍵盤 k の録音を、時間の順に並べた区切り parts = [(録音の始まり, 終わり, 使う wav, 種類 (solo = 鍵盤だけ / pair = テープと混ぜる), 画面に出す名前)] でつなぐ。
    pair は約 8 秒の窓に分ける。区切りと窓の境目では、境目をまたいで XF 秒のクロスフェード (つまみを動かす・wav を入れ替える)。
    返すのは (段の並び, 窓ごとの [段の名前, 曲の始まり, 終わり, 量る所の始まり, 終わり, 量, 種類 (pair・solo・fixed = 息をひそめる窓), 比 dB])"""
    name = 'K' + 'CD'[k]; pl = []
    for a, b, rid, kind, tag in parts:
        ws = windows(a, b) if kind == 'pair' else [(a, b)]
        for j, (wa, wb) in enumerate(ws): pl.append([wa, wb, rid, kind, tag if j == 0 else ''])
    kn = list((KN or {}).get(name) or [1.0] * len(pl)); assert len(kn) == len(pl), (name, len(kn), len(pl)); out = []; wins = []; n = len(pl)
    for j, p in enumerate(pl):
        if p[3] == 'lift': p[3] = 'fixed'; kn[j] = LIFTK; p.append('lift')          # 量らずに決める音量
        elif p[3] == 'pair' and HUSH < 1.0 and any(ha <= (p[0] + p[1]) / 2 < hb for ha, hb in KHUSH.get(name, [])): p[3] = 'fixed'; kn[j] = kn[j] * HUSH
    pl = [p[:5] + [len(p) > 5] for p in pl]
    for j, (a, b, rid, kind, tag, lift) in enumerate(pl):
        s = a if j == 0 else a - XF / 2; e = b if j == n - 1 else b + XF / 2; fi = fin0 if j == 0 else XF; fo = foutN if j == n - 1 else XF
        assert fi <= (e - s) / 3 + 1e-6 and fo <= (e - s) / 2 + 1e-6, ('fade', name, j, s, e, fi, fo)          # synth は、入りを長さの 1/3、消えを 1/2 までに切る: 切られないこと
        out.append(play(rid, K0 + s, GK * kn[j], 0, s, e - s, 2 + k, COLK[k], tag, name, fin=fi, fout=fo))
        b0 = a + (fi if j == 0 else XF / 2 if kind != 'pair' else 0.0); b1 = b - (fo if j == n - 1 else XF / 2 if kind != 'pair' else 0.0)
        wins.append([name, round(K0 + a, 3), round(K0 + b, 3), round(K0 + b0, 3), round(K0 + b1, 3), kn[j], 'lift' if lift else kind, SOLO if kind == 'solo' else RATIO])
    return shade(RK[k], out), wins

# 表: トラック 14 の 1 回目 (G♭)。C の白い鍵盤の所だけ、半音下げて回す
TG, TGI = 'トラック 14 — 2 半音上げて (G♭ の音階)。テープ 4 に鍵盤 1', 'トラック 14 — 白い鍵盤の所: 半音だけ低く、シ♭ を抜いて'
TA, TAI = 'トラック 14 — もう一度、3 半音下げて (A♯ の音階)。テープ 4 に鍵盤 1', 'トラック 14 — 白い鍵盤の旋律: 半音だけ低く (白い鍵盤だけ)'
P1, LOG1 = tape_pass(T1, [(T1, TC0 + 98.6, 2, R14, 0.3, 1.2, TG), (TC0 + 99.3, TC0 + 110.0, 1, R14H, 1.0, 1.2, TGI), (TC0 + 110.7, None, 2, R14, 1.0, 0.5, '')], 'T14')
T1_END = LOG1[-1][1]; CHORD1 = LOG1[-1][0] + (CHORD14 - LOG1[-1][3]) / RATE(2)       # 1 回目の終わり / 最後の和音が鳴る、曲の秒
TD0 = CHORD1 + 1.6 - D_FIRST                    # D の最初の A♯ は、最後の和音の 1.6 秒後 (その余韻の中)
T2 = TD0 + D14                                  # 2 回目のテープが始まる、曲の秒
P2, LOG2 = tape_pass(T2, [(T2, TD0 + 55.7, -3, R14, 2.0, 1.2, TA), (TD0 + 56.4, TD0 + 64.6, -4, R14, 1.0, 1.2, TAI), (TD0 + 65.3, TD0 + 99.1, -3, R14, 1.0, 1.2, ''), (TD0 + 106.0, TD0 + 124.8, -4, R14, 1.5, 1.2, TAI),
                          (TD0 + 125.5, TD0 + 155.6, -3, R14, 1.0, 1.2, ''), (TD0 + 156.3, TD0 + 167.4, -4, R14, 1.0, 1.2, TAI), (TD0 + 168.1, None, -3, R14, 1.0, 0.5, '')], 'T14')
T2_END = LOG2[-1][1]; CHORD2 = LOG2[-1][0] + (CHORD14 - LOG2[-1][3]) / RATE(-3)
# 裏: 11/29 の鍵盤 2 つ (土台)。テープと混ぜる所は、その所の音階のふるいに通したもの。白い鍵盤の所と、鍵盤だけの所は、録音のまま
TS, TP, TW = '11/29 %s の鍵盤 — 鍵盤だけ (録音のまま)', '11/29 %s の鍵盤 — 土台 (%s のふるいを通して)', '11/29 %s の鍵盤 — 白い鍵盤の所 (録音のまま)'
PC_ = [(C_ON, CWHITE[0], RS[0], 'pair', TP % (KNAME[0], 'G♭')), (CWHITE[0], CWHITE[1], RK[0], 'pair', TW % KNAME[0]), (CWHITE[1], C_END, RS[0], 'pair', TP % (KNAME[0], 'G♭'))]
PD_ = [(D_ON, D14, RK[1], 'solo', TS % KNAME[1]), (D14, WS1[0], RS[1], 'pair', TP % (KNAME[1], 'A♯')), (WS1[0], WS1[1], RK[1], 'pair', TW % KNAME[1]), (WS1[1], WS2[0], RS[1], 'pair', TP % (KNAME[1], 'A♯')),
       (WS2[0], 110.8, RK[1], 'lift', '11/29 %s の鍵盤 — 白い鍵盤の旋律、小さく澄んだ所 (録音のまま; 鍵盤が前に)' % KNAME[1]), (110.8, WS2[1], RK[1], 'pair', TW % KNAME[1]), (WS2[1], WS3[0], RS[1], 'pair', TP % (KNAME[1], 'A♯')), (WS3[0], WS3[1], RK[1], 'pair', TW % KNAME[1]), (WS3[1], D_END, RS[1], 'pair', TP % (KNAME[1], 'A♯'))]
CL, WC = chain(0, TC0, PC_, 0.2, C_FOUT); DL, WD = chain(1, TD0, PD_, 0.2, D_FOUT); WINS = WC + WD
PLAYS = P1 + P2 + CL + DL
END = T2_END
TOTAL = int(E('TOTAL', str(int(math.ceil((END + 2.0) / 4.0)))))
bar = lambda t: int(t // 4)
SB = [0, bar(TC0 + C_FIRST), bar(TC0 + CWHITE[0]), bar(TC0 + CWHITE[1]), bar(TC0 + C_END), bar(T2), bar(TD0 + WS2[0]), bar(TD0 + WS2[1]), bar(TD0 + D_END)]
# 和音の表示: 表のテープの読み取りを、移した分だけ動かす (♭ で書く)。テープの無い所は、鍵盤の読み取り
FLAT = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B']
def tr(name, semis):
    root = name[:2] if name[1:2] in ('#', 'b') else name[:1]; return FLAT[(PC[root] + semis) % 12] + name[len(root):]
def harm_at(q):
    c = CH[R14]
    for log in (LOG1, LOG2):
        for a, b, s, p0, p1 in log:
            if a <= q < b: return tr(c['chords'][min(int((p0 + (q - a) * RATE(s)) / c['win']), len(c['chords']) - 1)], s)
    for k, K0, a, b in ((0, TC0, C_ON, C_END), (1, TD0, D_ON, D_END)):
        if K0 + a <= q < K0 + b:
            ck = CH[RK[k]]; return tr(ck['chords'][min(int((q - K0) / ck['win']), len(ck['chords']) - 1)], 0)
    return 'Bbm'
extras = []
def add(v, beat, dbeats, m, gain, label=None, **kw): extras.append(dict(v=v, beat=round(beat, 4), dbeats=round(dbeats, 4), m=int(m), gain=round(gain, 4), label=label, **kw))

def build():
    P_ = Piece(TOTAL)
    for q in range(TOTAL * BPB): P_.harm[q] = harm_at(q)
    for k in range(TOTAL): P_.tempo[k] = BPM; P_.dyn[k] = 0.5
    for v in VOICES: P_.rest_bars(v, 0, TOTAL)
    P_.section(SB[0], 'I. Introitus — トラック 14 だけ (♩=60)', '初めの 2 小節は無音。2 小節からトラック 14 (2 半音上げて、G♭ の音階)。テープが表で、終わりまで鳴る')
    P_.section(SB[1], 'II. In Sol bemolle — 鍵盤が土台に', '%s から 11/29 09:17 の鍵盤 (G♭ のふるいを通して)。テープ 4 に鍵盤 1' % mmss(TC0 + C_FIRST))
    P_.section(SB[2], 'III. Lux — 白い鍵盤の所', '%s、鍵盤が白い鍵盤へ (録音のまま)。テープは、半音下がって流れ続ける' % mmss(TC0 + CWHITE[0]))
    P_.section(SB[3], 'IV. In Sol bemolle — 黒い鍵盤へ戻る', 'テープは止まらない。鍵盤は %s に切れる' % mmss(TC0 + C_END))
    P_.section(SB[4], 'V. Mi bemolle — つなぎ目', 'トラック 14 が自分の終わりまで。最後の和音 (%s) の余韻の中で、%s、11/29 09:20 の鍵盤が A♯ から (録音のまま)' % (mmss(CHORD1), mmss(TD0 + D_FIRST)))
    P_.section(SB[5], 'VI. In La diesis — トラック 14 をもう一度', '%s から、トラック 14 を 3 半音下げて (A♯ の音階)。鍵盤は A♯ のふるいを通して。白い鍵盤の旋律 (%s) では、テープが半音下がる' % (mmss(T2), mmss(TD0 + WS1[0])))
    P_.section(SB[6], 'VII. Lux aeterna — 白い鍵盤の旋律', '%s から 26 秒。初めの 7 秒はテープが休んで、小さな旋律だけ。%s から、テープが半音下がって流れる' % (mmss(TD0 + WS2[0]), mmss(TD0 + 106.0)))
    P_.section(SB[7], 'VIII. In La diesis — 黒い鍵盤へ戻る', '白い鍵盤の旋律がもう 1 つ (%s)。鍵盤は %s に終わる' % (mmss(TD0 + WS3[0]), mmss(TD0 + D_END)))
    P_.section(SB[8], 'IX. In paradisum — トラック 14 だけ', 'テープだけが残って、自分の終わり方で消える (最後の和音は %s)' % mmss(CHORD2))
    return P_

def post(P_, events, ex):
    for p in PLAYS:
        rid, sm, off, dur = p['rid'], p['semis'], p['off'], p['dur']; c = CH.get(rid, {}); r = RATE(sm)
        kw = dict(lane=p['lane'], color=list(p['color']), env=p['env'] or c.get('env'), env_dt=c.get('env_dt', 0.05) / r, env_off=off / r, env_faded=bool(p['env']))
        add('REC', p['beat'], dur / r * BPM / 60.0, 0, p['gain'], None, src=os.path.join(WDIR, rid + '.wav'), off=off, fin=p['fin'], fout=p['fout'], semis=sm, rid=rid + '.wav', tag=p['tag'], grp=p['grp'], **kw)   # どれも、これまでのテープと同じ重ね方。テープの移調は速さごと

SEC = [['I トラック 14 だけ (出だし)', T1, TC0 + C_FIRST], ['II 1 回目 (G♭) + 鍵盤 C', TC0 + C_FIRST, TC0 + CWHITE[0]], ['III 白い鍵盤の所', TC0 + CWHITE[0], TC0 + CWHITE[1]], ['IV 1 回目 + 鍵盤 C (続き)', TC0 + CWHITE[1], TC0 + C_END],
       ['V トラック 14 だけ (つなぎ目)', TC0 + C_END + 0.5, CHORD1 - 0.5], ['V 鍵盤 D だけ', TD0 + D_FIRST + 4.0, T2], ['VI 2 回目 (A♯) + 鍵盤 D', T2, TD0 + WS2[0]], ['  白い鍵盤の旋律 1', TD0 + WS1[0], TD0 + WS1[1]], ['VII 白い鍵盤の旋律 2', TD0 + WS2[0], TD0 + WS2[1]],
       ['VIII 2 回目 + 鍵盤 D (続き)', TD0 + WS2[1], TD0 + D_END], ['  白い鍵盤の旋律 3', TD0 + WS3[0], TD0 + WS3[1]], ['IX トラック 14 だけ (終わり)', TD0 + D_END, T2_END - 8.0], ['  消え際', T2_END - 8.0, T2_END]]
BLK1 = [[TC0 + C_FIRST, TC0 + CWHITE[0] - 1], [TC0 + CWHITE[1] + 1, TC0 + C_END]]; BLK2 = [[T2, TD0 + WS1[0] - 1], [TD0 + WS1[1] + 1, TD0 + WS2[0] - 1], [TD0 + WS2[1] + 1, TD0 + WS3[0] - 1], [TD0 + WS3[1] + 1, TD0 + D_END]]
WHT = [[TC0 + CWHITE[0] + 1, TC0 + CWHITE[1] - 1], [TD0 + WS1[0] + 1, TD0 + WS1[1] - 1], [TD0 + WS2[0] + 1, TD0 + WS2[1] - 1], [TD0 + WS3[0] + 1, TD0 + WS3[1] - 1]]
META = {'style': 'recsampler', 'bank': BANKP, 'rec_lanes': True, 'legend': [], 'vname': {}, 'reverb': [8.0, 2.0, 0.4], 'linear_master': True, 'fixed_peak': FIXPEAK,
        'title': 'Requiem BADA — CCCXIII · La traccia 14, in due scale',
        'subtitle': 'トラック 14 を全面に: G♭ の音階で 1 回、A♯ の音階でもう 1 回。11/29 の 2 つの鍵盤が土台。♩=60',
        'footer': ['トラック 14 が表で、初めから終わりまで鳴る。1 回目は 2 半音上げて G♭ の音階、2 回目は 3 半音下げて A♯ の音階 (同じふるいを通したテープを、テープのように移す)。',
                   '比: テープ 4 に対して鍵盤 1。約 8 秒ごとに量って、鍵盤のつまみを決める。テープと混ぜる所では、鍵盤も同じ音階のふるいに通す。白い鍵盤の所は録音のままで、テープが半音下がる。',
                   '鍵盤は速さも高さもそのまま。楽器は何も加えない。これは音楽で、薬ではない。%d 小節。' % TOTAL],
        'dose': {'ratio_db': RATIO, 'solo_db': SOLO, 'xf': XF, 'hush': HUSH, 'lo': 0.25, 'hi': 2.0, 'kstems': ['KC', 'KD'], 'tstems': ['T14'], 'end': END, 'tapes': [[T1, T1_END], [T2, T2_END]],
                 'pairspans': [[TC0 + C_FIRST, TC0 + C_END], [T2, TD0 + D_END]], 'windows': WINS, 'sections': SEC,
                 'views': [['初め', 6, 30], ['つなぎ目', int(TC0 + C_END - 8), int(T2 + 12)], ['鍵盤 D の終わり', int(TD0 + D_END - 12), int(TD0 + D_END + 16)], ['終わり', int(T2_END - 24), int(T2_END + 8)]],
                 'profiles': [['トラック 14 (1 回目; 2 半音上)', 'tape', [[T1, TC0 + CWHITE[0] - 1], [TC0 + CWHITE[1] + 1, T1_END]]], ['トラック 14 (2 回目; 3 半音下)', 'tape', BLK2 + [[TD0 + D_END, T2_END]]], ['トラック 14 (白い鍵盤の所 4 つ)', 'tape', WHT],
                              ['鍵盤 C (G♭ のふるい; 黒い鍵盤の所)', 'keys', BLK1], ['鍵盤 D (A♯ のふるい; 黒い鍵盤の所)', 'keys', BLK2], ['鍵盤 (白い鍵盤の所 4 つ; 録音のまま)', 'keys', WHT], ['鍵盤 D だけの所 (録音のまま)', 'keys', [[TD0 + D_FIRST, T2 - 1]]],
                              ['1 回目の曲の全部 (黒い鍵盤の所)', 'mix', BLK1], ['2 回目の曲の全部 (黒い鍵盤の所)', 'mix', BLK2], ['白い鍵盤の所 4 つの曲の全部', 'mix', WHT], ['曲の全部', 'mix', [[T1, T2_END]]]]}}

if __name__ == '__main__':
    compose.main(OUT, seed=313, bpm=BPM, builder=build, meta=META, extras=extras, post=post)
    d = json.load(open(OUT))
    h, rem = divmod(int(round(d['duration'])) + 7, 60); d['meta']['subtitle'] += '、%d 分 %d 秒' % (h, rem); json.dump(d, open(OUT, 'w'), ensure_ascii=False)
    print('bars', d['nbars'], 'duration %.0f s' % d['duration'], 'extras', len(d['extras']), 'fixed_peak', d['meta'].get('fixed_peak'),
          '| 1 回目 %.2f〜%.2f (最後の和音 %.2f)、鍵盤 C %.2f〜%.2f、鍵盤 D %.2f〜%.2f (最初の A♯ %.2f)、2 回目 %.2f〜%.2f (最後の和音 %.2f) | 段落 %s' % (T1, T1_END, CHORD1, TC0 + C_ON, TC0 + C_END, TD0 + D_ON, TD0 + D_END, TD0 + D_FIRST, T2, T2_END, CHORD2, SB))
    for name, log in (('1 回目', LOG1), ('2 回目', LOG2)):
        for a, b, s, p0, p1 in log: print('  %s 曲の %7.2f〜%7.2f 秒: %+d 半音、テープの元の %6.2f〜%6.2f 秒' % (name, a, b, s, p0, p1))
    print('窓の数: ' + ' '.join('%s %d' % (n, sum(w[0] == n for w in WINS)) for n in ('KC', 'KD')) + ' | pair %d、solo %d、fixed %d: %s' % (sum(w[6] == 'pair' for w in WINS), sum(w[6] == 'solo' for w in WINS), sum(w[6] == 'fixed' for w in WINS), ' '.join('%s %.1f〜%.1f' % (w[0], w[1], w[2]) for w in WINS if w[6] == 'fixed')))
    for k, e in enumerate(d['extras']):
        if e['grp'].startswith('T') or e['tag']: print('  %3d %7.2f - %7.2f s  gain %.3f  semis %+d  off %6.2f  fin %.2f fout %.2f  lane %d  %-3s %s' % (k, e['t'], e['t'] + e['d'], e['gain'], e['semis'], e['off'], e['fin'] or 0, e['fout'] or 0, e['lane'], e['grp'], e['tag']))
