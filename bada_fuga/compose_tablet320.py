#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Requiem BADA — Tablet Sessions CCCXX · Sintesi in tre scale (tablet319 を、F♯・E♭・B♭ の 3 つの音階に通して、化学合成 — 2 つの音階は、共有する音で結びつく)
  届いたもの: `tablet319.mp4` (CCCXIX · Sonnifero in Sol bemolle、10 分 25 秒、G♭ = F♯ の長音階が 100%)
  依頼: 「この曲を、F♯、E♭、B♭の音階に含めて、化学合成してください」
  読み方 (こちらの判断):
    「F♯、E♭、B♭の音階」= 3 つの長音階。F♯ の長音階 (= G♭、元のまま)、E♭ の長音階 (ハ短調と同じ 7 音)、B♭ の長音階
    「音階に含めて」= tablet319 を、テープのように速さごと移して、その音階に入れる: そのまま (F♯)、3 半音下げて (E♭; 速さ 0.84 倍)、4 半音上げて (B♭; 速さ 1.26 倍)。
      元が F♯ の長音階に 100% 入っているので、移した後は、それぞれ E♭・B♭ の長音階に入る
    「化学合成」= 原料から、結合を作って、別のものにする。ここでは:
      原料 (F♯ の tablet319) → 反応 1 (F♯ と E♭ が結びつく) → 中間体 (E♭) → 反応 2 (E♭ と B♭ が結びつく) → 生成物 (B♭)
      結合 = 2 つの音階が共有する音。反応の所では、2 つの音階の tablet319 が同時に鳴り、下に入る方は「共有する音だけ」を残すふるいに通す (共有結合)。
        F♯ と E♭ が共有する音: ミ♭・ファ・ラ♭・シ♭ (4 つ)。E♭ と B♭ が共有する音: ド・レ・ミ♭・ファ・ソ・シ♭ (6 つ)
      比: 表が 4、結合する側が 1 (6 dB 下)。約 8 秒ごとに量って決める (これまでの調合と同じ)
      反応の形: 新しい音階は、表と同じ所 (テープの同じ秒) から、下で始まる (速さが違うので、だんだんずれる = 速さの違うカノン)。32 秒たつと、表と下が入れ替わる。さらに 32 秒で、古い音階が消える
    眠りの曲のままでは、後ろ半分がとても小さい (元の曲は、眠りへ降りる)。3 つの音階が聞こえるように、後ろへ行くほど少し持ち上げる (最大 +5 dB)。終わりの消え方は元のまま
  使い方: python compose_tablet320.py <wav のフォルダ> <chords320.json (analyze_chords.py の出力)> [score_tablet320.json]
    wav のフォルダ: tablet319.wav (tablet319.mp4 の音) と、ふるいに通した 4 つの写し (scala.py; 外す音名は、移す前の高さで):
      t319_e1.wav = 0,2,3,4,5,7,9,10 (3 半音下げると、ミ♭・ファ・ラ♭・シ♭ だけが残る)   t319_f1.wav = 0,1,2,4,6,7,9,11 (そのままで、ミ♭・ファ・ラ♭・シ♭ だけ)
      t319_b2.wav = 0,2,4,5,7,9 (4 半音上げると、E♭ の長音階と共有する 6 音だけ)          t319_e2.wav = 0,2,4,7,9,11 (3 半音下げると、B♭ の長音階と共有する 6 音だけ)
"""
import sys, os, json, math
import numpy as np
WDIR, CHP = os.path.abspath(sys.argv[1]), sys.argv[2]; OUT = sys.argv[3] if len(sys.argv) > 3 else 'score_tablet320.json'
E = lambda k, v: float(os.environ.get(k, v))
G = E('G', '0.19')                                          # 表 (その時の音階の tablet319、ふるい無し)
GK = E('GK', '0.1425')                                        # 結合する側 (共有する音だけの写し) のつまみの基準 (これに、窓ごとの量 KN を掛ける)
RATIO = E('RATIO', '6.0')                                   # 表が 4、結合する側が 1 (エネルギーで; 6 dB)
XF = E('XF', '2.5')                                         # 窓の境目で、つまみを動かす時間 (秒)
SWAP = E('SWAP', '3.0')                                     # 表と下が入れ替わる時間 (秒)
H = E('H', '32.0')                                          # 反応の半分の長さ (秒): 前半は古い音階が表、後半は新しい音階が表
T1, T2 = E('T1', '180.0'), E('T2', '360.0')                 # 反応 1・2 が始まる所 (曲の秒)
FIXPEAK = E('FIXPEAK', '1.00')
HUSH = E('HUSH', '0.5')
sys.argv = [sys.argv[0], '/dev/null']
from compose import *
import compose
CH = json.load(open(CHP))
BANKP = os.path.join(os.path.dirname(os.path.abspath(OUT)), 'bank_empty.json')
json.dump({'recordings': {}, 'samples': []}, open(BANKP, 'w'))
R = 'tablet319'; SRC_END = 620.0                            # tablet319 の音は 8.0〜618 秒 (終わりは長く消える)
BPM = 60
RATE = lambda semis: 2 ** (semis / 12.0)
SF, SE, SB_ = 0, -3, 4                                      # F♯ (そのまま)・E♭ (3 半音下げる)・B♭ (4 半音上げる)
RS = {'e1': 't319_e1', 'f1': 't319_f1', 'b2': 't319_b2', 'e2': 't319_e2'}          # 共有する音だけを残した写し
# synth は wav ごとに全体の rms をそろえる。ふるいに通した写しは、元より小さい。その分を掛けて、元の大きさの関係に戻す (帯域 60 Hz〜8 kHz の実効値の比)
CF = json.loads(os.environ.get('CF', '{"e1":0.723,"f1":0.833,"b2":0.889,"e2":0.973}'))
KN = json.loads(os.environ.get('KN', '{"e1":[1.284,1.127,0.921,1.172],"f1":[0.592,0.503,0.66,0.749],"b2":[1.19,0.843,1.095,1.161],"e2":[0.946,0.868,0.857,0.845]}'))          # 量った結果 (窓ごと)
KHUSH = json.loads(os.environ.get('KHUSH', '{}'))           # 息をひそめる窓 (段の名前 → 窓の番号)。濁りの指数が高い所があれば入れる
# 眠りへの下降を、少し戻す: (元の秒, 倍率, 動かす時間)。元の曲は 100〜580 秒で 0.40 倍まで下がる。ここでは最大 +5 dB だけ戻す
MUP = [(262.0, 1.12, 8.0), (296.0, 1.26, 8.0), (330.0, 1.41, 8.0), (400.0, 1.60, 8.0), (440.0, 1.78, 8.0)]
def mup(s):
    """元の s 秒での倍率 (折れ線)"""
    v = 1.0
    for o, m, xf in MUP:
        if s >= o + xf: v = m
        elif s >= o: v = v + (m - v) * (s - o) / xf
    return v
COLF, COLE, COLB = (200, 180, 240), (170, 225, 190), (250, 220, 150)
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
def run(T0, semis, off0, end, lane, color, tag, grp, fin=0.3, fout=3.0):
    """表: tablet319 (ふるい無し) を、曲の T0 秒から、semis 半音で (速さごと移す)。元の off0〜end 秒。倍率は MUP の折れ線"""
    r = RATE(semis); pts = [(off0, mup(off0), fin)] + [(o, m, xf) for o, m, xf in MUP if off0 < o and o + xf * r < end - 4.0]; out = []
    for k, (o, m, xf) in enumerate(pts):
        nxt = pts[k + 1] if k + 1 < len(pts) else None; e = (nxt[0] + nxt[2] * r) if nxt else end
        out.append(play(R, T0 + (o - off0) / r, G * m, semis, o, e - o, lane, color, tag if k == 0 else '', grp, fin=xf * r, fout=(nxt[2] if nxt else fout) * r))
    return shade(R, out)
def windows(a, b):
    n = max(1, int(round((b - a) / 8.0)))
    return [(a + (b - a) * j / n, a + (b - a) * (j + 1) / n) for j in range(n)]
def bonded(name, a, b, semis, off0, lane, color, tag, fi, fo, pre=0.0, post=0.0):
    """結合する側: 共有する音だけの写し RS[name] を、曲の a〜b 秒に、semis 半音で。元の off0 秒から。約 8 秒の窓ごとに、つまみ KN。
    pre・post: 同じ音階の表 (ふるい無し) と入れ替わる所で、その分だけ前・後ろへ延ばして、重ねて替わる。
    返すのは (段の並び, 窓ごとの [段の名前, 曲の始まり, 終わり, 量る所の始まり, 終わり, 量, 種類, 比 dB])"""
    r = RATE(semis); ws = windows(a, b); n = len(ws); kn = list(KN.get(name) or [1.0] * n); assert len(kn) == n, (name, len(kn), n)
    kind = ['pair'] * n
    for j in KHUSH.get(name, []): kind[j] = 'fixed'; kn[j] = kn[j] * HUSH
    out = []; wins = []
    for j, (wa, wb) in enumerate(ws):
        s = (wa - pre) if j == 0 else wa - XF / 2; e = (wb + post) if j == n - 1 else wb + XF / 2; f_in = fi if j == 0 else XF; f_out = fo if j == n - 1 else XF
        assert f_in <= (e - s) / 3 + 1e-6 and f_out <= (e - s) / 2 + 1e-6, ('fade', name, j, f_in, f_out, e - s)
        out.append(play(RS[name], s, GK * CF[name] * kn[j], semis, off0 + (s - a) * r, (e - s) * r, lane, color, tag if j == 0 else '', name, fin=f_in * r, fout=f_out * r))
        b0 = wa + ((fi - pre) if j == 0 else XF / 2); b1 = wb - ((fo - post) if j == n - 1 else XF / 2)
        wins.append([name, round(wa, 3), round(wb, 3), round(b0, 3), round(b1, 3), kn[j], kind[j], RATIO])
    return shade(R, out), wins

rE, rB = RATE(SE), RATE(SB_)
sE = lambda t: T1 + (t - T1) * rE                             # E♭ のテープが、曲の t 秒に回している元の秒 (反応 1 の始まりで、表の F♯ と同じ所から)
S2 = sE(T2); sB = lambda t: S2 + (t - T2) * rB                # B♭ のテープ (反応 2 の始まりで、表の E♭ と同じ所から)
A1, B1, C1 = T1, T1 + H, T1 + 2 * H                           # 反応 1: 始まり・入れ替わり・終わり
A2, B2, C2 = T2, T2 + H, T2 + 2 * H                           # 反応 2
FRONT_F = run(0.0, SF, 0.0, B1 + SWAP / 2, 0, COLF, 'F♯ の長音階 — tablet319 そのまま (原料)', 'F', fin=0.5, fout=SWAP)
FRONT_E = run(B1 - SWAP / 2, SE, sE(B1 - SWAP / 2), sE(B2 + SWAP / 2), 1, COLE, 'E♭ の長音階 — 3 半音下げて (速さ 0.84 倍)。中間体', 'E', fin=SWAP, fout=SWAP)
B_END = B2 - SWAP / 2 + (SRC_END - sB(B2 - SWAP / 2)) / rB
FRONT_B = run(B2 - SWAP / 2, SB_, sB(B2 - SWAP / 2), SRC_END, 2, COLB, 'B♭ の長音階 — 4 半音上げて (速さ 1.26 倍)。生成物', 'B', fin=SWAP, fout=3.0)
WINS = []
def bond(*a, **k):
    cl, ws = bonded(*a, **k); WINS.extend(ws); return cl
E1 = bond('e1', A1, B1, SE, sE(A1), 1, COLE, 'E♭ が下で始まる — F♯ と共有する 4 音だけ (ミ♭・ファ・ラ♭・シ♭)。表が 4、下が 1', 3.0, SWAP, post=SWAP / 2)
F1 = bond('f1', B1, C1, SF, B1, 0, COLF, 'F♯ が下へ — E♭ と共有する 4 音だけ。消えていく', SWAP, 4.0, pre=SWAP / 2)
B2L = bond('b2', A2, B2, SB_, sB(A2), 2, COLB, 'B♭ が下で始まる — E♭ と共有する 6 音だけ (ラは外す)。表が 4、下が 1', 3.0, SWAP, post=SWAP / 2)
E2 = bond('e2', B2, C2, SE, sE(B2), 1, COLE, 'E♭ が下へ — B♭ と共有する 6 音だけ (ラ♭は外す)。消えていく', SWAP, 4.0, pre=SWAP / 2)
PLAYS = FRONT_F + E1 + F1 + FRONT_E + B2L + E2 + FRONT_B
SND_END = B2 - SWAP / 2 + (614.0 - sB(B2 - SWAP / 2)) / rB    # 元の 614 秒 (音が消える所) が来る、曲の秒
END = B_END
TOTAL = int(E('TOTAL', str(int(math.ceil((END + 4.0) / 4.0)))))
bar = lambda t: int(t // 4)
SB = [0, bar(A1), bar(C1), bar(A2), bar(C2)]
FLAT = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B']
def tr(name, semis):
    root = name[:2] if name[1:2] in ('#', 'b') else name[:1]; return FLAT[(PC[root] + semis) % 12] + name[len(root):]
def harm_at(q):
    c = CH[R]; s, sm = (q, SF) if q < B1 else (sE(q), SE) if q < B2 else (sB(q), SB_)
    return tr(c['chords'][min(int(max(s, 0.0) / c['win']), len(c['chords']) - 1)], sm)
extras = []
def add(v, beat, dbeats, m, gain, label=None, **kw): extras.append(dict(v=v, beat=round(beat, 4), dbeats=round(dbeats, 4), m=int(m), gain=round(gain, 4), label=label, **kw))

def build():
    P_ = Piece(TOTAL)
    for q in range(TOTAL * BPB): P_.harm[q] = harm_at(q)
    for k in range(TOTAL): P_.tempo[k] = BPM; P_.dyn[k] = 0.5
    for v in VOICES: P_.rest_bars(v, 0, TOTAL)
    P_.section(SB[0], 'I. Fa diesis — 原料 (♩=60)', '初めの 2 小節は無音。2 小節から tablet319 そのまま (F♯ = G♭ の長音階)')
    P_.section(SB[1], 'II. Reazione prima — 反応 1 (F♯ + E♭)', '%s から、E♭ の音階 (3 半音下げた tablet319) が、同じ所から下で始まる。共有する 4 音 (ミ♭・ファ・ラ♭・シ♭) だけで結びつく。%s に表と下が入れ替わる' % (mmss(A1), mmss(B1)))
    P_.section(SB[2], 'III. Mi bemolle — 中間体', '%s から、E♭ の長音階だけ (ハ短調と同じ 7 音)。ゆっくり、低く' % mmss(C1))
    P_.section(SB[3], 'IV. Reazione seconda — 反応 2 (E♭ + B♭)', '%s から、B♭ の音階 (4 半音上げた tablet319) が、同じ所から下で始まる。共有する 6 音で結びつく。%s に入れ替わる' % (mmss(A2), mmss(B2)))
    P_.section(SB[4], 'V. Si bemolle — 生成物', '%s から、B♭ の長音階だけ。少し速く、明るく。元の曲の終わり方で、%s に消える' % (mmss(C2), mmss(SND_END)))
    return P_

def post(P_, events, ex):
    for p in PLAYS:
        rid, sm, off, dur = p['rid'], p['semis'], p['off'], p['dur']; c = CH[R]; r = RATE(sm)
        kw = dict(lane=p['lane'], color=list(p['color']), env=p['env'] or c.get('env'), env_dt=c.get('env_dt', 0.05) / r, env_off=off / r, env_faded=bool(p['env']))
        add('REC', p['beat'], dur / r * BPM / 60.0, 0, p['gain'], None, src=os.path.join(WDIR, rid + '.wav'), off=off, fin=p['fin'], fout=p['fout'], semis=sm, rid=rid + '.wav', tag=p['tag'], grp=p['grp'], **kw)

SEC = [['I F♯ (原料)', 8.0, A1], ['反応 1 前半 (F♯ が表、E♭ が下)', A1, B1], ['反応 1 後半 (E♭ が表、F♯ が下)', B1, C1], ['III E♭ (中間体)', C1, A2],
       ['反応 2 前半 (E♭ が表、B♭ が下)', A2, B2], ['反応 2 後半 (B♭ が表、E♭ が下)', B2, C2], ['V B♭ (生成物)', C2, SND_END]]
GB_, EB_, BB_ = [1, 3, 5, 6, 8, 10, 11], [0, 2, 3, 5, 7, 8, 10], [0, 2, 3, 5, 7, 9, 10]; S_FE = [3, 5, 8, 10]; S_EB = [0, 2, 3, 5, 7, 10]
META = {'style': 'recsampler', 'bank': BANKP, 'rec_lanes': True, 'legend': [], 'vname': {}, 'reverb': [8.0, 2.0, 0.4], 'linear_master': True, 'fixed_peak': FIXPEAK,
        'title': 'Requiem BADA — CCCXX · Sintesi in tre scale',
        'subtitle': 'tablet319 を、F♯・E♭・B♭ の 3 つの音階に通して、化学合成。2 つの音階は、共有する音で結びつく。♩=60',
        'footer': ['原料は tablet319 (F♯ の長音階)。テープのように速さごと移して、E♭ の長音階 (3 半音下)、B♭ の長音階 (4 半音上) へ。',
                   '反応の所では 2 つの音階が同時に鳴る。下に入る方は、2 つの音階が共有する音だけを残す (外の音の高さを 18 dB 下げる)。比は、表が 4、下が 1。',
                   '楽器は何も加えない。これは音楽で、薬ではない。%d 小節。' % TOTAL],
        'dose': {'ratio_db': RATIO, 'xf': XF, 'hush': HUSH, 'lo': 0.25, 'hi': 2.0, 'kstems': ['e1', 'f1', 'b2', 'e2'], 'tstems': ['F', 'E', 'B'], 'end': SND_END, 'tapes': [[8.0, SND_END]],
                 'pairspans': [[A1, C1], [A2, C2]], 'windows': WINS, 'sections': SEC,
                 'views': [['初め', 6, 30], ['反応 1 の始まり', int(A1 - 6), int(A1 + 18)], ['反応 1 の入れ替わり', int(B1 - 10), int(B1 + 14)], ['反応 2 の始まり', int(A2 - 6), int(A2 + 18)], ['反応 2 の入れ替わり', int(B2 - 10), int(B2 + 14)], ['終わり', int(SND_END - 24), int(SND_END + 6)]],
                 'profiles': [['曲の全部', 'mix', [[8.0, SND_END]]]],
                 'scales': [['I F♯ だけ', 'mix', [[8.0, A1]], GB_, 'F♯ の長音階'], ['III E♭ だけ', 'mix', [[C1, A2]], EB_, 'E♭ の長音階'], ['V B♭ だけ', 'mix', [[C2, SND_END - 8]], BB_, 'B♭ の長音階'],
                            ['反応 1 前半の下 (E♭ の写し)', 'e1', [[A1 + 3, B1]], S_FE, 'F♯ と E♭ が共有する 4 音'], ['反応 1 後半の下 (F♯ の写し)', 'f1', [[B1, C1 - 4]], S_FE, 'F♯ と E♭ が共有する 4 音'],
                            ['反応 2 前半の下 (B♭ の写し)', 'b2', [[A2 + 3, B2]], S_EB, 'E♭ と B♭ が共有する 6 音'], ['反応 2 後半の下 (E♭ の写し)', 'e2', [[B2, C2 - 4]], S_EB, 'E♭ と B♭ が共有する 6 音'],
                            ['反応 1 前半の全部', 'mix', [[A1 + 3, B1 - 2]], GB_, 'F♯ の長音階'], ['反応 1 後半の全部', 'mix', [[B1 + 2, C1 - 4]], EB_, 'E♭ の長音階'],
                            ['反応 2 前半の全部', 'mix', [[A2 + 3, B2 - 2]], EB_, 'E♭ の長音階'], ['反応 2 後半の全部', 'mix', [[B2 + 2, C2 - 4]], BB_, 'B♭ の長音階']]}}

if __name__ == '__main__':
    compose.main(OUT, seed=320, bpm=BPM, builder=build, meta=META, extras=extras, post=post)
    d = json.load(open(OUT))
    h, rem = divmod(int(round(d['duration'])) + 7, 60); d['meta']['subtitle'] += '、%d 分 %d 秒' % (h, rem); json.dump(d, open(OUT, 'w'), ensure_ascii=False)
    print('bars', d['nbars'], 'duration %.0f s' % d['duration'], 'extras', len(d['extras']), 'fixed_peak', d['meta'].get('fixed_peak'),
          '| 反応 1 %.1f〜%.1f〜%.1f | 反応 2 %.1f〜%.1f〜%.1f | 音の終わり %.1f | E♭ の元の秒 %.1f〜%.1f | B♭ の元の秒 %.1f〜 | 段落 %s' % (A1, B1, C1, A2, B2, C2, SND_END, sE(A1), sE(C2), sB(A2), SB))
    for k, e in enumerate(d['extras']):
        print('  %3d %7.2f - %7.2f s  gain %.3f  semis %+d  off %6.2f  fin %.2f fout %.2f  %-3s %s' % (k, e['t'], e['t'] + e['d'], e['gain'], e['semis'], e['off'], e['fin'] or 0, e['fout'] or 0, e['grp'], e['tag'][:40]))
