#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Requiem BADA — Tablet Sessions CCCVII · Requiem verso, in Sol bemolle (裏返しのレクイエム、G♭ の音階で — 12/01 の鍵盤を土台に、tablet89 とトラック 18・8 を上に被せる)
  届いたもの: 12/01 の鍵盤の録音 6 つ (05:41:45・05:42:11・05:46:55・05:49:27・05:52:30・05:54:01)、`tablet89.mp4`、`08 トラック 8.wma`、`18 トラック 18.wma` (後の 3 つは前と同じファイル)。
    依頼は「20261201 の G♭ の音階を使って、tablet89 と、トラック 18 と 8 を被せて、真逆にレクイエムで作ってください」
  読み方 (こちらの判断):
    「真逆に」= CCCIV の依頼 (トラック 8 と 18 をベースにして、鍵盤の 2 曲を被せる) と、土台と被せるものを入れ替える: 今回は鍵盤 (G♭ の音階) が土台で、tablet89 とトラックを上に被せる。
      tablet89 の題も「recto e verso」(表と裏を入れ替える)。CCCIV でこちらがした事も、そのまま裏返す:
        CCCIV: 鍵盤が表 (初めから終わりまで、大きく)。テープは裏 (5〜8 dB 小さく)。鍵盤が音階の外へ行く所では、テープが息をひそめる。初めは鍵盤だけ、終わりはテープだけ
        今回:  テープが表 (初めから終わりまで、大きく)。鍵盤は裏 (5 dB 小さく)。テープとぶつかる所では、鍵盤が息をひそめる。初めはテープだけ、終わりは鍵盤だけ
    「G♭ の音階」= 12/01 の録音は G♭ (嬰ヘ) を中心にした黒い鍵盤の曲 (いちばん多い音が嬰ヘで 22〜29%)。テープは G♭ の長音階 (G♭ A♭ B♭ C♭ D♭ E♭ F = 変ホ短調と同じ 7 つの音) へ、速さごと移す:
      tablet89 (ニ短調) は 1 半音上げて (音の 96% が音階の中)、トラック 18 (ニ短調) も 1 半音上げて (86%)、トラック 8 (イ短調〜ハ長調) は 6 半音下げて (93%; ハ長調のちょうど反対側が G♭)。
      これまでの移し方 (4 半音下げ・4 半音下げ・1 半音上げ = A♯ の短音階) とも比べた: 鍵盤の 5 つのどれとも、今回の移し方の方が濁りの指数が小さい
    「レクイエムで」= 表は tablet89 (Requiem e Fuga) の全部 → トラック 18 の全部 → トラック 8 の全部。山を作らず、テープのつまみは ±3 dB の幅で均す
    12/01 05:41:45 の録音 (13 秒) は、ほとんど無音 (−48 dB) で、音階も違うので使わない。残りの 5 つは、録った順に、初めから終わりまで土台に敷く (速さも高さもそのまま)
  鍵盤が息をひそめる所: 鍵盤は所々で音階の外 (ミ・レ・ド = 全音音階の響き) へ行く。テープと鍵盤を 2 秒ごとに比べて、濁りの指数が 0.40 以上の所 (2 秒だけの軽い所は除く) で、鍵盤を小さくする (0.2 倍)。
    できた音でもう一度比べて、足りない所を足した (39 か所、合わせて 4 分 19 秒)
  使い方: python compose_tablet307.py <wav のフォルダ (20261201_054211.wav・054655・054927・055230・055401 = soften282.py を通した 12/01 の録音, 20261107_089000.wav = tablet89 の音,
          20261107_180000.wav = トラック 18, 20261107_080000.wav = トラック 8)> <chords307.json (analyze_chords.py の出力)> [score_tablet307.json]
"""
import sys, os, json, math
import numpy as np
WDIR, CHP = os.path.abspath(sys.argv[1]), sys.argv[2]; OUT = sys.argv[3] if len(sys.argv) > 3 else 'score_tablet307.json'
E = lambda k, v: float(os.environ.get(k, v))
G89, G18, G8 = E('G89', '0.33'), E('G18', '0.33'), E('G8', '0.33')      # 表のテープの音量: tablet89 / トラック 18 / トラック 8 (どれも −22 dB の辺りに)
GK = E('GK', '0.18')                                        # 土台の鍵盤の音量 (テープより 5 dB 小さく)
DIPK, RAMP = E('DIPK', '0.2'), E('RAMP', '1.5')             # 鍵盤が息をひそめる時のつまみ (0.2 倍 = −14 dB; テープより 19 dB 小さくなる) / つまみを動かす時間 (秒)
SOLO, SOLO_X = E('SOLO', '1.5'), E('SOLO_X', '8.0')         # 終わりに鍵盤だけになる所のつまみ (前に出る) / 動かす時間
FIXPEAK = E('FIXPEAK', '1.00')                              # 仕上げの基準 (linear_master; 山 × 1.2515 ÷ FIXPEAK が 1 を超えないこと)
sys.argv = [sys.argv[0], '/dev/null']
from compose import *
import compose
CH = json.load(open(CHP))
BANKP = os.path.join(os.path.dirname(os.path.abspath(OUT)), 'bank_empty.json')         # サンプラーの音は使わない (録音だけ) ので、空の bank
json.dump({'recordings': {}, 'samples': []}, open(BANKP, 'w'))
R89, R18, R8 = '20261107_089000', '20261107_180000', '20261107_080000'
RK = ['20261201_054211', '20261201_054655', '20261201_054927', '20261201_055230', '20261201_055401']       # 12/01 の鍵盤 A〜E (録った順)
KNAME = ['05:42', '05:46', '05:49', '05:52', '05:54']; KLEN = [281.1, 145.2, 180.9, 89.0, 216.9]     # 録音の長さ (秒)
BPM = 60
RATE = lambda semis: 2 ** (semis / 12.0)
COL89, COL18, COL8, COLK = (200, 180, 240), (245, 190, 170), (250, 235, 190), (150, 195, 240)
# 表のテープ (G♭ の長音階 = 変ホ短調へ、速さごと移す)。3 つを続けて回す
S89, S18, S8 = 1, 1, -6                         # tablet89 +1 (1.059 倍速)、トラック 18 +1、トラック 8 −6 (0.707 倍速)
T89, T18, T8 = 8.0, 376.0, 512.0                # 始まり (曲の秒): tablet89 は 2 小節から。トラック 18 は Amen が消えた所 (94 小節)。トラック 8 はトラック 18 の最後の和音が消えた所 (128 小節)
END89, END18, END8 = 391.0, 143.5, 241.0        # テープの元の、使う終わり (tablet89 は全部。トラックは自分の終わりの音まで)
T89_END, T18_END, T8_END = T89 + END89 / RATE(S89), T18 + END18 / RATE(S18), T8 + END8 / RATE(S8)      # 377.05 / 511.45 / 852.82
SEC89 = [(96.0, 1.0, 'II. Fuga'), (160.0, 1.0, 'III. Requiem'), (256.0, 1.0, 'IV. Fuga'), (320.0, 0.8, 'V. Stretto'), (368.0, 1.0, 'Amen')]   # tablet89 の中の段落 (元の秒, その所のつまみ, 名前)
# テープのつまみ (テープの元の秒, 倍率, 動かす時間): 小さい所を上げ、大きい所を下げる (±3 dB の幅)
M89_0 = E('M89_0', '2.2')                       # tablet89 の静かな出だし (元の 0〜8 秒は、全体より 15 dB 小さい) を持ち上げる
M89 = [(6.5, 1.0, 1.5), (222.0, 0.88, 4.0), (254.0, 1.0, 1.5), (316.0, 0.8, 3.0), (366.0, 1.0, 1.5)]   # Requiem III の終わり (元の 224〜256 秒) と Stretto (320〜368 秒) は大きいので下げる
M18_0 = 1.0
M18 = [(24.0, 0.75, 2.0), (50.0, 1.0, 2.0), (53.0, 1.3, 2.0), (68.0, 1.0, 3.0)]        # トラック 18: 大きい所 (元の 25〜50 秒) を下げ、小さい所 (53〜68 秒) を上げる
M8_0 = E('M8_0', '1.5')                         # トラック 8 の静かな出だし (元の 0〜30 秒は 4〜7 dB 小さい)
M8 = [(28.0, 1.0, 12.0), (136.0, 0.8, 4.0)]     # 元の 28 秒から戻す。後半 (元の 135 秒から; 2〜3 dB 大きい) は下げる
# 土台の鍵盤: 録った順に、初めから終わりまで。始まり (曲の秒)
K0 = [18.0, 299.5, 445.0, 626.0, 715.0]
# 鍵盤が息をひそめる所 (録音の秒; テープとの濁りの指数が 0.40 以上の所)
DIPS = [[(4, 16), (24, 26), (34, 46), (50, 56), (68, 72), (80, 94), (98, 106), (114, 118), (146, 150), (164, 176), (180, 182), (186, 192), (206, 208), (212, 214), (230, 234)],
        [(8, 16), (20, 22), (28, 34), (44, 54), (76, 82), (86, 90), (108, 114), (120, 124), (138, 142)],
        [(0, 22), (66, 69), (95, 99), (154, 158)],                                # (トラック 18 の最後の和音が消える間は、鍵盤がつなぐ)
        [(6, 10), (18, 24), (32, 36), (50, 54), (66, 68), (74, 78)],
        [(2, 38), (42, 48), (55, 59), (82, 86), (112, 120)]]
E_SOLO = 122.0                                  # トラック 8 が消えていく所 (曲の 837 秒) から、鍵盤 E のつまみを上げる
E_FOUT = 8.0                                    # 鍵盤 E は鳴っているまま録音が切れるので、終わりの 8 秒で消す
SB = [0, 25, 40, 62, 78, 89, 94, 128, 213]      # 段落の始まり (小節)
TOTAL = int(E('TOTAL', '235'))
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

# 表: tablet89 の全部 → トラック 18 の全部 → トラック 8 の全部 (G♭ の音階へ移して)
L89 = [(o, m, 0.5, name) for o, m, name in SEC89]                                   # tablet89 の段落の名前を画面に出す (音は変えない区切り)
T89L = run(R89, T89, S89, END89, G89, 0, COL89, 'tablet89 — 1 半音上げて (G♭ の音階)。I. Requiem', 'T89', marks=M89 + L89, m0=M89_0, fin=1.0, fout=2.0)
T18L = run(R18, T18, S18, END18, G18, 1, COL18, 'トラック 18 — 1 半音上げて (G♭ の音階)', 'T18', marks=M18, m0=M18_0, fin=0.3, fout=3.0)
T8L = run(R8, T8, S8, END8, G8, 2, COL8, 'トラック 8 — 6 半音下げて (G♭ の音階)', 'T8', marks=M8, m0=M8_0, fin=2.0, fout=4.0)
# 裏: 12/01 の鍵盤 5 つ (土台)。テープとぶつかる所では息をひそめる。最後の 1 つは、テープが消えると前に出て、鍵盤だけで終わる
KL = []
for k in range(5):
    m0, marks = dip_marks(DIPS[k], KLEN[k])
    if k == 4: marks = marks + [(E_SOLO, SOLO, SOLO_X, '鍵盤だけ (前に出る)')]
    KL.append(stretch(RK[k], K0[k], 0.0, KLEN[k], GK, 3 + k % 2, COLK, '12/01 %s の鍵盤 — 土台 (テープとぶつかる所では息をひそめる)' % KNAME[k], 'K' + 'ABCDE'[k], marks=marks, m0=m0, fin=0.5, fout=(E_FOUT if k == 4 else 1.5)))
PLAYS = T89L + T18L + T8L + [p for kl in KL for p in kl]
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
    P_ = Piece(TOTAL); t89 = lambda o: T89 + o / RATE(S89)
    for q in range(TOTAL * BPB): P_.harm[q] = harm_at(q)
    for k in range(TOTAL): P_.tempo[k] = BPM; P_.dyn[k] = 0.5
    for v in VOICES: P_.rest_bars(v, 0, TOTAL)
    P_.section(SB[0], 'I. Requiem — tablet89 が表に (♩=60)', '初めの 2 小節は無音。2 小節から tablet89 (1 半音上げて、G♭ の音階)。%s から 12/01 の鍵盤が土台に' % mmss(K0[0]))
    P_.section(SB[1], 'II. Fuga', '%s から tablet89 のフーガ。鍵盤は、テープとぶつかる所で息をひそめる' % mmss(t89(96.0)))
    P_.section(SB[2], 'III. Requiem', '%s から tablet89 のレクイエム (2 つ目)' % mmss(t89(160.0)))
    P_.section(SB[3], 'IV. Fuga', '%s から tablet89 のフーガ (2 つ目)。%s に鍵盤が 2 つ目の録音 (05:46) へ' % (mmss(t89(256.0)), mmss(K0[1])))
    P_.section(SB[4], 'V. Stretto', '%s から tablet89 のストレッタ' % mmss(t89(320.0)))
    P_.section(SB[5], 'VI. Amen', '%s から Amen。消えた後の 5 秒は鍵盤だけ' % mmss(t89(368.0)))
    P_.section(SB[6], 'VII. Lacrimosa — トラック 18 が表に', '%s からトラック 18 (1 半音上げて)。%s に鍵盤が 3 つ目の録音 (05:49) へ' % (mmss(T18), mmss(K0[2])))
    P_.section(SB[7], 'VIII. Lux aeterna — トラック 8 が表に', '%s からトラック 8 (6 半音下げて、ゆっくり低く)。鍵盤は %s に 4 つ目 (05:52)、%s に 5 つ目 (05:54) へ' % (mmss(T8), mmss(K0[3]), mmss(K0[4])))
    P_.section(SB[8], 'IX. In paradisum — 鍵盤だけ', '%s にトラック 8 が消える。鍵盤が前に出て、鍵盤だけで終わる' % mmss(T8_END))
    return P_

def post(P_, events, ex):
    for p in PLAYS:
        rid, sm, off, dur = p['rid'], p['semis'], p['off'], p['dur']; c = CH.get(rid, {}); r = RATE(sm)
        kw = dict(lane=p['lane'], color=list(p['color']), env=p['env'] or c.get('env'), env_dt=c.get('env_dt', 0.05) / r, env_off=off / r, env_faded=bool(p['env']))
        add('REC', p['beat'], dur / r * BPM / 60.0, 0, p['gain'], None, src=os.path.join(WDIR, rid + '.wav'), off=off, fin=p['fin'], fout=p['fout'], semis=sm, rid=rid + '.wav', tag=p['tag'], grp=p['grp'], **kw)   # どれも、これまでのテープと同じ重ね方。テープの移調は速さごと

META = {'style': 'recsampler', 'bank': BANKP, 'rec_lanes': True, 'legend': [], 'vname': {}, 'reverb': [8.0, 2.0, 0.4], 'linear_master': True, 'fixed_peak': FIXPEAK,
        'title': 'Requiem BADA — CCCVII · Requiem verso, in Sol bemolle',
        'subtitle': '12/01 の鍵盤 (G♭ の音階) を土台に、tablet89・トラック 18・トラック 8 を被せて。♩=60',
        'footer': ['これまでと真逆: テープ (tablet89 → トラック 18 → トラック 8) が表で、初めから終わりまで続く。12/01 の鍵盤は土台で、テープとぶつかる所では息をひそめる。',
                   'テープは G♭ の長音階 (= 変ホ短調) へ、速さごと移す: tablet89 とトラック 18 は 1 半音上げて、トラック 8 は 6 半音下げて。',
                   '鍵盤は速さも高さもそのまま。初めはテープだけ、終わりは鍵盤だけ。楽器は何も加えない。%d 小節。' % TOTAL]}

if __name__ == '__main__':
    compose.main(OUT, seed=307, bpm=BPM, builder=build, meta=META, extras=extras, post=post)
    d = json.load(open(OUT))
    h, rem = divmod(int(round(d['duration'])) + 7, 60); d['meta']['subtitle'] += ' %d 分 %d 秒' % (h, rem); json.dump(d, open(OUT, 'w'), ensure_ascii=False)
    print('bars', d['nbars'], 'duration %.0f s' % d['duration'], 'extras', len(d['extras']), 'fixed_peak', d['meta'].get('fixed_peak'),
          '| tablet89 %.2f〜%.2f、トラック 18 %.2f〜%.2f、トラック 8 %.2f〜%.2f | 鍵盤 %s' % (T89, T89_END, T18, T18_END, T8, T8_END, ' '.join('%s %.1f〜%.1f' % ('ABCDE'[k], K0[k], K0[k] + KLEN[k]) for k in range(5))))
    for k, e in enumerate(d['extras']):
        if e['grp'].startswith('T') or e['tag']: print('  %3d %7.2f - %7.2f s  gain %.3f  semis %+d  off %6.2f  fin %.2f fout %.2f  lane %d  %-3s %s' % (k, e['t'], e['t'] + e['d'], e['gain'], e['semis'], e['off'], e['fin'] or 0, e['fout'] or 0, e['lane'], e['grp'], e['tag']))
