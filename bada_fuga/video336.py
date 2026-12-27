#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
tablet336 の動画 (960×540、30 コマ/秒)。上に題と段落、真ん中に今鳴っている声の名前と高さ、下に音の高さの帯 (ffmpeg の showcqt)
  使い方: python video336.py <tablet336.wav> <compose_tablet336.py の記録の json> <出す mp4>
"""
import sys, os, json, subprocess, tempfile
from PIL import Image, ImageDraw, ImageFont
WAV, REC, OUT = sys.argv[1:4]; R = json.load(open(REC)); PS = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'specchio336.json')))
W, H, CQ = 960, 540, 252
FONT = next(p for p in ('/usr/share/fonts/opentype/ipafont-gothic/ipagp.ttf', '/usr/share/fonts/truetype/fonts-japanese-gothic.ttf', '/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc') if os.path.exists(p))
F = lambda s: ImageFont.truetype(FONT, s)
ORO, BIANCO, GRIGIO, AZZ, ROSA = (232, 200, 120), (235, 235, 235), (150, 150, 160), (130, 170, 255), (255, 170, 200)
REL = R.get('forma') == 'relativa'; TU = R.get('voci') == 'tutto195'; SC = R.get('voci') == 'scambio'; PS = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'scambio336.json'))) if (SC or TU) else PS
SEZ = [('I. 女神様の声とトラック 18', '女神様の声 (%s を中心に) に、トラック 18 (4 度下げて イ短調に)' % ('4A = 437.00 Hz' if SC else 'G3 = 195.00 Hz')),
       ('II. トラック 8 とトラック 18、ゼウスの声', 'トラック 8 (録音の高さ = イ短調、全部) とトラック 18。ゼウスの声が 2 回'),
       ('III. 女神様の声 (2 回目)、そしてゼウスと 2 人', 'トラック 8 の続き。トラック 8 が終わると、女神様とゼウスの 2 人だけ'),
       ('IV. トラック 18 の後半とゼウスの声、消える', 'トラック 18 の後半に、ゼウスの声。一緒に消える')] if REL else [
       ('I. 女神様の声とトラック 18', '女神様の声 (G3 = 195.00 Hz を中心に) に、トラック 18'),
       ('II. トラック 8 とトラック 18、ゼウスの声', 'トラック 8 (4 度上げて、全部) とトラック 18。ゼウスの声が 2 回'),
       ('III. 女神様の声 (2 回目)、そしてゼウスと 2 人', 'トラック 8 の続き。トラック 8 が終わると、女神様とゼウスの 2 人だけ'),
       ('IV. トラック 18 の後半とゼウスの声、消える', 'トラック 18 の後半に、ゼウスの声。一緒に消える')]
tmp = tempfile.mkdtemp(); ins = []; filt = []
def carta(nome, disegna, size=(W, H - CQ)):
    im = Image.new('RGBA', size, (0, 0, 0, 0)); disegna(ImageDraw.Draw(im)); p = os.path.join(tmp, nome + '.png'); im.save(p); return p
def base(d):
    d.rectangle([0, 0, W, H - CQ], fill=(10, 10, 18, 255))
    d.text((24, 14), 'Requiem BADA — CCCXXXVI · Zeus e la dea' + (' · tutto a 195 Hz' if TU else ' · Zeus 195 · la dea 437' if SC else ' · relativa' if REL else ''), font=F(26), fill=ORO)
    d.text((24, 50), ('11 本目 (relativa) の形で。楽器は イ短調、G3 = 195 Hz の調律。' if REL else 'tablet209 を G3 = 195 Hz の調律で。') + ('女神様の声も、ゼウスの声も、195 Hz' if TU else '女神様の声は 437 Hz、ゼウスの声は 195 Hz' if SC else '女神様の声 (195 Hz) と、437 Hz を 195 Hz の軸で鏡に映したゼウスの声 (87 Hz)'), font=F(14), fill=GRIGIO)
    if TU: d.text((24, 258), '音の置き換え (Bada 版 Penrose Studio):  n-[P]-[h]   A4 437.00 Hz → G3 %.2f Hz (イ短調の 5 音の段で)     楽器・女神様・ゼウスは、同じ調律 (差 0 セント)' % PS['zeus_centro_hz'], font=F(13), fill=GRIGIO)
    elif SC: d.text((24, 258), '音の置き換え (Bada 版 Penrose Studio):  n-[P]-[h]   A4 437.00 Hz → G3 %.2f Hz (イ短調の 5 音の段で)     女神様の格子と楽器の格子の差 %+.2f セント' % (PS['zeus_centro_hz'], PS['cents_relativi']), font=F(13), fill=GRIGIO)
    else: d.text((24, 258), '鏡 (Bada 版 Penrose Studio):  n-[V]-[E]-i   E = diag(1, −1)   f → 195² / f     437.00 Hz → %.2f Hz     楽器の格子との差 %+.2f セント' % (PS['zeus_centro_hz'], PS['cents_relativi']), font=F(13), fill=GRIGIO)
carte = [(carta('base', base), 0, R['durata'])]
sez = R['sezioni'] + [[R['durata'], '']]
for i, (t, _) in enumerate(R['sezioni']):
    def s(d, i=i):
        d.text((24, 84), SEZ[i][0], font=F(22), fill=BIANCO); d.text((24, 116), SEZ[i][1], font=F(15), fill=GRIGIO)
    carte.append((carta('sez%d' % i, s), t, sez[i + 1][0]))
riga = {'ト': 150, '女': 184, 'ゼ': 218}
for j, p in enumerate(R['pezzi']):
    k = p['nome'][0]; col = {'ト': GRIGIO, '女': ROSA, 'ゼ': AZZ}[k]
    extra = {'ト': '実音 (テープで %+.2f セント)' % p.get('cents', 0), '女': 'E4・G4・A4・C5・D5 (A4 = 437.00 Hz) と、5 度上・1 オクターヴ上の光輪' if SC else ('E3・G3・A3・C4・D4' if REL else 'D3・F3・G3・A3・C4') + ' (G3 = 195.00 Hz) と、5 度上・1 オクターヴ上の光輪', 'ゼ': 'D3・E3・G3・A3 (G3 = 195.00 Hz。楽器と同じ調律)' if (SC or TU) else 'B♭2・G2・F2・D2 (F2 = %.2f Hz = 437 Hz の鏡)' % PS['zeus_centro_hz']}[k]
    x0 = 24 if p['nome'] != 'トラック 8' else 500
    def s(d, p=p, col=col, extra=extra, k=k, x0=x0):
        d.text((x0, riga[k]), '♪ ' + p['nome'], font=F(18), fill=col); d.text((x0 + 22 + int(F(18).getlength('♪ ' + p['nome'])), riga[k] + 4), extra if k != 'ト' else '', font=F(13), fill=GRIGIO)
    carte.append((carta('p%d' % j, s), p['t'], p['fine']))
cmd = ['ffmpeg', '-v', 'error', '-y', '-i', WAV]
for p, a, b in carte: cmd += ['-loop', '1', '-framerate', '30', '-i', p]
g = ['[0:a]showcqt=s=%dx%d:fps=30:axis=1:bar_g=3:sono_g=3:csp=bt709[cq]' % (W, CQ), 'color=c=0x0a0a12:s=%dx%d:r=30[bg]' % (W, H), '[bg][cq]overlay=0:%d:shortest=1[v0]' % (H - CQ)]
for i, (p, a, b) in enumerate(carte):
    g.append("[v%d][%d:v]overlay=0:0:enable='between(t,%.2f,%.2f)'[v%d]" % (i, i + 1, a, b, i + 1))
g.append("color=c=0xe8c878:s=%dx3:r=30[bar];[v%d][bar]overlay=x='-W+W*t/%.2f':y=%d:shortest=1,format=yuv420p[v]" % (W, len(carte), R['durata'], H - CQ - 3))
cmd += ['-filter_complex', ';'.join(g), '-map', '[v]', '-map', '0:a', '-t', '%.2f' % R['durata'], '-c:v', 'libx264', '-preset', 'medium', '-crf', '24', '-r', '30', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', OUT]
subprocess.run(cmd, check=True); print(OUT, os.path.getsize(OUT) // 1024, 'KiB')
