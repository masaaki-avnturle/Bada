#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""月読様の若い淑女の声 — 共鳴的な倍音の 3 声 (CCCXXVIII の声)。
  元: calma の声 (20261108_145525_aureola_sensuale_calma.mp3)。tablet209 の光輪様の声と同じ言葉・同じ間合い (どちらも 11/08 14:55 の声から作ったもの)。
      だから、光輪様の声と同じ言葉を、同じ瞬間に重ねられる。読み取りと作り直しは make_voice291.py (濁らない鮮明な声) をそのまま使う。違うのは下の 3 つだけ
  倍音の 3 声: 基音・ちょうど 2 倍・ちょうど 3 倍の声を重ねる (どの瞬間も 1 : 2 : 3、時間もずらさない)。オルガンの 8'・4'・2 2/3' と同じ重ね方で、3 声が 1 つの倍音の列に並ぶ。
    上の 2 声は −7 / −12 dB。淑女の月読様 (CCLVII) は −9 / −15、セクシーで可愛い月読様 (CCLI) は −5 / −11。1 オクターヴ上が前に出ると若く聞こえるので、その間に
  共鳴的: 基音の中央値は B♭3 = 233 Hz。光輪様の声 (A♭ のまわり) の 1 全音上。量って決めた (調律 440 Hz の濁りの指数; 同じ言葉を同時に重ねて):
      B♭3 にすると、光輪様の声との指数は 0.21〜0.36 (中央 0.31)。A3 = 220 Hz にすると、半音でぶつかって 0.34〜0.50 (中央 0.43)
    伸ばした音は、変ト長調 (黒い鍵盤の音階) に 0.9 で調律する。話し声なので、調律が掛かるのは声のある時間の 6% だけ (抑揚はそのまま残す)
  若い: 20 代の大人の女性の声 (フォルマントは calma の 1.10 倍と合わせて 1.155 倍 — 月読様の 1.15 倍)
  淑女: 息を足さない (母音の息は 0.30 倍に減らす)、残響もエコーも入れない、抑揚 0.90 倍 (落ち着き)、圧縮はごく軽く
  使い方: python make_voice328.py <calma の声.wav (モノラル)> <出力.wav> [基音の中央値 Hz (既定 233.08)] [長調の主音 (既定 6 = 変ト長調)] [層を別々に書き出すフォルダ]
"""
import os, sys
os.environ.setdefault('L2', '-7'); os.environ.setdefault('L3', '-12'); os.environ.setdefault('FLATTEN', '0.90')
import make_voice291 as V

if __name__ == '__main__':
    target = float(sys.argv[3]) if len(sys.argv) > 3 else 233.08; tonic = int(sys.argv[4]) if len(sys.argv) > 4 else 6
    print('基音の中央値 %.1f Hz、長調の主音 %d、上の 2 声 %s / %s dB、抑揚 %s' % (target, tonic, V.P['L2'], V.P['L3'], V.FLATTEN), flush=True)
    V.main(sys.argv[1], sys.argv[2], target, tonic, sys.argv[5] if len(sys.argv) > 5 else None)
