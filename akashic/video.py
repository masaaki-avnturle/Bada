#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
アカシックレコードの動画を作り、検索エンジンが読むデータ (dati.js・tuple2111.json) を書く
  使い方: python video.py <genera_bada.py の json> <concetti.rb の json> <render.py の絵のフォルダ> <出すフォルダ>
  動画 (1280×720、5 コマ/秒、音なし。前のコマとの差だけを記録して小さくする。鍵のコマは 10 秒ごと): 題 6 秒 → 章ごとに、章の扉 4 秒 → 方程式 1 つにつき 1 秒。
    章の並びは、Penrose Studio の計算 (concetti.rb) の順。章の中は、番号の順 (多くの論文に出る式が先)
    1 コマに出すもの: 番号、章、方程式 (LaTeX の絵)、タプル (番号, 章, 論文の数, 結び目の言葉, f, 番地)、組み紐の絵、12 量子ビットの番地、出てくる論文
  方程式ごとの秒 (t) をデータに書く。検索エンジンは、その秒へ動画を進める。
"""
import sys, os, json, subprocess, shutil
from PIL import Image, ImageDraw, ImageFont, ImageOps
SRC, CON, EQ, OUT = sys.argv[1:5]; D = json.load(open(SRC)); C = json.load(open(CON)); V = D['voci']; os.makedirs(OUT, exist_ok=True)
W, H = 1280, 720; T_TITOLO, T_CAP, T_VOCE = 6.0, 4.0, 1.0
FJ = next(p for p in ('/usr/share/fonts/opentype/ipafont-gothic/ipagp.ttf', '/usr/share/fonts/truetype/fonts-japanese-gothic.ttf') if os.path.exists(p))
FM = next(p for p in ('/usr/share/fonts/opentype/ipafont-gothic/ipag.ttf', FJ) if os.path.exists(p))
F = lambda s: ImageFont.truetype(FJ, s); M = lambda s: ImageFont.truetype(FM, s)
FONDO, ORO, BIANCO, GRIGIO, AZZ, CREMA = (8, 9, 20), (232, 200, 120), (236, 236, 240), (140, 144, 165), (120, 165, 255), (250, 244, 225)
NOME = {c['k']: c['nome'] for c in D['concetti']}; ordine = C['ordine']
fatte = set(int(f[:4]) for f in os.listdir(EQ) if f.endswith('.png'))
# ---- 並びと秒 --------------------------------------------------------
scaletta = [('titolo', None, T_TITOLO)]; t = T_TITOLO; capitoli = []
for n, k in enumerate(ordine):
    vv = [v for v in V if v['capitolo'] == k]
    if not vv: continue
    capitoli.append(dict(k=k, nome=NOME[k], n=len(vv), t=t, num=len(capitoli) + 1)); scaletta.append(('cap', capitoli[-1], T_CAP)); t += T_CAP
    for v in vv: v['t'] = t; v['cap_num'] = capitoli[-1]['num']; scaletta.append(('voce', v, T_VOCE)); t += T_VOCE
DUR = t
def sfondo():
    im = Image.new('RGB', (W, H), FONDO); d = ImageDraw.Draw(im)
    d.text((28, 18), 'AKASHIC RECORD', font=F(24), fill=ORO); d.text((250, 24), 'タプル型百科事典 — tuplenetwork の方程式 %d 組' % len(V), font=F(17), fill=GRIGIO)
    d.line([(28, 58), (W - 28, 58)], fill=(60, 62, 90), width=1); return im, d
def barra(d, tt):
    d.rectangle([28, H - 22, W - 28, H - 18], fill=(40, 42, 64)); d.rectangle([28, H - 22, 28 + (W - 56) * tt / DUR, H - 18], fill=ORO)
    d.text((W - 150, H - 46), '%d:%02d / %d:%02d' % (tt // 60, tt % 60, DUR // 60, DUR % 60), font=M(15), fill=GRIGIO)
def treccia(d, x0, y0, parola, h=86, w=150):                          # 組み紐の絵 (3 本の紐、下から上へではなく、左から右へ)
    g = [(int(p[1]), -1 if p.endswith("'") else 1) for p in parola.split()] if parola and parola[0] == 's' else []
    ys = [y0 + 14, y0 + h // 2, y0 + h - 14]; n = max(len(g), 1); dx = w / n
    if not g: d.ellipse([x0 + w / 2 - 28, y0 + h / 2 - 28, x0 + w / 2 + 28, y0 + h / 2 + 28], outline=AZZ, width=3); return
    for k, (i, s) in enumerate(g):
        xa, xb = x0 + k * dx, x0 + (k + 1) * dx
        for r in range(3):
            if r not in (i - 1, i): d.line([(xa, ys[r]), (xb, ys[r])], fill=AZZ, width=3)
        a, b = ys[i - 1], ys[i]; sopra, sotto = ((a, b), (b, a)) if s > 0 else ((b, a), (a, b))
        d.line([(xa, sotto[0]), (xb, sotto[1])], fill=(70, 95, 150), width=3); d.line([(xa + dx * 0.36, sotto[0] + (sotto[1] - sotto[0]) * 0.36), (xa + dx * 0.64, sotto[0] + (sotto[1] - sotto[0]) * 0.64)], fill=FONDO, width=9)
        d.line([(xa, sopra[0]), (xb, sopra[1])], fill=AZZ, width=3)
def tronca(d, s, font, larg):
    if d.textlength(s, font=font) <= larg: return s
    while s and d.textlength(s + ' …', font=font) > larg: s = s[:-1]
    return s + ' …'
def a_capo(d, s, font, larg, righe):
    out = []; cur = ''
    for ch in s:
        if d.textlength(cur + ch, font=font) > larg: out.append(cur); cur = ch
        else: cur += ch
        if len(out) == righe: break
    if cur and len(out) < righe: out.append(cur)
    elif len(out) == righe: out[-1] = out[-1][:-2] + ' …'
    return out
def quadro_voce(v, tt):
    im, d = sfondo(); nd = D['nodi'][v['nodo']]
    d.text((28, 72), '第 %d 章  %s' % (v['cap_num'], NOME[v['capitolo']]), font=F(22), fill=BIANCO)
    s = '#%04d' % v['id']; d.text((W - 28 - d.textlength(s, font=M(40)), 64), s, font=M(40), fill=ORO)
    AX, AY, AW, AH = 60, 128, W - 120, 300                              # 方程式の場所
    if v['id'] in fatte:
        e = ImageOps.invert(Image.open(os.path.join(EQ, '%04d.png' % v['id'])).convert('L')); k = min(AW / e.width, AH / e.height, 1.25)
        e = e.resize((max(1, int(e.width * k)), max(1, int(e.height * k))), Image.LANCZOS); col = Image.new('RGB', e.size, CREMA)
        im.paste(col, (AX + (AW - e.width) // 2, AY + (AH - e.height) // 2), e)
    else:
        rr = a_capo(d, v['tex'], M(20), AW, 9)
        for j, r in enumerate(rr): d.text((AX, AY + (AH - len(rr) * 28) // 2 + j * 28), r, font=M(20), fill=CREMA)
        d.text((AX, AY + AH - 8), '(TeX のまま。絵にできなかった式)', font=F(13), fill=GRIGIO)
    d.line([(28, 446), (W - 28, 446)], fill=(60, 62, 90), width=1)
    tup = '( %d , %s , 論文 %d , 結び目 %s , f = %+.4f , |%s> )' % (v['id'], v['capitolo'], v['n_carte'], nd['parola'], nd['f'], v['indirizzo'])
    d.text((28, 460), 'タプル', font=F(14), fill=GRIGIO); d.text((28, 482), tronca(d, tup, M(19), W - 56), font=M(19), fill=BIANCO)
    d.text((28, 528), '結び目 (Bada knot)', font=F(14), fill=GRIGIO); treccia(d, 28, 552, nd['parola'])
    d.text((200, 560), '交点 %d、ひねり %+d' % (nd['incroci'], nd['torsione']), font=F(15), fill=GRIGIO); d.text((200, 584), '括弧式 <D>(1.2) = %.5f' % nd['staffa'], font=M(15), fill=GRIGIO); d.text((200, 608), '同じ結び目の式 %d 個' % nd['n'], font=F(15), fill=GRIGIO)
    d.text((470, 528), '番地 (12 量子ビット)', font=F(14), fill=GRIGIO)
    for b, ch in enumerate(v['indirizzo']):
        x = 470 + b * 26; d.rectangle([x, 556, x + 20, 576], fill=ORO if ch == '1' else (36, 38, 60), outline=(90, 92, 120))
    d.text((470, 586), '|%s> = %d' % (v['indirizzo'], v['id']), font=M(15), fill=GRIGIO)
    d.text((820, 528), '出てくる論文 (%d)' % v['n_carte'], font=F(14), fill=GRIGIO)
    for j, r in enumerate(a_capo(d, '、'.join(v['carte']), F(15), W - 28 - 820, 5)): d.text((820, 552 + j * 21), r, font=F(15), fill=BIANCO)
    barra(d, tt); return im
def quadro_cap(c, tt):
    im, d = sfondo(); d.text((90, 210), '第 %d 章' % c['num'], font=F(34), fill=GRIGIO); d.text((90, 268), c['nome'], font=F(72), fill=ORO)
    d.text((92, 372), '%s  ·  方程式 %d 組' % (c['k'], c['n']), font=M(24), fill=BIANCO)
    vic = C['vicini'].get(c['k'])
    if vic: d.text((92, 426), '近い章 (Penrose Studio):  ' + '、'.join(NOME[k] for k in vic), font=F(20), fill=GRIGIO)
    barra(d, tt); return im
def quadro_titolo():
    im, d = sfondo(); B = D['bada']
    d.text((90, 150), 'AKASHIC RECORD', font=F(84), fill=ORO); d.text((94, 262), 'タプル型百科事典', font=F(44), fill=BIANCO)
    rr = ['tuplenetwork の論文 %d 本の原稿から、方程式 %d 組 (重複なし %d のうち、多くの論文に出る順)' % (D['con_tex'], len(V), D['trovate']),
          'Bada knot: 組み紐の言葉 %d 通りの Kauffman の括弧式 (量子プログラミング言語 Bada で計算)' % B['parole'],
          '擬似量子コンピュータ: 12 量子ビットの番地 %d 個。重ね合わせで記録に当たる確率 %.4f' % (B['indirizzi_giusti'], B['p_occupato']),
          'Penrose Studio: 図式 i-[F]-[G]-j で、16 の概念の結び付きを計算。章の並びを決める', '全 %d 章、%d 分 %d 秒。音なし' % (len(capitoli), DUR // 60, DUR % 60)]
    for j, r in enumerate(rr): d.text((94, 360 + j * 38), r, font=F(22), fill=GRIGIO if j else BIANCO)
    barra(d, 0); return im
fr = os.path.join(OUT, 'frames'); shutil.rmtree(fr, ignore_errors=True); os.makedirs(fr); lista = []; tt = 0.0
for n, (tipo, x, dur) in enumerate(scaletta):
    im = quadro_titolo() if tipo == 'titolo' else quadro_cap(x, tt) if tipo == 'cap' else quadro_voce(x, tt)
    p = os.path.join(fr, '%05d.png' % n); im.save(p); lista.append("file '%s'\nduration %.3f" % (p, dur)); tt += dur
lista.append("file '%s'" % p); open(os.path.join(OUT, 'lista.txt'), 'w').write('\n'.join(lista) + '\n')
# ---- データ ----------------------------------------------------------
dati = dict(titolo='AKASHIC RECORD — タプル型百科事典', video='akashic_record.mp4', durata=DUR, fonte=D['fonte'], trovate=D['trovate'], n_carte=D['con_tex'], bada=D['bada'],
            capitoli=capitoli, vicini=C['vicini'], nomi=NOME, nodi=[dict(p=n['parola'], x=n['incroci'], w=n['torsione'], k=round(n['staffa'], 6), f=round(n['f'], 6), n=n['n']) for n in D['nodi']],
            voci=[dict(id=v['id'], tex=v['tex'], c=v['capitolo'], cc=v['concetti'], p=v['carte'], k=v['nodo'], t=v['t'], img=1 if v['id'] in fatte else 0) for v in sorted(V, key=lambda v: v['id'])])
json.dump(dati, open(os.path.join(OUT, 'tuple2111.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
open(os.path.join(OUT, 'dati.js'), 'w', encoding='utf-8').write('window.AKASHIC=' + json.dumps(dati, ensure_ascii=False, separators=(',', ':')) + ';\n')
if '--solo-dati' not in sys.argv:
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', os.path.join(OUT, 'lista.txt'), '-vf', 'fps=5,format=yuv420p', '-c:v', 'libx264', '-preset', 'medium', '-tune', 'stillimage', '-crf', '26', '-g', '50', '-sc_threshold', '0', '-movflags', '+faststart', os.path.join(OUT, 'akashic_record.mp4')], check=True)
    print('動画 %d 分 %d 秒、%d KiB' % (DUR // 60, DUR % 60, os.path.getsize(os.path.join(OUT, 'akashic_record.mp4')) // 1024))
print('章 %d、コマ %d、絵のある式 %d / %d' % (len(capitoli), len(scaletta), len(fatte & {v['id'] for v in V}), len(V)))
