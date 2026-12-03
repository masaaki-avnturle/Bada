#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Requiem BADA — Tablet Sessions CCCXXV · Contrapunctus XIV risonante (バッハのコントラプンクトゥス 14 の主題を、tablet324 の音の、倍音の共鳴で鳴らす)
  届いたもの: 新しい音は無い。依頼は「リシンの曲は、バッハのコントラプンクトゥス14に、坂本龍一教授の変革の世紀を、倍音で出来る共鳴曲が、tablet324に接続して、作ってください」
  読み方 (こちらの判断):
    「リシンの曲」= この曲の呼び名として受け取る。物質としては扱わない。これは音楽で、薬ではない
    「倍音で出来る共鳴曲」= 共鳴だけで鳴る曲。鍵盤を音を出さずに押さえておくと、その弦は、ほかの音に共鳴して鳴る。共鳴するのは、弦の倍音と同じ高さの音だけ。
      ここでは、フーガの音符 1 つ 1 つを「押さえておく鍵盤」にして、tablet324 の音で鳴らす (`risonanza.py`)。発振器も楽器の音も足さない: 聞こえる響きは、全部、tablet324 の音が通り抜けたもの
    「tablet324に接続して」= tablet324 を、共鳴器につなぐ (鳴らす側にする)。tablet324 は初めから終わりまでそのまま鳴り、その音に共鳴して、フーガが鳴る
    「バッハのコントラプンクトゥス14」(『フーガの技法』の未完の三重フーガ、ニ短調) から使うもの:
      ・第 1 主題 (レ・ラ・ソ・ファ・ソ・ラ・レ) と、その答え (ラ・レ・ド・シ♭・ド・レ・ラ)、鏡の形 (ラ・レ・ミ・ファ・ミ・レ・ラ)
      ・第 3 主題の頭の 4 音 B-A-C-H (シ♭・ラ・ド・シ)
      ・未完であること: 終わりは、主題の途中で途切れる
      第 2 主題 (駆け足の 8 分音符) は使わない: 共鳴は鳴り始めるのに時間がかかるので、速い音は鳴らせない。バッハの対旋律も写していない (主題の入りと、主題どうしの重ね方は、こちらで組んだ)
    調: tablet324 の鍵盤は、黒い鍵盤 (G♭ の長音階 = 変ホ短調と同じ 7 音) が中心。ニ短調のままでは、共鳴する音が無い (量った)。主題を 1 半音上げて、変ホ短調にする。
      鍵盤が白い鍵盤へ行く所 (5:36〜7:18) では、主題を元のニ短調に戻す。B-A-C-H は、ここで元の高さで鳴る。
      入りの位置は、共鳴の地図 (どの音の高さが、いつ、どれだけ鳴るか) を量って決めた: B-A-C-H のシ♭は、鍵盤がシ♭に触れる 6:08 から
    「坂本龍一教授の変革の世紀」= 市販の曲なので、録音も旋律も使わない。題の言葉「変革」(変わっていくこと) だけを借りる: tablet324 の音が、共鳴を通って、フーガの音に変わっていく
    比: tablet324 はそのまま (全体を少し下げるだけ)。共鳴は、音符ごとに量って、tablet324 の 3 dB 上 (エネルギーで 2 対 1) にそろえる
  使い方: python compose_tablet325.py notes <notes325.json>      … フーガの音符を書き出す (risonanza.py に渡す)
          python compose_tablet325.py <wav のフォルダ> <chords325.json (analyze_chords.py の出力)> [score_tablet325.json]
    wav のフォルダ: tablet324.wav (tablet324.mp4 の音)、rison325.wav (risonanza.py が tablet324.wav と notes325.json から作った、共鳴だけの音)
"""
import sys, os, json, math
H = 3.0                                                     # バッハの 2 分音符 1 つ = 3 秒
W0, W1 = 335.6, 437.6                                       # tablet324 の、鍵盤が白い鍵盤で弾く所 (曲の秒)
RECT = [50, 57, 55, 53, 55, 57, 50]                         # 第 1 主題 (ニ短調; レ3 ラ3 ソ3 ファ3 ソ3 ラ3 レ3)
ANSW = [57, 62, 60, 58, 60, 62, 57]                         # 答え (ラ3 レ4 ド4 シ♭3 ド4 レ4 ラ3)
INVS = [69, 62, 64, 65, 64, 62, 69]                         # 鏡の形 (ラ4 レ4 ミ4 ファ4 ミ4 レ4 ラ4): 主音と属音を入れ替えて、上がる所を下がる
BACH = [58, 57, 60, 59]                                     # B-A-C-H (シ♭3 ラ3 ド4 シ3)
RH_S = [2, 2, 1, 1, 1, 1, 2]                                # 主題のリズム (2 分音符の数): 全・全・2 分 ×4・全
# 入り: (始まり (曲の秒), 声部 (0 = バス, 1 = テノール, 2 = アルト, 3 = ソプラノ), 音の並び, リズム, 移す半音 (オクターブも), 倍率, 名前)
#   変ホ短調の所は +1 (1 半音上げる)。白い鍵盤の所は +0 (元のニ短調)
E1 = 1
ENTRIES = [
    (14.0, 0, RECT, RH_S, E1, 1.0, '第 1 主題 (バス)'), (44.0, 1, ANSW, RH_S, E1, 1.0, '答え (テノール)'), (74.0, 2, RECT, RH_S, E1 + 12, 1.0, '第 1 主題 (アルト)'),
    (116.0, 3, INVS, RH_S, E1, 1.0, '鏡の形 (ソプラノ、遠くで)'),
    (210.0, 1, ANSW, RH_S, E1, 1.0, '答え (テノール)'), (240.0, 0, RECT, RH_S, E1, 0.71, '第 1 主題 (バス)'), (240.0, 2, INVS, RH_S, E1, 0.71, '鏡の形 (アルト)。主題と同時に'),
    (270.0, 2, RECT, RH_S, E1 + 12, 0.71, '第 1 主題 (アルト)'), (270.0, 1, INVS, RH_S, E1 - 12, 0.71, '鏡の形 (テノール)。主題と同時に'),
    (338.0, 0, RECT, RH_S, 0, 1.0, '第 1 主題 (バス、元のニ短調)'),
    (368.0, 2, RECT, RH_S, 12, 0.6, '第 1 主題 (アルト、ニ短調)'), (368.0, 1, BACH, [2, 2, 2, 1], 0, 0.6, 'B-A-C-H (テノール、元の高さ)'), (368.0, 0, BACH, [2, 2, 2, 1], -12, 0.6, 'B-A-C-H (バス、1 オクターブ下)'),
    (398.0, 3, RECT, RH_S, 24, 0.71, '第 1 主題 (ソプラノ、ニ短調)'), (398.0, 1, INVS, RH_S, -12, 0.71, '鏡の形 (テノール、ニ短調)。主題と同時に'),
    (442.0, 0, RECT, RH_S, E1, 0.71, '第 1 主題 (バス)'), (442.0, 1, BACH, [2, 2, 2, 1], E1, 0.71, 'B-A-C-H (テノール、1 半音上)'),
    (472.0, 2, RECT, RH_S, E1 + 12, 0.71, '第 1 主題 (アルト)'), (472.0, 1, INVS, RH_S, E1 - 12, 0.71, '鏡の形 (テノール)。主題と同時に'),
    (502.0, 3, ANSW, RH_S, E1 + 12, 0.8, '答え (ソプラノ)'), (502.0, 0, [38], [10], E1, 0.5, '主音の保続 (バス)'),
    (532.0, 2, RECT, RH_S, E1 + 12, 0.71, '第 1 主題 (アルト)'), (532.0, 0, BACH, [2, 2, 2, 1], E1 - 12, 0.71, 'B-A-C-H (バス、1 半音上)'),
    (566.0, 1, BACH, [1.5, 1.5, 1.5, 1.5], 0, 0.71, 'B-A-C-H (テノール、元の高さ)'), (566.0, 3, BACH, [1.5, 1.5, 1.5, 1.5], 12, 0.71, 'B-A-C-H (ソプラノ、元の高さ)'),
    (586.0, 0, RECT[:5], RH_S[:5], E1, 0.71, '第 1 主題 (バス)。5 つ目の音で途切れる'), (586.0, 1, BACH, [2, 2, 2, 1], E1, 0.71, 'B-A-C-H (テノール)。途切れる')]
BLOCKS = [('I. Soggetto primo — 第 1 主題 (変ホ短調)', 14.0, 104.0), ('II. Lontano — 遠くで、鏡の形', 116.0, 146.0), ('III. Inversus — 鏡の形', 210.0, 300.0), ('IV. B-A-C-H — 元のニ短調 (白い鍵盤)', 338.0, 428.0),
          ('V. Combinatio — 重ねる (変ホ短調)', 442.0, 562.0), ('VI. Il nome — 名前 (元の高さ)', 566.0, 584.0), ('VII. Incompiuta — 途切れる', 586.0, 607.0)]
def notes():
    out = []
    for k, (t0, v, ms, rh, tr_, g, name) in enumerate(ENTRIES):
        t = t0
        for m, h in zip(ms, rh): out.append(dict(t=round(t, 3), d=round(h * H, 3), m=m + tr_, v=v, g=g, e=k)); t += h * H
    return out
ESPAN = [(t0, t0 + sum(rh) * H) for t0, v, ms, rh, tr_, g, name in ENTRIES]
if len(sys.argv) > 2 and sys.argv[1] == 'notes':
    json.dump(dict(notes=notes(), params=dict(level=1.0, gmin=0.25, gmax=4.0, crest=4.0)), open(sys.argv[2], 'w')); print('音符 %d 個、入り %d 個 → %s' % (len(notes()), len(ENTRIES), sys.argv[2])); sys.exit(0)

import numpy as np
WDIR, CHP = os.path.abspath(sys.argv[1]), sys.argv[2]; OUT = sys.argv[3] if len(sys.argv) > 3 else 'score_tablet325.json'
E = lambda k, v: float(os.environ.get(k, v))
GD = E('GD', '0.1723')                                        # tablet324 (そのまま。つまみは動かさない)
GR = E('GR', '0.7702')                                        # 共鳴 (量って決める: tablet324 の 3 dB 上)
FIXPEAK = E('FIXPEAK', '1.00')
RATIO = E('RATIO', '3.0')                                   # 共鳴 − tablet324 (dB)。エネルギーで 2 対 1
sys.argv = [sys.argv[0], '/dev/null']
from compose import *
import compose
CH = json.load(open(CHP))
BANKP = os.path.join(os.path.dirname(os.path.abspath(OUT)), 'bank_empty.json')
json.dump({'recordings': {}, 'samples': []}, open(BANKP, 'w'))
BPM = 60
R324, RRIS = 'tablet324', 'rison325'; T_DUR = 627.0; END = 614.0      # tablet324 の音は 614 秒あたりで消える
COLD, COLR = (150, 170, 200), (250, 225, 150)
mmss = lambda t: '%d:%02d' % (int(round(t)) // 60, int(round(t)) % 60)
PLAYS = [dict(rid=R324, beat=0.0, gain=GD, semis=0, off=0.0, dur=T_DUR, lane=1, color=COLD, tag='tablet324 — そのまま (鳴らす側)。共鳴器につなぐ', grp='T324', fin=0.3, fout=3.0, faithful=False),
         dict(rid=RRIS, beat=0.0, gain=GR, semis=0, off=0.0, dur=T_DUR, lane=0, color=COLR, tag='共鳴 — コントラプンクトゥス 14 の主題。tablet324 の音が、倍音の共鳴器を通ったもの', grp='R', fin=0.3, fout=3.0, faithful=True)]
TOTAL = int(E('TOTAL', str(int(math.ceil((END + 6.0) / 4.0)))))
bar = lambda t: int(t // 4)
SB = [bar(a) for _, a, _ in BLOCKS]; SB[0] = 0
FLAT = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B']
NT = notes()
def harm_at(q):
    """画面の和音の欄: いま共鳴しているフーガの音 (いちばん低い声部)。フーガが休んでいる所は、tablet324 の和音"""
    on = [n for n in NT if n['t'] <= q < n['t'] + n['d']]
    if on: return FLAT[int(min(on, key=lambda n: n['m'])['m']) % 12]
    c = CH[R324]; return c['chords'][min(int(q / c['win']), len(c['chords']) - 1)]
extras = []
def add(v, beat, dbeats, m, gain, label=None, **kw): extras.append(dict(v=v, beat=round(beat, 4), dbeats=round(dbeats, 4), m=int(m), gain=round(gain, 4), label=label, **kw))

def build():
    P_ = Piece(TOTAL)
    for q in range(TOTAL * BPB): P_.harm[q] = harm_at(q)
    for k in range(TOTAL): P_.tempo[k] = BPM; P_.dyn[k] = 0.5
    for v in VOICES: P_.rest_bars(v, 0, TOTAL)
    P_.section(SB[0], BLOCKS[0][0] + ' (♩=60)', '初めの 2 小節は無音。2 小節から tablet324。%s から、バスに第 1 主題 (ミ♭・シ♭・ラ♭・ソ♭・ラ♭・シ♭・ミ♭)。%s テノールの答え、%s アルト' % (mmss(14), mmss(44), mmss(74)))
    P_.section(SB[1], BLOCKS[1][0], '%s から、ソプラノに鏡の形 (シ♭・ミ♭・ファ・ソ♭・ファ・ミ♭・シ♭)。鍵盤がとても静かな所なので、共鳴も遠い' % mmss(116))
    P_.section(SB[2], BLOCKS[2][0], '%s 答え (テノール)。%s 主題 (バス) と鏡の形 (アルト) を同時に。%s 主題 (アルト) と鏡の形 (テノール)' % (mmss(210), mmss(240), mmss(270)))
    P_.section(SB[3], BLOCKS[3][0], '%s から、鍵盤が白い鍵盤へ。主題は元のニ短調に戻る。%s、B-A-C-H (シ♭・ラ・ド・シ) が元の高さで、オクターブで重なる。%s 主題と鏡の形' % (mmss(338), mmss(368), mmss(398)))
    P_.section(SB[4], BLOCKS[4][0], '%s 主題と B-A-C-H (1 半音上)。%s 主題と鏡の形。%s 答えと主音の保続。%s 主題と低い B-A-C-H' % (mmss(442), mmss(472), mmss(502), mmss(532)))
    P_.section(SB[5], BLOCKS[5][0], '%s から、鍵盤がドとシを行き来する所。B-A-C-H が元の高さで、もう 1 度' % mmss(566))
    P_.section(SB[6], BLOCKS[6][0], '%s 主題と B-A-C-H。%s、主題の 5 つ目の音で途切れる (バッハの楽譜が途切れるように)。tablet324 が %s に終わる' % (mmss(586), mmss(607), mmss(610)))
    return P_

def post(P_, events, ex):
    for p in PLAYS:
        rid = p['rid']; c = CH[rid]
        kw = dict(lane=p['lane'], color=list(p['color']), env=c.get('env'), env_dt=c.get('env_dt', 0.05), env_off=0.0, env_faded=False)
        add('REC', p['beat'], p['dur'] * BPM / 60.0, 0, p['gain'], None, src=os.path.join(WDIR, rid + '.wav'), off=p['off'], fin=p['fin'], fout=p['fout'], semis=0, rid=rid + '.wav', tag=p['tag'], grp=p['grp'],
            **(dict(faithful=True) if p['faithful'] else {}), **kw)

EBM = [3, 5, 6, 8, 10, 11, 1, 0]; DM = [2, 4, 5, 7, 9, 10, 0, 11]      # 変ホ短調の 7 音 + ド (B-A-C-H の 1 半音上の「シ」) / ニ短調の 7 音 + シ (B-A-C-H の H)
META = {'style': 'recsampler', 'bank': BANKP, 'rec_lanes': True, 'legend': [], 'vname': {}, 'reverb': [8.0, 2.0, 0.4], 'linear_master': True, 'fixed_peak': FIXPEAK,
        'title': 'Requiem BADA — CCCXXV · Contrapunctus XIV risonante',
        'subtitle': 'バッハのコントラプンクトゥス 14 の主題を、tablet324 の音の、倍音の共鳴で鳴らす。♩=60',
        'footer': ['上の段は共鳴: フーガの音符を「音を出さずに押さえた鍵盤」にして、tablet324 の音で鳴らす。聞こえる響きは、全部、tablet324 の音が倍音の共鳴器を通ったもの。',
                   '主題は変ホ短調 (1 半音上)。白い鍵盤の所だけ、元のニ短調に戻り、B-A-C-H が元の高さで鳴る。終わりは、主題の途中で途切れる。',
                   '発振器も楽器の音も足さない。坂本龍一さんの曲は、録音も旋律も使っていない。これは音楽で、薬ではない。%d 小節。' % TOTAL],
        'dose': {'gd': GD, 'gr': GR, 'ratio_db': RATIO, 'end': END, 'kstems': ['R'], 'tstems': ['T324'], 'windows': [], 'tapes': [[8.0, END]], 'pairspans': [[a, b] for _, a, b in BLOCKS],
                 'sections': [['tablet324 だけ (出だし)', 8.0, 14.0]] + [[n.split(' — ')[0], a, b] for n, a, b in BLOCKS], 'groups': {'共鳴': ['R'], 'tablet324': ['T324']},
                 'joins': [['共鳴の入り', 14.0], ['白い鍵盤へ', W0], ['黒い鍵盤へ戻る', W1], ['途切れる所', 607.0]],
                 'entries': [[name, a, b, v, tr_, g] for (t0, v, ms, rh, tr_, g, name), (a, b) in zip(ENTRIES, ESPAN)], 'notes': NT,
                 'scales': [['共鳴 I (変ホ短調)', 'R', [[14.0, 104.0]], EBM, '変ホ短調 + ド'], ['共鳴 III (変ホ短調)', 'R', [[210.0, 300.0]], EBM, '変ホ短調 + ド'], ['共鳴 IV (ニ短調)', 'R', [[338.0, 428.0]], DM, 'ニ短調 + シ'],
                            ['共鳴 V (変ホ短調)', 'R', [[442.0, 562.0]], EBM, '変ホ短調 + ド'], ['共鳴 VI (B-A-C-H)', 'R', [[566.0, 584.0]], [10, 9, 0, 11, 5, 4, 7, 6], 'B-A-C-H の 4 音と、その 5 度']]}}

if __name__ == '__main__':
    compose.main(OUT, seed=325, bpm=BPM, builder=build, meta=META, extras=extras, post=post)
    d = json.load(open(OUT))
    h, rem = divmod(int(round(d['duration'])) + 7, 60); d['meta']['subtitle'] += '、%d 分 %d 秒' % (h, rem); json.dump(d, open(OUT, 'w'), ensure_ascii=False)
    print('bars', d['nbars'], 'duration %.0f s' % d['duration'], 'extras', len(d['extras']), 'fixed_peak', d['meta'].get('fixed_peak'), '| 入り %d 個、音符 %d 個 | 段落 %s' % (len(ENTRIES), len(NT), SB))
    for k, e in enumerate(d['extras']): print('  %3d %7.2f-%7.2f s g %.3f  %-4s %s' % (k, e['t'], e['t'] + e['d'], e['gain'], e['grp'], e['tag'][:50]))
