#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Requiem BADA — Tablet Sessions CCCV · Requiem su due tracce, con voce (2 つのトラックの上のレクイエム、声と — tablet304 に、tablet233 の声を重ねる)
  届いたもの: 新しい音は無い。依頼は「tablet304 に、vocal233 を違和感ないように、重ねてください」
  読み方 (こちらの判断):
    「vocal233」= 前に送った tablet233 の声だけのファイル (tablet233_voce_sola.mp3)。これまで届いている calma の声と 1 バイトも違わない。声は作り換えない (高さも速さも音色もそのまま)
    「tablet304 に … 重ねて」= CCCIV の曲は変えない (置く位置も、裏のつまみも、鍵盤と裏の比も同じ)。その上に声を 1 回
    「違和感ないように」= 声が曲の外から貼り付いたように聞こえないこと、と読んだ。そのために決めたこと:
      入り方は tablet233 と同じ: 2 小節から声だけ、4 小節から曲 (曲の全体を 2 小節 = 8 秒遅らせる; CCCII と同じ形)。曲は初めから声の下の音量で入る (途中でつまみを下げない)
      声が話している間は、曲の全体を同じつまみで下げる (曲の中の比は変えない; 声が曲より 9 dB 大きい = CCCII と同じ比)。声の最後の言葉が消える所から、4.5 秒かけて戻す。その 2 秒後にトラック 8 が入る
      声と同じ音を、曲と同じ広間の響きにだけ薄く送る (乾いた声より 10 dB 小さい; CCC・CCCII と同じ量)
      声の静かな話し始めは、つまみで持ち上げる (CCXCVI からと同じ)
      声の高さは合わせない: 話し声で、基音は 9.6 半音の幅に散らばり、決まった音名に集まっていない (A♯ の短音階の中 56%; 散らばっていれば 58%)
    声は前半 (1 つ目の鍵盤とトラック 18) に置く。後半の白い鍵盤の旋律 (懐かしさが出ている音の部分) には、声を掛けない
  曲 (CCCIV のまま): 1 つ目の録音 C の裏にトラック 18 (4 半音下げて)、2 つ目の録音 D の裏にトラック 8 (1 半音上げて)。鍵盤が白い鍵盤へ行く所では、同じテープを半音だけ下げて流す。
    鍵盤がミの和音へ行く所では、裏は息をひそめる。C が切れた後、トラック 18 の最後の和音の中で D が同じ A♯ から始まる。D が消える所でトラック 8 が戻り、自分の終わりまで鳴る
  使い方: python compose_tablet305.py <wav のフォルダ (20261108_145525.wav = 届いた calma の声をそのまま wav に, 20261129_091735.wav・20261129_092038.wav = soften282.py を通した 11/29 の録音,
          20261107_180000.wav = トラック 18, 20261107_080000.wav = トラック 8; どちらも届いた wma をそのまま wav に)> <chords305.json (analyze_chords.py の出力)> [score_tablet305.json]
"""
import sys, os, json, math
import numpy as np
WDIR, CHP = os.path.abspath(sys.argv[1]), sys.argv[2]; OUT = sys.argv[3] if len(sys.argv) > 3 else 'score_tablet305.json'
E = lambda k, v: float(os.environ.get(k, v))
GV = E('GV', '0.95')                                        # 声の音量 (CCXCVI からと同じ)
VLIFT = [(0.0, 5.5), (30.0, 4.0), (42.0, 2.5), (60.0, 1.5), (72.0, 0.7), (82.0, 0.0)]   # 静かな話し始めの持ち上げ: (録音の秒, dB)、3 秒のクロスフェードで
HALO = E('HALO', '0.125')                                   # 声に足す響き: 声と同じ音を、残響にだけ送る時の倍率 (声のつまみに掛ける; 乾いた声より 10 dB 小さい響き)
BED = E('BED', '0.45')                                      # 声が話している間の、曲の全体のつまみ (鍵盤も裏のトラックも同じ倍率: 曲の中の比は CCCIV のまま)。声が曲より 9 dB 大きくなる所 (CCCII と同じ比)
GK = E('GK', '0.28')                                        # 11/29 の録音の音量 (2 つとも; CCCIV と同じ)
LIFT = E('LIFT', '9.0')                                     # D の白い鍵盤の、ごく小さな所 (99 秒からの 12 秒) の持ち上げ (dB)
G18, G8 = E('G18', '0.15'), E('G8', '0.21')                 # 裏のトラックの音量: トラック 18 / トラック 8 (鍵盤より 5〜6 dB 小さく)
FIXPEAK = E('FIXPEAK', '1.00')                              # 仕上げの基準 (linear_master; 山 × 1.2515 ÷ FIXPEAK が 1 を超えないこと)
sys.argv = [sys.argv[0], '/dev/null']
from compose import *
import compose
CH = json.load(open(CHP))
BANKP = os.path.join(os.path.dirname(os.path.abspath(OUT)), 'bank_empty.json')         # サンプラーの音は使わない (録音だけ) ので、空の bank
json.dump({'recordings': {}, 'samples': []}, open(BANKP, 'w'))
RV, RC, RD, R18, R8 = '20261108_145525', '20261129_091735', '20261129_092038', '20261107_180000', '20261107_080000'
BPM = 60
RATE = lambda semis: 2 ** (semis / 12.0)
COLV, COLC, COLD, COL18, COL8 = (255, 214, 150), (150, 195, 240), (245, 215, 150), (200, 180, 240), (250, 235, 190)
# 声 (calma = tablet233 の声): ファイルの 4.86 秒から (話し始めは 5.36 秒、話し終わりは 196.5 秒)
V_OFF, V_ON, V_LEN = 4.86, 5.36, 198.46
V1 = 8.0 - (V_ON - V_OFF)                       # 7.5: 2 小節 (8 秒) から話し始める。話し終わりは曲の 199.1 秒
# 1 つ目の録音 (C = 11/29 09:17): 最初の和音は録音の 4.69 秒。録音は 174.8 秒で、音が鳴っているまま切れる
C_ON, C_FIRST, C_END, C_FOUT = 4.45, 4.69, 174.8, 1.2
TC0 = 16.2 - C_FIRST                            # 11.51: C の録音の c 秒は曲の c + 11.51 秒 — 最初の和音が 4 小節 (16.2 秒) に鳴る (CCCIV より 2 小節遅い)
CE1, CE2 = (36.5, 52.5), (133.5, 162.0)         # C がミの和音へ行く所 (ミ・嬰ヘ・A♯・ド = A♯ の短調の増 6 の和音; 37〜38 秒にレとミ、44〜52 秒に和音 / 134〜138 秒、148〜150 秒、156〜162 秒にミ): 裏は鳴らさない
CWHITE = (99.0, 110.5)                          # C の白い鍵盤の所 (打鍵は 99.03〜109.89 秒; 110.67 秒で黒い鍵盤へ戻る)
# 2 つ目の録音 (D = 11/29 09:20): 最初の音は録音の 3.65 秒の A♯。193.9 秒で終わる
D_ON, D_FIRST, D_END, D_FOUT = 3.40, 3.65, 193.9, 3.0
TD0 = 192.0 - D_FIRST                           # 188.35: D の録音の d 秒は曲の d + 188.35 秒 — 最初の A♯ が 48 小節 (192 秒) に鳴る (C は 186.3 秒に切れる)
DX1, XD1 = E('DX1', '9.0'), E('XD1', '4.5')     # 声の最後の言葉が消える所で、D のつまみを戻す: D の 9.0〜13.5 秒 (曲の 197.35〜201.85 秒; 最後の言葉は 197.9 秒まで。トラック 8 は 203.85 秒から)
W0, W1, WX = 98.8, 110.8, 1.0                   # D の白い鍵盤の旋律 2 の、初めのごく小さな所: 98.8 秒で持ち上げ、110.8 秒で戻す
WS1, WS2, WS3 = (56.0, 65.0), (99.0, 125.0), (156.0, 168.0)   # D の白い鍵盤の旋律 3 つ (懐かしさが出ている音の部分)
DE1, DE2 = (11.7, 15.5), (187.5, 193.9)         # D のミの所 (12〜15 秒のミ・ファ・嬰ヘ、終わりの嬰ヘ・A♯・ミ): 裏は鳴らさない
# 裏のテープ: (鍵盤の録音の秒で) 聞こえる区間 = (始まり, 終わり, 半音, 入る時間, 消える時間, つまみ[, 途中のつまみ = [(秒, つまみ, 動かす時間)]])。聞こえない間も、テープは回り続ける
#   つまみ: テープの音が大きい所で下げ、小さい所で上げる (鍵盤より 5〜6 dB 小さく、を保つ; 動かす幅は ±3 dB)
C18 = E('C18', '11.0')                          # トラック 18 の頭 (元の 0 秒) — C の 11.0 秒 (0.5 秒ずつ動かして: 黒い鍵盤の所の全体 0.30、8 秒ごとの最大が 0.37 でいちばん小さい)
ISL18 = E('ISL18', '0.8')                       # C の白い鍵盤の所での、裏のつまみ (鍵盤より 7 dB 小さく: テープの旋律に、鍵盤のファと半音でぶつかる音があるので、小さめに)
K18A, K18B, K18C, K18D, K18E = E('K18A', '1.0'), E('K18B', '0.7'), E('K18C', '1.3'), E('K18D', '1.25'), E('K18E', '1.2')
K18LOW, K18F = E('K18LOW', '0.35'), E('K18F', '0.8')       # テープが音階の外の和音 (4 半音下げてド・ミ・ソ) を通る 5 秒 / 鍵盤がファを打ち続ける所 (テープは嬰ヘ) のつまみ
SEG18 = [(13.5, CE1[0], -4, 3.5, 2.0, K18A),                # トラック 18 を 4 半音下げて (A♯ の短音階)。C の出だしのミが消えてから (13.5 秒)。ミの和音の手前で消える
         (CE1[1], 98.0, -4, 2.0, 2.0, K18B, [(73.5, K18LOW, 2.0), (78.5, K18C, 3.0)]),   # ミの和音の後。テープの大きい所 (元の 31〜50 秒) は下げて、小さい所 (53〜69 秒) は上げる
         (99.3, 110.0, -5, 1.2, 1.2, ISL18),                # C の白い鍵盤の所: 同じテープを 5 半音下げて (= 半音だけ低く)
         (110.9, CE2[0], -4, 1.5, 2.0, K18F, [(116.0, K18D, 3.0)]),   # 黒い鍵盤へ戻る
         (CE2[1], None, -4, 1.5, 4.0, K18E)]                # 終わり近くのミの後。C が切れても、トラック 18 の最後の和音 (元の 140 秒) まで
END18 = 140.5
D8 = E('D8', '12.0')                            # トラック 8 の頭 (元の 0 秒) — D の 12.0 秒 (0.5 秒ずつ動かして: 黒い鍵盤の所 0.28、白い鍵盤の旋律 0.21・0.24・0.23)
INTRO8, D8B, D8X = E('INTRO8', '1.5'), E('D8B', '36.0'), E('D8X', '14.0')   # トラック 8 の静かな出だし (元の 0〜30 秒は、曲の平均より 4〜7 dB 小さい) のつまみ。D の 36 秒から 14 秒かけて戻す (テープの音が自分で大きくなっていく所)
ISL8A, ISL8B, ISL8C, ISL8D = E('ISL8A', '0.64'), E('ISL8B', '0.43'), E('ISL8C', '0.57'), E('ISL8D', '0.42')   # 白い鍵盤の旋律 1・2 (初めの 12 秒 / その先)・3 での、裏のつまみ (小さな旋律より 3 dB 小さく)
K8L = E('K8L', '0.75')                          # トラック 8 の後半 (元の 135 秒から; 前半より 2〜3 dB 大きい) のつまみ
POST8, P8IN = E('POST8', '1.0'), E('P8IN', '192.5')         # D が終わった後のトラック 8 (つまみ; 入り始める D の秒)
SEG8 = [(DE1[1], 55.5, 1, 3.0, 2.0, INTRO8, [(D8B, 1.0, D8X)]),       # トラック 8 を 1 半音上げて (A♯ の短音階)。D の出だしのミが消えてから (15.5 秒)
        (56.4, 64.6, 0, 1.2, 1.2, ISL8A),                   # D の白い鍵盤の旋律 1: 同じテープを元の高さで (= 半音だけ低く)
        (65.8, 96.0, 1, 1.5, 2.0, 1.0),                     #   (元の 88〜92 秒のテープに、音階の外の音 (1 半音上げてシ) がある: その手前で消える)
        (99.8, 124.8, 0, 1.5, 1.5, ISL8B, [(W1 - 0.5, ISL8C, 2.0)]),  # 旋律 2 (小さく澄んだ 12 秒の間は、裏もいっそう小さく)
        (129.5, 155.3, 1, 2.0, 2.0, 1.0, [(137.0, K8L, 4.0)]),        # 鍵盤が黒い鍵盤へ戻りきってから (129.5 秒)。テープが自分で 5 秒休む所 (D の 137〜141 秒) で、つまみを下げる
        (156.3, 167.4, 0, 1.2, 1.2, ISL8D),                 # 旋律 3
        (169.4, DE2[0], 1, 1.5, 2.5, K8L),                  # 鍵盤が戻りきってから。D の終わりのミの和音の手前で消える
        (P8IN, None, 1, 4.0, 5.0, POST8)]                   # D が消える所で戻って、トラック 8 の終わり (元の 241 秒) まで
END8 = 241.0
S2, S3, S4, S5, S6, S7, S8, S9, TOTAL = 6, 28, 31, 47, 51, 72, 79, 96, int(E('TOTAL', '109'))
def play(rid, beat, gain, semis, off, dur, lane, color, tag, grp, fin=None, fout=None, faithful=False, wet=False):
    return dict(rid=rid, beat=beat, gain=gain, semis=semis, off=off, dur=dur, lane=lane, color=color, tag=tag, grp=grp, fin=fin, fout=fout, faithful=faithful, wet=wet, env=None)
def send(p, k, grp):                            # 同じ音を、残響にだけ送る (乾いた音は出さない): 響きの量を、このつまみで決める
    return dict(p, gain=p['gain'] * k, faithful=False, wet=True, tag='', grp=grp, env=None)
def stretch(rid, T0, a, b, base, lane, color, tag, grp, marks=(), fin=0.1, fout=1.5, faithful=False):
    """録音の a〜b 秒を、録音の 0 秒が曲の T0 秒に来るように置く (速さはそのまま)。marks = [(録音の秒, そこからの倍率, 動かす時間[, 画面に出す名前])]: つまみは、同じ録音どうしのクロスフェードで動かす
    (倍率が前と同じ mark は、音を変えない: 画面に名前を出すためだけの区切り)"""
    pts = [(a, 1.0, fin, tag)] + sorted(marks, key=lambda m: m[0]); out = []
    for k, mk in enumerate(pts):
        o, m, xf = mk[:3]; nxt = pts[k + 1] if k + 1 < len(pts) else None; end = (nxt[0] + nxt[2]) if nxt else b
        out.append(play(rid, T0 + o, base * m, 0, o, end - o, lane, color, mk[3] if len(mk) > 3 else '', grp, fin=xf, fout=(nxt[2] if nxt else fout), faithful=faithful))
    c = CH[rid]; env = np.asarray(c['env']); t = np.arange(len(env)) * c.get('env_dt', 0.05); gg = np.full(len(env), out[0]['gain'])   # 画面の波形: 包絡に、つまみの動きを掛けておく
    for k in range(1, len(out)):
        a0, a1 = out[k - 1]['gain'], out[k]['gain']; gg = np.where(t >= out[k]['off'], a0 + (a1 - a0) * np.clip((t - out[k]['off']) / max(out[k]['fin'], 1e-6), 0.0, 1.0), gg)
    envp = [round(float(v), 4) for v in env * gg / max(q['gain'] for q in out)]
    for q in out: q['env'] = envp
    return out
def vtape(rid, T0, c0, segs, send, g, lane, color, name, grp):
    """裏のテープ: 鍵盤の録音の c0 秒 (曲の T0 + c0 秒) がテープの元の 0 秒。区間ごとに速さ (半音) を変え、聞こえない間は、初めの区間の速さ (黒い鍵盤の所の速さ) で回り続ける。
    最後の区間の終わりが None なら、テープの元の send 秒まで。途中のつまみは、同じテープどうしのクロスフェードで動かす。返すのは (段の並び, 区間ごとの (曲の始まり, 終わり, 半音, テープの元の始まり, 終わり))"""
    out = []; pos = 0.0; t = c0; base = RATE(segs[0][2]); log = []
    for k, sg in enumerate(segs):
        a, b, s, fi, fo, m = sg[:6]; marks = list(sg[6]) if len(sg) > 6 else []
        pos += (a - t) * base; r = RATE(s)
        if b is None: b = a + (send - pos) / r
        tag = 'トラック %s — %s' % (name, {-4: '4 半音下げて (A♯ の音階)', -5: '白い鍵盤の所: 5 半音下げて (半音だけ低く)', 1: '1 半音上げて (A♯ の音階)', 0: '白い鍵盤の旋律: 元の高さで (半音だけ低く)'}[s])
        pts = [(a, m, fi)] + marks
        for j, (ta, mm, xf) in enumerate(pts):
            nxt = pts[j + 1] if j + 1 < len(pts) else None; te = (nxt[0] + nxt[2]) if nxt else b
            out.append(play(rid, T0 + ta, g * mm, s, pos + (ta - a) * r, (te - ta) * r, lane, color, tag if j == 0 else '', grp + ('I' if s in (-5, 0) else ''), fin=xf * r, fout=(nxt[2] if nxt else fo) * r))
        log.append((T0 + a, T0 + b, s, pos, pos + (b - a) * r)); pos += (b - a) * r; t = b
    return out, log

# 声: 届いた声をそのまま 1 回 (帯域を削らず、全体の残響を掛けずに前に)。静かな話し始めだけ、つまみで持ち上げる。同じ音を、曲と同じ広間の響きにだけ薄く送る
VL = stretch(RV, V1 - V_OFF, V_OFF, V_LEN, GV * 10 ** (VLIFT[0][1] / 20.0), 0, COLV, 'tablet233 の声 (calma) — 2 小節から', 'V',
             marks=[(o, 10 ** ((db - VLIFT[0][1]) / 20.0), 3.0) for o, db in VLIFT[1:]], fin=0.3, fout=2.0, faithful=True)
# 1 つ目の録音 (声の下で; つまみは動かさない)。画面には、ミの和音の所と白い鍵盤の所の名前を出す (音は変えない区切り)
CL = stretch(RC, TC0, C_ON, C_END, GK * BED, 1, COLC, '11/29 09:17 の鍵盤 — 初めから終わりまで (声の下で)', 'C', fin=0.2, fout=C_FOUT,
             marks=[(CE1[0], 1.0, 0.5, 'ミの和音へ (裏は息をひそめる)'), (CE1[1], 1.0, 0.5), (CWHITE[0], 1.0, 0.5, '白い鍵盤の所 (裏の旋律が、半音下がって流れる)'), (CWHITE[1], 1.0, 0.5), (CE2[0], 1.0, 0.5, 'ミの和音へ (裏は息をひそめる)'), (CE2[1], 1.0, 0.5)])
# 2 つ目の録音: 声が話し終わってから、つまみを CCCIV の音量へ戻す。白い鍵盤の旋律 2 の、初めのごく小さな所は持ち上げる
UP = 1.0 / BED; LF = UP * 10 ** (LIFT / 20.0)
DL = stretch(RD, TD0, D_ON, D_END, GK * BED, 2, COLD, '11/29 09:20 の鍵盤 — A♯ から、終わりまで', 'D', fin=0.2, fout=D_FOUT,
             marks=[(DX1, UP, XD1), (WS1[0], UP, 0.5, '白い鍵盤の旋律 (裏の旋律が、半音下がって流れる)'), (WS1[1], UP, 0.5), (W0, LF, WX, '白い鍵盤の旋律 — 小さく澄んだ所 (裏の旋律が、半音下がって流れる)'), (W1, UP, WX),
                    (WS3[0], UP, 0.5, '白い鍵盤の旋律 (裏の旋律が、半音下がって流れる)'), (WS3[1], UP, 0.5), (DE2[0], UP, 0.5, '終わりのミの和音 (鍵盤だけ)')])
T18, LOG18 = vtape(R18, TC0, C18, SEG18, END18, G18 * BED, 3, COL18, '18', 'T18')    # トラック 18 は、最後の和音まで声の下
T8, LOG8 = vtape(R8, TD0, D8, SEG8, END8, G8, 4, COL8, '8', 'T8')                    # トラック 8 は、声が終わってから入る (CCCIV の音量)
PLAYS = VL + [send(p, HALO, 'H') for p in VL] + CL + DL + T18 + T8
T18_END, T8_END = LOG18[-1][1], LOG8[-1][1]
# 和音の表示: C の録音 → D の録音 (読み取り)。A♯ の音階なので、変ロ・変ホは A♯・D♯ と書く。D が終わった後は A♯ の短い和音 (トラック 8 の終わり)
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
    return 'A#m' if q >= TD0 + D_END + 2.0 else cur
extras = []
def add(v, beat, dbeats, m, gain, label=None, **kw): extras.append(dict(v=v, beat=round(beat, 4), dbeats=round(dbeats, 4), m=int(m), gain=round(gain, 4), label=label, **kw))

def build():
    P_ = Piece(TOTAL)
    for q in range(TOTAL * BPB): P_.harm[q] = harm_at(q)
    for k in range(TOTAL): P_.tempo[k] = BPM; P_.dyn[k] = 0.5
    for v in VOICES: P_.rest_bars(v, 0, TOTAL)
    P_.section(0, 'I. Introitus — 声、そして鍵盤 (♩=60)', '初めの 2 小節は無音。2 小節から tablet233 の声 (calma)。4 小節から 11/29 09:17 の鍵盤 (A♯ の音階)')
    P_.section(S2, 'II. Requiem I — トラック 18 が裏に', '0:25 から、トラック 18 (4 半音下げて)。鍵盤がミの和音へ行く所 (0:48〜1:04) では、裏は息をひそめる')
    P_.section(S3, 'III. Lux — 白い鍵盤の所', '1:51、鍵盤が白い鍵盤へ。裏の旋律は、半音下がって流れ続ける')
    P_.section(S4, 'IV. Requiem I — 黒い鍵盤へ戻る', '2:25 から声と鍵盤だけ (ミの和音)。2:54 にトラック 18 が戻る。鍵盤は 3:06 に切れる')
    P_.section(S5, 'V. La diesis — つなぎ目の A♯', 'トラック 18 の最後の和音の中で、3:12、11/29 09:20 の鍵盤が同じ A♯ から。声は 3:19 まで')
    P_.section(S6, 'VI. Requiem II — トラック 8 が裏に', '3:24 から、トラック 8 (1 半音上げて)。白い鍵盤の旋律 (4:05) では、半音下がって流れ続ける')
    P_.section(S7, 'VII. Lux aeterna — 白い鍵盤の旋律', '4:48 から 25 秒。小さな旋律の周りを、元の高さのトラック 8 が流れる')
    P_.section(S8, 'VIII. Requiem II — 黒い鍵盤へ戻る', '5:18 に裏が戻る。白い鍵盤の旋律がもう 1 つ (5:45)。終わりのミの和音 (6:16) は鍵盤だけ')
    P_.section(S9, 'IX. In paradisum — トラック 8 だけ', '鍵盤が消える所でトラック 8 が戻り、自分の終わり方 (A♯ とファ) で消える')
    return P_

def post(P_, events, ex):
    for p in PLAYS:
        rid, sm, off, dur = p['rid'], p['semis'], p['off'], p['dur']; c = CH.get(rid, {}); r = RATE(sm)
        kw = dict(lane=p['lane'], color=list(p['color']), env=p['env'] or c.get('env'), env_dt=c.get('env_dt', 0.05) / r, env_off=off / r, env_faded=bool(p['env']))
        add('REC', p['beat'], dur / r * BPM / 60.0, 0, p['gain'], None, src=os.path.join(WDIR, rid + '.wav'), off=off, fin=p['fin'], fout=p['fout'], semis=sm, rid=rid + '.wav', tag=p['tag'], grp=p['grp'],
            **(dict(faithful=True) if p['faithful'] else {}), **(dict(wet_only=True) if p['wet'] else {}), **kw)   # 声: faithful (帯域を削らず、全体の残響を掛けずに前に)。鍵盤・トラック: これまでのテープと同じ重ね方。トラックの移調は速さごと

META = {'style': 'recsampler', 'bank': BANKP, 'rec_lanes': True, 'legend': [], 'vname': {}, 'reverb': [8.0, 2.0, 0.4], 'linear_master': True, 'fixed_peak': FIXPEAK,
        'title': 'Requiem BADA — CCCV · Requiem su due tracce, con voce',
        'subtitle': 'tablet304 に、tablet233 の声 (calma) を重ねて。A♯ の音階、♩=60',
        'footer': ['声は届いたまま (高さも速さも音色も変えない)。2 小節から声だけ、4 小節から曲。声の間、曲の全体を同じつまみで下げ、話し終わってから戻す。',
                   '曲は CCCIV のまま: トラック 18・8 を裏に、11/29 の 2 つの鍵盤。白い鍵盤の所では、同じテープが半音だけ下がって流れ続ける。',
                   '声と同じ音を、曲と同じ広間の響きに薄く送る。楽器は何も加えない。%d 小節。' % TOTAL]}

if __name__ == '__main__':
    compose.main(OUT, seed=305, bpm=BPM, builder=build, meta=META, extras=extras, post=post)
    d = json.load(open(OUT))
    h, rem = divmod(int(round(d['duration'])) + 7, 60); d['meta']['subtitle'] += ' %d 分 %d 秒' % (h, rem); json.dump(d, open(OUT, 'w'), ensure_ascii=False)
    print('bars', d['nbars'], 'duration %.0f s' % d['duration'], 'extras', len(d['extras']), 'fixed_peak', d['meta'].get('fixed_peak'),
          '| 声 %.2f〜%.2f (話すのは %.2f〜%.2f)、C %.2f〜%.2f、D %.2f〜%.2f、トラック 18 %.2f〜%.2f、トラック 8 %.2f〜%.2f' % (V1, V1 - V_OFF + V_LEN, V1 - V_OFF + V_ON, V1 - V_OFF + 196.5, TC0 + C_ON, TC0 + C_END, TD0 + D_ON, TD0 + D_END, LOG18[0][0], T18_END, LOG8[0][0], T8_END))
    for name, log in (('18', LOG18), ('8', LOG8)):
        for a, b, s, p0, p1 in log: print('  トラック %-2s 曲の %7.2f〜%7.2f 秒: %+d 半音、テープの元の %6.2f〜%6.2f 秒' % (name, a, b, s, p0, p1))
    for k, e in enumerate(d['extras']): print('  %2d %7.2f - %7.2f s  gain %.3f  semis %+d  off %6.2f  fin %.2f fout %.2f  lane %d  %-3s %s' % (k, e['t'], e['t'] + e['d'], e['gain'], e['semis'], e['off'], e['fin'] or 0, e['fout'] or 0, e['lane'], e['grp'], e['tag']))
