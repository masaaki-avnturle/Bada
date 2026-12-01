#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Requiem BADA — Tablet Sessions CCCXI · Requiem in due scale (2 つの音階のレクイエム — G♭ の音階のトラック 14 と A♯ の音階のトラック 8 を、11/29 の 2 つの鍵盤に、決まった比で調合する)
  届いたもの: `14 トラック 14.wma` (CCXXIX・CCXXXI で使った、08・16・18 と同じ CD の曲; 嬰ハ短調、3 分 44 秒)・`08 トラック 8.wma`・`tablet304.mp4` (CCCIV)。
    依頼は「薬の調合みたいに、曲を、G♭とA♯の音階で作ってください」。これは音楽で、薬ではない
  読み方 (こちらの判断):
    材料 = tablet304 の 2 つの鍵盤 (11/29 の C・D; 速さも高さも音量もそのまま) と、届いた 2 つのトラック。tablet304 の裏にいたトラック 18 は、今回は届いていないので使わない: その場所にトラック 14 が入る
    「G♭ と A♯ の音階で」= 前半 (鍵盤 C) の裏は G♭ の長音階、後半 (鍵盤 D) の裏は A♯ の短音階。2 つの音階は 7 つの音のうち 6 つが同じで、違うのは 1 つだけ (G♭ の音階のシ = C♭ と、A♯ の音階のド)。
      トラック 14 (嬰ハ短調 = ホ長調の音階) は、テープのように 2 半音上げると G♭ の長音階になる。トラック 8 (イ短調) は、1 半音上げると A♯ の短音階になる (CCCIV と同じ)
    「薬の調合みたいに」= 量って、ふるって、決まった比で混ぜる:
      ふるう — テープは、移す前に、音階のふるい (scala.py) に通す: 音階の外の音の高さだけを 18 dB 下げる (トラック 14 は音の 77% → 99% が G♭ の音階の中、トラック 8 は 93% → 99% が A♯ の音階の中)。鍵盤はふるわない
      量って、決まった比で — 鍵盤 4 に対してテープ 1 (エネルギーの比; 6 dB)。約 8 秒の窓ごとに、鍵盤とテープを量って、テープのつまみを決める (KN14・KN8 = 量った結果)。
        テープだけになる所 (つなぎ目と終わり) は、鍵盤の平均より 3 dB 小さく (CCCIV の終わりと同じくらい)
  形 (CCCIV = tablet304 と同じ骨組み): 1 つ目の録音 C の裏にトラック 14、2 つ目の録音 D の裏にトラック 8。
    トラック 14 の頭は、0.5 秒ずつ動かして、指数の小さい所 (C の −4.0 秒 = C より 4 秒早く回り始めている: 黒い鍵盤の所の全体 0.24、8 秒ごとの最大 0.33)。
    鍵盤がミの和音へ行く所では、裏は息をひそめる (CCCIV と同じ場所)。鍵盤が白い鍵盤へ行く所では、同じテープを半音だけ下げて回す。
      トラック 14 は、半音下げるとヘ長調の音階 (白い鍵盤とシ♭) になる。鍵盤はそこでシを弾くので、そこだけ、シ♭ になる音 (元のラ) も抜いたテープ (6 つの音のふるい) を使う (指数 0.35 → 0.28)
    C が切れた後、トラック 14 は自分の終わり (最後の和音 = 2 半音上げて E♭・G♭・B♭) まで鳴り、その和音の余韻の中で、D が同じ B♭ (= A♯) から始まる。
    D が消える所でトラック 8 が戻り、自分の終わり (1 半音上げて A♯ とファ) まで鳴る
  使い方: python compose_tablet311.py <wav のフォルダ> <chords311.json (analyze_chords.py の出力)> [score_tablet311.json]
    wav のフォルダ: 20261129_091735.wav・20261129_092038.wav = soften282.py を通した 11/29 の録音 (CCCIV と同じ)
                    20261107_140000.wav = python scala.py <トラック 14 の wav> 20261107_140000.wav 0,2,5,7,10 18   (2 半音上げると G♭ の長音階の外になる音を下げる)
                    20261107_140001.wav = python scala.py <トラック 14 の wav> 20261107_140001.wav 0,2,5,7,9,10 18 (白い鍵盤の所用: 元のラも下げる)
                    20261107_080001.wav = python scala.py <トラック 8 の wav>  20261107_080001.wav 1,3,6,8,10 18   (1 半音上げると A♯ の短音階の外になる音を下げる)
"""
import sys, os, json, math
import numpy as np
WDIR, CHP = os.path.abspath(sys.argv[1]), sys.argv[2]; OUT = sys.argv[3] if len(sys.argv) > 3 else 'score_tablet311.json'
E = lambda k, v: float(os.environ.get(k, v))
J = lambda k, v: json.loads(os.environ.get(k, v))
GK = E('GK', '0.28')                                        # 11/29 の録音の音量 (2 つとも; つまみは動かさない)
LIFT = E('LIFT', '9.0')                                     # D の白い鍵盤の、ごく小さな所 (99 秒からの 12 秒) の持ち上げ (dB; CCCIV と同じ)
G14, G8 = E('G14', '0.2'), E('G8', '0.2')                   # テープのつまみの基準 (これに、窓ごとの量 KN14・KN8 を掛ける)
RATIO = E('RATIO', '6.0')                                   # 調合の比: 鍵盤はテープより 6 dB 大きい (エネルギーで 4 対 1)
SOLO = E('SOLO', '3.0')                                     # テープだけになる所 (つなぎ目と終わり): 鍵盤の平均より 3 dB 小さく
HUSH = E('HUSH', '0.2')                                     # 鍵盤が短くミへ行く所 (C の 66〜73 秒): そこだけ、テープのつまみを 5 分の 1 に (量らずに決める; 鍵盤より 12 dB 小さくなる = 息をひそめる)
XF = E('XF', '2.5')                                         # 窓の境目で、つまみを動かす時間 (秒; 境目をまたいで)
FIXPEAK = E('FIXPEAK', '1.00')                              # 仕上げの基準 (linear_master; 山 × 1.2515 ÷ FIXPEAK が 1 を超えないこと)
sys.argv = [sys.argv[0], '/dev/null']
from compose import *
import compose
CH = json.load(open(CHP))
BANKP = os.path.join(os.path.dirname(os.path.abspath(OUT)), 'bank_empty.json')         # サンプラーの音は使わない (録音だけ) ので、空の bank
json.dump({'recordings': {}, 'samples': []}, open(BANKP, 'w'))
RC, RD, R14, R14H, R8 = '20261129_091735', '20261129_092038', '20261107_140000', '20261107_140001', '20261107_080001'
BPM = 60
RATE = lambda semis: 2 ** (semis / 12.0)
COLC, COLD, COL14, COL8 = (150, 195, 240), (245, 215, 150), (170, 225, 190), (250, 235, 190)
# 1 つ目の録音 (C = 11/29 09:17): 最初の和音は録音の 4.69 秒。録音は 174.8 秒で、音が鳴っているまま切れる
C_ON, C_FIRST, C_END, C_FOUT = 4.45, 4.69, 174.8, 1.2
TC0 = 8.2 - C_FIRST                             # 3.51: C の録音の c 秒は曲の c + 3.51 秒 — 最初の和音が 2 小節 (8.2 秒) に鳴る。初めの 2 小節は無音
CE1, CE2 = (36.5, 52.5), (133.5, 162.0)         # C がミの和音へ行く所 (ミ・嬰ヘ・A♯・ド): 裏は鳴らさない
CWHITE = (99.0, 110.5)                          # C の白い鍵盤の所 (ファ・ソ・ラ・シ・ド; 打鍵は 99.03〜109.89 秒)
# 2 つ目の録音 (D = 11/29 09:20): 最初の音は録音の 3.65 秒の A♯。193.9 秒で終わる
D_ON, D_FIRST, D_END, D_FOUT = 3.40, 3.65, 193.9, 3.0
TD0 = E('DFIRST', '193.5') - D_FIRST            # 189.85: D の最初の A♯ が曲の 193.5 秒 — トラック 14 の最後の和音 (曲の 191.9 秒) の 1.6 秒後、その余韻の中 (CCCIV より 9.5 秒遅い)
W0, W1, WX = 98.8, 110.8, 1.0                   # D の白い鍵盤の旋律 2 の、初めのごく小さな所: 98.8 秒で持ち上げ、110.8 秒で戻す
WS1, WS2, WS3 = (56.0, 65.0), (99.0, 125.0), (156.0, 168.0)   # D の白い鍵盤の旋律 3 つ
DE1, DE2 = (11.7, 15.5), (187.5, 193.9)         # D のミの所: 裏は鳴らさない
# 裏のテープ: (鍵盤の録音の秒で) 聞こえる区間 = (始まり, 終わり, 半音, 入る時間, 消える時間, 窓ごとの量[, {cuts: 窓の境目, rid: 使う wav, fix: {窓の番号: 量らずに決めるつまみ}}])。聞こえない間も、テープは回り続ける
#   窓ごとの量 = 鍵盤 4 に対してテープ 1 になるように、量って決めたつまみ (基準 G14・G8 に掛ける)。窓は、区間を同じ長さに分けたもの (境目を書いた所は、その境目)
C14 = E('C14', '-4.0')                          # トラック 14 の頭 (元の 0 秒) — C の −4.0 秒
END14 = 222.3                                   # トラック 14 の音の終わり (元の秒)。最後の和音は元の 215.25 秒
KN14 = J('KN14', '[[0.571,0.857,0.382],[1.64,1.867,0.2,0.867,0.84,1.277],[0.603],[1.105,1.221,1.118],[1.139,0.415,1.159]]')   # 量った結果 (すべて 1 で書き出して量り、合うまで 3 回くり返した)
SEG14 = [(13.5, 34.5, 2, 2.5, 2.0, KN14[0]),                   # トラック 14 を 2 半音上げて (G♭ の長音階)。C の出だしのミが消えてから (13.5 秒)。ミの和音の手前、テープが自分の句を終える所 (34.5 秒) で消える
         (CE1[1], 98.0, 2, 2.0, 2.0, KN14[1], dict(cuts=[59.5, 65.5, 73.0, 81.3, 89.6], fix={2: HUSH})),   # ミの和音の後。テープは、自分の区切りの和音 (C の 55.5 秒) と 1 秒の休み (58.7〜59.7 秒) を通って、静かな中間部へ。
                                                               #   3 つ目の窓 (65.5〜73.0 秒) = 鍵盤が短くミとドへ行く所 (テープのミ♭・シ♭ と半音・全音でぶつかる): 息をひそめる
         (99.3, 110.0, 1, 1.2, 1.2, KN14[2], dict(rid=R14H)),   # C の白い鍵盤の所: 同じテープを 1 半音だけ上げて (= 半音だけ低く)。シ♭ になる音も抜いたテープで
         (110.9, 132.0, 2, 1.5, 2.0, KN14[3]),                  # 黒い鍵盤へ戻る。終わり近くのミの手前 (132.0 秒) で消える
         (CE2[1], None, 2, 1.5, 0.5, KN14[4], dict(cuts=[168.4, C_END]))]   # 終わり近くのミの後。C が切れても (174.8 秒)、トラック 14 の終わりまで。最後の窓 = テープだけの所
D8 = E('D8', '12.0')                            # トラック 8 の頭 (元の 0 秒) — D の 12.0 秒 (CCCIV と同じ; ふるいの後の指数: 黒い鍵盤の所 0.25、白い鍵盤の旋律 0.18・0.22・0.23)
END8 = 241.0
KN8 = J('KN8', '[[1.565,1.282,1.346,1.696,1.02],[0.429],[0.681,0.883,0.997,0.919],[0.277,0.531,0.362],[1.342,1.204,0.595],[0.274],[0.668,0.616],[0.795]]')   # 量った結果
SEG8 = [(DE1[1], 55.5, 1, 3.0, 2.0, KN8[0]),                   # トラック 8 を 1 半音上げて (A♯ の短音階)。D の出だしのミが消えてから (15.5 秒)
        (56.4, 64.6, 0, 1.2, 1.2, KN8[1]),                     # D の白い鍵盤の旋律 1: 同じテープを元の高さで (= 半音だけ低く; イ短調 = 白い鍵盤だけ)
        (65.8, 96.0, 1, 1.5, 2.0, KN8[2]),
        (99.8, 124.8, 0, 1.5, 1.5, KN8[3], dict(cuts=[W1, 117.3])),   # 旋律 2 (初めの窓 = 鍵盤を持ち上げた 12 秒)
        (129.5, 155.3, 1, 2.0, 2.0, KN8[4]),                   # 鍵盤が黒い鍵盤へ戻りきってから (129.5 秒)
        (156.3, 167.4, 0, 1.2, 1.2, KN8[5]),                   # 旋律 3
        (169.4, DE2[0], 1, 1.5, 2.5, KN8[6]),                  # 鍵盤が戻りきってから。D の終わりのミの和音の手前で消える
        (192.5, None, 1, 4.0, 5.0, KN8[7])]                    # D が消える所で戻って、トラック 8 の終わり (元の 241 秒) まで = テープだけの所
TAG14 = {2: 'トラック 14 — 2 半音上げて (G♭ の音階)。鍵盤 4 にテープ 1', 1: 'トラック 14 — 白い鍵盤の所: 半音だけ低く、シ♭ を抜いて'}
TAG8 = {1: 'トラック 8 — 1 半音上げて (A♯ の音階)。鍵盤 4 にテープ 1', 0: 'トラック 8 — 白い鍵盤の旋律: 元の高さで (半音だけ低く)'}
S2, S3, S4, S5, S6, S7, S8, S9, TOTAL = 4, 26, 29, 45, 51, 72, 79, 96, int(E('TOTAL', '110'))
def play(rid, beat, gain, semis, off, dur, lane, color, tag, grp, fin=None, fout=None):
    return dict(rid=rid, beat=beat, gain=gain, semis=semis, off=off, dur=dur, lane=lane, color=color, tag=tag, grp=grp, fin=fin, fout=fout, env=None)
def stretch(rid, T0, a, b, base, lane, color, tag, grp, marks=(), fin=0.1, fout=1.5):
    """録音の a〜b 秒を、録音の 0 秒が曲の T0 秒に来るように置く (速さはそのまま)。marks = [(録音の秒, そこからの倍率, 動かす時間[, 画面に出す名前])]: つまみは、同じ録音どうしのクロスフェードで動かす
    (倍率が前と同じ mark は、音を変えない: 画面に名前を出すためだけの区切り)"""
    pts = [(a, 1.0, fin, tag)] + sorted(marks, key=lambda m: m[0]); out = []
    for k, mk in enumerate(pts):
        o, m, xf = mk[:3]; nxt = pts[k + 1] if k + 1 < len(pts) else None; end = (nxt[0] + nxt[2]) if nxt else b
        out.append(play(rid, T0 + o, base * m, 0, o, end - o, lane, color, mk[3] if len(mk) > 3 else '', grp, fin=xf, fout=(nxt[2] if nxt else fout)))
    c = CH[rid]; env = np.asarray(c['env']); t = np.arange(len(env)) * c.get('env_dt', 0.05); gg = np.full(len(env), out[0]['gain'])   # 画面の波形: 包絡に、つまみの動きを掛けておく
    for k in range(1, len(out)):
        a0, a1 = out[k - 1]['gain'], out[k]['gain']; gg = np.where(t >= out[k]['off'], a0 + (a1 - a0) * np.clip((t - out[k]['off']) / max(out[k]['fin'], 1e-6), 0.0, 1.0), gg)
    envp = [round(float(v), 4) for v in env * gg / max(q['gain'] for q in out)]
    for q in out: q['env'] = envp
    return out
def vtape(rid, T0, c0, segs, send, g, lane, color, tags, grp, kend):
    """裏のテープ: 鍵盤の録音の c0 秒 (曲の T0 + c0 秒; 負なら、鍵盤より先に回り始めている) がテープの元の 0 秒。区間ごとに速さ (半音) を変え、聞こえない間は、初めの区間の速さで回り続ける。
    最後の区間の終わりが None なら、テープの元の send 秒まで。窓ごとの量は、同じテープどうしのクロスフェード (境目をまたいで XF 秒) で動かす。kend = 鍵盤が終わる秒 (それより後の窓は、テープだけの所)。
    返すのは (段の並び, 区間ごとの (曲の始まり, 終わり, 半音, テープの元の始まり, 終わり), 窓ごとの [段の名前, 曲の始まり, 終わり, 量る所の始まり, 終わり, 量, 種類 (pair = 鍵盤と量る / solo = テープだけ / fixed = 量らない), 比 dB])"""
    out = []; pos = 0.0; t = c0; base = RATE(segs[0][2]); log = []; wins = []
    for k, sg in enumerate(segs):
        a, b, s, fi, fo, kn = sg[:6]; opt = sg[6] if len(sg) > 6 else {}; cuts = opt.get('cuts'); r_id = opt.get('rid', rid); fix = opt.get('fix', {}); kn = [fix.get(j, v) for j, v in enumerate(kn)]
        pos += (a - t) * base; r = RATE(s); n = len(kn)
        if b is None: b = a + (send - pos) / r
        ed = [a] + (list(cuts) if cuts else [a + (b - a) * j / n for j in range(1, n)]) + [b]; assert len(ed) == n + 1 and all(ed[j] < ed[j + 1] for j in range(n)), (k, ed)
        pts = [(a, kn[0], fi)] + [(ed[j] - XF / 2, kn[j], XF) for j in range(1, n)]; isl = s != segs[0][2]
        for j, (ta, mm, xf) in enumerate(pts):
            nxt = pts[j + 1] if j + 1 < len(pts) else None; te = (nxt[0] + nxt[2]) if nxt else b; fo_ = nxt[2] if nxt else fo
            assert xf <= (te - ta) / 3 + 1e-6 and fo_ <= (te - ta) / 2 + 1e-6, ('fade', k, j, ta, te, xf, fo_)          # synth は、入りを長さの 1/3、消えを 1/2 までに切る: 切られないこと
            out.append(play(r_id, T0 + ta, g * mm, s, pos + (ta - a) * r, (te - ta) * r, lane, color, tags[s] if j == 0 else '', grp + ('I' if isl else ''), fin=xf * r, fout=fo_ * r))
        for j in range(n):
            solo = ed[j] >= kend - 1e-6; w0 = ed[j] + (fi if j == 0 else 0.0); w1 = ed[j + 1] - (fo if j == n - 1 else 0.0)
            wins.append([grp, round(T0 + ed[j], 3), round(T0 + ed[j + 1], 3), round(T0 + w0, 3), round(T0 + w1, 3), kn[j], 'fixed' if j in fix else 'solo' if solo else 'pair', SOLO if solo else RATIO])
        log.append((T0 + a, T0 + b, s, pos, pos + (b - a) * r)); pos += (b - a) * r; t = b
    return out, log, wins

# 1 つ目の録音 (つまみは動かさない)。画面には、ミの和音の所と白い鍵盤の所の名前を出す (音は変えない区切り)
CL = stretch(RC, TC0, C_ON, C_END, GK, 0, COLC, '11/29 09:17 の鍵盤 — 初めから終わりまで (そのまま)', 'C', fin=0.2, fout=C_FOUT,
             marks=[(CE1[0], 1.0, 0.5, 'ミの和音へ (裏は息をひそめる)'), (CE1[1], 1.0, 0.5), (CWHITE[0], 1.0, 0.5, '白い鍵盤の所 (裏の旋律が、半音下がって流れる)'), (CWHITE[1], 1.0, 0.5), (CE2[0], 1.0, 0.5, 'ミの和音へ (裏は息をひそめる)'), (CE2[1], 1.0, 0.5)])
# 2 つ目の録音。白い鍵盤の旋律 2 の、初めのごく小さな所は持ち上げる (CCCIV と同じ)
DL = stretch(RD, TD0, D_ON, D_END, GK, 1, COLD, '11/29 09:20 の鍵盤 — A♯ から、終わりまで (そのまま)', 'D', fin=0.2, fout=D_FOUT,
             marks=[(WS1[0], 1.0, 0.5, '白い鍵盤の旋律 (裏の旋律が、半音下がって流れる)'), (WS1[1], 1.0, 0.5), (W0, 10 ** (LIFT / 20.0), WX, '白い鍵盤の旋律 — 小さく澄んだ所 (裏の旋律が、半音下がって流れる)'), (W1, 1.0, WX),
                    (WS3[0], 1.0, 0.5, '白い鍵盤の旋律 (裏の旋律が、半音下がって流れる)'), (WS3[1], 1.0, 0.5), (DE2[0], 1.0, 0.5, '終わりのミの和音 (鍵盤だけ)')])
T14, LOG14, WIN14 = vtape(R14, TC0, C14, SEG14, END14, G14, 2, COL14, TAG14, 'T14', C_END)
T8, LOG8, WIN8 = vtape(R8, TD0, D8, SEG8, END8, G8, 3, COL8, TAG8, 'T8', D_END - D_FOUT)
PLAYS = CL + DL + T14 + T8
T14_END, T8_END = LOG14[-1][1], LOG8[-1][1]
CHORD14 = LOG14[-1][0] + (215.25 - LOG14[-1][3]) / RATE(2)       # トラック 14 の最後の和音が鳴る、曲の秒
# 和音の表示: C の録音 → (トラック 14 の終わり: E♭ の短和音 = D♯m) → D の録音 (読み取り)。変ロ・変ホは A♯・D♯ と書く。D が終わった後は A♯ の短い和音 (トラック 8 の終わり)
LEAD = [(p, p['beat'] if k else TC0 + C_FIRST) for k, p in enumerate(CL)] + [(p, p['beat'] if k else TD0 + D_FIRST) for k, p in enumerate(DL)]
SHARP = {'Bb': 'A#', 'Eb': 'D#'}
def sharp(name):
    for a, b in SHARP.items():
        if name.startswith(a): return b + name[len(a):]
    return name
def harm_at(q):
    cur = 'A#m'
    for p, a in LEAD:
        if q >= a:
            c = CH[p['rid']]; ts = p['off'] + max(q - p['beat'], 0.0)
            cur = sharp(c['chords'][min(int(min(ts, p['off'] + p['dur'] - 0.01) / c['win']), len(c['chords']) - 1)])
    if TC0 + C_END + 1.0 <= q < TD0 + D_FIRST: return 'D#m'
    return 'A#m' if q >= TD0 + D_END + 2.0 else cur
extras = []
def add(v, beat, dbeats, m, gain, label=None, **kw): extras.append(dict(v=v, beat=round(beat, 4), dbeats=round(dbeats, 4), m=int(m), gain=round(gain, 4), label=label, **kw))
mmss = lambda t: '%d:%02d' % (int(t) // 60, int(t) % 60)

def build():
    P_ = Piece(TOTAL)
    for q in range(TOTAL * BPB): P_.harm[q] = harm_at(q)
    for k in range(TOTAL): P_.tempo[k] = BPM; P_.dyn[k] = 0.5
    for v in VOICES: P_.rest_bars(v, 0, TOTAL)
    P_.section(0, 'I. Introitus — 鍵盤だけ (♩=60)', '初めの 2 小節は無音。2 小節から 11/29 09:17 の鍵盤 (速さも高さもそのまま)')
    P_.section(S2, 'II. In Sol bemolle — トラック 14 が裏に', '0:17 から、トラック 14 (2 半音上げて、G♭ の音階)。鍵盤 4 にテープ 1。ミの和音の所 (0:38〜0:56) では、裏は息をひそめる')
    P_.section(S3, 'III. Lux — 白い鍵盤の所', '1:43、鍵盤が白い鍵盤へ。裏の旋律は、半音下がって流れ続ける (シ♭ は抜いて)')
    P_.section(S4, 'IV. In Sol bemolle — 黒い鍵盤へ戻る', '%s から鍵盤だけ (ミの和音)。%s にトラック 14 が戻る。鍵盤は %s に切れる' % (mmss(TC0 + 132.0), mmss(TC0 + CE2[1]), mmss(TC0 + C_END)))
    P_.section(S5, 'V. Mi bemolle — つなぎ目', 'トラック 14 が自分の終わりまで。最後の和音 (%s; E♭ の短和音) の余韻の中で、%s、11/29 09:20 の鍵盤が A♯ から' % (mmss(CHORD14), mmss(TD0 + D_FIRST)))
    P_.section(S6, 'VI. In La diesis — トラック 8 が裏に', '%s から、トラック 8 (1 半音上げて、A♯ の音階)。鍵盤 4 にテープ 1。白い鍵盤の旋律 (%s) では、半音下がって流れ続ける' % (mmss(TD0 + DE1[1]), mmss(TD0 + 56.4)))
    P_.section(S7, 'VII. Lux aeterna — 白い鍵盤の旋律', '%s から 25 秒。小さな旋律の周りを、元の高さのトラック 8 が流れる' % mmss(TD0 + 99.8))
    P_.section(S8, 'VIII. In La diesis — 黒い鍵盤へ戻る', '%s に裏が戻る。白い鍵盤の旋律がもう 1 つ (%s)。終わりのミの和音 (%s) は鍵盤だけ' % (mmss(TD0 + 129.5), mmss(TD0 + 156.3), mmss(TD0 + DE2[0])))
    P_.section(S9, 'IX. In paradisum — トラック 8 だけ', '鍵盤が消える所でトラック 8 が戻り、自分の終わり方 (A♯ とファ) で消える')
    return P_

def post(P_, events, ex):
    for p in PLAYS:
        rid, sm, off, dur = p['rid'], p['semis'], p['off'], p['dur']; c = CH.get(rid, {}); r = RATE(sm)
        kw = dict(lane=p['lane'], color=list(p['color']), env=p['env'] or c.get('env'), env_dt=c.get('env_dt', 0.05) / r, env_off=off / r, env_faded=bool(p['env']))
        add('REC', p['beat'], dur / r * BPM / 60.0, 0, p['gain'], None, src=os.path.join(WDIR, rid + '.wav'), off=off, fin=p['fin'], fout=p['fout'], semis=sm, rid=rid + '.wav', tag=p['tag'], grp=p['grp'], **kw)   # 鍵盤・トラック: これまでのテープと同じ重ね方。トラックの移調は速さごと

META = {'style': 'recsampler', 'bank': BANKP, 'rec_lanes': True, 'legend': [], 'vname': {}, 'reverb': [8.0, 2.0, 0.4], 'linear_master': True, 'fixed_peak': FIXPEAK,
        'title': 'Requiem BADA — CCCXI · Requiem in due scale',
        'subtitle': 'G♭ の音階のトラック 14 と、A♯ の音階のトラック 8 を、11/29 の 2 つの鍵盤に調合して。♩=60',
        'footer': ['調合: テープは、音階のふるいに通してから (音階の外の音を 18 dB 下げる)、テープのように移す。トラック 14 は 2 半音上げて G♭ の音階、トラック 8 は 1 半音上げて A♯ の音階。',
                   '比: 鍵盤 4 に対してテープ 1。約 8 秒ごとに量って、テープのつまみを決める。鍵盤は速さも高さも音量もそのまま。',
                   '楽器は何も加えない。これは音楽で、薬ではない。%d 小節。' % TOTAL],
        'dose': {'ratio_db': RATIO, 'xf': XF, 'tc0': TC0, 'td0': TD0, 'c_end': TC0 + C_END, 'd_first': TD0 + D_FIRST, 'd_end': TD0 + D_END, 'chord14': CHORD14, 'windows': WIN14 + WIN8}}

if __name__ == '__main__':
    compose.main(OUT, seed=311, bpm=BPM, builder=build, meta=META, extras=extras, post=post)
    d = json.load(open(OUT))
    h, rem = divmod(int(round(d['duration'])) + 7, 60); d['meta']['subtitle'] += '、%d 分 %d 秒' % (h, rem); json.dump(d, open(OUT, 'w'), ensure_ascii=False)
    print('bars', d['nbars'], 'duration %.0f s' % d['duration'], 'extras', len(d['extras']), 'fixed_peak', d['meta'].get('fixed_peak'),
          '| C %.2f〜%.2f、D %.2f〜%.2f (最初の A♯ %.2f)、トラック 14 %.2f〜%.2f (最後の和音 %.2f)、トラック 8 %.2f〜%.2f' % (TC0 + C_ON, TC0 + C_END, TD0 + D_ON, TD0 + D_END, TD0 + D_FIRST, LOG14[0][0], T14_END, CHORD14, LOG8[0][0], T8_END))
    for name, log in (('14', LOG14), ('8', LOG8)):
        for a, b, s, p0, p1 in log: print('  トラック %-2s 曲の %7.2f〜%7.2f 秒: %+d 半音、テープの元の %6.2f〜%6.2f 秒' % (name, a, b, s, p0, p1))
    for w in WIN14 + WIN8: print('  窓 %-3s %7.2f〜%7.2f (量る所 %7.2f〜%7.2f): 量 %.3f %s 比 %.1f dB' % tuple(w))
    for k, e in enumerate(d['extras']): print('  %2d %7.2f - %7.2f s  gain %.3f  semis %+d  off %6.2f  fin %.2f fout %.2f  lane %d  %-4s %s' % (k, e['t'], e['t'] + e['d'], e['gain'], e['semis'], e['off'], e['fin'] or 0, e['fout'] or 0, e['lane'], e['grp'], e['tag']))
