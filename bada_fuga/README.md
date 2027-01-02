# 🎼 Contrapunctus BADA — Fuga a tre soggetti (ニ短調)

アップロードされた 7 つの音源を解析し、そこから得たモチーフを主題として
J.S.バッハ《フーガの技法》**コントラプンクトゥス XIV (BWV 1080/19)** 風の
**三重フーガ**を自動作曲・合成し、ピアノロール動画 (mp4) にしたもの。

- 🎬 **[fuga.mp4](fuga.mp4)** — 5 分 29 秒 · 1280×720 · 30fps · AAC 192 kbps
- 🎵 演奏: 加算合成オルガン風 4 声 (Soprano / Alto / Tenore / Basso) + 合成リバーブ

## 素材 → 主題 の対応

| 素材 | 解析結果 (推定調 / テンポ) | 使いどころ |
|:--|:--|:--|
| MOTHER (LUNA SEA) | ホ短調 / ♩≈68 | **主題 I** — サビの旋律輪郭 (E F# G G# G F# G A …) をニ短調へ移して `D E F F# G A G F E D C# D` |
| トラック 18 | ニ短調 / ♩≈123 | **主題 II** — 反復音 + 順次進行の音型 (D D D D E / A A A G# G) → `F F F G A A G F / D A A A …` |
| 録音 20260922_090933 | ロ短調 / ♩≈63 | **主題 III** の後半 — 半音の隣接音型 (C B C A A# B) → `B♭ A G# A` |
| — | — | **主題 III** の頭は **B-A-D-A** (ドイツ音名: B♭ A D A) = このリポジトリ名。バッハの B-A-C-H に倣った署名主題 |
| LOVELESS (LUNA SEA) | ト長調 / ♩≈161 | エピソードの隣接音型 (G B A B G …) |
| トラック 17 | イ短調 / ♩≈172 | エピソードの上行音階 + 半音下行 (B C D E D# D) |
| トラック 8 | イ短調 / ♩≈99 | ため息音型 F–E (= ニ短調の B♭–A) |
| 録音 20260922_090146 | ト長調 / ♩≈96 | 半音の揺れ (A# C A# G#) → 隣接音の装飾 |

※ 元音源の音そのものは一切使っていない。旋律解析 (pyin) とクロマ解析から
得た音高の輪郭・音型・調性だけを材料に、まったく新しい 4 声の対位法曲として書き起こした。

## 構成 (130 小節, ♩=96)

| 小節 | 内容 |
|:--|:--|
| 1–44 | **第 I 部** 主題 I の 4 声提示 (A → S 答唱 → B → T 答唱) · エピソード · S の再提示 · T の下属調 (ト短調) 提示 |
| 45–85 | **第 II 部** 主題 II の提示 · 主題 I + II の二重結合 ×3 (B+S / イ短調で S+T の転回 / A+B) |
| 86–126 | **第 III 部** B-A-D-A 主題の提示 · **三主題の三重結合** ×3 (ニ短調 → イ短調 → ニ短調) |
| 127 | 休止 — バッハの自筆譜が第 239 小節で途切れる箇所へのオマージュ |
| 127–130 | コーダ: D ペダル上の Gm/D → B♭/D → A7 → **D 長三和音 (ピカルディ終止)** |

## 🕯 Requiem BADA — 荘厳で催眠的なレクイエム版

同じ三重フーガを、遅いテンポ (♩=66) の上で合唱+オルガンの音色・弔鐘・ドローン・大聖堂リバーブに
包み直し、前後に聖歌とマントラ部を加えた版。

- 🎬 **[requiem.mp4](requiem.mp4)** — 9 分 49 秒 · 1280×720 · 30fps

| 小節 | 内容 |
|:--|:--|
| 1–12 | **I. Introitus** — D のドローンと弔鐘の上に、グレゴリオ聖歌「ディエス・イレ」の冒頭句 (テノール) と B-A-D-A の唱え (アルト) |
| 13–142 | **II. Kyrie (Fuga)** — 三重フーガ本体。4 小節ごとに遠くの鐘が催眠的に打たれ、ニ短調の三重結合ではドローンが戻る |
| 143–158 | **III. Lux aeterna — Mantra** — D ペダルの上で B-A-D-A を 8 回反復し、鐘の残響とともに消えていく |
| 159–160 | D 長三和音 (ピカルディ終止) と最後の鐘 |

```bash
python3 compose_requiem.py score_requiem.json
python3 synth.py score_requiem.json requiem.wav
python3 video.py score_requiem.json requiem.wav requiem.mp4
```

- 合唱音色は母音「ア」のフォルマント (730/1090/2440/3400 Hz) で倍音を整形し、3 本のデチューン+ビブラートで重ねたもの。
- 弔鐘は非整数倍音 (0.56, 0.92, 1.19, 1.71, 2.0, 2.74 …) の減衰和で合成。ドローンは D1/D2 の倍音にゆっくりした揺れを付けたもの。

## 🕯🕯 Requiem BADA II — 荘厳な洗脳のレクイエム

レクイエム版をさらに催眠的にした版。全曲を通して心拍のような低い脈拍と弔鐘が続き、
B-A-D-A のマントラがフーガの各部の間に回帰句として戻ってくる。合唱は暗い母音「オ」。

- 🎬 **[requiem2.mp4](requiem2.mp4)** — 11 分 09 秒 · 1280×720 · 30fps

| 小節 | 内容 |
|:--|:--|
| 1–12 | **I. Introitus** — ドローン・心拍・弔鐘の上に、Requiem aeternam 風の聖歌 (S)、ディエス・イレ (T)、B-A-D-A の唱え (A) |
| 13–56 | **II. Kyrie** — 三重フーガ 第 I 部 (主題 I) |
| 57–64 | **Ritornello — Mantra I** — B-A-D-A の回帰句 (アルト → ソプラノ)、心拍と鐘 |
| 65–105 | 第 II 部 (主題 II と二重結合) |
| 106–113 | **Ritornello — Mantra II** — B-A-D-A の回帰句 (テノール → アルト) |
| 114–158 | 第 III 部 (B-A-D-A 主題と三重結合、休止、ピカルディ終止) |
| 159–182 | **III. Lux aeterna — Mantra ×12** — 声部交替でマントラを 12 回反復、うねる強弱で鐘の残響へ消える |

```bash
python3 compose_requiem2.py score_requiem2.json
python3 synth.py score_requiem2.json requiem2.wav
python3 video.py score_requiem2.json requiem2.wav requiem2.mp4
```

- 心拍は 80→38 Hz へ落ちる正弦波 + 短いノイズ。前奏・回帰句・コーダでは 1・3 拍目、フーガ中は各小節の 1 拍目に弱く。
- `compose.build_fugue(P, off, gaps)` でフーガ本体の第 II 部・第 III 部の前に回帰句用の隙間を空けている。

## 🎹 Requiem BADA III — Grave, for Grand Piano (à six mains et plus)

レクイエムを ♩=44 の極めて遅いテンポ (Grave) でグランドピアノ独奏に書き直した版。
フーガより安心感のある響き (分散和音のうねり、ニ長調への帰着) を保ちながら、
4 声のフーガの上下に 3 つの層を重ねて **7 層 (4 本の手を超える)** の多層書法にした。

- 🎬 **[piano.mp4](piano.mp4)** — 10 分 12 秒 · 1280×720 · 30fps

| 層 | 内容 |
|:--|:--|
| S / A / T / B | 三重フーガ (第 I 部 と、エピソード 7 以降の三重結合 ×3・休止・ピカルディ を抜粋) |
| H 鐘のカノン | 高音域 (B♭6 A6 D7 A6) で B-A-D-A を全音符で唱え、2 小節遅れに追走が重なる。フーガ中は 4 小節ごとに D7 の鐘 |
| W 分散和音 | 各拍の和音を 8 分音符で上下に洗い流す層 (安心感の源) |
| L 低音の心拍 | 和音の根音を C1〜B1 のオクターヴで打つ心拍 |

| 小節 | 内容 |
|:--|:--|
| 1–8 | **I. Introitus** — ニ長調と短調のあいだで、聖歌 Requiem aeternam と B-A-D-A |
| 9–52 | **II. Fuga** — 主題 I の 4 声フーガ (第 I 部) |
| 53–60 | **Ritornello** — B-A-D-A の回帰句 (中声の唱え + 鐘のカノン) |
| 61–93 | **III. Fuga a tre soggetti** — 三重結合 ×3、休止、ピカルディ |
| 94–111 | **IV. Lux aeterna** — B-A-D-A → ニ長調の B♮-A-D-A へ移り、鐘のカノンの中で消える |

```bash
python3 compose_piano.py score_piano.json
python3 synth.py score_piano.json piano.wav
python3 video.py score_piano.json piano.wav piano.mp4
```

- ピアノ音色: 弦の剛性による非整数倍音 (f_k = k·f₀·√(1+Bk²))、倍音ごとの二段減衰、2 本弦のうなり、
  ハンマー雑音、低音の胴鳴り、ペダルによる長い離鍵減衰を加算合成で再現。音高に応じて左右に定位。

## 🎼 Requiem BADA IV — Lamento (♩=36, 木琴シンセ + グランドピアノ)

ピアノ版の高音層を木琴系シンセサイザーに置き換え、テンポを ♩=36 まで落とし、
「悲しい出来事を想起させる」レクイエム・フーガにした版。悲しみの核は古来の **嘆きのバス**
(D C# C B B♭ A の半音下行) によるパッサカリアで、前奏・回帰句・終結に置いた。
ピカルディ終止を捨て、短調のまま空虚 5 度 (D–A) と木琴の残響で終わる。

- 🎬 **[lamento.mp4](lamento.mp4)** — 9 分 27 秒 · 1280×720 · 30fps

| 小節 | 内容 |
|:--|:--|
| 1–6 | **I. Introitus — Lamento** — 嘆きのバス ×2 周期、木琴シンセの刻み、B-A-D-A の唱えと木琴のカノン |
| 7–38 | **II. Fuga** — 主題 I の 4 声フーガ (第 I 部前半) |
| 39–44 | **Ritornello — Lamento** — 嘆きのバスの回帰、B-A-D-A をテノール → アルト |
| 45–70 | **III. Fuga a tre soggetti** — 三重結合 ×3、最後の休止で途切れる |
| 71–84 | **IV. Lacrimosa — Passacaglia** — 嘆きのバス ×4、B-A-D-A が声部を渡り、次第に消える |

```bash
python3 compose_lamento.py score_lamento.json
python3 synth.py score_lamento.json lamento.wav
python3 video.py score_lamento.json lamento.wav lamento.mp4
```

- 木琴シンセ: 木琴の非整数倍音 (1 : 3.93 : 9.5) の速い減衰に、正弦波の持続成分 (弱いトレモロ付き) を重ねたもの。
  高音の鐘 (H) は明るめ、刻み (W) は柔らかめの倍音構成。

## 🎹🎛 Requiem BADA V — Dolore (B♭ minor, ♩=36, ピアノの点描 + 電子シンセの不協和音)

Lamento 版から木琴シンセを外し、ピアノ演奏に戻した版。電子シンセサイザーは
根音 + 短 2 度 + 三全音 + 長 7 度 の **不協和音クラスター**を各小節で持続させ、
ピアノは各音符を半分の長さで切って間を空ける (点描)。その隙間をシンセの持続と 4.5 秒の残響がつなぎ、
離れているのに繋がっている悲哀感をつくる。全体を **B♭ 短調**へ移調 (B-A-D-A は G♭-F-B♭-F)。

- 🎬 **[grief.mp4](grief.mp4)** — 9 分 27 秒 · 1280×720 · 30fps

| 層 | 内容 |
|:--|:--|
| S / A / T / B | フーガ + 嘆きのバス (ピアノ、点描) |
| H | 高音の B-A-D-A (ピアノ、点描) |
| C | 電子シンセの不協和音クラスター (3 本のデチューン鋸歯波、遅い立ち上がり、ゆっくりした揺れ) |
| L | 低音オクターヴ (ピアノ) |

構成は Lamento 版と同じ (Introitus → Fuga → Ritornello → Fuga a tre soggetti → Lacrimosa)。

```bash
python3 compose_grief.py score_grief.json
python3 synth.py score_grief.json grief.wav
python3 video.py score_grief.json grief.wav grief.mp4
```

## 🎹 Requiem BADA VI — Elegia (B♭ minor, ♩=36, ピアノ独奏・シンセ不使用)

Dolore 版からシンセサイザーを完全に外し、ピアノ独奏だけにした版。
高音の B-A-D-A は B♭5–D6 に下げて長く保ち、打鍵雑音を抑え減衰を長くして木琴に聞こえないようにした。
音符の間は点描ではなく、ペダルの共鳴 (長い離鍵減衰)・声部ごとの打鍵の時間差 (低音が先)・
拍節に沿った強弱の起伏 (ルバート) と控えめな内声で、間そのものが音楽として聞こえるフレージングにした。

- 🎬 **[elegia.mp4](elegia.mp4)** — 9 分 27 秒 · 1280×720 · 30fps

構成は Lamento / Dolore 版と同じ (Introitus → Fuga → Ritornello → Fuga a tre soggetti → Lacrimosa)。

```bash
python3 compose_elegia.py score_elegia.json
python3 synth.py score_elegia.json elegia.wav
python3 video.py score_elegia.json elegia.wav elegia.mp4
```

## 🎹🎹 Requiem BADA VII — Dialogo (B♭ minor, ♩=36, ピアノ独奏・左手も主題を歌う)

Elegia 版の左手を「伴奏」から解放した版。

- 低音オクターヴの打音層を廃止
- 嘆きのバス (D C# C B B♭ A) は、各根音から音階を 2 音のぼる歌う音型 (D E F | C# D E | C D E | …) に
- 左手のテノールは右手のアルトの B-A-D-A と 1 小節遅れのカノンで対話 (前奏では左手が先に唱える)
- 持続和音 (全音符の保持) をやめ、自由声部はすべて動く対位法に
- 高音の B-A-D-A (B♭5–D6) は右手の最上声として残す

- 🎬 **[dialogo.mp4](dialogo.mp4)** — 9 分 27 秒 · 1280×720 · 30fps

```bash
python3 compose_dialogo.py score_dialogo.json
python3 synth.py score_dialogo.json dialogo.wav
python3 video.py score_dialogo.json dialogo.wav dialogo.mp4
```

## 🎻 Requiem BADA VIII — Concerto (for Piano and Orchestra, B♭ minor, ♩=30)

Dialogo 版をピアノ協奏曲に作り換えた版。バロック協奏曲のリトルネッロ形式と重ね、
**トゥッティ** (前奏・回帰句・終結 = 嘆きのパッサカリア) では弦 5 部・オーボエ・フルート・ホルン・ティンパニが
ピアノの全声部を重ね、**ソロ** (三重フーガ) ではピアノ独奏が主体で弦は主題の入りだけをそっと重ねる。
テンポは ♩=30 (1 小節 8 秒)。

- 🎬 **[concerto.mp4](concerto.mp4)** — 9 分 59 秒 · 1280×720 · 30fps

| 小節 | 内容 |
|:--|:--|
| 1–6 | **I. Introitus — Tutti** |
| 7–28 | **II. Solo — Fuga** (主題 I の 4 声提示) |
| 29–34 | **Ritornello — Tutti** |
| 35–60 | **III. Solo — Fuga a tre soggetti** (三重結合 ×3、休止) |
| 61–74 | **IV. Lacrimosa — Tutti** (嘆きのパッサカリア ×4、ティンパニと低弦の上で消える) |

```bash
python3 compose_concerto.py score_concerto.json
python3 synth.py score_concerto.json concerto.wav
python3 video.py score_concerto.json concerto.wav concerto.mp4
```

- 管弦楽の音色: 弦は鋸歯波の波形テーブルを 5 本デチューンで重ねビブラートと弓圧のうねりを付けたもの (Va/Vc/Cb は暗め)、
  オーボエは奇数倍音を強めた明るい音、フルートは少ない倍音+息の雑音、ホルンは丸い倍音構成、ティンパニは音程の落ちる打音のロール。
- `compose.main(..., post=...)`: 自由声部の生成後に全声部を見て管弦楽の重ねを追加するフック。

## 🎼🎻 Symphony BADA — 交響曲 ニ短調 (4 楽章)

協奏曲版を交響曲に作り換えた版。独奏はなく、弦 5 部 (Vn I / Vn II / Va / Vc+Cb) がフーガの 4 声を担い、
木管 (Fl / Ob / Cl) が主題の入りを重ね、金管 (Hn / Tp / Tb) は終楽章とコーダで加わる。楽章ごとにテンポが変わる。

- 🎬 **[symphony.mp4](symphony.mp4)** — 1280×720 · 30fps

| 楽章 | 小節 | テンポ | 内容 |
|:--|:--|:--|:--|
| I. Grave — Allegro moderato | 1–50 | ♩=40 → 76 | 嘆きのパッサカリアの序奏 → 主題 I 〈MOTHER〉の 4 声フーガ |
| II. Adagio — Lamento | 51–64 | ♩=40 | 嘆きのバスのパッサカリア ×4、B-A-D-A のカノン、木管 |
| III. Scherzo | 65–105 | ♩=126 | 主題 II 〈トラック18〉の提示と主題 I との二重結合 ×3、スタッカート気味の弦とティンパニ |
| IV. Finale — Maestoso | 106–156 | ♩=84 → 60 | B-A-D-A 主題と三重結合 ×3、休止、D 長調のコーダ (金管の和音、B♮-A-D-A、ティンパニ) |

```bash
python3 compose_symphony.py score_symphony.json
python3 synth.py score_symphony.json symphony.wav
python3 video.py score_symphony.json symphony.wav symphony.mp4
```

- `compose.py`: 小節ごとのテンポ (`P.tempo`) と奏法 (`P.det`, 音の長さの比率) を指定できるテンポ・マップを追加。
  `score.json` に各小節の開始時刻 (`bar_times`) を出力し、動画もそれに従う。

## 🎹🎻 Piano Concerto BADA — ピアノ協奏曲 ニ短調 (3 楽章)

交響曲版の素材を、独奏ピアノと管弦楽のための 3 楽章の協奏曲に作り換えた版。
小節ごとに **solo** (ピアノ) / **tutti** (管弦楽) / **both** (合奏) / **cadenza** (ピアノのみ) の役割を切り替える。

- 🎬 **[pconcerto.mp4](pconcerto.mp4)** — 1280×720 · 30fps

| 楽章 | 小節 | テンポ | 内容 |
|:--|:--|:--|:--|
| I. Allegro moderato | 1–58 | ♩=40 → 76 → 52 → 76 | 管弦楽の序奏 (嘆きのパッサカリア) → 主題 I のフーガ (提示はピアノ、エピソードは管弦楽) → **カデンツァ** (左手に主題 I、右手に B-A-D-A、半音階の走句とトリル) → 管弦楽の結び |
| II. Adagio — Lamento | 59–72 | ♩=40 | 嘆きのバス ×4 を 管弦楽 → ピアノ → 合奏 → ピアノ と交替 |
| III. Finale — Maestoso | 73–123 | ♩=84 → 60 | B-A-D-A 主題の提示 (ピアノ) → 三重結合 ×3 (ピアノ → ピアノ → 合奏)、エピソードは管弦楽、休止、D 長調のコーダ |

```bash
python3 compose_pconcerto.py score_pconcerto.json
python3 synth.py score_pconcerto.json pconcerto.wav
python3 video.py score_pconcerto.json pconcerto.wav pconcerto.mp4
```

- `P.role` (小節 → 役割) を追加。合成側は役割に応じて同じ声部をピアノ / 弦 / 両方で鳴らし、動画はトゥッティの小節を弦の色で描く。

## ❤️ Requiem BADA · Cor — 心臓のレクイエム (ニ短調, ♩=心拍数)

- 🎬 **[heart.mp4](heart.mp4)** — 1280×720 · 30fps · 約 7 分 21 秒

これまでのレクイエムとフーガを、心臓の鼓動「ドックン (I 音) – ドックン (II 音)」を音楽の流れの芯にして作り換えた版。

- **1 拍 = 1 心拍** — 心拍数がそのままテンポになり、曲の起伏とともに 安静 56 → フーガ I で 72 → 嘆きで 58 → 三重フーガの頂点で 84 → Lux aeterna で 44 へ静まる
- **鼓動は和声に溶ける** — 「ドッ」(I 音) はその拍の和音の低音、「クン」(II 音) はその 5 度上に調律。収縮期 (I 音 → II 音の間) は心拍が速いほど短い
- **総休止で心臓も止まる** — フーガの総休止 (バッハの自筆譜が途切れる箇所へのオマージュ) では鼓動が 2 拍止まり、強く打ち直す
- 動画の下に **心電図** (QRS の山 = ドッ、T 波 = クン、止まった拍は平らな線) と、脈打つ心臓・心拍数を表示

| 部分 | 小節 | 心拍 (♩) | 内容 |
|:--|:--|:--|:--|
| I. Introitus — Cor | 1–8 | 56 → 60 | 鼓動だけ → D のドローン → Requiem aeternam の聖歌 → B-A-D-A |
| II. Fuga | 9–52 | 62 → 72 | 主題 I 〈MOTHER〉の 4 声フーガ (第 I 部) |
| Lamento | 53–58 | 66 → 58 | 歌う嘆きのバスと B-A-D-A のカノン、鼓動が深く落ち着く |
| III. Fuga a tre soggetti | 59–103 | 64 → 84 → 60 | B-A-D-A の提示と三重結合 ×3、総休止、ピカルディ終止 |
| IV. Lux aeterna | 104–119 | 60 → 44 | B-A-D-A のマントラ、D 長調の和音の中で鼓動が安らぐ |

```bash
python3 compose_heart.py score_heart.json
python3 synth.py score_heart.json heart.wav
python3 video.py score_heart.json heart.wav heart.mp4
```

- `synth.py` の `heart_tone` — I 音 (音高が落ちる低い打音 + 22 ms 後の 2 つ目の弁の山 + 胴の低いノイズ) と II 音 (短く明るい)。鼓動はほぼ乾いた音で近くに置き、ごく一部だけ大聖堂の響きへ送る。

## 🛤 Requiem BADA — Long Distance (不整脈の旅)

- 🎬 **[journey.mp4](journey.mp4)** — 1280×720 · 30fps · 約 8 分 16 秒

Cor — Mantra から倍音 (倍音シンセ・倍音ドローン) と心臓の鼓動を外し、ロックバンドのドラムを「不整脈流」の洗脳的なビートにして、レクイエムとフーガを、提出された 7 曲をたどる長い旅に作り換えた版。1 曲 = 1 区間、区間の長さは原曲の長さに比例 (合計 31:29 → 約 8 分)、主音とテンポは原曲に合わせる (120 を超える曲はテンポを半分に)。

| 区間 | 原曲 (長さ) | 調 · ♩ | 素材 | 不整脈のドラム |
|:--|:--|:--|:--|:--|
| ① | 01 LOVELESS (5:36) | ト短調 · 81 | Introitus → B-A-D-A のマントラ + Dies irae | 期外収縮 — 早すぎる一打のあと 1 拍抜ける |
| ② | トラック 8 (4:09) | イ短調 · 99 | 嘆きのバス ×9 | 房室ブロック — 3 小節ごとに脈が抜ける |
| ③ | 10 MOTHER (5:19) | ホ短調 · 68 | フーガ — 主題 I の提示 | 二段脈 — 短い・長いの対 |
| ④ | トラック 17 (4:35) | イ短調 · 86 | フーガ — 音階のエピソード | 心房細動 — 不規則に不規則 |
| ⑤ | トラック 18 (2:29) | ニ短調 · 62 | フーガ — 主題 II の提示 | 頻脈発作 — 小節の終わりの 16 分の連打 |
| ⑥ | 録音 090146 (7:35) | ト短調 · 96 | 二重結合 ×3 → 主題 III 〈B-A-D-A〉 | 位相のずれ — キックは 5 つおき |
| ⑦ | 録音 090933 (1:46) | ロ短調 · 63 | 三重フーガの終結 → 総休止 → ピカルディ終止 | 心停止 → 再開 |

- 不規則な型そのものが毎回まったく同じに繰り返されるので、崩れたループが洗脳的に回り続ける。脈が抜ける所ではシンセ・ベースも一緒に止まる
- 全体をニ短調で作曲し、出力の段階で区間ごとに原曲の主音へ移調 (`transpose_sections`)
- 動画の下の帯はドラムの打点 (キック = 赤、スネア = 白、ハイハット = 灰、タム = 橙、クラッシュ = 金)。抜けた脈が空白として見える

```bash
python3 compose_journey.py score_journey.json
python3 synth.py score_journey.json journey.wav
python3 video.py score_journey.json journey.wav journey.mp4
```

## 🌀 Requiem BADA · Cor — Mantra (ニ短調, ♩=心拍数)

- 🎬 **[mantra.mp4](mantra.mp4)** — 1280×720 · 30fps · 約 7 分 21 秒

Cor — Rock から流れるアルペジオ (とギター・パッド) を外し、ドラムを洗脳的に反復するビートにして、曲全体をシンセサイザーの倍音が鳴り響く洗脳の曲に作り換えた版。曲・テンポ・マップ・総休止はそのまま。

- **倍音シンセ** — 4 声 (S A T B) を合唱・オルガンではなく倍音列の加算合成で鳴らす。狭い共鳴が 2 小節ごとに 300 → 3000 → 300 Hz を往復し、倍音唱法のように倍音を 1 本ずつ鳴らす (共鳴は拍に同期)
- **倍音ドローン** — 低い D と A の倍音列が、同じ共鳴に合わせて全曲で鳴り響く。動画では、いま共鳴している倍音を光る線で表示
- **洗脳的なドラム** — 毎拍の鼓動キック (ドッ・クン)、2・4 拍のスネア、同じアクセントを繰り返す 16 分のハイハット、毎小節同じ位置の低いタムのオスティナート。フィルもタム回しもなく、同じ型だけが続く
- **流れ** — Lamento はハーフタイム、総休止で全員止まって打ち直し、Lux aeterna でドラムは 1 つずつ消えて鼓動のキックだけが残る

```bash
python3 compose_mantra.py score_mantra.json
python3 synth.py score_mantra.json mantra.wav
python3 video.py score_mantra.json mantra.wav mantra.mp4
```

- `synth.py` の `overtone_tone` — 倍音列の加算合成 + 拍に同期して動く狭い共鳴 (`formant_log2`)。動画も同じ式で共鳴している倍音を描く。

## 🥁🎛 Requiem BADA · Cor — Rock (ニ短調, ♩=心拍数)

- 🎬 **[rock.mp4](rock.mp4)** — 1280×720 · 30fps · 約 7 分 21 秒

Cor の心臓の鼓動を、ロックバンドのドラムとシンセサイザーのビートに作り換えた版。合唱 + オルガンのレクイエムとフーガ、テンポ・マップ (心拍 56 → 72 → 58 → 84 → 44)、総休止はそのまま。

- **鼓動がキックになる** — 「ドッ・クン」はキックの 2 連打 (本打 + 収縮期ぶん後の弱い打) としてビートの中に残る。動画の心電図もキックで打つ
- **ドラム** — スネアのバックビート、ハイハット (8 分 / 16 分)、クラッシュ、区切りの前のタム回し
- **シンセ** — キックで沈むシンセ・ベース (8 分)、16 分のアルペジオ、パッド。三重フーガでは歪んだギターのパワーコード
- **流れ** — Introitus はキックの鼓動だけ → バンドが入る ／ Fuga I はロックのビート ／ Lamento はハーフタイム ／ 三重フーガは 8 分のキックとギターで疾走し、総休止で全員止まって打ち直す ／ Lux aeterna でドラムは減り、キックの鼓動だけに戻る

```bash
python3 compose_rock.py score_rock.json
python3 synth.py score_rock.json rock.wav
python3 video.py score_rock.json rock.wav rock.mp4
```

- `synth.py` に `rock_drum` (キック / スネア / ハイハット / クラッシュ / ライド / タム)、`synth_bass`、`arp_pluck`、`guitar_power` を追加。バンドは乾いた音で前に置き、少しだけ大聖堂の響きへ送る。

## 🎹🎛 BADA 528 — Sweet Trio (ホ短調, ♩=72)

- 🎬 **[sweet.mp4](sweet.mp4)** — 1280×720 · 30fps · 約 5 分 13 秒

これまでの主題 (I・II・B-A-D-A・嘆きのバス・三重フーガ) を、BWV 528 (トリオ・ソナタ第 4 番 ホ短調) の
「2 上声 + バス」のトリオ書法で集大成し、坂本龍一「Sweet Revenge」風の循環コード (Em7–Cmaj7–Am7–B7)・
エレピ・シンセパッド・シンセリード・ブラシの上に置いた版 (旋律は引用せず)。

```bash
python3 compose_sweet.py score_sweet.json
python3 synth.py score_sweet.json sweet.wav
python3 video.py score_sweet.json sweet.wav sweet.mp4
```

## 🎻🪈 BADA 528 — Acceptance (ホ短調, ♩=54–63)

- 🎬 acceptance.mp4 — 1280×720 · 30fps · 約 6 分 47 秒 (作曲者のタブレット録音の実音を含むため、リポジトリには置いていません。下の手順で元の録音から作り直せます)

BWV 528 を、坂本龍一『リトル・ブッダ』の「Acceptance」を思わせる哀愁の弦楽に作り換え、
作曲者のタブレット録音 (20260922_090933 / 090146) と合わせた版 (旋律は引用せず、雰囲気と編成だけを参照)。

- Sweet Trio 冒頭の金属的な高音 (エレピの FM 倍音・ブラシのハイハット — トライアングルのように聞こえた音) を、**コントラバスの独奏**に置き換えた。
- タブレット録音の**実音**を 2 か所 (Tablet I / Tablet II) で流し、採譜した低音をコントラバス、内声を弦が追って伴奏する。録音の音はピアノロールに水色で表示。
- 録音の最上声と和声 (Em7–D–Dsus4–A–Gmaj7/F#…) から**タブレットの主題 T** を作り、Adagio と頂点 (Acceptance) で弦が歌う。

| 部分 | 小節 | テンポ | 内容 |
|:--|:--|:--|:--|
| Prologo | 1–3 | ♩=60 | コントラバス独奏 (E1 → B1 E2 → G2 F#2 D2)、タンプーラの E–B |
| Tablet I | 4–11 | ♩=60 | 録音 090933 (Gmaj7–Em–Bm7–F#m7–C–Am7–Em7–Dsus4) の実音 + Cb・弦 |
| Adagio | 12–19 | ♩=56 | 主題 T の弦のコラール、下行する低音 |
| Andante — Trio | 20–31 | ♩=60 | BWV 528 風トリオ: ピアノ + オーボエ (主題 I)、フルート (主題 II)、Cb のピッツィカート |
| Lamento | 32–43 | ♩=58 | 嘆きのバス + B-A-D-A のカノン (バンスリ・ピアノ)、弦が満ちる |
| Fugato → 三重結合 | 44–66 | ♩=63 → 60 | 主題 I の 4 声提示 (ピアノ → ピアノ + 弦) → 主題 I + II + III |
| Acceptance | 67–82 | ♩=54 | 主題 T ×2 を厚い弦がオクターヴで、ピアノの分散和音、2 回目はバンスリ |
| Tablet II → Fine | 83–97 | ♩=60 → 50 | 録音 090146 (B7–D–Bm–C–Em–F#m7–Am–Bm–D7–Em) の実音、録音自身の Em で終わり、B-A-D-A |

```bash
python3 extract_tablet.py 20260922_090933.mp3 20260922_090146.mp3   # samples/ に抜粋 (FLAC) と採譜 (JSON)
python3 compose_acceptance.py score_acceptance.json
python3 synth.py score_acceptance.json acceptance.wav
python3 video.py score_acceptance.json acceptance.wav acceptance.mp4
```

- `synth.py` に コントラバス (arco / pizz)・タンプーラ (ジャワリの倍音の開き)・バンスリ (下からの滑り込み + 息) と、録音の抜粋を鳴らす `REC` を追加。

## 🎙 Requiem BADA — Tablet Sessions (ロ短調 → ホ短調 → 変ロ短調 → ロ短調, 約 7 分)

タブレット録音 5 本 (20260922_174820 / 175717 / 175951, 20260923_080607 / 080918) を
レクイエムとフーガにしたため、**録音の音そのもの**で鳴らし、最後に全部を 1 つのフーガに合わせる。
録音と、録音を含む mp4・サンプル・採譜は個人の録音なのでリポジトリには入れていない (コードのみ)。

| 区間 | 内容 |
|---|---|
| ①〜⑤ 各録音 | 実音の抜粋 (約 20 秒) → その最上声から作った主題の 4 声フーガ (主唱・答唱・コデッタ) → 抜粋の和音進行のコラール。各区間は録音の調へ移調 |
| Finale — Fuga a cinque soggetti | 5 つの主題が 1 小節おきに重なり (2 周目は 5 度上)、各主題は自分の録音の音で鳴る |
| Lux aeterna | B-A-D-A ×2 → ピカルディ終止 (ロ長調) → 最初の録音 (17:48) の実音で閉じる |

- 4 声は **サンプラー**: 録音から 1 音だけが鳴っている区間を切り出し (pyin で音高、倍音の純度で選別)、
  最も近い音を移調・持続部をループして鳴らす。ピアノロールの色は「どの録音の音か」を表す。

```bash
python3 build_sampler.py bank 20260922_174820.mp3 20260922_175717.mp3 20260922_175951.mp3 20260923_080607.mp3 20260923_080918.mp3
python3 compose_tablet.py bank/bank.json score_tablet.json
python3 synth.py score_tablet.json tablet.wav
python3 video.py score_tablet.json tablet.wav tablet.mp4
```

## 🌀🎙 Requiem BADA — Tablet Sessions II · Mantra lento (ヘ短調 → ホ短調, ♩=52→48, 約 6 分)

タブレット録音 2 本 (20260924_084937 / 085314) の、ゆったりとした洗脳的なレクイエムとフーガ。鳴るのは録音の音だけ
(録音・mp4 は個人の録音を含むのでリポジトリに入れていない)。

| 区間 | 内容 |
|---|---|
| ①② 各録音 | 実音の抜粋 → 抜粋の最初の 1 小節のテープ・ループ + 持続音 + 鼓動 → 4 声フーガ (下で実録音のオスティナートが根音・5 度・3 度・5 度を刻み続ける) → 抜粋の和音のコラール ×2 (2 回目はループが戻る) |
| Finale — Fuga doppia | 2 つの主題の二重フーガ、最後は 2 つの主題が同時に (ホ短調) |
| Mantra → Lux aeterna | 2 つの録音のループが交互に回る中で B-A-D-A ×4 (08:49 はテープのように半音下げて) → ピカルディ終止 → ループが消えていく |

- 鼓動は録音の低い打鍵を 2 オクターヴ下げて 160 Hz 以下だけ残した音 (毎拍、1 拍目を強く)。持続音は打鍵を消してループで伸ばしたサンプラーの音。
- `synth.py`: `REC` に `semis` (テープのような移調)、`recsampler` に `OS` / `DN` / `PK` を追加。

```bash
python3 build_sampler.py bank2 20260924_084937.mp3 20260924_085314.mp3
python3 compose_tablet2.py bank2/bank.json score_tablet2.json
python3 synth.py score_tablet2.json tablet2.wav
python3 video.py score_tablet2.json tablet2.wav tablet2.mp4
```

## 🌀🎙🎙 Requiem BADA — Tablet Sessions III · Mantra of All (♩=56 のまま, 約 7 分 50 秒)

録音 11 本 (09-20 15:40 / 15:41 の動画 2 本の音、09-22 09:01 / 17:40 / 17:48 / 17:57 / 17:59、09-23 08:06 / 08:09、09-24 08:49 / 08:53)
を全部合わせた、止まらない鼓動の上の洗脳的なレクイエムとフーガ。鳴るのは録音の音だけ (録音・mp4 はリポジトリに入れていない)。

| 区間 | 内容 |
|---|---|
| Introitus | 鼓動と持続音だけ (鼓動は最後まで ♩=56 で止まらない) |
| Requiem — 11 の祈り | 録音順に各 7 小節: 実音の抜粋 3 小節 → ループが回る中、抜粋の最上声から作った主題を上声 → 低音が歌う (下でオスティナート)。調は各録音の調 |
| Fuga — 11 の主題 | 11 の主題が 1 小節おきに 4 声へ次々に入る。各主題は自分の録音の音で (ホ短調) |
| Mantra | 11 本のループが 1 小節ずつ回り (テープのように速さごと移調してホ短調へ)、B-A-D-A ×6 |
| Lux aeterna | ピカルディ終止 → 最後の録音のループが消えていく |

- 新しい録音の調は音高の分布 (Krumhansl のプロファイル) から推定した短調。抜粋の音量は録音全体との比から自動で合わせる。
- `video.py`: 録音が 6 本以上のときは色相を等分し、録音の凡例を 2 段目に出す。

```bash
python3 build_sampler.py bank3 20260920_154001.mp4 20260920_154118.mp4 20260922_090146.mp3 ... 20260924_085314.mp3
python3 compose_tablet3.py bank3/bank.json score_tablet3.json
python3 synth.py score_tablet3.json tablet3.wav
python3 video.py score_tablet3.json tablet3.wav tablet3.mp4
```

## 🎚🎙 Requiem BADA — Tablet Sessions IV · Mix (ホ短調, ♩=60, 約 5 分)

録音 11 本 (09-20 15:40 / 15:41、09-22 09:09 / 17:45 / 17:51 / 17:54 / 17:59、09-23 08:06 / 08:09、09-24 08:49 / 08:53) を
順に並べるのではなく**同時に重ねてミックス**した、洗脳的なレクイエムとフーガ。全部の録音をテープのように速さごと移調して
ホ短調にそろえ、止まらない鼓動の上で重ねる。鳴るのは録音の音だけ (録音・mp4 はリポジトリに入れていない)。

| 区間 | 内容 |
|---|---|
| Introitus | 鼓動と持続音、最初の録音のループが立ち上がる |
| Mix — 11 本の実音 | 11 本の抜粋 (各 2 小節) をクロスフェードでつなぐ |
| Kyrie — ループの重ね | 2 小節ごとに次の録音のループが入り 3 本が常に重なる。入るたびにその録音の主題を 1 声がその録音の音で歌う |
| Fuga — 2 つずつ | 2 つの主題を同時に (上声と低音)、それぞれ自分の録音の音で。下で 2 本のループ |
| Mantra — 全部のミックス | ループが 1 小節ごとに 1 本ずつ増え、最後は 11 本全部が同時に回る。B-A-D-A ×6 |
| Lux aeterna | ピカルディ終止 → 最後の録音のループが消えていく |

```bash
python3 build_sampler.py bank4 20260920_154001.mp3 ... 20260924_085314.mp3
python3 compose_tablet4.py bank4/bank.json score_tablet4.json
python3 synth.py score_tablet4.json tablet4.wav
python3 video.py score_tablet4.json tablet4.wav tablet4.mp4
```

## 🎙🎚 Requiem BADA — Tablet Sessions V · Mix (実音) (ヘ短調 → ホ短調, ♩=60, 約 7 分)

ループを使わず、録音 5 本 (09-22 17:57 / 17:59、09-23 08:09、09-24 08:49 / 08:53) を**実音のまま (速さも音高も元のまま)** 40〜64 秒ずつ流し、
長いクロスフェードでつないだレクイエムとフーガ。各録音から、その調にいちばん合う区間を自動で選ぶ。
実音の後半は 4 声 (録音の 1 音のサンプラー) が録音の和音 (小節でいちばん長く鳴る和音) を全音符で静かに支える。
(録音・mp4 はリポジトリに入れていない)

| 区間 | 内容 |
|---|---|
| Introitus | 08:49 (ヘ短調) の実音 64 秒 |
| Fuga I | 08:49 の主題の 4 声フーガ → ヘ長調の終止 → ナポリの和音 (F) → B7 でホ短調へ |
| Kyrie — ミックス | 17:59 → 08:53 → 08:09 (ホ短調) の実音を 8 秒のクロスフェードで重ねてつなぐ |
| Fuga II | 3 本の主題の三重フーガ → 属和音で止まる |
| Lacrimosa | 17:57 (ロ短調) の実音 48 秒 |
| Finale → In paradisum | 5 つの主題のフーガ → 08:09 の本当の終わり 20 秒 (録音自身のホ短調の終止) |

- `synth.py`: `REC` に `fin` / `fout` (フェードの長さ、クロスフェード用)。

```bash
python3 build_sampler.py bank5 20260922_175951.mp3 20260922_175717.mp3 20260923_080918.mp3 20260924_084937.mp3 20260924_085314.mp3
python3 compose_tablet5.py bank5/bank.json score_tablet5.json
python3 synth.py score_tablet5.json tablet5.wav
python3 video.py score_tablet5.json tablet5.wav tablet5.mp4
```

## 🌀🎙 Requiem BADA — Tablet Sessions VI · Lento ipnotico (♩=50, 約 8 分 40 秒)

録音 5 本 (09-24 08:49 / 08:53 / 11:18 / 11:21 / 11:23) の、ゆったりとした洗脳的なレクイエムとフーガ。
録音はループせず実音のまま流し、その下で録音の低い打鍵から作った鼓動が最後まで止まらない。
各録音: 実音 8 小節 (後半は 4 声が録音の和音を支える) → その主題の 4 声フーガ (下で実録音のオスティナートと持続音) → 次の調の属和音。
調は 11:18 (変ロ短調) → 08:49 · 11:21 (ヘ短調) → 08:53 · 11:23 (ホ短調)。Finale は 5 つの主題のフーガ → 11:23 の実音 → ピカルディ終止。

```bash
python3 build_sampler.py bank6 20260924_084937.mp3 20260924_085314.mp3 20260924_111846.mp3 20260924_112131.mp3 20260924_112313.mp3
python3 compose_tablet6.py bank6/bank.json score_tablet6.json && python3 synth.py score_tablet6.json tablet6.wav && python3 video.py score_tablet6.json tablet6.wav tablet6.mp4
```

## 🎹🔥 Fantaisie-Révolution — Tablet Sessions (ハ短調 → 嬰ハ短調 → 変ニ長調 → 嬰ハ長調, 約 2 分 45 秒)

同じ録音 5 本を、ショパンの**革命のエチュード** (Op.10-12) と**幻想即興曲** (Op.66) の書法でリメイクしたピアノ曲。
鳴る音はすべて録音の 1 音 (サンプラー、新しい声 `PF`)。旋律は各録音の最上声から作った主題。

| 区間 | 内容 |
|---|---|
| Preludio | 11:18 の実音 |
| Rivoluzione (ハ短調, ♩=144) | 属和音 G7♭9 の強打と左手の 16 分音符の奔流 (音階を駆け下り、和音を駆け上がる) → 右手のオクターヴで主題 (11:18, 08:49) |
| Ponte | G7 → G♯7 と半音ずり上げて嬰ハ短調へ |
| Fantaisie (嬰ハ短調, ♩=152) | 左手の 3 連符 (根音-5 度-根音-10 度-根音-5 度) に右手の 16 分音符 (4 対 3)、拍の頭が主題 (11:21, 08:53) |
| Moderato cantabile (変ニ長調, ♩=66) | 11:23 の主題を長調にして歌う、左手は広い分散和音 |
| ripresa → Coda → Fine | 幻想即興曲が戻り、革命の奔流で強奏 → 低音に歌の旋律が静かに戻り嬰ハ長調で消える |

```bash
python3 compose_tablet_chopin.py bank6/bank.json score_chopin.json && python3 synth.py score_chopin.json chopin.wav && python3 video.py score_chopin.json chopin.wav chopin.mp4
```

## 🎤 Requiem BADA — Vox (わたしの声のレクイエムとフーガ, イ短調, ♩=60, 約 4 分)

2025 年の録音 9 本 (01-08 と 04-20 の歌) から**作曲者の歌声を取り出し**、2026-09-24 のタブレットのピアノ録音 5 本とミックスした、
洗脳的で安心感のあるレクイエムとフーガ。♩=60 (安静時の心拍) の柔らかい鼓動が最後まで止まらない。
(録音・取り出した歌声・mp4 は個人の録音なのでリポジトリに入れていない)

- `extract_voice.py`: UVR の MDX-Net ボーカル分離モデル (Kim_Vocal_2.onnx, GitHub の model_repo から) を onnxruntime で動かし、
  numpy/librosa の STFT で歌声を取り出す。歌っている区間 (フレーズ) と音高を測る。2026 年のピアノ録音には歌声はなかった。
- `voice_bank.py`: 歌声の伸ばした音 (±0.3 半音以内に 0.35 秒以上) を切り出して歌声のサンプラーにする (rid `VOX`)。
- `compose_vox.py`: 歌声の音の分布から調を決め (歌は長調 → 平行短調でレクイエム)、録音ごとに速さを変えずに移調してそろえる。
  合唱の下 2 声は歌声の 1 音 = 作曲者の声の合唱、上 2 声・持続音・オスティナート・鼓動はピアノ録音の 1 音。

| 区間 | 内容 |
|---|---|
| Introitus | 歌声だけ (持続音と鼓動の上で) |
| Kyrie | 歌声の音に合う和音を 1 小節ごとに選び、合唱が全音符で包む |
| Mix | タブレットのピアノ録音の実音に歌声が重なる |
| Fuga | 歌声から作った主題の 4 声フーガ (テノールとバスは歌声で歌う) |
| Sanctus | 歌声のフレーズが次々に、下でオスティナート |
| Agnus Dei → Lux aeterna | B-A-D-A と歌声 → 最後の歌声 → 長調の和音で安らかに |

```bash
python3 extract_voice.py Kim_Vocal_2.onnx voice 2025-01-08_*.wav 2025-04-20_*.wav recording_20250108-144205*.mp3
python3 voice_bank.py voice/voice.json vbank
python3 compose_vox.py bank6/bank.json vbank/bank.json score_vox.json && python3 synth.py score_vox.json vox.wav && python3 video.py score_vox.json vox.wav vox.mp4
```

## 🎸🎤 Requiem BADA — Vox · Rock (イ短調, ♩=80, 約 3 分)

9/23・9/24 のタブレットのピアノ録音 7 本の旋律を、ロックバンド (ドラム・シンセベース・ギター) とシンセサイザー (パッド・リード) の上の
洗脳的なレクイエムとフーガに。作曲者の歌声 (2025-01-08 20:00 / 20:15 から取り出したもの) を**残響をかけず**乾いたきれいな声で前に置く。
(録音・歌声・mp4 はリポジトリに入れていない)

- `feminize_voice.py`: WORLD ボコーダー (pyworld) で、大げさにせず女性的に — f0 を 1 オクターヴ上げ、フォルマントは 1.12 倍だけ。
  伸ばした音だけ音階へ 60% 寄せる控えめな音程補正、歌っていない所のゲート。残響は足さない。
- 後ろのコーラス (`BV`) は同じ歌声の 1 音を 3 声で正確な音程に重ねたもの (プロの歌手の録音は使っていない)。
- `synth.py`: `REC` の `dry` (残響なし)、`BV` (コーラス)、`recsampler` でも `PD` / `LD` (シンセ)。`VOX…` のサンプルは同じ印のものだけから選ぶ。

| 区間 | 内容 |
|---|---|
| Intro | ピアノ録音 11:23 の実音 → 鼓動のようなキックとパッド |
| Verse I / II | 歌声とバンド (8 分音符の同じ刻み)、和音は歌声に合わせて |
| Chorus I | 9/23 08:09 の旋律の 4 声フーガ + ギター + コーラス |
| Chorus II | 7 本の旋律が 1 小節おきに (上の声にシンセのリード) |
| Bridge | 08:09 の実音、キックだけ |
| Mantra | B-A-D-A ×4 (コーラスと 4 声)、バンド全開、歌声 → イ長調 |

- **Instrumental 版** (`--instrumental`): 声・歌声・コーラスを消し、Verse はシンセのリフが毎小節同じ形を刻み
  Am - F - Dm - E7 の 4 小節が回り続ける洗脳的な版 (約 3 分)。`python3 compose_rockvox.py bank7/bank.json score_rockinst.json --instrumental`

```bash
python3 feminize_voice.py voice/voice.json fem 0 12 1.12 -- 20250108_201532 20250108_200038
python3 voice_bank.py fem/voice.json fbank --tag=VOXF
python3 compose_rockvox.py bank7/bank.json fbank/bank.json score_rockvox.json && python3 synth.py score_rockvox.json rockvox.wav && python3 video.py score_rockvox.json rockvox.wav rockvox.mp4
```

## 🎹🎛 Requiem BADA — Tablet Sessions VII · Piano & Synth (ホ短調 → 変ロ短調 → ヘ短調, ♩=60, 約 5 分)

2026-09-24 の録音 5 本を実音のまま (ループなし・速さも音高も元のまま) つなぎ、その旋律で作ったレクイエムとフーガを混ぜた自分流のミックス。
11:21 はピアノとシンセサイザーを 1 曲にした録音 (音が減衰せず明るい — 0.45 秒後の残り 0.91、ほかは 0.58〜0.71) なので、
フーガの旋律もピアノの音にシンセサイザーのリード (`LD`) を重ね、シンセのパッド (`PD`) が和音を支える。(録音・mp4 はリポジトリに入れていない)

| 区間 | 内容 |
|---|---|
| Introitus — Mix | 11:23 → 08:53 (ホ短調) の実音をクロスフェードで |
| Fuga I | 11:23 と 08:53 の主題の二重フーガ (ピアノ + シンセ) → B7 → F7 で変ロ短調へ |
| Lacrimosa | 11:18 (変ロ短調) の実音 |
| Sanctus — Mix | 08:49 → 11:21 (ピアノとシンセの曲, ヘ短調) の実音 |
| Finale | 5 つの主題が 2 小節ごとに (ピアノ + シンセ) |
| In paradisum | 11:21 の本当の終わりの実音 |

```bash
python3 build_sampler.py bank8 20260924_084937.mp3 20260924_085314.mp3 20260924_111846.mp3 20260924_112131.mp3 20260924_112313.mp3
python3 compose_tablet7.py bank8/bank.json score_tablet7.json && python3 synth.py score_tablet7.json tablet7.wav && python3 video.py score_tablet7.json tablet7.wav tablet7.mp4
```

## 🌀🎹 Requiem BADA — Tablet Sessions VIII · Ipnotico (ホ短調 → 変ロ短調 → ヘ短調 → ヘ長調, ♩=60, 約 4 分 30 秒)

Tablet Sessions VII から、シンセサイザーの「正義の味方」のような明るく勇ましい部分 (シンセのリード・パッド、ピアノとシンセの録音 11:21 の実音と主題) を消し、
ピアノ録音 4 本 (09-24 08:49 / 08:53 / 11:18 / 11:23) の実音と、その旋律のレクイエムとフーガだけにした、人に聞かせられる洗脳的な版。
♩=60 の柔らかい鼓動 (録音の低い打鍵) が最後まで止まらず、フーガの下では録音の音のオスティナートと持続音が回り続ける。
最後は 08:49 の本当の終わり (属和音で止まる) → ヘ長調の和音。(録音・mp4 はリポジトリに入れていない)

```bash
python3 compose_tablet8.py bank8/bank.json score_tablet8.json && python3 synth.py score_tablet8.json tablet8.wav && python3 video.py score_tablet8.json tablet8.wav tablet8.mp4
```

## 🌀🎹 Requiem BADA — Tablet Sessions IX · Ipnotico (警笛のような持続音を消した版, 約 4 分 30 秒)

VIII から、電車の警笛のように聞こえる「伸ばしたまま鳴り続ける和音・持続音」を消した版。
サンプラーはピアノ録音の 1 音の持続部をループで伸ばすため、長い音や和音がオルガンや警笛のように鳴り続けていた。
- 低い持続音 (`DN`) をなくし、サンプラーの音はループで伸ばさずピアノのように自然に減衰させる (`synth.py` の meta `piano_decay`、ここでは 1.4 秒)
- 調の変わり目と最後の全音符の和音 → 自然に消えていくピアノの分散和音 (`PF`)
- 実音の区間の下で和音を伸ばす 4 声をなくし、実音だけを流す (鼓動とオスティナートは残す)

```bash
python3 compose_tablet9.py bank8/bank.json score_tablet9.json && python3 synth.py score_tablet9.json tablet9.wav && python3 video.py score_tablet9.json tablet9.wav tablet9.mp4
```

## 🎹✨ Requiem BADA — Tablet Sessions X · Alto e basso (ホ短調 → 変ロ短調 → ヘ短調 → ヘ長調, ♩=60, 約 5 分 20 秒)

IX から、近い音を上下する警笛のようなオスティナートを外し、2026-09-23 / 09-24 のピアノ録音 6 本 (ピアノとシンセの 11:21 は除く) の
実音とそのレクイエムとフーガに、高音と低音が大きく離れたやさしいシンセサイザーを重ねた版。
- 高音 (`GL`, ガラスのような柔らかい正弦波): 大きく跳ぶ分散和音を毎小節同じ形で (隣り合う音へは動かない)。実音の区間では 1・3 拍目だけ
- 低音 (`SUB`, やさしい正弦波): 和音の根音をゆっくり。中音域に実音のピアノと 4 声 (自然に減衰)
- `synth.py`: `glass_tone` / `sub_tone`。`piano_decay` のときはバスの 1 オクターヴ下の持続する正弦波を足さない (伸び続ける低音をなくす)

```bash
python3 compose_tablet10.py bank7/bank.json score_tablet10.json && python3 synth.py score_tablet10.json tablet10.wav && python3 video.py score_tablet10.json tablet10.wav tablet10.mp4
```

## 🎼🕯 Requiem BADA — Tablet Sessions XI · Adagio in tre bemolli (ハ短調 → 変ロ短調 → 変ホ短調 → 変ト長調 → ハ短調, ♩=48, 約 7 分 15 秒)

X から高音のガラスのシンセを消し、2026-09-23 / 09-24 のピアノ録音 6 本の実音とその旋律をもとに、Adagio のバッハ風フーガで再構築した荘厳で洗脳的なレクイエム。
- **3 つの♭ B♭・E♭・G♭ をめぐる調**: ハ短調 (導音は白鍵の B♮) → 変ロ短調 → 変ホ短調 → 変ト長調 (pp のコラール) → ハ短調 → ハ長調
- **バッハ風フーガ** (`bach_fugue`): 提示 (主唱・答唱 ×2) → エピソード (ゼクエンツ) → 下属調の入り → ストレッタ → 拍ごとに打ち直す保続低音
- **降圧剤**: 高音で pp の実音のピアノが、その調の♭の音階 (B♭ → A♭ → G♭ → F → E♭ …) を 2 小節で 1 巡、ゆっくり降り続ける
- ホ短調の録音 (08:09 / 08:53 / 11:23) は速さを変えずに半音下げて変ホ短調に、ヘ短調の 08:49 は 2 半音下げ (`passage(..., pshift=)`)。
  08:06 の本当の終わり (B♭7) を変ホ短調への属和音として使う
- 鼓動は T2 より小さく (pp)、低音はやさしい正弦波。ステムごとに測って合唱・実音・鼓動・降りる音階の釣り合いを取った

```bash
python3 compose_tablet11.py bank7/bank.json score_tablet11.json && python3 synth.py score_tablet11.json tablet11.wav && python3 video.py score_tablet11.json tablet11.wav tablet11.mp4
```

## 🎹🎛 Requiem BADA — Tablet Sessions XII · Risonanza (ホ短調 → 変ロ短調 → ヘ短調 → ヘ長調, ♩=60, 約 6 分 20 秒)

XI の pianissimo の降りる音階を消し、2026-09-24 のピアノ録音 5 本 (08:49 / 08:53 / 11:18 / 11:21 / 11:23、速さも音高も元のまま) の実音と
その旋律のレクイエムとフーガに、**本格的なアナログ風シンセサイザー**を重ねた版。
- `synth.reso_synth`: デチューンした鋸歯波 3 本 + サブ (矩形波) を、共鳴する 2 次ローパス (RBJ biquad, Q 6〜8、512 サンプルごとに係数を更新) に通し、
  カットオフが立ち上がりで開いて LFO でゆっくり往復する (共鳴のうねり)。鍵盤追従、軽い飽和
- `RS` (パッド): 和音の根音・5 度・3 度を 2 小節ごとに、うねりは 2 小節で 1 往復。実音の下では控えめ
- `RL` (主題に共鳴するリード): フーガの主題の入り (ラベル付きの音) を同じ音で重ねて響かせる (post で events から)
- 形は VII と同じ (Introitus → Fuga I (バッハ風, 08:53) → Lacrimosa → Fuga II (二重) → Sanctus (08:49 → ピアノとシンセの 11:21) → Finale (ストレッタ) → 11:21 の終わり → ヘ長調)
- ステムごとに測って、ピアノ (合唱) がいちばん前、パッドとリードはその下、鼓動は pp に

```bash
python3 compose_tablet12.py bank8/bank.json score_tablet12.json && python3 synth.py score_tablet12.json tablet12.wav && python3 video.py score_tablet12.json tablet12.wav tablet12.mp4
```

## 🎹🎛 Requiem BADA — Tablet Sessions XIII · Risonanza senza onda (うねりなし, 約 6 分 27 秒)

XII から、シンセの「共鳴するうねり」(LFO でカットオフが往復するパッド `RS`) を消した版。残るのはフーガの主題の入りに同じ音で重なる
共鳴シンセ (`RL`) だけで、そのフィルターは一度開いて固定 (`lfo=0, phase=π, open=0.03`)。最後のヘ長調の和音は一度だけゆっくり開く (`open=3.0`)。
`synth.reso_synth` に `open_t` (フィルターの開く速さ) を追加。

```bash
python3 compose_tablet13.py bank8/bank.json score_tablet13.json && python3 synth.py score_tablet13.json tablet13.wav && python3 video.py score_tablet13.json tablet13.wav tablet13.mp4
```

## 🎹 Requiem BADA — Tablet Sessions XIV · Senza risonanza (「ビュー」なし, 約 6 分 27 秒)

XIII から、シンセの「ビュー」という音 — 共鳴するフィルターが開くときの音 (主題に重なるシンセの音ごとの開き、最後の和音のゆっくりした開き) — を消した版。
フィルターの共鳴をなくし (`q=0.8`)、開き方も最初から固定 (`open=0.002`)。残るのは主題の入りに同じ音で重なる、共鳴しないシンセだけ。
`synth.py`: `RS` / `RL` は event の `q` を受ける。`video.py`: meta `vname` で声部名を上書き。

```bash
python3 compose_tablet14.py bank8/bank.json score_tablet14.json && python3 synth.py score_tablet14.json tablet14.wav && python3 video.py score_tablet14.json tablet14.wav tablet14.mp4
```

## 🎻 Requiem BADA — Tablet Sessions XV · Violino (約 6 分 27 秒)

XIV から、主題の入り (11:23 の主題を含む) に重なっていたシンセサイザーを**バイオリン**に置き換えた版。本物のバイオリンの録音はないので、
`synth.violin_tone` で物理に近い合成: 弓で弾く弦の倍音列 (鋸歯波、わずかな揺れ、0.3 秒遅れて入るビブラート、薄い弓の摩擦音) →
胴の共鳴 (275 / 450 / 1000 / 1900 Hz のピーク、`_biquad` の RBJ ピーキング) → 4.2 kHz のローパスと 3.2 kHz からのハイシェルフで
切り裂かない音に。A5 より上は音量を抑え、高揚しても耳障りにならない。最後のヘ長調の和音にはバイオリンの重音 (C5・A5)。
ステムを測ってバイオリンはピアノの約 3.5 dB 下に。

```bash
python3 compose_tablet15.py bank8/bank.json score_tablet15.json && python3 synth.py score_tablet15.json tablet15.wav && python3 video.py score_tablet15.json tablet15.wav tablet15.mp4
```

## 🎹🎛 Requiem BADA — Tablet Sessions XVI · Sintetizzatore reale (約 6 分 27 秒)

XV のバイオリンを、2026-09-24 の 11:21 (ピアノとシンセサイザーを重ねた録音) から切り出した**シンセの持続音の実音**に置き換えた版。
主題はピアノ (録音の 1 音) のまま、フーガのまま、レクイエム。
- `build_synthbank.py`: pyin で ±0.3 半音以内に伸びる音を探し、ピアノの打鍵から 0.2 秒あとの、減衰せず一定に伸びている部分 (= シンセ) を切り出す
  (11:21 から C♯2〜G♯3 の 8 音、持続部の音量比 0.66〜1.03)。rid `VOXSY` — `sampler_tone` はこの印のサンプルだけから選び、減衰させない
- `synth.py`: `SP` (録音のシンセの持続音、80 ms のフェードイン)。ステムを測ってピアノの約 4 dB 下に
- 使い方は XV と同じ (`bank16.json` は bank8 と sybank を結合したもの)

```bash
python3 build_synthbank.py 20260924_112131.mp3 sybank 0.4 0.2
python3 compose_tablet16.py bank16.json score_tablet16.json && python3 synth.py score_tablet16.json tablet16.wav && python3 video.py score_tablet16.json tablet16.wav tablet16.mp4
```

## 🎹⛪ Requiem BADA — Tablet Sessions XVII · Organo (ホ短調 → 変ロ短調 → ヘ短調 → ヘ長調, ♩=60, 約 7 分 45 秒)

XVI から、合成していた側の楽器 = フーガの 4 声を**パイプオルガンのシンセ**に置き換え、11:21 の録音のシンセサイザーの実音は主題に重ねたまま。
2026-09-23 の録音 2 本 (08:06 / 08:09) を実音のミックスと主題に加え、9/24 の 5 本と合わせて 7 本。
- `synth.organ_tone`: ストップ (8 フィートのプリンシパルに 4・2⅔・2 フィート、低音は 16 フィート) ごとにプリンシパルの倍音列 (1/k^0.9、わずかな不揃い) を重ね、
  減衰せず鳴り続ける。入りに短いチフ (息の雑音と一瞬のオクターヴ)、送風のごくわずかな揺れ。meta `choir: 'organ'` で 4 声がオルガンになる
- Introitus は 3 本 (11:23 → 08:53 → 9/23 08:09)、Lacrimosa は 9/23 08:06 → 11:18、Finale は 7 つの主題 (最後の 3 つはストレッタ)
- ステムを測って、オルガンは実音と同じくらい、11:21 のシンセの実音はその約 7 dB 下、鼓動は約 13 dB 下

```bash
python3 compose_tablet17.py bank17.json score_tablet17.json && python3 synth.py score_tablet17.json tablet17.wav && python3 video.py score_tablet17.json tablet17.wav tablet17.mp4
```

## 🎛🕯 Requiem BADA — Tablet Sessions XVIII · Lacrimosa (ホ短調 → 変ロ短調 → ヘ短調, Adagio ♩=52, 約 5 分)

XVII からピアノをすべて消した版: 実音のピアノの録音、ピアノの 1 音のサンプラー、ピアノの低音から作った鼓動、パイプオルガン。
残る楽器は 2026-09-24 の 2 曲目 (11:21) から切り出した**シンセサイザーの持続音の実音**だけ。4 声のフーガをこの実音が歌い (すべての音の
`src` を `VOXSY` に)、下では同じ実音の低い持続音 (`SP`) が支える。旋律は 9/23・9/24 の 7 本から作った主題。
悲しみのレクイエム: Adagio、短調のまま終わる (ピカルディ終止なし)、最後は半音ずつ下がる嘆きの低音 (D → C♯ → C → B → B♭ → A)。
Introitus (持続音) → Kyrie: Fuga I (08:53, バッハ風) → Lacrimosa: Fuga II (11:23 · 11:18) · Fuga III (9/23 08:06 · 08:09) → Finale (7 つの主題のストレッタ) → Lamento。
`video.py`: meta `src_name` で `VOX…` の凡例の名前を指定。

```bash
python3 compose_tablet18.py bank17.json score_tablet18.json && python3 synth.py score_tablet18.json tablet18.wav && python3 video.py score_tablet18.json tablet18.wav tablet18.mp4
```

## 🎹🌟 Requiem BADA — Tablet Sessions XIX · Pastorale della Natività (ト短調 / ト長調, ♩=66, 約 4 分 40 秒)

XVIII から、シンセサイザーの全音 (4 声・持続音) を**実録音のピアノ一色** (9/23・9/24 の録音から切り出した 1 音、自然に減衰) に置き換え、
「悲しみの正義の味方」のような勇ましい旋律を消して、曲調をキリスト生誕を哀れみで描く**牧歌 (パストラーレ)** に書き換えた版。
- `gentle()`: 主題の 5 半音より大きな跳躍をオクターヴに畳んでなだらかにし、同じ長さの 2 音をシチリアーナの長短 (1.5 + 0.5) に
- 低音で開いた 5 度 (羊飼いの笛のドローン) が長短のリズムで静かに繰り返す (ピアノの 1 音、`PF`)
- ト短調 (哀れみ) とト長調 (生誕の光) を行き来: Pastorale (Fuga I, 08:53) → Kyrie (Fuga II) → Gloria (ト長調、08:09 の主題を長調に) →
  Misericordia (Fuga III, 9/23 08:06 · 08:49) → Finale (7 つの主題) → Wiegenlied (子守歌、ト長調で pp に消える)
- 長調の区間は `harm_major` で主題の音に合う長調の和音を選ぶ (固定の和音では主題とぶつかった)

```bash
python3 compose_tablet19.py bank17.json score_tablet19.json && python3 synth.py score_tablet19.json tablet19.wav && python3 video.py score_tablet19.json tablet19.wav tablet19.mp4
```

## 🎛🌟 Requiem BADA — Tablet Sessions XX · Pastorale sintetica (ト短調 / ト長調, ♩=66, 約 4 分 25 秒)

XIX から、始めの出だしの伴奏 (羊飼いの笛のドローンの 4 小節と、その後のドローン) を消し、4 声すべてを 2026-09-24 11:21 の録音から切り出した
**シンセサイザーの持続音の実音** (rid `VOXSY`) にした版。伴奏はなく、フーガの 4 声だけが曲になる。主題・調・形は XIX のまま
(跳躍を畳んだなだらかな主題、シチリアーナの揺れ、ト短調とト長調、Gloria と Wiegenlied は主題から選んだ長調の和音)。
Fuga I (08:53) → Kyrie: Fuga II (11:23 · 11:18) → Gloria (ト長調) → Misericordia: Fuga III (9/23 08:06 · 08:49) → Finale (7 つの主題) → Wiegenlied (ト長調)。

```bash
python3 compose_tablet20.py bank17.json score_tablet20.json && python3 synth.py score_tablet20.json tablet20.wav && python3 video.py score_tablet20.json tablet20.wav tablet20.mp4
```

## 🎹🌟 Requiem BADA — Tablet Sessions XXI · Pastorale pianistica (ト短調 / ト長調, ♩=66, 約 4 分 25 秒)

XX (出だしの伴奏なし、フーガの 4 声だけ) の全音を、9/23・9/24 の録音から切り出した**実録音のピアノの 1 音** (自然に減衰) に置き換えた版。
4 声の音はその主題の元の録音のピアノの音 (動画の色で示す)。最後のト長調の和音もピアノの分散和音。

```bash
python3 compose_tablet21.py bank17.json score_tablet21.json && python3 synth.py score_tablet21.json tablet21.wav && python3 video.py score_tablet21.json tablet21.wav tablet21.mp4
```

## 🎹🕯 Requiem BADA — Tablet Sessions XXII · Summa (集大成, ホ短調 → 変ロ短調 → ヘ短調 → ヘ長調, ♩=56, 約 8 分)

VI〜XXI の集大成。合成の楽器 (ガラスの高音、共鳴シンセ、リード、パッド、低音の正弦波、ロックバンド、パイプオルガン) をすべて消し、
鳴る音は 2026-09-23 / 09-24 の録音 7 本の**実録音のピアノだけ**: 実音の抜粋 (8 秒のクロスフェード)、切り出した 1 音による 4 声のフーガ、
ピアノの低い打鍵から作った柔らかい鼓動。荘厳: Adagio、短調、拍ごとに打ち直す保続低音。洗脳的: 止まらない鼓動、ストレッタ、B-A-D-A の繰り返し。

| 区間 | 内容 |
|---|---|
| Introitus | 11:23 → 08:53 (ホ短調) の実音 |
| Kyrie — Fuga I | 08:53 のバッハ風フーガ (提示 → エピソード → 下属調 → ストレッタ → 保続低音) |
| Graduale | 9/23 08:06 → 11:18 (変ロ短調) の実音 |
| Dies irae — Fuga II | 11:23 と 11:18 の二重フーガ |
| Offertorium | 08:49 (ヘ短調) の実音 |
| Sanctus — Fuga III | 9/23 08:06 と 08:09 の二重フーガ |
| Agnus Dei | B-A-D-A ×2、保続低音の上で |
| Finale | 7 つの主題のストレッタ → 保続低音 |
| In paradisum | 08:49 の本当の終わり → ヘ長調の和音 (pp) |

ステムを測って、フーガと実音を同じくらいに、鼓動はその約 12 dB 下に。

```bash
python3 compose_tablet22.py bank17.json score_tablet22.json && python3 synth.py score_tablet22.json tablet22.wav && python3 video.py score_tablet22.json tablet22.wav tablet22.mp4
```

## 🎛🕯 Requiem BADA — Tablet Sessions XXIII · Summa sintetica (集大成をシンセの実音一色で, ♩=56, 約 8 分)

XXII (Summa) と同じ形式・同じ主題を、**ピアノの音をすべて 2026-09-24 11:21 の録音から切り出したシンセサイザーの持続音 (実音) 一色**に
置き換えたもの。4 声のフーガ、鼓動、分散和音、すべてが VOXSY の 1 つの音色 (`build_synthbank.py` で切り出した 8 音を移調)。
XXII で実音の抜粋だった区間は、その録音の採譜 (打鍵ごとの和音と長さ) をシンセの実音で鳴らし直す (`synth_passage`、和声も録音の和音)。
洗脳的: 減衰しない同じ音色が 8 分間途切れず、鼓動 (シンセの低い音) が最後まで止まらない。

| 区間 | 内容 |
|---|---|
| Introitus | 11:23 → 08:53 (ホ短調) の採譜をシンセで |
| Kyrie — Fuga I | 08:53 のバッハ風フーガ (提示 → エピソード → 下属調 → ストレッタ → 保続低音) |
| Graduale | 9/23 08:06 → 11:18 (変ロ短調) の採譜をシンセで |
| Dies irae — Fuga II | 11:23 と 11:18 の二重フーガ |
| Offertorium | 08:49 (ヘ短調) の採譜をシンセで |
| Sanctus — Fuga III | 9/23 08:06 と 08:09 の二重フーガ |
| Agnus Dei | B-A-D-A ×2、保続低音の上で |
| Finale | 7 つの主題のストレッタ → 保続低音 |
| In paradisum | 08:49 の本当の終わり → ヘ長調の和音をシンセが静かに分散 |

シンセのサンプルは減衰しないので、ピアノ用の強弱 (1.15〜1.3) のままでは合唱がシンセの抜粋より 14 dB 大きくなった。
ステムを測って強弱を 0.7〜0.78 に下げ、フーガ ≈ 抜粋 (RMS 0.06〜0.08)、鼓動はその約 13 dB 下に。

```bash
python3 compose_tablet23.py bank17.json score_tablet23.json && python3 synth.py score_tablet23.json tablet23.wav && python3 video.py score_tablet23.json tablet23.wav tablet23.mp4
```

## 🎛🎹 Requiem BADA — Tablet Sessions XXIV · Attrito (擦れ) — sintetico / pianistico (2 曲, ♩=56, 各約 8 分)

XXII / XXIII と同じ形式・同じ主題 (レクイエム、主題はフーガ) を、**音と音が合わさるときの擦れの微妙なニュアンス**を曲の中で表現するように
作り換えた 2 曲。`compose_tablet24.py <bank> <score> synth|piano` — synth は 11:21 のシンセの実音一色 (XXIII の音)、piano は実録音のピアノ一色 (XXII の音)。

擦れ (attrito) の表現:

1. **掛留 (suspension)** — 自由声部が強拍で 2 度下がるところで、前の音を 1 拍 (短い音なら半拍) 引き伸ばして強拍に持ち越す。
   強拍で他の声部と 2 度・7 度・4 度で擦れ、次の拍で解決する (バッハの「擦れて、ほどける」)。主題と保続低音の音は動かさない。1 曲に 20 か所。
2. **B-A-D-A の 1 拍遅れのカノン** (Agnus Dei) — テノールが 1 拍遅れて同じ動機を追うので、B♭ と A、A と D が常に擦れ合う。
3. **うなるユニゾン** (`synth.py` の `unison_detune`) — 1 音ごとに数セントずらした同じ音を重ね、ゆっくりうなる。
   シンセは 7 セント (C4 で約 1 Hz のうなり)、ピアノは 3 セント (調律のわずかにずれたユニゾン弦のように)。

```bash
python3 compose_tablet24.py bank17.json score_synth.json synth && python3 synth.py score_synth.json synth.wav && python3 video.py score_synth.json synth.wav synth.mp4
python3 compose_tablet24.py bank17.json score_piano.json piano && python3 synth.py score_piano.json piano.wav && python3 video.py score_piano.json piano.wav piano.mp4
```

## 🎹✋✋✋✋ Requiem BADA — Tablet Sessions XXV · A quattro mani impossibili (4 手でなければ不可能, ♩=56, 約 6 分 30 秒)

2026-09-23 / 09-24 の 7 本の録音 (主題と和声) をもとに、**2 本の手では物理的に弾けない不協和音と分散和音**でレクイエムとフーガを作り換えた。
音はすべて録音から切り出したピアノの 1 音 (実音、自然に減衰)。

- **不協和音の塊** — 根音の上に短 2 度・増 4 度・短 9 度・長 7 度を積んだ 12 音を 4〜5 オクターヴにわたって同時に打つ。フーガの入りと Dies irae の各小節の頭で。
- **分散和音の波** — 1 拍 6 音の分散和音が A0 付近から C8 付近までの 6 オクターヴを休みなく往復する。和音の構成音に ♭9・長 7・♭13 を足した不協和な分散和音。
  2 本の波が反行 (片方が上り、片方が下り) で同時に走り、その上に 4 声のフーガ、鼓動、保続低音 — 手が 4 本あってはじめて可能。
- **録音の和声** — Introitus / Graduale / Offertorium では 11:23、08:06、08:49 の採譜の和音進行をそのまま使い、波と塊で鳴らす (`rec_harmony`)。

| 区間 | 内容 |
|---|---|
| Introitus | 11:23 の和声を反行する 2 本の波と 2 小節ごとの塊で |
| Kyrie — Fuga I | 08:53 のバッハ風フーガ、ストレッタから下からの波 |
| Graduale | 9/23 08:06 の和声を 2 本の波と塊で |
| Dies irae — Fuga II | 11:23 と 11:18 の二重フーガ、各小節の頭に 12 音の塊、後半は反行する波 |
| Offertorium | 08:49 の和声を上りの波 1 本で |
| Sanctus — Fuga III | 9/23 08:06 と 08:09 の二重フーガ、下りの波の上で |
| Agnus Dei | B-A-D-A の 1 拍遅れのカノン、保続低音、反行する波 |
| Finale | 7 主題のストレッタ、入りごとに塊、反行する波 → 保続低音 |
| In paradisum | ヘ長調の波が 6 オクターヴを上って遅くなり、12 音の長和音にほどける |

ステムを測って、波と塊は抜粋の区間で RMS ≈ 0.06、フーガの下では −4〜−7 dB、鼓動はその −12 dB に (`GW`)。

```bash
python3 compose_tablet25.py bank17.json score_tablet25.json && python3 synth.py score_tablet25.json tablet25.wav && python3 video.py score_tablet25.json tablet25.wav tablet25.mp4
```

## 🎹📜 Requiem BADA — Tablet Sessions XXVI · Contrapunctus (Contrapunctus XIV のように, ニ短調, ♩=56, 約 4 分)

XXV から分散和音の波を消し、バッハ『フーガの技法』の未完の三重フーガ Contrapunctus XIV の形で作り換えたレクイエム。
Contrapunctus XIV の第 2 主題 (駆け足の 8 分音符) は入れず、代わりに 9/23 の主題をゆっくり歌う。音はすべて実録音のピアノ。

| Sectio | 内容 |
|---|---|
| I | 第 1 主題 = 9/24 08:53 の主題: 4 声の提示 → エピソード → 反行形 (S, T) → 低音の拡大形 (2 倍の長さ) |
| II | 第 2 主題 = 9/23 08:06 の主題 (ゆっくり): 4 声の提示 → 第 1 主題と重なる二重フーガ |
| III | 第 3 主題 = B-A-D-A (バッハの B-A-C-H の代わり): 4 声の提示 → 3 つの主題を同時に重ねる三重フーガ (2 回目は第 1 主題を拡大で低音に) → 2 回目の途中、小節の 2 拍目で楽譜が途切れる → 鼓動だけが 8 小節かけて消える |

各 Sectio の頭に XXV の 12 音の塊をひとつ (弔鐘)。主題の入りはすべてオクターヴ (属調の答唱は使わない)。
`post` が途切れる位置 (`CUT`) 以降の音を切り、鼓動の音量を `TAIL` で下げていく。

```bash
python3 compose_tablet26.py bank17.json score_tablet26.json && python3 synth.py score_tablet26.json tablet26.wav && python3 video.py score_tablet26.json tablet26.wav tablet26.mp4
```

## 🎹🌀 Requiem BADA — Tablet Sessions XXVII · Contrapunctus turbato (乱れる三重フーガ + 9/23・9/24 の実音, ♩=56, 約 7 分)

XXVI (Contrapunctus XIV の形) をもとに、フーガの入りを「乱し」、9/23・9/24 の実音の抜粋をミックスした。音はすべて実録音のピアノ。

- **乱れる入り (turbato)** — 主題が小節の頭ではなく拍の途中で、不揃いな間隔 (1.5 小節、3 拍、半小節、1 拍) で崩れ込むように入る。
  原形・反行形・拡大形 (2 倍)・縮小形 (半分) が同じ小節の中で同時に走る。B-A-D-A は 2 拍ごとの密なストレッタ。三重フーガでも 3 つの主題が拍をずらして重なる。
- **実音の抜粋** — 各 Sectio の前に 8 秒のクロスフェードでミックス: Introitus 11:23 → 08:53 (ホ短調)、Interludium I 9/23 08:06 → 9/24 11:18 (変ロ短調)、
  Interludium II 08:49 → 11:21 (ヘ短調)。フーガはその抜粋の調で歌う (`CT.LAYOUT`)。
- 最後は XXVI と同じく、2 度目の三重の重なりの途中、小節の 2 拍目で楽譜が途切れ、鼓動だけが 8 小節かけて消える。

```bash
python3 compose_tablet27.py bank17.json score_tablet27.json && python3 synth.py score_tablet27.json tablet27.wav && python3 video.py score_tablet27.json tablet27.wav tablet27.mp4
```

## 🎹🎛 Requiem BADA — Tablet Sessions XXVIII · Lento ipnotico (2026-09-25 の 3 本, ♩=42, 約 5 分)

2026-09-25 の録音 3 本 — 12:46:43 (ヘ短調、途中にシンセサイザーの実音)、12:50:53 (ロ短調)、13:04:31 (変ホ短調、ゆっくり) — から。
速さは 13:04 に合わせて ♩=42 (Contrapunctus XIV より遅い)。レクイエムとフーガが交互に雰囲気を変える:

- **Requiem** — 実音の抜粋 (録音そのもの) の下で、12:46 の途中から切り出したシンセの持続音 (実音、`build_synthbank.py`、29 音) が
  録音の和音を 1 小節ずつ静かに支える (`PAD`)。鼓動は最後まで止まらない。
- **Fuga** — その録音の主題 (`CT.make_subject`、♩=42 なので 3〜6 音のゆっくりした主題) を、録音から切り出したピアノの 1 音で 4 声のフーガに。
  主題の入りにシンセの実音が 1 オクターヴ上で重なる。

| 区間 | 内容 |
|---|---|
| Requiem I | 13:04 の実音 (変ホ短調) |
| Fuga I | 13:04 の主題の提示 → ストレッタ |
| Requiem II | 12:46 の途中、シンセが鳴っている実音 (ヘ短調) |
| Fuga II | 12:46 と 13:04 の二重フーガ |
| Requiem III | 12:50 の実音 (ロ短調) |
| Fuga III | 12:50 の主題の提示 → 3 つの主題が同時に重なる三重フーガ → ストレッタ |
| Requiem finale | 13:04 の本当の終わり → シンセの和音が残り、鼓動とともに消える |

ステム: 実音 ≈ フーガ ≈ 0.05、シンセの支え −5 dB、鼓動 −13 dB。

```bash
python3 build_sampler.py bank25 20260925_124643.mp3 20260925_125053.mp3 20260925_130431.mp3
python3 build_synthbank.py 20260925_124643.mp3 sybank25 0.4 0.2      # bank26.json = bank25 + sybank25 の samples
python3 compose_tablet28.py bank26.json score_tablet28.json && python3 synth.py score_tablet28.json tablet28.wav && python3 video.py score_tablet28.json tablet28.wav tablet28.mp4
```

## 🎌🕯 Requiem BADA — Tablet Sessions XXIX · Kimigayo (君が代をハ短調で — アステールプラザの国歌斉唱, ♩=48, 約 4 分 30 秒)

2026-09-25 の 3 本の録音をミックスし、日本国歌「君が代」(林廣守の旋律、公有) を B♭ 版の高さ (主音 C) で **ハ短調 (C minor) の上に**置いた。
和声は Cm に **E♭・G♭・B♭ の長三和音** (i・♭III・♭V・♭VII) — 旋律の D・F・G が E♭・G♭ と擦れ、荘厳で洗脳的な響きになる (`harm_flat`)。
情景: 小学校 6 年生の剣道試合、アステールプラザの国歌斉唱。**冷たい外気** = 高い E♭6・G♭5・B♭5 のシンセの実音 (12:46 から切り出した) が細く持続する (`COLD`)。
**子孫とご先祖様への眼差し** = ゆっくり ♩=48、止まらない鼓動、最後は全声部がユニゾンの C に集まる (国歌の終わりと同じ)。

| 区間 | 内容 |
|---|---|
| Introitus | 13:04 の実音を C minor に移調 (`pshift`) → 冷たい外気のシンセ、鼓動 |
| Kimigayo I — 斉唱 | 「君が代は」を 4 声がオクターヴのユニゾンで → 続く 4 句はテノールの定旋律、上に自由声部 |
| Fuga | 第 1 句 D D C D E G E D (→ C C B♭ C D F D C) を主題に、A → S → T → B の提示 → 拍をずらしたストレッタ |
| Interludium | 12:46 のシンセの部分の実音を C minor に |
| Kimigayo II — 荘厳 | 全旋律をソプラノに、拍ごとに打ち直す保続低音の C、シンセの和音 E♭・G♭・B♭ → ユニゾンの C |
| Coda | 13:04 の本当の終わり (C minor に) → ユニゾンの C と冷たいシンセが鼓動とともに消える |

ニ短調の枠で書いて `CT.LAYOUT` で −2 半音 (旋律は主音 D で書き、C になる)。表示の和音名は G♭・A♭ に直す。

```bash
python3 compose_tablet29.py bank26.json score_tablet29.json && python3 synth.py score_tablet29.json tablet29.wav && python3 video.py score_tablet29.json tablet29.wav tablet29.mp4
```

## 🎌🕯 Requiem BADA — Tablet Sessions XXX · Kimigayo patetico (君が代を変ロ短調で、悲愴を帯びた哀しみに, ♩=50, 約 4 分)

XXIX を、2026-09-23 / 09-24 の録音 (7 本 + 11:21 のシンセの実音、`bank17`) で **変ロ短調 (B♭ minor)** に作り換えた。
斉唱のユニゾン (童謡のように聞こえる部分) は省き、旋律はフーガの主題と、哀しみの和声の上の全旋律だけで歌う。

- **哀しみの和声** — i・iv・♭VI・V7・ナポリの ♭II (B♭m・E♭m・G♭・F7・C♭)。句の終わりで伸ばす主音の下を iv や ♭VI へ沈め、属七は小節の後半だけ (`harm_flat`)。
- **Lamento** — 「千代に八千代に」〜「苔のむすまで」をアルトが歌い、バスは半音で下がる嘆きの音型 (B♭ A A♭ G G♭ F)。
- **奇麗な実音** — 9/23 08:06 と 9/24 11:18 (どちらも元から変ロ短調) の抜粋を移調なしで、フーガと全旋律は録音から切り出したピアノの 1 音。
- **ペダルの反響** — S の 1 オクターヴ上と B の 1 オクターヴ下を 11:21 のシンセの実音が 2.2〜2.6 倍の長さで重ね、次の音へ溶け込む (`COLD` → ペダル)。ピアノの減衰も長く (`piano_decay` 2.8)。

| 区間 | 内容 |
|---|---|
| Introitus | 9/23 08:06 の実音 (変ロ短調)、低いシンセの支え、鼓動 |
| Lamento | 嘆きのバスの上の君が代 2〜5 句 (アルト) |
| Fuga | 「君が代は」(B♭ B♭ A♭ B♭ C E♭ C B♭) の提示 → ストレッタ |
| Interludium | 9/24 11:18 の実音 (変ロ短調) |
| Kimigayo | 全旋律をソプラノに、「巌となりて」にナポリの C♭ → ユニゾンの B♭ |
| Coda | 08:06 の本当の終わり → ユニゾンの B♭ と反響が消える |

```bash
python3 compose_tablet30.py bank17.json score_tablet30.json && python3 synth.py score_tablet30.json tablet30.wav && python3 video.py score_tablet30.json tablet30.wav tablet30.mp4
```

## 🎌⚰ Requiem BADA — Tablet Sessions XXXI · Requiem di guerra (戦争の悲哀のレクイエムとフーガ + 君が代, 変ロ短調, ♩=50, 約 5 分 30 秒)

XXX (変ロ短調の君が代、9/23・9/24 の実音、ペダルの反響) に、戦争の悲哀を表すレクイエムとフーガを合わせた。

- **弔鐘** — 低い B♭ (ピアノの実音、`PF` rel 3.5) が小節ごとに鳴り、長く減衰する (`BELL`)
- **葬送の太鼓** — 鼓動を葬送行進の型 (強・中・付点の弱) に (`DRUM` で止める区間 = 黙祷)
- **Dies irae** — グレゴリオ聖歌「怒りの日」の冒頭 (公有) をバスが 2 倍の長さで唱え、その上で「君が代は」の主題が A → S → T と入り、ストレッタで重なる二重フーガ
- **黙祷** — すべてが止まり、弔鐘とシンセの反響だけが残る 2 小節
- **バッハ風フーガ** — 「君が代は」を主題に `compose_tablet11.bach_fugue` (提示 → エピソード → 下属調 → ストレッタ → 打ち直す保続低音)

| 区間 | 内容 |
|---|---|
| Introitus | 9/23 08:06 の実音、弔鐘、葬送の太鼓 |
| Kyrie | 嘆きのバスの上の君が代 2〜5 句 (アルト) |
| Dies irae | 二重フーガ 〈君が代は · 怒りの日〉 |
| 黙祷 | 沈黙 — 弔鐘と反響だけ |
| Lacrimosa | 9/24 11:18 の実音 |
| Fuga | 「君が代は」のバッハ風フーガ (16 小節) |
| Kimigayo | 哀しみの全旋律、ナポリの C♭ → ユニゾンの B♭ |
| Libera me | 08:06 の本当の終わり → 弔鐘と反響が消える |

```bash
python3 compose_tablet31.py bank17.json score_tablet31.json && python3 synth.py score_tablet31.json tablet31.wav && python3 video.py score_tablet31.json tablet31.wav tablet31.mp4
```

## 🎌🔊 Requiem BADA — Tablet Sessions XXXII · Basso profondo (重低音のシンセと実音のピアノで君が代, 変ロ短調, ♩=50, 約 6 分)

全体を**重低音のシンセサイザー**と**実音のピアノ** (9/23・9/24 の録音から切り出した 1 音) だけで。実音の抜粋と 11:21 のシンセは使わない。

- **重低音** — 和声の根音を B♭0・B♭1 あたりの正弦波のサブベース (`synth.py` の `sub_tone`、`SUB`) が半小節ごとに支え、ゆっくり立ち上がりゆっくり消える (`SUBG` で区間ごとの音量)
- **メロディーはフーガに** — 君が代の句を主題にしたフーガが 3 つ: Fuga I 第 1 句のバッハ風 (`bach_fugue`)、Fuga II 第 2 句「千代に八千代に」の提示 → ストレッタ、Fuga III 第 1 句と「怒りの日」の二重フーガ
- **主題はレクイエムに** — 各句を 2 倍の長さのコラール (ソプラノ + 4 声の全音符、`chorale`) として、フーガの間に置く (Requiem I〜III)
- **Finale** — 全旋律をソプラノに、その下で第 1 句が A・T・B にストレッタで重なり、最後は全声部がユニゾンの B♭、サブベースだけが残って消える
- 和声は XXX の哀しみの組に ♭VII (A♭) と ii°7 を足し、弔鐘と葬送の太鼓 (ピアノの低い打鍵) を残す

```bash
python3 compose_tablet32.py bank17.json score_tablet32.json && python3 synth.py score_tablet32.json tablet32.wav && python3 video.py score_tablet32.json tablet32.wav tablet32.mp4
```

## 🎌✨ Requiem BADA — Tablet Sessions XXXIII · Chiyo ni yachiyo ni (「千代に八千代に」の哀しみのレクイエム, 変ロ短調, ♩=50, 約 6 分)

XXXII (重低音のシンセと実音のピアノ) をもとに、**「千代に八千代に」(第 2 句) を中心の旋律**にし、**高音をきれいな響きのシンセでばら撒いた**。

- **千代に八千代に** — コラール (Requiem I)、バッハ風フーガ (Fuga I)、提出された録音 9/23 08:06 (元から変ロ短調) の主題との二重フーガ (Fuga II)、
  「怒りの日」との二重フーガ (Fuga III)、Finale では全旋律の下で A・T・B にストレッタで重なる
- **高音のシンセ** — ガラスのような正弦波 (`synth.py` の `glass_tone`、`GL`) を各小節に 2〜4 粒、和音の構成音を C6〜E7 に散らす (`GLB`)。「千代に八千代に」の旋律には 1 オクターヴ上で寄り添う
- 重低音のサブベース、弔鐘、葬送の太鼓は XXXII のまま

```bash
python3 compose_tablet33.py bank17.json score_tablet33.json && python3 synth.py score_tablet33.json tablet33.wav && python3 video.py score_tablet33.json tablet33.wav tablet33.mp4
```

## 🎌⛪ Requiem BADA — Tablet Sessions XXXIV · Inno (君が代をレクイエムと讃美歌の哀しみのフーガで, 変ロ短調, ♩=50, 約 5 分 40 秒)

XXXIII から高音のシンセを消し、君が代を**讃美歌 (コラール) の哀しみ**と**フーガ**で、提出された録音を使って作り換えた。

- **讃美歌** — 各句を 4 声のコラール (等しい音価) に。掛留 (`compose_tablet24.suspend`) が強拍で擦れて次の拍でほどけ、句の終わりは iv → i のアーメン終止 (`amen`)
- **フーガ** — 第 1 句のバッハ風フーガ (`bach_fugue`)、第 2 句「千代に八千代に」と 9/23 08:06 の主題との二重フーガ
- **提出された録音** — 9/23 08:06 と 9/24 11:18 の実音の抜粋 (元から変ロ短調、移調なし) を Introitus と Interludium に、Coda は 08:06 の本当の終わり
- 音は録音から切り出したピアノの実音、重低音のサブベース (控えめ)、弔鐘。太鼓はやわらかく

| 区間 | 内容 |
|---|---|
| Introitus | 08:06 の実音 |
| Inno I | 讃美歌「君が代は」「千代に八千代に」 |
| Fuga I | 「君が代は」のバッハ風フーガ |
| Interludium | 11:18 の実音 |
| Inno II | 讃美歌「さざれ石の」「巌となりて」(ナポリの C♭)「苔のむすまで」 |
| Fuga II | 二重フーガ 〈千代に八千代に · 08:06 の主題〉 |
| Finale | 全旋律の讃美歌 + 「君が代は」のストレッタ → ユニゾンの B♭、アーメン |
| Coda | 08:06 の本当の終わり |

```bash
python3 compose_tablet34.py bank17.json score_tablet34.json && python3 synth.py score_tablet34.json tablet34.wav && python3 video.py score_tablet34.json tablet34.wav tablet34.mp4
```

## 🎌🎻 Requiem BADA — Tablet Sessions XXXV · Acceptance (BADA 528 Acceptance と君が代のレクイエム・讃美歌・フーガの融合, ♩=54, 約 7 分)

XXXIV に、以前の **BADA 528 — Acceptance** (哀愁の弦楽、コントラバス独奏、タンプーラ、バンスリ、タブレット録音の主題 T) を融合した。

- **Acceptance の楽器** — `synth.py` の弦 (`V1`〜`VC`)・コントラバス (`CB`)・タンプーラ (`TA`)・バンスリ (`BN`) を recsampler でも鳴らせるようにし (`video.py` にも色と名前)、
  厚い弦が 4 声 (ピアノの実音) に重なる (`STR`)、Vn I がソプラノの 1 オクターヴ上 (`VOX1`)、バンスリが「千代に八千代に」に (`BNS`)、タンプーラの B♭–F (`TAN`)
- **Prologo** — コントラバス独奏 (BADA 528 Acceptance と同じ音型を変ロ短調で)
- **Acceptance (ホ短調)** — 9/22 090146 の録音から作った主題 T を厚い弦がオクターヴで歌い、9/22 のピアノの実音が分散和音を降らせ、2 回目はバンスリ →
  録音 090146 の実音 (ホ短調のまま) にコントラバスとタンプーラが寄り添う → 変ロ短調へ戻る
- 讃美歌 (掛留・アーメン終止)、フーガ I (バッハ風)、フーガ II (千代に + 08:06 の主題)、Finale、Coda は XXXIV から
- 提出された録音: 9/22 090146・090933 (`bank35.json` = bank17 + 9/22 の 2 本)、9/23 08:06、9/24 11:18

```bash
python3 build_sampler.py bank22 20260922_090933.mp3 20260922_090146.mp3      # bank35.json = bank17 + bank22
python3 compose_tablet35.py bank35.json score_tablet35.json && python3 synth.py score_tablet35.json tablet35.wav && python3 video.py score_tablet35.json tablet35.wav tablet35.mp4
```

## 🎹📜 Requiem BADA — Tablet Sessions XXXVI · Contrapunctus XIV ramo (9/23 の 2 本から、バッハのレクイエムでありながら Contrapunctus XIV の分派, ♩=56, 約 5 分 50 秒)

2026-09-23 の 2 本の録音 — 08:06 (変ロ短調) と 08:09 (ホ短調) — だけから。それぞれの主題を『フーガの技法』Contrapunctus XIV の形で。

| 区間 | 内容 |
|---|---|
| Introitus | 08:09 の実音 (ホ短調のまま)、弔鐘、鼓動 |
| Sectio I (ホ短調) | 第 1 主題 = 08:09 の主題: 4 声の提示 → 反行形 → 低音の拡大形 |
| Interludium | 08:06 の実音 (変ロ短調のまま) |
| Sectio II (変ロ短調) | 第 2 主題 = 08:06 の主題: 4 声の提示 → 第 1 主題との二重フーガ |
| Sectio III (ニ短調) | B-A-D-A (B-A-C-H の代わり) の提示 → 三重フーガ ×2 → 2 度目の途中で楽譜が途切れる |
| Choral (変ロ短調) | バッハのレクイエム (葬送カンタータ) のように、途切れたあとに 4 声のコラール: 08:06 の主題を 2 倍の長さで、掛留、iv → i のアーメン |
| Coda | 08:06 の本当の終わり (実音) |

音はすべて 2 本の録音から切り出したピアノの 1 音と実音の抜粋、弔鐘 (低い打鍵)、鼓動。掛留は `compose_tablet24.suspend`。

```bash
python3 compose_tablet36.py bank17.json score_tablet36.json && python3 synth.py score_tablet36.json tablet36.wav && python3 video.py score_tablet36.json tablet36.wav tablet36.mp4
```

## 🎹🎛📜 Requiem BADA — Tablet Sessions XXXVII · Wohltemperiert (10 本の録音を平均律のように「前奏曲とフーガ」で、Contrapunctus XIV へ, ♩=60, 約 7 分)

9/23・9/24・9/25 の 10 本の録音 (`bank37.json`) を、平均律クラヴィーア曲集のように調の違う **5 組の前奏曲とフーガ**にし、Contrapunctus XIV の三重フーガで締める。

- **前奏曲** — 録音の実音の抜粋 (元の調のまま) の上で、シンセの実音 (11:21・12:46 の持続音) が **平均律 第 1 巻 ハ長調の前奏曲の型** (低音 → 内声 → 上の 3 音 ×2) の分散和音を録音の和音で刻み続ける (`ARP`、洗脳的)。重低音のサブベース (`SUBG`) と鼓動
- **フーガ** — もう 1 本の録音の主題を同じ調で 4 声 (ピアノの実音) のフーガに: 提示 → ストレッタ、終わりに分散和音が戻る
- 組: ホ短調 (11:23 / 08:53)、変ロ短調 (08:06 / 11:18)、ヘ短調 (12:46 / 08:49)、ロ短調 (12:50:53 / 12:50:36)、ホ短調 (08:09 / 11:21)
- **Contrapunctus XIV (ニ短調)** — 08:53・11:18・08:49 の主題を順に出して同時に重ねる三重フーガ → 楽譜が途切れる → 沈黙 → **Choral** (08:06 の主題、掛留、アーメン) → 08:06 の本当の終わり

```bash
python3 build_sampler.py bank2536 20260925_125036.mp3     # bank37.json = bank17 + bank25 + bank2536 + sybank25
python3 compose_tablet37.py bank37.json score_tablet37.json && python3 synth.py score_tablet37.json tablet37.wav && python3 video.py score_tablet37.json tablet37.wav tablet37.mp4
```

## 🎹🎻🥁 Requiem BADA — Tablet Sessions XXXVIII · Intermezzi (ブラームスの間奏曲 + 坂本龍一の Intermezzo と Sweet Revenge の雰囲気, 約 5 分)

9/24・9/25 の 9 本の録音から。ブラームス (公有) は書法をそのまま借り、坂本龍一の 2 曲は**旋律を引用せず**、響きと編成だけを参照した (Acceptance と同じ方針)。

| 楽章 | 調 / 速さ | 内容 |
|---|---|---|
| I. Intermezzo (Brahms) | 変ホ短調 ♩=60 | 13:04 の実音 → 旋律は内声 (テノール)、両手にまたがる幅の広い分散和音が 8 分音符で 3 つずつ回る (2 拍子の中の 3 のうねり、`ARPB`)。中間部は旋律がソプラノへ、終わりは主題の拡大とリタルダンド |
| II. Intermezzo (坂本の雰囲気) | ヘ短調 ♩=56 | 12:46 の実音 (シンセの部分) → 左手の低いオクターヴ、右手は 5・9・3・9 度の 4 音の繰り返し (add9 の響き)、長いペダル、シンセの実音の薄い持続音 (`SAKA`)。旋律は 2 倍の長さで |
| III. Sweet Revenge (の雰囲気) | ロ短調 ♩=76 | 12:50 の実音 → ボサノヴァ: Cb pizz の根音 - 5 度、ピアノのシンコペーションの和音 (3・7・9 度)、ブラシ (キックとスウィッシュだけ、ハイハットなし)、厚い弦、m7・maj7・7 の和音 (`BOSSA`・`BRUSH`・`STRG`)。旋律は 12:50 の 2 本と 11:18 の主題、2 回目は Vn I が重なる |
| IV. Sintesi | 変ホ短調 ♩=66 | ブラームスの内声の旋律 (08:53) + 坂本の 4 音の繰り返し + ボサノヴァの低音とブラシ + 弦 + 11:21 のシンセの実音 |
| Coda | ♩=50 | 13:04 の本当の終わり → add9 の和音が分散して消える |

`synth.py` / `video.py` にブラシのドラム (`BR`: キック 36 とスウィッシュ 38 だけ) を recsampler で鳴らせるように追加。ステムを測って、旋律 ≈ 実音、伴奏は −3〜−6 dB、低音とブラシはさらに下に。

```bash
python3 compose_tablet38.py bank37.json score_tablet38.json && python3 synth.py score_tablet38.json tablet38.wav && python3 video.py score_tablet38.json tablet38.wav tablet38.mp4
```

## 🎸🌙 Requiem BADA — Tablet Sessions XXXIX · Eden (LUNA SEA の EDEN のような、もの悲しい 90 年代のロック, ♩=76, 約 4 分 50 秒)

9/25 の 3 本の録音 (12:46 ヘ短調、12:50:53 ロ短調、13:04 変ホ短調) から。LUNA SEA の曲は**旋律を引用せず**、音色と編曲だけを参照した。旋律は 3 本の録音の主題 (ピアノの実音)。

- **クリーン・ギター** — `synth.py` の `clean_guitar`: Karplus-Strong の撥弦 (平均化フィルター + 1 次オールパスで端数の遅延を合わせ、音程は数セント以内)、ゆっくり揺れる短い遅延のコーラス。
  8 分の分散和音 (根音・5 度・9 度・3 度、属七では 9 度を避ける) に付点 8 分のディレイを反対側へ (`GTR`)、サビでは 2 本目が高い音域で 16 分ずらして (`GTR2`)
- **歌うベース** — `picked_bass`: ピック弾きの撥弦 + 基音。8 分の根音、オクターヴの跳躍、次の和音へのつなぎ (`BASS`)
- **ドラム** — Verse はハーフタイム (キック 1・2.5 拍、スネア 3 拍)、サビは 8 ビート、スネアとタムのフィル、クラッシュ (`DRUM`・`FILL`・`CRASH`、既存の `rock_drum`)
- **もの悲しい弦**と**リードギター** (`lead_guitar`: 少し歪んだ持続音、遅れてかかるビブラート) — サビで旋律の 1 オクターヴ下、ソロで主題、最後のサビの 2 回目は同じ高さで
- 形式: Intro (12:50 の実音 + ギター) → Verse 1 → Pre-chorus (G△7 - A - Bm - F#7) → Chorus 1 (12:46) → Verse 2 → Pre → Chorus 2 → Interlude (12:46 の実音、ヘ短調) → Guitar solo → Bridge (変ホ短調、ピアノと弦だけ) → Last chorus ×2 (変ホ短調) → Outro (13:04 の本当の終わり)
- 音量: 録音の音の大きさは dyn の 2 乗で効くので、旋律は dyn ×1.55、伴奏はその分を割り戻す (`DYNK`)。ステムを測って、旋律 ≈ 実音、ギター・ベース・ドラムは −3〜−6 dB、弦とリードはその下に

```bash
python3 compose_tablet39.py bank37.json score_tablet39.json && python3 synth.py score_tablet39.json tablet39.wav && python3 video.py score_tablet39.json tablet39.wav tablet39.mp4
```

## 🎹🥁 Requiem BADA — Tablet Sessions XL · Human Nature (SWV「Right Here (Human Nature Remix)」のような 90 年代 R&B のスロー・ジャム, ♩=90, 約 3 分 30 秒)

9/22 の 9 本の録音 (09:09・17:45・17:48 ×2・17:51・17:53・17:54・17:57・17:59、`bank40.json`) から。SWV の曲とその元の Michael Jackson「Human Nature」は
**旋律も印象的なフレーズも引用せず**、音と編曲だけを参照した。旋律は 9 本の録音の主題 (ピアノの実音)。

- **ビート** — 16 分のスウィング (裏の 16 分を 0.07 拍遅らせる、`sw`)、キック (1 拍・2 拍目の裏の 16 分・3 拍目の裏)、スネア 2・4、やわらかいハイハット (`BEAT`)
- **ローズ** — `synth.py` の `rhodes_tone`: 1:1 の FM で柔らかく、2 kHz 以上の金属的な倍音を入れない (以前の FM エレピとは別)。
  コンピング (1 拍目・2 拍目の裏の 16 分・3 拍目の裏、3・7・9・5 度のルートレス・ボイシング、`RHC`) と、夢見るように上がる 16 分の分散和音 (自作の音型、`RHA`)
- **なめらかなベース** (`picked_bass`) と弦、サビで Vn I が旋律に重なる
- **7 と 9 の和音** — 録音の主題の和声を m7・maj7・7 に (`JAZZ`)
- **調** — ニ長調 / ロ短調 (17:45・17:48・17:59) を中心に、ホ短調の 17:57 を ii の間奏に、変ロ短調の 3 本をブリッジに通って、最後のサビは半音上の変ホ長調へ (R&B の転調、ブリッジの終わりの B♭7 が V)
- 形式: Intro (17:48 の実音 + ローズ) → Verse 1 → Pre (G△7 - F#m7 - Em7 - A7) → Chorus 1 → Interlude (17:57) → Verse 2 → Pre → Chorus 2 → Bridge (17:51 の実音 → 17:53・17:54) → Last chorus ×2 (変ホ長調) → Outro (フェード) → E♭maj9

```bash
python3 build_sampler.py bank40 20260922_1745*.mp3 20260922_1748*.mp3 20260922_1751*.mp3 20260922_1753*.mp3 20260922_1754*.mp3 20260922_1757*.mp3 20260922_1759*.mp3   # + 09:09 (bank22)
python3 compose_tablet40.py bank40.json score_tablet40.json && python3 synth.py score_tablet40.json tablet40.wav && python3 video.py score_tablet40.json tablet40.wav tablet40.mp4
```

## 🎸🏺 Requiem BADA — Tablet Sessions XLI · Recall (LUNA SEA の Recall のようなロックに、Anubis の冥界の響きを合わせたレクイエム, ♩=72, 約 4 分 55 秒)

9/22 の 8 本の録音 (09:01・09:09・17:45・17:48・17:51・17:53・17:57・17:59、`bank41.json` = `bank40` + 09:01) から。LUNA SEA の曲は
**旋律を引用せず**、音色と編曲だけを参照した (コーラスのクリーン・ギターの分散和音と付点 8 分のディレイ、歌うベース、ハーフタイムから 8 ビートへ開くドラム、リードギター、弦)。
「Anubis」は死者の魂を冥界へ導くエジプトの神として解釈し、その響きをレクイエムに重ねた。旋律は 8 本の録音の主題 (ピアノの実音)。

- **ヒジャーズの旋法** — レ・ミ♭・ファ#・ソ・ラ・シ♭・ド。冥界 (Duat) の部分では録音の主題をこの旋法に読み替え (`hijaz`)、和声は 2 拍ごとに D / E♭ / Cm / Gm から選ぶ (`harm_hijaz`)
- **新しい音** (`synth.py`) — ウード (`oud_tone`: フレットのない撥弦、胴の中域、高域は削る)、ダラブッカ (`rock_drum` の `dum` / `tek`) と枠太鼓 (`daf`、鈴なしで金属音を出さない)、
  合唱 (`CO`: `choir_tone` の Ah)。タンプーラとネイ (バンスリの音) は既存のもの
- **レクイエムの流れ** — Introitus (冥界の入口: タンプーラ・枠太鼓・ネイ → 09:01 の実音) → Kyrie (Verse) → Pre → Sequentia (サビ, 17:59) → Requiem aeternam (17:57 の実音)
  → Duat (ホのヒジャーズ: ウード・マクスームのダラブッカ・合唱) → ギター・ソロ → Lacrimosa (17:51 の実音 → 17:53 の主題を 2 倍の長さで) → Lux aeterna (最後のサビ ×2) → In paradisum (09:01 の本当の終わり) → ホ長調で消える
- **調** — ロ短調 (17:45・17:48・17:59) を中心に、ホ短調の 09:01・09:09・17:57 を冥界 (ホのヒジャーズ) に、変ロ短調の 17:51・17:53 を Lacrimosa に通り、最後のサビは半音上のロ短調へ戻る

```bash
python3 compose_tablet41.py bank41.json score_tablet41.json && python3 synth.py score_tablet41.json tablet41.wav && python3 video.py score_tablet41.json tablet41.wav tablet41.mp4
```

## 🎸🎻 Requiem BADA — Tablet Sessions XLII · Ray (LUNA SEA の Ray を参考にした、疾走する 90 年代のロック, ♩=148, 約 4 分 40 秒)

9/25 の 4 本の録音 (12:46・12:50:36・12:50:53・13:04、`bank37.json`) から。LUNA SEA の曲は**旋律を引用せず**、音色と編曲だけを参照した。
旋律は 4 本の録音の主題 (ピアノの実音) を 2 倍の長さにして、速いバンドの上で歌が大きく流れるようにした (ソロだけ元の速さ)。

- **駆ける 8 ビート** (キック 1・2 拍目の裏・3・3 拍目の裏、スネア 2・4) と、8 分で走り続けるベース (4 拍目の裏で次の和音へ半音で寄る)
- **2 本のギター** — コーラスのクリーン・ギターの分散和音 (付点 8 分のディレイ) と、新しい歪んだギター (`synth.py` の `drive_guitar`:
  Karplus-Strong の根音・5 度・オクターヴ → 歪み → キャビネットの低域通過。鋸歯波のシンセではないのでゲームのような音にならない)。Verse はブリッジ・ミュートの刻み、サビで開く
- **バイオリンのソロ** (変ホ短調) — 13:04 と 12:46 の主題を元の速さで。最後のサビの 2 回目は 1 オクターヴ上で旋律に重なる
- **調** — ロ短調 (12:50) を中心に、ヘ短調の 12:46 を間奏に、変ホ短調のソロと 13:04 のブレイクを通って、最後のサビは半音上のハ短調へ → 全員の最後の一撃 → 13:04 の本当の終わり
- 形式: Intro (12:50:53 の実音 → バンド) → Verse 1 (12:50:36) → Pre → Chorus 1 (12:46) → Interlude (12:46 の実音) → Verse 2 → Pre → Chorus 2 → Violin solo → Break (13:04) → Last chorus ×2 → 最後の一撃 → Outro

```bash
python3 compose_tablet42.py bank37.json score_tablet42.json && python3 synth.py score_tablet42.json tablet42.wav && python3 video.py score_tablet42.json tablet42.wav tablet42.mp4
```

## 🎸🌆 Requiem BADA — Tablet Sessions XLIII · Recall II (XLI から Anubis の要素を外し、LUNA SEA の Recall だけを参考にしたロック, ♩=72, 約 4 分 40 秒)

XLI · Recall と同じ 9/22 の 8 本の録音 (`bank41.json`) から。ヒジャーズの旋法・ウード・ダラブッカ・タンプーラ・ネイ・合唱をすべて外し、
LUNA SEA の Recall だけを参考にした (**旋律は引用せず**、音色と編曲だけ: コーラスのクリーン・ギターの分散和音と付点 8 分のディレイ、2 本目のギター、
歌うベース、ハーフタイムから 8 ビートへ開くドラム、リードギター、もの悲しい弦)。旋律は 8 本の録音の主題 (ピアノの実音)。

- 冥界 (Duat) だった部分は、ホ短調の Verse 2 (09:09・17:57 の主題) とギター・ソロ (09:01・09:09 の主題) に
- **調** — 09:01 の実音 (ホ短調) で始まり、ロ短調のバンド → ホ短調の間奏・Verse 2・ソロ → 変ロ短調のブリッジ → F#7 で半音上のロ短調の最後のサビへ
- 形式: Intro (09:01 の実音 → バンド) → Verse 1 (17:48・17:45) → Pre → Chorus 1 (17:59) → Interlude (17:57) → Verse 2 → Guitar solo → Bridge (17:51 → 17:53 の主題を 2 倍) → Last chorus ×2 → Outro (09:01 の本当の終わり) → add9

```bash
python3 compose_tablet43.py bank41.json score_tablet43.json && python3 synth.py score_tablet43.json tablet43.wav && python3 video.py score_tablet43.json tablet43.wav tablet43.mp4
```

## 🎤 Tablet Sessions XL〜XLIII · 歌入り (シンセサイザーの歌声で歌詞をうたう)

XL · Human Nature、XLI · Recall、XLII · Ray、XLIII · Recall II の旋律に、シンセサイザーの歌声で日本語の歌詞をのせた版。
歌詞はすべてこの 4 曲のために書いたオリジナル (`lyrics_tablet.py`、参考にした曲の歌詞は使っていない)。

- **歌声** (`sing.py`) — 倍音の加算合成。声帯の音 (倍音列) を日本語の母音 (あ・い・う・え・お・ん) のフォルマントで整形し、
  5 ms ごとに母音から母音へなめらかに動かす。音高はポルタメントでつなぎ、長い音には 0.3 秒遅れてビブラート。
  子音はノイズ (s・sh・h・f と、k・t・p の破裂) と有声のつなぎ (n・m・r・y・w・g・d・b・z・j)、拗音 (きゃ・しゅ…) も。
  少し揺らした 2 本目の声を重ねてシンセサイザーらしく、7 kHz より上の倍音は切って耳に刺さらないようにした
- **洗脳のシンセサイザーの声** (`timbre='hypno'`、既定) — デチューンした鋸歯波 3 本 + 1 オクターヴ下の矩形波のサブを、母音のフォルマントで整形する
  (ボコーダーのような声)。ビブラートなしのまっすぐな音高、共鳴の山が 8 秒周期でゆっくり往復して倍音がうねる (曲の時刻に同期)。5.5 kHz より上は切る。
  `lyrics_tablet.py` で `'timbre': 'voice'` にすると、なめらかな歌声の版になる
- **歌詞ののせ方** (`add_vocals.py`) — 区間ごとに主題 1 つ分 (XLII は 2 倍の長さの 4 小節) を 1 フレーズとして 1 行を割り当てる。
  1 音に 1 モーラ、モーラが多ければ長い音を半分に割り、少なければ母音をのばす (メリスマ)。フレーズごとに声域に収まるオクターヴを選ぶ。
  録音の実音の区間とギター / バイオリンのソロではうたわない。ピアノの旋律は歌の下で控えめに、サビでは歌を少し前に
- **動画** — 画面の下に歌詞を出し、うたい終えたモーラから金色に変わる (カラオケのように)
- `synth.py` は extras の `VO` をフレーズごとに `sing.render_phrase` で合成し、乾いた音 + 響き + 付点 8 分のディレイで混ぜる

```bash
python3 add_vocals.py tablet40 score_tablet40.json score_tablet40v.json   # 41・42・43 も同じ
python3 synth.py score_tablet40v.json tablet40v.wav && python3 video.py score_tablet40v.json tablet40v.wav tablet40v.mp4
```

## 🎸🎤 Requiem BADA — Tablet Sessions XLIV · Anubis (LUNA SEA の Anubis を参考にした、暗く重いレクイエム — 9/28 のわたしの声で歌う, ♩=84, 約 4 分 25 秒)

9/22 の 8 本の録音 (`bank41.json`) と、**2026/9/28 06:42 のわたしの声** (話し声の録音) から。LUNA SEA の曲は**旋律も歌詞も引用せず**、
雰囲気と編曲だけを参照した (暗く重い歪んだギターのリフ、儀式のようなタムの連打、コーラスのクリーン・ギターの分散和音、うねるベース、弦)。
歌詞はこの曲のために書いたオリジナル (`lyrics_tablet.py` の `tablet44`)。

- **わたしの声を取り出す** (`voice_templates.py`) — WORLD (pyworld) で 5 ms ごとに分析し、有声のフレームの F1・F2 を LPC で測って、
  話者ごとに正規化して日本語の母音 (あ・い・う・え・お) に分け、はっきり分かれて安定したフレームだけで母音ごとのスペクトル包絡 (その人の声の響き) を作る。
  無声の s も同じように。出力の npz は録音から作ったデータなのでリポジトリには入れない
- **わたしの声で歌う** (`sing_user.py`) — 歌詞の母音の順に響きをつなぎ、旋律の音高 (ポルタメント、遅れて入るビブラート) で WORLD に鳴らす。
  響きはそのまま、音高だけが歌になる。録音はこもっていた (500 Hz より上が急に落ちる) ので、5 つの母音の平均をふつうの声の平均に合わせる補正と、
  母音の違いを少しはっきりさせる補正をかけた。声域はバリトン (フレーズの平均がシ2〜ド4)
- `add_vocals.py tablet44 score_tablet44.json score_tablet44v.json voice0928_tmpl.npz` で歌を入れ、`synth.py` は `VO` の `tim='user'` を `sing_user` で合成する
- 形式: Introitus (17:57 の実音 → 重いリフ) → Verse 1 (ホ短調、09:09・09:01) → Pre (刻みとタム) → Chorus 1 (ロ短調、17:59) → Interlude (17:48)
  → Verse 2 → Pre → Chorus 2 → Lacrimosa (17:51 → 17:53 の主題を 2 倍) → Solo (リードギター) → Last chorus ×2 → In paradisum (09:01 の本当の終わり)

```bash
python3 voice_templates.py voice0928.wav voice0928_tmpl.npz
python3 compose_tablet44.py bank41.json score_tablet44.json && python3 add_vocals.py tablet44 score_tablet44.json score_tablet44v.json voice0928_tmpl.npz
python3 synth.py score_tablet44v.json tablet44v.wav && python3 video.py score_tablet44v.json tablet44v.wav tablet44v.mp4
```

## 🎹🎤 Requiem BADA — Tablet Sessions XLV · Goccia di colore (バッハのレクイエムとフーガに HYDE のバラードの歌い方を — 9/28 のわたしの声で, ♩=66, 約 5 分 15 秒)

9/24 の 5 本の録音 (08:49・08:53・11:18・11:21・11:23、`bank37.json`) と、**2026/9/28 17:46 のわたしの声** (話し声、06:42 よりこもりが少なくはっきりした録音) から。
HYDE の曲は**旋律も歌詞も引用せず**、バラードの形と歌い方 (静かな A メロ → 高く伸びるサビ、ピアノの分散和音と弦) だけを参照した。
旋律は 9/24 の主題 (ピアノの実音)、歌詞はこの曲のために書いたオリジナル (`lyrics_tablet.py` の `tablet45`)。

- **父が嫌いでない、あたたかく穏やかな声** — `sing_user.render_phrase` に声の調子の設定を足した (`voice_opts`):
  浅く遅いビブラート (0.2 半音・5 Hz)、やわらかい立ち上がり、s・sh を控えめに (×0.55)、2.4 kHz あたりを少しだけ明るく (+2.5 dB、声が伴奏から抜ける)。
  声域は低めのバリトン (フレーズの平均がシ♭2〜ラ3)。耳に刺さる高い音は出さない
- **バッハのレクイエムとフーガ** — コラール (Requiem aeternam・Lux aeterna): 主題を 2 倍の長さでわたしの声が歌い、ピアノの実音の 4 声と弦が支える
  (和声は半小節ごとに旋律の音を最も含む和音)。フーガ: 11:21 の主題のバッハ風フーガ 16 小節 (`compose_tablet11.bach_fugue`)。
  置いた主題と拍の頭で半音ぶつかる自動の声部の音は、近くの協和音へ動かす
- **アリア (バラード)** — ピアノの実音の分散和音、弦、チェロとコントラバス、サビでやわらかいドラム
- 形式: Introitus (08:49 の実音) → Requiem aeternam (ホ短調) → Aria I (A メロ → サビ) → Fuga (ヘ短調) → Lacrimosa (11:18 の実音)
  → Aria II → Last chorus ×2 (半音上のヘ短調) → Lux aeterna (ヘ長調で終わる) → 08:49 の本当の終わり

```bash
python3 voice_templates.py voice0928b.wav voice0928b_tmpl.npz
python3 compose_tablet45.py bank37.json score_tablet45.json && python3 add_vocals.py tablet45 score_tablet45.json score_tablet45v.json voice0928b_tmpl.npz
python3 synth.py score_tablet45v.json tablet45v.wav && python3 video.py score_tablet45v.json tablet45v.wav tablet45v.mp4
```

## 🎹👩‍🎤 Requiem BADA — Tablet Sessions XLVI · Requiem in fuga (歌の旋律がフーガのレクイエム — 20 代の女性のきれいな声で, ♩=60, 約 4 分 10 秒)

XLV と同じ 9/24 の 5 本の録音 (`bank37.json`) から。歌は 9/28 17:46 のわたしの声の響き (`voice0928b_tmpl.npz`) を、**若い女性のきれいな声に書き換えて**歌う。
歌の旋律はフーガの主題そのもので、**主題が入るたびに、その声部を女声が同じ祈りの言葉で歌う** (モーツァルトのレクイエムの Kyrie のフーガと同じ作り方)。

- **女性の声への書き換え** (`sing_user.render_phrase` の `formant`・`breath`) — 響き (スペクトル包絡) を周波数の方向に 1.18 倍にのばし (声道を短く)、
  声域はソプラノとアルト。2.5 kHz より上に軽い息を足して透きとおった声に。
  ご要望で「もう少し高い声、ビブラートを多く」に直した: 声域を約 3 半音上げ (ソプラノのフレーズの平均がファ#4〜ミ5、いちばん高い音はラ5 まで)、
  響きを 1.21 倍に、ビブラートを深く (0.5 半音・5.8 Hz) して、音の始まりから 0.18 秒で入るように (`vib_delay`)
- **歌うフーガ** (`add_vocals.py` の `entries` モード) — 楽譜の `entries` (主題の入り) ごとに、その声部の 2 小節を 1 フレーズとして歌う。
  ソプラノ・アルトの入りはそのまま、テノール・バスの入りは女声の声域へオクターヴを上げて歌う (女声合唱のフーガ)。声部ごとに左右に置く。
  主題と重なる自動の声部の音が拍の頭で半音ぶつかるときは、近くの協和音へ動かす (ソプラノの自動の音も)
- 歌詞はレクイエムの祈りの言葉 (Requiem aeternam・Kyrie・Lux aeterna・In paradisum) をもとに書いたオリジナルの日本語 (`lyrics_tablet.py` の `tablet46`)
- 形式: Introitus (08:49 の実音) → Requiem aeternam — Fuga I (ホ短調、08:53 の主題) → Kyrie — コラール → Lacrimosa (11:18 の実音)
  → Lux aeterna — Fuga II (ヘ短調、11:21 の主題、ストレッタ) → In paradisum — コラール (ヘ長調で終わる) → 08:49 の本当の終わり

- **英語版** (`tablet46en`、20 代前半の淑女の歌声) — 同じフーガを英語で歌う。歌詞はレクイエムの祈りの言葉をもとに書いたオリジナルの英語
  (Grant them rest forevermore / Let the endless light shine on them / Light eternal, shine upon them …)。
  `sing.en_line` が表示の行と発音の簡単な表記 (例 'lait ii txr nxl') から音節 (頭子音・母音・末尾子音) を作り、
  `sing_user.render_phrase_en` が歌う: 英語の母音 (ɪ・æ・ɑ・ʊ・あいまい母音) は日本語の 5 母音の響きを対数スペクトルで混ぜて作り、
  二重母音 (ai・ei・au・ou・oi) は音節の終わり 35% で次の母音へわたり、子音の連なり (gr・st・nt…) と末尾子音 (-t・-n・-lz…) も鳴らす。
  声は響き 1.22 倍、息は少なめ (0.12) で澄んだ声に、ビブラート 0.45 半音・5.7 Hz、英語の s がはっきり聞こえるよう少し明るく

```bash
python3 compose_tablet46.py bank37.json score_tablet46.json && python3 add_vocals.py tablet46 score_tablet46.json score_tablet46v.json voice0928b_tmpl.npz
python3 add_vocals.py tablet46en score_tablet46.json score_tablet46en.json voice0928b_tmpl.npz   # 英語版
python3 add_vocals.py tablet46en18 score_tablet46.json score_tablet46en18.json voice0928b_tmpl.npz   # 十八歳の淑女の英語の歌声 (響き 1.25 倍・息 0.18・声域を 1 半音上)
# 歌詞無しの版: score_tablet46.json をそのまま (歌を入れずに) synth.py → video.py (題名と副題だけ「Instrumental」に)
python3 synth.py score_tablet46v.json tablet46v.wav && python3 video.py score_tablet46v.json tablet46v.wav tablet46v.mp4
```

## ⛪🎤 Requiem BADA — Tablet Sessions XLVII · Aria di cattedrale (XLVI を大聖堂の賛美歌のアリアに — 19 歳の淑女の英語の歌声, ♩=56, 約 3 分 10 秒)

XLVI と同じ 9/24 の 5 本の録音と、9/28 17:46 のわたしの声の響き (`voice0928b_tmpl.npz`) から。キリスト教の大聖堂で歌われる賛美歌のアリアに書き換えた。

- **大聖堂** — 4 声はパイプオルガン (`choir: 'organ'`、8' プリンシパル + 4' + 2⅔' + 2'、低音は 16')、響きは長く深く (`reverb`: 7 秒・減衰 2.4 秒・wet 0.5)、
  歌声も響きへ多く送る (`vo_send` 0.5)。オルガンの大きさは `organ_gain` で歌の下に
- **賛美歌のアリア** — オルガンがまず賛美歌の旋律を弾き (前奏)、ソプラノの独唱が 3 つの節を歌う。旋律は 9/24 の主題を 2 倍の長さに、和声は半小節ごとに旋律の音を最も含む和音。
  節の間にオルガンのフーガの提示 (11:21 の主題)、最後の節は半音上 (ヘ短調)、そして「Amen」(変格終止 iv → I、ヘ長調の和音)
- **19 歳の淑女の声** — 響き 1.24 倍・息 0.16・ビブラート 0.42 半音 (5.8 Hz)。歌詞はこの曲のために書いたオリジナルの英語の賛美歌
  (Holy light upon the waters / Gently guide us through the night / All the bells of heaven ringing … / Amen)
- オルガンは音が伸び続けて連続 8 度・5 度が目立つので、自動の声部の音をそのとき鳴っている和音の別の音へ動かして避ける (拍の頭の半音のぶつかりも)

```bash
python3 compose_tablet47.py bank37.json score_tablet47.json && python3 add_vocals.py tablet47 score_tablet47.json score_tablet47v.json voice0928b_tmpl.npz
python3 synth.py score_tablet47v.json tablet47v.wav && python3 video.py score_tablet47v.json tablet47v.wav tablet47v.mp4
```

## ⛪🎼 Requiem BADA — Tablet Sessions XLVIII · Klang und Fuge (5 人の歌い手とビオラ — 共鳴する不協和音のレクイエムとドイツ語のフーガ, ♩=56, 約 3 分 40 秒)

XLVII の大聖堂 (パイプオルガン、長い響き) に、**5 人の歌い手とビオラ**を加え、共鳴する不協和音のレクイエムとドイツ語のフーガに書き換えた。曲だけの演奏の版もある。

- **5 人の歌い手** — すべて 9/28 17:46 のわたしの声の響きから、響きの長さ (`formant`) と声域・息・ビブラートを変えて作る (`lyrics_tablet.py` の `_SINGERS`):
  ソプラノの淑女 (1.24 倍)・アルトの淑女 (1.15 倍)・高音の紳士 = テノール (1.04 倍)・バリトンの紳士 (1.0 倍)・重低音の紳士 = バッソ・プロフォンド (0.9 倍、声域はド 2〜ド 3)。
  `add_vocals.py` は歌い手ごとに声の設定・声域・左右の位置・大きさを変え (`vopts`・`ranges`・`pans`・`gains`)、`extra` で同じ旋律をもう 1 人に重ねる
  (フーガではバリトンがテノールの 1 オクターヴ下、コラールではバスの 1 オクターヴ上)。block のモードでも複数の声部が同じ行を同時に歌える (和声で歌う)
- **ビオラ** — フーガではアルトの声部を、コラール・Klang・Amen では内声 (テノール) を弾く (`VIOLA`)
- **共鳴する不協和音 (Klang)** — 4 声が置いた和音を全員で長く響かせてから解決する: Klang I 「Ruhe」 は D・G・C#・E (9 度・4 度・導音) → D 長三和音、
  Klang II 「Tränen」 は D・E・A・B♭ (短 2 度のぶつかり) → D 短三和音 (ホ短調・ヘ短調に移調)。自動の声部の修正はこの置いた不協和音には触れない
- **ドイツ語のフーガ** — 主題が入るたびに、その声部の歌い手が同じ祈りを歌う。歌詞はレクイエムの典礼文のドイツ語
  (Herr, gib ihnen ewige Ruhe / und das ewige Licht leuchte ihnen / Herr, erbarme dich / Christus, erbarme dich / Ewiges Licht, leuchte ihnen / Herr, mit deinen Heiligen / Amen)
- 形式: Introitus (08:49 の実音) → Klang I → Fuga I (ホ短調、08:53 の主題) → Kyrie (5 人のコラール) → Klang II → Fuga II (ヘ短調、11:21 の主題) → Amen (ヘ長調)

```bash
python3 compose_tablet48.py bank37.json score_tablet48.json && python3 add_vocals.py tablet48 score_tablet48.json score_tablet48v.json voice0928b_tmpl.npz
python3 synth.py score_tablet48v.json tablet48v.wav && python3 video.py score_tablet48v.json tablet48v.wav tablet48v.mp4   # 歌入り
python3 synth.py score_tablet48.json tablet48.wav && python3 video.py score_tablet48.json tablet48.wav tablet48.mp4       # 曲だけの演奏
```

## ⛪🔊 Requiem BADA — Tablet Sessions XLIX · Klang und Fuge .exe (XLVIII に FrostBorne「stargod.exe」を参考にしたビートを, ♩=56, 約 3 分 45 秒)

楽譜 (5 人の歌い手・ビオラ・パイプオルガン・Klang・ドイツ語のフーガ) は XLVIII とまったく同じで、その上にビートを重ねた (`compose_tablet49.py` は
`compose_tablet48` の `build`・`post`・`fix_voices` をそのまま使う)。参考にした曲の音やリズムは写さず、「.exe」系の暗いトラップ (フォンク寄り) の特徴だけを取り入れた。

- **808** (`synth.py` の `bass808`、extras の `E8`) — 正弦波の重低音 (入りに一瞬高い音から落ちる)、長い減衰、倍音を足す軽い歪み。
  半小節ごとに和音の根音 (ミ 1〜レ# 2) をなぞり、次の根音が違えば終わりの 0.14 秒ですべる (グライド)
- **キック・手拍子・暗いハイハット** — 手拍子 (`clap`: 10 ms ずつずれた 3 回の破裂、1〜3 kHz) は ♩=56 の 2・4 拍目 (倍の速さで数えるハーフタイム)。
  ハイハット (`hatd`) は 3.5〜7 kHz に丸めた暗い音 (8 kHz より上は従来のハイハットの 68% に対して 27%) で細かく刻み、2 小節ごとの最後の拍は 3 連符で転がる。
  明るいカウベルや金属的な高音は使わない
- **ビートの入り方** — Introitus なし → Klang I は 808 の一撃 → Fuga I は 3 小節目から (前半は疎ら、後半は細かく転がる) → Kyrie は疎ら
  → Klang II でいったん引く → Fuga II は細かく転がり、最後の 2 小節はキックが倍に → Amen で止まり、長調の和音で 808 の長い一撃。ビートは歌の約 3 dB 下

```bash
python3 compose_tablet49.py bank37.json score_tablet49.json && python3 add_vocals.py tablet48 score_tablet49.json score_tablet49v.json voice0928b_tmpl.npz
python3 synth.py score_tablet49v.json tablet49v.wav && python3 video.py score_tablet49v.json tablet49v.wav tablet49v.mp4
# 曲だけの演奏: score_tablet49.json (歌なし) の organ_gain を 0.9 に上げ、題名・副題・区間の説明から歌い手を外して synth.py → video.py
```

## 💓🥁 Requiem BADA — Tablet Sessions L · Herzschlag & Jungle (曲だけの演奏: 鼓動の不整脈ときれいなジャングルのビート, ♩=56 / 168, 約 3 分 45 秒)

XLVIII の楽譜 (パイプオルガンの 4 声・ビオラ・弦・Klang・フーガ) をそのまま、歌は入れずに (曲だけの演奏)、心臓の鼓動とジャングルのビートを重ねた (`compose_tablet50.py`)。

- **鼓動 (ドックン)** — 心音 (`heart_tone`: lub =「ドッ」、0.3 秒後に dub =「クン」) が ♩=56 (安静時の心拍) で打つ。音高は和音の根音と 5 度。
  2 小節ごとに型を変えて不整脈を入れる (`RHYTHM`): 早く来る脈 (期外収縮: 拍の途中で小さな「ドックン」→ 次の拍が抜けて、その次が強い代償の脈) と、抜ける脈。
  動画には心電図と心拍の数字が出る
- **ジャングル** — ♩=168 (♩=56 のちょうど 3 倍 = オルガンの 1 小節にジャングルの 3 小節) のブレイクビート。キック・スネア・小さなゴースト・スネア・暗いハイハットの 16 分で、
  2 種類の型を交互に (`PAT`・`SNR`)、区間の終わりはスネアの 16 分の連打。特定の曲のブレイク (録音) は使わず自作のドラムの音で組む。重低音は和音の根音を長く
- **入り方** — Introitus の終わりから鼓動 → Klang I (鼓動が強く) → Fuga I は 5 小節目からジャングル → Kyrie は鼓動だけ → Klang II (不整脈) → Fuga II はジャングル → Amen で鼓動が消える

```bash
python3 compose_tablet50.py bank37.json score_tablet50.json && python3 synth.py score_tablet50.json tablet50.wav && python3 video.py score_tablet50.json tablet50.wav tablet50.mp4
```

## 🎹💓 Requiem BADA — Tablet Sessions LI · Herzschlag & Jungle (Klavier) (L を実音のピアノだけに、ピアノのように弾くきれいなシンセを加えて, 約 3 分 45 秒)

楽譜・鼓動の不整脈・ジャングルのビートは L とまったく同じで、楽器だけを変えた (`compose_tablet51.py` は `compose_tablet50` の `build`・`post` を使う)。

- **実音のピアノだけ** — 4 声はパイプオルガンをやめ、録音から切り出したピアノの実音で弾く (`choir` を外す、響きは 4.8 秒に)。ピアノの 4 声は 1.25 倍 (dyn) で前に
- **冒頭で膨らむシンセの音を消す** — 08:49 の録音に 8.6 秒・12.9 秒から重なってゆっくり膨らんでいた (音が上がって聞こえた) シンセの弦を含め、
  シンセの弦・ビオラ・チェロ・コントラバスをすべて外した (XLVIII の `post` を鳴らさない)
- **ピアノのように弾くきれいなシンセ** (`synth.py` の `synth_piano`、extras の `SY`) — わずかにずらした鋸歯波 2 本を倍音の加算で (4 kHz まで)。
  打鍵で明るく、明るさが 0.8 秒ほどでピアノのように暗くなり、高い音ほど早く減衰する。金属的な高音は出さない。
  Klang と Amen は下から上へ分散して弾く和音、Fuga I は主題の入りを 1 オクターヴ上で重ね、Kyrie と Fuga II の後半は 8 分の分散和音 (ピアノの左手のように)
- ピアノが主役になるよう、ジャングルと重低音は 0.85 倍、鼓動は少し小さく

```bash
python3 compose_tablet51.py bank37.json score_tablet51.json && python3 synth.py score_tablet51.json tablet51.wav && python3 video.py score_tablet51.json tablet51.wav tablet51.mp4
```

## 🎹 Requiem BADA — Tablet Sessions LII · Klang und Fuge (Klavier) (LI から始めのシンセ・ビート・鼓動を消し、中から上がるシンセだけを, 約 3 分 45 秒)

楽譜は XLVIII〜LI とまったく同じで、4 声は録音から切り出したピアノの実音 (LI と同じ)。`compose_tablet52.py` は LI のシンセの弾き方 (`post`) を使い、ビートと鼓動 (L の `build`) は使わない。

- **消したもの** — 始めのシンセ (Klang I の下から上へ分散する和音、Fuga I の主題の重ね)、ジャングルのビートと重低音、心臓の鼓動
- **残したもの** — 曲の中ほど (Kyrie) から弾くピアノのようなシンセ (`synth_piano`): Kyrie の 8 分の分散和音、Klang II の下から上へ分散する和音、
  Fuga II 後半の分散和音、Amen の分散する和音。前半はピアノの実音だけ

```bash
python3 compose_tablet52.py bank37.json score_tablet52.json && python3 synth.py score_tablet52.json tablet52.wav && python3 video.py score_tablet52.json tablet52.wav tablet52.mp4
```

## 🎹🥁 Requiem BADA — Tablet Sessions LIII · Klavier & Trommeln (LII に、太鼓の鳴り方をまねたドラムの重低音のジャングル「っど・っど・っど・どどど」, 約 3 分 45 秒)

楽譜・実音のピアノの 4 声・中から入るピアノのようなシンセは LII とまったく同じで、ドラムの重低音のジャングルを重ねた (`compose_tablet53.py`)。

- **シンセ特有の音をやめ、実際の太鼓の鳴り方に** (`synth.py` の `acoustic_drum`、extras の `AD`) — 張った円い膜の固有振動 (ベッセル関数の零点の比) の和 (モード合成) で、
  打った瞬間に膜が張って少し高く鳴るところ、フェルトのビーター・スティックの当たり、スネアの響き線 (1 ms 遅れのざらつき) もまねる。
  24 インチのバスドラム (52 Hz) とフロアタム (82 Hz) の胴鳴りが重低音 (ドラムのエネルギーの 83% が 120 Hz 以下)、ハイハットは小さく暗く。808 やシンセのドラムは使わない。
  ドラムの録音そのものではない (手元にドラムの録音がないため) — 録音をもらえればその音で鳴らせる
- **リズム** — ジャングル (♩=168 = ♩=56 の 3 倍) の 1 小節が「っど・っど・っど・どどど」: 1〜3 拍目の裏にバスドラム、4 拍目は 16 分 3 つ (バスドラム・フロアタム・フロアタム)。
  その上にスネアの 2・4 拍と小さなゴースト・スネア、8 分の小さなハイハット。区間の終わりはタム → フロアタム → バスドラムと下りる連打
- ドラムが入るのは Fuga I の 5 小節目からと Fuga II の 2 小節目から (Klang・Kyrie・Amen はピアノとシンセだけ)

```bash
python3 compose_tablet53.py bank37.json score_tablet53.json && python3 synth.py score_tablet53.json tablet53.wav && python3 video.py score_tablet53.json tablet53.wav tablet53.mp4
```

## 🎹🥁 Requiem BADA — Tablet Sessions LIV · Klavier & Trommeln (LIII からシンセの演奏を消し、実音のピアノとドラムだけに, 約 3 分 45 秒)

楽譜・実音のピアノの 4 声・太鼓の鳴り方をまねたドラムの重低音のジャングル「っど・っど・っど・どどど」は LIII とまったく同じで、
ピアノのようなシンセの演奏 (Kyrie・Fuga II 後半の分散和音、Klang II・Amen の分散する和音) をすべて消した (`compose_tablet54.py`)。

```bash
python3 compose_tablet54.py bank37.json score_tablet54.json && python3 synth.py score_tablet54.json tablet54.wav && python3 video.py score_tablet54.json tablet54.wav tablet54.mp4
```

## 🎹🥁 Requiem BADA — Tablet Sessions LV · Klavier & Taiko (実音のピアノ主体に、和太鼓に近い重低音のゆっくりした太鼓, ♩=56, 約 3 分 45 秒)

楽譜と実音のピアノの 4 声は LIV までとまったく同じ。キック・スネア・ハイハット (ジャングル) とシンセの音をやめ、和太鼓をまねた太鼓にした (`compose_tablet55.py`)。

- **和太鼓** (`acoustic_drum` の `odaiko`・`nagado`) — 張った膜の固有振動の和に、太い木の撥 (ばち) の柔らかい当たりと胴 (樽) の響き。
  大太鼓 (46 Hz) は 1.3 秒響く深い「ドン」(キックの約 3 倍長く、エネルギーの 99% が 120 Hz 以下)、長胴太鼓 (72 Hz) は連打に
- **ゆっくりした型** (♩=56 の拍、3 小節 = 12 拍で一回り) — 「っど・っど・っど・っど」(拍の裏に大太鼓) →「どどど」(長胴太鼓の 8 分 3 つ)
  →「っど・っど・っど・っど」→「どどどど」(長胴太鼓の 8 分 4 つ)
- 太鼓が入るのは Fuga I の 5 小節目からと Fuga II の 2 小節目から。Klang I・Klang II の頭と Amen の長調の和音で大太鼓の大きな一打。ピアノ主体になるよう太鼓はピアノの約 3 dB 下

```bash
python3 compose_tablet55.py bank37.json score_tablet55.json && python3 synth.py score_tablet55.json tablet55.wav && python3 video.py score_tablet55.json tablet55.wav tablet55.mp4
```

## 🎹🥁 Requiem BADA — Tablet Sessions LVI · Klavier & Taiko II (太鼓を「っどー・っどー・っどー・っど・っど・っど・どど・っどー・っどー」に, ♩=56, 約 3 分 45 秒)

LV と同じ楽譜・実音のピアノの 4 声・和太鼓をまねた太鼓で、型だけを変えた (`compose_tablet56.py`)。♩=56 の拍の 3 小節 (12 拍) で一回り:
「っどー・っどー・っどー」(0.5・2・3.5 拍目、大太鼓を長く響かせる) →「っど・っど・っど」(5・6・7 拍目、長胴太鼓) →「どど」(7.5・8 拍目、長胴太鼓)
→「っどー・っどー」(9・10.5 拍目、大太鼓を長く)。「ど」を短くするため、長胴太鼓は手で押さえて響きを止める (`AD` の `damp`: 0.35 秒 / 0.25 秒のあと 40 ms で消える)。

```bash
python3 compose_tablet56.py bank37.json score_tablet56.json && python3 synth.py score_tablet56.json tablet56.wav && python3 video.py score_tablet56.json tablet56.wav tablet56.mp4
```

## 🎹🥁 Requiem BADA — Tablet Sessions LVII · Klavier & Taiko III (太鼓が実音のピアノの旋律に合わせて打つ, ♩=56, 約 3 分 45 秒)

楽譜と実音のピアノの 4 声は LV・LVI と同じ。シンセの音はなし。太鼓を決まった型ではなく、**ピアノの旋律に合わせて**打つようにした (`compose_tablet57.py`)。

- **旋律の音の頭で打つ** — フーガは今いちばん新しい主題の入りの声部 (楽譜の `P.entries` から、次の入りまで・長くても 2 小節)、Klang・Kyrie・Amen はソプラノ。
  太鼓の 117 打すべてがピアノの音の頭と同じ時刻
- **長さで打ち分け** — 1 拍以上の長い音は大太鼓を長く響かせ (「どー」)、短い音は長胴太鼓を手で押さえて短く (「ど」、`damp`)。主題の頭の音は少し強く
- **音高を和音の根音に張る** — `acoustic_drum` に `f0` (extras の `tuned`) を足し、ティンパニのように太鼓の音高を和音の根音に合わせてピアノと濁らないように
  (大太鼓はレ#1〜レ 2、長胴太鼓はド 2〜シ 2)。太鼓はピアノの 3〜5 dB 下

```bash
python3 compose_tablet57.py bank37.json score_tablet57.json && python3 synth.py score_tablet57.json tablet57.wav && python3 video.py score_tablet57.json tablet57.wav tablet57.mp4
```

## 🎹🥁 Requiem BADA — Tablet Sessions LVIII · Klavier & Rock-Drums (実音のピアノ主体に、ドラマーが叩くロックの 8 ビート — 重低音は大太鼓, ♩=56 / 112, 約 3 分 45 秒)

楽譜と実音のピアノの 4 声は LV〜LVII と同じ。シンセ (ピアノに似たシンセも) なし。旋律に合わせて打っていた太鼓 (っど) をやめ、ドラマーがふつうに叩くロックの 8 ビートにした (`compose_tablet58.py`)。

- **ロックの 8 ビート** — ♩=56 の倍 (♩=112) で数えて、バスドラムの役は大太鼓が 1・3 拍 (2 小節に 1 回は 3 拍目の裏の押し)、スネアが 2・4 拍、ハイハットは 8 分で小さく暗く。
  ジャングルのような軽いビートではない。Kyrie はハーフタイム (スネアは 3 拍目だけ)
- **重低音は大太鼓** — 蹴るようなキックではなく、大太鼓 (46 Hz) の深い「ドン」を、ロックらしく 0.45 秒で響きを止めて (`damp`)
- **ドラマーのフィル** — 4 小節ごとに最後の 2 拍をタム → フロアタムの 16 分、区間の終わりは 1 小節まるごと (スネア → タム → フロアタム)。
  金属的なクラッシュは使わず、Klang・Amen は大太鼓とフロアタムの一打。ドラムはピアノの下 (ピアノ主体)

```bash
python3 compose_tablet58.py bank37.json score_tablet58.json && python3 synth.py score_tablet58.json tablet58.wav && python3 video.py score_tablet58.json tablet58.wav tablet58.mp4
```

## 🎹💓 Requiem BADA — Tablet Sessions LIX · Klavier & Herzschlag-Rock (LVIII のドラムの音を心臓の「ドクン」に置き換え, ♩=56 / 112, 約 3 分 45 秒)

楽譜・実音のピアノの 4 声・ロックの 8 ビートのリズム (フィルも) は LVIII とまったく同じで、音だけを心音 (`heart_tone`、extras の `HB`) に置き換えた
(`compose_tablet59.py` は LVIII の `post` が作ったドラムを、その場で心音に書き換える)。

- 大太鼓 (1・3 拍) →「ドッ」(I 音)、スネア (2・4 拍) →「クン」(II 音) — 交互に鳴って「ドクン、ドクン」。フィルのタム → 高い「クン」、フロアタム →「ドッ」、
  Klang・Amen の一打 → 強い「ドクン」。ハイハットは心音にないので外した。心音の音高は和音の根音 (ドッ) と 5 度 (クン)
- 心音はピアノの約 3 dB 下 (`heart_gain` 2.2)。シンセなし、ピアノ主体

```bash
python3 compose_tablet59.py bank37.json score_tablet59.json && python3 synth.py score_tablet59.json tablet59.wav && python3 video.py score_tablet59.json tablet59.wav tablet59.mp4
```

## 🎹 Requiem BADA — Tablet Sessions LX · Klavier solo (心臓の鼓動と、始めの Klang I「Ruhe」を消した、実音のピアノの独奏, ♩=56, 約 3 分 37 秒)

楽譜と実音のピアノの 4 声は XLVIII〜LIX と同じ。鳴るのは録音から切り出したピアノの実音 (と Introitus の 08:49 の録音) だけ。

- 心臓の鼓動 (`HB`) を外した。ドラム・シンセ・弦・オルガンもなし
- 始めの Klang I「Ruhe」(全員で長く伸ばす不協和音の和音、2 小節 — シンセのように聞こえた所) は、楽譜を書き出したあとで `cut_bars(d, 4, 6)` で切り取り、
  後ろの音・区間・主題の入り・和音・小節の時刻を前へ詰めた。Introitus の録音が消えていくところから、そのまま Fuga I の主題へ入る
- 構成: Introitus (08:49) → Fuga I → Kyrie (コラール) → Klang II「Tränen」 → Fuga II → Amen (ヘ長調)

```bash
python3 compose_tablet60.py bank37.json score_tablet60.json && python3 synth.py score_tablet60.json tablet60.wav && python3 video.py score_tablet60.json tablet60.wav tablet60.mp4
```

## 🎹🥁 Requiem BADA — Tablet Sessions LXI · Requiem e Fuga (プロのバンドのバラードの雰囲気に、9/29・9/25 の録音を合わせたレクイエムとフーガ, ホ短調, ♩=68, 約 3 分)

録音 6 本 (9/29 15:12・15:16・15:20、9/25 12:46・12:50・13:04) から主題と音を取り、プロの楽曲 (LUNA SEA「MOTHER」ほか、アルバムのトラック 4・8・14・17・18) からは
**解析で得た雰囲気だけ** (調・速さ・音量の山) を借りた。プロの楽曲の音そのもの・旋律は使っていない。

| プロの楽曲 (解析) | 借りたもの |
|:--|:--|
| MOTHER — ホ短調、♩≈68、低音が厚いバラード、曲の 8 割の所が山で最後は静かに消える | 調 (ホ短調)・速さ (♩=68)・音量の山 (Fuga II のストレッタ → Amen で静まる)、バラードのハーフタイムのドラム |
| トラック 4 — ホ長調、♩≈136、長く静かな曲 | フーガの 8 ビートを ♩=136 で数える、最後の Amen はホ長調の和音 |

- 録音の調: 15:12・15:16 変ロ短調、15:20 ホ短調 (MOTHER と同じ調)、12:46 ヘ短調、12:50 ロ短調、13:04 変ホ短調
- 形式: Introitus (15:20 の実音) → Requiem aeternam (バラード: 12:50・13:04 の主題を 2 倍の長さでコラールに) → Fuga I (15:12 の主題, 変ロ短調)
  → Lacrimosa (15:16 の実音, ドラムなし) → Fuga II (15:20 の主題, ホ短調, ストレッタが曲の山) → Amen (変格終止 → ホ長調)
- 4 声は録音から切り出したピアノの 1 音 (`build_sampler.py` → bank61)。シンセ・心臓の鼓動・弦・オルガンなし
- ドラムは LVIII と同じロックの叩き方 (大太鼓をバスドラムの役で短く止める・スネア・暗く小さいハイハット・タムのフィル、金属のシンバルなし)。
  フーガでピアノの約 5〜7 dB 下、バラードで約 10 dB 下

```bash
python3 build_sampler.py bank61 20260929_151249.mp3 20260929_151602.mp3 20260929_151919.mp3 20260929_152002.mp3 20260925_125053.mp3 20260925_130431.mp3 20260925_124643.mp3
python3 compose_tablet61.py bank61/bank.json score_tablet61.json && python3 synth.py score_tablet61.json tablet61.wav && python3 video.py score_tablet61.json tablet61.wav tablet61.mp4
```

## 🎹 Requiem BADA — Tablet Sessions LXII · Requiem e Fuga in re (LXI に、トラック 18 の雰囲気を合わせて — 実音のピアノだけで, ニ短調, ♩=62, 約 3 分 24 秒)

LXI と同じ録音・主題・形式を、プロの楽曲のトラック 18 の雰囲気へ寄せた。トラック 18 も **音そのもの・旋律は使っていない** (解析で得た雰囲気だけ)。

| トラック 18 (解析) | この曲で |
|:--|:--|
| ニ短調、♩≈123 | ニ短調、♩=62 (8 分音符が 1 分に 124) |
| 軽い響き (低音が薄い)、1 秒に 4〜8 打の細かい動き | ドラムを外し、ピアノの左手の刻み (根音・オクターヴ・5 度・オクターヴの 8 分音符、`PF`) で動きを出す |
| 調の道のり: ニ短調 → イ短調 → 変ロ → ト短調 → ヘ長調 → ニ短調 → ニ長調 | Requiem (ニ短調) → Fuga I (イ短調) → Lacrimosa (変ロ短調) → Fuga II (ニ短調、下属調ト短調の入り) → Amen (ニ長調) |
| 50 秒・100 秒あたりの静かな谷 | Lacrimosa (録音の実音だけ、刻みが止まる) |

- すべて録音から切り出したピアノの実音。シンセ・ドラム・心臓の鼓動・弦・オルガンなし
- Introitus の 15:20 の録音 (ホ短調) は、テープのように全音下げてニ短調に (`REC` の `semis` -2、採譜の表示も時間を伸ばして合わせる)
- 左手の刻みは 4 声と半音でぶつかる所だけ、鳴っている音の音名へ寄せる (`fix_pulse`)。大きさはピアノの 4 声の約 9 dB 下

```bash
python3 compose_tablet62.py bank61/bank.json score_tablet62.json && python3 synth.py score_tablet62.json tablet62.wav && python3 video.py score_tablet62.json tablet62.wav tablet62.mp4
```

## 🎹🎶 Requiem BADA — Tablet Sessions LXIII · Requiem e Fuga cantabile (LXII に、トラック 8 の曲調を取り込み — 旋律が自然に流れるように, イ短調, ♩=66, 約 3 分 12 秒)

LXI・LXII と同じ録音から、プロの楽曲のトラック 8 の曲調へ寄せ、旋律が自然に流れるように作り直した。トラック 8 も **音そのもの・旋律は使っていない** (解析で得た曲調だけ)。

| トラック 8 (解析) | この曲で |
|:--|:--|
| イ短調、♩≈99、まっすぐな拍 (跳ねない) | イ短調、♩=66。左手の 3 連の分散和音が 1 分に 198 (= トラック 8 の 1 拍に 2 つ) |
| イ短調とホ短調を行き来する | Introitus (ホ短調) → アリア (イ短調、2 段目はホ短調の答え) → Fuga I (イ短調) |
| 中ほどでニ長調・ハ長調・ト長調、イ長調の明るい瞬間 | Lacrimosa (15:19 の実音, ト長調) → Fuga II (ニ短調) → Amen (イ長調) |
| 低音があたたかい、静かに始まり少しずつ厚くなる | 左手の分散和音 (根音・5 度・10 度と上がって下りる)、録音の実音で静かに始める |

- **旋律が自然に流れるように**
  - `smooth()`: 主題の音を前の音にいちばん近いオクターヴに置き直し、4 度より大きい跳躍は前の音を分けて音階の経過音でつなぐ
  - Requiem はアリア: ソプラノが 15:16 → 15:12 (ホ短調の答え) → 15:16 → 13:04 と 2 小節ずつ歌い継ぐ。歌う旋律を前に、内声を後ろへ
  - フーガは段のように動く主題 (Fuga I は 15:16、Fuga II は 15:12)。主題の入りを少し前に
- すべて録音から切り出したピアノの実音。シンセ・ドラム・心臓の鼓動・弦・オルガンなし。分散和音はピアノの 4 声の約 10 dB 下、4 声と半音でぶつかる所は鳴っている音へ寄せる (`fix_pulse`)

```bash
python3 compose_tablet63.py bank61/bank.json score_tablet63.json && python3 synth.py score_tablet63.json tablet63.wav && python3 video.py score_tablet63.json tablet63.wav tablet63.mp4
```

## 🎹🌀 Requiem BADA — Tablet Sessions LXIV · Fuga per augmentationem XVI (LXIII の主題を 16 倍に拡大 — 4 分音符を伸ばす技法で洗脳的に, ♩=60, 約 5 分)

**拡大 (augmentatio)**: 主題の音の長さを 16 倍にする — 4 分音符 1 つが 4 分音符 16 個分 (4 小節) になる。
バッハの拡大カノンと、ペルト「ベンジャミン・ブリテンへの追悼歌」のように同じ旋律を違う速さで同時に鳴らすカノン (メンスーラ・カノン) にならい、
LXIII の 2 つの主題 (15:16・15:12、`smooth()` でなめらかにしたもの) を 1 倍・4 倍・16 倍で同時に鳴らす。

| 層 | 速さ | 鳴らし方 |
|:--|:--|:--|
| テノール | 16 倍 | 伸ばした 4 分音符を **1 拍ごとに打ち直す** (16 倍の 1 音 = 16 回の打鍵)。1 音の中で頭を強く、あとは息をするようにふくらんで静まる |
| バス | 16 倍 | 同じ旋律を 2 オクターヴ下で、小節の頭だけ (深い鐘) |
| アルト | 4 倍 | 4 分音符が全音符に。2 回り目から入る |
| ソプラノ | 1 倍 | もとの速さの主題を 2 小節ごとにくり返す (マントラ) |
| 分散和音 | — | LXIII の 3 連の分散和音で、主和音だけを鳴らし続ける (和音が動かない — ティンティナブリのように) |

- 洗脳的: ♩=60 (1 秒に 1 打) の止まらない打鍵、何分も動かない和音、同じ主題のくり返し、32 小節かけてゆっくり大きくなり、16 倍の主題の最後の音 (主音) で全員がそろって終わる
- 形式: Introitus (15:20 の実音) → Canon I ×16 (15:16, イ短調, 32 小節) → Lacrimosa (15:19 の実音) → Canon II ×16 (15:12, ニ短調, 32 小節) → Amen (イ長調)
- 同じ音階の中だけで重なるので、ぶつかるのは同じ調の 2 度 (半音のぶつかりは 1 倍・4 倍の音の約 1 割)。すべて録音から切り出したピアノの実音

```bash
python3 compose_tablet64.py bank61/bank.json score_tablet64.json && python3 synth.py score_tablet64.json tablet64.wav && python3 video.py score_tablet64.json tablet64.wav tablet64.mp4
```

## 🌀📜 Requiem BADA — Tablet Sessions LXV · Summa per augmentationem (これまでの曲を 1 曲に — 主題 I を 4 倍・16 倍に伸ばし、その中に fuga を, ニ短調, ♩=60, 約 8 分 27 秒)

requiem.mp4・fuga.mp4・tablet.mp4・tablet4〜6.mp4・LXIV を 1 曲にまとめた洗脳的なレクイエムとフーガ。
骨組みは fuga.mp4 (Contrapunctus BADA) の **主題 I** (レ・ミ・ファ・ファ#・ソ・ラ・ソ・ファ・ミ・レ・ド#・レ) の拡大:

- **Augmentatio ×4**: 4 分音符が全音符に (20 小節)。**Augmentatio ×16**: 4 分音符が 4 小節に (80 小節)
- 伸ばした音は、テノールがピアノで 4 分音符ごとに打ち直す (♩=60 = 1 秒に 1 打、止まらない)。バスは 2 オクターヴ下で小節の頭だけ (深い鐘)。和声も主題 I のもとの和声を 4 倍・16 倍に伸ばす
- **16 倍に伸ばしている音の中に fuga**:

| 16 倍の音 | その中で鳴るもの |
|:--|:--|
| レ (12 小節) | fuga.mp4 の提示部 |
| ミ・ファ | tablet.mp4 (Tablet Sessions I, 全音下げ) |
| ファ#・ソ / ミ | ピアノの 4 声の自由な対位法 + 分散和音 |
| ラ (属音の保続) | fuga.mp4 の三重結合のあたり |
| ソ・ファ | tablet5.mp4 (V, 短 3 度下げ) |
| レ・ド# | tablet4.mp4 (IV, 全音下げ) |
| 最後のレ (16 小節、主音の保続) | 主題 I・II・III (B-A-D-A) の三重フーガをピアノで 2 回 |

- 形式: Introitus (requiem.mp4 の始まり) → Augmentatio ×4 → Lacrimosa (tablet6.mp4, 短 3 度下げ) → Augmentatio ×16 con Fuga → LXIV の Canon II の終わり → Amen (ニ長調)
- mp4 の音は `REC` の抜粋として流し (`tag` で曲名を表示)、`semis` でテープのように調をニ短調へ合わせる。新しく足した音はすべて録音から切り出したピアノの実音 (bank61)
- 別の場所で作った「コントラプンクトゥス XIV の 4 倍・16 倍」の曲そのものはこのリポジトリにも Bada_Music にもなかったので、その技法 (4 倍・16 倍の拡大と、16 倍の音の中のフーガ) をここで作り直した

```bash
# 素材: requiem.mp4・fuga.mp4・tablet.mp4・tablet4〜6.mp4 の音を 44.1 kHz の wav に (src/requiem.wav など)、LXIV の tablet64.wav も src/ に
python3 compose_tablet65.py bank61/bank.json src score_tablet65.json && python3 synth.py score_tablet65.json tablet65.wav && python3 video.py score_tablet65.json tablet65.wav tablet65.mp4
```

## 🎼🌀 Requiem BADA — Tablet Sessions LXVI · Symphonia per augmentationem (提出した 16 曲を LXV に合わせた洗脳的な交響曲, 4 楽章, ♩=60, 約 15 分 55 秒)

LXV の技法 (主題を何倍にも伸ばし、伸ばした音をピアノで 4 分音符ごとに打ち直す — 1 秒に 1 打、止まらない) を 4 つの楽章の骨組みにして、
伸ばしている長い音の中で提出された 16 曲 (mp4 の音) が次々に鳴る。楽章は切れ目なく続く。

| 楽章 | 骨組み | 中で鳴る曲 |
|:--|:--|:--|
| I. Introduzione e Allegro (ニ短調 → イ短調) | 主題 I ×4、イ短調の答え ×4 | symphony (始まり)・requiem_fuga_drill・tablet62・requiem_fuga_small・symphony (イ短調の所) |
| II. Adagio (ホ短調) | 主題 I ×4 を 2 回 | acceptance・tablet46inst・tablet48inst・tablet6・tablet49inst・tablet61 |
| III. Scherzo luminoso (ハ長調) | 主題 I の長調の形 ×8、合い間はピアノの 1 倍の主題 | cp14_C_G_uplift・piano_solo_8x |
| IV. Finale con Fuga (ニ短調) | 主題 I ×16、最後の主音の保続の中で主題 I・II・III の三重フーガ | requiem_fuga_embrace・tablet (全音下げ)・cp14_x8_part3・tablet60 (短 3 度下げ)・LXV (同じ ×16 の所に重ねる) |
| Coda (ニ長調) | — | symphony (終わりのニ長調) → Amen |

- 曲の調が楽章の調と違うときは、`REC` の `semis` でテープのように合わせる。抜粋の大きさは、その曲全体との比でそろえる (`ex_gain`)
- 新しく足した音はすべて録音から切り出したピアノの実音 (bank61)。提出された曲はもとの音のまま

```bash
# 素材: 提出された 16 曲と LXV の音を 44.1 kHz の wav に (src/symphony.wav, src/tablet65.wav など)
python3 compose_tablet66.py bank61/bank.json src score_tablet66.json && python3 synth.py score_tablet66.json tablet66.wav && python3 video.py score_tablet66.json tablet66.wav tablet66.mp4
```

## 🎹🎼 Requiem BADA — Tablet Sessions LXVII · Symphonia (Klavier) (LXVI を、すべて実音のピアノで弾いているように, 4 楽章, ♩=60, 約 15 分 55 秒)

楽譜・形式・骨組みは LXVI と同じ。LXVI で mp4 の音のまま流していた 20 の抜粋を、ピアノの実音 (録音から切り出した 1 音、bank61) で弾き直した。

- **このリポジトリで作った曲** (symphony・acceptance・tablet・tablet6・tablet46/48/49inst・tablet60/61/62・LXV): もとの楽譜の音をそのまま使う —
  4 声と、音の高さのある楽器 (弦・管・シンセ・オルガン・ピアノ) をすべてピアノで。ドラム・ティンパニ・心臓の鼓動・808 のベースは外す
- **曲の中で流れていた別の mp4 の音** (LXV の中の tablet4 など): その曲の楽譜までたどってピアノで (`convert()` が再帰的にたどる)
- **曲の中の「わたしの録音の実音」**: もともとピアノの実音なのでそのまま (調を動かす所は、その採譜をピアノで)
- **楽譜のない 6 曲** (cp14_C_G_uplift・cp14_x8_part3・piano_solo_8x・requiem_fuga_drill/embrace/small): 音から採譜して (basic-pitch、ONNX) ピアノで
- 両手で弾ける厚さに: 同じ高さの重なった音は 1 つに、同時の打鍵は 7 つまで (外声と強い音を残す)。調はテープのように速さを変えず、音の高さだけを動かす
- 抜粋ごとの大きさは 2 回目の `level` でそろえる (ピアノに直した所だけを鳴らして測り、抜粋ごとに倍率を掛ける)

```bash
pip install basic-pitch --no-deps && pip install pretty_midi mir_eval resampy onnxruntime
# sources.json: 各素材 (src/*.wav) の楽譜の場所、または {"transcribe": true}
python3 compose_tablet67.py bank61/bank.json src sources.json score_tablet67.json
# ピアノに直した所だけ (extras に "win" があるもの) を鳴らした wav で、抜粋ごとの大きさをそろえる
python3 compose_tablet67.py level score_tablet67.json conv.wav <peak>
python3 synth.py score_tablet67.json tablet67.wav && python3 video.py score_tablet67.json tablet67.wav tablet67.mp4
```

## 🎹📜 Requiem BADA — Tablet Sessions LXVIII · Fuga (Klavier) (LXVII の全音符を 2 倍に伸ばし、フーガを醸す曲に, ♩=60, 約 21 分)

LXVII (すべて実音のピアノの交響曲) をもとに、**全音符を 2 倍に** (拡大 — 「フーガの技法」コントラプンクトゥス VII のように) して、長い音の上で **フーガ** が入るようにした。

- I・II 楽章の ×4 (4 分音符が全音符) を **×8** (全音符が 2 全音符 = 2 小節) に。深い鐘 (バス) も全音符から 2 全音符 (2 小節ごと) に。伸ばした音はテノールが 4 分音符ごとに打ち直す
- ×8 の 4 つの区間すべてで、伸ばした主音・属音 (保続音) の上にフーガの主題が入る (`fugato()`):

| 伸ばした音 | フーガ |
|:--|:--|
| 最初のレ (6 小節) | 主題 I がアルトで入り、ソプラノが対位法で応える |
| ラ (属音、4 小節) | 主題 III (B-A-D-A) がソプラノで |
| 最後のレ (8 小節) | 主題 I と主題 II を同時に (二重フーガ) |

- ほかの長い音の中では、LXVII と同じく提出した曲をピアノで弾き直したもの (`compose_tablet67.convert`) が鳴る。III 楽章 (ハ長調 ×8)・IV 楽章 (ニ短調 ×16、最後は三重フーガ) は LXVII と同じ形で、深い鐘だけ 2 全音符に
- フーガの主題 (ソプラノ・アルト) は少し前に出す。すべて録音から切り出したピアノの実音

```bash
python3 compose_tablet68.py bank61/bank.json src sources.json score_tablet68.json
python3 compose_tablet67.py level score_tablet68.json conv.wav <peak>     # ピアノに直した所だけを鳴らした wav で、抜粋の大きさをそろえる
python3 synth.py score_tablet68.json tablet68.wav && python3 video.py score_tablet68.json tablet68.wav tablet68.mp4
```

## 🎹🕯 Requiem BADA — Tablet Sessions LXIX · Requiem 08:09 (9/23 08:09 の録音を主題曲に、LXVIII をバックに — フーガを醸すレクイエム, ホ短調, ♩=60, 約 5 分 40 秒)

- **主題曲**: 9/23 08:09 の録音 (ト長調 / ホ短調)。最上声から主題 (ホ短調で シ・ラ・シ・ソ・ド・ミ、8 拍、`smooth()` でなめらかに) を作り、録音の実音も Introitus・長い音の中・Lacrimosa で流す
- **バック**: LXVIII の技法と音 — 主題を ×16・×8 に伸ばしてテノールが 4 分音符ごとに打ち直し、深い鐘は 2 全音符ごと。長い音の中では LXVIII のホ短調の Adagio の抜粋
  (主音ミの保続の上のフーガ — すべてピアノの実音) が、主題曲より約 4 dB 小さくバックで鳴る
- **フーガを醸す**: ×16 の最初 (シ・ラ) で主題 → 5 度上の答え、属音シの保続の上でストレッタ、最後の主音ミの上で 1 倍と 2 倍 (拡大) の主題を同時に。
  II 楽章は 08:09 の主題の 4 声フーガ (提示・下属調・ストレッタ・保続低音)、IV 楽章 ×8 の中でもストレッタ

| 区間 | 内容 |
|:--|:--|
| Introitus | 主題曲の始まり (実音) |
| I. Requiem ×16 (32 小節) | シ 2・ラ 2: 主題と答え / シ 12: LXVIII の二重フーガ → ストレッタ / ソ 6: 主題曲の実音 / ド 6: LXVIII のフーガの入り / ミ 4: 1 倍 + 2 倍の主題 |
| II. Fuga | 08:09 の主題の 4 声フーガ |
| III. Lacrimosa | 主題曲の実音 |
| IV. Finale ×8 | シ 6: LXVIII 二度目のフーガ / ソ 3: ストレッタ / ド 3: 主題曲の終わり近く / ミ 2 |
| Amen | ホ長調 |

```bash
python3 build_sampler.py bank69 20260923_080918.mp3 20260929_*.mp3 20260925_*.mp3
# src/ に tablet68.wav (LXVIII) と 20260923_080918.wav
python3 compose_tablet69.py bank69/bank.json src score_tablet69.json && python3 synth.py score_tablet69.json tablet69.wav && python3 video.py score_tablet69.json tablet69.wav tablet69.mp4
```

## 🎹🕯 Requiem BADA — Tablet Sessions LXX · Requiem 08:06 (9/23 08:06 の録音を主題曲に、16 倍に伸ばし、LXIX をバックに, 変ロ短調, ♩=60, 約 6 分 43 秒)

- **主題曲**: 9/23 08:06 の録音 (変ロ短調、ピアノの実音)。最上声から主題 — 変ロ短調で **シ♭・ソ♭・ファ・ミ♭・ド・シ♭** と下りる嘆きの線 (8 拍)。
  和声は 1 拍ごとに i・iv・V7・iv・V7・V7・V7・i (`H8`)。録音の実音は Introitus・長い音の中・Lacrimosa で
- **16 倍の伸び**: I・IV 楽章とも主題の 4 分音符を 16 倍 (4 小節) に — シ♭ 4・ソ♭ 4・ファ 4・ミ♭ 4・ド 12・シ♭ 4 小節。テノールが 4 分音符ごとに打ち直し、深い鐘は 2 全音符ごと
- **バック (LXIX)**: LXIX はホ短調で三全音離れているので、その音を採譜して (basic-pitch) **6 半音下げ**、速さは変えずにピアノの実音で弾き直す。
  LXIX の属音シの保続が、この曲の属音ファの保続にそのまま重なる。主題曲の実音より約 6 dB 小さく (`compose_tablet67.py level` でそろえてから)
- **フーガを醸す**: 主音の上で主題 → 5 度上の答え、長いドの保続の上でストレッタ、最後の主音の上で 1 倍と 2 倍 (拡大) の主題を同時に。II 楽章は 08:06 の主題の 4 声フーガ

| ×16 の長い音 | I. Requiem | IV. Finale |
|:--|:--|:--|
| シ♭ (4 小節) | 主題 → 答え | 主題 → 答え |
| ソ♭ | 主題曲の実音 | 主題曲の実音 |
| ファ (属音) | LXIX ×16 の属音の保続 | LXIX Finale の属音の保続 |
| ミ♭ | 主題曲の実音 | 主題曲の実音 |
| ド (12 小節) | LXIX のストレッタのあたり → 主題のストレッタ | LXIX の II. Fuga → 主題のストレッタ |
| シ♭ | 1 倍 + 2 倍の主題 | 1 倍 + 2 倍の主題 (最後) |

```bash
python3 build_sampler.py bank70 20260923_080607.mp3 20260923_080918.mp3 20260929_*.mp3 20260925_*.mp3
# src/ に 20260923_080607.wav と tablet69.wav (LXIX)
python3 compose_tablet70.py bank70/bank.json src score_tablet70.json
python3 compose_tablet67.py level score_tablet70.json back.wav <peak>     # LXIX を弾き直した所だけを鳴らした wav (と synth.py が表示した peak) で大きさをそろえる
python3 synth.py score_tablet70.json tablet70.wav && python3 video.py score_tablet70.json tablet70.wav tablet70.mp4
```

## 🎹🕯 Requiem BADA — Tablet Sessions LXXI · Requiem 12:46 (9/25 12:46 の録音を主題曲に、16 倍に伸ばし、LXX をバックに, ヘ短調, ♩=60, 約 6 分 43 秒)

LXX と同じ形で、主題曲を 9/25 12:46 の録音 (ヘ短調) に。

- **主題**: 始まりの所の最上声は「ファ・ソ・ファ」と動きが少ないので、録音の中を探して、3 分 1 秒からの段のように下りる線を主題に —
  ヘ短調で **ド・レ♭・ド・シ♭・ラ♭・ファ** (8 拍)。和声は 1 拍ごとに V・iv・V・iv (3 拍)・i
- **16 倍の伸び**: ド 4・レ♭ 4・ド 4・シ♭ 12・ラ♭ 4・ファ 4 小節。テノールが 4 分音符ごとに打ち直し、深い鐘は 2 全音符ごと
- **バック (LXX)**: 採譜して **5 半音下げ** (変ロ短調 → ヘ短調)、速さは変えずにピアノの実音で。LXX の長いファ → ミ♭ (属音 → 下属音) が、
  5 半音下げるとこの曲の長いド → シ♭ にそのまま重なるので、そこに 8 小節ずつ (I・IV 楽章)。主題曲の実音より約 6 dB 小さく
- **フーガを醸す**: 最初のド (属音) の上で主題 → 5 度上の答え、長いシ♭ の上でストレッタ、最後の主音ファの上で 1 倍と 2 倍 (拡大) の主題を同時に。II 楽章は 12:46 の主題の 4 声フーガ
- 主題曲の実音はレ♭・シ♭・ラ♭ の長い音の中と、Introitus・Lacrimosa で

```bash
# src/ に 20260925_124643.wav と tablet70.wav (LXX)
python3 compose_tablet71.py bank61/bank.json src score_tablet71.json
python3 compose_tablet67.py level score_tablet71.json back.wav <peak>
python3 synth.py score_tablet71.json tablet71.wav && python3 video.py score_tablet71.json tablet71.wav tablet71.mp4
```

## 🎹🕯 Requiem BADA — Tablet Sessions LXXII · Requiem 12:46 II (12:46 の「上る」線を主題に、16 倍に伸ばし、LXXI をバックに, ヘ短調, ♩=60, 約 6 分 43 秒)

同じ 9/25 12:46 の録音をもう一度主題曲に。LXXI は 3 分 1 秒からの「下りる」線を主題にしたので、今度は 1 分 2 秒からの **「上る」線** を主題に —
ヘ短調で **ファ・ソ・ファ・ラ♭・シ♭・レ♭・ファ** (8 拍、和声は i・V・V・i・iv・iv・VI・i)。バックの LXXI の下りる主題と向かい合う。

- **16 倍の伸び**: ファ 4・ソ 8・ファ 4・ラ♭ 2・シ♭ 2・レ♭ 6・ファ 6 小節。テノールが 4 分音符ごとに打ち直し、深い鐘は 2 全音符ごと
- **バック (LXXI)**: 同じヘ短調なので、音をそのまま (すべてピアノの実音) 長い音の中で。LXXI の保続音が合う所へ —
  長いソ (属和音) ← LXXI の属音ドの所 / ラ♭・シ♭ (下属和音) ← LXXI の長いシ♭ / 長いレ♭ ← LXXI のラ♭ の所。主題曲の実音より約 2〜5 dB 小さく
- **フーガを醸す**: 最初の主音ファの上で主題 → 5 度上の答え、長いレ♭ の上でストレッタ、最後のファの上で 1 倍と 2 倍 (拡大) の主題を同時に。II 楽章は上る主題の 4 声フーガ

```bash
# src/ に 20260925_124643.wav と tablet71.wav (LXXI)
python3 compose_tablet72.py bank61/bank.json src score_tablet72.json && python3 synth.py score_tablet72.json tablet72.wav && python3 video.py score_tablet72.json tablet72.wav tablet72.mp4
```

## 🎹📜 Requiem BADA — Tablet Sessions LXXIII · Requiem a tre soggetti (9/24 08:49・08:53、9/23 08:09 の 3 本を主題曲に、16 倍に伸ばし、LXXII をバックに, ♩=60, 約 9 分 15 秒)

3 本の録音 (ピアノの実音) から 3 つの主題を作り、コントラプンクトゥス XIV のような **三重フーガのレクイエム** に:

| 主題 | 録音 | 主題 (8 拍) | ×16 にした楽章 |
|:--|:--|:--|:--|
| A | 9/24 08:49 (ヘ短調) | ファ・ラ♭・シ♭・レ♭・ファ と上る | I. Requiem (ヘ短調): レ 8・ファ 2・ソ 2・シ♭ 8・レ 12 小節 |
| B | 9/24 08:53 (ホ短調) | ミ・ファ#・シ・ミ・ミ と上る | II. Adagio (ホ短調): 4・12・6・6・4 小節 |
| C | 9/23 08:09 (ホ短調) | シ・ラ・シ・ソ・ド・ミ | IV. Finale (ホ短調): 2・2・12・6・6・4 小節 |

- **16 倍の伸び**: テノールが 4 分音符ごとに打ち直し (♩=60)、深い鐘は 2 全音符ごと。各 ×16 の頭で主題 → 5 度上の答え、長い音の上でストレッタ、最後の主音の上で 1 倍と 2 倍 (拡大) の主題
- **バック (LXXII、ヘ短調)**: ヘ短調の I 楽章では音をそのまま、ホ短調の II・IV 楽章では採譜して **1 半音下げ**、ピアノの実音で弾き直す。
  伸ばした長い音と同じ働きの所 (主音・属和音・VI) を LXXII から選んで重ねる。主題曲の実音より約 1〜4 dB 小さく
- **III. Fuga a tre soggetti**: A・B・C を順に提示 (A と B は 4 声の提示、C は 2 声) し、最後の 4 小節で 3 つを同時に重ねる (2 回、声部を入れ替えて)
- IV 楽章の最後の主音の上では、主題 A と C がソプラノに、C の 2 倍がアルトに — 3 本の主題曲が集まって終わる
- 形式: Introitus (08:49) → I. ×16 (A) → Interludium (08:53 の実音、半音下のホ短調へ) → II. ×16 (B) → III. 三重フーガ → IV. ×16 (C) → Amen (ホ長調)

```bash
python3 build_sampler.py bank73 20260924_084937.mp3 20260924_085314.mp3 20260923_080918.mp3 20260929_151249.mp3 20260929_151602.mp3 20260925_130431.mp3 20260925_124643.mp3
# src/ に 3 本の録音の wav と tablet72.wav (LXXII)
python3 compose_tablet73.py bank73/bank.json src score_tablet73.json
python3 compose_tablet67.py level score_tablet73.json back.wav <peak> 0.055     # LXXII を弾き直した所だけを鳴らした wav で、バックとして少し小さめにそろえる
python3 synth.py score_tablet73.json tablet73.wav && python3 video.py score_tablet73.json tablet73.wav tablet73.mp4
```

## 🎼🕯 Requiem BADA — Tablet Sessions LXXIV · Symphonia (LXVIII〜LXXIII を 1 つの交響曲に, 4 楽章, ♩=60, 約 21 分 36 秒)

LXVIII〜LXXIII はどれも ♩=60 (1 小節 = 4 秒) で、主題曲 (ピアノの実音の録音) の主題を 16 倍 (LXVIII は 8 倍) に伸ばして打ち直し、
先程の曲をバックに流し、保続音の上でフーガの主題が入る — 同じ作りなので、区間の切れ目 (小節の頭) で切って並べると打鍵の脈が途切れずにつながる。
`compose_tablet74.py` はその楽譜をそのまま切り出して 1 つの楽譜にまとめ (音・録音の抜粋・区間・和声・主題の入りを時間をずらして写し、
切れ目にかかる録音は静かに消す)、全部の録音を含むサンプラー (bank74) でもう一度合成する。楽章の間は 1 小節の休み。

| 楽章 | 調 | 組み立て (もとの曲の区間) | 主題曲 |
|:--|:--|:--|:--|
| I. Introduzione e Allegro | ホ短調 | LXVIII の Adagio ×8 (フーガ入り) → LXIX の Introitus・×16・Fuga | 9/23 08:09 |
| II. Adagio lamentoso | 変ロ短調 | LXX の Introitus・×16・Lacrimosa | 9/23 08:06 |
| III. Scherzo fugato | ヘ短調 | LXXI の ×16 (下りる主題)・Fuga → LXXII の Fuga (上る主題)・Lacrimosa | 9/25 12:46 |
| IV. Finale a tre soggetti | ヘ短調 → ホ短調 → ホ長調 | LXXIII の Introitus・×16 (A)・Interludium・三重フーガ・×16 (C)・Amen | 9/24 08:49・08:53、9/23 08:09 |

```bash
python3 build_sampler.py bank74 20260923_080607.mp3 20260923_080918.mp3 20260924_084937.mp3 20260924_085314.mp3 20260929_*.mp3 20260925_*.mp3
# scores.json: {"68": "score_tablet68.json", …, "73": "score_tablet73.json"}
python3 compose_tablet74.py bank74/bank.json scores.json score_tablet74.json && python3 synth.py score_tablet74.json tablet74.wav && python3 video.py score_tablet74.json tablet74.wav tablet74.mp4
```

## 🎼🌀 Requiem BADA — Tablet Sessions LXXV · Symphonia lamentosa (LXXIV を 16 倍に — レクイエムとフーガを矛盾したまま重ねる, 4 楽章, ♩=60, 約 13 分 12 秒)

LXXIV (21 分 36 秒) をまるごと 16 倍にすると 5 時間 45 分になるので、各楽章の **核の 3 小節** (12 秒、フーガの主題が入る所) を選び、
それを **3 つの速さで同時に** 鳴らす (ペルト「ベンジャミン・ブリテンへの追悼歌」のメンスーラ・カノンのように):

| 層 | 速さ | 鳴らし方 |
|:--|:--|:--|
| Requiem | ×16 | 3 小節が 48 小節 (3 分 12 秒) に。和音がほとんど動かないもの哀しいコラール。伸ばした音は 2 拍ごと (低い音は 4 拍ごと) に、息をするようにふくらんで打ち直す |
| 中の層 | ×4 | 3 小節が 12 小節に。48 小節のあいだに 4 回 |
| Fuga | ×1 | もとの速さのフーガ。3 小節鳴って 3 小節休む、を 8 回 — 遠くで (×16 より約 5 dB 小さく) |

止まったようなレクイエム (×16) と動き続けるフーガ (×1) が、同じ音楽から同時に鳴る — 矛盾したまま 1 つに合わさり、3 つの層は最後の小節でそろって終わる。

| 楽章 | 核の 3 小節 (LXXIV の時刻) |
|:--|:--|
| I. Lamento (ホ短調) | 5:20〜5:32 — 主題曲 9/23 08:09 のフーガの提示 (主題 → 答唱) |
| II. Requiem (変ロ短調) | 7:00〜7:12 — 主題曲 9/23 08:06 の主題と 5 度上の答え (16 倍の打ち直しの上) |
| III. Fuga (ヘ短調) | 11:52〜12:04 — 主題曲 9/25 12:46 のフーガの提示 |
| IV. Finale (ホ短調) | 19:00〜19:12 — 三重フーガの三重結合 (主題 A・B・C を同時に) → Amen (ホ長調の和音が 2 拍ごとの打ち直しで消えていく) |

すべて LXXIV の楽譜の音 (録音から切り出したピアノの実音)。シンセ・ドラムなし。

```bash
python3 compose_tablet75.py bank74/bank.json score_tablet74.json score_tablet75.json && python3 synth.py score_tablet75.json tablet75.wav && python3 video.py score_tablet75.json tablet75.wav tablet75.mp4
```

## 🎹🌅 Requiem BADA — Tablet Sessions LXXVI · Requiem della vita (人生の縮図 — 断片ではなく、調和と共鳴でつながる 1 つのレクイエム, 約 6 分 40 秒)

録音の抜粋を切り貼りせず、主題曲 (5 本の録音) から作った主題だけで **人の一生** を途切れずにたどる。すべて楽譜から、録音から切り出したピアノの 1 音で。

| 区間 | 調・速さ | 主題 (録音) | 書き方 |
|:--|:--|:--|:--|
| 1. Nascita 誕生 | ニ長調 ♩=56 | 12:46 の上る線 (長調の形) | 光のような分散和音から生まれ、主 → 下属 → 属 → オクターヴ上と育つ。最後はテノールが 2 倍で |
| 2. Gioventù 青春 | ト長調 ♩=72 | 08:53 | 流れる 3 連の分散和音の上で歌い、後半はアルトの主題にソプラノがその拍の和音の音で寄り添う (3〜6 度上) |
| 3. Lotta 闘い | ロ短調 ♩=72 | 08:49 | 4 声フーガ (提示・下属調・ストレッタ・保続低音) — 一生でいちばん強い所 |
| 4. Amore e perdita 愛と喪失 | ト短調 ♩=60 | 08:06 の下りる嘆き | コラール。最後はその主題を 2 倍にしてバスで下りる (ラメント・バス) |
| 5. Vecchiaia 老い | ホ短調 ♩=52 | 08:09 | 主題を 8 倍に伸ばして打ち直す (時間がゆっくりに)。その上に誕生と青春の主題が思い出のように戻る |
| 6. Morte 死 | ニ短調 ♩=48 | 12:46 の下りる線 | 2 倍の長さで。主音レの鐘が小節ごとに鳴り、消えていく |
| 7. Lux aeterna 永遠の光 | ニ長調 ♩=52 | 12:46 の上る線 | 誕生の主題が 2 倍で戻り、1 倍と 2 倍が重なって、IV → V → I の Amen — 一生がめぐる |

- **調和と共鳴**: 長調の区間は和声をすべて書く — 主題の音をいちばん多く含む和音を 1 拍ごとに選び (`harm_major`)、ほかの声部は前の音にいちばん近い和音の音へなめらかに (`chorale`)。
  3 連の分散和音が長く響き合い、響き (残響 6 秒・ピアノの減衰) を長めに。短調の区間はフーガとコラール
- 音量の山も一生のように: 誕生は小さく、青春から闘いで大きく、老い・死で静まり、永遠の光でまた明るく

```bash
python3 compose_tablet76.py bank74/bank.json score_tablet76.json && python3 synth.py score_tablet76.json tablet76.wav && python3 video.py score_tablet76.json tablet76.wav tablet76.mp4
```

## 🎼🔔 Requiem BADA — Tablet Sessions LXXVII · Symphonia a due (LXXV を真ん中で割って重ね、9/24 の 2 本を主題曲に — 共鳴する重低音と 4 オクターヴ半, ♩=60, 約 7 分 39 秒)

- **真ん中で割って重ねる**: LXXV (13 分 19 秒) を楽章の切れ目 (I・II | III・IV) で割り、前半と後半を同時に鳴らす。そのままでは調がぶつかるので、同じ調にそろえて共鳴させる —
  第 1 部 = I (ホ短調) + III (ヘ短調 → 1 半音下げ)、第 2 部 = II (変ロ短調 → 5 半音下げ) + IV (ホ短調 → 1 半音上げ) でヘ短調。Amen もヘ長調へ
- **主題曲 (9/24)**: 第 1 部は 08:53 (ホ短調)、第 2 部は 08:49 (ヘ短調)。録音の実音で各部を始め、その主題を 4 倍の長さで 8 小節に 1 回、重ねた響きの上で歌わせる (旋律とオクターヴ上)
- **共鳴する重低音**: 和音の根音をミ 1 のあたりからオクターヴと 5 度で、小節ごとに息をするように打ち直す (ピアノのいちばん低い音域)。いちばん上はシ 5 まで (ガラスのような高音は使わない) — **ミ 1〜シ 5 の 4.6 オクターヴ**
- 大きさ: 重ねた 2 つの半分・主題・重低音がほぼ同じくらいに (第 2 部は鐘の打ち直しが厚いので重ねた半分を少し小さく)。すべてピアノの実音

```bash
python3 compose_tablet77.py bank74/bank.json score_tablet75.json bank74 score_tablet77.json && python3 synth.py score_tablet77.json tablet77.wav && python3 video.py score_tablet77.json tablet77.wav tablet77.mp4
```

## 🎼🔔 Requiem BADA — Tablet Sessions LXXVIII · Symphonia a due XVI-VIII (LXXVII の重低音を主題の 16 倍に、共鳴を 8 倍に, ♩=60, 約 7 分 39 秒)

LXXVII (LXXV を真ん中で割って調をそろえて重ねた交響曲、9/24 の 2 本が主題曲) の重低音と共鳴を、主題曲の主題の拡大に置き換えた:

| 層 | 拡大 | 鳴らし方 |
|:--|:--|:--|
| 重低音 | ×16 | 主題の 4 分音符が 4 小節に (32 小節)。ミ 1 からのオクターヴで、小節ごとに息をするように打ち直す。各部 (48 小節) の最初の 16 小節は主音の保続、そこから 16 倍の主題が始まり、部の終わりで主音に着く |
| 共鳴 | ×8 | 主題の 4 分音符が 2 小節に (16 小節)。中音域 (ミ 3〜ミ 4) で 2 拍ごとに打ち直し、オクターヴ上を小さく重ねて響かせる。各部で 3 回 |
| 重ねた響き | ×1 | LXXV の前半と後半を調をそろえて同時に (第 2 部は鐘の打ち直しが厚いので小さめに) |

- 第 1 部 (ホ短調) の主題曲は 9/24 08:53 (ミ・ファ#・シ・ミ・ミ)、第 2 部 (ヘ短調) は 9/24 08:49 (ファ・ラ♭・シ♭・レ♭・ファ)。録音の実音で各部を始める
- 音域: ミ 1〜ソ 5 の 4.2 オクターヴ。3 つの層 (重ねた響き・重低音・共鳴) がほぼ同じ大きさに。すべてピアノの実音

```bash
python3 compose_tablet78.py bank74/bank.json score_tablet75.json bank74 score_tablet78.json && python3 synth.py score_tablet78.json tablet78.wav && python3 video.py score_tablet78.json tablet78.wav tablet78.mp4
```

## 🎹🌑 Requiem BADA — Tablet Sessions LXXIX · Impossibile XVI (LXXVIII を折りたたんで重低音の土台に、9/24 08:53 を主題に、9/29 の 2 曲を伴奏に, ホ短調, ♩=60, 約 7 分 11 秒)

- **土台 (重低音)**: LXXVIII を折りたたむ — 第 1 部 (ホ短調) と第 2 部 (ヘ短調 → 1 半音下げ) を重ね、1 オクターヴ下げて低い音 (ソ 3 まで) だけを残す (同じ時刻・同じ音は 1 つに)。これを 2 回
- **主題 (9/24 08:53、ミ・ファ#・シ・ミ・ミ)** を 4 つの速さで同時に — 1 人のピアニストには弾けない (不可能な) 重なり:

| 層 | 音域 | 鳴らし方 |
|:--|:--|:--|
| ×16 | ミ 4〜ミ 5 | 4 拍ごとに打ち直す。2 分 8 秒で 1 回り、3 回 — いちばん前に |
| ×8 | ミ 3〜ミ 4 | 4 拍ごとに打ち直す。6 回 |
| ×4 | ミ 5〜ミ 6 | 打ち直さない。12 回、小さく |
| ×1 | ミ 5〜ミ 6 | 32 秒に 1 回、遠く |

- **伴奏 (9/29)**: 15:12 と 15:16 の録音の一節 (16 秒) を採譜し、6 半音下げ (変ロ短調 → ホ短調)、リズムを 2 倍に伸ばし、同時に 3 音まで・0.5 秒より詰めないように間引いてループ — 前半は 15:12、後半は 15:16
- **雰囲気は piano_solo_8x のように**: 解析すると 1 秒に 0.4〜0.7 打のまばらな打鍵、暗い音色、長い響き。この曲も打鍵は 1 秒に 1.4 ほど、残響 7.5 秒・ピアノの減衰を長く
- 音域: ド 1〜ミ 6 の 5.3 オクターヴ。終わりはミの重低音とホ長調の和音が長く響いて消える。すべてピアノの実音

```bash
python3 compose_tablet79.py bank74/bank.json score_tablet78.json bank74 score_tablet79.json && python3 synth.py score_tablet79.json tablet79.wav && python3 video.py score_tablet79.json tablet79.wav tablet79.mp4
```

## 🎹📜 Requiem BADA — Tablet Sessions LXXX · Fuga 08:53 (9/24 08:53 の録音を想像して — くり返さず、LXXIX と同じ長さの 1 つのフーガに、高音を抑えて, ホ短調, ♩=60, 7 分 4 秒)

主題 (ホ短調で **ミ・ファ#・シ・ミ・ミ**) も和音の進みも 9/24 08:53 の録音から。ループせず、フーガの技法を順にたどって 106 小節 (LXXIX と同じ 424 秒) を書き通す:

| 区間 | 小節 | 内容 |
|:--|:--|:--|
| 1. 提示 | 16 | 4 声フーガ (アルト → ソプラノの答え → バス → テノール、下属調の入り、ストレッタ、保続低音) |
| 2. 間奏 | 8 | 録音の和音の進み (`rec_chords`) の上で、主題の頭 (ミ・ファ#) が声部から声部へ — その小節の和音に合う高さで |
| 3. 転回のフーガ | 16 | 主題を上下に返した、オクターヴ下りる線 (レ・ド・ソ・レ・レ → ホ短調でミ・レ・ラ・ミ・ミ) のフーガ |
| 4. 間奏 | 8 | 5 度ずつ下りるゼクエンツ、主題の頭が模倣で追いかける |
| 5. 二重フーガ | 8 | 上る主題と下りる転回を反行で同時に、声部を入れ替えて 4 回 |
| 6. 拡大 | 16 | バスが主題を 4 倍で、続いてテノールが 2 倍で — その上で 1 倍の主題・転回がストレッタで |
| 7. コラール | 8 | 録音の和音の進みを、主題・転回を 2 倍にしたソプラノで静かに (レクイエム) |
| 8. ストレッタ | 12 | 1 小節ずつずれて 4 声が次々に入る — 主題と転回が重なり合う |
| 9. 保続音と終止 | 14 | 属音シの保続の上で主題 → 主音ミの保続の上で 2 倍の主題 → ホ長調の和音 |

- **高音を抑える**: 曲全体を 1 オクターヴ低く書く (主題がミ 3〜ミ 4)。いちばん上でもミ 5 のあたり、いちばん下はミ 1 (音色の重心は約 620 Hz — 暗く深く)
- すべて録音から切り出したピアノの実音。シンセ・ドラムなし

```bash
python3 compose_tablet80.py bank74/bank.json score_tablet80.json && python3 synth.py score_tablet80.json tablet80.wav && python3 video.py score_tablet80.json tablet80.wav tablet80.mp4
```

## 🎹🕯 Requiem BADA — Tablet Sessions LXXXI · Requiem 9/28 (LXXX を圧縮して重低音の土台に、9/28 の歌を想像して作曲し、その代表の節を 8 倍に伸ばして強調, 変ロ短調, ♩=60, 3 分 32 秒)

- **9/28 の代表の節**: 9/28 17:46 の録音 (低い声で歌った 2 分 40 秒、変ロ短調) を音高で採り (pyin)、変ロ短調の音階に寄せて、いちばん多く歌われた 5 音の並びを探すと
  **ラ♭・シ♭・シ♭・ファ・ソ♭・(ラ・シ♭)** — いちばん歌が濃い 35 秒あたりにも現れる。シ♭ まで上がってファへ落ち、ソ♭・ラ・シ♭ と半音で上り直す嘆きの節を主題に (8 拍)
- **土台 (LXXX を圧縮)**: 時間を 2 倍の速さに (424 秒 → 212 秒)、高低音をシ♭ 1〜シ♭ 3 の 2 オクターヴに折りたたみ (同じ時刻・同じ音は 1 つに)、6 半音動かして変ロ短調に — 暗く低く小さく
- **作曲 (土台と同じ 212 秒 = 53 小節)**: 主題の 1 拍ごとの和音 (i・VI…: F・Dm・Dm・Dm・Gm・Gm・A7・Dm をエンジンのニ短調で) を 8 倍に伸ばした和声の上で、
  1 倍の主題がアルト・テノールに 2 小節ごとに入り (終わりの音がその時の和音の根音に着く高さで)、ほかの声部が対位法で動く
- **代表の強調**: 主題を 8 倍に伸ばして (16 小節) 3 回 — シ♭ 4 のあたりとオクターヴ下で、2 拍ごとに息をするように打ち直す。対位法より約 6 dB 大きく。
  最後は iv → V → I の変ロ長調の和音
- 音域はシ♭ 1〜シ♭ 4 (高音を抑えたまま)。すべてピアノの実音

```bash
python3 compose_tablet81.py bank74/bank.json score_tablet80.json score_tablet81.json && python3 synth.py score_tablet81.json tablet81.wav && python3 video.py score_tablet81.json tablet81.wav tablet81.mp4
```

## 🎹⛪ Requiem BADA — Tablet Sessions LXXXII · Requiem e Fuga 12:50 (9/25 12:50:36 の 8.6 秒の録音を 16 倍に伸ばして — レクイエムとフーガ, ロ短調, ♩=60, 4 分 24 秒)

- **録音**: 9/25 12:50:36 は 8.6 秒の、ロ短調の劇的な一節。採譜 (basic-pitch) すると 17 の和音 (Bm・F#7・Gmaj7・C7・Em・E …)。短いので、曲そのものを本当に 16 倍に伸ばせる (8.6 秒 → 2 分 18 秒)
- **主題**: 録音の最上声から — **レ・ファ#・シ・レ・シ・ファ#・ラ#・ファ#・ラ#・シ** (8 拍、上って導音から主音へ)
- **Introitus**: 録音そのもの (8.6 秒)
- **I. Requiem ×16**: 17 の和音のすべての音を 16 倍の長さに。伸ばした音は 2 拍ごと (低い音は 4 拍ごと) に息をするように打ち直す。
  長い F#7・Gmaj7・Em の和音の中で、主題 (1 倍) が 7 回、フーガのように次々と入る (入るごとに終わりの音がその和音の音に着く高さで)
- **II. Fuga**: 主題の 4 声フーガ (提示・下属調・ストレッタ・保続低音)、1 オクターヴ低く
- **III. Finale ×4**: 録音を 4 倍 (34 秒) で、その上で主題が 2 小節ずつずれて 4 回重なる → **Amen** (iv → V → I、ロ長調の和音)
- 高音を抑える: フーガは 1 オクターヴ低く、伸ばした音はミ 5 より上をオクターヴ下へ。音域はシ 0〜ミ 5。各部の音量は伸ばした層を約 8 dB 上げてフーガとそろえた。すべてピアノの実音

```bash
python3 compose_tablet82.py bank82/bank.json score_tablet82.json && python3 synth.py score_tablet82.json tablet82.wav && python3 video.py score_tablet82.json tablet82.wav tablet82.mp4
```

## 🎹⛪ Requiem BADA — Tablet Sessions LXXXIII · Requiem e Fuga 12:50 ×4 (LXXXII の 16 倍を 4 倍にして, ロ短調, ♩=60, 2 分 35 秒)

- LXXXII と同じ 9/25 12:50:36 の 8.6 秒の録音・同じ主題 (レ・ファ#・シ・レ・シ・ファ#・ラ#・ファ#・ラ#・シ) で、伸ばし方を **16 倍 → 4 倍** に (8.6 秒 → 34 秒)。
  和音が 2 秒ほどで移っていくので、録音の劇の流れ (Bm → F#7 → Gmaj7 → C7 → Em …) がそのまま聞こえる速さ
- **Introitus**: 録音そのもの → **I. Requiem ×4**: 17 の和音を 4 倍に (長い音は 2 拍ごと、低い音は 4 拍ごとに打ち直す)。
  その中で主題 (1 倍) が 4 回フーガのように入る — 和音が速く移るので、入りの時刻 (前後 0.6 秒) と高さを、伸ばした和音と半音・全音でぶつかる長さがいちばん短くなるように探す
- **II. Fuga**: 主題の 4 声フーガ (1 オクターヴ低く) → **III. Finale ×2**: 録音を 2 倍 (17 秒) で、その上で主題が 1 小節ずつずれて 4 回重なるストレッタ → **Amen** (ロ長調の和音)
- 音域はシ 0〜ミ 5。各部の音量はそろえて約 −18〜−24 dB。すべてピアノの実音

```bash
python3 compose_tablet83.py bank82/bank.json score_tablet83.json && python3 synth.py score_tablet83.json tablet83.wav && python3 video.py score_tablet83.json tablet83.wav tablet83.mp4
```

## 🎹⛪ Requiem BADA — Tablet Sessions LXXXIV · Requiem e Fuga grande (LXXXIII を、レクイエムを額縁に、主体をフーガに, ロ短調, ♩=60, 7 分 4 秒)

- LXXXIII と同じ 9/25 12:50:36 の 8.6 秒の録音・同じ主題 (レ・ファ#・シ・レ・シ・ファ#・ラ#・ファ#・ラ#・シ)。レクイエムは初めと終わりの静かな額縁にして、その間を **86 小節の大きなフーガ** に
- **Introitus** (録音そのもの) → **I. Requiem ×4** (17 の和音を 4 倍に、主題は 2 回だけ遠くから)
- **II. Fuga** (主体):
  1. 提示 (4 声、下属調の入り、ストレッタ、保続低音) 16 小節
  2. 間奏 — 録音の和音の進みの上で、主題の頭 (分散和音の 3 音) が声部から声部へ 8
  3. 転回のフーガ — 主題を音階の上で上下に返した主題 (シ♭・ソ・レ・シ♭・レ・ソ・ミ・ソ・ミ・レ をエンジンのニ短調で = 下りる分散和音) 16
  4. 二重フーガ — 上る主題と下りる転回を反行で同時に 8
  5. 拡大 — バスが主題を 4 倍で (Requiem の伸ばしの記憶)、続いてテノールが 2 倍で、その上で 1 倍の主題 16
  6. ストレッタ — 1 小節半ずつ: 前の入りの終わりの主音 (2 拍) に次の入りの分散和音が重なるので、ぶつからずに 7 回つながる 12
  7. 属音の保続 → 主音の保続の上で 2 倍の主題 10
- **III. Requiem aeternam ×2** (録音を 2 倍で静かに) → **Amen** (ロ長調の和音)
- 拡大とストレッタの 1 倍の入りは、5 度・4 度の移しとオクターヴの中から、ほかの入りと 2 度でぶつかる長さがいちばん短い高さを選ぶ (強拍の不協和 44 → 21、残りはほぼ主音の保続の上の A7)
- 音域: LXXXII/LXXXIII の「1 オクターヴ下」はフーガが C1〜C4 に詰まって濁ったので、普通の 4 声の音域に (ソプラノの中央ファ# 4、バスの中央ファ# 2)。
  高音は抑えたまま: いちばん上はミ 5、それより上に出る入りは入りごとオクターヴ下へ。音量はレクイエム約 −24 dB → フーガで −17 dB まで → 終わりで静まる。すべてピアノの実音

```bash
python3 compose_tablet84.py bank82/bank.json score_tablet84.json && python3 synth.py score_tablet84.json tablet84.wav && python3 video.py score_tablet84.json tablet84.wav tablet84.mp4
```

## 🎹🌸 Requiem BADA — Tablet Sessions LXXXV · Fiore dolce (11 曲の録音 × 坂本龍一「Sweet Revenge」「Flower is not a Flower」の曲調, ホ短調, ♩=66/60, 3 分 58 秒)

- 坂本龍一の 2 曲からは **曲調だけ** を借りる (旋律・音源は使わない、引用しない):
  - **Sweet** — ゆっくりした短調のバラード。Em7 → Cmaj7 → Am7 → B7 の 4 小節の循環和音 (7・9 の響き)、左手は根音のあとに 8 分音符で揺れる分散和音
  - **Flower** — 五音音階 (ミ・ソ・ラ・シ・レ) の東洋的な旋律、空虚 5 度の低音と 4 度を重ねた和音、間をとった遅いテンポ (♩=60、句の終わりで息をつく)、
    Cmaj7 → D → Bm7 → Em (IV → V → iii → vi) の進み
- **旋律はすべてユーザーの 11 曲の録音から**: 採譜の最上声 (同じ音の打ち直しは 1 つに) で、いちばん歌う 16 拍 (順次進行が多く、音の種類が多く、音域が 14 半音以内) を探し、
  8 分音符に揃えてホ短調 (長調の録音はト長調) に移し、Sweet ではホ短調の音階、Flower では五音音階に寄せる。1 音目をラ 4 のあたりに置き、あとは前の音にいちばん近いオクターヴへ (流れる線に)。
  9/28 17:46 (歌) は LXXXI で採った代表の節を 2 倍の長さで
- 小節ごとの和音は、循環和音の型 (Em7 / Cmaj7 / Am7 / B7 の系統) を守りながら、旋律と半音でぶつからない和音を候補から選ぶ。伴奏は旋律と半音でぶつかる音を抜く
- 形式: **Intro** (9/24 11:21 の実音を半音下げて) → **I. Sweet** (08:53・08:09・13:04・11:18) → **II. Flower** (06:42・11:23・12:46・17:46) →
  **III. Fuga dolce** (08:49・08:06・11:21 の旋律に、同じ旋律が 1 小節遅れてオクターヴ下で応えるカノン) → **IV. Sweet ritorno** (08:53、2 回目はオクターヴ下を重ねて) → **Coda** (Em9 で開いたまま)
- 旋律の音はそれぞれの録音から切り出した 1 音 (画面の色 = 録音)。伴奏は旋律より約 6 dB 下。音域はミ 1〜ミ 5 (高音を抑えて)。すべてピアノの実音

```bash
python3 build_sampler.py bank85 <11 曲の録音.mp3>
python3 compose_tablet85.py bank85/bank.json score_tablet85.json && python3 synth.py score_tablet85.json tablet85.wav && python3 video.py score_tablet85.json tablet85.wav tablet85.mp4
```

## 🎹🌸 Requiem BADA — Tablet Sessions LXXXVI · Fiore dolce (piano) (LXXXV から声を消して — ピアノの音だけで, ホ短調, 3 分 58 秒)

- **声が入っていた理由**: `synth.py` の実音サンプラーは「いちばん近い音高の 1 音」を音源の表の **全部の録音** から探す (同じ録音の音を少し優先するだけ)。
  bank85 には歌声・声の混じった録音 (9/28 06:42・17:46 など) の 1 音も入っていて、ピアノの録音にない低い音 (ミ 2・ファ 2 …) はそれらから選ばれていた。
  LXXXV では旋律の一部も 06:42 の音で鳴らしていた。Intro の 9/24 11:21 の実音も、ピアノの 1 音が切り出せない (声・シンセの混じった) 録音だった
- **直したこと**:
  - 音源の表を、ピアノだけの 4 本の録音 (08:09・08:53・08:49・13:04) の 1 音だけに絞って書き出し (`score_tablet86.bank.json`)、それで鳴らす
  - 旋律もすべて 08:09 の音で。Intro は録音そのものをやめ、左手の分散和音だけで静かに始める
  - いちばん低い音はド 2 まで (Coda の Em9 の分散和音はミ 2 から): ピアノの録音の 1 音 (いちばん低いのはラ# 2) から下げすぎないように
- 曲 (旋律・和音・形式) は LXXXV と同じ。旋律の「音の高さと流れ」は 11 曲の録音から採ったまま (06:42・17:46 も旋律としてピアノで弾く)

```bash
python3 compose_tablet86.py bank85/bank.json score_tablet86.json && python3 synth.py score_tablet86.json tablet86.wav && python3 video.py score_tablet86.json tablet86.wav tablet86.mp4
```

## 🎹🌸 Requiem BADA — Tablet Sessions LXXXVII · Fiore dolce XVI (12:50:53・08:53・LXXXVI を主体に、バックで LXXX・LXXXI・LXXIV のモチーフを 16 倍に, ホ短調, 5 分 10 秒)

- **主体 (前)**:
  - **Intro** (18 小節, ♩=60): 9/25 12:50:53 (ロ短調のピアノ、4 分 24 秒 — 新しい録音、bank87) と 9/24 08:53 から、LXXXV と同じ方法でいちばん歌う 16 拍の旋律を採り、
    ホ短調で交互に → 重ねて (08:53 がオクターヴ下) → カノン (12:50:53 が 1 小節遅れ)。伴奏は LXXXVI と同じ循環和音の型。12:50:53 の旋律はその録音から切り出した音で
  - **本体** (62 小節): LXXXVI (Fiore dolce, ピアノだけ) をそのまま 72 拍あとに置く
- **バック (後ろ、16 倍)**: 3 つのモチーフ (8 拍) をそれぞれ 128 拍 (32 小節) に伸ばし、2 拍ごとに息をするように打ち直す (頭を強く)
  - LXXX — 08:53 の主題 (ミ・ファ#・シ・ミ・ミ): 低音 ミ 2〜ミ 3 + オクターヴ上を薄く、小節 0〜32
  - LXXXI — 9/28 の代表の節をホ短調に (レ・ミ・ミ・シ・ド・レ#・ミ): テノール、小節 26〜58
  - LXXIV — 主題 I (08:09: ミ・ファ#・ソ・ソ#・ラ): 低音、小節 44〜76
  - 伸ばした音は 4 小節の循環和音をまたぐので、どの音もどこかの和音と半音でぶつかる。そこで (1) Intro の和音は伸ばした主題にも合わせて選び、
    (2) 入りの小節は数小節の範囲でぶつかる長さがいちばん短い位置に、(3) 半音でぶつかる和音の間は打ち直さず余韻だけにする (ぶつかる拍 48 → 16 など)
- バックは前より約 6 dB 下 (ステムで測って 0.3 → 0.42)。音源はピアノだけの録音 (08:09・08:53・08:49・13:04・12:50:53) の 1 音、声なし。音域ド 2〜ミ 5

```bash
python3 build_sampler.py bank87 20260925_125053.mp3
python3 compose_tablet87.py bank85/bank.json bank87/bank.json score_tablet86.json score_tablet87.json && python3 synth.py score_tablet87.json tablet87.wav && python3 video.py score_tablet87.json tablet87.wav tablet87.mp4
```

## 🎹🌸 Requiem BADA — Tablet Sessions LXXXVIII · Summa dolce (LXXXVII をベースに、提出された全曲の主題を表に — 4 倍・8 倍・16 倍を使い分けて, ホ短調, 5 分 10 秒)

- **ベース (後ろ)**: LXXXVII (Fiore dolce XVI) をそのまま、×0.7 で少し後ろへ
- **表 (前)**: 提出された曲の主題をホ短調に移して伸ばし、2 拍ごと (16 倍は 4 拍ごと) に息をするように打ち直す。ソプラノはオクターヴ下、バスはオクターヴ上を薄く重ねる
  - **背骨 — cp14_x8**: Contrapunctus BADA の主題 I (レ・ミ・ファ・ファ#・ソ・ラ・ソ・ファ・ミ・レ・ド#・レ、20 拍) を **×16** = 320 拍 = 曲全体 (80 小節)、アルト
  - **08:53** (tablet60 の主題 ①: ミ・ファ#・シ・ミ・ミ) **×4** 小節 3〜 と 70〜 (再現) ／ **acceptance** (タブレットの主題: シ・ラ・ソ・ラ・ソ・ファ#) ×4 小節 11〜
  - **requiem** (ディエス・イレ: ソ・ファ#・ソ・ミ・ファ#・レ・ミ) **×8** 小節 21〜 ／ **symphony** (歌う嘆きのバス: ミ・ファ#・ソ・レ#・ミ・ファ#・レ) ×8 バス、小節 38〜
  - **tablet60** (主題 ② 11:21、ヘ短調からホ短調へ) ×4 小節 40〜 ／ **tablet** (主題 ① 17:48) ×4 小節 49〜、(主題 ⑤ 08:09) ×4 小節 57〜
- 入りの小節は前後 2 小節の範囲で、ベースの和音 (4 小節で巡る Em7 → Cmaj7 → Am7 → B7 の系統) と半音でぶつかる長さがいちばん短い位置に。ぶつかる和音の間は打ち直さず余韻だけ
  (主題 I ×16 は 320 拍のうち 68 拍がぶつかるので、その拍は打ち直さない)
- 表の主題はベースより約 3〜4 dB 大きく (ステムで測って 0.5 → 0.28)。すべてピアノの実音 (声なし)。音域ド 2〜ミ 5

```bash
python3 compose_tablet88.py score_tablet87.json score_tablet88.json && python3 synth.py score_tablet88.json tablet88.wav && python3 video.py score_tablet88.json tablet88.wav tablet88.mp4
```

## 🎹⛪ Requiem BADA — Tablet Sessions LXXXIX · Requiem e Fuga, recto e verso (cp14_x4 を伴奏に、9/23・9/24・9/28・9/29 の録音を化学合成 — レクイエムとフーガを表と裏に, ニ短調, ♩=60, 6 分 24 秒)

- **伴奏**: cp14_x4.mp4 (Contrapunctus BADA の 4 分音符を 4 倍に伸ばした 32 分、ニ短調) の音声から、ニ短調の濃い 4 つの窓 (0〜96 秒 / 720〜784 / 840〜936 / 1788〜1917 = 終わりまで) を
  REC extra で切り出す (前後 3 秒のフェード)。表の楽章では 0.6、裏の楽章では 0.25
- **主題 (6 つ)**: 録音の採譜の最上声から 8 拍、ニ短調に移して (CT.excerpt / make_subject) — 9/23 08:06 (ヘ短調)・08:09 (ト長調 → ホ短調として)・9/24 08:53 (ロ短調)・
  9/28 06:42 (変イ長調 → ヘ短調として、歌 — 旋律だけをピアノで)・9/29 15:12・15:16 (変ロ短調)。bank89 = bank85 + bank82 の 9/29、音源はピアノだけの 6 本の録音の 1 音
- **形式 — レクイエムとフーガが表と裏を入れ替える**:
  - I. Requiem (表, 24 小節): 08:53・08:06・06:42 を 4 倍に伸ばして前で (2 拍ごとに打ち直し、オクターヴ下を薄く)。和音は伸ばした主題から (harm_from_entries)。裏: 08:09 の主題 (1 倍) が小さく 3 回
  - II. Fuga (表, 16): 08:09 の主題の 4 声フーガ (T11.bach_fugue)。裏: 06:42 ×4 がバスで小さく、cp14_x4 も小さく
  - III. Requiem (表, 24): 15:12・15:16・08:09 を 4 倍に。裏: 15:12 の主題が小さく
  - IV. Fuga (表, 16): 08:53 の主題の 4 声フーガ。裏: 15:16 ×4 が低く小さく
  - V. Stretto (12): 6 つの主題が 2 小節ずつずれて次々に (表も裏も一つに) → Amen (ニ長調, 4)
- 音量 (ステムで測って): cp14_x4 表 約 −24 dB、伸ばした主題 (表) 約 −22 dB、フーガ 約 −18 dB、裏の主題 約 −33 dB。
  高音はミ 5 まで (RANGE['S'] の上限 76、入りごとのオクターヴ折り返し)。音域レ 2〜ミ 5

```bash
python3 compose_tablet89.py bank89/bank.json cp14_x4.wav score_tablet89.json && python3 synth.py score_tablet89.json tablet89.wav && python3 video.py score_tablet89.json tablet89.wav tablet89.mp4
```

## 🎹⛪ Requiem BADA — Tablet Sessions XC · Continuazione 12:50:53 (LXXXIX からカノンを消し、フーガを裏のベースに — 9/25 12:50:53 の終わりから続きを作曲, ニ短調 / ニ長調, ♩=60, 5 分 20 秒)

- **裏 (ベース)**: LXXXIX の I〜IV (80 小節 → 76 小節で切る)。V のストレッタ (カノン) と Amen は消す。フーガ (08:09・08:53) は ×0.32、伸ばした主題は裏の大きさ (×0.21 / ×0.35)、cp14_x4 は全部 0.18
- **表 — 9/25 12:50:53 の続き**: 録音 (ロ短調、4 分 24 秒) は A7 → D の **ニ長調** で閉じるので、裏のニ短調とそのままつながる
  - **Intro** (0〜5 小節): 録音の最後の 20 秒そのもの (実音、REC)
  - 録音の終わりの節 **M = ミ・ラ・ソ・ファ#・ソ・ファ#** (8 拍、256.8 秒〜) を種に、裏の和音 (LXXXIX の harm) に 2 小節ごとに **いちばん合う移調** (±7 半音、強拍・長い音が和音の音になるように、
    前と同じ移調は避ける) で置いていく — シャコンヌのように裏の和声に従って動く続き
  - I (5〜24) M の連鎖 ／ II (24〜40) M を 2 倍に (裏: フーガ 08:09) ／ III (40〜64) M と転回 (ファ# を軸に) を 2 小節ごとに交互に ／ IV (64〜76) M をオクターヴで、最後は 2 倍で (裏: フーガ 08:53)
  - 左手: 裏の和音の根音 (1 拍目に 2 拍)・5 度 (3 拍目)、内声は 3 度・5 度を 2・4 拍目に — 録音の終わりの簡素な手つき
  - **Amen** (76〜80): A7 → D、録音が閉じた和音 (ラ 2・レ 4・ファ# 4) で閉じる。裏はここで消える
- 旋律の音は 12:50:53 の録音から切り出した 1 音 (ファ# 3〜シ 5)、低音は 13:04。表は裏より約 4 dB 大きく (ステムで測って: 表 ×2.2)。音域レ 2〜ミ 5、声なし

```bash
python3 compose_tablet90.py score_tablet89.json bank89/bank.json bank87/bank.json score_tablet90.json && python3 synth.py score_tablet90.json tablet90.wav && python3 video.py score_tablet90.json tablet90.wav tablet90.mp4
```

## 🎹🎵 Requiem BADA — Tablet Sessions XCI · Canzone 08:53 (9/24 08:53 を主題歌に、バックに piano_solo_8x, ロ短調, 4 分 16 秒)

- **主題歌**: 9/24 08:53 の録音 (ロ短調のピアノ、3 分 22 秒) をそのまま、元の速さ・元の高さで (REC、実音)。画面には採譜の音を gain 0 の PF で出す (音は出さない)
- **バック**: piano_solo_8x.mp4 (42 分、調がゆっくり移る ×8 のピアノ) の音声を 90 秒ごとに調で調べ、ロ短調とその近い調が続く **2130〜2386 秒** (ホ短調 → ロ短調 → イ短調 → ト長調) の窓を
  移調せずに敷く (録音と同じロ短調の窓 2160〜2250 秒が主題歌の真ん中に来る)。gain 0.14 で主題歌より約 8 dB 下 (最初 0.35 では主題歌と同じ大きさだった)
- Intro (4 小節、バックだけ) → 主題歌 (4〜54.5 小節) → Coda (55〜64): 主題 ミ・ファ#・シ・ミ・ミ を 4 倍に伸ばし、録音自身から切り出した音で 2 拍ごとに打ち直し — バックは消えていく
- すべてピアノの実音、声なし

```bash
python3 compose_tablet91.py score_tablet86.bank.json bank85/bank.json piano_solo_8x.wav score_tablet91.json && python3 synth.py score_tablet91.json tablet91.wav && python3 video.py score_tablet91.json tablet91.wav tablet91.mp4
```

## 🎼📜 Requiem BADA — Tablet Sessions XCII · Contrapunctus XIV sinfonico (XCI のバックの piano_solo_8x を Contrapunctus XIV の主題にして、管弦楽で, ニ短調, ♩=60, 5 分 52 秒)

XCI でバックに敷いた piano_solo_8x.mp4 (42 分、×8 のピアノ) のロ短調の窓 (2186〜2386 秒) を採譜 (basic-pitch、ONNX) し、その最上声の線から
バッハ『フーガの技法』**Contrapunctus XIV** (未完の三重フーガ) の主題を作って、交響曲の編成で。音はすべて合成の管弦楽 + piano_solo_8x の実音。声なし。

- **主題** (採譜の最上声から。源の音の集合 シ・ファ・ド・ミ・ラ・レ・ソ は +5 するとニ短調の音階にそろうので、+5 してニ短調に):
  - 第 1 主題 (荘重) ← 2186〜2250 秒の最上声 F4·B3·F4·E4·A3·E4·G3·D4 → **シ♭・ミ・シ♭・ラ・レ・ラ・ソ・ファ・レ** (8 拍。源の シ–ファ の三全音が シ♭–ミ に残る)
  - 第 2 主題 (駆け足) ← 2250〜2386 秒の最上声 (イ・ソ・ハの領域) → 8 分音符の 2 小節 ド・ソ・レ・ファ・ミ・レ・ミ・ド・レ・ミ・シ♭・ラ・ソ・ファ・ミ・ド#
  - 第 3 主題 = **B-A-C-H** (シ♭・ラ・ド・シ — バッハ自身の署名、Contrapunctus XIV の第 3 主題そのもの)
- **形式** (88 小節):
  - Prologo (0〜8): piano_solo_8x の実音 (主題を採った 2186 秒から、速さを変えず +5 に移して) — 低弦の レ とティンパニが近づく
  - Sectio I (8〜34): 第 1 主題の 4 声の提示 (弦) → エピソード → 反行形 (オーボエ) → 下属調の入りとストレッタ → 低弦の拡大形 (ホルン) → 属音の保続 → 終止
  - Sectio II (34〜56): 第 2 主題の 4 声の提示 (木管が加わる) → エピソード → 第 1 主題との二重フーガ ×4 → 終止
  - Sectio III (56〜76): B-A-C-H の 4 声の提示 (金管) → 三重フーガ (3 つの主題を同時に、ティンパニ) → 第 1 主題の拡大の上で → 3 度目の重なりの 2 小節目の 2 拍目で
    **楽譜が途切れる** (Contrapunctus XIV の 239 小節目のように。動画はそこで「休止」の表示) → 沈黙
  - Epilogo (76〜88): piano_solo_8x の実音だけが戻って消えていく (2250 秒から、+5 でニ短調に)
- 管弦楽: 弦 5 部 (S/A/T/B → Vn I / Vn II / Va / Vc+Cb) + Fl・Ob・Cl (主題の入りを重ねる) + Hn (和音、拡大形) + Tp・Tb (Sectio III) + Timp。
  和音は主題の音から (harm_from_entries。B-A-C-H の シ♮ のために G7・E7、下属調の入りの ミ♭ のために E♭・Cm を候補に足した)
- video.py: meta の `pause_bar` で「休止」の表示の小節を曲ごとに指定できるように。symphony の色に Vc・Cb (extras) を足した

```bash
python3 compose_tablet92.py piano_solo_8x.wav score_tablet92.json && python3 synth.py score_tablet92.json tablet92.wav && python3 video.py score_tablet92.json tablet92.wav tablet92.mp4
```

## 🎹📜 Requiem BADA — Tablet Sessions XCIII · Contrapunctus XIV sinfonico (Klavier) (XCII を、すべて実音のピアノで弾いているように, ニ短調, ♩=60, 5 分 52 秒)

楽譜・形式・主題は XCII とまったく同じ。管弦楽の音をすべて、録音から切り出したピアノの 1 音 (bank85、9/24 08:53 の音) で弾き直した。

- 弦 5 部 (4 声) → そのままピアノの 4 声 (recsampler: 低音は 1 オクターヴ下の柔らかい音を薄く重ねる)
- 木管・金管 (Fl・Ob・Cl・Hn・Tp・Tb) → ピアノ。弦と同じ高さを同時に重ねていた所 (主題の入りの重ね) は 1 つの鍵盤に (ほとんどがこれで消え、残るのは Fl の 1 オクターヴ上と Hn の和音)。
  ホルンの和音の持続は 2 拍ごとに打ち直すピアノの和音に。ティンパニは外す。低弦の保続 (Cb・Vc) は低いピアノの 1 音に
- 同時に鳴らす音は 7 つまで (4 声は必ず、残りは強い順)
- Prologo / Epilogo の piano_solo_8x の実音はもともとピアノなのでそのまま (全体が管弦楽より小さいので ×0.33 に)

```bash
python3 compose_tablet93.py score_tablet92.json bank85/bank.json score_tablet93.json && python3 synth.py score_tablet93.json tablet93.wav && python3 video.py score_tablet93.json tablet93.wav tablet93.mp4
```

## 🎹🌀 Requiem BADA — Tablet Sessions XCIV · Fuga per augmentationem (Klavier) (XCIII の全音符を 2 倍に伸ばして、フーガを醸す曲に, ニ短調, ♩=60, 11 分 44 秒)

XCIII (piano_solo_8x の主題による Contrapunctus XIV、すべて実音のピアノ) をもとに、**全音符を 2 倍に** (拡大 — 『フーガの技法』Contrapunctus VII "per augmentationem" のように) して、
伸ばしたフーガの上に主題を**元の速さ (×1)** で重ねて、フーガを醸す。声なし (XCIII にも声はない)。

- すべての音の長さと時刻を 2 倍に: 88 小節 → 176 小節 (♩=60 のまま)。4 拍より長くなった音は 2 拍ごとに打ち直す (ピアノなので)。和音・区切り・途切れる所 (148 小節目の 2 拍目) も 2 倍に
- Prologo / Epilogo の piano_solo_8x の実音は速さを変えず、2 倍の長さの窓を流す (Prologo: 2186〜2250 秒 = 主題 I を採った所の全部、Epilogo: 2250〜2346 秒)。Prologo は実音だけ (はじめ重ねていた主題 I ×1 のカノンは消した)
- **フーガを醸す** — 同じ主題の ×2 と ×1 が同時に鳴る拡大カノン (PF extras、`FUGA` の表):

| 所 (XCIII の小節) | 伸ばした (×2) もの | 重ねる ×1 の主題 |
|:--|:--|:--|
| Sectio I 低音の拡大 (27〜31) | 主題 I ×4 (低音) | 主題 II が高く 2 回 |
| Sectio I 属音の保続 (31〜33) | ラ の保続と主題 I ×2 | 主題 I のストレッタ (アルト → ソプラノ → テノール) |
| Sectio II エピソード (42〜44) | エピソード ×2 | B-A-C-H の先ぶれ (ソプラノ、テノール) |
| Sectio III 三重 1 (64〜66) | I + II + B-A-C-H ×2 | 主題 I がソプラノで 2 回 (拡大カノン) |
| Sectio III 拡大の上 (68〜71) | 主題 I ×4 の上の II と B-A-C-H | 主題 II ×2 回 → B-A-C-H |
| Epilogo (78〜84) | piano_solo_8x の実音 | 主題 I がアルトで → 反行形 → 低く消える |

```bash
python3 compose_tablet94.py score_tablet93.json score_tablet94.json && python3 synth.py score_tablet94.json tablet94.wav && python3 video.py score_tablet94.json tablet94.wav tablet94.mp4
```

## 🎹🌀 Requiem BADA — Tablet Sessions XCV · Fuga per augmentationem XVI (Klavier) (XCIV を 16 倍に伸ばして、同じようにフーガを醸す曲に, ニ短調, ♩=60, 15 分 12 秒)

XCIV (11 分 44 秒) をまるごと 16 倍にすると 3 時間 8 分になるので、LXXV と同じく、フーガの主題が入る **核の 3 小節** (12 秒) を 4 つ選び、
それぞれを **3 つの速さで同時に** 鳴らす (メンスーラ・カノン)。声なし (歌声は元からない)。

| 層 | 速さ | 鳴らし方 |
|:--|:--|:--|
| 骨組み (4 声) | ×16 | 3 小節が 48 小節 (3 分 12 秒) に。伸ばした音は 2 拍ごと (低い音は 4 拍ごと) に、息をするようにふくらんで打ち直す |
| 中の層 | ×4 | 3 小節が 12 小節に。48 小節のあいだに 4 回 |
| フーガ | ×1 | XCIV の速さのまま。3 小節鳴って 3 小節休む、を 8 回 — 遠くで (小さく) |

| 楽章 | 核の 3 小節 (XCIV の小節) |
|:--|:--|
| I. Sectio I ×16 | 20〜23 — 主題 I の答唱 (ソプラノ) とアルトの対位 |
| II. Sectio II ×16 | 88〜91 — 主題 I (ソプラノ) + 主題 II (テノール) の二重フーガ |
| III. Sectio III ×16 | 128〜131 — 主題 I + 主題 II + B-A-C-H の三重フーガ、その上の主題 I ×1 (拡大カノン) も 16 倍に |
| IV. 途切れる所 ×16 | 144〜147 — 3 度目の三重の重なり。核の 10 拍目で楽譜が途切れる = 40 小節目で 3 つの層がそろって止まる → 4 小節の沈黙 |

- Prologo (16 小節) / Epilogo (24 小節) は XCIV と同じ piano_solo_8x の実音 (速さは変えず、×16 の骨組みに合わせて小さく)
- すべて 9/24 08:53 の録音から切り出したピアノの 1 音と、piano_solo_8x の実音

```bash
python3 compose_tablet95.py score_tablet94.json score_tablet95.json && python3 synth.py score_tablet95.json tablet95.wav && python3 video.py score_tablet95.json tablet95.wav tablet95.mp4
```

## 🎹🌀 Requiem BADA — Tablet Sessions XCVI · Fuga per augmentationem XVI integra (Klavier) (XCIV をまるごと 16 倍に — 3 時間 8 分、声なし, ニ短調, ♩=60)

XCV は核の 3 小節を 4 つ選んだが、ここでは XCIV (176 小節、11 分 44 秒) の **すべての 3 小節** (59 の窓) を順に、XCV と同じ 3 つの速さ (×16 の骨組み・×4 が 4 回・×1 が 8 回) で同時に鳴らす。
176 小節 × 16 = **2816 小節 = 3 時間 7 分 44 秒**。

- **声を消す**: XCIV の Prologo / Epilogo で流していた piano_solo_8x.mp4 の実音 (声が入っている) をやめ、その採譜 (basic-pitch、+5) をピアノの 1 音で弾いて、同じ 3 つの速さに。
  これで音はすべて 9/24 08:53 の録音から切り出したピアノの 1 音だけ
- 楽譜が途切れる所 (XCIV 146 小節目の 2 拍目) もそのまま 16 倍の所 (2340 小節目) で全部が止まり、沈黙 (4 小節 → 64 小節 = 4 分 16 秒) も 16 倍に
- **長い曲を分割して作る** (`render_long.py`): 192 小節 (12 分 48 秒) ずつ synth.py で合成し (正規化の基準を `fixed_peak` で固定、`no_fade`)、前の区間の残響 7 秒を次の区間の頭に重ねてつなぐ。
  動画も区間ごとに video.py で描き (`bar_offset` / `time_offset` で小節番号と時間は全体のものを表示、`fps` 15)、ffmpeg で連結。送れる大きさ (30 MiB 以下) の部にも分ける

```bash
python3 compose_tablet96.py score_tablet94.json bp_cache/piano_solo_8x_2130_2386.json score_tablet96.json
python3 render_long.py score_tablet96.json out96 192 3      # out96/tablet96.mp4 (全体)、out96/tablet96.m4a (音)、out96/parts/tablet96_NN.mp4 (部)
```

## 🎹🕯🎉 Requiem BADA — Tablet Sessions XCVII · Praeludium, Fuga e Requiem XVI — Natalitia (9/24 08:53 を 16 倍に — 規律的に、洗脳的に、フーガでありレクイエムであり、前奏曲と間奏曲をはさみ、終焉が生誕祭へ, ロ短調 → ロ長調, ♩=60, 56 分 32 秒)

- **骨組み (×16、規律・洗脳)**: 9/24 08:53 の録音 (3 分 22 秒、ロ短調; XCI の主題歌) の採譜 (bank85) を 16 倍に伸ばし、2 拍ごと (低い音は 4 拍ごと) に息をするように打ち直す (♩=60、止まらない)。
  その下で、**録音そのものを速さだけ 16 倍に引き伸ばした音** (librosa の位相ボコーダ、高さは変えない、`rec0853_x16.wav`) が 54 分の霧のように流れる。和音は採譜のまま 16 倍に。録音の頭の無音 2.4 秒は飛ばす
- **形式** (848 小節):

| 所 | 小節 | 中身 |
|:--|:--|:--|
| Praeludium | 0〜48 | 骨組みと霧だけ — 弔鐘ひとつから |
| ×5 [Fuga → Interludium → Requiem] | 48〜688 | **Fuga** (32): 主題 ミ・ファ#・シ・ミ・ミ の 4 声フーガ — 提示 → エピソード → 反行 → ストレッタ → ファ# の保続 → 低音の拡大 (回を重ねるごとに強く、骨組みは下で小さく) ／ **Interludium** (32): 録音を 4 倍に引き伸ばした音が同じ所を 4 倍の速さで通る (メンスーラ・カノン) ／ **Requiem** (64): 弔鐘 → 採譜の和音のコラール (4 拍ごと) と主題の 4 倍の拡大がテノールで 4 回 |
| Finis — 終焉 | 688〜760 | 骨組みが薄れ、霧だけが残り、低い シ の保続へ |
| Natalitia — 生誕祭 | 760〜840 | **ロ長調へ**: 主題のストレッタが 4 声で 2 小節ごとに上へ上へ (24 回) → 拡大 ×2 の頂点、1 拍ごとの鼓動 (ロ長調の和音)、祝鐘、高い ミ・ファ#・シ・ミ・ミ のマントラ。生成された声部の短 3 度・短 6 度・短 7 度は長調に上げる |
| Coda | 840〜848 | ロ長調の和音と祝鐘が残って消える |

- 音はすべて 08:53 の録音から切り出したピアノの 1 音、鐘。声なし。生誕祭の頂点は `fixed_peak` 1.0 でわずかに飽和させて盛り上げる
- **作り直し**: 音源を bank85p (9/28 の歌の音を除いたピアノだけ) に。録音を引き伸ばした「霧」と「4 倍の録音」は声のように聞こえるのでやめ、間奏曲は採譜の同じ所を 4 倍の速さでピアノが通る形に (XCIX と同じ)
- 長いので `render_long.py` で 192 小節ずつ合成・描画してつなぎ、送れる大きさの 3 部に分ける

```bash
ffmpeg -i 20260924_085314.mp3 -ac 1 -ar 44100 rec0853.wav   # 録音 → librosa.effects.time_stretch で rec0853_x16.wav・rec0853_x4.wav
python3 compose_tablet97.py bank85p/bank.json score_tablet97.json && python3 render_long.py score_tablet97.json out97 192 3
```

## 🎹🔔 Requiem BADA — Tablet Sessions XCVIII · Tre in uno (XCVII の 3 つの部を同時に — 上手に共鳴させて、3 分以内に, ロ短調 → ロ長調, ♩=60, 2 分 55 秒)

XCVII (56 分、3 部) を 3 つの層に凝縮して同時に鳴らす (42 小節 = 2 分 48 秒 + 残響 7 秒):

| 層 | 中身 |
|:--|:--|
| 第 1 部の層 (骨組み) | 08:53 の採譜を実速に戻して 160 秒に (録音の 199.8 秒 × 0.8) ピアノで。はじめは録音そのものを同じだけ速めた音 (`rec0853_fast.wav`) を霧のように敷いていたが、位相ボコーダの持続音が 32 秒あたりで「エー」という声のように聞こえたので消した (`FOG = 0`) |
| 第 2 部の層 (Fuga) | 4 小節目から主題 ミ・ファ#・シ・ミ・ミ の 4 声フーガ: 提示 → 反行 → ストレッタ → ファ# の保続 → 拡大 |
| 第 3 部の層 (Natalitia) | 30 小節目から 1 拍ごとの鼓動、祝鐘、高いマントラ。36 小節目から 3 つの層ともロ長調 (短 3 度・短 6 度・短 7 度を上げる)、ロ長調の和音と鐘で閉じる |

- **共鳴**: 3 つの層の和音は録音の採譜の進行 (×0.8) を土台にそろえる。フーガの和音は `harm_fit` で「主題の音を最も多く含み、かつ録音の和音に近いもの」を選ぶ (録音の和音と同じなら加点)。
  鼓動とマントラも、その時の和音の音だけで
- 音はすべて 08:53 のピアノの 1 音と鐘。声なし

```bash
# rec0853_fast.wav: 録音 (頭の 2.4 秒を飛ばして) を librosa.effects.time_stretch で 160 秒に
python3 compose_tablet98.py bank85p/bank.json rec0853_fast.wav score_tablet98.json && python3 synth.py score_tablet98.json tablet98.wav && python3 video.py score_tablet98.json tablet98.wav tablet98.mp4
```

## 🎹🕯🎉 Requiem BADA — Tablet Sessions XCIX · Praeludium, Fuga e Requiem XVI — Natalitia (08:09) (9/23 08:09 を 16 倍に — 規律的に、洗脳的に、フーガでありレクイエムであり、前奏曲と間奏曲をはさみ、終焉が生誕祭へ, ホ短調 → ホ長調, ♩=60, 56 分 32 秒)

XCVII と同じ設計を、9/23 08:09 の録音 (3 分 37 秒、ホ短調) で。主題は採譜の最上声から **ソ・ファ#・ソ・シ・ミ** (8 拍)。

- XCVII との違い: 録音そのものを引き伸ばした「霧」と「4 倍の録音」は、位相ボコーダの持続音が声のように聞こえるので使わない。間奏曲は **採譜の同じ所を 4 倍の速さでピアノが通る** (骨組み ×16 とのメンスーラ・カノン)。
  音はすべて 08:09 の録音から切り出したピアノの 1 音 (bank85) と鐘。声なし
- 形式は XCVII と同じ 848 小節 (Praeludium 48 → ×5 [Fuga 32 → Interludium 32 → Requiem 64] → Finis 72 → Natalitia 80 → Coda 8)。生誕祭は **ホ長調** (短 3 度・短 6 度・短 7 度を上げる)。
  録音の終わりの 25 秒は骨組みには入らず、生誕祭に変わる

```bash
python3 compose_tablet99.py bank85p/bank.json score_tablet99.json && python3 render_long.py score_tablet99.json out99 192 3
```

## 🎹🔔 Requiem BADA — Tablet Sessions C · Tre in uno (08:09) (XCIX の 3 つの部を同時に — 上手に共鳴させて、3 分以内に, ホ短調 → ホ長調, ♩=60, 2 分 55 秒)

XCVIII と同じ設計を 08:09 で: 第 1 部の層 = 採譜を実速に戻して 160 秒に (録音の 215 秒 × 0.744)、第 2 部の層 = 主題 ソ・ファ#・ソ・シ・ミ の 4 声フーガ (和音は録音の進行に寄せて選ぶ)、
第 3 部の層 = 30 小節目から鼓動・祝鐘・マントラ、36 小節目から 3 つの層ともホ長調。音はすべて 08:09 のピアノの 1 音と鐘。声なし

```bash
python3 compose_tablet100.py bank85p/bank.json score_tablet100.json && python3 synth.py score_tablet100.json tablet100.wav && python3 video.py score_tablet100.json tablet100.wav tablet100.mp4
```

## 🎹 音源の注意 — bank85p (bank85 から 9/28 の「歌」の録音の音を除いたピアノだけの音源)

bank85 には 9/28 06:42・17:46 (歌の録音) から切り出した低い音 (40〜50) が入っていて、`sampler_tone` は要る高さにいちばん近い音を (録音をまたいで) 選ぶので、
低い保続音・鼓動の低いオクターヴ・バス声部がその歌の音になり、XCVIII・C で「喘ぎ声」のように聞こえた。
bank85p = bank85 の samples から rid が 20260928 のものを除いたもの (83 音、9 本のピアノの録音)。XCVIII・C・XCIX はこれで作り直した。

```bash
python3 -c "import json; b=json.load(open('bank85/bank.json')); b['samples']=[s for s in b['samples'] if not s['rid'].startswith('20260928')]; json.dump(b, open('bank85p/bank.json','w'))"
```

## 🎹🎵🔔 Requiem BADA — Tablet Sessions CI · Canzone tre in uno 08:53 (XCVII の 3 つの部を同時に融合して裏に、9/24 08:53 の録音そのものを表に, ロ短調 → ロ長調, ♩=60, 4 分 15 秒)

- **表**: 9/24 08:53 の録音 (3 分 22 秒、ピアノの実音) を 2 小節目から、元の速さ・元の高さで、加工なし (引き伸ばしも速めもしない — 加工した音が声のように聞こえたため)
- **裏** (XCVII の 3 つの部を 3 つの層に、録音の実速に合わせて): 第 1 部 = 採譜の骨組みを小さく (2 拍ごとの息をする打ち直し) ／ 第 2 部 = 主題 ミ・ファ#・シ・ミ・ミ の 4 声フーガ (6〜36 小節、和音は録音のその時の和音に寄せて選ぶ `harm_fit`) ／
  第 3 部 = 40 小節目から 1 拍ごとの鼓動・祝鐘・高いマントラ、録音が終わる 53 小節目からロ長調の生誕祭 (ストレッタ、拡大、頂点) → Coda
- 音源は bank85p (ピアノだけ)。声なし。62 小節

```bash
python3 compose_tablet101.py bank85p/bank.json rec0853.wav score_tablet101.json && python3 synth.py score_tablet101.json tablet101.wav && python3 video.py score_tablet101.json tablet101.wav tablet101.mp4
```

## 🎹🎵🔔 Requiem BADA — Tablet Sessions CII · Canzone tre in uno 08:09 (XCIX / C の 3 つの部を同時に融合して裏に、9/23 08:09 の録音そのものを表に, ホ短調 → ホ長調, ♩=60, 4 分 31 秒)

CI と同じ作りを 08:09 で: 表 = 9/23 08:09 の録音 (3 分 37 秒) を 2 小節目から加工なしで ／ 裏 = 採譜の骨組み (小さく) + 主題 ソ・ファ#・ソ・シ・ミ の 4 声フーガ (和音は録音のその時の和音に寄せる) + 40 小節目から鼓動・祝鐘・マントラ ／
録音が終わる 57 小節目からホ長調の生誕祭 → Coda。音源は bank85p (ピアノだけ)。声なし。66 小節

```bash
python3 compose_tablet102.py bank85p/bank.json rec0809.wav score_tablet102.json && python3 synth.py score_tablet102.json tablet102.wav && python3 video.py score_tablet102.json tablet102.wav tablet102.mp4
```

## 🎹🎵📜 Requiem BADA — Tablet Sessions CIII · Canzone 08:53 sopra Contrapunctus (XCVI の 3 つの層を同時に融合してバックに、9/24 08:53 の録音そのものを表に, ロ短調, ♩=60, 4 分 7 秒)

- **表**: 9/24 08:53 の録音 (3 分 22 秒) を 2 小節目から、元の速さ・元の高さで、加工なし
- **裏** (XCVI = piano_solo_8x の主題による Contrapunctus XIV の ×16・×4・×1 の層を、ロ短調 (−3) に移して録音の実速に合わせる):
  ×16 の層 = 第 1 主題 (ソ・ド#・ソ・ファ#・シ・ファ#・ミ・レ・シ) ×4 を低く 2 拍ごとに息をするように打ち直す (8 小節ごとに 6 回) ／ ×4 の層 = 第 2 主題 ×4 と B-A-C-H ×4 (ロ短調では ソ・ファ#・ラ・ソ#) が交互に内声で小さく ／
  ×1 の層 = 4 声のフーガ: 第 1 主題の提示 → 第 2 主題の提示 → 反行 → B-A-C-H の提示 → ストレッタ → 二重 → ファ# の保続 → 低音の拡大 (和音は録音のその時の和音に寄せて選ぶ `harm_fit`)
- 録音が終わる 53 小節目から三重フーガ → 58 小節目の 2 拍目で楽譜が途切れる (Contrapunctus XIV のように) → 沈黙
- 音源は bank85p (9/28 の歌の音を除いたピアノだけ)、鐘。声なし。60 小節

```bash
python3 compose_tablet103.py bank85p/bank.json rec0853.wav score_tablet103.json && python3 synth.py score_tablet103.json tablet103.wav && python3 video.py score_tablet103.json tablet103.wav tablet103.mp4
```

## 🎹🌸📜 Requiem BADA — Tablet Sessions CIV · Fiore e Fuga 9/23 (9/23 の 08:06・08:09 を主題曲に、LXXXVI (Fiore dolce) と LXXXIX (Requiem e Fuga) の作りで融合 — 声を消して, 変ロ短調 → ホ短調 → ホ長調, ♩=60, 5 分 11 秒)

- **声を消す**: 9/23 の録音の実音は使わず、採譜 (bank85) とピアノだけの音源 (bank85p) で。主題は採譜の最上声から — 08:06: ファ・ミ♭・ファ・ソ♭・ラ・シ♭・ド・シ♭ (変ロ短調)、08:09: ソ・ファ#・ソ・シ・ミ (ホ短調)
- I. Fiore dolce 08:06 (0〜24): LXXXVI の歌う形 — 08:06 の採譜の旋律を実速で、左手は根音と 8 分音符で揺れる分散和音 (Sweet Revenge の手つき)、和音は採譜のまま
- II. Requiem 08:06 (24〜40): LXXXIX の形 — 弔鐘 → 主題を 4 倍に伸ばして 2 拍ごとに息をするように (2 回)、和音のコラール
- III. Fuga 08:09 (40〜56, ホ短調): 4 声フーガ — 提示 → 反行 → ストレッタ
- IV. Fusione (56〜72): 08:06 の主題をホ短調に移して (+6: シ・ラ・シ・ド・レ#・ミ・ファ#・ミ) 2 倍に伸ばした低音の上で、08:09 の主題のストレッタ (4 声)、Flower の 4 度の和音
- V. Amen (72〜76): ホ長調の和音と鐘

```bash
python3 compose_tablet104.py bank85p/bank.json score_tablet104.json && python3 synth.py score_tablet104.json tablet104.wav && python3 video.py score_tablet104.json tablet104.wav tablet104.mp4
```

## 🎹🌀 Requiem BADA — Tablet Sessions CV · Fiore e Fuga 9/23 per augmentationem XVI (CIV を 16 倍に伸ばして、同じようにフーガを醸す曲に, ♩=60, 1 時間 21 分 4 秒)

CIV (76 小節) をまるごと 16 倍に — XCVI と同じく、**すべての 3 小節** (26 の窓) を順に 3 つの速さで同時に鳴らす (`compose_tablet105.py` は楽譜を受け取る汎用の 16 倍化):

| 層 | 速さ | 鳴らし方 |
|:--|:--|:--|
| 骨組み | ×16 | 3 小節が 48 小節に。4 声も、旋律・左手・層のピアノも、2 拍ごと (低い音は 4 拍ごと) に息をするように打ち直す |
| 中の層 | ×4 | 48 小節のあいだに 4 回 |
| フーガ | ×1 | CIV の速さのまま。3 小節鳴って 3 小節休む、を 8 回 — 遠くで |

- 鐘は ×16 の位置にひとつずつ。和音・区切りも 16 倍に。76 × 16 = 1216 小節。全体の大きさは `fixed_peak` 0.35 で正規化 (CIV の層は小さい音が多いので)
- 音源は bank85p (ピアノだけ)。声なし。`render_long.py` で 192 小節ずつ合成・描画してつなぎ、4 部に分ける

```bash
python3 compose_tablet105.py score_tablet104.json score_tablet105.json && python3 render_long.py score_tablet105.json out105 192 3
```

## 🎹🎵🌀 Requiem BADA — Tablet Sessions CVI · Canzone 9/23 tre in uno (CV の 3 つの層を同時に融合して、9/23 の 2 本の録音を表に — 融合した層も表に, 変ロ短調 → ホ短調 → ホ長調, ♩=60, 7 分 27 秒)

- **表 1** (0〜50): 9/23 08:06 の録音 (3 分 3 秒、実音、加工なし) を 2 小節目から ／ **表 2** (50〜106): 9/23 08:09 の録音 (3 分 37 秒) を 50 小節目から
- 同じ高さで (表として) CV = CIV の 3 つの層を録音の実速に合わせて融合: ×16 の層 = 主題を 16 倍 (後半は ×8・×4 も) に伸ばして低く 2 拍ごとに息をする ／ ×4 の層 = 主題 ×4 がテノールで 8 小節ごと ／
  ×1 の層 = 08:06 のフガート (提示 → 反行 → ストレッタ → 拡大)、08:09 の 4 声フーガ (提示 → 反行 → ストレッタ) → Fusione (08:06 ×2 の低音 + 08:09 のストレッタ)。和音は録音のその時の和音に寄せて選ぶ (`harm_fit`)
- Fiore の左手 (8 分音符の分散和音、前半) と Flower の 4 度の和音 (後半) も録音の和音で。Amen (106〜110) はホ長調の和音と鐘
- 録音にピアノの音のない所で鳴る音がないか採譜と照らして調べた (−38 dB 以上の区間なし)。音源は bank85p (ピアノだけ)。声なし

```bash
python3 compose_tablet106.py bank85p/bank.json rec0806.wav rec0809.wav score_tablet106.json && python3 synth.py score_tablet106.json tablet106.wav && python3 video.py score_tablet106.json tablet106.wav tablet106.mp4
```

## 🎹🌀 Requiem BADA — Tablet Sessions CVII · Canzone 9/23 tre in uno XVI (CVI を 16 倍に伸ばして、同じようにフーガを醸す曲に, ♩=60, 1 時間 57 分 20 秒)

CVI (110 小節) をまるごと 16 倍に — `compose_tablet105.py` (汎用の 16 倍化) に、**録音の実音をその採譜のピアノに置き換える** 引数 (bank85p) を足して。
録音は 16 倍には伸ばせない (引き伸ばした音は声のように聞こえる) ので、08:06・08:09 の採譜の音を表の大きさ (`REC_G` 1.6) で ×16・×4・×1 の 3 つの速さに。
ほかは CV と同じ (3 小節の窓ごとに ×16 の骨組み・×4 が 4 回・×1 が 8 回)。110 × 16 = 1760 小節。`fixed_peak` 0.8。音源は bank85p。声なし

```bash
python3 compose_tablet105.py score_tablet106.json score_tablet107.json bank85p/bank.json && python3 render_long.py score_tablet107.json out107 192 3
```

## 🎹🌀 Requiem BADA — Vox · Fuga senza voce (声のないフーガ — Vox から歌声を消して、フーガの雰囲気を醸し出す曲に, イ短調, ♩=60, 4 分 47 秒)

Vox (`compose_vox.py`) の調・主題 (歌声の伸ばした音から作った 8 拍の主題)・鼓動・持続音・オスティナート・B-A-D-A はそのまま、
**歌声のフレーズ (REC) と歌声のサンプラー (VOX) をすべて外し**、4 声はすべて 9/24 のピアノ録音の 1 音に。曲全体が主題のフーガになる:
Introitus (主題がバス → テノールと 1 声ずつ) → Kyrie (4 声の提示) → Mix (ピアノ録音 11:23 の実音の上で主題の拡大 ×2) → Fuga (提示 → 反行 → ストレッタ → 拡大の上でストレッタ)
→ Sanctus (オスティナートの上で主題と反行が交互に) → Agnus Dei (B-A-D-A に主題がソプラノで) → Lux aeterna (拡大 ×2 → 長調の和音)。70 小節。`compose_voxfuga.py`

```bash
python3 compose_voxfuga.py bank6/bank.json vbank/bank.json score_voxfuga.json && python3 synth.py score_voxfuga.json voxfuga.wav && python3 video.py score_voxfuga.json voxfuga.wav voxfuga.mp4
```

## 🎹🌀 Requiem BADA — Vox · Fuga senza voce XVI (Fuga senza voce を 16 倍に伸ばして、同じようにフーガを醸す曲に, イ短調, ♩=60, 1 時間 14 分 40 秒)

Fuga senza voce (70 小節) をまるごと 16 倍に (`compose_tablet105.py`、CV・CVII と同じ 3 つの速さの重ね)。70 × 16 = 1120 小節。
- 鼓動 (`PK`)・オスティナート (`OS`)・持続音 (`DN`) もピアノの 1 音として ×16・×4・×1 に (4 声に合わせて 0.3 倍に)。Mix のピアノ録音 11:23 の実音は採譜のピアノに (0.45 倍)
- `equalize`: 声部の少ない曲なので、8 小節ごとの音の量 (音量² × 長さ) をそろえる (0.5〜1.8 倍、隣の区画となめらかに)。bank6 の低い音のサンプルは 1 音で +16 dB ほど大きいので、48 より低い音の dyn をまず 0.35 倍に

```bash
python3 compose_tablet105.py score_voxfuga.json score_voxfuga16.json bank6/bank.json && python3 render_long.py score_voxfuga16.json out_voxfuga16 192 3
```

## 🎹🌸 Requiem BADA — Tablet Sessions CVIII · Fiore dolce senza sospiri (LXXXV から喘ぎ声を消して, ホ短調, 3 分 58 秒)

- **喘ぎ声の正体**: 音源の 1 音 (bank85 / bank85p) のうち 83 音中 27 音が、立ち上がりが遅く (山まで 0.2〜0.8 秒) 減衰せずにふくらむ音だった
  (ペダルの響き・うなり・声の混じった音を「1 音」として切り出したもの)。`synth.py` はこれを持続部のループで伸ばすので、息を吸うように聞こえる
- **直したこと**:
  - `clean_bank.py`: 各 1 音の立ち上がり (山までの時間) と減衰 (0.1〜0.3 秒 → 0.6〜1.0 秒) を測り、立ち上がり 0.12 秒以内でふくらまない音だけを残す (bank85q: 56 音)。
    採譜 (旋律を採る表) は `--recordings=` で bank85 から
  - `piano_decay` 2.2 秒: 長い音もピアノのように自然に減衰させる (ループで伸ばした持続音を残さない)
  - 録音そのもの (LXXXV の Intro の 11:21 の実音) は使わない (LXXXVI と同じ)。曲 (旋律・和音・形式) は LXXXV・LXXXVI と同じ (`compose_tablet86.build`)
- 確かめ: 各音がどの 1 音で鳴るかを synth と同じ規則で数えると、LXXXVI は 641 音中 348 音がふくらむ音で鳴っていた。CVIII は 0

```bash
python3 clean_bank.py bank85p/bank.json bank85q.json --recordings=bank85/bank.json
python3 compose_tablet108.py bank85q.json score_tablet108.json && python3 synth.py score_tablet108.json tablet108.wav && python3 video.py score_tablet108.json tablet108.wav tablet108.mp4
```

## 🎹🎵🔔 Requiem BADA — Tablet Sessions CIX · Canzone tre in uno 08:09 senza sospiri (CII から喘ぎ声を消して — 提出された 9/29 の録音の 1 音で, ホ短調 → ホ長調, ♩=60, 4 分 31 秒)

曲は CII と同じ (`compose_tablet102.build`; 4 つ目の引数で裏の層の音源の録音を選べるようにした)。消したもの:
- **裏の層の 1 音**: CII では 2087 の音のうち 566 がふくらむ音 (息のように聞こえる) で鳴っていた。`clean_bank.py` で外した表 bank109 (bank85p + 9/29 15:12・15:16 の 1 音、103 音 → 68 音) で、
  提出された 9/29 15:16 の音 (立ち上がりの速い 11 音) を優先して鳴らす (849 音がそれ、残りは 13:04・12:46 の音)。ふくらむ音で鳴る音は 0
- **表の録音 (08:09)**: `dip_breath.py` — 1〜4 kHz が調波でなく平らなノイズになる 0.5 秒 (息のような所、7 か所・計 5 秒) を見つけ、その間だけ 1〜6 kHz を 12 dB 下げる。ほかは加工なし
- 9/29 15:12・15:16 の録音そのものにも同じ検出をかけた (平らなノイズの 0.5 秒は 3 か所と 2 か所、ピアノの音のない所で鳴る音はなし)

```bash
python3 clean_bank.py bank_merged.json bank109.json     # bank85p + bank82 の 9/29 の 1 音
python3 dip_breath.py rec0809.wav rec0809_clean.wav
python3 compose_tablet109.py bank109.json rec0809_clean.wav score_tablet109.json && python3 synth.py score_tablet109.json tablet109.wav && python3 video.py score_tablet109.json tablet109.wav tablet109.mp4
```

## 🎹🔔 Requiem BADA — Tablet Sessions C · Tre in uno (08:09) senza sospiri (C から息のような音を消して, ホ短調 → ホ長調, ♩=60, 2 分 55 秒)

曲は C のまま。音源を bank109 (立ち上がりが速く減衰する 1 音だけ、`clean_bank.py`) に替えた。C では 1424 の音のうち 402 がふくらむ音で鳴っていた → 0

```bash
python3 compose_tablet100.py bank109.json score_tablet100q.json   # meta の題は senza sospiri に
```

## 🎹🎵🔔 Requiem BADA — Tablet Sessions CX · Canzone 9/23 e 9/24 tre in uno senza sospiri (C の作りで、9/23 08:09 と 9/24 08:53 の録音 (息の所を下げて) を表に融合, ホ短調 → ロ短調 → ロ長調, ♩=60, 8 分 3 秒)

- **表 1** (2〜57 小節): 9/23 08:09 の録音 ／ **表 2** (60〜110 小節): 9/24 08:53 の録音 — どちらも `dip_breath.py` で息のような所 (08:09 は 7 か所、08:53 は 2 か所) だけ 1〜6 kHz を 12 dB 下げ、ほかは加工なし
- **裏** (C / CI / CII の 3 つの層を、それぞれの録音の実速に合わせて): 第 1 部 = 採譜の骨組みを小さく ／ 第 2 部 = 08:09 の主題 (ホ短調)・08:53 の主題 (ロ短調) の 4 声フーガ (提示 → 反行 → ストレッタ → 拡大、和音は録音のその時の和音に寄せる `harm_fit`) ／
  第 3 部 = 録音の終わりが近づくと鼓動・祝鐘・高いマントラ。08:53 が終わる 111 小節目からロ長調の Natalitia (2 つの主題のストレッタ、拡大) → Coda。119 小節
- 音源は bank109。声なし。`compose_tablet110.py`

```bash
python3 dip_breath.py rec0809.wav rec0809_clean.wav && python3 dip_breath.py rec0853.wav rec0853_clean.wav
python3 compose_tablet110.py bank109.json rec0809_clean.wav rec0853_clean.wav score_tablet110.json && python3 synth.py score_tablet110.json tablet110.wav && python3 video.py score_tablet110.json tablet110.wav tablet110.mp4
```

## 🎹🎵🔔 Requiem BADA — Tablet Sessions CXI · Canzone 9/24 quattro in uno senza sospiri (CI に 9/24 の録音を融合して — 息のような音を消して, ヘ短調 → ロ短調 → ヘ長調 → ロ短調 → ロ長調, ♩=60, 12 分 27 秒)

- **表**: 9/24 のピアノの録音 4 本をそのまま順に — 08:49 (3 分 33 秒、ヘ短調、3 小節目から) → 08:53 (3 分 22 秒、ロ短調; CI の表、59 小節目から) → 11:18 (2 分 36 秒、ヘ長調、112 小節目から) → 11:23 (1 分 31 秒、ロ短調、154 小節目から)。
  それぞれ `dip_breath.py` で息のような所 (7・2・2・4 か所) だけ 1〜6 kHz を 12 dB 下げ、ほかは加工なし。11:21 は声・シンセの混じった録音でピアノの音と分けられないので使わない
- **裏** (CI の 3 つの層を、それぞれの録音の実速に合わせて): 第 1 部 = 採譜の骨組みを小さく ／ 第 2 部 = 各録音の主題の 4 声フーガ — 08:53 は CI の主題 ミ・ファ#・シ・ミ・ミ、ほかは採譜の最上声から作った 8 拍の主題 (`compose_tablet.make_subject`、長調の 11:18 は平行短調で)。
  提示 → 反行 → ストレッタ → 拡大 (短い 11:23 は提示 → ストレッタ)。和音は録音のその時の和音に寄せる `harm_fit` ／ 第 3 部 = 各録音の終わりが近づくと鼓動・祝鐘・高いマントラ
- 11:23 が終わる 178 小節目からロ長調の Natalitia (08:53 と 11:23 の主題のストレッタ、拡大) → Coda。185 小節。音源は bank109。声なし。mp4 は 960×540 に縮めて 30 MiB 以内に
- **マントラと鐘も消した版** (`--senza-mantra-campane`): 第 3 部の層は 1 拍ごとの鼓動だけ、弔鐘・祝鐘・Coda の鐘もなし。題は「… senza sospiri, mantra e campane」

```bash
for r in 20260924_084937 20260924_085314 20260924_111846 20260924_112313; do python3 dip_breath.py $r.wav wavs/${r}_clean.wav; done
python3 compose_tablet111.py bank109.json wavs score_tablet111.json && python3 synth.py score_tablet111.json tablet111.wav && python3 video.py score_tablet111.json tablet111.wav tablet111.mp4
python3 compose_tablet111.py bank109.json wavs score_tablet111b.json --senza-mantra-campane   # マントラと鐘も消して
```

## 🎹🎛️ Requiem BADA — Tablet Sessions CXII · Praeludium, Interludium e Fuga 10/03 (LXXXIX をベースに、10/03 13:19 の音を共鳴のシンセサイザーに、13:22・13:24・13:27 の実音をメロディーに, 変ロ短調 → 変ロ長調, ♩=60, 6 分 47 秒)

- **ベース (裏)**: LXXXIX の楽譜 (ニ短調 96 小節) を変ロ短調 (−4) に移して 2 小節目から全部 — 伸ばした主題・2 つのフーガ・ストレッタ・Amen。cp14_x4 の音声は使わない。4 声 ×0.45、ピアノ ×0.4 (表の録音より約 9 dB 下)
- **共鳴のシンセサイザー**: 10/03 13:19 の録音から切り出した 8 音 (rid `VOXRS` — 減衰させず、持続部をループで伸ばす) で、その時の和音 (根音・5 度・3 度 + 低い根音) を鳴らし続ける。和音は表の録音の採譜から (録音のない所は LXXXIX の和音)
- **メロディー (表)**: 10/03 の録音の実音 (すべて変ロ短調; `dip_breath.py` で息のような所だけ下げて、ほかは加工なし) —
  Praeludium: 13:22 (1 分 40 秒) を 2 小節目から → Interludium: 13:24 (2 分 16 秒) を 29 小節目から → Fuga: 13:27 (1 分 43 秒) を 65 小節目から、その採譜の最上声から作った 8 拍の主題 (シ♭・ド#・ファ・シ♭・ミ♭・ファ・ラ・ファ・ミ♭・シ♭) の 4 声フーガを裏で (提示 → 反行 → ストレッタ → 拡大、和音は録音のその時の和音に寄せる `harm_fit`)
- **締めくくり**: 録音が終わる 93 小節目から主題が変ロ長調で 4 声のストレッタに — 裏の LXXXIX の Amen と重なって、変ロ長調の和音で閉じる。100 小節
- 音源: フーガの 4 声は 13:24・13:22 のピアノの 1 音 (立ち上がりが速く減衰するもの) + bank109、共鳴は 13:19 の音。音量はステムで測って (同じ基準で正規化、`fixed_peak`): 表 −20 dB、裏 −28〜−34、共鳴 −27、フーガ −21。声なし

```bash
python3 build_sampler.py bank112 20261003_131932.wav 20261003_132245.wav 20261003_132431.wav 20261003_132703.wav
for r in 132245 132431 132703; do python3 dip_breath.py 20261003_$r.wav src/20261003_${r}_clean.wav; done
python3 compose_tablet112.py bank112/bank.json bank109.json score_tablet89.json src score_tablet112.json && python3 synth.py score_tablet112.json tablet112.wav && python3 video.py score_tablet112.json tablet112.wav tablet112.mp4
```

## 🎹⛪ Requiem BADA — Tablet Sessions CXIII · Requiem 10/03 sopra un tema (CXII に大黒柱の主題を決めて — 洗脳的でレクイエムのような主題のメロディーで書き換え, 変ロ短調 → 変ロ長調, ♩=60, 6 分 47 秒)

- **大黒柱の主題** (8 拍): ラ♭・レ♭・ミ♭・レ♭・ミ♭・レ♭・ド・シ♭ — 10/03 の 3 本の採譜の最上声で繰り返し現れる節を数えると (n-gram)、ソ#・ド#・レ#・ド#・レ#・ド# が 13:24 (109 秒〜) と 13:27 (33 秒〜) の両方にあった。
  それを主音に下りて終わるように整えた (レ♭ と ミ♭ のあいだを揺れ続けて、最後にド → シ♭ へ沈む)
- **メロディー** (表、13:24 のピアノの 1 音): Praeludium (0〜28) = 主題を 2 倍に伸ばしてアルトが 7 回唱える (2 回目からテノールがオクターヴ下、5 回目からソプラノがオクターヴ上; 和音は主題に寄せる) →
  Interludium (29〜64) = 主題が裏の和音 (13:24 の採譜) に 2 小節ごとにいちばん合う移調で置かれていくシャコンヌ (`best_tr`、テノールは 2 倍、ソプラノは転回) → Fuga (65〜92) = 主題の 4 声フーガ (提示 → 反行 → ストレッタ → 拡大) → 締めくくり (93〜100) = ストレッタ (変ロ長調) と LXXXIX の Amen
- **洗脳的**: 13:04 の低い音で 1 拍ごとの鼓動が最後まで止まらない。同じ主題だけが回り続ける
- **裏**: CXII と同じ LXXXIX (−4、小さく) と 13:19 の音の共鳴。CXII で表だった 13:22・13:24・13:27 の録音の実音は小さく裏に (0.18)。音量 (ステム、同じ基準): 主題 −23〜−16 dB、録音 −30、LXXXIX −29〜−36、共鳴 −28、鼓動 −31。声なし。`compose_tablet113.py` (CXII の関数を使う)

```bash
python3 compose_tablet113.py bank112/bank.json bank109.json score_tablet89.json src score_tablet113.json && python3 synth.py score_tablet113.json tablet113.wav && python3 video.py score_tablet113.json tablet113.wav tablet113.mp4
```

## 🎹⛪ Requiem BADA — Tablet Sessions CXIV · Requiem 10/03 sopra due temi (CXIII に、3 分目あたりの節を第 2 の主題として加えて, 変ロ短調 → 変ロ長調, ♩=60, 6 分 47 秒)

- **3 分目の主題** (8 拍、ニ短調): ミ・シ・ド・ミ・レ・ド — 曲の 3 分目あたり (13:24 の録音の 55〜68 秒、ニ短調・ヘ長調に傾く所: Dm → Fmaj7 → Esus4 → Am → Bsus4 → Dm) の最上声そのまま
- 大黒柱の主題 (ラ♭・レ♭・ミ♭・レ♭・ミ♭・レ♭・ド・シ♭) との 2 つの主題で: Praeludium = 6 回目から 3 分目の主題 ×2 がソプラノに ／ Interludium = ソプラノが 3 分目の主題 (和音に合う移調) と転回を交互に、
  **3 分目 (43〜50 小節) では 3 分目の主題が録音と同じ高さでそのまま歌う** (裏の和音がその時の録音の和音なので) ／ Fuga = 二重フーガ (大黒柱の提示 → 3 分目の主題の提示、反行と重ねて → ストレッタ → 拡大の上で 3 分目の主題) ／ 締めくくり = ストレッタ (変ロ長調) と 3 分目の主題、LXXXIX の Amen
- ほかは CXIII と同じ (LXXXIX のベース、13:19 の共鳴、録音を小さく裏に、1 拍ごとの鼓動)。`compose_tablet114.py`

```bash
python3 compose_tablet114.py bank112/bank.json bank109.json score_tablet89.json src score_tablet114.json && python3 synth.py score_tablet114.json tablet114.wav && python3 video.py score_tablet114.json tablet114.wav tablet114.mp4
```

## 🎹🌀 Requiem BADA — Tablet Sessions CXV · Requiem 10/03 sopra due temi XVI (CXIV を 16 倍に伸ばして、同じようにフーガを醸す曲に, 変ロ短調 → 変ロ長調, ♩=60, 1 時間 46 分 40 秒)

CXIV (100 小節) をまるごと 16 倍に (`compose_tablet105.py`)。100 × 16 = 1600 小節。
- 裏 (LXXXIX) の音 (`role: base`) は 4 声の大きさにせず、小さいピアノの層 (PF) として 16 倍に。録音 (13:22・13:24・13:27、裏に小さく) は採譜のピアノに (元の gain に比例)。共鳴 (13:19 の音、VOXRS) と鼓動もそのまま 16 倍に
- 要所 4 か所を短く合成して測った音量は −19〜−27 dB で均一。`fixed_peak` 0.8

```bash
python3 compose_tablet105.py score_tablet114.json score_tablet115.json bank112/bank.json && python3 render_long.py score_tablet115.json out115 192 3
```

## 🎹🎵 Requiem BADA — Tablet Sessions CXVI · Canzone 10/03 sopra late_bach_fuga_8x (いつも通りに: 10/03 13:24・13:27 を主題歌に、バックに late_bach_fuga_8x, 変ロ短調, ♩=60, 5 分 15 秒)

- **主題歌**: 10/03 13:24 (2 分 16 秒、5 小節目から) → 13:27 (1 分 43 秒、41 小節目から) の録音をそのまま、元の速さ・元の高さで (`dip_breath.py` で息のような所だけ下げて)
- **バック**: late_bach_fuga_8x.mp4 (29 分 23 秒、×8 のピアノ) の音声を 60 秒ごとに調で調べると全体がニ短調 (相関 0.63〜0.93) — 主題歌は変ロ短調なので、ニ短調がいちばん濃い 1260 秒からの窓を
  テープのように −4 (速さ 0.79 倍 = ×10 のピアノに) して敷く。ステムで測って主題歌より約 7 dB 下 (gain 0.3)。Coda で消えていく
- **裏の層**: 採譜の骨組みを小さく ／ 13:27 のあいだは、その採譜から作った主題 (シ♭・ド#・ファ・シ♭・ミ♭・ファ・ラ・ファ・ミ♭・シ♭) の 4 声フーガ (提示 → 反行 → ストレッタ → 拡大、和音は録音のその時の和音に寄せる `harm_fit`)
- **Coda** (68〜77): 主題を 4 倍に伸ばして、13:27 自身の音で 2 拍ごとに打ち直す (XCI と同じ)。音源は CXII と同じ。声なし。`compose_tablet116.py` (CXII の関数を使う)

```bash
ffmpeg -i late_bach_fuga_8x.mp4 -vn -ac 1 -ar 44100 src/late_bach_fuga_8x.wav
python3 compose_tablet116.py bank112/bank.json bank109.json score_tablet89.json src score_tablet116.json && python3 synth.py score_tablet116.json tablet116.wav && python3 video.py score_tablet116.json tablet116.wav tablet116.mp4
```

## 🎹🌙 Requiem BADA — Tablet Sessions CXVII · Ninna nanna 10/03 (眠りへの曲 — CXVI・CXI・requiem・LXXXVI・LXXXIX の材料で、実音のピアノを主体に、鐘なし, 変ロ短調 → ヘ長調 → ヘ短調 → 変ロ長調, ♩=60 → 44, 12 分 59 秒)

眠りの 4 段階 (テンポは後半で 60 → 44 へゆっくり落ち、鼓動も一緒に遅くなる):
| 段階 | 小節 | 実音のピアノ (表) | 重ねるもの |
|---|---|---|---|
| I. Rilassamento くつろぎ | 0〜38 | 10/03 13:24 (変ロ短調) | 大黒柱の主題 ×2 をアルトが静かに、LXXXVI の Sweet の旋律 (+6 で変ロ短調に) が小さく、13:19 の音の共鳴、♩=60 の鼓動 |
| II. Calore 暖まり | 38〜80 | 9/24 11:18 (ヘ長調 — 暖かい) | 主題が和音に合う移調で (長調の響き、`best_tr`)、共鳴は 3 度を重ねて暖かく |
| III. Raffreddamento 冷え | 80〜136 | 9/24 08:49 (ヘ短調)、♩=60 → 50 | LXXXVI の Flower の旋律 (+1 でヘ短調の五音音階に)、主題は 4 倍に伸びてアルト → テノール → バスと下りる、共鳴は 1 オクターヴ下、LXXXIX の I. Requiem の伸ばした主題 (−4) が遠くで |
| IV. Sonno 眠り | 136〜176 | 10/03 13:27 を半分の大きさで、♩=50 → 44 | late_bach_fuga_8x (−4、×10) が遠くで、主題は 8 倍に低く、鼓動は 2 拍に 1 つになって消える。最後の 8 小節は変ロ長調の共鳴と B-A-D-A (requiem の主題) だけが静かに消える |

- 私の周波数帯: 録音の音域 (ソ 2〜ファ 6、重心 1〜1.5 kHz) の中にピアノの 1 音の層 (ソ 3〜ファ 5) を置く。弔鐘・祝鐘は使わない。声なし
- 主題の声部は 1 音のサンプラーの上限 (vel 1.0) を超えられないので、同じ音を PF の層としても重ねて実音の約 10 dB 下に。ステム (同じ基準): 実音 −16 dB、主題 −24、LXXXVI −27、共鳴 −27、鼓動 −32、LXXXIX −31、8 倍のバッハ −33
- テンポが変わるので、実音の長さ (秒) は `beats_for` で拍に直して置く。`compose_tablet117.py` (CXII の関数を使う)。mp4 は 960×540 に縮めて 30 MiB 以内に

```bash
python3 compose_tablet117.py bank112/bank.json bank109.json score_tablet89.json score_tablet86.json src score_tablet117.json && python3 synth.py score_tablet117.json tablet117.wav && python3 video.py score_tablet117.json tablet117.wav tablet117.mp4
```

## 🎹🌙 Requiem BADA — Tablet Sessions CXVIII · Dodici ninne nanne (12 の子守歌 — CXVII と同じ原理で、パターンの違う 12 曲, ♩=56〜64 → 40〜48, 各 10〜15 分)

共通の原理 (CXVII): 眠りの 4 段階 (くつろぎ → 暖まり → 冷え → 眠り)、実音のピアノ (息の所だけ下げた録音) を表に、主題がだんだん伸びて低く沈み、テンポと鼓動 (13:04 の低い音) がゆっくり落ちて消える。
13:19 の音の共鳴がその時の和音を保つ。弔鐘・祝鐘なし、声なし。`compose_tablet118.py <No.>` (CXVII の作りを一般化、PLANS 表)

| No. | 題 | 録音 (くつろぎ → 暖まり → 冷え → 眠り) | 主題 | 歌わせ方 | 層 | 終わり | ♩ |
|---|---|---|---|---|---|---|---|
| 1 | Ninna nanna rifatta | 13:22 → 11:18 → 08:49 → 13:27 | 3 分目 | 唱え | Sweet+Flower, LXXXIX, 8x | 長調 + B-A-D-A | 60→42 |
| 2 | Ciaccona | 13:24 → 08:53 → 08:06 → 13:22 | 大黒柱 | シャコンヌ | Sweet | 主題だけ | 58→44 |
| 3 | Canone | 08:09 → 11:18 → 15:12 → 13:27 | 08:09 | カノン | Flower, LXXXIX, 8x | 長調 + B-A-D-A | 60→46 |
| 4 | Mantra | 11:23 → 13:22 → 08:49 → 15:16 | 08:53 | マントラ (同じ高さ) | 8x | 共鳴だけ | 56→40 |
| 5 | Discesa | 13:27 → 11:18 → 08:06 → 13:24 | 大黒柱 | 下降 (S → A → T → B) | Sweet, LXXXIX | 長調 + B-A-D-A | 60→44 |
| 6 | Cantilena 9/29 | 15:12 → 15:16 → 08:49 → 13:22 | 13:27 | 唱え | Flower, 8x | 主題だけ | 60→44 |
| 7 | Ciaccona 9/24 | 08:53 → 11:18 → 11:23 → 13:27 | 3 分目 | シャコンヌ | Sweet+Flower, LXXXIX | 長調 + B-A-D-A | 64→46 |
| 8 | Canone 08:06 | 08:06 → 13:24 → 08:49 → 15:12 | 08:06 | カノン | LXXXIX, 8x | 共鳴だけ | 58→42 |
| 9 | Mantra del tema | 13:22 → 08:53 → 15:16 → 13:24 | 大黒柱 | マントラ | Flower | 主題だけ | 60→44 |
| 10 | Fuga sommessa | 11:18 → 13:24 → 08:09 → 08:49 | 08:09 | 小さなフーガ (暖まりで) | Sweet, 8x | 長調 + B-A-D-A | 60→48 |
| 11 | Discesa 13:27 | 13:24 → 11:23 → 08:06 → 13:27 | 13:27 | 下降 | LXXXIX, 8x | 長調 + B-A-D-A | 56→40 |
| 12 | Ninna nanna ultima | 08:49 → 11:18 → 13:22 → 15:16 | 大黒柱 | 唱え | Sweet+Flower, LXXXIX, 8x | 長調 + B-A-D-A | 60→44 |

- 主題は段落の録音の調に移してから、歌わせ方ごとに和音に合わせる (`best_tr` ±7、マントラは段落全体で 1 つの移調 `stage_tr`)。LXXXVI・LXXXIX・8 倍のバッハの移調も段落の調から
- No. 1 = CXVII を 3 分目の主題で作り直したもの、No. 2〜5 = パターンの違う 4 曲、No. 6〜12 = 同じ原理の 7 曲。mp4 は 960×540 に縮めて 30 MiB 以内に

```bash
for n in $(seq 1 12); do python3 compose_tablet118.py $n bank112/bank.json bank109.json score_tablet89.json score_tablet86.json src score_118_$n.json && python3 synth.py score_118_$n.json nn_$n.wav && python3 video.py score_118_$n.json nn_$n.wav nn_$n.mp4; done
```

## 🎹🌀 Requiem BADA — Tablet Sessions CXIX · Ninna nanna ultima XVI (CXVIII の No. 12 を 16 倍に伸ばして、フーガを醸す曲に, ♩=60, 3 時間 17 分 20 秒)

No. 12 (185 小節、♩=60 → 44) をまるごと 16 倍に (`compose_tablet105.py`)。185 × 16 = 2960 小節。
- テンポが途中で落ちる曲なので、16 倍化は秒ではなく **拍 (beat / dbeats)** で窓を切る (♩=60 固定; 元の遅くなる部分は拍で写す)。録音 (REC) の採譜も秒 → 拍に直して置く
- 窓 (12 拍) をまたぐ長い音 (終わりの共鳴など) は窓ごとに分けて次の窓でも続ける (これがないと終わりの 2 分が無音になった)
- 声部の重ね (`layer: theme`) は声部そのものがあるので除く。録音は表なので採譜の大きさはそのまま (`rec_g` 1.0)。8 小節ごとの音の量をそろえる (`equalize`)
- 要所を短く合成して測った音量: くつろぎ −21 dB、暖まり −20、冷え −20、眠り −27、終わり −33 (静かに)

```bash
python3 compose_tablet105.py score_118_12.json score_tablet119.json bank_recs.json && python3 render_long.py score_tablet119.json out119 192 3
```

## 🎹🥁 Requiem BADA — Tablet Sessions CXX · Fuga ben temperata, R&B e rock (10/12 の録音をベースに、鼓動をロックバンドのドラムに見立てて — 平均律のフーガを R&B のリズムが中音域で支える、睡眠誘導の洗脳的な曲, 変ロ短調, ♩=72, 6 分 20 秒)

- **ベース (裏)**: 10/12 06:27 (2 分 56 秒) → 06:30 (1 分 9 秒) → 06:27 の録音の実音 (変ロ短調; `dip_breath.py` で息の所だけ下げて、06:27 は 29 か所)、小さく (0.35 / 0.25)
- **表 — 平均律のようなフーガ** (ピアノの 1 音、4 声): 主題 I = 06:27 の最上声から (ド#・ラ・ド・シ♭)、主題 II = 06:30 の最上声から (シ♭・ファ・ド#・ファ・シ♭・シ♭)。
  Intro → Fuga I (提示 → 嬉遊 (主題の頭の追いかけ合い、R&B の和音が前に) → 反行とストレッタ → 保続低音) → Fuga II (提示 → 二重のストレッタ → 拡大の上で 2 つの主題 → 頂点) → Coda (鼓動だけに、変ロ長調)。
  和音は主題の音を含み、録音のその時の和音に近いものを選ぶ (`harm_fit`)
- **中音域 (R&B)**: 7th・9th の和音 (ド 4〜ミ♭ 5) を 1 拍目・2 拍目の裏・3 拍目の 16 分裏・4 拍目の裏に、ベース (13:04 の低い音) は根音を 1 拍目と 3 拍目の裏、5 度を 4 拍目の裏に。808 の重低音が根音を支える
- **裏 — ロックバンドのドラム** (`synth.rock_drum`、extras `DR`): キック = 鼓動 (ドッ・クン、1・3 拍目; 本打 + 0.32 秒後の弱い打)、スネアはハーフタイム (3 拍目)、ハイハットは 8 分 + スウィングする 16 分のゴースト (+0.33 拍)、
  8 小節ごとに 16 分のフィル、段落の頭にクラッシュ、保続〜Fuga II はライド、拡大からオープンハット。Coda は鼓動だけ
- ♩=72 = 安静より少し速い心拍 (神経は高まるが平常心)。音量 (ステム、同じ基準): フーガ −18〜−15 dB、R&B の和音 −24、ベース −26、808 −26、ドラム −24、録音 −27。弔鐘・祝鐘なし、声なし

```bash
python3 build_sampler.py bank1012 20261012_062753.wav 20261012_063057.wav && for r in 062753 063057; do python3 dip_breath.py 20261012_$r.wav src/20261012_${r}_clean.wav; done
python3 compose_tablet120.py bank1012/bank.json bank109.json src score_tablet120.json && python3 synth.py score_tablet120.json tablet120.wav && python3 video.py score_tablet120.json tablet120.wav tablet120.mp4
```

## 🎹🌙🎷 Requiem BADA — Tablet Sessions CXXI · Ninna nanna in fuga, R&B e jazz (バッハのフーガを 10/12 で作り換え、バックを CXVII の形で — R&B とジャズにクラシックの流れる、眠りへの曲, 変ロ短調 → ヘ長調 → ヘ短調 → 変ロ長調, ♩=66 → 44, 11 分 48 秒)

- **表 — バッハ (平均律) のような 4 声のフーガ**: 主題は 10/12 06:27 の最上声から (ド#・ラ・ド・シ♭、`compose_tablet.make_subject`)。ピアノの 1 音
- **バック (CXVII の形)** — 眠りの 4 段階、テンポは 66 → 44 へゆっくり落ち、鼓動 (13:04 の低い音) も一緒に。13:19 の音の共鳴がその時の和音を保つ:

| 段階 | 実音のピアノ | フーガ | 中音域 (R&B / ジャズ) |
|---|---|---|---|
| I. くつろぎ (2〜52) | 10/12 06:27 (変ロ短調) | 提示 (A → S → B → T) → 対提示 | ジャズの 7th・9th の和音 (1 拍目・2 拍目の 3 連の裏・3 拍目・4 拍目の 3 連の裏 = スウィング)、ウォーキング・ベース (根音 → 3 度 → 5 度 → 次の根音への半音) |
| II. 暖まり (53〜98) | 9/24 11:18 (ヘ長調) | 主題と反行が長調の和音の上で、ストレッタ | R&B の和音に 13th を重ねて暖かく、LXXXVI の Sweet |
| III. 冷え (99〜147) | 9/24 08:49 (ヘ短調)、♩=66 → 52 | 拡大 ×2 → ×4 がアルト → テノール → バスと下りる | 和音は 1 拍目と 3 拍目の裏だけ、ベースは根音だけ、LXXXVI の Flower、LXXXIX の伸ばした主題が遠くで |
| IV. 眠り (148〜166) | 10/12 06:30 (小さく) + late_bach_fuga_8x (遠くで) | 拡大 ×8 がバスで | 和音は 1 拍目だけ、消えていく。鼓動は 2 拍に 1 つ |
| 終わり (167〜174) | — | B-A-D-A | 変ロ長調の共鳴だけ |

- 和音は主題の音を含み、録音のその時の和音に近いものを選ぶ (`harm_fit`、共鳴)。音量 (ステム、同じ基準): 実音 −17 dB、フーガ −19、和音 −24、ベース −26、共鳴 −30、鼓動 −31。弔鐘・祝鐘なし、ドラムなし、声なし。mp4 は 960×540 に縮めて 30 MiB 以内に

```bash
python3 compose_tablet121.py bank1012/bank.json bank112/bank.json bank109.json score_tablet89.json score_tablet86.json src score_tablet121.json && python3 synth.py score_tablet121.json tablet121.wav && python3 video.py score_tablet121.json tablet121.wav tablet121.mp4
```

## 🎹🌙📜 Requiem BADA — Tablet Sessions CXXII · Contrapunctus XIV, ninna nanna (バッハ『フーガの技法』Contrapunctus XIV を 10/12 で作り換え — 二重フーガ、バックを CXVII の形で, 変ロ短調 → ヘ長調 → ヘ短調 → 変ロ長調, ♩=66 → 44, 11 分 48 秒)

CXXI と同じ枠 (眠りの 4 段階、ジャズ/R&B の中音域、鼓動と共鳴、実音のピアノ主体、鐘なし) で、フーガを Contrapunctus XIV の形に:
- **第 1 主題** = 06:27 の最上声の音を Cp. XIV の第 1 主題のリズム (♩. ♪ ♩ ♩ ♩ ♩ ♪ ♪ ♩、長い音) に乗せる ／ **第 2 主題** = 06:30 の最上声の音を第 2 主題のリズム (8 分音符の走り、16 音) に ／ **B-A-C-H** (第 3 の主題)。`shape` (ニ短調の音階に寄せ、主音で終える)
- I. くつろぎ (06:27): 第 1 主題の提示 → 対提示 ／ II. 暖まり (11:18、ヘ長調): 第 2 主題の提示 → 第 1 主題と結ぶ **二重フーガ** ／ III. 冷え (08:49): 第 1 主題の拡大 (×2 → ×4) の上で第 2 主題と反行、下りていく ／
  IV. 眠り (06:30): 第 1 主題の拡大 (×4) の上に B-A-C-H が入り、**Cp. XIV のように楽譜が途切れる** (160 小節目) — 残るのは共鳴と遠くの 8 倍のバッハ → 変ロ長調の共鳴の中で B-A-D-A が静かに答えて消える
- `compose_tablet122.py` (CXXI の build を差し替え)

```bash
python3 compose_tablet122.py bank1012/bank.json bank112/bank.json bank109.json score_tablet89.json score_tablet86.json src score_tablet122.json && python3 synth.py score_tablet122.json tablet122.wav && python3 video.py score_tablet122.json tablet122.wav tablet122.mp4
```

## 🎹🎄 Requiem BADA — Tablet Sessions CXXIII · Requiem di Natale (10/03・10/12 の録音で — レクイエムをクリスマスイブの讃美歌として、フーガの醸す雰囲気の中に, ト長調 / 変ロ短調, ♩=60, 10 分 31 秒)

- **讃美歌**: 10/12 13:06 の録音 (ト長調、1 分 15 秒 — 明るい) の最上声の音を、讃美歌のリズム (♩ ♩ ♩ ♩ 𝅗𝅥 𝅗𝅥 × 4 句、各句の終わりはレ・ラ・レ・ソ) に乗せた 4 句の旋律 (`hymn_tune`)。4 声のコラールで歌う (ピアノの 1 音、`hold`)
- **フーガの主題**: 讃美歌の第 1 句を変ロ短調に移したもの + 10/03 13:27 の主題 (対主題) の二重フーガ
- I. Introitus (0〜22): 13:06 の実音の上で讃美歌 (2 回) ／ II. Kyrie (22〜80): 13:03 → 10/03 13:24 の実音 (変ロ短調) の上で、主題の提示 → 13:27 の主題の提示 → 二重 → ストレッタ・拡大・反行 ／
  III. Sanctus (80〜102): 13:06 の実音 (再び) の上で讃美歌がソプラノとテノールのカノンに、クリスマスの鐘が小さく ／ IV. Agnus Dei (102〜136): 13:07 の実音の上で B-A-D-A の合唱に主題が重なる ／
  V. Lux aeterna (136〜156): 13:19 の音の共鳴の上で讃美歌の拡大 (×2) と主題 (ト長調に) のストレッタ、鐘 — ト長調の和音で閉じる
- 和音は旋律・主題の音を含み、録音のその時の和音に近いものを選ぶ (`harm_fit`)。音量 (ステム): 実音 −17〜−21 dB、合唱・フーガ −15〜−19、共鳴 −27〜−32、鐘 −25 (Sanctus) / −20 (Lux)。声なし。`compose_tablet123.py`

```bash
python3 build_sampler.py bank1012b 20261012_130315.wav 20261012_130635.wav 20261012_130752.wav && for r in 130315 130635 130752; do python3 dip_breath.py 20261012_$r.wav src/20261012_${r}_clean.wav; done
python3 compose_tablet123.py bank1012b/bank.json bank1012/bank.json bank112/bank.json bank109.json src score_tablet123.json && python3 synth.py score_tablet123.json tablet123.wav && python3 video.py score_tablet123.json tablet123.wav tablet123.mp4
```

## 🎹⛪🥋 Requiem BADA — Tablet Sessions CXXIV · Requiem di Natale in Si minore (CXXIII をロ短調で — キリスト礼拝の荘厳さと、剣道の大会の始まりに総合体育館で流れる国歌の、冷たい空気のキリリとした気持ち, ロ短調, ♩=56, 11 分 17 秒)

- **ロ短調で全体を**: 讃美歌 (13:06 の最上声の音) をロ短調の五音音階 (シ・レ・ミ・ファ#・ラ) に乗せ直し、句の終わりはレ/ファ#・ミ/シ・レ/ファ#・シ。フーガの主題はその第 1 句、対主題は 10/03 13:27 の主題を半音上げたもの
- **キリリとした空気**: Introitus は国歌のように 4 声のユニゾン (オクターヴ) で始まり、2 回目から開いた 5 度のコラール。和音は 7th を使わず Bm・D・G・F#m・A・Em・sus4 だけ。♩=56、残響は体育館・礼拝堂のように長く (8 秒)。
  最後は開いた 5 度 (シ・ファ#) のユニゾン。始めと終わりに深い鐘 (シ 1) がひとつ
- **荘厳さ**: 13:19 の音の共鳴をオルガンのように全曲で (和音の根音・5 度・3 度と低い根音)
- **実音**: 9/24 08:53 (Introitus) と 11:23 (Sanctus) はもともとロ短調、10/12 13:03 (Kyrie) と 13:07 (Agnus Dei) はテープで半音上げてロ短調に (速さ 1.06 倍)。採譜の和音も +1 して共鳴に使う
- 形式は CXXIII と同じ (Introitus → Kyrie 二重フーガ → Sanctus カノン → Agnus Dei B-A-D-A → Lux aeterna)。`compose_tablet124.py` (CXXIII を差し替え)

```bash
python3 compose_tablet124.py bank1012b/bank.json bank1012/bank.json bank112/bank.json bank109.json src score_tablet124.json && python3 synth.py score_tablet124.json tablet124.wav && python3 video.py score_tablet124.json tablet124.wav tablet124.mp4
```

## 🎹🥋⛪ Requiem BADA — Tablet Sessions CXXV · Inno e Requiem in Si minore (10/13 06:41・06:42 の録音を CXXIV をベースに — 剣道の試合会場の体育館に国歌が響く、身に着ける寒さが一緒になって、そこから荘厳さへ, ロ短調, ♩=56, 12 分 42 秒)

- **Inno (国歌のように、0〜20 小節)**: 10/13 06:41 の最上声の音 (半音上げてロ短調に) をロ短調の五音音階に寄せ、国歌のようなリズム (𝅗𝅥 ♩ ♩ 𝅗𝅥 𝅗𝅥 ♩ ♩ 𝅝 × 4 句、句の終わりはレ/シ・ミ/ファ#・レ/シ・シ) に乗せた旋律 (`anthem_tune`) を、
  4 声のユニゾン (オクターヴ) で、句のあいだに息をつく間を置いて。**1 句目は何も重ねず** (身に着ける寒さ)、2 句目から高い開いた 5 度 (シ 5・ファ# 6) の共鳴だけ。06:41 の実音 (半音上げて) が裏に小さく (0.4)
- その響きから CXXIV の Requiem へ (Introitus → Kyrie 二重フーガ → Sanctus カノン → Agnus Dei B-A-D-A → Lux aeterna)。Lux aeterna では 06:42 の実音 (半音上げて) の上で、讃美歌の拡大につづいて Inno の第 4 句の拡大がソプラノに、主題が下の 3 声でストレッタ — 開いた 5 度のユニゾンで閉じる
- 10/13 の 2 本は息のような所なし (dip_breath で 0 か所)。`compose_tablet125.py` (CXXIV を差し替え、bank1013 は環境変数 `BANK1013` か t125/bank1013/bank.json)

```bash
python3 build_sampler.py bank1013 20261013_064129.wav 20261013_064238.wav
BANK1013=bank1013/bank.json python3 compose_tablet125.py bank1012b/bank.json bank1012/bank.json bank112/bank.json bank109.json src score_tablet125.json && python3 synth.py score_tablet125.json tablet125.wav && python3 video.py score_tablet125.json tablet125.wav tablet125.mp4
```

## 🎹🥋🕯 Requiem BADA — Tablet Sessions CXXVI · Inno nel palazzetto (10/13 の 2 曲を、剣道の試合の前座、総合体育館に静かに流れる国歌の、冷たい空気の漂う礼拝のような曲に — acceptance・LXXXVI・LXXXIX・子守歌・piano_solo_8x・CXXV をベースに, ロ短調, ♩=52, 7 分 52 秒)

| 段落 | 小節 | 内容 |
|---|---|---|
| 1. Inno I | 0〜22 | 10/13 06:41 の実音 (半音上げてロ短調に、小さく) の上で、CXXV の Inno (06:41 の音の国歌のような旋律) を 4 声のユニゾンで静かに。句のあいだに間。1 句目は何も重ねず、2 句目から高い開いた 5 度 (シ 5・ファ# 6) の共鳴 |
| 2. Preghiera | 22〜50 | 礼拝: 讃美歌 (13:06 の音、ロ短調の五音音階) を開いた 5 度のコラールで。テノールに acceptance のタブレットの主題 (シ・ラ・ソ・ラ・ソ・ファ#) の拡大。LXXXVI の Flower (+7) が小さく、LXXXIX の伸ばした主題 (−3) と piano_solo_8x のロ短調の窓 (2160 秒〜、XCI と同じ) が遠くで |
| 3. Inno II | 50〜68 | 10/13 06:42 の実音 (半音上げて) の上で、Inno がソプラノとテノール (1 小節遅れ、オクターヴ下) のカノンに、コラールが包む |
| 4. Silenzio | 68〜82 | 冷たい空気: 共鳴と piano_solo_8x だけ。子守歌 (ninna nanna 10・12) の大黒柱の主題 (+1) が 4 倍に伸びて低く |
| 5. Inno III | 82〜100 | Inno の第 1 句と第 4 句の拡大 (×2) を 4 声のユニゾンで、高い開いた 5 度と低い 5 度。讃美歌の第 4 句が答え、開いた 5 度 (シ・ファ#) のユニゾンで閉じる。深い鐘 |

- 鼓動なし、ドラムなし。鐘は始めと終わりに深いもの (シ 1) がひとつ。7th なし、開いた 5 度。残響 10 秒。声なし。`compose_tablet126.py` (CXXV の Inno・讃美歌・音源を使う)

```bash
ffmpeg -ss 2100 -t 400 -i piano_solo_8x.mp4 -vn -ac 1 -ar 44100 src/piano_solo_8x_bm.wav
BANK1013=bank1013/bank.json python3 compose_tablet126.py bank1012b/bank.json bank1012/bank.json bank112/bank.json bank109.json score_tablet89.json score_tablet86.json src score_tablet126.json && python3 synth.py score_tablet126.json tablet126.wav && python3 video.py score_tablet126.json tablet126.wav tablet126.mp4
```

## 🎹🥋🎌 Requiem BADA — Tablet Sessions CXXVII · Inno nazionale nel palazzetto (10/13 の曲を、LXXXIX を基点に中音域のベースとして、CXXV で全体をまとめて — 剣道の大会の会場で全員で聞く国歌の雰囲気, ロ短調, ♩=56, 13 分 45 秒)

- **基点 = LXXXIX をベースに (中音域)**: LXXXIX (Requiem e Fuga, recto e verso、ニ短調 96 小節) を −3 でロ短調に移し、ファ 3 より低い音は 1 オクターヴ上げて中音域に集め、4 声の音もピアノの 1 音として小さく全曲に敷く (Inno の 1 句目は除く、96 小節を繰り返す)。`merge_base_events`
- **全体は CXXV の形**: Inno (10/13 06:41、ユニゾン) → I. Introitus (08:53) → II. Kyrie (13:03 → **10/03 13:24** (+1)、二重フーガ、対主題は 10/03 13:27) → III. Sanctus (11:23、讃美歌のカノン、**子守歌の大黒柱の主題 (+1) が低く**) → IV. Agnus Dei (13:07) → V. Lux aeterna (06:42) →
  **Inno tutti** (全員で: 06:41 の実音と LXXXIX の Amen の上で、Inno の第 1 句と第 4 句の拡大を 4 声のユニゾンで — 開いた 5 度のユニゾンで閉じ、深い鐘がひとつ)
- 10/03: 13:19 = 共鳴、13:27 = 対主題、13:24 = Kyrie の実音。子守歌 (10・12)・CXVII = 大黒柱の主題。piano_solo_8x は使わない (LXXXIX がその役)。`compose_tablet127.py` (CXXV を差し替え)

```bash
BANK1013=bank1013/bank.json SCORE89=score_tablet89.json python3 compose_tablet127.py bank1012b/bank.json bank1012/bank.json bank112/bank.json bank109.json src score_tablet127.json && python3 synth.py score_tablet127.json tablet127.wav && python3 video.py score_tablet127.json tablet127.wav tablet127.mp4
```

## 🎹🎺🇺🇸 Requiem BADA — Tablet Sessions CXXVIII · Inno americano sinfonico (CXXVII をベースに、アメリカ国歌 The Star-Spangled Banner を交響曲の編成でカバー, ロ短調 / ニ長調, ♩=56 / 72, 11 分 45 秒)

- **旋律**: The Star-Spangled Banner (John Stafford Smith の旋律、1773 年; パブリックドメイン) — music21 の収録譜 (`miscFolk/americanfifeopus.abc`、ニ長調、3/4、75 音・70.5 拍) をそのまま `ssb_melody.json` に書き出して使う。
  この環境からは譜面サイトに届かないので、`pip install music21` の収録譜を使った。ニ長調は CXXVII のロ短調の平行長調なので、LXXXIX の土台 (−3、ロ短調、中音域) の上にそのまま乗る
- **形**: Inno (10/13 06:41、ユニゾン) → **国歌 I** (弦だけ: Vn I が旋律、Vn II が旋律の下の和音の音、Va が和音、Vc・Cb が根音; ♩=72) → Introitus (08:53、讃美歌) → Kyrie (13:03、二重フーガ、短く) → Agnus Dei (13:07、B-A-D-A) →
  **国歌 II** (総奏: トランペットと Vn I が旋律、フルートが 1 オクターヴ上、ホルンが和音、トロンボーン・Vc・Cb が根音、ティンパニ (レ・ラ) が句の終わりに — 10/13 06:42 の実音と LXXXIX の Amen の上で) → ニ長調の和音と深い鐘
- 和音は旋律の音を含むニ長調の和音 (D・G・A・A7・Bm・Em・F#m・転回形・sus4) を選ぶ (`harm_fit`)。`synth.py` に meta `orchestra` を足し、録音サンプラーの曲でも管弦楽 (弦・木管・金管・ティンパニの合成) を鳴らせるようにした。`compose_tablet128.py`

```bash
python3 -c "from music21 import corpus; ..."   # → ssb_melody.json (リポジトリに同梱)
BANK1013=bank1013/bank.json SCORE89=score_tablet89.json python3 compose_tablet128.py bank1012b/bank.json bank1012/bank.json bank112/bank.json bank109.json src score_tablet128.json && python3 synth.py score_tablet128.json tablet128.wav && python3 video.py score_tablet128.json tablet128.wav tablet128.mp4
```

## 🎻🇺🇸 Requiem BADA — Tablet Sessions CXXIX · Sinfonia sull'inno americano (10/13 の雰囲気で、アメリカ国歌を主題にした交響曲 — acceptance を参考に, ロ短調 / ニ長調, ♩=60 / 72, 9 分 20 秒)

管弦楽だけ (synth の合成: 弦・フルート・オーボエ・ホルン・トランペット・トロンボーン・ティンパニ、meta `orchestra`)。4 声 (ピアノ) は使わない。10/13 06:41・06:42 の実音 (半音上げてロ短調に) は序奏・Inno・結尾に小さく

| 楽章 | 小節 | 内容 |
|---|---|---|
| I. Introduzione (ロ短調) | 0〜16 | 冷たい空気: 高い開いた 5 度 (シ 5・ファ# 6) の弦が pp、コントラバスの保続 (シ 1)。ホルンが国歌の頭 (ソ・ミ・ド・ミ・ソ・ド) をロ短調 (ファ#・レ・シ・レ・ファ#・シ) で静かに。06:41 の実音 |
| II. Inno | 16〜36 | 10/13 06:41 の音から作った国歌のような旋律 (CXXV の Inno) を弦のユニゾン (オクターヴ、Cb まで) で、句のあいだに間。06:42 の実音 |
| III. Tema (ニ長調, ♩=72) | 36〜58 | The Star-Spangled Banner を弦と木管で: Vn I が旋律、フルートが 1 オクターヴ上、Vn II・Va が和音、Vc・Cb が根音、オーボエが句を受ける |
| IV. Sviluppo (ロ短調) | 58〜98 | 主題の頭のフガート (Vn I → Vn II → Va → Vc、反行も)、「rockets' red glare, the bombs bursting in air」の句の拡大 (×2) をトロンボーンとホルンで、acceptance のタブレットの主題 (シ・ラ・ソ・ラ・ソ・ファ#) がホルンに、トランペットの頭、ティンパニが高まる |
| V. Finale (ニ長調, ♩=72) | 98〜120 | 国歌の総奏 (CXXVIII の総奏と同じ: トランペット・Vn I・フルート・ホルン・トロンボーン・ティンパニ) |
| VI. Coda (ロ短調) | 120〜134 | 冷たい空気に戻る: 06:41 の実音、高い開いた 5 度の弦、ホルンの頭、深い鐘 |

- 和音は旋律の音を含むニ長調 / ロ短調の和音を選ぶ (`harm_fit`)。鐘は始めと終わりに深いものがひとつ。声なし。`compose_tablet129.py` (CXXVIII の管弦楽の関数を使う)

```bash
BANK1013=bank1013/bank.json SCORE89=score_tablet89.json python3 compose_tablet129.py bank1012b/bank.json bank1012/bank.json bank112/bank.json bank109.json src score_tablet129.json && python3 synth.py score_tablet129.json tablet129.wav && python3 video.py score_tablet129.json tablet129.wav tablet129.mp4
```

## 🎻🇺🇸🌀 Requiem BADA — Tablet Sessions CXXX · Sinfonia sull'inno americano XVI (CXXIX を 16 倍に伸ばして、フーガを醸す曲に, ロ短調 / ニ長調, ♩=60, 2 時間 22 分 56 秒)

CXXIX (134 小節、♩=60 / 72) をまるごと 16 倍に (`compose_tablet105.py`)。134 × 16 = 2144 小節。すべての 3 小節を ×16 (2 拍ごとの打ち直し)・×4 (4 回)・×1 (遠くで 8 回) の 3 つの速さで同時に鳴らし、フーガを醸す。
- 管弦楽の層 (V1・V2・VA・VC・CB・FL・WW・CL・HN・TR・TB・TP) はピアノに写さず、**その楽器のまま** 16 倍に (`ORCH`): ×16 は元の大きさ、×4 は 0.6 倍、×1 は 0.35 倍。弦の長い音は 2 拍ごとに弓を返すように打ち直される
- 10/13 06:41・06:42 の実音 (REC) は 16 倍には伸ばせないので、bank1013 の採譜をピアノで (`rec_g`)。テンポの違い (60 / 72) は拍で写す (♩=60 固定)。鐘は始めと終わりの深いものだけ
- 楽章はそのまま 16 倍に: Introduzione ×16 (0〜256) → Inno ×16 (256〜576) → Tema (国歌) ×16 (576〜928) → Sviluppo ×16 (928〜1568) → Finale ×16 (1568〜1920) → Coda ×16 (1920〜2144)
- 録音の採譜はテープの移調 (半音上げ) を音の高さと時間にも反映する (これがないと採譜が半音ずれる)。管弦楽の曲は 48 拍ごとの音の量 (管弦楽の層は重く数える) をそろえる (`equalize(orch=True)`, 0.4〜1.5 倍) — 総奏の区画が 10 dB ほど大きくなるのを抑える
- 要所を短く合成して測った音量 (rms): 序奏 −16 dB、Inno −14、Tema −15、Sviluppo −15、Finale −12 (総奏の頂点)、Coda −17 (静かに)

```bash
python3 compose_tablet105.py score_tablet129.json score_tablet130.json bank1013/bank.json && python3 render_long.py score_tablet130.json out130 192 3
```

## 🎹🙏🎻 Requiem BADA — Tablet Sessions CXXXI · Amazing Grace nel palazzetto (Amazing Grace を、10/13 の 2 曲の雰囲気 — 冷たい空気の体育館に静かに流れる国歌、礼拝 — に合わせて, 3/4, ニ長調 / ロ短調, ♩=60, 7 分 25 秒)

旋律は Amazing Grace (New Britain、1835 年の旋律、パブリックドメイン): 3/4、五音音階、16 小節 + アナクルーシス。ニ長調は 10/13 の録音 (半音上げてロ短調) の平行長調なので、録音の雰囲気の上にそのまま乗る。この曲集で初めての 3/4 (`compose.BPB = 3`)

| 段落 | 小節 | 内容 |
|---|---|---|
| I. Introduzione (ロ短調) | 0〜22 | 10/13 06:41 の実音 (半音上げて)。高い開いた 5 度 (シ 5・ファ# 6) の弦が pp、コントラバスの保続、ホルンが Amazing Grace の頭をロ短調 (ファ#・シ・レ・シ・レ・ド#・シ・ソ・ファ#) で静かに。共鳴 (13:19 の音) |
| II. Amazing Grace I (ニ長調) | 22〜40 | 実音のピアノ (9/24 08:53 の音) の 4 声で、讃美歌として: ソプラノが旋律 (3 拍目から)、ほかの声部は和音から (`hold`)。弦の和音が薄く |
| III. Inno (ロ短調) | 40〜60 | 06:42 の実音の上で、06:41 の音から作った国歌のような旋律を 3/4 の讃美歌のリズム (𝅗𝅥 ♩ 𝅗𝅥 ♩ ♩ ♩ ♩ 𝅗𝅥.) にして、4 声のユニゾンと弦のユニゾンで |
| IV. Amazing Grace II (ニ長調) | 60〜78 | Vn I とフルート (1 オクターヴ上) が旋律に重なり、Vn II・Va が和音、Vc・Cb が根音 |
| V. Fugato (ロ短調) | 78〜104 | 頭をロ短調の主題にして、アルト → ソプラノ (答唱) → バス → テノール、弦も Vn I → Vn II → Va → Vc と追いかける。後半は反行 |
| VI. Amazing Grace III (ニ長調) | 104〜122 | 総奏: ホルンが旋律、トロンボーン・Vc・Cb が根音、弦とオーボエ・フルート、4 声。最後の句 (was blind, but now I see) は 4 声のユニゾン。Amen (ソ → レ)、ティンパニ |
| VII. Coda (ロ短調) | 122〜146 | 06:41 の実音、高い開いた 5 度、ホルンの頭、深い鐘 |

- 和音は小節ごとに、讃美歌の和声の下書き (`AG_RH`: D D G A D D A D D Bm D D D D D D) を優先しつつ旋律の音を含む和音を選び、3 拍目の音が合わなければ 3 拍目だけ別の和音 (ミには A)
- 測った音量 (rms): 序奏 −21 dB、Amazing Grace I −17、Inno −13〜−18、II −16、Fugato −22〜−16、III −14、Coda −23。鐘は始めと終わりに深いものがひとつ。声なし。`compose_tablet131.py` (CXXVII・CXXVIII の録音・bank・管弦楽の関数を使う)

```bash
BANK1013=bank1013/bank.json SCORE89=score_tablet89.json python3 compose_tablet131.py bank1012b/bank.json bank1012/bank.json bank112/bank.json bank109.json src score_tablet131.json && python3 synth.py score_tablet131.json tablet131.wav && python3 video.py score_tablet131.json tablet131.wav tablet131.mp4
```

## 🎹🙏🌀 Requiem BADA — Tablet Sessions CXXXII · Amazing Grace nel palazzetto XVI (CXXXI を 16 倍に伸ばして、フーガを醸す曲に, 3/4, ニ長調 / ロ短調, ♩=60, 1 時間 56 分 48 秒)

CXXXI (146 小節、3/4) をまるごと 16 倍に (`compose_tablet105.py`)。146 × 16 = 2336 小節。すべての 12 拍 (3/4 の 4 小節) を ×16 (2 拍ごとの打ち直し)・×4 (4 回)・×1 (遠くで 8 回) の 3 つの速さで同時に鳴らし、フーガを醸す。
- 3/4 の曲を初めて 16 倍に: 窓は拍で切る (12 拍 = 4 小節) ので、出来上がりも 3/4 (`beats_per_bar` を元の曲から引き継ぐ)。Amazing Grace の 16 小節は 256 小節 (12 分 48 秒) の讃美歌に
- 実音のピアノの 4 声はそのまま声部として 16 倍に (元が声部をピアノで重ねていた曲なので、×16 の声部もピアノで重ねて声部の音量の上限を補う)。管弦楽の層はその楽器のまま、10/13 の実音は採譜のピアノに (半音上げを反映)、共鳴も 16 倍に
- 楽章はそのまま 16 倍に: Introduzione ×16 (0〜352) → Amazing Grace I ×16 (352〜640) → Inno ×16 (640〜960) → Amazing Grace II ×16 (960〜1248) → Fugato ×16 (1248〜1664) → Amazing Grace III ×16 (1664〜1952) → Coda ×16 (1952〜2336)
- 要所を短く合成して測った音量 (rms): 序奏 −16 dB、Amazing Grace I −14、Inno −14、II −12、Fugato −16、III −12 (総奏)、Coda −16。鐘は始めと終わりに深いものだけ

```bash
python3 compose_tablet105.py score_tablet131.json score_tablet132.json bank1013/bank.json && python3 render_long.py score_tablet132.json out132 192 3
```

## 🎹🕯🎄 Requiem BADA — Tablet Sessions CXXXIII · Stille Nacht — Requiem nel palazzetto (きよしこの夜の聖歌を、10/13 の 2 曲の雰囲気の上で requiem の雰囲気に被せて, 3/4 = 6/8, ニ長調 / ロ短調, ♩=60, 9 分 10 秒)

旋律は Stille Nacht (Franz Xaver Gruber、1818 年、パブリックドメイン): 6/8 を 3/4 (♩ = 8 分音符 2 つ) で書いて 24 小節。ニ長調は 10/13 の録音 (半音上げてロ短調) の平行長調。requiem の形 (Introitus → Kyrie → Agnus Dei → Lux aeterna) に聖歌を 3 度、B-A-D-A の唱えを重ねる。`compose_tablet131.py` (Amazing Grace) の枠組み

| 段落 | 小節 | 内容 |
|---|---|---|
| I. Introitus (ロ短調) | 0〜24 | 10/13 06:41 の実音 (半音上げて)。高い開いた 5 度の弦が pp、コントラバスの保続、ホルンが Stille Nacht の頭 (ファ#・ソ・ファ#・レ) をロ短調で。B-A-D-A の唱え (アルト、1 音 1 小節) が静かに |
| II. Stille Nacht I (ニ長調) | 24〜50 | 実音のピアノ (9/24 08:53 の音) の 4 声で、聖歌として: ソプラノが旋律、ほかの声部は和音から。弦の和音が薄く |
| III. Kyrie (ロ短調) | 50〜80 | 06:42 の実音の上で、頭をロ短調の主題にしたフガート: アルト → ソプラノ (答唱) → バス → テノール、弦も Vn I → Vn II → Va → Vc。後半は音階の中での反行 (ファ#・ミ・ファ#・ラ) |
| IV. Stille Nacht II (ニ長調) | 80〜106 | Vn I とフルート (1 オクターヴ上) が旋律に重なり、Vn II・Va が和音、Vc・Cb が根音 |
| V. Agnus Dei (ロ短調) | 106〜130 | B-A-D-A の唱え (アルト) に、Stille Nacht の頭がロ短調でソプラノに重なる。バスの保続 (シ)、低い弦の和音、深い鐘 |
| VI. Lux aeterna — Stille Nacht III (ニ長調) | 130〜157 | 総奏: ホルンが旋律、トロンボーン・Vc・Cb が根音、弦とオーボエ・フルート、4 声。最後の「Sleep in heavenly peace」は 4 声のユニゾン。Amen (ソ → レ)、ティンパニ |
| VII. Coda (ロ短調) | 157〜181 | 06:41 の実音、高い開いた 5 度、ホルンの頭、深い鐘 |

- 和音は小節ごとに、聖歌の和声の下書き (D D D D A A D D G G D D G G D D A A D D D A D D) を優先しつつ旋律の音を含む和音を選ぶ
- 測った音量 (rms): Introitus −19 dB、聖歌 I −16、Kyrie −15、II −14、Agnus Dei −17、Lux aeterna −13、Coda −21。鐘は始め・Agnus Dei・終わりに深いもの。声なし。`compose_tablet133.py`

```bash
BANK1013=bank1013/bank.json SCORE89=score_tablet89.json python3 compose_tablet133.py bank1012b/bank.json bank1012/bank.json bank112/bank.json bank109.json src score_tablet133.json && python3 synth.py score_tablet133.json tablet133.wav && python3 video.py score_tablet133.json tablet133.wav tablet133.mp4
```

## 🎹🕯🌀 Requiem BADA — Tablet Sessions CXXXIV · Stille Nacht — Requiem nel palazzetto XVI (CXXXIII を 16 倍に伸ばして、フーガを醸す曲に, 3/4, ニ長調 / ロ短調, ♩=60, 2 時間 24 分 48 秒)

CXXXIII (181 小節、3/4) をまるごと 16 倍に (`compose_tablet105.py`)。181 × 16 = 2896 小節。すべての 12 拍 (3/4 の 4 小節) を ×16 (2 拍ごとの打ち直し)・×4 (4 回)・×1 (遠くで 8 回) の 3 つの速さで同時に鳴らし、フーガを醸す。CXXXII と同じ作り (3/4 のまま、4 声はピアノで重ねて、管弦楽はその楽器のまま、10/13 の実音は採譜のピアノに、48 拍ごとの音の量をそろえる)
- 楽章はそのまま 16 倍に: Introitus ×16 (0〜384) → Stille Nacht I ×16 (384〜800) → Kyrie ×16 (800〜1280) → Stille Nacht II ×16 (1280〜1696) → Agnus Dei ×16 (1696〜2080) → Lux aeterna ×16 (2080〜2512) → Coda ×16 (2512〜2896)
- きよしこの夜の 24 小節は 384 小節 (19 分 12 秒) の聖歌に、B-A-D-A の唱えは 1 音 16 小節に。鐘は始め・Agnus Dei・終わりの深いものだけ

```bash
python3 compose_tablet105.py score_tablet133.json score_tablet134.json bank1013/bank.json && python3 render_long.py score_tablet134.json out134 192 3
```

## 🎹🕯⛪ Requiem BADA — Tablet Sessions CXXXV · Missa pro defunctis nel palazzetto (10/13 の 2 曲をベースに、ミサ曲 — 死者のためのミサ — をベースと主題にして, ロ短調 / ニ長調, ♩=56, 13 分 41 秒)

10/13 06:41・06:42 の実音 (半音上げてロ短調に) の雰囲気 (冷たい空気の体育館、礼拝) の上に、ミサの形と主題を重ねる。主題はグレゴリオ聖歌 (パブリックドメイン) の「Requiem aeternam」(Introitus) と「Dies irae」(続唱) をロ短調に、Kyrie の主題は 06:41 の音 (CXXV の Inno の第 1 句)、Sanctus の旋律は 06:42 の音から。4 声は実音のピアノ (9/24 08:53 の音)、管弦楽は synth の合成

| 段落 | 小節 | 内容 |
|---|---|---|
| Introitus (ロ短調) | 0〜24 | 06:41 の実音。「Requiem aeternam」(レ・レ・ミ・レ・ド#・シ・レ・ミ・ファ#・ミ・レ・ド#・シ) を 4 声のユニゾンで 2 度、高い開いた 5 度の弦が pp、コントラバスの保続、共鳴、深い鐘 |
| Kyrie (ロ短調) | 24〜64 | 06:42 の実音の上で、06:41 の音から作った主題のフーガ: 提示 (アルト → ソプラノ 答唱 → バス → テノール 答唱) → Christe (反行、2 声と保続) → Kyrie (ストレッタ)。弦も主題を追いかける |
| Dies irae (ロ短調) | 64〜104 | 続唱の頭 (レ・ド#・レ・シ・ド#・ラ・シ・シ) のフガート (バス → テノール → アルト → ソプラノ)、反行、ストレッタ、4 声のユニゾンの拡大。弦のフガート (Vc → Va → Vn II → Vn I)、トロンボーンとホルンの拡大 (×2)、トランペットの頭、ティンパニが高まる |
| Sanctus (ニ長調) | 104〜136 | 06:42 の音から作った旋律を讃美歌のリズム (♩ ♩ ♩ ♩ 𝅗𝅥 𝅗𝅥) で、4 声のコラールに (和声の下書き D G D A / Bm G D A / D G A D / G A D D)。Hosanna は高いラと高い開いた 5 度 (Vn・Fl) |
| Agnus Dei (ロ短調) | 136〜164 | B-A-D-A の唱え (アルト) に「Requiem aeternam」がソプラノに 2 度重なる、バスの保続 (シ)、低い弦の和音、深い鐘 |
| Lux aeterna (ニ長調 → ロ短調) | 164〜190 | 06:41 の実音、ホルンが「Requiem aeternam」の頭、高い開いた 5 度、ニ長調の和音 (レ・ラ・ファ#、弦とフルート)、最後はロ短調の冷たい空気に戻り深い鐘 |

- 測った音量 (rms): Introitus −18〜−20 dB、Kyrie −15〜−19、Dies irae −13〜−17 (頂点)、Sanctus −15、Agnus Dei −17、Lux aeterna −20〜−27 (静かに)。mp4 は 30 MiB に収めるため 960×540・235 kbps に。`compose_tablet135.py` (CXXVII の録音・bank・和声の関数を使う)

```bash
BANK1013=bank1013/bank.json SCORE89=score_tablet89.json python3 compose_tablet135.py bank1012b/bank.json bank1012/bank.json bank112/bank.json bank109.json src score_tablet135.json && python3 synth.py score_tablet135.json tablet135.wav && python3 video.py score_tablet135.json tablet135.wav tablet135.mp4
```

## 🎹⛪🎻 Requiem BADA — Tablet Sessions CXXXVI · Missa nel palazzetto (10/13・10/12・10/03 の 11 曲をベースに、雰囲気に合うように、キリスト教会のミサ曲を主題に, ロ短調 / ニ長調, ♩=56, 16 分 41 秒)

11 の録音 (半音上げてロ短調に; 13:06 は全音上げてニ長調に; 長いものは始めの 55〜60 秒) を段落ごとに敷き、その上にミサ通常文 (Kyrie・Gloria・Credo・Sanctus・Benedictus・Agnus Dei) の形で、録音の音から作った聖歌風の主題を実音のピアノの 4 声と管弦楽で。主題はすべて録音の音から (聖歌の引用はなし)

| 段落 | 小節 | 録音 | 内容 |
|---|---|---|---|
| Kyrie (ロ短調) | 0〜48 | 10/13 06:41 → 10/12 06:27 → 10/13 06:42 | 06:41 の音から作った主題 (CXXV の Inno の第 1 句) のフーガ (アルト → ソプラノ 答唱 → バス → テノール 答唱) → Christe (反行の 2 声と保続) → Kyrie II (2 重のストレッタ、弦も追う)。高い開いた 5 度、深い鐘 |
| Gloria (ニ長調) | 48〜96 | 10/03 13:27 → 13:24 → 13:22 | 13:27 の主題 (CXXVII の第 2 主題) のフガート、弦・フルート・トランペット → Et in terra pax (13:24 の音の唱えをユニゾンで静かに) → Amen (ストレッタ、トランペット、トロンボーンの拡大、ティンパニ) |
| Credo (ロ短調) | 96〜150 | 10/12 13:03 → 13:06 → 13:07 | 13:03 の音の唱え (ユニゾン、ほぼ 1 音のレチタティーヴォ風) → Et incarnatus est (13:06 の讃美歌をニ長調のコラールで、弦) → Et resurrexit (子守歌の大黒柱の主題のフガート、反行、ホルン・トロンボーンの拡大、ティンパニ) |
| Sanctus (ニ長調) | 150〜190 | 10/12 06:30 → 10/03 13:19 | 06:42 の音から作った旋律の 4 声のコラール (和声の下書き D G D A / Bm G D A / …) → Benedictus (06:27 の音の旋律をソプラノが独唱、フルート、13:19 の共鳴) → Hosanna (高いラ、高い開いた 5 度) |
| Agnus Dei (ロ短調 → ニ長調) | 190〜232 | 10/13 06:41 → 06:42 | B-A-D-A の唱え (アルト) に Kyrie の主題がソプラノに重なる、バスの保続、深い鐘 → Dona nobis pacem (Sanctus の旋律のコラール、Vn I・フルート) → pacem (ニ長調の和音、弦・ホルン、深い鐘) |

- 測った音量 (rms): Kyrie −16〜−21 dB、Gloria −13〜−21、Credo −15〜−16 (唱えのあとに 2 小節の間)、Sanctus −15〜−21、Agnus Dei −17〜−18
- mp4 は 30 MiB に収めるため 2 つに (Kyrie〜Credo 10 分 43 秒、Sanctus〜Agnus Dei 5 分 58 秒; 960×540)。10/03 13:19 の喘ぎ処理済み wav は `dip_breath.py` で作る。`compose_tablet136.py` (CXXVII の録音・bank・和声の関数を使う)

```bash
python3 dip_breath.py src/20261003_131932.wav src/20261003_131932_clean.wav
BANK1013=bank1013/bank.json SCORE89=score_tablet89.json python3 compose_tablet136.py bank1012b/bank.json bank1012/bank.json bank112/bank.json bank109.json src score_tablet136.json && python3 synth.py score_tablet136.json tablet136.wav && python3 video.py score_tablet136.json tablet136.wav tablet136.mp4
```

## 🎻🇺🇸⛪ Requiem BADA — Tablet Sessions CXXXVII · Missa in si minore sull'inno americano (10/13 の 2 曲を雰囲気に、バッハのミサ曲の形に、モーツァルトのレクイエムを舞台にして、アメリカ国歌を主題に, ロ短調 / ニ長調, ♩=56 / 72, 18 分 10 秒)

形はバッハのロ短調ミサ、舞台 (音の情景) はモーツァルトのレクイエム、主題はアメリカ国歌 The Star-Spangled Banner (music21 の収録譜、ニ長調; `ssb_melody.json`)。バッハ・モーツァルトの旋律の引用はなく、形と様式 (フーガ・古様式・固執低音・歩く低音・ため息・トレモロ・独唱) だけ。管弦楽だけ (synth の合成; クラリネットがバセットホルンの代わり)。10/13 06:41・06:42 の実音 (半音上げてロ短調に) が Kyrie I・Christe・Agnus Dei・Dona nobis pacem に小さく。4 声 (ピアノ) は使わないので、bank1013 (10/13 の 2 曲から) と喘ぎ処理済みの wav だけで作れる

| 段落 | 小節 | 内容 |
|---|---|---|
| Kyrie I (ロ短調, ♩=56) | 0〜40 | Introitus の舞台: 06:41 の実音、歩く低音 (Cb・Vc、根音と 5 度を 1 拍ずつ)、低いクラリネット、トロンボーンの和音。国歌の頭をロ短調にした主題 (ファ#・レ・シ・レ・ファ#・シ) のフーガ: Vn II → Vn I (答唱) → Va → Vc、下行の対主題、2 回目の提示、ストレッタ、ティンパニ、開いた 5 度で閉じる |
| Christe (ニ長調, ♩=72) | 40〜64 | 二重唱: フルートとオーボエ、のちに Vn I・Vn II が国歌の第 2 句を 1 小節遅れのカノンで。06:42 の実音、Vc・Cb の根音 |
| Kyrie II (ロ短調, ♩=56) | 64〜88 | 古様式: 主題の拡大 (×2) が Vc・トロンボーン → Va・ホルン → Vn II → Vn I と長い音で重なる、クラリネット、開いた 5 度 |
| Gloria (ニ長調, ♩=72) | 88〜108 | トランペットとティンパニの頭、弦のトレモロ、「rockets' red glare」の句のフガート (Vn I → Vn II → Va → Vc)、フルート、トランペット |
| Et in terra pax (ロ短調) | 108〜124 | 静かに: クラリネットの頭 (ロ短調)、オーボエの反行、低い弦、トロンボーン、ティンパニの小さな拍 |
| Crucifixus (ロ短調, ♩=56) | 124〜152 | 半音で下る固執低音 (シ・ラ#・ラ・ソ#・ソ・ファ#・ファ#・シ、2 小節; 和音 Bm・F#/A#・D/A・Em/G・G・F#7・Bm) を 14 回。その上に国歌の最後の句 (O say does that star-spangled banner) の拡大 (×2) がオーボエ → ホルン → Vn I に、弦のため息 (上の隣の音 → 和音の音の 2 音のスラー) |
| Et resurrexit (ニ長調, ♩=72) | 152〜172 | 国歌の第 1・2 句を総奏で 2 度 (トランペット・Vn I・フルート・ホルン)、Vn II・Va の 8 分音符、Vc・Cb・トロンボーンの根音、ティンパニ |
| Sanctus (ニ長調, ♩=56) | 172〜184 | 弦のトレモロ、トランペット・ホルン・Vn I の頭の拡大、トロンボーン・Cb の和音、ティンパニ |
| Hosanna (ニ長調, ♩=72) | 184〜196 | 頭のフガート (Vn I → Vn II → Va → Vc)、フルート・トランペット・トロンボーン |
| Benedictus (ニ長調, ♩=56) | 196〜216 | フルート → オーボエ → クラリネット → ホルンの四重奏が第 2 句を模倣で、弦は短い根音 (ピツィカートのように) |
| Agnus Dei (ロ短調, ♩=56) | 216〜244 | 独唱: クラリネットが最後の句をロ短調の上で (2 度、オーボエが寄り添う)、弦のため息、歩く低音、トロンボーン、ホルンの頭の拡大、06:41 の実音、深い鐘。ファ# の属和音からニ長調へ |
| Dona nobis pacem (ニ長調, ♩=72) | 244〜280 | 国歌の全曲を総奏で (CXXVIII の総奏と同じ作り)、06:42 の実音、ニ長調の和音 (弦・ホルン・トランペット・フルート)、深い鐘 |

- 和音は旋律の音を含む和音を半小節ごとに選ぶ。録音が鳴っている拍はその録音の和音を優先し、鳴っていない拍は同じ和音の繰り返しを少し避けて動かす (`harm_fit`, `RECQ`)
- 段落ごとの音量を均す (総奏の Dona nobis pacem に合わせて正規化されるとほかが −25 dB ほどになるので、総奏を 0.75 倍、静かな段落を 1.5〜2.4 倍に)。測った音量 (rms): Kyrie I −21 dB、Christe −20、Kyrie II −18〜−24、Gloria −17〜−23、Et in terra pax −20、Crucifixus −19、Et resurrexit −17、Sanctus −16、Hosanna −19、Benedictus −19、Agnus Dei −19〜−23、Dona nobis pacem −13 (頂点)
- mp4 は 30 MiB に収めるため 2 つに (Kyrie I〜Et resurrexit 11 分 1 秒、Sanctus〜Dona nobis pacem 7 分 9 秒; 960×540)。`compose_tablet137.py` (ほかの bank に依存しない)

```bash
python3 build_sampler.py bank1013 20261013_064129.mp3 20261013_064238.mp3   # 録音の採譜 (和音) のため
ffmpeg -i 20261013_064129.mp3 -ac 1 -ar 44100 src/20261013_064129.wav && python3 dip_breath.py src/20261013_064129.wav src/20261013_064129_clean.wav   # 06:42 も同じく
python3 compose_tablet137.py bank1013/bank.json src score_tablet137.json && python3 synth.py score_tablet137.json tablet137.wav && python3 video.py score_tablet137.json tablet137.wav tablet137.mp4
```

## 🎌🎻❄ Requiem BADA — Tablet Sessions CXXXVIII · Kimigayo nel palazzetto (10/13 の 2 曲を雰囲気に、ニ長調の君が代を — 剣道の県大会の試合会場で全員が聞く、冷たい空気の会場に静かに流れる曲に, ニ長調 / ロ短調, ♩=52, 6 分 54 秒)

旋律は君が代 (林廣守、公有; XXIX の採譜、主音レ、44 拍 = 11 小節)。ニ長調の和音 (D・G・A・Bm・Em、ド♮の所は C・Am) で、館内放送のように遠く静かに。舞台は冷たい空気の総合体育館: 10/13 06:41・06:42 の実音 (半音上げてロ短調に)、高い開いた 5 度の弦が pp、コントラバスの保続、低いクラリネット、深い鐘。管弦楽だけ (synth の合成)、長めの残響

| 段落 | 小節 | 内容 |
|---|---|---|
| Introduzione (ロ短調) | 0〜20 | 06:41 の実音、高い開いた 5 度 (Vn・Va, pp)、コントラバスの保続、低いクラリネット — ホルンが「君が代は」を遠くで 2 度、深い鐘がひとつ |
| Kimigayo I (ニ長調) | 20〜32 | 君が代の全曲: Vn I が旋律 (pp)、クラリネットが 1 オクターヴ下、Vn II・Va の和音、Vc・Cb の根音 — 全員が立って聞く静けさ |
| Interludio (ロ短調) | 32〜50 | 06:42 の実音。「千代に八千代に」「さざれ石の」の句がホルン → オーボエ → クラリネット → Vc と静かに追いかける (フーガの気配)、高い開いた 5 度、ラの属音からニ長調へ |
| Kimigayo II (ニ長調) | 50〜64 | 2 度目: フルート (1 オクターヴ上) とホルンが加わる、トロンボーンの根音、「巌となりて」にティンパニの小さなロール — それでも静かに |
| ユニゾンのレ | 64〜72 | 「君が代は」を弦のオクターヴのユニゾンで pp、最後はレだけ (国歌の終わりの斉唱のように) |
| Coda (ロ短調) | 72〜88 | 06:41 の実音、高い開いた 5 度、ホルンの「君が代は」、低いクラリネット — 深い鐘 |

- 和音は旋律の音を含む和音を半小節ごとに (録音が鳴っている拍はその和音を優先、鳴っていない拍は同じ和音の繰り返しを少し避ける)。sus4 は使わず、ニ長調をはっきりと
- 測った音量 (rms): Introduzione −15〜−18 dB、Kimigayo I −15、Interludio −14〜−18、Kimigayo II −12 (いちばん大きい所でも静か)、ユニゾン −15〜−17、Coda −16〜−19。`compose_tablet138.py` (CXXXVII と同じく bank1013 と 10/13 の wav だけで作れる)

```bash
python3 compose_tablet138.py bank1013/bank.json src score_tablet138.json && python3 synth.py score_tablet138.json tablet138.wav && python3 video.py score_tablet138.json tablet138.wav tablet138.mp4
```

## 🎹🎺🕯 Requiem BADA — Tablet Sessions CXXXIX · Lebewohl — Requiem sulla ninna nanna (tablet117 の曲に合わせて、ベートーヴェンの「告別」の動機を被せて、requiem に仕上げる, 変ロ短調 → ヘ長調 → ヘ短調 → 変ロ長調, ♩=60, 13 分 12 秒)

土台は CXVII · Ninna nanna 10/03 (tablet117.mp4 の音をそのまま、表として; 4 段階、♩=60 → 44)。被せる主題はベートーヴェンのピアノ・ソナタ第 26 番「告別」(Les Adieux, Op. 81a, 1810 年、公有) の冒頭「Le-be-wohl」の動機 — ソ・ファ・ミ (角笛の別れの呼び声) — を各段階の調で。「別れの曲」として有名なのはショパンの練習曲 Op. 10-3 だが、依頼の「ベートーヴェン」に従い「告別」の動機を使った (ほかの旋律の引用はなし)。被せるのは管弦楽だけ (synth の合成)。♩=60 で 1 拍 = 1 秒にして、土台のテンポの変化は和音の採譜 (`build_sampler`、2164 区間) で追う

| 段落 | 小節 (秒) | 土台 (CXVII) | 被せるもの |
|---|---|---|---|
| I. Introitus (変ロ短調) | 0〜38 | くつろぎ (10/03 13:24) | ホルンの Lebewohl (ファ・ミ♭・レ♭、拡大 ×2) が遠くで 5 度呼び交わし、低いクラリネットが答える。高い開いた 5 度 (シ♭・ファ) の弦が pp、コントラバスの保続、深い鐘 |
| II. Kyrie (ヘ長調) | 38〜80 | 暖まり (9/24 11:18) | Lebewohl (ド・シ♭・ラ) のカノン: フルート → オーボエ → クラリネット → ホルン (2 小節ずつ、2 度)、弦のフガート (ソ・ファ・ミ・レ・ド・ミ)、薄い和音と根音 |
| III. Lacrimosa (ヘ短調) | 80〜141 | 冷え (9/24 08:49、♩=60 → 50) | Lebewohl (ド・シ♭・ラ♭) の拡大が Vn I・Va に 7 度、弦のため息 (2 音のスラー)、半音で下る低音 (ファ・ミ・ミ♭・レ・レ♭・ド、2 小節 × 8)、トロンボーンの和音、ティンパニの遠い拍、オーボエの展開 |
| IV. Agnus Dei — Lux aeterna (変ロ長調) | 141〜196 | 眠り (10/03 13:27、♩=50 → 44) | Lebewohl (ファ・ミ♭・レ) の大きな拡大 (×4) がホルン → Vn I → フルート → ホルンに、高い開いた 5 度 (ファ・シ♭) が pp、低い弦の和音 — 土台が小さいので被せるものも 0.6 倍に、最後は深い鐘と一緒に消える |

- 和音は土台の採譜 (拍ごと) を優先しつつ主題の音を含む和音を選ぶ (`harm_fit`, `RECQ`)。Lacrimosa の下る低音の区間は和音を固定 (Fm・C/E・Fm/E♭・B♭m/D♭・D♭・C7)
- 測った音量 (rms、土台込み): Introitus −18 → −13 dB、Kyrie −15〜−18、Lacrimosa −14〜−20、Agnus Dei −20〜−24 (静かに消える)。被せる管弦楽は土台より 3 dB ほど下 (Kyrie・Lacrimosa で測って)
- mp4 は 30 MiB に収めるため 960×540・250 kbps に。`compose_tablet139.py` (bank117 と tablet117 の wav だけで作れる)

```bash
ffmpeg -i tablet117.mp4 -vn -ac 1 -ar 44100 src/20261003_117000.wav && python3 build_sampler.py bank117 src/20261003_117000.wav   # 土台の採譜 (和音)
python3 compose_tablet139.py bank117/bank.json src score_tablet139.json && python3 synth.py score_tablet139.json tablet139.wav && python3 video.py score_tablet139.json tablet139.wav tablet139.mp4
```

## 🎻🎹🍂 Requiem BADA — Tablet Sessions CXL · Sinfonia della tristezza (tablet139 の曲をショパンの「別れの曲」に合わせて、シンフォニーで作り換える, 変ニ長調 → ヘ長調 → ヘ短調 / 変イ長調 → 変ロ長調, ♩=60, 13 分 24 秒)

土台は CXXXIX · Lebewohl (tablet139.mp4 の音をそのまま; 4 段階)。主題はショパンの練習曲 Op. 10-3 ホ長調「別れの曲」(Tristesse、1832 年、公有) の旋律の頭 — **記憶からの採譜** (この環境には楽譜のコーパスもネットも無いので; 細部は原曲と違いうる): ソ# | シ ラ ソ# ファ# ソ# ファ# ミ レ# ミ ／ 上る句 ソ# ラ シ ド# レ# ミ レ# ド# シ ラ ソ# ファ# ミ レ# ミ (16.5 拍)。各段階の調に移して (変ニ長調 = 変ロ短調の平行長調、ヘ長調、変イ長調 = ヘ短調の平行長調、変ロ長調)。被せるのはシンフォニー (管弦楽だけ、synth の合成)

| 段落 | 小節 (秒) | 土台 | シンフォニー |
|---|---|---|---|
| I. Tristesse — 弦が歌う (変ニ長調) | 0〜38 | 変ロ短調 (くつろぎ) | Vn I が旋律を 3 度 (2 度目はホルンが支え、3 度目は 1 オクターヴ上でフルートと)、Vn II・Va の和音、Vc・Cb の根音、高い開いた 5 度、深い鐘 |
| II. 木管から総奏へ (ヘ長調) | 38〜80 | ヘ長調 (暖まり) | フルートとオーボエ → クラリネットとホルン → 総奏の第 1 主題 (Vn I・フルート・ホルン・トランペット、Va・トロンボーンの和音、ティンパニ) → 上る句を総奏で |
| III. 中間部 — 嵐 (ヘ短調 → 変イ長調) | 80〜141 | ヘ短調 (冷え) | 旋律の頭が短調の上で Va・クラリネット → Vc・ホルンに → 原曲の中間部のように弦のトレモロ、Vc・Cb の半音の動き (Fm・D♭・B♭m・C7・A♭ の固定の和音)、トロンボーン・ホルン、ティンパニの高まり、Vn I とフルートが半音で下る → 鎮まって旋律が変イ長調で (Vn I → Va) |
| IV. 再現と結尾 (変ロ長調) | 141〜199 | 変ロ長調 (眠り) | 旋律を総奏で 2 度 (2 度目は 1 オクターヴ上)、Va・トロンボーンの和音、ティンパニ → 旋律の頭だけが Vn I → ホルンに残り、高い開いた 5 度 (ファ・シ♭) と深い鐘で消える |

- 和音は土台の採譜 (`build_sampler`、2555 区間) を拍ごとに優先しつつ主題の音を含む和音を選ぶ。土台が小さい所 (III の始め、IV の総奏) は被せる管弦楽を 1.3〜1.4 倍に
- mp4 は 30 MiB に収めるため 960×540・245 kbps に。`compose_tablet140.py` (bank139 と tablet139 の wav だけで作れる)

```bash
ffmpeg -i tablet139.mp4 -vn -ac 1 -ar 44100 src/20261105_139000.wav && python3 build_sampler.py bank139 src/20261105_139000.wav
python3 compose_tablet140.py bank139/bank.json src score_tablet140.json && python3 synth.py score_tablet140.json tablet140.wav && python3 video.py score_tablet140.json tablet140.wav tablet140.mp4
```

## 🎻🍂🌀 Requiem BADA — Tablet Sessions CXLI · Sinfonia della tristezza XVI (CXL を 16 倍に伸ばして、フーガを醸す曲に, 変ニ長調 → ヘ長調 → ヘ短調 / 変イ長調 → 変ロ長調, ♩=60, 3 時間 32 分 16 秒)

CXL (199 小節) をまるごと 16 倍に (`compose_tablet105.py`)。199 × 16 = 3184 小節。すべての 3 小節を ×16 (2 拍ごとの打ち直し)・×4 (4 回)・×1 (遠くで 8 回) の 3 つの速さで同時に鳴らし、フーガを醸す。管弦楽の層はその楽器のまま
- 土台 (tablet139 の音) は 16 倍には伸ばせないので採譜に置き換えるが、今回はピアノの 1 音の bank が無いので **弦で** (`strings`: 採譜の上 2 音を音域で Vn II・Va・Vc に、0.25 秒未満の音は省く) — `compose_tablet105.py` の 4 つ目の引数
- 楽章はそのまま 16 倍に: I. Tristesse ×16 (0〜608) → II. 木管から総奏へ ×16 (608〜1280) → III. 中間部の嵐 ×16 (1280〜2256) → IV. 再現と結尾 ×16 (2256〜3184)。ショパンの「別れの曲」の旋律 (記憶からの採譜) は 16 倍で 1 句 (16.5 拍) が 4 分 24 秒に
- 48 拍ごとの音の量をそろえる (`equalize(orch=True)`)。要所を短く合成して測った音量 (rms): I −15 dB、II −14、III (嵐) −13、IV (総奏) −13

```bash
python3 compose_tablet105.py score_tablet140.json score_tablet141.json bank139/bank.json strings && python3 render_long.py score_tablet141.json out141 192 3
```

## 🎸🌀🎻 Requiem BADA — Tablet Sessions CXLII · Ballata ipnotica (tablet140 の曲に、LUNA SEA の「ray」のバラードの響きを共鳴させて、洗脳的な曲に, 変ニ長調 → ヘ長調 → ヘ短調 → 変ロ長調, ♩=60, 13 分 35 秒)

土台は CXL · Sinfonia della tristezza (tablet140.mp4 の音をそのまま、表として)。共鳴させるのは 1990 年代の日本のロック・バラード (LUNA SEA の「ray」のバラードのような) の**様式だけ** (旋律の引用はなし): クリーンなアルペジオ (8 分音符、左右に振って、全曲)、4 つの和音の輪 vi → IV → I → V を各段階の調で (B♭m G♭ D♭ A♭ / Dm B♭ F C / Fm D♭ A♭ E♭ / Gm E♭ B♭ F)、柔らかいロックのドラム (キック・スネア・ハイハット → サビはライドとクラッシュ、タムのフィル)、シンセ・ベースの根音、サビでは歪んだギターのパワーコードと弦のトレモロ。短い動機 (ソ・ラ・ソ・ミ、短調ではソ・ラ♭・ソ・ミ♭) を 2 小節ごとに繰り返して洗脳的に

| 段落 | 小節 | 内容 |
|---|---|---|
| I. 序 (変ニ長調) | 0〜38 | アルペジオと弦のパッドだけ、高い開いた 5 度の共鳴、動機が Vn I で遠くに、深い鐘 |
| II. A メロ (ヘ長調) | 38〜80 | ドラムとベースが入る、動機にフルートとホルン、弦の和音 |
| III. サビの嵐 (ヘ短調) | 80〜141 | 歪んだギター、クラッシュとライド、8 小節ごとのタムのフィル、動機にトランペットと Vn I、弦のトレモロ → 130 小節から鎮まってアルペジオと動機だけに |
| IV. 大サビと溶解 (変ロ長調) | 141〜202 | 総奏のサビ (ギター・ドラム・ベース・弦・動機の重ね: トランペット・Vn I・フルート・ホルン・Vn II) → 175 小節から少しずつ消えて、アルペジオと高い開いた 5 度だけが残り、深い鐘と消える |

- 測った音量 (rms、土台込み): 序 −16〜−20 dB、A メロ −14〜−16、サビ −13〜−14、大サビ −14、溶解 −18 → −26。ドラムは `DRUM_G` 0.33 (CXX と同じ)、ギター 0.3、アルペジオ 0.5〜0.6
- `video.py`: 管弦楽にロックバンドも重ねた曲 (`band_gain` + `orchestra`) の色を追加。mp4 は 30 MiB に収めるため 960×540・240 kbps に。`compose_tablet142.py` (bank140 と tablet140 の wav だけで作れる)

```bash
ffmpeg -i tablet140.mp4 -vn -ac 1 -ar 44100 src/20261105_140000.wav && python3 build_sampler.py bank140 src/20261105_140000.wav
python3 compose_tablet142.py bank140/bank.json src score_tablet142.json && python3 synth.py score_tablet142.json tablet142.wav && python3 video.py score_tablet142.json tablet142.wav tablet142.mp4
```

## 🎻🕯🌀 Requiem BADA — Tablet Sessions CXLIII · Erbarm dich mein — BWV 721 ipnotico (tablet142 の曲に、バッハの BWV 721 を共鳴的洗脳の仕上がりに, 変ロ短調 → ニ短調 → ヘ短調 → ト短調, ♩=60, 13 分 47 秒)

土台は CXLII · Ballata ipnotica (tablet142 の音をそのまま、表として; 4 つの和音の輪)。被せるのはバッハのコラール前奏曲 BWV 721「Erbarm dich mein, o Herre Gott」の**書法** — 8 分音符で打ち続ける和音 (脈) の上に、コラールの定旋律を長い音で。定旋律はコラール「Erbarm dich mein, o Herre Gott」(music21 の収録譜 bach/bwv305 のソプラノ、イ短調、52 拍; `erbarm_melody.json`) を 2 倍に伸ばして (26 小節)、各段階の関係短調に移す (+1・+5・+8・−2)。被せるのは管弦楽だけ (synth の合成)

| 段落 | 小節 | 内容 |
|---|---|---|
| I. 脈と定旋律 (変ロ短調) | 0〜38 | 打ち続ける和音 (Vn II・Va、pp) が始まり、ホルンが定旋律を遠くで (1 オクターヴ下)、コントラバスの保続、深い鐘 |
| II. 定旋律が近づく (ニ短調) | 38〜80 | 定旋律がクラリネットと Vn I に、脈に Vc とトロンボーンの和音が加わる |
| III. 脈が強く (ヘ短調) | 80〜141 | 定旋律がトランペットと Vn I (1 オクターヴ上)、ホルンに、脈が強く (トロンボーンも)、ティンパニが脈に → 2 度目は定旋律が低く (Vc・Cb、2 オクターヴ下)、オーボエが上で |
| IV. 総奏と消える脈 (ト短調) | 141〜205 | 総奏の定旋律 (Vn I・フルート・トランペット・ホルン)、ティンパニ → ホルンだけの定旋律、脈が少しずつ消えていき、高い開いた 5 度の共鳴と深い鐘 |

- 和音は土台の 4 つの和音の輪を優先しつつ定旋律の音を含む和音を半小節ごとに選ぶ (`harm_fit`)
- 測った音量 (rms、土台込み): I −16〜−21 dB、II −14〜−17、III −13〜−18、IV −14 → −23 (消える)。mp4 は 30 MiB に収めるため 960×540 に。`compose_tablet143.py` (土台の wav は CXLII の譜面から合成し直す)

```bash
python3 synth.py score_tablet142.json src/20261105_142000.wav   # 土台
python3 compose_tablet143.py bank142.json src score_tablet143.json && python3 synth.py score_tablet143.json tablet143.wav && python3 video.py score_tablet143.json tablet143.wav tablet143.mp4
```

## 🎹🕯🌀 Requiem BADA — Tablet Sessions CXLIV · Erbarm dich mein — BWV 721 al pianoforte (電子音ではなく、グランドピアノの音で、バッハの BWV 721 を共鳴的洗脳の仕上がりに — tablet117・tablet140 を材料に, 変ロ短調 → ニ短調 → ヘ短調 → ト短調, ♩=60, 13 分 11 秒)

合成は**グランドピアノだけ** (style `elegia`、シンセ不使用)。土台は tablet117 (CXVII — タブレットの実音のピアノ) の音をそのまま表に (0.7)、tablet140 からは和音の流れ (採譜) だけを借りる。被せるのはバッハのコラール前奏曲 BWV 721「Erbarm dich mein, o Herre Gott」の書法: 8 分音符で打ち続ける和音 (脈) の上にコラールの定旋律を長い音で
- ソプラノ = 定旋律 (コラール「Erbarm dich mein」、music21 の bach/bwv305 のソプラノ、2 倍に伸ばして 26 小節) を 6 度: 変ロ短調 (7 小節〜) → ニ短調 (41〜) → ヘ短調 (83〜、112〜は 1 オクターヴ下) → ト短調 (144〜、173〜は曲の終わりで切る)
- アルト・テノール・バス = 8 分音符で打ち続ける和音 (上・中・低の和音の音、全曲 4925 音)。低いペダルの音 (L) が 38 小節から小節ごとに、高い共鳴 (H) が定旋律の反響として pp
- 強弱: 脈は I で pp (dyn 0.3) → II 0.5 → III 0.95 (頂点) → 0.7 → IV 0.8 → 少しずつ消える (0.08 まで)。ピアノの vel は 0.62·dyn + 0.08 なので幅を大きく取る。測った音量 (rms、土台込み): I −16 dB、II −15〜−16、III −13 (頂点)、IV −14 → −17
- 和音は tablet140 の採譜を優先しつつ定旋律の音を含む和音を半小節ごとに。鐘なし、声なし。mp4 は 30 MiB に収めるため 960×540 に。`compose_tablet144.py`

```bash
ffmpeg -i tablet117.mp4 -vn -ac 1 -ar 44100 src/20261003_117000.wav   # 土台 (実音のピアノ)
python3 compose_tablet144.py bank140/bank.json src score_tablet144.json && python3 synth.py score_tablet144.json tablet144.wav && python3 video.py score_tablet144.json tablet144.wav tablet144.mp4
```

## 🎹🌀🕯 Requiem BADA — Tablet Sessions CXLV · Mantra del pilastro (11/06 の 2 曲を雰囲気に、tablet117 と tablet144 をメインテーマにして、洗脳的な曲に, ニ短調, ♩=60, 10 分 56 秒)

雰囲気は 2026/11/06 06:39 (Gmaj7・D7・Dm7 — ト長調〜ニ・ドリア) と 06:42 (F・Fmaj7・E・C — ヘ長調) の実音 (喘ぎの区間だけ下げて、そのまま)。メインテーマは tablet117 (CXVII) の**大黒柱の主題** (ド・ファ・ソ・ファ・ソ・ファ・ミ・レ、変ロ短調 → ニ短調) と tablet144 (CXLIV) の**定旋律「Erbarm dich mein, o Herre Gott」** (イ短調 → ニ短調)。4 声は 11/06 06:42 の実音のピアノの 1 音 (`build_sampler` で 11 音) のサンプラー、高い共鳴と低いペダルは合成のピアノ。電子音なし、鐘なし、声なし

| 段落 | 小節 | 実音 | 内容 |
|---|---|---|---|
| I. 序 | 0〜44 | 06:39 (全部、160 秒) | BWV 721 の打ち続ける和音 (8 分音符、バスとテノール) が pp で始まり、大黒柱の主題がアルトで 4 小節ごとに 8 度 (マントラ)、後半はテノールが 1 オクターヴ下で重なる |
| II. Erbarm dich | 44〜104 | 06:42 (全部、227 秒) | ソプラノが定旋律 (2 倍に伸ばして 26 小節) を 2 度、途中からテノールが大黒柱を 2 小節ごとに、2 度目はアルトのマントラ (2 小節ごと 13 度) と。低いペダルの音、高い共鳴 |
| III. 二重 | 104〜136 | 06:39 (始めの 80 秒) | ソプラノが大黒柱の拡大 (×2) を 4 度、テノールが定旋律 (そのままの速さ) を 2 度、アルトのマントラ、脈は頂点 (dyn 0.9) |
| IV. 消える | 136〜162 | 06:42 (150 秒から 76 秒) | 脈が少しずつ消え (dyn 0.7 → 0.08)、大黒柱の頭 (ド・ファ) だけがアルトで 2 小節ごとに、高い共鳴が反響 |

- 和音は録音の採譜 (拍ごと) を優先しつつ主題の音を含む和音を半小節ごとに選ぶ (候補にニ短調・ヘ長調・ト長調の和音)。声部の重ね (PF の層) は主題の音を 1.3 倍に
- 測った音量 (rms、実音込み): 序 −19〜−23 dB (pp)、Erbarm dich −13〜−16、二重 −13〜−15 (頂点)、消える −16 → 無音。mp4 は 30 MiB に収めるため 960×540 に。`compose_tablet145.py`

```bash
python3 build_sampler.py bank1106 20261106_063938.mp3 20261106_064228.mp3   # 採譜と 06:42 の 1 音 (11 音)
ffmpeg -i 20261106_063938.mp3 -ac 1 -ar 44100 src/20261106_063938.wav && python3 dip_breath.py src/20261106_063938.wav src/20261106_063938_clean.wav   # 06:42 も同じく
python3 compose_tablet145.py bank1106/bank.json src score_tablet145.json && python3 synth.py score_tablet145.json tablet145.wav && python3 video.py score_tablet145.json tablet145.wav tablet145.mp4
```

## 🎹🌙🍂 Requiem BADA — Tablet Sessions CXLVI · Addio sul sonno (2026/11/06 の 2 曲をメインにして、バックで tablet117 を睡眠導入剤に混ぜて、ショパンとベートーヴェンの別れの曲を雰囲気に合わせて, ト長調 / ヘ長調, ♩=60, 11 分 4 秒)

メイン (表) は 11/06 06:39 (ト長調〜ニ・ドリア、160 秒) → 06:42 (ヘ長調、227 秒) → 06:39 (2 度目) → 06:42 の終わり (76 秒) の実音 (喘ぎの区間だけ下げて、そのまま; 0.58〜0.7)。バックには tablet117 (CXVII · Ninna nanna 10/03 — 眠りへの曲) を小さく全曲に (0.22、睡眠導入剤)。別れの曲はショパン Op. 10-3 の旋律の頭 (記憶からの採譜、2 倍に伸ばして録音の調に) とベートーヴェン「告別」の Lebewohl (ソ・ファ・ミ) の 2 つの動機だけ。4 声は 11/06 06:42 の実音のピアノの 1 音のサンプラー、高い共鳴と低いペダルは合成のピアノ。鐘なし、声なし、脈なし (眠りのために、間を多く)

| 段落 | 小節 | 実音 | 別れの曲 |
|---|---|---|---|
| I. 06:39 (ト長調) | 0〜42 | 06:39 | ソプラノがショパンの頭 (2 倍に、ト長調) を 2 度 (2 度目は上る句まで)、アルトとテノールが Lebewohl (レ・ド・シ) で答える |
| II. 06:42 (ヘ長調) | 42〜100 | 06:42 | Lebewohl (ド・シ♭・ラ) がテノールに低く、ショパンの頭をヘ長調で、上る句をソプラノが 1 オクターヴ上で pp、頭をもう一度 |
| III. 06:39 (ト長調) | 100〜142 | 06:39 (2 度目) | 別れの曲の頭がアルトに (1 オクターヴ下)、Lebewohl がソプラノに高く、テノールが上る句を 4 倍にゆっくり、頭をソプラノで |
| IV. 06:42 の終わり (ヘ長調) | 142〜164 | 06:42 (150 秒から) | Lebewohl だけが遠くで 3 度 (アルト → テノール → バス、だんだん低く)、高い共鳴が消える |

- 和音は録音の採譜 (拍ごと) を優先しつつ動機の音を含む和音を半小節ごとに (ト長調・ヘ長調の候補)。低いペダルの音は 2 小節ごと pp、高い共鳴は頭の反響
- 測った音量 (rms、実音込み): I −18〜−22 dB、II −15〜−27 (06:42 の間の静けさも含めて)、III −19、IV −16。mp4 は 30 MiB に収めるため 960×540 に。`compose_tablet146.py` (bank1106 と 11/06・tablet117 の wav だけで作れる)

```bash
python3 compose_tablet146.py bank1106/bank.json src score_tablet146.json && python3 synth.py score_tablet146.json tablet146.wav && python3 video.py score_tablet146.json tablet146.wav tablet146.mp4
```

## 🔈🌊🌀 Requiem BADA — Tablet Sessions CXLVII · Basso profondo ipnotico (2026/11/06 の曲をメインにして、tablet117 を合わせて、両方とも高音の響く音を重低音に変換して、静かな洗脳的な曲に, ♩=60, 8 分 24 秒)

変換は `deep_bass.py`: 録音の高い帯域 (1.2〜8 kHz、ピアノの響きの倍音) を取り出して位相ボコーダーで 4 オクターヴ下げ (−48 半音)、220 Hz 以下だけを残す (28 Hz 以下は落とす)。元の低い帯域 (< 500 Hz) は 0.2〜0.3 で小さく残す。変換した 06:42 のスペクトルの重心は 199 Hz (60〜250 Hz に集まる)
- メイン: 11/06 06:42 の重低音 (227 秒) を 2 度 (0.9 / 0.85)。バック: tablet117 (眠りへの曲) の重低音を全曲に (0.5)
- 洗脳: 和音の根音 (06:42 の採譜から、31〜43 の音域) の正弦波の低音 (SUB) が 2 小節ごとにゆっくり脈打ち、2 度目は 5 度を重ねて少し深く、最後の 16 小節で消える。低いピアノの音が 4 か所にまれに。高い音は何もない。鐘なし、声なし
- 測った音量 (rms): 全曲 −13〜−15 dB で平ら (終わりだけ −16)。曲全体のスペクトルの重心は 224 Hz。mp4 は 30 MiB に収めるため 960×540 に (音は 64 kbps)。`compose_tablet147.py`

```bash
python3 deep_bass.py src/20261106_064228_clean.wav src/20261106_064228_deep.wav 4 0.3 && python3 deep_bass.py src/20261003_117000.wav src/20261003_117000_deep.wav 4 0.2
python3 compose_tablet147.py bank1106/bank.json src score_tablet147.json && python3 synth.py score_tablet147.json tablet147.wav && python3 video.py score_tablet147.json tablet147.wav tablet147.mp4
```

## 🎹🎧🌙 Requiem BADA — Tablet Sessions CXLVIII · Mescolanza (tablet117・2026/11/06 の 2 曲・トラック 18 を混ぜて, ニ短調 / ヘ長調, ♩=60, 11 分 12 秒)

4 つの音源 (すべて実音、そのまま; 11/06 は喘ぎの区間だけ下げて) を段落ごとに表と裏を入れ替えながら混ぜる。トラック 18 (wma、2 分 29 秒) はニ短調 (Dm・Gm・F・A・B♭、`build_sampler` で 468 区間)。つなぐのはトラック 18 の最上声の音から作った旋律 (ニ短調の五音に寄せて、讃美歌のリズム × 4 句) を 11/06 06:42 の実音のピアノの 1 音 (サンプラー) で

| 段落 | 小節 | 表 | 裏 | 旋律 |
|---|---|---|---|---|
| I | 0〜40 | 06:39 (160 秒、0.62) | tablet117 の始め (0.22) | 第 1 句をソプラノ、第 2 句をアルト、第 1・2 句、第 3 句をテノール低く |
| II | 40〜78 | トラック 18 (全部、0.62) | 06:42 の始め (0.28) | 第 3 句をアルト (1 オクターヴ下)、第 4 句をテノール (2 オクターヴ下)、全句を 2 倍に伸ばしてバス (2 オクターヴ下) — 実音の優しい低いピアノで (dyn 0.42)、高い共鳴は重ねない (改訂: 最初はソプラノと高い共鳴だった) |
| III | 78〜135 | 06:42 (227 秒、0.6) | tablet117 の中 (0.2)、32 小節目からトラック 18 の終わり (Dm、0.3) | 第 1 句をテノール低く、全句をソプラノ、第 1・2 句を 2 倍に |
| IV | 135〜166 | tablet117 の眠りの段階 (564 秒から、0.55) | 06:39 の終わり (0.26)、トラック 18 の始まり (0.26) | 旋律の頭だけがアルトに 4 小節ごと、高い共鳴が消える (dyn 0.55 → 0.15) |

- 和音は表の録音の採譜を優先しつつ旋律の音を含む和音を半小節ごとに。低いペダルの音 (2 小節ごと pp)、高い共鳴 (旋律の反響)。鐘なし、声なし
- 測った音量 (rms、実音込み): I −13〜−21 dB、II −14〜−19、III −15〜−28 (06:42 の間の静けさも)、IV −15〜−18。mp4 は 30 MiB に収めるため 960×540 に
- bank は 3 つ (bank1106・bank18・bank117) の recordings を合わせたもの (`bank148.json`)。`compose_tablet148.py`

```bash
ffmpeg -i track18.wma -ac 1 -ar 44100 src/20261107_180000.wav && python3 build_sampler.py bank18 src/20261107_180000.wav
python3 compose_tablet148.py bank148.json src score_tablet148.json && python3 synth.py score_tablet148.json tablet148.wav && python3 video.py score_tablet148.json tablet148.wav tablet148.mp4
```

## 🎹🎧🌀 Requiem BADA — Tablet Sessions CXLIX · Mescolanza XVI (CXLVIII を 16 倍に伸ばして、フーガを醸す曲に, ニ短調 / ヘ長調, ♩=60, 2 時間 57 分 4 秒)

CXLVIII (166 小節) をまるごと 16 倍に (`compose_tablet105.py`)。166 × 16 = 2656 小節。すべての 3 小節を ×16 (2 拍ごとの打ち直し)・×4 (4 回)・×1 (遠くで 8 回) の 3 つの速さで同時に鳴らし、フーガを醸す
- 4 つの音源 (tablet117・11/06 06:39・06:42・トラック 18) は 16 倍には伸ばせないので採譜に置き換え、11/06 06:42 の実音のピアノの 1 音 (bank148 の 11 音) で鳴らす (抜粋の始まりの位置 `off` も反映)。4 声 (つなぐ旋律) はそのまま声部として 16 倍に、ピアノで重ねる
- 段落はそのまま 16 倍に: I (06:39) ×16 (0〜640) → II (トラック 18) ×16 (640〜1248) → III (06:42) ×16 (1248〜2160) → IV (tablet117 の眠り) ×16 (2160〜2656)。高い共鳴と低いペダル (合成のピアノ) は伸ばさない

```bash
python3 compose_tablet105.py score_tablet148.json score_tablet149.json bank148.json && python3 render_long.py score_tablet149.json out149 192 3
```

## 🎹🎧🌀 Requiem BADA — Tablet Sessions CL · Mantra della traccia 8 (tablet148 とトラック 8 の 2 曲を洗脳的に, ハ長調 / イ短調, ♩=60, 11 分 36 秒)

材料は tablet148 (CXLVIII · Mescolanza、11 分 11 秒) とトラック 8 (wma、4 分 9 秒; Fmaj7・Em7・C・Am7・Dm7 — ハ長調〜イ短調、`build_sampler` で 607 区間)。どちらも実音のまま、段落ごとに表と裏を入れ替える。洗脳はトラック 8 の最上声の音から作った旋律 (ハ長調の五音、讃美歌のリズム × 4 句) の第 1 句 (4 音 + 伸ばす) をマントラのように繰り返すことと、BWV 721 の打ち続ける和音 (8 分音符、バスとテノール) の脈。4 声は 11/06 06:42 の実音のピアノの 1 音のサンプラー、低いペダルと高い共鳴は合成のピアノ。鐘なし、声なし

| 段落 | 小節 | 表 | 裏 | マントラと脈 |
|---|---|---|---|---|
| I | 0〜40 | tablet148 の始め (160 秒、0.6) | — | 脈が pp で始まり (dyn 0.4 → 0.55)、マントラがアルトで 4 小節ごとに 7 度 |
| II | 40〜102 | トラック 8 (全部、0.6) | tablet148 の中 (0.3) | マントラがアルトとテノールで 2 小節ごとに、ソプラノが全句を 2 倍に伸ばして 2 度、脈が強く (0.7 → 0.85) |
| III | 102〜140 | tablet148 の 06:42 の段落 (316 秒から、0.6) | トラック 8 の抜粋 (0.3) | マントラがソプラノ高く・テノール低く・アルトと 3 声で、脈は頂点 (0.9) |
| IV | 140〜172 | tablet148 の終わり (0.5) | トラック 8 の終わり (0.25) | 脈が少しずつ消え (0.7 → 0.08)、マントラの頭 (2 音) だけがアルトで 2 小節ごとに、高い共鳴が反響 |

- 和音は表の録音の採譜を優先しつつ旋律の音を含む和音を半小節ごとに (ハ長調・イ短調の候補)
- 測った音量 (rms、実音込み): I −32 (始まりの静けさ) → −18 dB、II −13〜−16、III −12〜−17 (頂点)、IV −15〜−17。mp4 は 30 MiB に収めるため 960×540 に。`compose_tablet150.py` (bank150 = bank148 + bank08 + tablet148 の採譜)

```bash
ffmpeg -i track08.wma -ac 1 -ar 44100 src/20261107_080000.wav && python3 build_sampler.py bank08 src/20261107_080000.wav && ffmpeg -i tablet148.mp4 -vn -ac 1 -ar 44100 src/20261107_148000.wav && python3 build_sampler.py bank148a src/20261107_148000.wav
python3 compose_tablet150.py bank150.json src score_tablet150.json && python3 synth.py score_tablet150.json tablet150.wav && python3 video.py score_tablet150.json tablet150.wav tablet150.mp4
```

## 🎹🌙🛌 Requiem BADA — Tablet Sessions CLI · Ninna nanna integrale (tablet117・トラック 8・トラック 18・2026/11/06 の 2 曲を統合して、睡眠導入剤の効く洗脳的で安らかな曲に, ト → ハ → ニ短 → ヘ → 変ロ, ♩=60, 15 分 36 秒)

5 つの音源 (すべて実音、そのまま; 11/06 は喘ぎの区間だけ下げて) を眠りの段階に沿って表と裏を入れ替えながら敷く。洗脳的で安らかに: トラック 8 の音から作った子守歌の動機 (4 音 + 伸ばす、2 倍に伸ばして 16 拍) を各段落の調で 8 小節ごと → 4 小節ごとに繰り返し、2 分音符で打つ根音の鼓動 (実音のピアノ、pp) が全曲、眠りでは 1 小節に 1 つになって消える。強弱は段階ごとに落ちる (0.45 → 0.42 → 0.36 → 0.3 → 0.1)。4 声は 11/06 06:42 の実音のピアノの 1 音のサンプラー。鐘なし、声なし、電子音なし

| 段階 | 小節 | 表 | 裏 | 動機 |
|---|---|---|---|---|
| I. くつろぎ (ト長調) | 0〜40 | 06:39 (0.55) | tablet117 の始め (0.22) | アルトで 8 小節ごとに 4 度、鼓動が始まる |
| II. 暖まり (ハ長調〜イ短調) | 40〜100 | トラック 8 (全部、0.5) | 06:42 (0.22) | ソプラノとテノールで 4 小節ごとに交互、高い共鳴が反響 |
| III. 静まり (ニ短調) | 100〜138 | トラック 18 (全部、0.42) | tablet117 の中 (0.22) | アルトに低く (ヘ長調 = 平行調) 8 小節ごと |
| IV. 冷え (ヘ長調) | 138〜195 | 06:42 (0.5) | 06:39 の終わり (0.2) | ソプラノ pp とテノール (2 オクターヴ下) で交互 |
| V. 眠り (変ロ長調) | 195〜232 | tablet117 の眠りの段階 (564 秒から、0.48) | トラック 8・18 の終わり (0.16) | 頭の 2 音だけがアルトで 4 小節ごと、鼓動は 1 小節に 1 つ、高い共鳴が消える |

- 和音は表の録音の採譜を優先しつつ動機の音を含む和音を半小節ごとに (段階ごとの調の候補)。低いペダルの音は 2 小節ごと pp
- 測った音量 (rms、実音込み): I −16〜−21 dB、II −16〜−21、III −14〜−22、IV −15〜−24、V −16 → −30 (消える)。mp4 は 30 MiB に収めるため 960×540・200 kbps に。`compose_tablet151.py` (bank150 と 5 つの wav だけで作れる)

```bash
python3 compose_tablet151.py bank150.json src score_tablet151.json && python3 synth.py score_tablet151.json tablet151.wav && python3 video.py score_tablet151.json tablet151.wav tablet151.mp4
```

## 🎹🎧🌫 Requiem BADA — Tablet Sessions CLII · Due tracce nell'aria del 06:39 (トラック 8 と 18 を合成して、2026/11/06 06:39 を醸す曲に, ト長調〜ニ・ドリア / ハ長調 / ニ短調, ♩=60, 11 分 28 秒)

材料はトラック 8 (ハ長調〜イ短調、4 分 9 秒) とトラック 18 (ニ短調、2 分 29 秒)。実音のまま重ね合わせ (表と裏を入れ替えて)、それぞれの最上声の音から作った旋律 (主題 I = トラック 8、主題 II = トラック 18; ニ・ドリア / ハ長調の音階に寄せて讃美歌のリズム × 4 句) を二重フーガのように 4 声で追いかける。醸すのは 11/06 06:39 (Gmaj7・D7・Dm7・Fmaj7): 始めと終わりに実音をそのまま、中では遠くで、録音のない所も 06:39 の和音の輪 (Gmaj7 → D7 → Dm7 → Fmaj7、2 小節ずつ) を下に敷く。4 声は 11/06 06:42 の実音のピアノの 1 音のサンプラー。鐘なし、声なし

| 段落 | 小節 | 表 | 裏 | 主題 |
|---|---|---|---|---|
| I. 06:39 の空気 | 0〜40 | 06:39 (全部、0.6) | — | 主題 I をソプラノ → アルト、主題 II をテノール → バスが提示、第 2 句も |
| II. 二重フーガ | 40〜102 | トラック 8 (全部、0.5) | トラック 18 (全部、0.3) | 主題 I (S・A) と II (T・B) が 2 小節ごとに重なり合う × 6、最後に両方の拡大 (×2) |
| III. ストレッタ | 102〜140 | トラック 18 (全部、0.5) | トラック 8 の中 (0.3)、18 小節目から 06:39 の中 (0.3) | 主題 I と II のストレッタ (1 小節ずつ、A → T → S (1 オクターヴ上) → B) × 4、主題 II の拡大を高く |
| IV. 06:39 に戻る | 140〜170 | 06:39 (始めから 115 秒、0.55) | トラック 8・18 の終わり (0.2) | 主題 I の頭がアルトに、主題 II の頭がテノールに 4 小節ごと、だんだん小さく (dyn 0.55 → 0.2) |

- 和音は表の録音の採譜を優先しつつ主題の音を含む和音を半小節ごとに。低いペダルの音 (2 小節ごと pp)、高い共鳴 (拡大の反響)
- 測った音量 (rms、実音込み): I −18〜−22 dB、II −14〜−21、III −17〜−20、IV −19〜−20。mp4 は 30 MiB に収めるため 960×540 に。`compose_tablet152.py` (bank150 と 3 つの wav だけで作れる)

```bash
python3 compose_tablet152.py bank150.json src score_tablet152.json && python3 synth.py score_tablet152.json tablet152.wav && python3 video.py score_tablet152.json tablet152.wav tablet152.mp4
```

## 🎹🌙💤 Requiem BADA — Tablet Sessions CLIII · Sonnifero ipnotico (2026/11/06 の 2 曲・tablet152・tablet117 で、洗脳的な睡眠導入剤の曲を, ト → ハ〜ニ短 → ヘ → 変ロ, ♩=60, 13 分 20 秒)

4 つの音源 (すべて実音、そのまま; 11/06 は喘ぎの区間だけ下げて) を眠りの段階に沿って表と裏を入れ替えながら敷く。洗脳は 06:42 の最上声の音から作った眠りの動機 (4 音 + 伸ばす、2 倍に伸ばして 16 拍) を各段階の調で 8 小節ごと → 4 小節ごとに繰り返すことと、2 分音符の根音の鼓動 (実音のピアノ、pp、眠りでは 1 小節に 1 つ)。強弱は 0.45 → 0.42 → 0.34 → 0.1。4 声は 11/06 06:42 の実音のピアノの 1 音のサンプラー。鐘なし、声なし、電子音なし

| 段階 | 小節 | 表 | 裏 | 動機 |
|---|---|---|---|---|
| I. くつろぎ (ト長調) | 0〜40 | 06:39 (0.55) | tablet117 の始め (0.22) | アルトで 8 小節ごとに 4 度、鼓動が始まる |
| II. 暖まり (ハ長調〜ニ短調) | 40〜102 | tablet152 の二重フーガの段落 (160 秒から 240 秒、0.5) | 06:42 (0.22) | ソプラノとテノールで 4 小節ごとに交互、高い共鳴が反響 |
| III. 冷え (ヘ長調) | 102〜160 | 06:42 (全部、0.5) | tablet152 の終わり (0.2) | アルト pp とテノール (2 オクターヴ下) で交互 |
| IV. 眠り (変ロ長調) | 160〜198 | tablet117 の眠りの段階 (564 秒から、0.48) | 06:39 の終わり (0.16) | 頭の 2 音だけがアルトで 4 小節ごと、鼓動は 1 小節に 1 つ、高い共鳴が消える |

- 和音は表の録音の採譜を優先しつつ動機の音を含む和音を半小節ごとに。tablet152 の採譜は `build_sampler` (1617 区間)
- 測った音量 (rms、実音込み): I −16〜−21 dB、II −16〜−20、III −16〜−27 (06:42 の間の静けさも)、IV −20〜−27 (消える)。mp4 は 30 MiB に収めるため 960×540 に。`compose_tablet153.py` (bank153 = bank150 + tablet152 の採譜)

```bash
ffmpeg -i tablet152.mp4 -vn -ac 1 -ar 44100 src/20261107_152000.wav && python3 build_sampler.py bank152 src/20261107_152000.wav
python3 compose_tablet153.py bank153.json src score_tablet153.json && python3 synth.py score_tablet153.json tablet153.wav && python3 video.py score_tablet153.json tablet153.wav tablet153.mp4
```

## 🎹🌙🕊 Requiem BADA — Tablet Sessions CLIV · Purificazione nel sonno (tablet152 と tablet117 の 2 曲で、洗脳的に、睡眠導入剤の心が清らかになる曲を, 変ニ → ハ → 変イ → 変ロ, ♩=60, 12 分 48 秒)

2 つの音源 (実音、そのまま、抜粋) を眠りの段階に沿って表と裏を入れ替えながら敷く。心が清らかになるように: 高い開いた 5 度の共鳴 (合成のピアノ、pp) が各段階の調で 4 小節ごとに澄んで鳴り、全音符の根音の鼓動 (実音のピアノ、1 小節に 1 つ) が静かに続く。洗脳は tablet152 の旋律の第 1 句の音を低い方から上って最後を伸ばす清めの動機 (5 音、2 倍に) を 8 小節ごと → 4 小節ごとに繰り返すこと。強弱は 0.42 → 0.4 → 0.33 → 0.1。4 声は 11/06 06:42 の実音のピアノの 1 音のサンプラー。鐘なし、声なし、電子音なし

| 段階 | 小節 | 表 | 裏 | 動機 |
|---|---|---|---|---|
| I. くつろぎ (変ロ短調 / 変ニ長調) | 0〜40 | tablet117 の始め (0.55) | tablet152 の始め — 06:39 の空気 (0.22) | アルトで 8 小節ごとに 4 度 |
| II. 清め (ハ長調〜ニ短調) | 40〜100 | tablet152 の二重フーガの段落 (160 秒から、0.5) | tablet117 の暖まり (0.22) | ソプラノとアルトで 4 小節ごとに交互 |
| III. 冷え (ヘ短調 / 変イ長調) | 100〜150 | tablet117 の冷え (320 秒から、0.5) | tablet152 のストレッタ (0.2) | アルト pp とテノール (2 オクターヴ下) で交互 |
| IV. 眠り (変ロ長調) | 150〜190 | tablet117 の眠り (564 秒から、0.48) | tablet152 の終わり (0.16) | 頭の 2 音だけがアルトで 4 小節ごと、高い 5 度の共鳴だけが残って消える |

- 和音は表の録音の採譜を優先しつつ動機の音を含む和音を半小節ごとに (段階ごとの調の候補)。低いペダルの音は 2 小節ごと pp
- 測った音量 (rms、実音込み): I −15〜−25 dB、II −18〜−21、III −17〜−22、IV −23〜−29 (消える)。mp4 は 30 MiB に収めるため 960×540 に。`compose_tablet154.py` (bank153 と 2 つの wav だけで作れる)

```bash
python3 compose_tablet154.py bank153.json src score_tablet154.json && python3 synth.py score_tablet154.json tablet154.wav && python3 video.py score_tablet154.json tablet154.wav tablet154.mp4
```

## 🎸🎹🌫 Requiem BADA — Tablet Sessions CLV · Ballata senza amore (LOVELESS をメインに、tablet152 をバックにして、2026/11/06 06:42 を曲の雰囲気に合わせて, ホ短調 / ト長調, ♩=80, 9 分 20 秒)

LOVELESS (LUNA SEA、1994) からは**音も旋律も使わない**: `build_sampler` の採譜 (702 区間) で読んだ調 (ホ短調〜ト長調: Em7・E7・G・C・D7)、テンポ (♩≈80)、和音の流れ (A メロ Em7 → Cmaj7 → G → D7、サビ G → D7 → Em7 → C) と、ロック・バラードの様式 (クリーンなアルペジオ、ドラム、シンセ・ベース、サビの歪んだギターと弦のトレモロ) だけを借りる。旋律は 11/06 06:42 の最上声の音から (全音上げてホ短調の五音に寄せて、讃美歌のリズム × 4 句)、サビの動機 ミ・レ・シ・レ・ミ・ソ・ミ。バックに tablet152 (CLII) を全曲小さく (0.24)、06:42 の実音は全音上げて (ヘ長調 → ト長調 / ホ短調) 間奏と終わりに表で。4 声は 06:42 の実音のピアノの 1 音のサンプラー

| 段落 | 小節 | 内容 |
|---|---|---|
| 序 | 0〜16 | アルペジオ、弦のパッド、高い開いた 5 度、tablet152 がバックに |
| A メロ | 16〜48 | 旋律 (4 句) を実音のピアノで、ドラム (柔らかく) とベース |
| サビ | 48〜72 | 歪んだギター、クラッシュとライド、タムのフィル、弦のトレモロ、動機を Vn I・フルート・実音のピアノ (S・A) で 2 小節ごと |
| 間奏 | 72〜96 | 06:42 の実音 (全音上げて、表)、アルペジオとベース、弦のパッド、旋律の第 1 句をテノールで |
| 2 番 | 96〜128 | 旋律をもう一度、ホルンが重なる |
| 大サビ | 128〜160 | 総奏: 動機を Vn I・トランペット・フルート、実音のピアノの 3 声で |
| 終わり | 160〜184 | 06:42 の実音の終わり (表)、アルペジオと高い開いた 5 度だけが残って消える、小さな鐘 |

- 和音は録音が鳴っている所はその採譜、ほかは和音の輪。`video.py` の管弦楽 + バンドの色
- 測った音量 (rms): 序 −16〜−19 dB、A メロ −16、サビ −13、間奏 −16〜−17、大サビ −13、終わり −15 → −20。mp4 は 30 MiB に収めるため 960×540 に (音は 64 kbps)。`compose_tablet155.py` (bank153 と 2 つの wav だけで作れる)

```bash
python3 compose_tablet155.py bank153.json src score_tablet155.json && python3 synth.py score_tablet155.json tablet155.wav && python3 video.py score_tablet155.json tablet155.wav tablet155.mp4
```

## 🎹🎧🌀 Requiem BADA — Tablet Sessions CLVI · Mantra a tre (2026/11/06 06:42・トラック 18・トラック 8 で洗脳的な曲に合成, ヘ長調 / ニ短調 / ハ長調, ♩=60, 12 分 48 秒)

3 つの音源 (実音、そのまま; 06:42 は喘ぎの区間だけ下げて) を段落ごとに表と裏を入れ替えて敷く。洗脳はトラック 8 の最上声の音から作った旋律の第 1 句 (4 音 + 伸ばす) をマントラとして各段落の調で 4 小節ごと → 2 小節ごと → 3 声に繰り返すことと、BWV 721 の打ち続ける和音 (8 分音符、バスとテノール、実音のピアノ) の脈。4 声は 06:42 の実音のピアノの 1 音のサンプラー、低いペダルと高い共鳴は合成のピアノ。鐘なし、声なし

| 段落 | 小節 | 表 | 裏 | マントラと脈 |
|---|---|---|---|---|
| I (ヘ長調) | 0〜58 | 06:42 (全部、0.6) | — | 脈が pp で始まり (dyn 0.4 → 0.55)、マントラがアルトで 4 小節ごとに 11 度 |
| II (ニ短調) | 58〜96 | トラック 18 (全部、0.55) | トラック 8 (0.28) | マントラがアルトとテノールで 2 小節ごとに交互、脈が強く (0.72) |
| III (ハ長調〜イ短調) | 96〜158 | トラック 8 (全部、0.55) | 06:42 (0.26) | マントラがソプラノ高く・アルト・テノール低くの 3 声で 4 小節ごと、全句を 2 倍に伸ばしてソプラノが、脈は頂点 (0.9) |
| IV (ヘ長調) | 158〜190 | 06:42 の終わり (150 秒から、0.5) | トラック 18 の終わり (0.24) | 脈が少しずつ消え (0.7 → 0.08)、マントラの頭 (2 音) だけがアルトで 2 小節ごとに、高い共鳴が反響 |

- 和音は表の録音の採譜を優先しつつ旋律の音を含む和音を半小節ごとに (段落ごとの調の候補)
- 測った音量 (rms、実音込み): I −17〜−26 dB (06:42 の静けさ)、II −14〜−16、III −13〜−15 (頂点)、IV −15 → −20。mp4 は 30 MiB に収めるため 960×540 に。`compose_tablet156.py` (bank150 と 3 つの wav だけで作れる)

```bash
python3 compose_tablet156.py bank150.json src score_tablet156.json && python3 synth.py score_tablet156.json tablet156.wav && python3 video.py score_tablet156.json tablet156.wav tablet156.mp4
```

## 🎹🎧🌀 Requiem BADA — Tablet Sessions CLVII · Mantra a tre nel 06:39 (2026/11/06 06:39・トラック 18・トラック 8 で洗脳的な曲に合成, ト長調 / ニ短調 / ハ長調, ♩=60, 11 分 44 秒)

CLVI と同じ作りで、06:42 の代わりに 06:39 (ト長調〜ニ・ドリア) を表と裏に。3 つの音源 (実音、そのまま; 06:39 は喘ぎの区間だけ下げて) を段落ごとに表と裏を入れ替えて敷き、トラック 8 の旋律の第 1 句 (4 音 + 伸ばす) をマントラとして各段落の調 (ト・ヘ・ハ・ト) で 4 小節ごと → 2 小節ごと → 3 声に繰り返し、BWV 721 の打ち続ける和音 (8 分音符、実音のピアノ) が脈。4 声は 06:42 の実音のピアノの 1 音のサンプラー。鐘なし、声なし

| 段落 | 小節 | 表 | 裏 | マントラと脈 |
|---|---|---|---|---|
| I (ト長調) | 0〜42 | 06:39 (全部、0.6) | — | 脈が pp で始まり、マントラがアルトで 4 小節ごとに 7 度 |
| II (ニ短調) | 42〜80 | トラック 18 (全部、0.55) | トラック 8 (0.28) | アルトとテノールで 2 小節ごとに交互、脈が強く |
| III (ハ長調〜イ短調) | 80〜142 | トラック 8 (全部、0.55) | 06:39 (0.26) | 3 声で 4 小節ごと、全句を 2 倍に伸ばしてソプラノが、脈は頂点 |
| IV (ト長調) | 142〜174 | 06:39 の後半 (40 秒から、0.5) | トラック 18 の終わり (0.24) | 脈が消え、頭の 2 音だけがアルトで 2 小節ごとに、高い共鳴が反響 |

- 音量 (dBFS rms, 10 秒窓): I 06:39 −23〜−15 (後半で上がる) / II トラック 18 −16〜−13 / III トラック 8 (頂点) −15〜−12 / IV 06:39 の帰り −16〜−15; ピーク 0.94、11:43、28.7 MiB
- `compose_tablet157.py` (compose_tablet156 から; bank150 と 3 つの wav だけで作れる)

```bash
python3 compose_tablet157.py bank150.json src score_tablet157.json && python3 synth.py score_tablet157.json tablet157.wav && python3 video.py score_tablet157.json tablet157.wav tablet157.mp4
```

## 🎹🎸🌅 Requiem BADA — Tablet Sessions CLVIII · Madre e due mattini (2026/11/06 06:42・06:39、MOTHER・LOVELESS、トラック 18 を合成, ト長調 / ホ短調, ♩=72, 10 分 13 秒)

CLV と同じロック・バラードの作りで、5 つの音源を合成。LUNA SEA の MOTHER と LOVELESS (ファイル名は 20261106.wma と 2026110602.wma だが中身は MOTHER のアルバムの 2 曲) からは **音も旋律も使わず**、採譜で読んだ調 (どちらもト長調〜ホ短調)、テンポ (♩≈68 と ♩≈80 → 中間の ♩=72)、和音の流れ (序・間奏・終わり G → D/F# → Em7 → Cmaj7、A メロ Em7 → Cmaj7 → G → D7、サビ G → D7 → Em7 → C) と様式だけ。06:39 はもともとト長調なのでそのまま、06:42 (ヘ長調) とトラック 18 (ニ短調) は全音上げてト長調 / ホ短調に合わせ、段落ごとに表を入れ替える。旋律は 06:39 の最上声の音 (ホ短調の五音に寄せて)、2 番はトラック 18 の音から、サビの動機は 06:39 の第 2 句の 7 音 (ミ・シ・ミ・レ・ラ・ミ・シ)。4 声は 06:42 の実音のピアノの 1 音のサンプラー。声なし

| 段落 | 小節 | 表 (実音) | バック | 楽器 |
|---|---|---|---|---|
| 序 | 0〜16 | 06:39 (2 小節目から全部、0.55) | — | アルペジオ、弦のパッド、高い開いた 5 度 |
| A メロ | 16〜48 | 06:39 (続き) | — | 06:39 の音の旋律 (実音のピアノ)、柔らかいドラム、シンセ・ベース |
| サビ | 48〜72 | — | 06:42 の始まり (全音上げて、0.22) | 歪んだギター、ライドとクラッシュ、弦のトレモロ、動機を Vn I・Fl・ピアノ 2 声で |
| 間奏 | 72〜96 | 06:42 の始まり (全音上げて、0.5) | — | アルペジオとベース、弦のパッド |
| 2 番 | 96〜128 | トラック 18 (全部、全音上げて、0.5) | — | トラック 18 の音の旋律をホルンとピアノで、ドラムとベース |
| 大サビ | 128〜160 | — | 06:39 の後半 (50 秒から、0.22) | 総奏: ギター・ドラム・ベース・弦・Tp・Fl、動機を 3 声で |
| 終わり | 160〜184 | 06:42 の終わり (130 秒から、全音上げて、0.5) | — | アルペジオと開いた 5 度だけが残り、鐘が小さく |

- 音量 (dBFS rms, 4 秒窓): 序 −18〜−15 / A メロ −15〜−14 / サビ −12.5 / 間奏 −16〜−15 / 2 番 −14.5 / 大サビ −12.3 / 終わり −15 → −20; ピーク 0.9 台、10:20、26.6 MiB
- `compose_tablet158.py` (compose_tablet155 から; bank150 と 3 つの wav だけで作れる。MOTHER・LOVELESS の音源は要らない)

```bash
python3 compose_tablet158.py bank150.json src score_tablet158.json && python3 synth.py score_tablet158.json tablet158.wav && python3 video.py score_tablet158.json tablet158.wav tablet158.mp4
```

## 🎹🎼🌙 Requiem BADA — Tablet Sessions CLIX · Melodia sola al pianoforte (MOTHER・LOVELESS・トラック 8 から、グランドピアノで、メロディーだけ取り上げて合成, ト長調 / ホ短調, ♩=68, 10 分 42 秒)

グランドピアノだけ (合成、録音は鳴らさない、シンセ不使用)。LUNA SEA の MOTHER・LOVELESS の旋律は採譜して使わない (著作権のある楽曲の旋律の再現になるので) — 2 曲からは採譜で読んだ調 (ト長調〜ホ短調)、テンポ (♩≈68)、和音の輪 (MOTHER: G → D/F# → Em7 → Cmaj7 / LOVELESS: Em7 → Cmaj7 → G → D7、サビ G → D7 → Em7 → C) とバラードの形式だけ。旋律はトラック 8 (録音、249 秒) の最上声を採譜したもの全部 (390 音、8 分音符に量子化、オクターヴの跳びは下の音に寄せて、ハ長調 / イ短調 → 4 度下げてト長調 / ホ短調に)。和音もトラック 8 の採譜を 4 度下げて。右手 = 旋律、左手 = 根音 (2 分音符) と分散和音 (8 分音符)

| 段落 | 小節 | 内容 |
|---|---|---|
| 序 | 0〜12 | MOTHER の輪を左手の分散和音で pp、高い開いた 5 度が反響 |
| 1 番 | 12〜80 | トラック 8 の旋律の全部 (右手)、左手は根音と分散和音、和音はトラック 8 の採譜 |
| 間奏 | 80〜96 | LOVELESS の輪 → サビの輪、旋律の最初の句をテノールで、分散和音はアルトに |
| 2 番 | 96〜164 | 旋律が 1 オクターヴ上 (頂点へ)、アルトが 2 小節遅れて 1 オクターヴ下でカノン (1 つの旋律でフーガを醸す)、低いペダル、旋律の反響 (2 オクターヴ上、pp) |
| 終わり | 164〜182 | MOTHER の輪、旋律の終わりの句を 2 倍に伸ばして、分散和音と高い共鳴だけが残って消える |

- 音量 (dBFS rms, 4 秒窓): 序 −18 / 1 番 −17〜−15 / 間奏 −19 → −14 / 2 番 (頂点) −13 / 終わり −18 → −19; 10:49、26.8 MiB
- `compose_tablet159.py` (bank150.json のトラック 8 の採譜だけで作れる。wav は要らない)

```bash
python3 compose_tablet159.py bank150.json score_tablet159.json && python3 synth.py score_tablet159.json tablet159.wav && python3 video.py score_tablet159.json tablet159.wav tablet159.mp4
```

## 🎹🎼🔔 Requiem BADA — Tablet Sessions CLX · Fuga doppia sotto le mattine (2026/11/06 の 2 曲をメインに、バックはトラック 8・18 をバッハのフーガに、レクイエムを醸す, ヘ長調 / ト長調, ♩=60, 11 分 28 秒)

メイン (表) は 11/06 06:42 (ヘ長調) と 06:39 (ト長調) の実音そのまま、段落ごとに入れ替える。バックはバッハ風の二重フーガ (4 声、06:42 の実音のピアノの 1 音のサンプラー): 主題 A = トラック 8 の最上声の音から作った 8 小節の旋律、主題 B = トラック 18 の最上声の音から作った 8 小節の短調の旋律、応答は 5 度上 (属調)。トラック 8・18 の録音そのものは鳴らさず主題だけ。和音は表の録音の採譜を優先しつつ主題の音を含む和音を半小節ごとに。レクイエムの気配は低い鐘 (段落の頭と頂点の 8 小節ごと)、低いペダルの音、頂点から消えていく強弱

| 段落 | 小節 | 表 (実音) | フーガ |
|---|---|---|---|
| I (ヘ長調) | 0〜60 | 06:42 (全部、0.6) | 主題 A の提示部 (アルト → ソプラノの応答 → テノール → バス、4 小節ごと) → 頭のストレッタ → 主題 B (ニ短調) の提示 |
| II (ト長調〜ホ短調) | 60〜102 | 06:39 (全部、0.6) | 主題 B (ホ短調) の提示部 (バスから上へ) → A と B を同時に → 頭のストレッタ |
| III (ヘ長調) | 102〜150 | 06:42 の後半 (50 秒から 180 秒、0.55) | 二重フーガの頂点: A と B を対で、2 小節遅れのストレッタ、バスに B の拡大 (2 倍)、鐘が 8 小節ごと |
| IV (ト長調) | 150〜170 | 06:39 の終わり (100 秒から 60 秒、0.5) | 主題の頭を拡大して、鐘と高い共鳴だけが残って消える |

- 音量 (dBFS rms, 4 秒窓): I 06:42 −24〜−16 (録音の静かな所で下がる) / II 06:39 −21〜−19 / III 頂点 −19 → −13 / IV −16 → −19; 11:27、27.1 MiB
- `compose_tablet160.py` (compose_tablet157 の仕組みから; bank150 と 06:42・06:39 の wav だけで作れる)

```bash
python3 compose_tablet160.py bank150.json src score_tablet160.json && python3 synth.py score_tablet160.json tablet160.wav && python3 video.py score_tablet160.json tablet160.wav tablet160.mp4
```

## 🎧🎹🌑 Requiem BADA — Tablet Sessions CLXI · Traccia 18 in primo piano (トラック 18 を全面に押し出して、tablet160 とトラック 8 をベースに、高音の金属音を取り除いて, ニ短調 / ホ短調, ♩=60, 11 分 52 秒)

表 = トラック 18 の実音を 4 回 (0.7)、tablet160 (CLX) の調に合わせてヘ長調の段落ではそのまま (ニ短調)、ト長調の段落では全音上げて (ホ短調)。裏 = tablet160 全曲 (0.34) とトラック 8 (0.22、2 回)。高音の金属音を取り除くため、tablet160 は 1.6 kHz、トラック 8 は 2 kHz、トラック 18 は 3.2 kHz より上を低域通過で落とし (scipy の butter、4 次 / 3 次、零位相)、鐘も高い共鳴も使わない。間はトラック 18 の最上声の音から作った旋律を低い実音のピアノ (06:42 の 1 音のサンプラー、1〜2 オクターヴ下) で。和音は表のトラック 18 の採譜から、低いペダルの音が 2 小節ごと

| 段落 | 小節 | 表 | 裏 |
|---|---|---|---|
| I | 0〜39 | トラック 18 (ニ短調) | tablet160 I (ヘ長調) |
| 間 | 39〜60 | 低いピアノの旋律 (テノール → バス) | tablet160、トラック 8 (1 回目) が入る |
| II | 60〜98 | トラック 18 (全音上げてホ短調) | tablet160 II (ト長調)、トラック 8 |
| 間 | 98〜103 | 旋律の頭を低いピアノで | |
| III | 103〜141 | トラック 18 (ニ短調、0.72) | tablet160 III (頂点)、トラック 8 (2 回目) |
| 間 | 141〜150 | 旋律の頭を 2 倍に伸ばして低いピアノで | |
| IV | 150〜176 | トラック 18 (全音上げて、90 秒) | tablet160 IV、裏が消えていく |

- 音量 (dBFS rms, 4 秒窓): I トラック 18 −14〜−12 / 間 −20〜−25 / II −16〜−12.5 / III −18〜−15 / IV −16.5〜−12.6 → 消える; 3 kHz より上のエネルギーは全体の 0.04 % (1.5〜3 kHz は 2 %)、11:51、27.3 MiB
- `compose_tablet161.py` (bank150 と 3 つの wav — トラック 18・トラック 8・tablet160 の音声を高域を落として `20261107_160000.wav` にしたもの — で作れる)

```bash
python3 compose_tablet161.py bank150.json src score_tablet161.json && python3 synth.py score_tablet161.json tablet161.wav && python3 video.py score_tablet161.json tablet161.wav tablet161.mp4
```

## 🎧🎹🌫 Requiem BADA — Tablet Sessions CLXII · Sei voci senza metallo (tablet161・トラック 8・トラック 18・tablet117・2026/11/06 06:42・06:39 の金属の電子音を取り除いて、トラック 18 にトラック 8 を共鳴させて、全部を合成, ヘ長調 / ニ短調, ♩=60, 12 分 8 秒)

6 つの音源はすべて実音のまま、高域を低域通過 (scipy の butter、零位相) で落として金属的な電子音・高音の電子音を取り除く: tablet117 1.8 kHz、tablet161 1.6 kHz、トラック 8 2.2 kHz、トラック 18 2.4 kHz、06:42・06:39 3 kHz。鐘なし、高い共鳴なし、シンセなし。共鳴 = トラック 18 (ニ短調、表) が鳴るたびにトラック 8 を 4 度上げて (ハ長調 / イ短調 → ヘ長調 / ニ短調) 同じ調で下に重ね、トラック 8 の旋律の頭を低い実音のピアノ (06:42 の 1 音のサンプラー、1〜2 オクターヴ下) で 2 小節遅れに反響。調はヘ長調 / ニ短調に揃える (06:39 は全音下げて、tablet117 はヘ長調の段と変ロ長調の終わり、tablet161 はニ短調の頂点の段)。和音は表の録音 (トラック 18 が優先) の採譜から、低いペダルの音が 2 小節ごと

| 段落 | 小節 | 表 | 共鳴 | 裏 |
|---|---|---|---|---|
| I | 0〜44 | 06:42 (全部、0.5)、トラック 18 (0.62) | トラック 8 (4 度上げて 0.3)、低いピアノの頭 | tablet117 ヘ長調の段 (160 秒から、0.18) |
| II | 44〜88 | 06:39 (全音下げて、0.45)、トラック 18 | トラック 8 の続き、低いピアノ、トラック 18 の頭を 2 倍に (バス) | tablet117 (330 秒から) |
| III | 88〜136 | tablet161 の頂点の段 (412 秒から、0.4)、トラック 18 (0.58) | トラック 8、低いピアノが 2 声に | tablet117 (200 秒から) |
| IV | 136〜180 | 06:42 の終わり (130 秒から、0.5)、トラック 18 (0.5) | トラック 8 (100 秒から、0.26)、低いピアノ | tablet117 の終わり (600 秒から、変ロ長調)、消える |

- 音量 (dBFS rms, 4 秒窓): I −16〜−13 / II −15〜−12 / III −17〜−13 / IV −15 → −17 → 消える; 2 kHz より上のエネルギーは全体の 0.3 %、3 kHz より上は 0.002 %、12:07、27.6 MiB
- `compose_tablet162.py` (bank150 と高域を落とした 6 つの wav で作れる。tablet161 の音声は `20261107_161000.wav` に)

```bash
python3 compose_tablet162.py bank150.json src score_tablet162.json && python3 synth.py score_tablet162.json tablet162.wav && python3 video.py score_tablet162.json tablet162.wav tablet162.mp4
```

## 🎹🎼🕯 Requiem BADA — Tablet Sessions CLXIII · Requiem e fuga sopra la traccia 3 (2026/11/06 06:39・06:42・tablet162・トラック 3 を合成して、レクイエムとフーガを併せ持つ曲に, ヘ長調 / ニ短調, ♩=60, 12 分 24 秒)

トラック 3 (2021 年の 14 分の静かな録音、ホ長調、作者情報なし) を半音上げてヘ長調に揃え (rms −19.5 dB に正規化、tanh で軽く抑える)、06:39 は全音下げて、06:42 と tablet162 はそのまま。トラック 3 の採譜 (build_sampler、997 区間) の最上声から 8 小節の主題を作り、4 声のフーガ (06:42 の実音のピアノの 1 音のサンプラー) に。レクイエムは「Dies irae」の聖歌の冒頭句 (ファ・ミ・ファ・レ・ミ・ド・レ・レ、ニ短調) を定旋律として 2 倍・4 倍に伸ばし、低い鐘 (小さく、段落の頭と頂点の 8 小節ごと)、低いペダル、2 分音符の心拍 (バス)、頂点から消えていく強弱

| 段落 | 小節 | 表 (実音) | フーガとレクイエム |
|---|---|---|---|
| I | 0〜60 | 06:42 (全部、0.6) | 主題の提示部 (アルト → ソプラノの応答 → テノール → バス) → 頭のストレッタ → Dies irae がテノールで (2 倍) |
| II | 60〜106 | 06:39 (全音下げて、0.6) | 主題のストレッタ (2 小節遅れ、バスから)、Dies irae がアルト (2 倍)、心拍が始まる |
| III | 106〜154 | tablet162 の頂点の段 (352 秒から、0.55) | Dies irae を 4 倍にソプラノで、その下で主題が 4 声に (2 回)、心拍、鐘が 8 小節ごと (頂点) |
| IV | 154〜184 | トラック 3 の終わり近く (640 秒から、半音上げて、0.7) | 主題の頭を 2 倍にバス・テノール・ソプラノで、Dies irae がアルトで最後に一度、鐘とペダルだけが残って消える |

トラック 3 は半音上げて全曲の裏にも (0〜560 秒、0.5)。和音は表の録音の採譜を優先しつつ主題と定旋律の音を含む和音を半小節ごとに

- 音量 (dBFS rms, 4 秒窓): I 06:42 −20〜−16 (録音の静かな所で −25) / II 06:39 −20〜−17 / III tablet162 (頂点) −17〜−13 / IV トラック 3 −20 → −23; 12:23、27.3 MiB
- `compose_tablet163.py` (compose_tablet160 の仕組みから; bank163.json = bank150 + トラック 3 の採譜、4 つの wav — tablet162 の音声は `20261107_162000.wav` に)

```bash
python3 build_sampler.py bank03 20261107_030000.wav   # トラック 3 を wav にして日付名に
python3 compose_tablet163.py bank163.json src score_tablet163.json && python3 synth.py score_tablet163.json tablet163.wav && python3 video.py score_tablet163.json tablet163.wav tablet163.mp4
```

## 🎹🎼🌌 Requiem BADA — Tablet Sessions CLXIV · Requiem e fuga doppia nel sonno (tablet162・「苫米地リラックス 3」・トラック 18・トラック 8・2026/11/06 06:42・06:39 を合成して、レクイエムとフーガを併せ持つ曲に, ヘ長調 / ニ短調, ♩=60, 12 分 24 秒)

「03_________3.wma」の中身は苫米地英人「苫米地リラックス 3」(商品の音源) だったので、**音も旋律も使わず**、分析で読んだ性格 (ハ短調〜変ホ長調の低い持続音 ド・ソ、静かで暗く柔らかい音色) だけを、実音のピアノの開いた 5 度のドローン (レ・ラ、8 小節ごと、pp) として借りる。音として使うのは tablet162・トラック 18・トラック 8・06:42・06:39 の 5 つ。調はヘ長調 / ニ短調に揃える (06:39 は全音下げて、トラック 8 は 4 度上げて)。フーガは二重フーガ (4 声、06:42 の実音のピアノの 1 音のサンプラー): 主題 A = トラック 18 の音から (ニ短調)、主題 B = トラック 8 の音から (4 度上げてヘ長調)。レクイエムは CLXIII と同じく「Dies irae」の冒頭句の定旋律 (2 倍・4 倍)、低い鐘 (小さく)、低いペダル、2 分音符の心拍、頂点から消えていく強弱

| 段落 | 小節 | 表 (実音) | 裏 | フーガとレクイエム |
|---|---|---|---|---|
| I | 0〜60 | 06:42 (全部、0.6) | トラック 8 (4 度上げて、0.28) | 主題 A の提示部 (アルト → ソプラノの応答 → テノール → バス) → 頭のストレッタ → Dies irae がテノールで |
| II | 60〜106 | 06:39 (全音下げて、0.6) | トラック 18 (0.3) | 主題 B の提示部 (バスから上へ)、Dies irae がアルト、A と B が重なり、心拍が始まる |
| III | 106〜154 | tablet162 の II の段 (176 秒から、0.55) | トラック 8 (続き、0.3) | 二重フーガ: A と B を対で、2 小節遅れのストレッタ、Dies irae を 4 倍にソプラノで、鐘が 8 小節ごと (頂点) |
| IV | 154〜184 | トラック 18 (112 秒、0.62) | — | A と B の頭を 2 倍に、Dies irae がアルトで最後に一度、鐘とドローンだけが残って消える |

- 音量: 合成の正規化で全体が静かになったので (ステレオ平均 −20.1 dB)、動画化のあとに ffmpeg で +3.5 dB とリミッター (0.95) をかけて平均 −16.7 dB に (CLXIII と同じ)。段落ごと (dBFS rms, 4 秒窓, モノ): I −25〜−19 / II −23〜−16 / III (頂点) −16〜−19 / IV −22〜−19 → 消える; 12:23、27.2 MiB
- `compose_tablet164.py` (compose_tablet163 から; bank150 と 5 つの wav — tablet162 の音声は `20261107_162000.wav` に — で作れる。「リラックス 3」の音源は要らない)

```bash
python3 compose_tablet164.py bank150.json src score_tablet164.json && python3 synth.py score_tablet164.json tablet164.wav && python3 video.py score_tablet164.json tablet164.wav tablet164.mp4
ffmpeg -i tablet164.mp4 -c:v copy -af "volume=3.5dB,alimiter=limit=0.95:attack=5:release=100:level=false" -c:a aac -b:a 56k tablet164_out.mp4
```

## 🎹🌙💤 Requiem BADA — Tablet Sessions CLXV · BWV 721 nel sonno (tablet117 の高音の電子音を取り除いて睡眠導入剤にしてバックで静かに、メインはトラック 18 と 8、バッハの BWV 721 を 2026/11/06 06:42 に合わせて — 睡眠導入剤の洗脳的な曲, ニ短調 / ヘ長調, ♩=54, 13 分 1 秒)

バック = tablet117 (CXVII) の 1.8 kHz より上を落としたもの (scipy の butter、零位相)。調が変わらないようにヘ長調の段 (152〜320 秒) だけを 0.2 で 5 回繰り返して敷く。メイン (表) = トラック 18 (ニ短調、そのまま) とトラック 8 (4 度上げてヘ長調 / ニ短調) を交互に。III では 06:42 (ヘ長調) が表になり、その採譜の和音に合わせて BWV 721 の書法 — 8 分音符で打ち続ける和音 (アルト・テノール・バス、pp) の上にコラール「Erbarm dich mein」の定旋律 (4 度上げてニ短調、2 倍に伸ばして 26 小節) — を 06:42 の実音のピアノの 1 音のサンプラーで。♩=54、強弱 0.3〜0.6、鐘なし、高い共鳴なし

| 段落 | 小節 | 表 | BWV 721 |
|---|---|---|---|
| I | 0〜36 | トラック 18 (0.6) | 脈 (バス) が 16 小節目から pp |
| II | 36〜82 | トラック 8 (4 度上げて、0.58) | 脈がバスとテノールに、定旋律がアルトで一度 |
| III | 82〜136 | 06:42 (0.6) | 脈が 3 声 (アルト・テノール・バス)、定旋律をソプラノで 2 度 (2 度目は 1 オクターヴ下) |
| IV | 136〜174 | トラック 18 (0.55)、トラック 8 の続きが遠くで (0.2) | 脈が小節ごとに抜けて消え、定旋律の頭だけがアルトで |

- 音量 (dBFS rms, 4 秒窓, モノ): I −26〜−19 / II −24〜−16 / III (06:42 + 脈 3 声) −18〜−15 / IV −21 → −26; ステレオ平均 −17.0 dB、13:00、27.2 MiB
- `compose_tablet165.py` (compose_tablet160 の仕組み + compose_tablet144 の BWV 721; bank150、erbarm_melody.json、4 つの wav — tablet117 は高域を落としたもの — で作れる)

```bash
python3 compose_tablet165.py bank150.json src score_tablet165.json && python3 synth.py score_tablet165.json tablet165.wav && python3 video.py score_tablet165.json tablet165.wav tablet165.mp4
```

## 🎹🌙🤝 Requiem BADA — Tablet Sessions CLXVI · BWV 721 nel sonno — tablet117 fra i principali (tablet165 の、tablet117 の静かに流れる曲をメインの仲間に入れて作り換え, ニ短調 / ヘ長調, ♩=54, 13 分 1 秒)

CLXV と同じ作り (トラック 18 と 8 が表、III で 06:42 + BWV 721 の脈と「Erbarm dich mein」の定旋律、tablet117 は 1.8 kHz より上を落としてヘ長調の段だけを 5 回) だが、tablet117 を裏 (0.2) からメインの仲間 (0.42) に上げ、和音も tablet117 の採譜に従う (トラック 18・8・06:42 が鳴っていないところ)。IV では tablet117 が主役 (0.5) でトラック 18 (0.4) が並ぶ。他の表は少し下げて (0.55〜0.58) 釣り合いを取る

| 段落 | 小節 | 表 (メインの仲間) | BWV 721 |
|---|---|---|---|
| I | 0〜36 | トラック 18 (0.55) + tablet117 (0.42) | 脈 (バス) が 16 小節目から pp |
| II | 36〜82 | トラック 8 (4 度上げて、0.55) + tablet117 | 脈がバスとテノールに、定旋律がアルトで一度 |
| III | 82〜136 | 06:42 (0.58) + tablet117 | 脈が 3 声、定旋律をソプラノで 2 度 |
| IV | 136〜174 | tablet117 (主役、0.5) + トラック 18 (0.4)、トラック 8 の続きが遠くで | 脈が抜けて消え、定旋律の頭だけがアルトで |

- 音量 (dBFS rms, 4 秒窓, モノ): I −20〜−17 / II −21〜−15 / III −17〜−13 / IV −20〜−18 (tablet117 が主役); ステレオ平均 −15.8 dB (CLXV は −17.0)、13:00、27.2 MiB
- `compose_tablet166.py` (compose_tablet165 から; 同じ bank150 と 4 つの wav で作れる)

```bash
python3 compose_tablet166.py bank150.json src score_tablet166.json && python3 synth.py score_tablet166.json tablet166.wav && python3 video.py score_tablet166.json tablet166.wav tablet166.mp4
```

## 🎹🎛🌃 Requiem BADA — Tablet Sessions CLXVII · Sweet revenge nel 18:54 (tablet166 の Sweet Revenge に、2026/11/06 18:54 をリピートで、実音で, ニ短調, ♩=72, 10 分 35 秒)

実音: 11/06 18:54 の録音 (3 分 26 秒、rms −35 dB ととても静かなので −22 dB に揃えて、tanh で軽く抑える) を **そのまま 3 回リピート** して表に (0.62)、tablet166 (CLXVI) の実音を 3 つの抜粋 (0〜207 秒、365〜572 秒 = 06:42 + BWV 721 の段、600〜780 秒) で裏に (0.3)。雰囲気は BADA 528 (Sweet Trio) と同じ、坂本龍一「Sweet Revenge」を思わせるダウンテンポの循環コード (ニ短調: Dm7 → Bbmaj7 → Gm7 → A7、旋律の引用はしない、和音は固定して催眠的に) — シンセ・パッド、ベース、柔らかいドラム、エレピ風のアルペジオ (8 分音符)、Sweet Trio の自作フック (D5 C5 A4 / F4 G4 A4 / Bb4 A4 G4 / E4 F4 E4 C#4) をシンセ・リードと実音のピアノ (06:42 の 1 音のサンプラー) で

| 段落 | 小節 | 18:54 | tablet166 (裏) | 楽器 |
|---|---|---|---|---|
| 序 | 0〜8 | 1 回目が始まる | 0〜207 秒 | パッドだけ |
| A | 8〜63 | 1 回目 | | ベース、ドラム、アルペジオ、フックを 16 小節ごと |
| B | 63〜125 | 2 回目 | 365〜572 秒 (06:42 + BWV 721) | フックを 8 小節ごと (アルトに 1 オクターヴ下も)、弦のパッド |
| C | 125〜188 | 3 回目 | 600〜780 秒 | ドラム → ベース → アルペジオの順に抜け、フックの頭だけ、パッドと 18:54 が残って消える |

- 音量 (dBFS rms, 4 秒窓, モノ): 序 −21 → −13 / A −15〜−13 / B −14〜−12 / C −16 → −22 (消える); ステレオ平均 −14.6 dB、10:33、26.4 MiB
- `compose_tablet167.py` (bank150 と 2 つの wav — 18:54 は音量を揃えたもの、tablet166 の音声は `20261107_166000.wav` に — で作れる)

```bash
python3 compose_tablet167.py bank150.json src score_tablet167.json && python3 synth.py score_tablet167.json tablet167.wav && python3 video.py score_tablet167.json tablet167.wav tablet167.mp4
```

## 🎹🎛🌃 Requiem BADA — Tablet Sessions CLXVIII · Sweet revenge nel 18:54 — solo le registrazioni (tablet167 のアルペジオ・ドラム・ベース・パッド・フックを消して作り換え, ニ短調, ♩=72, 10 分 35 秒)

CLXVII と同じ作り (11/06 18:54 の実音を 3 回リピートして表に 0.62、tablet166 の実音を 3 つの抜粋で裏に 0.3) で、楽器をすべて消したもの — アルペジオ・ドラム・ベース・シンセ・パッド・弦のパッド・フック (リードと実音のピアノ) をなくし、残るのは 2 つの実音だけ

- 音量 (dBFS rms, 4 秒窓, モノ): 序 −21 → −15 / A −17〜−14 / B −20〜−14 / C −20〜−14 (録音の起伏そのまま); ステレオ平均 −16.2 dB、10:33、26.6 MiB
- `compose_tablet168.py` (compose_tablet167 から; 同じ bank150 と 2 つの wav で作れる)

```bash
python3 compose_tablet168.py bank150.json src score_tablet168.json && python3 synth.py score_tablet168.json tablet168.wav && python3 video.py score_tablet168.json tablet168.wav tablet168.mp4
```

## 🎧🎧🌒 Requiem BADA — Tablet Sessions CLXIX · Due nastri (tablet168 と tablet152 を合成して作り換え, ニ短調 / ニ・ドリア, ♩=60, 11 分 28 秒)

2 つの音声だけ (楽器なし): tablet168 (CLXVIII — 11/06 18:54 の実音 3 回 + tablet166) と tablet152 (CLII — トラック 8・18 の旋律の二重フーガ、06:39 の空気) を、段落ごとに表と裏を入れ替えて重ねる。どちらもニ短調 / ニ・ドリアなのでそのまま。段落の境で 6 秒のフェード・イン、8 秒のフェード・アウト

| 段落 | 小節 | 表 | 裏 |
|---|---|---|---|
| I | 0〜40 | tablet168 (0〜162 秒、0.55) | tablet152 (0〜162 秒、0.25) |
| II | 40〜85 | tablet152 (160〜342 秒、0.55) | tablet168 (160〜342 秒、0.25) |
| III | 85〜125 | tablet168 と tablet152 を同じ大きさで (340〜502 秒、0.42) | |
| IV | 125〜170 | tablet152 (500〜690 秒、0.55) | tablet168 (500〜633 秒、0.25、消える) |

- 音量 (dBFS rms, 4 秒窓, モノ): I −19〜−14 / II −17 / III −17〜−15 / IV −15 → −21 (消える); ステレオ平均 −16.0 dB、11:27、27.3 MiB
- `compose_tablet169.py` (2 つの mp4 の音声を wav にしたものだけで作れる)

```bash
python3 compose_tablet169.py bank150.json src score_tablet169.json && python3 synth.py score_tablet169.json tablet169.wav && python3 video.py score_tablet169.json tablet169.wav tablet169.mp4
```

## 🎧🎛🎹 Requiem BADA — Tablet Sessions CLXX · Due nastri con la banda (tablet169 に元の楽器を演奏させて作り換え, ニ短調 / ニ・ドリア, ♩=60, 11 分 28 秒)

2 本のテープは CLXIX のまま (tablet168 と tablet152 を段落ごとに表と裏を入れ替えて)。そこに tablet167 の元の楽器 — Sweet Revenge 風のシンセ・パッド、エレピ風のアルペジオ (8 分音符)、ベース、柔らかいドラム、フック (Sweet Trio の自作をニ・ドリアに: D5 C5 A4 / F4 G4 A4 / B4 A4 G4 / E4 F4 E4 D4、シンセ・リードと実音のピアノ)、弦のパッド (III) — を演奏させる。和音は tablet152 (CLII) の楽譜に記録された拍ごとの和音の流れ (06:39 の採譜) をそのまま使う: tablet152 は全曲ずっと鳴っていて時間がそのまま一致するので、2 本のテープのどちらにも合う (強拍の不協和 0)

| 段落 | 小節 | テープ (表 / 裏) | 楽器 |
|---|---|---|---|
| I | 0〜40 | tablet168 / tablet152 | パッド、アルペジオ、ベース、ドラム、フックを 16 小節ごと |
| II | 40〜85 | tablet152 / tablet168 | フックを 8 小節ごと (アルトに 1 オクターヴ下も) |
| III | 85〜125 | 同じ大きさ | 弦のパッドが重なる、フックを 8 小節ごと |
| IV | 125〜170 | tablet152 / tablet168 (消える) | ドラム → ベース → アルペジオの順に抜け、フックの頭だけ、パッドが残る |

- 音量 (dBFS rms, 4 秒窓, モノ): I −17〜−13 / II −16〜−14 / III −15〜−13 / IV −15 → −24 (消える); ステレオ平均 −15.2 dB、11:27、27.0 MiB
- `compose_tablet170.py` (bank150、2 つの wav、score_tablet152.json (和音) で作れる)

```bash
python3 compose_tablet170.py bank150.json src score_tablet152.json score_tablet170.json && python3 synth.py score_tablet170.json tablet170.wav && python3 video.py score_tablet170.json tablet170.wav tablet170.mp4
```

## 🎧🎛🎹 Requiem BADA — Tablet Sessions CLXXI · Due nastri con la banda — senza arpeggio (tablet170 からアルペジオだけを消して作り換え, ニ短調 / ニ・ドリア, ♩=60, 11 分 28 秒)

CLXX と同じ作り (tablet168 と tablet152 の 2 本のテープ、tablet152 の楽譜の和音、パッド・ベース・柔らかいドラム・フック・弦のパッド) で、エレピ風のアルペジオ (8 分音符) だけを消したもの。IV ではドラム → ベースの順に抜けて、フックの頭とパッドが残る

- 音量 (dBFS rms, 4 秒窓, モノ): I −17〜−13 / II −16〜−14 / III −15〜−13 / IV −15 → −24 (消える); ステレオ平均 −15.2 dB、11:27、27.2 MiB
- `compose_tablet171.py` (compose_tablet170 から; 同じ bank150、2 つの wav、score_tablet152.json で作れる)

```bash
python3 compose_tablet171.py bank150.json src score_tablet152.json score_tablet171.json && python3 synth.py score_tablet171.json tablet171.wav && python3 video.py score_tablet171.json tablet171.wav tablet171.mp4
```

## 🎧🎛🎼 Requiem BADA — Tablet Sessions CLXXII · Il 18:54 sulla fuga (2026/11/06 18:54 と tablet152 を合成, ニ短調 / ニ・ドリア, ♩=60, 11 分 28 秒)

11/06 18:54 の実音 (rms −22 dB に揃えたもの) をそのまま 3 回リピートして表に (0.55)、tablet152 (CLII — トラック 8・18 の旋律の二重フーガ、06:39 の空気) を全曲、裏に (0.38; 18:54 のない終わりだけ残る)。和音は tablet152 の楽譜に記録された拍ごとの和音の流れをそのまま (時間が一致する)。楽器は CLXXI と同じ (Sweet Revenge 風、アルペジオなし): シンセ・パッド、ベース、柔らかいドラム、フック (Sweet Trio の自作をニ・ドリアに) をシンセ・リードと実音のピアノで、弦のパッド (III)

| 段落 | 小節 | 18:54 | 楽器 |
|---|---|---|---|
| I | 0〜53 | 1 回目 | パッド、ベース、ドラム、フックを 16 小節ごと |
| II | 53〜105 | 2 回目 | フックを 8 小節ごと (アルトに 1 オクターヴ下も) |
| III | 105〜157 | 3 回目 | 弦のパッドが重なる、フックを 8 小節ごと |
| IV | 157〜170 | — (tablet152 の終わりだけ) | ドラム → ベースの順に抜け、フックの頭だけ、パッドが消える |

- 音量 (dBFS rms, 4 秒窓, モノ): I −18〜−14 / II −15〜−13 / III −16〜−13 / IV −17 → 消える; ステレオ平均 −15.2 dB、11:27、27.2 MiB
- `compose_tablet172.py` (compose_tablet171 から; bank150、2 つの wav、score_tablet152.json で作れる)

```bash
python3 compose_tablet172.py bank150.json src score_tablet152.json score_tablet172.json && python3 synth.py score_tablet172.json tablet172.wav && python3 video.py score_tablet172.json tablet172.wav tablet172.mp4
```

## 🎧🎧🌫 Requiem BADA — Tablet Sessions CLXXIII · Il 18:54 sul 162 (tablet162 と 2026/11/06 18:54 を、実音で、余計な楽器を加えずに合成, ヘ長調 / ニ短調, ♩=60, 12 分 16 秒)

2 つの音声だけ、楽器は加えない (tablet162 の中に入っている低いピアノとペダルの音はそのまま): tablet162 (CLXII — 6 つの音源の金属音を落として合成したもの) を全曲そのまま (0.5)、11/06 18:54 の実音 (rms −22 dB に揃えたもの) を 3 回リピートして重ねる (0.55、4 秒のフェード・イン、8 秒のフェード・アウト)

| 段落 | 小節 | 18:54 | tablet162 |
|---|---|---|---|
| I | 0〜54 | 1 回目 | 06:42 とトラック 18 の段 |
| II | 54〜108 | 2 回目 | 06:39 (全音下げて) の段 |
| III | 108〜162 | 3 回目 | tablet161 の頂点の段 |
| IV | 162〜182 | — | 06:42 の終わりと tablet117 の終わりだけが残って消える |

- 音量 (dBFS rms, 4 秒窓, モノ): I −19〜−14 / II −17〜−13 / III −17〜−15 / IV −24 → 消える; ステレオ平均 −15.9 dB、12:15、27.5 MiB
- `compose_tablet173.py` (2 つの wav だけで作れる — tablet162 の音声は `20261107_162000.wav` に)

```bash
python3 compose_tablet173.py bank150.json src score_tablet173.json && python3 synth.py score_tablet173.json tablet173.wav && python3 video.py score_tablet173.json tablet173.wav tablet173.mp4
```

## 🎧🎧🎧 Requiem BADA — Tablet Sessions CLXXIV · Le due tracce sul 173 (tablet173・トラック 18・トラック 8 で曲を, ヘ長調 / ニ短調, ♩=60, 12 分 24 秒)

3 つの音声だけ、楽器は加えない: tablet173 (CLXXIII — tablet162 + 18:54 × 3) を全曲そのまま (0.45)、その上にトラック 18 (ニ短調、そのまま、0.5) とトラック 8 (ハ長調 / イ短調 → 4 度上げてヘ長調 / ニ短調に、0.45) を実音のまま段落ごとに重ねる。4 秒のフェード・イン、8 秒のフェード・アウト

| 段落 | 小節 | 重ねる実音 | tablet173 |
|---|---|---|---|
| I | 0〜40 | トラック 18 (全部) | 06:42・トラック 18・18:54 の始まり |
| II | 40〜104 | トラック 8 (全部、4 度上げて) | 06:39 の段 |
| III | 104〜148 | トラック 18 (2 回目) | 頂点の段 |
| IV | 148〜184 | トラック 8 の続き (100 秒から、4 度上げて、0.42) | 終わり、消える |

- 音量 (dBFS rms, 4 秒窓, モノ): I −16〜−13 / II −18〜−15 / III −18〜−13 / IV −15 → −19 → 消える; ステレオ平均 −15.7 dB、12:23、27.3 MiB
- `compose_tablet174.py` (3 つの wav だけで作れる — tablet173 の音声は `20261107_173000.wav` に)

```bash
python3 compose_tablet174.py bank150.json src score_tablet174.json && python3 synth.py score_tablet174.json tablet174.wav && python3 video.py score_tablet174.json tablet174.wav tablet174.mp4
```

## 🎧🎧🎼 Requiem BADA — Tablet Sessions CLXXV · Il 18:54 sul 152 (2026/11/06 18:54 と tablet152 で、実音だけで, ニ短調 / ニ・ドリア, ♩=60, 11 分 36 秒)

2 つの音声だけ、楽器は加えない (同じ組み合わせの CLXXII は楽器入り): tablet152 (CLII — トラック 8・18 の旋律の二重フーガ、06:39 の空気、中の実音のピアノはそのまま) を全曲そのまま (0.5)、11/06 18:54 の実音 (rms −22 dB に揃えたもの) を 3 回リピートして重ねる (0.55、4 秒のフェード・イン、8 秒のフェード・アウト)

| 段落 | 小節 | 18:54 | tablet152 |
|---|---|---|---|
| I | 0〜53 | 1 回目 | フーガの提示部 |
| II | 53〜106 | 2 回目 | 中ほど |
| III | 106〜159 | 3 回目 | 頂点 |
| IV | 159〜172 | — | フーガの終わりだけが残って消える |

- 音量 (dBFS rms, 4 秒窓, モノ): I −22〜−15 / II −18〜−15 / III −19〜−16 / IV −17 → 消える; ステレオ平均 −16.8 dB、11:35、27.2 MiB
- `compose_tablet175.py` (compose_tablet173 から; 2 つの wav だけで作れる — tablet152 の音声は `20261107_152000.wav` に)

```bash
python3 compose_tablet175.py bank150.json src score_tablet175.json && python3 synth.py score_tablet175.json tablet175.wav && python3 video.py score_tablet175.json tablet175.wav tablet175.mp4
```

## 🎧🎛🎹 Requiem BADA — Tablet Sessions CLXXVI · Il 18:54 sul 152 con la banda (tablet175 に元の楽器を演奏させて作り換え, ニ短調 / ニ・ドリア, ♩=60, 11 分 28 秒)

テープは CLXXV のまま (tablet152 を全曲 0.5、11/06 18:54 の実音を 3 回リピート 0.55)。そこに CLXVII の元の楽器一式 (アルペジオも含めて全部): Sweet Revenge 風のシンセ・パッド、エレピ風のアルペジオ (8 分音符)、ベース、柔らかいドラム、フック (Sweet Trio の自作をニ・ドリアに、シンセ・リードと実音のピアノ)、弦のパッド (III) を演奏させる (CLXXII はアルペジオなしの版)。和音は tablet152 の楽譜に記録された拍ごとの和音の流れをそのまま (強拍の不協和 0)

| 段落 | 小節 | 18:54 | 楽器 |
|---|---|---|---|
| I | 0〜53 | 1 回目 | パッド、アルペジオ、ベース、ドラム、フックを 16 小節ごと |
| II | 53〜105 | 2 回目 | フックを 8 小節ごと (アルトに 1 オクターヴ下も) |
| III | 105〜157 | 3 回目 | 弦のパッドが重なる、フックを 8 小節ごと |
| IV | 157〜170 | — (tablet152 の終わりだけ) | ドラム → ベース → アルペジオの順に抜け、フックの頭だけ、パッドが消える |

- 音量 (dBFS rms, 4 秒窓, モノ): I −17〜−14 / II −15〜−13 / III −16〜−13 / IV −17 → 消える; ステレオ平均 −14.9 dB、11:27、27.2 MiB
- `compose_tablet176.py` (compose_tablet172 から; bank150、2 つの wav、score_tablet152.json で作れる)

```bash
python3 compose_tablet176.py bank150.json src score_tablet152.json score_tablet176.json && python3 synth.py score_tablet176.json tablet176.wav && python3 video.py score_tablet176.json tablet176.wav tablet176.mp4
```

## 🎧🎧🕯 Requiem BADA — Tablet Sessions CLXXVII · Due nastri II (tablet175 と tablet164 を合成, ニ短調 / ヘ長調, ♩=60, 12 分 16 秒)

2 つの音声だけ (楽器なし): tablet175 (CLXXV — 11/06 18:54 × 3 + tablet152、ニ短調 / ニ・ドリア) と tablet164 (CLXIV — 5 音源の二重フーガと Dies irae のレクイエム、ヘ長調 / ニ短調) を、段落ごとに表と裏を入れ替えて重ねる。どちらもニ短調系なのでそのまま。段落の境で 6 秒のフェード・イン、8 秒のフェード・アウト

| 段落 | 小節 | 表 | 裏 |
|---|---|---|---|
| I | 0〜46 | tablet175 (0〜186 秒、0.55) | tablet164 の主題 A の提示部 (0.25) |
| II | 46〜92 | tablet164 の主題 B の提示部と Dies irae (184〜370 秒、0.55) | tablet175 (0.25) |
| III | 92〜138 | 同じ大きさで (368〜554 秒、0.42; tablet164 は二重フーガの頂点) | |
| IV | 138〜182 | tablet164 の終わり (552〜743 秒、拡大・鐘・ドローン、0.55) | tablet175 (552〜695 秒、0.25、消える) |

- 音量 (dBFS rms, 4 秒窓, モノ): I −22〜−15 / II −24〜−16 (tablet164 の静かな所で下がる) / III −18〜−14 / IV −17 → −23 (消える); ステレオ平均 −16.4 dB、12:15、27.5 MiB
- `compose_tablet177.py` (compose_tablet169 から; 2 つの mp4 の音声を wav にしたものだけで作れる)

```bash
python3 compose_tablet177.py bank150.json src score_tablet177.json && python3 synth.py score_tablet177.json tablet177.wav && python3 video.py score_tablet177.json tablet177.wav tablet177.mp4
```

## 🎧🎧🌀 Requiem BADA — Tablet Sessions CLXXVIII · Il 18:54 sul 157 (tablet157 と 2026/11/06 18:54 をミックス, ト長調 / ニ短調 / ハ長調, ♩=60, 11 分 52 秒)

2 つの音声だけ、楽器は加えない: tablet157 (CLVII — 06:39・トラック 18・トラック 8 のマントラ、中の実音のピアノはそのまま) を全曲そのまま (0.5)、11/06 18:54 の実音 (rms −22 dB に揃えたもの) を 3 回リピートして重ねる (0.55、4 秒のフェード・イン、8 秒のフェード・アウト)

| 段落 | 小節 | 18:54 | tablet157 |
|---|---|---|---|
| I | 0〜54 | 1 回目 | 06:39 の段 (脈とマントラ) |
| II | 54〜108 | 2 回目 | トラック 18 の段 |
| III | 108〜162 | 3 回目 | トラック 8 の頂点 |
| IV | 162〜176 | — | 06:39 の帰りだけが残って消える |

- 音量 (dBFS rms, 4 秒窓, モノ): I −22〜−15 / II −20〜−12.5 / III −18〜−13 / IV −18 → 消える; ステレオ平均 −16.2 dB、11:51、27.4 MiB
- `compose_tablet178.py` (compose_tablet175 から; 2 つの wav だけで作れる — tablet157 の音声は `20261107_157000.wav` に)

```bash
python3 compose_tablet178.py bank150.json src score_tablet178.json && python3 synth.py score_tablet178.json tablet178.wav && python3 video.py score_tablet178.json tablet178.wav tablet178.mp4
```

## 🎧🎧🌀 Requiem BADA — Tablet Sessions CLXXIX · Il 18:54 sul 157 — continuo (tablet157 と 2026/11/06 18:54 を、余計な楽器を付け加えずにミックス、2 つ目の配置, ト長調 / ニ短調 / ハ長調, ♩=60, 11 分 52 秒)

CLXXVIII と同じ 2 つの音声だけ (楽器なし) で、配置を変えたもの: tablet157 (CLVII) を全曲そのまま (0.5)、11/06 18:54 の実音 (rms −22 dB に揃えたもの) を途切れなく続けて (50 小節 = 200 秒ごとに始めて 3 回半、切れ目は 6 秒のクロスフェード、0.5) 同じ大きさで重ねる。終わりは 2 つとも一緒に消える

| 段落 | 小節 | 18:54 | tablet157 |
|---|---|---|---|
| I | 0〜50 | 1 回目 | 06:39 の段 (脈とマントラ) |
| II | 50〜100 | 2 回目 | トラック 18 の段 |
| III | 100〜150 | 3 回目 | トラック 8 の頂点 |
| IV | 150〜176 | 4 回目 (前半) | 06:39 の帰り、一緒に消える |

- 音量 (dBFS rms, 4 秒窓, モノ): I −22〜−16 / II −18〜−14 / III −18〜−14 / IV −19〜−17 → 消える; ステレオ平均 −16.6 dB、11:51、27.4 MiB
- `compose_tablet179.py` (compose_tablet178 から; 同じ 2 つの wav で作れる)

```bash
python3 compose_tablet179.py bank150.json src score_tablet179.json && python3 synth.py score_tablet179.json tablet179.wav && python3 video.py score_tablet179.json tablet179.wav tablet179.mp4
```

## 🎧🎧🌑 Requiem BADA — Tablet Sessions CLXXX · Il 18:54 sul 161 (2026/11/06 18:54 と tablet161 を重ね合わせて, ニ短調 / ホ短調, ♩=60, 12 分 0 秒)

2 つの音声だけ (楽器なし): tablet161 (CLXI — トラック 18 を全面に、tablet160 とトラック 8 を高域を落として裏に) を全曲そのまま (0.5)、11/06 18:54 の実音 (rms −22 dB に揃えたもの) を途切れなく続けて (50 小節 = 200 秒ごとに始めて 3 回半、切れ目は 6 秒のクロスフェード、0.5) 同じ大きさで重ねる。終わりは 2 つとも一緒に消える

| 段落 | 小節 | 18:54 | tablet161 |
|---|---|---|---|
| I | 0〜50 | 1 回目 | トラック 18 (ニ短調) |
| II | 50〜100 | 2 回目 | トラック 18 (ホ短調) |
| III | 100〜150 | 3 回目 | トラック 18 (ニ短調、頂点) |
| IV | 150〜178 | 4 回目 (前半) | 終わり (ホ短調)、一緒に消える |

- 音量 (dBFS rms, 4 秒窓, モノ): I −20〜−14 / II −20〜−16 / III −19〜−13 / IV −17 → 消える; ステレオ平均 −15.7 dB、12:00、27.3 MiB
- `compose_tablet180.py` (compose_tablet179 から; 2 つの wav だけで作れる — tablet161 の音声は `20261107_161000.wav` に)

```bash
python3 compose_tablet180.py bank150.json src score_tablet180.json && python3 synth.py score_tablet180.json tablet180.wav && python3 video.py score_tablet180.json tablet180.wav tablet180.mp4
```

## 🎧🎹🌑 Requiem BADA — Tablet Sessions CLXXXI · Il 18:54 sul 161 con il pianoforte basso (tablet180 に元の楽器を演奏させて作り換え — アルペジオや元の曲に無い楽器は付け加えない, ニ短調 / ホ短調, ♩=60, 12 分 0 秒)

テープは CLXXX のまま (tablet161 を全曲 0.5、11/06 18:54 の実音を途切れなく 3 回半 0.5)。元の楽器 = tablet161 (CLXI) に元からある 2 つだけ: トラック 18 の最上声の音から作った旋律 (各段の調に寄せて 8 小節) を低い実音のピアノ (06:42 の 1 音のサンプラー、1〜2 オクターヴ下) で、低いペダルの音 (2 小節ごと)。アルペジオ・パッド・ベース・ドラム・フックは付け加えない。和音は tablet161 の楽譜に記録された拍ごとの和音の流れをそのまま

| 段落 | 小節 | tablet161 | 低いピアノ |
|---|---|---|---|
| I | 0〜50 | トラック 18 (ニ短調) | 旋律をテノール → バス → テノール |
| II | 50〜100 | トラック 18 (ホ短調) | 旋律をホ短調で、頭を 2 倍に伸ばしてバスに |
| III | 100〜150 | トラック 18 (ニ短調、頂点) | 旋律を 2 声で (テノールとバス、2 小節遅れ) |
| IV | 150〜178 | 終わり (ホ短調) | 頭を 2 倍に伸ばして、ペダルだけが残って一緒に消える |

- 音量 (dBFS rms, 4 秒窓, モノ): I −22〜−16 / II −22〜−18 / III −21〜−15 / IV −20 → 消える; ステレオ平均 −16.0 dB、12:00、27.2 MiB
- `compose_tablet181.py` (bank150、2 つの wav、score_tablet161.json (和音) で作れる)

```bash
python3 compose_tablet181.py bank150.json src score_tablet161.json score_tablet181.json && python3 synth.py score_tablet181.json tablet181.wav && python3 video.py score_tablet181.json tablet181.wav tablet181.mp4
```

## 🎧🎹🌀 Requiem BADA — Tablet Sessions CLXXXII · Il 18:54 sul 157 con il mantra (tablet157 と 2026/11/06 18:54 を重ね合わせて、元の楽器を演奏させて作り換え — アルペジオや元の曲に無い楽器は付け加えない, ト長調 / ニ短調 / ハ長調, ♩=60, 11 分 44 秒)

テープは CLXXIX と同じ配置 (tablet157 を全曲 0.5、11/06 18:54 の実音を途切れなく 3 回半 0.5)。元の楽器 = tablet157 (CLVII) に元からあるものだけを改めて演奏: トラック 8 の旋律の頭のマントラ (I アルトで 4 小節ごと → II アルトとテノールで 2 小節ごと → III 3 声と全句の拡大 → IV 頭だけ)、BWV 721 の打ち続ける和音 (8 分音符、バスとテノール、pp → 頂点 → 消える)、低いペダルの音 (小節ごと)、高い共鳴 (III・IV) — すべて 06:42 の実音のピアノの 1 音のサンプラー。アルペジオ・パッド・ベース・ドラム・フックは付け加えない。和音は tablet157 の楽譜に記録された拍ごとの和音の流れをそのまま (時間が一致する)

| 段落 | 小節 | tablet157 | 18:54 | 元の楽器 |
|---|---|---|---|---|
| I | 0〜42 | 06:39 の段 | 1 回目 | 脈が pp で始まり、マントラがアルトで 4 小節ごとに 7 度 |
| II | 42〜80 | トラック 18 の段 | 2 回目 | マントラがアルトとテノールで 2 小節ごと、脈が強く |
| III | 80〜142 | トラック 8 の頂点 | 3 回目 | 3 声で 4 小節ごと、全句を 2 倍に伸ばしてソプラノが、脈は頂点、高い共鳴 |
| IV | 142〜174 | 06:39 の帰り | 4 回目 (前半) | 脈が消え、頭の 2 音だけがアルトで、高い共鳴が反響 |

- 音量 (dBFS rms, 4 秒窓, モノ): I −28 → −17 (脈が pp で始まる) / II −17〜−13.5 / III (頂点) −16〜−12.6 / IV −18〜−16 → 消える; ステレオ平均 −17.1 dB、11:44、27.5 MiB
- `compose_tablet182.py` (compose_tablet157 から; bank150、2 つの wav — tablet157 の音声は `20261107_157000.wav` に —、score_tablet157.json (和音) で作れる)

```bash
python3 compose_tablet182.py bank150.json src score_tablet157.json score_tablet182.json && python3 synth.py score_tablet182.json tablet182.wav && python3 video.py score_tablet182.json tablet182.wav tablet182.mp4
```

## 🎧🎹🎼 Requiem BADA — Tablet Sessions CLXXXIII · Il 18:54 sul 152 con la fuga (tablet152 と 2026/11/06 18:54 を重ね合わせて、元の楽器を演奏させて作り換え — アルペジオや元の曲に無い楽器は付け加えない, ト長調 / ニ・ドリア, ♩=60, 11 分 28 秒)

テープは CLXXV と同じ配置を途切れなくしたもの (tablet152 を全曲 0.5、11/06 18:54 の実音を途切れなく 3 回半 0.5、切れ目は 6 秒のクロスフェード)。元の楽器 = tablet152 (CLII) に元からあるものだけを改めて演奏: トラック 8 と 18 の最上声の音から作った 2 つの主題の二重フーガ (4 声、06:42 の実音のピアノの 1 音のサンプラー: 提示 → 2 つ目の主題 → ストレッタと拡大 → 消える)、低いペダルの音 (2 小節ごと、pp)、高い共鳴 (拡大の反響と終わり)。アルペジオ・パッド・ベース・ドラム・フックは付け加えない。和音は tablet152 の楽譜に記録された拍ごとの和音の流れをそのまま (時間が一致する)

| 段落 | 小節 | tablet152 | 18:54 | 元の楽器 |
|---|---|---|---|---|
| I | 0〜40 | 06:39 の空気 | 1 回目 | 主題 I (トラック 8) の提示 |
| II | 40〜102 | トラック 8 が表 | 2 回目 | 主題 II (トラック 18) と二重の提示 |
| III | 102〜140 | トラック 18 が表 | 3 回目 | ストレッタと拡大、高い共鳴 |
| IV | 140〜170 | 06:39 の帰り | 4 回目 (前半) | 消えていく、ペダルと高い共鳴 |

- 音量 (dBFS rms, 4 秒窓, モノ): I −25〜−19 / II −22〜−14 / III −21〜−17.5 / IV −21〜−20 → 消える; ステレオ平均 −17.3 dB、11:27、27.2 MiB
- `compose_tablet183.py` (compose_tablet152 から; bank150、2 つの wav — tablet152 の音声は `20261107_152000.wav` に —、score_tablet152.json (和音) で作れる)

```bash
python3 compose_tablet183.py bank150.json src score_tablet152.json score_tablet183.json && python3 synth.py score_tablet183.json tablet183.wav && python3 video.py score_tablet183.json tablet183.wav tablet183.mp4
```

## 🎧🎹🌑 Requiem BADA — Tablet Sessions CLXXXIV · Il 18:54 sul 161 — come l'originale (tablet161 と 2026/11/06 18:54 を重ね合わせて、元の楽器を元の位置どおりに演奏させて作り換え — アルペジオや元の曲に無い楽器は付け加えない, ニ短調 / ホ短調, ♩=60, 11 分 52 秒)

テープは CLXXX と同じ (tablet161 を全曲 0.5、11/06 18:54 の実音を途切れなく 3 回半 0.5)。元の楽器 = tablet161 (CLXI) の楽譜のまま: トラック 18 の最上声の音から作った旋律を低い実音のピアノ (06:42 の 1 音のサンプラー、1〜2 オクターヴ下) で 4 つの間 (39〜60 小節: テノール → バス、98〜103: 頭、141〜150: 頭を 2 倍に伸ばして) に、低いペダルの音 (2 小節ごと)。CLXXXI は同じ楽器を自由に置き直した版、こちらは元の位置どおり。アルペジオ・パッド・ベース・ドラム・フックは付け加えない。和音は tablet161 の楽譜に記録された拍ごとの和音の流れをそのまま

- 音量 (dBFS rms, 4 秒窓, モノ): I −16〜−13 / 間 −22〜−17 / II −18〜−13 / III −20〜−16 / IV −18〜−13 → 消える; ステレオ平均 −16.3 dB、11:51、27.4 MiB
- `compose_tablet184.py` (compose_tablet161 から; bank150、2 つの wav — tablet161 の音声は `20261107_161000.wav` に —、score_tablet161.json (和音) で作れる)

```bash
python3 compose_tablet184.py bank150.json src score_tablet161.json score_tablet184.json && python3 synth.py score_tablet184.json tablet184.wav && python3 video.py score_tablet184.json tablet184.wav tablet184.mp4
```

## 🎧🎹🎹 Requiem BADA — Tablet Sessions CLXXXV · Tre registrazioni e il loro pianoforte (2026/11/06 18:54・トラック 8・トラック 18 を重ね合わせて、元の楽器を演奏させて — アルペジオや元の曲に無い楽器は付け加えない, ニ短調 / ヘ長調, ♩=60, 11 分 36 秒)

テープ: 11/06 18:54 の実音 (rms −22 dB に揃えたもの) を途切れなく 3 回半 (0.5)、トラック 18 (ニ短調、そのまま、0.55) を 2 回、トラック 8 (ハ長調 / イ短調 → 4 度上げてヘ長調 / ニ短調に、0.5) を全部と続きの 2 回。元の楽器 = 録音の中にある楽器 (ピアノ) だけ: トラック 8・18 の最上声の音から作った旋律 (各 8 小節) を 06:42 の実音のピアノの 1 音のサンプラーで — トラック 18 が鳴っているときはトラック 18 の旋律、トラック 8 のときはトラック 8 の旋律、III では 2 つを同時に (2 小節遅れ)。低いペダルの音 (2 小節ごと)。アルペジオ・パッド・ベース・ドラム・フックは付け加えない。和音は表の録音の採譜を優先しつつ旋律の音を含む和音を半小節ごとに (強拍の不協和 2)

| 段落 | 小節 | 重ねる実音 | 実音のピアノ |
|---|---|---|---|
| I | 0〜40 | トラック 18 (全部) | トラック 18 の旋律 (アルト → テノール) |
| II | 40〜92 | トラック 8 (全部、4 度上げて) | トラック 8 の旋律 (ソプラノ → テノール → アルト)、トラック 18 の頭を 2 倍にバスで |
| III | 92〜132 | トラック 18 (2 回目) | トラック 18 (ソプラノ) とトラック 8 (テノール) の旋律を同時に、もう一度アルトとバスで |
| IV | 132〜172 | トラック 8 の続き (100 秒から) | 旋律の頭を 2 倍に伸ばして、ペダルだけが残って消える |

- 音量 (dBFS rms, 4 秒窓, モノ): I −22〜−16 / II −22〜−16 / III −20〜−16.5 / IV −21〜−18 → 消える; ステレオ平均 −16.0 dB、11:35、27.1 MiB
- `compose_tablet185.py` (bank150 と 3 つの wav で作れる)

```bash
python3 compose_tablet185.py bank150.json src score_tablet185.json && python3 synth.py score_tablet185.json tablet185.wav && python3 video.py score_tablet185.json tablet185.wav tablet185.mp4
```

## 🎧🎹🌅 Requiem BADA — Tablet Sessions CLXXXVI · Le due mattine, il 18:54 e il 117 (2026/11/06 18:54・06:39・06:42・tablet117 を重ね合わせて、元の楽器を演奏させて — アルペジオや元の曲に無い楽器は付け加えない, ヘ長調, ♩=60, 11 分 52 秒)

テープ: 11/06 18:54 の実音 (rms −22 dB に揃えたもの) を途切れなく 3 回半 (0.5)、06:42 (ヘ長調、そのまま、0.55) を全部と後半、06:39 (ト長調 → 全音下げてヘ長調に、0.55) を全部と終わり、tablet117 (CXVII、そのまま) はヘ長調の段 (152〜320 秒) を 5 回繰り返して裏に (0.3)。元の楽器 = 録音の中にある楽器 (ピアノ) だけ: 06:42・06:39 の最上声の音から作った旋律 (各 8 小節、ヘ長調に寄せて) を 06:42 の実音のピアノの 1 音のサンプラーで — 06:42 が鳴っているときは 06:42 の旋律、06:39 のときは 06:39 の旋律、III では 2 つを同時に (2 小節遅れ)。低いペダルの音 (2 小節ごと)。アルペジオ・パッド・ベース・ドラム・フックは付け加えない。和音は表の録音の採譜を優先しつつ旋律の音を含む和音を半小節ごとに

| 段落 | 小節 | 表の実音 | 実音のピアノ |
|---|---|---|---|
| I | 0〜60 | 06:42 (全部) | 06:42 の旋律 (アルト → テノール → ソプラノ) |
| II | 60〜108 | 06:39 (全音下げて、全部) | 06:39 の旋律 (ソプラノ → テノール → アルト)、06:42 の頭を 2 倍にバスで |
| III | 108〜150 | 06:42 の後半 (60 秒から) | 06:42 (ソプラノ) と 06:39 (テノール) の旋律を同時に、もう一度アルトとバスで |
| IV | 150〜176 | 06:39 の終わり (90 秒から) | 旋律の頭を 2 倍に伸ばして、tablet117 とペダルだけが残って消える |

- 音量 (dBFS rms, 4 秒窓, モノ): I −22〜−16 / II −19〜−17 / III −21〜−16 / IV −18〜−16 → −24 (消える); ステレオ平均 −15.7 dB、11:51、27.3 MiB
- `compose_tablet186.py` (compose_tablet185 から; bank150 と 4 つの wav で作れる)

```bash
python3 compose_tablet186.py bank150.json src score_tablet186.json && python3 synth.py score_tablet186.json tablet186.wav && python3 video.py score_tablet186.json tablet186.wav tablet186.mp4
```

## 🎧🎹💤 Requiem BADA — Tablet Sessions CLXXXVII · Le due mattine e il 18:54 sulla ninna nanna (tablet151・2026/11/06 06:39・06:42・18:54 を重ね合わせて、元の楽器を演奏させて — アルペジオや元の曲に無い楽器は付け加えない, ヘ長調, ♩=60, 15 分 36 秒)

テープ: tablet151 (CLI — 5 音源の子守歌、15 分 28 秒) を全曲そのまま土台に (0.45)、11/06 18:54 の実音 (rms −22 dB に揃えたもの) を途切れなく 4 回半 (0.5)、06:42 (ヘ長調、そのまま) と 06:39 (全音下げてヘ長調に) を表に 3 回ずつ (0.55 / 0.5)。元の楽器 = 録音と tablet151 の中にあるものだけ: 06:42・06:39 の最上声の音から作った旋律 (各 8 小節) と tablet151 の子守歌の動機 (トラック 8 の旋律の頭、2 拍ずつ + 伸ばす) を 06:42 の実音のピアノの 1 音のサンプラーで、低いペダルの音 (2 小節ごと)、高い共鳴 (動機の反響、pp)。アルペジオ・パッド・ベース・ドラム・フックは付け加えない。和音は表の録音の採譜を優先、表がないところは tablet151 の楽譜の和音 (時間が一致する)

| 段落 | 小節 | 表の実音 | 実音のピアノ |
|---|---|---|---|
| I | 0〜60 | 06:42 (全部) | 06:42 の旋律 (アルト → テノール → ソプラノ) |
| II | 60〜108 | 06:39 (全音下げて、全部) | 06:39 の旋律、06:42 の頭を 2 倍にバスで |
| III | 108〜150 | 06:42 の後半 | 2 つの旋律を同時に (2 小節遅れ) |
| IV | 150〜176 | 06:39 の終わり | 頭を 2 倍に、子守歌の動機がアルトで、高い共鳴 |
| V | 176〜208 | 06:42 の中 (100 秒から) | 2 つの旋律と動機 (バス) |
| VI | 208〜232 | 06:39 の後半 (60 秒から) | 動機と頭を 2 倍に伸ばして、ペダルと高い共鳴だけが残って消える |

- 音量 (dBFS rms, 4 秒窓, モノ): I −23〜−17 / II −20〜−17.5 / III −20〜−18 / IV −21〜−17 / V −21.5〜−16 / VI −16 → −25 (消える); ステレオ平均 −16.5 dB、15:35、29.5 MiB
- `compose_tablet187.py` (compose_tablet186 から; bank150、4 つの wav — tablet151 の音声は `20261107_151000.wav` に —、score_tablet151.json (和音) で作れる。長いので動画は 960×540・200 kbps)

```bash
python3 compose_tablet187.py bank150.json src score_tablet151.json score_tablet187.json && python3 synth.py score_tablet187.json tablet187.wav && python3 video.py score_tablet187.json tablet187.wav tablet187.mp4
```

## 🎧🎹🌅 Requiem BADA — Tablet Sessions CLXXXVIII · Le due mattine sul 185 (tablet185・tablet117・2026/11/06 18:54・06:42・06:39 を重ね合わせて、元の楽器を演奏させて — アルペジオや元の曲に無い楽器は付け加えない, ヘ長調 / ニ短調, ♩=60, 11 分 52 秒)

テープ: tablet185 (CLXXXV — 18:54・トラック 8・18 とそのピアノ) を全曲そのまま土台に (0.45)、tablet117 (CXVII、そのまま) のヘ長調の段 (152〜320 秒) を 5 回繰り返して裏に (0.25)、11/06 18:54 の実音 (rms −22 dB に揃えたもの) を途切れなく 3 回半 (0.4)、06:42 (ヘ長調、そのまま、0.55) と 06:39 (全音下げてヘ長調に、0.55) を表に。元の楽器 = 録音と tablet185 の中にあるものだけ: 06:42・06:39 の旋律と tablet185 のトラック 8・18 の旋律 (いずれも最上声の採譜から 8 小節) を 06:42 の実音のピアノの 1 音のサンプラーで、低いペダルの音 (2 小節ごと)。アルペジオ・パッド・ベース・ドラム・フック・高い共鳴は付け加えない。和音は表の録音の採譜を優先、表がないところは tablet185 の楽譜の和音 (時間が一致する)

| 段落 | 小節 | 表の実音 | 実音のピアノ |
|---|---|---|---|
| I | 0〜60 | 06:42 (全部) | 06:42 の旋律 (アルト → テノール)、トラック 18 の旋律 (バス) |
| II | 60〜108 | 06:39 (全音下げて、全部) | 06:39 の旋律 (ソプラノ → テノール)、トラック 8 の旋律 (アルト)、06:42 の頭を 2 倍にバスで |
| III | 108〜150 | 06:42 の後半 | 06:42 と 06:39 を同時に、次にトラック 18 とトラック 8 を同時に (4 つの旋律) |
| IV | 150〜176 | 06:39 の終わり | 頭を 2 倍に伸ばして、tablet117 とペダルだけが残って消える |

- 音量 (dBFS rms, 4 秒窓, モノ): I −20〜−16 / II −19〜−16 / III −18〜−16 / IV −18〜−17 → −26 (消える); ステレオ平均 −15.5 dB、11:51、27.3 MiB
- `compose_tablet188.py` (compose_tablet187 から; bank150、5 つの wav — tablet185 の音声は `20261107_185000.wav` に —、score_tablet185.json (和音) で作れる)

```bash
python3 compose_tablet188.py bank150.json src score_tablet185.json score_tablet188.json && python3 synth.py score_tablet188.json tablet188.wav && python3 video.py score_tablet188.json tablet188.wav tablet188.mp4
```

## 🎧🎹🌅 Requiem BADA — Tablet Sessions CLXXXIX · Le due mattine, il 18:54 e il 117 — seconda versione (tablet117・2026/11/06 18:54・06:39・06:42 を重ね合わせて、元の楽器を演奏させて、第 2 版 — アルペジオや元の曲に無い楽器は付け加えない, ト長調 / ヘ長調, ♩=60, 11 分 52 秒)

CLXXXVI と同じ 4 つの音源で配置を変えたもの: 06:39 を先に元のト長調のまま (その間は tablet117 のヘ長調の段を全音上げてト長調に)、06:42 はヘ長調のまま (tablet117 はそのまま)、18:54 は途切れなく 3 回半 (0.5)。元の楽器 = 録音の中にある楽器 (ピアノ) だけ: 06:39 の旋律 (ト長調) と 06:42 の旋律 (ヘ長調) を 06:42 の実音のピアノの 1 音のサンプラーで、低いペダルの音 (2 小節ごと)。アルペジオ・パッド・ベース・ドラム・フックは付け加えない。和音は表の録音の採譜を優先しつつ旋律の音を含む和音を半小節ごとに (強拍の不協和 0)

| 段落 | 小節 | 表の実音 | tablet117 | 実音のピアノ |
|---|---|---|---|---|
| I | 0〜44 | 06:39 (全部、ト長調) | 全音上げて | 06:39 の旋律 (アルト → テノール → ソプラノ) |
| II | 44〜104 | 06:42 (全部、ヘ長調) | そのまま | 06:42 の旋律 (ソプラノ → テノール → アルト)、頭を 2 倍にバスで |
| III | 104〜140 | 06:39 の後半 (20 秒から) | 全音上げて | 06:39 の旋律を 2 声で (2 小節遅れ)、もう一度アルトとバスで |
| IV | 140〜176 | 06:42 の中から終わりへ (100 秒から) | そのまま | 06:42 の旋律、頭を 2 倍に伸ばして、tablet117 とペダルだけが残って消える |

- 音量 (dBFS rms, 4 秒窓, モノ): I −20〜−16 / II −17〜−14.5 / III −19〜−16.5 / IV −23 → −16 → −21 (消える); ステレオ平均 −15.4 dB、11:51、27.3 MiB
- `compose_tablet189.py` (compose_tablet186 から; 同じ bank150 と 4 つの wav で作れる)

```bash
python3 compose_tablet189.py bank150.json src score_tablet189.json && python3 synth.py score_tablet189.json tablet189.wav && python3 video.py score_tablet189.json tablet189.wav tablet189.mp4
```

## 🎧🎹🎼 Requiem BADA — Tablet Sessions CXC · La fuga d'organo al pianoforte vero (2026/11/06 18:54・06:39・06:42・tablet86・tablet89・fuga を重ね合わせて、元の楽器を演奏させて — アルペジオや元の曲に無い楽器は付け加えない、電子音はグランドピアノの実音で書き換え, ヘ長調 / ニ短調, ♩=60, 12 分 24 秒)

電子音の書き換え: fuga (Requiem BADA の最初のオルガンのフーガ、score.json、ニ短調 130 小節 ♩=96) はオルガン (合成) なので音声は使わず、楽譜の音符 (4 声 2,324 音のうち提示部 0〜100 秒と終わり 232〜332 秒) を秒のまま 06:42 の実音のピアノの 1 音のサンプラーで弾き直す (II と IV)。tablet89 (LXXXIX) は cp14 の合成の伴奏を含むので音声は使わず、採譜した旋律 (8 小節) だけを実音のピアノで。tablet86 (LXXXVI) はもともと実音のピアノの 1 音のサンプラーだけで作った曲なので、音声を全音下げて (ト長調 → ヘ長調) 裏に (0.3)。テープ: 11/06 18:54 の実音 (rms −22 dB に揃えたもの) を途切れなく 3 回半 (0.4)、06:42 (ヘ長調、そのまま) と 06:39 (全音下げてヘ長調に) を表に。楽器は実音のピアノ (06:42・06:39・tablet89・tablet86 の旋律と fuga の音符) と低いペダルだけ。和音は表の録音の採譜、fuga が鳴るところは fuga の楽譜の和音

| 段落 | 小節 | 表の実音 | 実音のピアノ |
|---|---|---|---|
| I | 0〜60 | 06:42 (全部)、tablet86 が裏 | 06:42 の旋律、tablet86 の旋律 |
| II | 60〜108 | 06:39 (全音下げて) | fuga の提示部 (0〜100 秒) を弾き直す、06:39 と tablet89 の旋律 |
| III | 108〜150 | 06:42 の後半、tablet86 が裏 | 06:42 と 06:39 を同時に、tablet89 と tablet86 を同時に |
| IV | 150〜184 | 06:39 の終わり | fuga の終わり (232〜332 秒、ストレッタと終止) を弾き直す、頭を 2 倍に伸ばして消える |

- 音量 (dBFS rms, 4 秒窓, モノ): I −23〜−16 / II (fuga の提示部) −19〜−16 / III −22〜−16 / IV (fuga の終わり) −18〜−15 → 消える; ステレオ平均 −15.4 dB、12:23、27.7 MiB
- `compose_tablet190.py` (compose_tablet186 から; bank190.json = bank150 + tablet86・89 の採譜 (build_sampler を mp4 の音声に)、4 つの wav、score.json で作れる)

```bash
python3 build_sampler.py bank86 20261107_086000.wav && python3 build_sampler.py bank89 20261107_089000.wav   # tablet86・89 の音声を日付名の wav にして採譜
python3 compose_tablet190.py bank190.json src score.json score_tablet190.json && python3 synth.py score_tablet190.json tablet190.wav && python3 video.py score_tablet190.json tablet190.wav tablet190.mp4
```

## 🎧🎹🎼 Requiem BADA — Tablet Sessions CXCI · Il 18:54 sul 89 (tablet89 と 2026/11/06 18:54 を重ね合わせて、元の楽器を演奏させて — アルペジオや元の曲に無い楽器は付け加えない, ニ短調 / ヘ長調, ♩=60, 11 分 52 秒)

テープ: tablet89 (LXXXIX — レクイエムとフーガ、ニ短調、6 分 31 秒) を全曲そのまま (0.5)、後半 (90 秒から) をもう一度 (0.45)、11/06 18:54 の実音 (rms −22 dB に揃えたもの) を途切れなく 3 回半 (0.5)。元の楽器 = tablet89 の中にある楽器 (実音のピアノ) だけ: tablet89 の最上声の採譜 (音声から build_sampler で) から作った旋律 (8 小節) と低い形を 06:42 の実音のピアノの 1 音のサンプラーで、低いペダルの音 (2 小節ごと)。アルペジオ・パッド・ベース・ドラム・フックは付け加えない。和音は tablet89 の採譜を優先しつつ旋律の音を含む和音を半小節ごとに (強拍の不協和 2)

| 段落 | 小節 | tablet89 | 実音のピアノ |
|---|---|---|---|
| I | 0〜50 | 始まり (レクイエム) | 旋律をアルト → テノール → ソプラノ |
| II | 50〜100 | 続き (フーガ) | 旋律を 2 声で (2 小節遅れ)、低い形をバスで |
| III | 100〜140 | 後半 (90 秒から、2 回目) | アルトとバス、2 倍に伸ばしてテノールで |
| IV | 140〜176 | 終わり | 頭を 2 倍に伸ばして、ペダルだけが残って消える |

- 音量 (dBFS rms, 4 秒窓, モノ): I −20〜−18 / II −23〜−16.5 / III −24〜−17 / IV −24〜−17 → −28 (消える); ステレオ平均 −16.2 dB、11:51、27.4 MiB
- `compose_tablet191.py` (compose_tablet185 から; bank190.json (tablet89 の採譜入り) と 2 つの wav で作れる)

```bash
python3 compose_tablet191.py bank190.json src score_tablet191.json && python3 synth.py score_tablet191.json tablet191.wav && python3 video.py score_tablet191.json tablet191.wav tablet191.mp4
```

## 🎧🎧🎼 Requiem BADA — Tablet Sessions CXCII · Il 18:54 sul 89 — solo l'originale (tablet89 の原曲と 2026/11/06 18:54 だけで — この曲に無い楽器は使わない, ニ短調, ♩=60, 11 分 52 秒)

2 つの音声だけ、楽器は何も加えない (06:42 の実音のピアノのサンプラーも tablet89 には無い楽器なので使わない; CXCI はそれで旋律を弾いた版): tablet89 (LXXXIX — レクイエムとフーガ、ニ短調、6 分 31 秒) を原曲の音声そのまま全曲 (0.5) と後半 (90 秒から、0.45)、11/06 18:54 の実音 (rms −22 dB に揃えたもの) を途切れなく 3 回半 (0.5、切れ目は 6 秒のクロスフェード)、同じ大きさで重ねる

| 段落 | 小節 | tablet89 | 18:54 |
|---|---|---|---|
| I | 0〜50 | 始まり (レクイエム) | 1 回目 |
| II | 50〜100 | 続き (フーガ) | 2 回目 |
| III | 100〜150 | 後半 (90 秒から、2 回目) | 3 回目 |
| IV | 150〜176 | 終わり | 4 回目 (前半)、一緒に消える |

- 音量 (dBFS rms, 4 秒窓, モノ): I −18〜−15 / II −21〜−14 / III −21〜−14.5 / IV −17〜−14.5 → 消える; ステレオ平均 −16.0 dB、11:51、27.4 MiB
- `compose_tablet192.py` (compose_tablet179 から; 2 つの wav だけで作れる — tablet89 の音声は `20261107_089000.wav` に)

```bash
python3 compose_tablet192.py bank150.json src score_tablet192.json && python3 synth.py score_tablet192.json tablet192.wav && python3 video.py score_tablet192.json tablet192.wav tablet192.mp4
```

## 🎧🎧🎧 Requiem BADA — Tablet Sessions CXCIII · I due pomeriggi sul 185 (tablet185 の原曲と 2026/11/08 13:10・13:16 だけで — この曲に無い楽器は使わない, ヘ長調 / ニ短調, ♩=60, 11 分 52 秒)

3 つの音声だけ、楽器は何も加えない (サンプラーのピアノも、ペダルも、鐘も、声もなし): tablet185 (CLXXXV — 18:54・トラック 8・18 とそのピアノ) を原曲の音声そのまま全曲 (0.5)、その上に 11/08 13:10 (ハ長調 / イ短調、3 分 13 秒 → 4 度上げてヘ長調 / ニ短調に) と 13:16 (変イ長調 / ヘ短調、3 分 7 秒 → 短 3 度下げてヘ長調 / ニ短調に) の実音を段落ごとに (0.55)。4 秒のフェード・イン、8 秒のフェード・アウト

| 段落 | 小節 | 重ねる実音 | tablet185 |
|---|---|---|---|
| I | 0〜40 | 13:10 (全部、4 度上げて) | 18:54 とトラック 18 の始まり |
| II | 40〜100 | 13:16 (全部、短 3 度下げて) | トラック 8 の段 |
| III | 100〜140 | 13:10 (2 回目) | 2 つの旋律の段 |
| IV | 140〜176 | 13:16 の前半 (0.5) | 終わり、消える |

- 音量 (dBFS rms, 4 秒窓, モノ): I −20〜−15 / II −19〜−13.5 / III −15.5〜−15 / IV −17 → 消える; ステレオ平均 −15.7 dB、11:51、27.4 MiB
- `compose_tablet193.py` (compose_tablet174 から; 3 つの wav だけで作れる — tablet185 の音声は `20261107_185000.wav` に)

```bash
python3 compose_tablet193.py bank150.json src score_tablet193.json && python3 synth.py score_tablet193.json tablet193.wav && python3 video.py score_tablet193.json tablet193.wav tablet193.mp4
```

## 🎧🎹🎼 Requiem BADA — Tablet Sessions CXCIV · I due pomeriggi e il 18:54 sul 89 (tablet89・2026/11/08 13:16・13:10・11/06 18:54 を重ね合わせて、元の楽器を演奏させて — アルペジオや元の曲に無い楽器は付け加えない, ヘ長調 / ニ短調, ♩=60, 11 分 52 秒)

テープ: tablet89 (LXXXIX、ニ短調) を全曲 (0.45) と後半 (90 秒から、0.4)、11/06 18:54 の実音 (rms −22 dB に揃えたもの) を途切れなく 3 回半 (0.4)、11/08 13:10 (ハ長調 / イ短調 → 4 度上げてヘ長調 / ニ短調に) と 13:16 (変イ長調 / ヘ短調 → 短 3 度下げて) の実音を表に (0.55)。元の楽器 = 録音と tablet89 の中にある楽器 (ピアノ) だけ: 13:10・13:16・tablet89 の最上声の採譜 (build_sampler) から作った旋律 (各 8 小節、ヘ長調 / ニ短調に寄せて) を 06:42 の実音のピアノの 1 音のサンプラーで、低いペダルの音 (2 小節ごと)。アルペジオ・パッド・ベース・ドラム・フックは付け加えない。和音は表の録音の採譜を優先しつつ旋律の音を含む和音を半小節ごとに

| 段落 | 小節 | 表の実音 | tablet89 | 実音のピアノ |
|---|---|---|---|---|
| I | 0〜40 | 13:10 (4 度上げて) | 始まり | 13:10 の旋律 (アルト → テノール)、tablet89 の旋律 (バス) |
| II | 40〜100 | 13:16 (短 3 度下げて、全部) | フーガ | 13:16 の旋律 (ソプラノ → テノール)、tablet89 (アルト)、13:10 の頭を 2 倍にバスで |
| III | 100〜140 | 13:10 (2 回目) | 後半 (90 秒から) | 13:10 と 13:16 を同時に、tablet89 と 13:10 を同時に (3 つの旋律) |
| IV | 140〜176 | 13:16 の前半 | 終わり | 頭を 2 倍に伸ばして、ペダルだけが残って消える |

- 音量 (dBFS rms, 4 秒窓, モノ): I −18〜−16 / II −20〜−15 / III −22〜−15.5 / IV −22〜−17 → 消える; ステレオ平均 −15.5 dB、11:51、27.3 MiB
- `compose_tablet194.py` (compose_tablet191 から; bank194.json = bank190 + 13:10・13:16 の採譜、4 つの wav で作れる)

```bash
python3 build_sampler.py bank1108 20261108_131016.wav 20261108_131650.wav
python3 compose_tablet194.py bank194.json src score_tablet194.json && python3 synth.py score_tablet194.json tablet194.wav && python3 video.py score_tablet194.json tablet194.wav tablet194.mp4
```

## 🎧🎹🎼 Requiem BADA — Tablet Sessions CXCV · Il 13:40 e le due tracce sul 86 (2026/11/08 13:40・tablet86・トラック 18・トラック 8 を重ね合わせて、元の楽器を演奏させて — アルペジオや元の曲に無い楽器は付け加えない, ト長調 / ホ短調, ♩=60, 11 分 52 秒)

調は tablet86 (LXXXVI — 実音のピアノの 1 音のサンプラーだけで作った曲、ト長調 / ホ短調) に揃える: トラック 18 (ニ短調) は全音上げてホ短調に、トラック 8 (ハ長調 / イ短調) は 5 度上げてト長調 / ホ短調に、11/08 13:40 (ホ長調 / 嬰ハ短調、3 分 51 秒、静かなので rms −21 dB に揃えて) は短 3 度上げて。テープ: tablet86 を全曲 2 回 (0.45 / 0.4)、トラック 18 を 2 回、トラック 8 を全部と続き、13:40 を 1 回 (0.5)。元の楽器 = 録音と tablet86 の中にある楽器 (ピアノ) だけ: 4 つの最上声の採譜から作った旋律 (各 8 小節、ト長調 / ホ短調に寄せて) を 06:42 の実音のピアノの 1 音のサンプラーで、低いペダルの音 (2 小節ごと)。アルペジオ・パッド・ベース・ドラム・フックは付け加えない。和音は表の録音の採譜を優先しつつ旋律の音を含む和音を半小節ごとに (強拍の不協和 1)

| 段落 | 小節 | 表の実音 | 実音のピアノ |
|---|---|---|---|
| I | 0〜44 | トラック 18 (全音上げて) | トラック 18 の旋律 (アルト → テノール)、tablet86 の旋律 (バス) |
| II | 44〜86 | トラック 8 (5 度上げて、全部) | トラック 8 の旋律 (ソプラノ → テノール)、tablet86 (アルト) |
| III | 86〜136 | 13:40 (短 3 度上げて、全部)、tablet86 の 2 回目 | 13:40 の旋律 (ソプラノ → アルト)、トラック 18 と 8 を同時に |
| IV | 136〜176 | トラック 18 (2 回目)、トラック 8 の続き | 4 つの旋律の頭を 2 倍に伸ばして、ペダルだけが残って消える |

- 音量 (dBFS rms, 4 秒窓, モノ): I −21〜−17 / II −21〜−19 / III −22〜−17 / IV −22〜−18 → 消える; ステレオ平均 −16.5 dB、11:51、27.3 MiB
- `compose_tablet195.py` (compose_tablet194 から; bank195.json = bank194 + 13:40 の採譜、4 つの wav — tablet86 の音声は `20261107_086000.wav` に — で作れる)

```bash
python3 build_sampler.py bank1340 20261108_134014.wav
python3 compose_tablet195.py bank195.json src score_tablet195.json && python3 synth.py score_tablet195.json tablet195.wav && python3 video.py score_tablet195.json tablet195.wav tablet195.mp4
```

## 🎤🎹🎼 Requiem BADA — Tablet Sessions CXCVI · La voce giovane sul 89 (2026/11/08 13:51 の声を 18 歳の女性の声らしくして tablet89 に重ね合わせ、元の楽器を演奏させて — アルペジオや元の曲に無い楽器は付け加えない, ヘ長調 / ニ短調, ♩=60, 11 分 52 秒)

声: 11/08 13:51 の録音 (3 分 54 秒、男声、f0 中央値 107 Hz、ヘ長調 / ニ短調) を `feminize_voice.py` の WORLD ボコーダー (pyworld) で 13 半音上げ、フォルマントを 1.15 倍にして若い女性の声に (変換後の f0 中央値 228 Hz、10〜90 % が 182〜292 Hz)、音高をヘ長調の音階に 0.6 で寄せ、rms −22 dB に揃える。調は tablet89 (ニ短調) と同じなのでそのまま。テープ: tablet89 (LXXXIX) を全曲 (0.45) と後半 (90 秒から、0.4)、変換した声を 2 回 (0.55、表)。元の楽器 = tablet89 の中にある楽器 (実音のピアノ) だけ: tablet89 と声の最上声の採譜から作った旋律 (各 8 小節) を 06:42 の実音のピアノの 1 音のサンプラーで、低いペダルの音 (2 小節ごと)。アルペジオ・パッド・ベース・ドラム・フックは付け加えない。和音は声の採譜を優先しつつ旋律の音を含む和音を半小節ごとに (強拍の不協和 0)

| 段落 | 小節 | 声 | tablet89 | 実音のピアノ |
|---|---|---|---|---|
| I | 0〜60 | 1 回目 | 始まり (レクイエム) | 声の旋律 (アルト → テノール)、tablet89 の旋律 (バス) |
| II | 60〜100 | 終わり | フーガ | tablet89 の旋律 (ソプラノ → アルト)、声の頭を 2 倍にバスで |
| III | 100〜160 | 2 回目 | 後半 (90 秒から) | 声と tablet89 の旋律を同時に (2 小節遅れ)、もう一度アルトとバスで |
| IV | 160〜176 | 終わり | 終わり | 頭を 2 倍に伸ばして、ペダルだけが残って消える |

- 音量 (dBFS rms, 4 秒窓, モノ): I (声) −21〜−15 / II −25〜−17 / III (声 2 回目) −23〜−16.5 / IV −19 → 消える; ステレオ平均 −16.1 dB、11:51、27.3 MiB
- `compose_tablet196.py` (compose_tablet191 から; bank196.json = bank195 + 変換した声の採譜、2 つの wav で作れる。声の変換は `feminize_voice.feminize(x, sr, 5, semis=13, formant=1.15)`)

```bash
python3 -m pip install pyworld
python3 -c "import soundfile as sf, numpy as np; from feminize_voice import feminize; x, sr = sf.read('20261108_135116_raw.wav'); sf.write('20261108_135116.wav', feminize(x.astype(np.float64), sr, 5, semis=13.0, formant=1.15), sr)"
python3 build_sampler.py bank1351 20261108_135116.wav
python3 compose_tablet196.py bank196.json src score_tablet196.json && python3 synth.py score_tablet196.json tablet196.wav && python3 video.py score_tablet196.json tablet196.wav tablet196.mp4
```

## 🎤🎹🎼 Requiem BADA — Tablet Sessions CXCVII · Le due tracce sulla voce giovane (tablet196・トラック 18・トラック 8 を重ね合わせて、元の楽器を演奏させて — アルペジオや元の曲に無い楽器は付け加えない, ヘ長調 / ニ短調, ♩=60, 11 分 52 秒)

テープ: tablet196 (CXCVI — 若い女性の声 + tablet89 とそのピアノ) を全曲そのまま土台に (0.5)、トラック 18 (ニ短調、そのまま、0.5) を 2 回、トラック 8 (ハ長調 / イ短調 → 4 度上げてヘ長調 / ニ短調に、0.5) を全部と続き。元の楽器 = 録音と tablet196 の中にある楽器 (ピアノ) だけ: トラック 18・トラック 8・tablet89・声の最上声の採譜から作った旋律 (各 8 小節) を 06:42 の実音のピアノの 1 音のサンプラーで、低いペダルの音 (2 小節ごと)。アルペジオ・パッド・ベース・ドラム・フックは付け加えない。和音は表の録音の採譜を優先、表がないところは tablet196 の楽譜の和音 (時間が一致する、強拍の不協和 1)

| 段落 | 小節 | 表の実音 | 実音のピアノ |
|---|---|---|---|
| I | 0〜40 | トラック 18 (全部) | トラック 18 の旋律 (アルト → テノール)、声の旋律 (バス) |
| II | 40〜92 | トラック 8 (全部、4 度上げて) | トラック 8 の旋律 (ソプラノ → テノール)、tablet89 の旋律 (アルト)、トラック 18 の頭を 2 倍にバスで |
| III | 92〜132 | トラック 18 (2 回目) | トラック 18 と 8 を同時に、声と tablet89 を同時に (4 つの旋律) |
| IV | 132〜176 | トラック 8 の続き (100 秒から) | 頭を 2 倍に伸ばして、ペダルだけが残って消える |

- 音量 (dBFS rms, 4 秒窓, モノ): I −19〜−17 / II −18〜−16.5 / III −21〜−16 / IV −17〜−16 → −20 (消える); ステレオ平均 −15.4 dB、11:51、27.3 MiB
- `compose_tablet197.py` (compose_tablet188 から; bank196.json、3 つの wav — tablet196 の音声は `20261107_196000.wav` に —、score_tablet196.json (和音) で作れる)

```bash
python3 compose_tablet197.py bank196.json src score_tablet196.json score_tablet197.json && python3 synth.py score_tablet197.json tablet197.wav && python3 video.py score_tablet197.json tablet197.wav tablet197.mp4
```

## 🎤🎹🎼 Requiem BADA — Tablet Sessions CXCVIII · La voce, le due tracce e la fuga (2026/11/08 13:51 の声・11/06 18:54・トラック 18・トラック 8・fuga を重ね合わせて、元の楽器を演奏させて — アルペジオや元の曲に無い楽器は付け加えない, ヘ長調 / ニ短調, ♩=60, 12 分 24 秒)

声は CXCVI と同じ、13:51 を若い女性の声に変換したもの (WORLD ボコーダー、13 半音上げ、フォルマント 1.15 倍、rms −22 dB)。fuga (オルガンのフーガ、ニ短調) は CXC と同じく音声を使わず、楽譜の音符を秒のまま 06:42 の実音のピアノの 1 音のサンプラーで弾き直す (II に提示部 0〜100 秒、IV に終わり 232〜332 秒)。テープ: 18:54 の実音を途切れなく 3 回半 (0.4)、声を 2 回 (0.55)、トラック 18 (ニ短調、そのまま) を 2 回、トラック 8 (4 度上げてヘ長調 / ニ短調に) を裏に 2 回。元の楽器 = 実音のピアノだけ: 声・トラック 18・トラック 8 の最上声の採譜から作った旋律 (各 8 小節) と fuga の音符、低いペダルの音 (2 小節ごと)。アルペジオ・パッド・ベース・ドラム・フックは付け加えない。和音は表の録音の採譜、fuga が鳴るところは fuga の楽譜の和音

| 段落 | 小節 | 表の実音 | 実音のピアノ |
|---|---|---|---|
| I | 0〜60 | 声 (1 回目)、トラック 8 が裏 | 声の旋律 (アルト → テノール)、トラック 8 の旋律 (バス) |
| II | 60〜100 | トラック 18 | fuga の提示部を弾き直す、トラック 18 の旋律 |
| III | 100〜158 | 声 (2 回目)、トラック 8 の続きが裏 | 声とトラック 18 を同時に、トラック 8 と声を同時に (3 つの旋律) |
| IV | 158〜184 | トラック 18 の後半 | fuga の終わりを弾き直す、頭を 2 倍に伸ばして消える |

- 音量 (dBFS rms, 4 秒窓, モノ): I (声) −24〜−16 / II (トラック 18 + fuga の提示部) −22〜−15 / III (声 2 回目) −21〜−16 / IV (fuga の終わり) −18 → −22 (消える); ステレオ平均 −15.8 dB、12:23、27.9 MiB
- `compose_tablet198.py` (compose_tablet190 から; bank196.json、4 つの wav (声は変換したもの)、score.json で作れる)

```bash
python3 compose_tablet198.py bank196.json src score.json score_tablet198.json && python3 synth.py score_tablet198.json tablet198.wav && python3 video.py score_tablet198.json tablet198.wav tablet198.mp4
```

## 🎤🎧🎧 Requiem BADA — Tablet Sessions CXCIX · Quattro suoni originali (トラック 18・トラック 8・2026/11/08 13:51・11/06 18:54 の原音を重ねて — アルペジオや原曲に無い音は使わない, ニ短調 / ヘ長調, ♩=60, 11 分 52 秒)

4 つの原音だけ、楽器は何も加えない (サンプラーのピアノも、ペダルも、鐘もなし): 13:51 の声は変換せず原音のまま (rms −22 dB に揃えるだけ、2 回 0.55)、18:54 の実音 (rms −22 dB) を途切れなく 3 回半 (0.45)、トラック 18 (ニ短調) はそのまま全部と後半 (0.5 / 0.45)、トラック 8 (ハ長調 / イ短調) だけ 4 度上げてヘ長調 / ニ短調に、裏に 2 回 (0.35 / 0.4)。6 秒のフェード・イン、6〜10 秒のフェード・アウト

| 段落 | 小節 | 表 | 裏 |
|---|---|---|---|
| I | 0〜60 | 13:51 の声 (原音) | トラック 8 (4 度上げて)、18:54 |
| II | 60〜100 | トラック 18 | 18:54 |
| III | 100〜158 | 声 (2 回目) | トラック 8 の続き、18:54 |
| IV | 158〜176 | トラック 18 の後半 | 18:54 の終わり、一緒に消える |

- 音量 (dBFS rms, 4 秒窓, モノ): I (声) −20〜−14 / II (トラック 18) −21〜−14 / III (声 2 回目) −18〜−13.5 / IV −20〜−17 → 消える; ステレオ平均 −16.1 dB、11:51、27.4 MiB
- `compose_tablet199.py` (compose_tablet174 から; 4 つの wav だけで作れる)

```bash
python3 compose_tablet199.py bank150.json src score_tablet199.json && python3 synth.py score_tablet199.json tablet199.wav && python3 video.py score_tablet199.json tablet199.wav tablet199.mp4
```

## 🎤🎹🎧 Requiem BADA — Tablet Sessions CC · Quattro suoni originali con il loro pianoforte (tablet199 の 4 つの原音に、元の楽器を省かずに — アルペジオや原曲に無い音は使わない, ヘ長調 / ニ短調, ♩=60, 11 分 52 秒)

テープは CXCIX のまま (13:51 の声は変換なしの原音 rms −22 dB で 2 回 0.55、18:54 は途切れなく 3 回半 0.45、トラック 18 はそのまま 2 回、トラック 8 は 4 度上げて裏に 2 回)。元の楽器 = 録音の中にある楽器 (ピアノ) だけ: 声 (原音の採譜 `20261108_135117`)・トラック 18・トラック 8 の最上声から作った旋律 (各 8 小節、ヘ長調 / ニ短調) を 06:42 の実音のピアノの 1 音のサンプラーで、低いペダルの音 (2 小節ごと)。アルペジオ・パッド・ベース・ドラム・フックは付け加えない。和音は表の録音の採譜を優先しつつ旋律の音を含む和音を半小節ごとに (強拍の不協和 2)

| 段落 | 小節 | 表の原音 | 実音のピアノ |
|---|---|---|---|
| I | 0〜60 | 声、トラック 8 が裏 | 声の旋律 (アルト → テノール)、トラック 8 の旋律 (バス) |
| II | 60〜100 | トラック 18 | トラック 18 の旋律 (ソプラノ → テノール)、声の頭を 2 倍にバスで |
| III | 100〜158 | 声 (2 回目)、トラック 8 の続きが裏 | 声とトラック 18 を同時に、トラック 8 と声を同時に (3 つの旋律) |
| IV | 158〜176 | トラック 18 の後半 | 頭を 2 倍に伸ばして、ペダルだけが残って消える |

- 音量 (dBFS rms, 4 秒窓, モノ): I (声) −23〜−17 / II (トラック 18) −22〜−16 / III (声 2 回目) −20〜−16 / IV −22〜−19 → 消える; ステレオ平均 −16.1 dB、11:51、27.3 MiB
- `compose_tablet200.py` (compose_tablet198 から fuga を外したもの; bank200.json = bank196 + 原音の声の採譜、4 つの wav で作れる)

```bash
python3 build_sampler.py bankraw 20261108_135117.wav   # 原音の声 (音量を揃えたもの) を別の id で採譜
python3 compose_tablet200.py bank200.json src score_tablet200.json && python3 synth.py score_tablet200.json tablet200.wav && python3 video.py score_tablet200.json tablet200.wav tablet200.mp4
```

## 🎤🎹🎧 Requiem BADA — Tablet Sessions CCI · La voce femminile sulle due tracce (2026/11/08 14:55 の声を女性の声にして、トラック 8・18・11/06 18:54 に重ね合わせ、元の楽器を演奏させて — アルペジオや元の曲に無い楽器は付け加えない, ヘ長調 / ニ短調, ♩=60, 11 分 52 秒)

声: 11/08 14:55 の録音 (3 分 19 秒、男声、f0 中央値 116 Hz) を `feminize_voice.py` の WORLD ボコーダーで 1 オクターヴ上げ、フォルマントを 1.15 倍にして女性の声に (変換後の f0 中央値 233 Hz、10〜90 % が 184〜302 Hz)、音高をヘ長調の音階に 0.6 で寄せ、rms −22 dB に揃える。テープ: 声を 2 回 (0.55、表)、18:54 の実音を途切れなく 3 回半 (0.45)、トラック 18 (ニ短調) はそのまま 2 回、トラック 8 (ハ長調 / イ短調) は 4 度上げてヘ長調 / ニ短調に、裏に 2 回。元の楽器 = 録音の中にある楽器 (ピアノ) だけ: 声・トラック 18・トラック 8 の最上声の採譜から作った旋律 (各 8 小節) を 06:42 の実音のピアノの 1 音のサンプラーで、低いペダルの音 (2 小節ごと)。アルペジオ・パッド・ベース・ドラム・フックは付け加えない。和音は表の録音の採譜を優先しつつ旋律の音を含む和音を半小節ごとに (強拍の不協和 3)

| 段落 | 小節 | 表 | 実音のピアノ |
|---|---|---|---|
| I | 0〜52 | 声 (女性の声に)、トラック 8 が裏 | 声の旋律 (アルト → テノール)、トラック 8 の旋律 (バス) |
| II | 52〜92 | トラック 18 | トラック 18 の旋律 (ソプラノ → テノール)、声の頭を 2 倍にバスで |
| III | 92〜144 | 声 (2 回目)、トラック 8 の続きが裏 | 声とトラック 18 を同時に、トラック 8 と声を同時に (3 つの旋律) |
| IV | 144〜176 | トラック 18 の後半 | 頭を 2 倍に伸ばして、ペダルだけが残って消える |

- 音量 (dBFS rms, 4 秒窓, モノ): I (声) −24〜−16 / II (トラック 18) −22〜−16 / III (声 2 回目) −22〜−15 / IV −22〜−19 → 消える; ステレオ平均 −16.5 dB、11:51、27.3 MiB
- `compose_tablet201.py` (compose_tablet200 から; bank201.json = bank200 + 変換した声の採譜、4 つの wav で作れる。声の変換は `feminize_voice.feminize(x, sr, 5, semis=12, formant=1.15)`)

```bash
python3 -c "import soundfile as sf, numpy as np; from feminize_voice import feminize; x, sr = sf.read('20261108_145525_raw.wav'); sf.write('20261108_145525.wav', feminize(x.astype(np.float64), sr, 5, semis=12.0, formant=1.15), sr)"
python3 build_sampler.py bank1455 20261108_145525.wav
python3 compose_tablet201.py bank201.json src score_tablet201.json && python3 synth.py score_tablet201.json tablet201.wav && python3 video.py score_tablet201.json tablet201.wav tablet201.mp4
```

## 🎤🎧🎧 Requiem BADA — Tablet Sessions CCII · Cinque suoni, nulla tolto (2026/11/08 14:55・tablet89・tablet86・トラック 18・トラック 8 を重ねて — 曲にある音は取り除かず、アルペジオや原曲に無い音は入れない, ヘ長調 / ニ短調, ♩=60, 11 分 52 秒)

5 つの音だけ、楽器は何も加えず、何も取り除かない (サンプラーのピアノも、ペダルも、鐘もなし): 14:55 の声は原音のまま (rms −22 dB に揃えるだけ、2 回 0.55)、tablet89 (LXXXIX、ニ短調) は全曲と後半 (0.45)、tablet86 (LXXXVI、ト長調) は全音下げてヘ長調に全曲と後半 (0.45)、トラック 18 (ニ短調) はそのまま全部と後半 (0.5 / 0.45)、トラック 8 (ハ長調 / イ短調) は 4 度上げてヘ長調 / ニ短調に (0.4)。6 秒のフェード・イン、6〜10 秒のフェード・アウト

| 段落 | 小節 | 重ねる音 |
|---|---|---|
| I | 0〜50 | tablet89 (レクイエム) + 14:55 の声 (原音) |
| II | 50〜100 | tablet86 (全音下げて) + トラック 18 |
| III | 100〜150 | tablet89 の後半 (90 秒から) + 声 (2 回目) + トラック 8 (4 度上げて) |
| IV | 150〜176 | tablet86 の後半 (100 秒から) + トラック 18 の後半、一緒に消える |

- 音量 (dBFS rms, 4 秒窓, モノ): I −18〜−15 / II −17.5〜−13.7 / III −16.4〜−13.4 / IV −17〜−13 → 消える; ステレオ平均 −15.3 dB、11:51、27.4 MiB
- `compose_tablet202.py` (compose_tablet199 から; 5 つの wav だけで作れる — tablet89・86 の音声は `20261107_089000.wav`・`20261107_086000.wav` に)

```bash
python3 compose_tablet202.py bank150.json src score_tablet202.json && python3 synth.py score_tablet202.json tablet202.wav && python3 video.py score_tablet202.json tablet202.wav tablet202.mp4
```

## 🎤🎧🎧 Requiem BADA — Tablet Sessions CCIII · Cinque suoni con la voce giovane e dolce (tablet202 の声を若い優しい女性の声で作り換え, ヘ長調 / ニ短調, ♩=60, 11 分 52 秒)

CCII と同じ 5 つの音の重ね方 (tablet89・tablet86 を全音下げて・トラック 18・トラック 8 を 4 度上げて、楽器なし) で、14:55 の声だけを若い優しい女性の声に: `feminize_voice.py` の WORLD ボコーダーで 13 半音上げ、フォルマントを 1.14 倍 (変換後の f0 中央値 246 Hz、10〜90 % が 194〜320 Hz)、6.5 kHz より上を 2 次の低域通過で少し丸め、音高をヘ長調の音階に 0.6 で寄せ、rms −23 dB と少し小さめ (0.5) に置いて優しく

- 音量 (dBFS rms, 4 秒窓, モノ): I −18〜−15 / II −17〜−13.6 / III −16〜−13.5 / IV −17〜−13 → 消える; ステレオ平均 −15.2 dB、11:51、27.4 MiB
- `compose_tablet203.py` (compose_tablet202 から; 声の変換は `feminize(x, sr, 5, semis=13, formant=1.14)` のあと 6.5 kHz の低域通過)

```bash
python3 compose_tablet203.py bank150.json src score_tablet203.json && python3 synth.py score_tablet203.json tablet203.wav && python3 video.py score_tablet203.json tablet203.wav tablet203.mp4
```

## 🎤🎧🎧 Requiem BADA — Tablet Sessions CCIV · Cinque suoni con la voce di diciassette anni (tablet202 の声を 17 歳の日本人の女性の声で作り換え, ヘ長調 / ニ短調, ♩=60, 11 分 52 秒)

CCII と同じ 5 つの音の重ね方 (tablet89・tablet86 を全音下げて・トラック 18・トラック 8 を 4 度上げて、楽器なし) で、14:55 の声だけを 17 歳の女性の声に。声の変換で変えられるのは音高と響き (フォルマント) だけなので、17 歳の日本人女性に多い少し高めで軽い声を目標に: `feminize_voice.py` の WORLD ボコーダーで 14 半音上げ (f0 中央値 116 → 260 Hz、10〜90 % が 207〜339 Hz)、フォルマントを 1.18 倍、9 kHz より上だけ丸め、音高をヘ長調の音階に 0.6 で寄せ、rms −22.5 dB (0.52)。CCIII (若い優しい声: 13 半音、1.14 倍、6.5 kHz で丸めて小さめ) より少し高く明るい

- 音量 (dBFS rms, 4 秒窓, モノ): I −18〜−15 / II −17〜−13.6 / III −16〜−13.3 / IV −17〜−13 → 消える; ステレオ平均 −15.2 dB、11:51、27.4 MiB
- `compose_tablet204.py` (compose_tablet203 から; 声の変換は `feminize(x, sr, 5, semis=14, formant=1.18)` のあと 9 kHz の低域通過)

```bash
python3 compose_tablet204.py bank150.json src score_tablet204.json && python3 synth.py score_tablet204.json tablet204.wav && python3 video.py score_tablet204.json tablet204.wav tablet204.mp4
```

## 🎤🎧🎧 Requiem BADA — Tablet Sessions CCV · Cinque suoni con la voce del giovane (tablet202 の声を若い男性の声で作り換え, ヘ長調 / ニ短調, ♩=60, 11 分 52 秒)

CCII と同じ 5 つの音の重ね方 (tablet89・tablet86 を全音下げて・トラック 18・トラック 8 を 4 度上げて、楽器なし) で、14:55 の声だけを若い男性の声に。元の男声 (f0 中央値 116 Hz) より少し高めで軽い声を目標に: `feminize_voice.py` の WORLD ボコーダーで 3 半音上げ (f0 中央値 138 Hz、10〜90 % が 110〜181 Hz)、フォルマントを 1.06 倍、9 kHz より上だけ丸め、音高をヘ長調の音階に 0.6 で寄せ、rms −22.5 dB (0.52)

- 音量 (dBFS rms, 4 秒窓, モノ): I −18〜−15 / II −17〜−13.6 / III −16〜−13.3 / IV −17〜−13 → 消える; ステレオ平均 −15.2 dB、11:51、27.4 MiB
- `compose_tablet205.py` (compose_tablet204 から; 声の変換は `feminize(x, sr, 5, semis=3, formant=1.06)` のあと 9 kHz の低域通過)

```bash
python3 compose_tablet205.py bank150.json src score_tablet205.json && python3 synth.py score_tablet205.json tablet205.wav && python3 video.py score_tablet205.json tablet205.wav tablet205.mp4
```

## 🎤🎤🎤 Requiem BADA — Tablet Sessions CCVI · Cinque suoni con tre voci (tablet204 の女性の声を 3 声 (3 人) で合わせて作り換え, ヘ長調 / ニ短調, ♩=60, 11 分 52 秒)

「3G」は三声 (3 人で合わせる) と解釈。CCIV と同じ 5 つの音の重ね方 (tablet89・tablet86 を全音下げて・トラック 18・トラック 8 を 4 度上げて、楽器なし) で、17 歳の女性の声 (14 半音上げ、フォルマント 1.18 倍) を 3 人のユニゾンに: 同じ録音から音高 (+14 / +14.25 / +13.7 半音)・響き (フォルマント 1.18 / 1.16 / 1.21 倍)・時間 (0 / 38 / 74 ms 遅れ) を少しずつ変えた 3 つの声を作り (1 : 0.8 : 0.8)、合わせて rms −22.5 dB (0.52)。f0 中央値 260 Hz のまま、声が広がって合唱のように

- 音量 (dBFS rms, 4 秒窓, モノ): I −18〜−15 / II −17〜−13.6 / III −16.4〜−13.4 / IV −17〜−13 → 消える; ステレオ平均 −15.2 dB、11:51、27.4 MiB
- `compose_tablet206.py` (compose_tablet204 から; 声は `feminize` を 3 回 (上の 3 組のパラメータ) かけて遅らせて足したもの)

```bash
python3 compose_tablet206.py bank150.json src score_tablet206.json && python3 synth.py score_tablet206.json tablet206.wav && python3 video.py score_tablet206.json tablet206.wav tablet206.mp4
```

## 🎤🎻🎧 Requiem BADA — Tablet Sessions CCVII · Cinque suoni con la voce accordata al sol (tablet204 の女性の声を、オーケストラのバイオリンの G 線 (G3) に調律して合わせて作り換え, ♩=60, 11 分 52 秒)

「3G」をバイオリンの G 線 (G3 = 196 Hz、A4 = 440 Hz 基準) と解釈。CCIV と同じ 5 つの音の重ね方 (tablet89・tablet86 を全音下げて・トラック 18・トラック 8 を 4 度上げて、楽器なし) で、女性の声の調律だけを変える: 元の男声 (f0 中央値 116 Hz) を 9.07 半音上げて音高の中央をちょうど G3 に (変換後の f0 中央値 197.7 Hz、10〜90 % が 156〜255 Hz)、フォルマントを 1.15 倍、`feminize_voice.py` の音高補正をト長調の音階に 0.9 で強く (調律)、9 kHz より上だけ丸め、rms −22.5 dB (0.52)。語りの滑りは補正の対象外なので、半音からのずれの中央値は 25 cent

- 音量 (dBFS rms, 4 秒窓, モノ): I −18〜−15 / II −17〜−13.6 / III −16.3〜−13.5 / IV −17〜−13 → 消える; ステレオ平均 −15.2 dB、11:51、27.4 MiB
- `compose_tablet207.py` (compose_tablet204 から; 声の変換は `feminize(x, sr, 7, semis=9.07, formant=1.15, correct=0.9)` のあと 9 kHz の低域通過)

```bash
python3 compose_tablet207.py bank150.json src score_tablet207.json && python3 synth.py score_tablet207.json tablet207.wav && python3 video.py score_tablet207.json tablet207.wav tablet207.mp4
```

## 🎤✨🎧 Requiem BADA — Tablet Sessions CCVIII · Cinque suoni con la voce dell'aureola dei tre magi (tablet207 の女性の声を「三賢者の光輪様の声」に作り換え, ♩=60, 11 分 52 秒)

「三賢者の光輪様の声」は、三人の賢者の声が光の輪のように重なる神聖な声、と解釈。CCVII と同じ 5 つの音の重ね方 (tablet89・tablet86 を全音下げて・トラック 18・トラック 8 を 4 度上げて、楽器なし) で、声だけを変える: 三賢者 = G3 に調律した女性の声 (CCVII のまま: 9.07 半音上げ、フォルマント 1.15 倍) + その 5 度上 (D4: 16.07 半音、1.18 倍、30 ms 遅れ、0.45) + 1 オクターヴ上の光のような声 (G4: 21.07 半音、1.22 倍、55 ms 遅れ、0.35) — いずれも WORLD ボコーダーでト長調の音階に 0.9 で調律。光輪 = 3.5 秒の長い残響 (指数減衰する雑音のインパルス応答、5 kHz より上はゆっくり減る) を声にまとわせ (0.9)、10 kHz より上を丸め、rms −22.5 dB (0.52)

- 音量 (dBFS rms, 4 秒窓, モノ): I −18〜−15 / II −17〜−13.6 / III −16.4〜−13.6 / IV −17〜−13 → 消える; ステレオ平均 −15.2 dB、11:51、27.3 MiB
- `compose_tablet208.py` (compose_tablet207 から; 声は `feminize` を 3 回 (上の 3 組) かけて遅らせて足し、`scipy.signal.fftconvolve` で残響)

```bash
python3 compose_tablet208.py bank150.json src score_tablet208.json && python3 synth.py score_tablet208.json tablet208.wav && python3 video.py score_tablet208.json tablet208.wav tablet208.mp4
```

## 🎤✨🎧 Requiem BADA — Tablet Sessions CCIX · L'aureola e le due tracce (tablet208 の光輪様の声に、トラック 18 とトラック 8 を重ね合わせて, ヘ長調 / ニ短調, ♩=60, 11 分 52 秒)

3 つの音だけ、楽器は何も加えない: 光輪様の声 (CCVIII と同じ — G3 に調律した女性の声 + 5 度上 + 1 オクターヴ上、3.5 秒の残響、rms −22.5 dB) を 2 回 (0.55)、トラック 18 (ニ短調) はそのまま 3 回 (0.5 / 0.45)、トラック 8 (ハ長調 / イ短調) は 4 度上げてヘ長調 / ニ短調に全部と続き (0.5 / 0.4)。tablet89・86 は使わない。6 秒のフェード・イン、6〜10 秒のフェード・アウト

| 段落 | 小節 | 重ねる音 |
|---|---|---|
| I | 0〜52 | 光輪の声 + トラック 18 |
| II | 52〜100 | トラック 8 (全部、4 度上げて) + トラック 18 (2 回目) |
| III | 100〜150 | 光輪の声 (2 回目) + トラック 8 の続き (100 秒から) |
| IV | 150〜176 | トラック 18 の後半と声の終わり、一緒に消える |

- 測った音量 (4 秒 rms、モノ): I 声+トラック 18 −28.7 → −12.7 → −12.9 → −15.0 → −16.6 dB / II トラック 8+18 −22.3 → −15.9 → −17.4 → −15.4 → −24.8 dB / III 声+トラック 8 −18.9 → −16.1 → −13.4 → −18.0 → −16.6 dB / IV トラック 18 −22.9 → −21.4 dB。全体 mean −16.6 dB、max 0.0 dB。27.3 MiB。
- `compose_tablet209.py` (compose_tablet199 から; 3 つの wav — 光輪の声は tablet208 のもの — で作れる)

```bash
python3 compose_tablet209.py bank150.json src score_tablet209.json && python3 synth.py score_tablet209.json tablet209.wav && python3 video.py score_tablet209.json tablet209.wav tablet209.mp4
```

## 🎤✨🎹 Requiem BADA — Tablet Sessions CCX · L'aureola, le due tracce e il 18:54 con il loro pianoforte (tablet209 に 2026/11/06 18:54 を重ね合わせ、元からある楽器も省かずに, ヘ長調 / ニ短調, ♩=60, 11 分 52 秒)

テープは CCIX のまま (光輪様の声 2 回 0.55、トラック 18 そのまま 3 回、トラック 8 を 4 度上げて全部と続き) に、11/06 18:54 の実音 (rms −22 dB) を途切れなく 3 回半 (0.4) 加える。元の楽器 = 録音の中にある楽器 (ピアノ) だけ: 声・トラック 18・トラック 8 の最上声の採譜から作った旋律 (各 8 小節) を 06:42 の実音のピアノの 1 音のサンプラーで、低いペダルの音 (2 小節ごと)。アルペジオ・パッド・ベース・ドラム・フックは付け加えない。和音は表の録音の採譜を優先しつつ旋律の音を含む和音を半小節ごとに (強拍の不協和 3)

| 段落 | 小節 | 表 | 実音のピアノ |
|---|---|---|---|
| I | 0〜52 | 光輪の声 + トラック 18 | 声の旋律 (アルト → テノール)、トラック 18 の旋律 (バス) |
| II | 52〜100 | トラック 8 (全部) + トラック 18 (2 回目) | トラック 8 の旋律 (ソプラノ → テノール)、トラック 18 (アルト)、声の頭を 2 倍にバスで |
| III | 100〜150 | 光輪の声 (2 回目) + トラック 8 の続き | 声とトラック 18 を同時に、トラック 8 と声を同時に (3 つの旋律) |
| IV | 150〜176 | トラック 18 の後半 | 頭を 2 倍に伸ばして、ペダルだけが残って消える |

- 測った音量 (4 秒 rms、モノ): I 声+トラック 18 −25.4 → −14.8 → −14.8 → −17.7 → −18.3 dB / II トラック 8+18 −24.9 → −16.9 → −18.3 → −17.4 → −24.7 dB / III 声+トラック 8 −20.8 → −16.8 → −15.2 → −18.9 → −18.8 dB / IV トラック 18 −23.1 → −20.5 → −30.0 dB。全体 mean −15.6 dB、max 0.0 dB。27.3 MiB。
- `compose_tablet210.py` (compose_tablet201 から; bank201.json、4 つの wav — 光輪の声は tablet208 のもの — で作れる)

```bash
python3 compose_tablet210.py bank201.json src score_tablet210.json && python3 synth.py score_tablet210.json tablet210.wav && python3 video.py score_tablet210.json tablet210.wav tablet210.mp4
```

## 🎤✨🎹 Requiem BADA — Tablet Sessions CCXI · L'aureola del giovane con le due tracce e il 18:54 (tablet210 の光輪様の声を、若い男性の声で作り換え, ヘ長調 / ニ短調, ♩=60, 11 分 52 秒)

CCX と同じ曲 (トラック 18・トラック 8・18:54、元の楽器 = 旋律の実音のピアノと低いペダル、段落も同じ) で、光輪様の声の元だけを若い男性の声にする。11/08 14:55 の元の男声を 3 半音上げ (約 138 Hz、フォルマント 1.06 倍、CCV と同じ若い男性の声) を 1 人目に、その 5 度上 (10 半音、1.08 倍、30 ms 遅れ、0.45) と 1 オクターヴ上 (15 半音、1.10 倍、55 ms 遅れ、0.35) を重ねた三賢者、ト長調に 0.9 で調律 (基音の中央値 129 Hz)、3.5 秒の残響 (光輪、0.9)、10 kHz 以上を落として rms −22.5 dB。アルペジオ・パッド・ベース・ドラム・フックは付け加えない (強拍の不協和 3)

- 測った音量 (4 秒 rms、モノ): I 声+トラック 18 −28.4 → −18.2 → −17.9 → −21.2 → −22.3 dB / II トラック 8+18 −28.4 → −19.9 → −21.8 → −20.6 → −28.0 dB / III 声+トラック 8 −23.9 → −19.8 → −18.3 → −22.1 → −22.4 dB / IV トラック 18 −26.2 → −23.6 → −32.9 dB。全体 mean −15.8 dB、max 0.0 dB。26.8 MiB。
- 声だけの音声 (曲なし) も 1 ファイル: 若かりし男性の光輪様の三賢者の声 (CCXI の `20261108_145525.wav` そのもの)、3 分 18 秒、rms −22.5 dB、mp3 192 kbps。CCXIII の光輪の声 (G2 の男性) を変換し直すと残響が二重になるので、元の 14:55 の録音から作る
- `compose_tablet211.py` (compose_tablet210 から; bank201.json、4 つの wav — 光輪の声は上の手順で作った若い男性のもの — で作れる)

```bash
python3 compose_tablet211.py bank201.json src score_tablet211.json && python3 synth.py score_tablet211.json tablet211.wav && python3 video.py score_tablet211.json tablet211.wav tablet211.mp4
```

## 🎤✨🎹 Requiem BADA — Tablet Sessions CCXII · L'aureola della diciassettenne accordata in Sol (11/08 14:55 の声を、オーケストラの調律の G3 に合わせた 17 歳の女性の光輪様の声で — 女性版, ヘ長調 / ニ短調, ♩=60, 11 分 52 秒)

CCXIII (男性版) と対の 2 ファイル。曲は CCX と同じ (トラック 18・トラック 8・18:54、元の楽器 = 旋律の実音のピアノと低いペダル、段落も同じ) で、光輪様の声だけを作り換える。元の声 (基音の中央値 116.6 Hz) をオーケストラの調律の G3 = 196 Hz に合わせて 8.99 半音上げ (基音の中央値 197 Hz)、フォルマント 1.18 倍、9 kHz 以上を落とした 17 歳の女性の声を 1 人目に、その 5 度上 (フォルマント ×1.03、30 ms 遅れ、0.45) と 1 オクターヴ上 (×1.06、55 ms 遅れ、0.35) を重ねた三賢者、ト長調に 0.9 で調律、3.5 秒の残響 (光輪、0.9)、rms −22.5 dB。アルペジオ・パッド・ベース・ドラム・フックは付け加えない (強拍の不協和 3)

- 測った音量 (4 秒 rms、モノ): I 声+トラック 18 −28.1 → −18.0 → −17.2 → −20.7 → −21.4 dB / II トラック 8+18 −28.1 → −19.6 → −21.5 → −20.3 → −27.7 dB / III 声+トラック 8 −23.6 → −19.4 → −17.6 → −21.6 → −21.6 dB / IV トラック 18 −25.8 → −23.3 → −32.6 dB。全体 mean −15.5 dB、max 0.0 dB。26.8 MiB。
- `compose_tablet212.py` (compose_tablet211 から; bank201.json、4 つの wav — 光輪の声は上の手順で作った 17 歳の女性のもの — で作れる)

```bash
python3 compose_tablet212.py bank201.json src score_tablet212.json && python3 synth.py score_tablet212.json tablet212.wav && python3 video.py score_tablet212.json tablet212.wav tablet212.mp4
```

## 🎤✨🎹 Requiem BADA — Tablet Sessions CCXIII · L'aureola dell'uomo accordata in Sol (11/08 14:55 の声を、オーケストラの調律の G に合わせた男性の光輪様の声で — 男性版, ヘ長調 / ニ短調, ♩=60, 11 分 52 秒)

CCXII (女性版) と対の 2 ファイル。曲は同じで、光輪様の声を男性の声で: 元の声を G3 の 1 オクターヴ下の G2 = 98 Hz に合わせて 3.01 半音下げ (基音の中央値 99 Hz)、フォルマント 1.0 倍、10 kHz 以上を落とした男性の声を 1 人目に、5 度上と 1 オクターヴ上を重ねた三賢者、ト長調に 0.9 で調律、3.5 秒の残響、rms −22.5 dB。男性の声を G3 (196 Hz) そのものにすると裏声になるので、同じ G の 1 オクターヴ下にした

- 測った音量 (4 秒 rms、モノ): I 声+トラック 18 −29.0 → −19.1 → −18.4 → −21.7 → −22.8 dB / II トラック 8+18 −29.2 → −20.7 → −22.5 → −21.3 → −28.7 dB / III 声+トラック 8 −24.6 → −20.6 → −18.7 → −22.7 → −23.1 dB / IV トラック 18 −26.9 → −24.3 → −33.6 dB。全体 mean −16.5 dB、max 0.0 dB。26.8 MiB。
- `compose_tablet213.py` (compose_tablet211 から; bank201.json、4 つの wav — 光輪の声は上の手順で作った男性のもの — で作れる)

```bash
python3 compose_tablet213.py bank201.json src score_tablet213.json && python3 synth.py score_tablet213.json tablet213.wav && python3 video.py score_tablet213.json tablet213.wav tablet213.mp4
```

## 🎤✨🎹 Requiem BADA — Tablet Sessions CCXIV · Il coro dei tre saggi (tablet212 と tablet213 の声を三賢者の合唱で重ね合わせ, ヘ長調 / ニ短調, ♩=60, 11 分 52 秒)

曲は CCX と同じ (トラック 18・トラック 8・18:54、元の楽器 = 旋律の実音のピアノと低いペダル、段落も同じ) で、光輪様の声を CCXII の 17 歳の女性の光輪 (G3 = 196 Hz に調律、基音 + 5 度上 + 1 オクターヴ上の 3 声) と CCXIII の男性の光輪 (G2 = 98 Hz、3 声) を等しい音量で同時に鳴らした三賢者の合唱 (6 声、rms −22.5 dB) に。同じ録音から作った 2 つの声なので言葉と拍は揃い、女声と男声がオクターヴで重なる。アルペジオ・パッド・ベース・ドラム・フックは付け加えない (強拍の不協和 3)

- 測った音量 (4 秒 rms、モノ): I 声+トラック 18 −28.0 → −18.0 → −17.3 → −20.7 → −21.6 dB / II トラック 8+18 −28.1 → −19.6 → −21.5 → −20.3 → −27.7 dB / III 声+トラック 8 −23.6 → −19.4 → −17.6 → −21.7 → −21.8 dB / IV トラック 18 −25.8 → −23.3 → −32.6 dB。全体 mean −15.5 dB、max 0.0 dB。26.9 MiB。
- 声だけの音声 (曲なし) も 2 ファイル: 女性 (G3 の 17 歳の三賢者) と男性 (G2 の三賢者)、各 3 分 18 秒、rms −22.5 dB、mp3 192 kbps。CCXII・CCXIII の光輪の声 (`20261108_145525.wav`) そのもの
- `compose_tablet214.py` (compose_tablet213 から; bank201.json、4 つの wav — 光輪の声は tablet212 と tablet213 の声を足したもの — で作れる)

```bash
python3 compose_tablet214.py bank201.json src score_tablet214.json && python3 synth.py score_tablet214.json tablet214.wav && python3 video.py score_tablet214.json tablet214.wav tablet214.mp4
```

## 🎤✨🎹 Requiem BADA — Tablet Sessions CCXV · Il coro dei tre saggi con il loro pianoforte intero (tablet214 に、元からある楽器も省かずに, ヘ長調 / ニ短調, ♩=60, 11 分 52 秒)

CCXIV (三賢者の合唱 = G3 の 17 歳の女性 + G2 の男性の光輪、トラック 18・トラック 8・18:54) はそのままで、元の楽器 (録音の中にあるピアノ) を省かずに鳴らす。CCXIV ではピアノが控えめ (0.42) で、第 IV 段落は頭の音形だけ、他の段落も間が空いていた。CCXV では声・トラック 18・トラック 8 の旋律 (各 8 小節、採譜) を 06:42 の実音のピアノで全段落に途切れなく重ね (音の数 282 → 654)、音量を 0.55 に。低いペダルは 2 小節ごと。アルペジオ・パッド・ベース・ドラム・フックは付け加えない (強拍の不協和 10)

| 段落 | 小節 | 表 | 実音のピアノ |
|---|---|---|---|
| I | 0〜52 | 合唱 + トラック 18 | 声 (アルト → テノール → ソプラノ)、トラック 18 (バス → アルト → バス) |
| II | 52〜100 | トラック 8 (全部) + トラック 18 (2 回目) | トラック 8 (ソプラノ → テノール → バス → ソプラノ)、トラック 18 (アルト → テノール)、声 (アルト) |
| III | 100〜150 | 合唱 (2 回目) + トラック 8 の続き | 3 つの旋律を 2 声ずつ重ねて 9 回 |
| IV | 150〜176 | トラック 18 の後半 | 3 つの旋律を続け、最後にトラック 18 の頭を 2 倍に伸ばして、ペダルだけが残って消える |

- 測った音量 (4 秒 rms、モノ): I 声+トラック 18 −27.2 → −19.4 → −18.4 → −22.0 → −23.1 dB / II トラック 8+18 −27.2 → −20.5 → −22.9 → −21.5 → −26.5 dB / III 声+トラック 8 −23.3 → −21.5 → −18.3 → −23.7 → −21.0 dB / IV トラック 18 −25.3 → −24.1 → −34.1 dB。全体 mean −16.6 dB、max 0.0 dB。26.9 MiB。
- `compose_tablet215.py` (compose_tablet214 から; bank201.json、4 つの wav — 光輪の声は tablet214 と同じ合唱 — で作れる)

```bash
python3 compose_tablet215.py bank201.json src score_tablet215.json && python3 synth.py score_tablet215.json tablet215.wav && python3 video.py score_tablet215.json tablet215.wav tablet215.mp4
```

## 🎤✨🎹 Requiem BADA — Tablet Sessions CCXVI · L'aureola della giovane donna con le due tracce e il loro pianoforte (tablet209 に、元の楽器を演奏して、無い楽器を加えずに、歌声を光輪様の若かりし女性の声で, ヘ長調 / ニ短調, ♩=60, 11 分 52 秒)

テープは CCIX のまま (光輪の声 2 回 0.55、トラック 18 そのまま 3 回、トラック 8 を 4 度上げて全部と続き)、18:54 は入れない。歌声の元を若かりし女性の声に: 11/08 14:55 の男声を 13 半音上げ (基音の中央値 248 Hz)、フォルマント 1.15 倍 (CCIII の若い女性の声) を 1 人目に、その 5 度上 (×1.03、30 ms 遅れ、0.45) と 1 オクターヴ上 (×1.06、55 ms 遅れ、0.35) を重ねた三賢者、ト長調に 0.9 で調律、3.5 秒の残響 (光輪、0.9)、9 kHz 以上を落として rms −22.5 dB。元の楽器 = 録音の中にある楽器 (ピアノ) だけ: 声・トラック 18・トラック 8 の最上声の採譜から作った旋律 (各 8 小節) を 06:42 の実音のピアノで (配置は CCX と同じ)、低いペダルの音 (2 小節ごと)。アルペジオ・パッド・ベース・ドラム・フックは付け加えない (強拍の不協和 3)

| 段落 | 小節 | 表 | 実音のピアノ |
|---|---|---|---|
| I | 0〜52 | 若かりし女性の光輪の声 + トラック 18 | 声の旋律 (アルト → テノール)、トラック 18 の旋律 (バス) |
| II | 52〜100 | トラック 8 (全部) + トラック 18 (2 回目) | トラック 8 の旋律 (ソプラノ → テノール)、トラック 18 (アルト)、声の頭を 2 倍にバスで |
| III | 100〜150 | 光輪の声 (2 回目) + トラック 8 の続き | 声とトラック 18 を同時に、トラック 8 と声を同時に (3 つの旋律) |
| IV | 150〜176 | トラック 18 の後半 | 頭を 2 倍に伸ばして、ペダルだけが残って消える |

- 測った音量 (4 秒 rms、モノ): I 声+トラック 18 −32.9 → −18.5 → −18.9 → −20.9 → −22.0 dB / II トラック 8+18 −28.1 → −21.6 → −22.9 → −21.1 → −29.6 dB / III 声+トラック 8 −24.6 → −20.5 → −19.2 → −22.2 → −22.2 dB / IV トラック 18 −28.0 → −26.8 dB。全体 mean −16.0 dB、max 0.0 dB。26.6 MiB。
- 声だけの音声 (曲なし) も 1 ファイル: 若かりし女性の光輪様の三賢者の声 (CCXVI の `20261108_145525.wav` そのもの)、3 分 18 秒、rms −22.5 dB、mp3 192 kbps。CCXII の光輪の声 (G3 の 17 歳) を変換し直すと残響が二重になるので、元の 14:55 の録音から作る
- `compose_tablet216.py` (compose_tablet210 から 18:54 を外して; bank201.json、3 つの wav — 光輪の声は上の手順で作った若かりし女性のもの — で作れる)

```bash
python3 compose_tablet216.py bank201.json src score_tablet216.json && python3 synth.py score_tablet216.json tablet216.wav && python3 video.py score_tablet216.json tablet216.wav tablet216.mp4
```

## 🎤🎼📼 Requiem BADA — Tablet Sessions CCXVII · L'aureola della giovane donna, la fuga e il tablet89 (若かりし女性の光輪様の声・fuga・tablet89 を、無い楽器を加えずに重ね合わせて, ♩=60, 11 分 52 秒)

3 つの音だけ、楽器は何も加えない (サンプラーのピアノも、ペダルも、鐘もなし)、移調もなし。若かりし女性の光輪様の声 (CCXVI の三賢者 — 13 半音上げ・フォルマント 1.15 倍の若い女性の声 + 5 度上 + 1 オクターヴ上、3.5 秒の残響) を 2 回 (0.6)、fuga (オルガンのフーガ、ニ短調、329 秒、rms −17.1 dB) を全部 1 回 (0.32) と終わりの 90 秒をもう一度 (0.3)、tablet89 (ヘ長調 / ニ短調、391 秒、rms −18.3 dB) を全部 1 回 (0.35) と 200 秒からの後半をもう一度 (0.3)。6 秒のフェード・イン、6〜10 秒のフェード・アウト。fuga と tablet89 の音は、送られた mp4 から取り出した音そのもの

| 段落 | 小節 | 鳴っているもの |
|---|---|---|
| I | 0〜52 | 光輪の声 + tablet89 (始めから) |
| II | 52〜100 | fuga (全部) + tablet89 の続き (98 小節まで) |
| III | 100〜152 | 光輪の声 (2 回目) + fuga の終わり (134 小節まで) + tablet89 の後半 (200 秒から) |
| IV | 152〜178 | fuga の終わり (239 秒から) をもう一度、消える |

- 測った音量 (4 秒 rms、モノ): I 声+tablet89 −18.9 → −19.2 → −16.3 → −17.6 → −17.2 dB / II fuga+tablet89 −21.0 → −22.5 → −20.1 → −18.6 → −20.6 dB / III 声+fuga+tablet89 −20.5 → −17.4 → −15.6 → −16.0 → −15.2 dB / IV fuga の終わり −23.1 → −24.8 dB。全体 mean −15.7 dB、max 0.0 dB。24.1 MiB。
- `compose_tablet217.py` (compose_tablet209 から; bank201.json、3 つの wav — 光輪の声は CCXVI のもの、fuga.wav と tablet89 の音は mp4 から — で作れる)

```bash
python3 compose_tablet217.py bank201.json src score_tablet217.json && python3 synth.py score_tablet217.json tablet217.wav && python3 video.py score_tablet217.json tablet217.wav tablet217.mp4
```

## 🎤📼📼 Requiem BADA — Tablet Sessions CCXVIII · L'aureola della giovane donna e le due tracce (若かりし女性の光輪様の声に、トラック 18 とトラック 8 を、無い楽器を加えずに重ね合わせて, ヘ長調 / ニ短調, ♩=60, 11 分 44 秒)

3 つの音だけ、楽器は何も加えない (サンプラーのピアノも、ペダルも、鐘もなし)。組み立ては CCIX と同じで、声だけ若かりし女性の光輪様の声 (CCXVI の三賢者 — 13 半音上げ・フォルマント 1.15 倍の若い女性の声 + 5 度上 + 1 オクターヴ上、3.5 秒の残響、rms −22.5 dB) を 2 回 (0.55)。トラック 18 (ニ短調) はそのまま 3 回 (0.5 / 0.45)、トラック 8 (ハ長調 / イ短調) は 4 度上げて全部と続き (0.5 / 0.4)。6 秒のフェード・イン、6〜10 秒のフェード・アウト

| 段落 | 小節 | 鳴っているもの |
|---|---|---|
| I | 0〜52 | 光輪の声 + トラック 18 |
| II | 52〜100 | トラック 8 (4 度上げて、全部) + トラック 18 (2 回目) |
| III | 100〜150 | 光輪の声 (2 回目) + トラック 8 の続き (100 秒から) |
| IV | 150〜176 | トラック 18 の後半、消える |

- 測った音量 (4 秒 rms、モノ): I 声+トラック 18 −30.5 → −15.6 → −15.8 → −17.8 → −19.6 dB / II トラック 8+18 −25.1 → −18.5 → −20.4 → −18.2 → −27.4 dB / III 声+トラック 8 −21.4 → −18.5 → −16.1 → −21.1 → −19.6 dB / IV トラック 18 −25.3 → −24.0 dB。全体 mean −16.3 dB、max 0.0 dB。25.2 MiB。
- 声だけの音声 (曲なし): ドエロの光輪様の声 — 元の 14:55 の声を 10.5 半音上げ (基音の中央値 215 Hz)、フォルマント 1.10 倍の少し低めの女声に、声の包絡で形作った 1.5〜8 kHz の息 (主声より 12 dB 下)、3 kHz 以上を +4 dB の囁きの成分、250 Hz 以下を +3 dB の近接マイクの低音、柔らかい圧縮。三賢者の 5 度上 (0.3) と 1 オクターヴ上 (0.25) は控えめに、3.5 秒の残響 (0.75)、9 kHz 以上を落として rms −22.5 dB。3 分 18 秒、mp3 192 kbps
- `compose_tablet218.py` (compose_tablet209 から; bank201.json、3 つの wav — 光輪の声は CCXVI のもの — で作れる)

```bash
python3 compose_tablet218.py bank201.json src score_tablet218.json && python3 synth.py score_tablet218.json tablet218.wav && python3 video.py score_tablet218.json tablet218.wav tablet218.mp4
```

## 🎤📼📼 Requiem BADA — Tablet Sessions CCXIX · L'aureola sensuale e le due tracce (ドエロの光輪様の声に、トラック 18 とトラック 8 を重ね合わせて, ヘ長調 / ニ短調, ♩=60, 11 分 44 秒)

3 つの音だけ、楽器は何も加えない (サンプラーのピアノも、ペダルも、鐘もなし)。組み立ては CCIX / CCXVIII と同じで、声だけドエロの光輪様の声 (14:55 の声を 10.5 半音上げ・フォルマント 1.10 倍の少し低めの女声 215 Hz に、声の包絡で形作った息 (主声より 12 dB 下)、3 kHz 以上 +4 dB の囁きの成分、250 Hz 以下 +3 dB の近接マイクの低音、柔らかい圧縮。三賢者の 5 度上 0.3 と 1 オクターヴ上 0.25、3.5 秒の残響 0.75、rms −22.5 dB) を 2 回 (0.55)。トラック 18 (ニ短調) はそのまま 3 回 (0.5 / 0.45)、トラック 8 (ハ長調 / イ短調) は 4 度上げて全部と続き (0.5 / 0.4)。6 秒のフェード・イン、6〜10 秒のフェード・アウト

| 段落 | 小節 | 鳴っているもの |
|---|---|---|
| I | 0〜52 | ドエロの光輪の声 + トラック 18 |
| II | 52〜100 | トラック 8 (4 度上げて、全部) + トラック 18 (2 回目) |
| III | 100〜150 | 光輪の声 (2 回目) + トラック 8 の続き (100 秒から) |
| IV | 150〜176 | トラック 18 の後半、消える |

- 測った音量 (4 秒 rms、モノ): I 声+トラック 18 −29.6 → −15.2 → −15.4 → −17.3 → −19.2 dB / II トラック 8+18 −24.7 → −18.0 → −19.9 → −17.7 → −26.9 dB / III 声+トラック 8 −21.0 → −18.1 → −15.9 → −20.2 → −19.2 dB / IV トラック 18 −24.9 → −23.5 dB。全体 mean −15.9 dB、max 0.0 dB。26.2 MiB。
- `compose_tablet219.py` (compose_tablet218 から; bank201.json、3 つの wav — 光輪の声はドエロの光輪様の声 — で作れる)

```bash
python3 compose_tablet219.py bank201.json src score_tablet219.json && python3 synth.py score_tablet219.json tablet219.wav && python3 video.py score_tablet219.json tablet219.wav tablet219.mp4
```

## 🎤📼🎹 Requiem BADA — Tablet Sessions CCXX · L'aureola sensuale con le due tracce e il loro pianoforte (tablet219 に、元からある楽器も省かずに, ヘ長調 / ニ短調, ♩=60, 11 分 44 秒)

テープは CCXIX のまま (ドエロの光輪様の声 2 回 0.55、トラック 18 そのまま 3 回、トラック 8 を 4 度上げて全部と続き) に、元の楽器 = 録音の中にある楽器 (ピアノ) だけを加える: 声・トラック 18・トラック 8 の最上声の採譜から作った旋律 (各 8 小節) を 06:42 の実音のピアノの 1 音のサンプラーで (配置は CCX / CCXVI と同じ)、低いペダルの音 (2 小節ごと)。アルペジオ・パッド・ベース・ドラム・フックは付け加えない。和音は表の録音の採譜を優先しつつ旋律の音を含む和音を半小節ごとに (強拍の不協和 3)

| 段落 | 小節 | 表 | 実音のピアノ |
|---|---|---|---|
| I | 0〜52 | ドエロの光輪の声 + トラック 18 | 声の旋律 (アルト → テノール)、トラック 18 の旋律 (バス) |
| II | 52〜100 | トラック 8 (全部) + トラック 18 (2 回目) | トラック 8 の旋律 (ソプラノ → テノール)、トラック 18 (アルト)、声の頭を 2 倍にバスで |
| III | 100〜150 | 光輪の声 (2 回目) + トラック 8 の続き | 声とトラック 18 を同時に、トラック 8 と声を同時に (3 つの旋律) |
| IV | 150〜176 | トラック 18 の後半 | 頭を 2 倍に伸ばして、ペダルだけが残って消える |

- 測った音量 (4 秒 rms、モノ): I 声+トラック 18 −32.7 → −18.6 → −19.1 → −20.9 → −22.0 dB / II トラック 8+18 −28.2 → −21.7 → −23.0 → −21.2 → −29.7 dB / III 声+トラック 8 −24.7 → −20.6 → −19.5 → −22.0 → −22.3 dB / IV トラック 18 −28.1 → −26.9 dB。全体 mean −16.2 dB、max 0.0 dB。26.7 MiB。
- `compose_tablet220.py` (compose_tablet216 から; bank201.json、3 つの wav — 光輪の声はドエロの光輪様の声 — で作れる)

```bash
python3 compose_tablet220.py bank201.json src score_tablet220.json && python3 synth.py score_tablet220.json tablet220.wav && python3 video.py score_tablet220.json tablet220.wav tablet220.mp4
```

## 🎤📼🎼🎹 Requiem BADA — Tablet Sessions CCXXI · L'aureola sensuale, le due tracce e la fuga (ドエロの光輪様の声の雑音を消して、トラック 18・トラック 8・fuga を重ね合わせ、無い楽器を使わずに、元の楽器を弾いて, ヘ長調 / ニ短調, ♩=60, 12 分 24 秒)

ドエロの光輪様の声の「雑音」は、声の包絡で形作った息のノイズ層だったので、それを外して作り直す (14:55 の声を 10.5 半音上げ・フォルマント 1.10 倍の少し低めの女声 215 Hz、3 kHz 以上 +4 dB の囁きの成分 — これは声自身の高域でノイズではない —、250 Hz 以下 +3 dB の近接の低音、柔らかい圧縮、三賢者の 5 度上 0.3 と 1 オクターヴ上 0.25、3.5 秒の残響、rms −22.5 dB)。組み立ては CXCVIII から 18:54 を外したもの: 声を 2 回 (0.55)、トラック 18 (ニ短調) はそのまま 2 回、トラック 8 (ハ長調 / イ短調) は 4 度上げて 2 回 (裏)。fuga (オルガンのフーガ、ニ短調 ♩=96) は CXC / CXCVIII と同じく電子音のオルガンを鳴らさず、楽譜の音符を秒のまま 06:42 の実音のピアノで弾き直す (II に提示部 100 秒、IV に終わり 100 秒、1281 音)。元の楽器 = 実音のピアノだけ: 声・トラック 18・トラック 8 の旋律 (各 8 小節、採譜) と fuga の音符、低いペダル (2 小節ごと)。アルペジオ・パッド・ベース・ドラム・フック・鐘は付け加えない。和音は表の録音の採譜、fuga が鳴るところは fuga の楽譜の和音 (強拍の不協和 3)

| 段落 | 小節 | 表 | 実音のピアノ |
|---|---|---|---|
| I | 0〜60 | 光輪の声、トラック 8 (4 度上げて) が裏 | 声の旋律 (アルト → テノール)、トラック 8 の旋律 (バス) |
| II | 60〜100 | トラック 18 | fuga の提示部 (0〜100 秒) の音符、トラック 18 の旋律 (アルト → テノール) |
| III | 100〜158 | 光輪の声 (2 回目)、トラック 8 の続きが裏 | 声とトラック 18 を同時に、トラック 8 と声を同時に (3 つの旋律) |
| IV | 158〜184 | トラック 18 の後半 | fuga の終わり (232〜332 秒: ストレッタと終止) の音符、頭を 2 倍に、ペダルだけが残って消える |

- 測った音量 (4 秒 rms、モノ): I 声+トラック 8 −31.0 → −22.6 → −20.2 → −22.0 → −21.6 dB / II トラック 18+fuga −23.7 → −18.7 → −21.5 → −25.2 dB / III 声+トラック 8 −24.8 → −20.5 → −19.3 → −21.8 → −21.8 dB / IV トラック 18+fuga の終わり −21.3 → −21.5 → −24.4 dB。全体 mean −16.3 dB、max 0.0 dB。27.4 MiB。
- 雑音を消したドエロの光輪様の声だけの音声も 1 ファイル (3 分 18 秒、mp3 192 kbps)
- `compose_tablet221.py` (compose_tablet198 から 18:54 を外して; bank201.json、3 つの wav、fuga の score.json で作れる)

```bash
python3 compose_tablet221.py bank201.json src score.json score_tablet221.json && python3 synth.py score_tablet221.json tablet221.wav && python3 video.py score_tablet221.json tablet221.wav tablet221.mp4
```

## 🎤🎸 Requiem BADA — Tablet Sessions CCXXII · L'aureola sensuale con la chitarra acustica (tablet220 をアコースティックギター全面にして、ドエロの光輪様の声も前面に, ヘ長調 / ニ短調, ♩=60, 11 分 44 秒)

テープは CCXIX / CCXX と同じ素材 (ドエロの光輪様の声 2 回、トラック 18 そのまま 3 回、トラック 8 を 4 度上げて全部と続き) で、声を前面に (0.55 → 0.8)、トラック 18・8 は後ろへ (0.3 / 0.25)。ピアノ (旋律の実音のピアノと低いペダル) を全部アコースティックギターに置き換える: 声・トラック 18・トラック 8 の旋律 (各 8 小節、採譜、配置は CCX / CCXX と同じ 282 音) をギターの単音 (0.8) で、その下に全曲、指弾きの分散和音 (8 分: 低音弦 → 5 度 → 3 度 → 5 度、0.32) と低音弦 (半小節ごと、0.45)、1376 音。他の楽器は加えない。測った比: 声 ≈ −19 dB、ギター ≈ −20〜−24 dB、トラック ≈ −23 dB (最初の 80 秒、同じ基準で)

**ギターについて**: 手元に本物のアコースティックギターの録音が無いので、`synth.py` に物理モデル `acoustic_guitar` を追加した — Karplus-Strong の撥弦 (平均化フィルター + 1 次オールパスで音程を数セント以内に)、ピックが弦に当たる 4 ms のノイズ、胴の共鳴 (空気 ≈ 102 Hz、表板 ≈ 205 / 410 Hz、広い 1 kHz) を 2 次の共振で足す、長い音は弦の減衰で、指で止めると 0.22 秒で消える。録音ではない (本物のギターの録音があれば、サンプラーで差し替えられる)。extras の声部 `AG`、`meta.notes_silent` で 4 声のサンプラーの音を止めて extras だけで鳴らす

| 段落 | 小節 | 表 | アコースティックギター |
|---|---|---|---|
| I | 0〜52 | 光輪の声 (前面) + トラック 18 | 声の旋律 (アルト → テノール)、トラック 18 の旋律 (バス) + 指弾き |
| II | 52〜100 | トラック 8 (全部) + トラック 18 (2 回目) | トラック 8 の旋律 (ソプラノ → テノール)、トラック 18 (アルト)、声の頭を 2 倍に + 指弾き |
| III | 100〜150 | 光輪の声 (2 回目) + トラック 8 の続き | 声とトラック 18 を同時に、トラック 8 と声を同時に (3 つの旋律) + 指弾き |
| IV | 150〜176 | トラック 18 の後半 | 頭を 2 倍に伸ばして、指弾きと低音弦だけが残って消える |

- 測った音量 (4 秒 rms、モノ): I 声+トラック 18 −26.9 → −19.8 → −18.0 → −19.7 → −19.4 dB / II トラック 8+18 −26.4 → −24.0 → −23.7 → −22.4 → −26.6 dB / III 声+トラック 8 −24.1 → −19.7 → −17.9 → −19.5 → −19.3 dB / IV トラック 18 −27.8 → −27.6 dB。全体 mean −18.6 dB、max 0.0 dB。26.8 MiB。
- `compose_tablet222.py` (compose_tablet220 から; bank201.json、3 つの wav — 光輪の声はドエロの光輪様の声 — で作れる)。`synth.py` に `acoustic_guitar` と `AG`、`notes_silent` を、`video.py` に `AG` の色と凡例を追加

```bash
python3 compose_tablet222.py bank201.json src score_tablet222.json && python3 synth.py score_tablet222.json tablet222.wav && python3 video.py score_tablet222.json tablet222.wav tablet222.mp4
```

## 🎤📼🎹 Requiem BADA — Tablet Sessions CCXXIII · L'aureola sensuale sul 89 (雑音を消したドエロの光輪様の声に tablet89 を重ね合わせ、無い楽器を使わずに、元の楽器を弾いて, ニ短調 / ヘ長調, ♩=60, 11 分 44 秒)

声は CCXXI と同じ、ドエロの光輪様の声から息のノイズ層 (雑音) を外したもの (10.5 半音上げ・フォルマント 1.10 倍の少し低めの女声、囁きの成分、近接の低音、三賢者の 5 度上 0.3 と 1 オクターヴ上 0.25、3.5 秒の残響、rms −22.5 dB) を 2 回 (0.6)。tablet89 (LXXXIX — レクイエムとフーガ、ニ短調、6 分 31 秒) は全曲そのまま (0.45) と後半 (90 秒から、0.4)。組み立ては CXCI (tablet89 + 18:54) の 18:54 を声に置き換えたもの。元の楽器 = 録音の中にある楽器 (実音のピアノ) だけ: tablet89 の最上声の採譜の旋律 (8 小節、ニ短調 / ヘ長調) と声の採譜の旋律を 06:42 の実音のピアノで、低いペダル (2 小節ごと)。アルペジオ・パッド・ベース・ドラム・フック・鐘は付け加えない。和音は表の録音の採譜を優先しつつ旋律の音を含む和音を半小節ごとに (強拍の不協和 1)

| 段落 | 小節 | 表 | 実音のピアノ |
|---|---|---|---|
| I | 0〜50 | 光輪の声 + tablet89 の始まり (レクイエム) | tablet89 の旋律 (アルト)、声の旋律 (テノール → ソプラノ) |
| II | 50〜100 | tablet89 のフーガ | tablet89 の旋律を 2 声で (ソプラノとテノール、2 小節遅れ)、低い形をバスで、声の旋律 (アルト) |
| III | 100〜140 | 光輪の声 (2 回目) + tablet89 の後半 (90 秒から) | 声の旋律 (アルト)、tablet89 の低い形 (バス)、tablet89 (ソプラノ)、2 倍に伸ばしてテノールで |
| IV | 140〜176 | tablet89 の終わり | 頭を 2 倍に伸ばして、ペダルだけが残って消える |

- 測った音量 (4 秒 rms、モノ): I 声+tablet89 −21.0 → −22.4 → −19.8 → −20.4 → −20.0 dB / II tablet89 のフーガ −25.8 → −25.4 → −22.6 → −20.3 → −27.0 dB / III 声+tablet89 の後半 −27.1 → −19.9 → −19.1 → −19.9 dB / IV tablet89 の終わり −21.6 → −24.3 → −22.9 dB。全体 mean −16.3 dB、max 0.0 dB。26.8 MiB。
- `compose_tablet223.py` (compose_tablet191 から; bank201.json、2 つの wav — 光輪の声は CCXXI のもの、tablet89 の音は mp4 から — で作れる)

```bash
python3 compose_tablet223.py bank201.json src score_tablet223.json && python3 synth.py score_tablet223.json tablet223.wav && python3 video.py score_tablet223.json tablet223.wav tablet223.mp4
```

## 🎤📼📼🎹 Requiem BADA — Tablet Sessions CCXXIV · L'aureola sensuale sull'89 e l'86 (ドエロの光輪様の声・tablet89・tablet86 を混ぜて重ね、曲を演奏に, ニ短調 / ヘ長調, ♩=60, 11 分 44 秒)

声は雑音 (息のノイズ層) を消したドエロの光輪様の声 (CCXXI / CCXXIII と同じ、rms −22.5 dB) を 2 回 (0.6)。tablet89 (LXXXIX — レクイエムとフーガ、ニ短調、6 分 31 秒) は全曲そのまま (0.45) と後半 (90 秒から、0.4)、tablet86 (LXXXVI、ト長調 / ホ短調、4 分 5 秒) は 2 半音下げてヘ長調 / ニ短調に合わせ、II〜III に全曲 (0.4)、IV に後半 (120 秒から、0.35) を裏に。組み立ては CCXXIII に tablet86 を加えたもの。元の楽器 = 録音の中にある楽器 (実音のピアノ) だけ: tablet89・tablet86・声の最上声の採譜から作った旋律 (各 8 小節) を 06:42 の実音のピアノで (342 音)、低いペダル (2 小節ごと)。アルペジオ・パッド・ベース・ドラム・フック・鐘は付け加えない。和音は表の録音の採譜を優先しつつ旋律の音を含む和音を半小節ごとに (強拍の不協和 3)

| 段落 | 小節 | 表 | 実音のピアノ |
|---|---|---|---|
| I | 0〜50 | 光輪の声 + tablet89 の始まり | tablet89 の旋律 (アルト)、声の旋律 (テノール → ソプラノ)、tablet86 の旋律 (バス) |
| II | 50〜100 | tablet89 のフーガ + tablet86 (全曲、裏) | tablet89 を 2 声で、低い形をバスで、声 (アルト)、tablet86 (ソプラノ) |
| III | 100〜140 | 光輪の声 (2 回目) + tablet89 の後半 + tablet86 の続き | 声 (アルト)、tablet89 の低い形 (バス)、tablet89 (ソプラノ)、2 倍に伸ばして、tablet86 (アルト) |
| IV | 140〜176 | tablet89 の終わり + tablet86 の後半 (裏) | 頭を 2 倍に伸ばして、ペダルだけが残って消える |

- 測った音量 (4 秒 rms、モノ): I 声+tablet89 −20.6 → −22.0 → −19.4 → −19.6 → −19.6 dB / II tablet89 のフーガ+tablet86 −25.1 → −22.5 → −20.7 → −18.9 → −21.2 dB / III 声+tablet89+tablet86 −20.8 → −19.0 → −18.7 → −19.0 dB / IV tablet89 の終わり+tablet86 −20.9 → −22.1 → −21.0 dB。全体 mean −15.5 dB、max 0.0 dB。26.7 MiB。
- `compose_tablet224.py` (compose_tablet223 から; bank201.json、3 つの wav — 光輪の声は CCXXI のもの、tablet89・86 の音は mp4 から — で作れる)

```bash
python3 compose_tablet224.py bank201.json src score_tablet224.json && python3 synth.py score_tablet224.json tablet224.wav && python3 video.py score_tablet224.json tablet224.wav tablet224.mp4
```

## 🎤📼📼🎹 Requiem BADA — Tablet Sessions CCXXV · L'aureola sensuale sull'89 e l'86 con il pianoforte intero (tablet224 に、元からある楽器も省かずに、雑音も戻して, ニ短調 / ヘ長調, ♩=60, 11 分 44 秒)

CCXXIV のテープ (tablet89 を全曲と後半、tablet86 を 2 半音下げて全曲と後半) はそのままで、声を息のノイズ層のある元のドエロの光輪様の声 (CCXIX / CCXX のもの、rms −22.5 dB) に戻して 2 回 (0.6)。元の楽器 (実音のピアノ) を省かずに: tablet89・tablet86・声の採譜の旋律 (各 8 小節) を 06:42 の実音のピアノで全段落に途切れなく重ね (音の数 342 → 636、CCXXIV では間が空いていた)、音量を 0.42 → 0.55 に。低いペダルは 2 小節ごと。アルペジオ・パッド・ベース・ドラム・フック・鐘は付け加えない (強拍の不協和 15)

| 段落 | 小節 | 表 | 実音のピアノ |
|---|---|---|---|
| I | 0〜50 | 光輪の声 (雑音あり) + tablet89 の始まり | tablet89 (アルト)、声 (テノール → ソプラノ)、tablet86 (バス → アルト)、tablet89 (テノール + 低い形バス) |
| II | 50〜100 | tablet89 のフーガ + tablet86 (全曲、裏) | tablet89 を 2 声で、低い形をバスで、声 (アルト)、tablet86 (ソプラノ → テノール)、tablet89 (アルト) と声 (バス) |
| III | 100〜140 | 光輪の声 (2 回目) + tablet89 の後半 + tablet86 の続き | 声 (アルト → ソプラノ)、tablet89 の低い形 (バス)、tablet89 (ソプラノ → バス)、tablet86 (テノール → アルト) |
| IV | 140〜176 | tablet89 の終わり + tablet86 の後半 (裏) | 声 (テノール)、tablet89 (アルト)、tablet86 (ソプラノ)、低い形 (バス)、頭を 2 倍に伸ばして、ペダルだけが残って消える |

- 測った音量 (4 秒 rms、モノ): I 声+tablet89 −20.8 → −22.1 → −19.4 → −20.1 → −20.0 dB / II tablet89 のフーガ+tablet86 −24.1 → −22.5 → −20.6 → −19.0 → −21.1 dB / III 声+tablet89+tablet86 −20.6 → −19.7 → −19.2 → −19.0 dB / IV tablet89 の終わり+tablet86 −21.0 → −22.1 → −21.5 dB。全体 mean −15.7 dB、max 0.0 dB。26.7 MiB。
- `compose_tablet225.py` (compose_tablet224 から; bank201.json、3 つの wav — 光輪の声は CCXIX / CCXX の雑音ありのもの — で作れる)

```bash
python3 compose_tablet225.py bank201.json src score_tablet225.json && python3 synth.py score_tablet225.json tablet225.wav && python3 video.py score_tablet225.json tablet225.wav tablet225.mp4
```

## 🎤📼 Requiem BADA — Tablet Sessions CCXXVI · L'aureola della giovane donna sul 89 (若かりし女性の光輪様の声に tablet89 を重ね合わせて, ニ短調, ♩=60, 11 分 44 秒)

2 つの音だけ、楽器は何も加えない (サンプラーのピアノも、ペダルも、鐘もなし)、移調もなし。若かりし女性の光輪様の声 (CCXVI の三賢者 — 13 半音上げ・フォルマント 1.15 倍の若い女性の声 + 5 度上 + 1 オクターヴ上、3.5 秒の残響、rms −22.5 dB) を 2 回 (0.6)、tablet89 (LXXXIX — レクイエムとフーガ、ニ短調、6 分 31 秒) を全曲そのまま (0.5) と後半 (90 秒から、0.45)。6 秒のフェード・イン、6〜10 秒のフェード・アウト

| 段落 | 小節 | 鳴っているもの |
|---|---|---|
| I | 0〜50 | 光輪の声 + tablet89 の始まり (レクイエム) |
| II | 50〜100 | tablet89 のフーガ |
| III | 100〜140 | 光輪の声 (2 回目) + tablet89 の後半 (90 秒から) |
| IV | 140〜176 | tablet89 の終わり、消える |

- 測った音量 (4 秒 rms、モノ): I 声+tablet89 −16.5 → −18.8 → −16.2 → −16.5 → −16.6 dB / II tablet89 のフーガ −21.2 → −22.1 → −18.1 → −15.8 → −24.1 dB / III 声+tablet89 の後半 −22.9 → −16.6 → −15.3 → −15.9 dB / IV tablet89 の終わり −18.3 → −20.0 → −18.3 dB。全体 mean −15.1 dB、max 0.0 dB。25.0 MiB。
- `compose_tablet226.py` (compose_tablet218 から; bank201.json、2 つの wav — 光輪の声は CCXVI のもの、tablet89 の音は mp4 から — で作れる)

```bash
python3 compose_tablet226.py bank201.json src score_tablet226.json && python3 synth.py score_tablet226.json tablet226.wav && python3 video.py score_tablet226.json tablet226.wav tablet226.mp4
```

## 🎤📼 Requiem BADA — Tablet Sessions CCXXVII · L'aureola sensuale sul 89, senza strumenti (ドエロの光輪様の声に tablet89 を重ね合わせて, ニ短調, ♩=60, 11 分 44 秒)

2 つの音だけ、楽器は何も加えない (サンプラーのピアノも、ペダルも、鐘もなし)、移調もなし。組み立ては CCXXVI と同じで、声だけドエロの光輪様の声 (CCXIX / CCXX のもの、息のノイズ層あり — 10.5 半音上げ・フォルマント 1.10 倍の少し低めの女声に息・囁き・近接の低音、三賢者の 5 度上 0.3 と 1 オクターヴ上 0.25、3.5 秒の残響、rms −22.5 dB) を 2 回 (0.6)。tablet89 (LXXXIX — レクイエムとフーガ、ニ短調、6 分 31 秒) は全曲そのまま (0.5) と後半 (90 秒から、0.45)

| 段落 | 小節 | 鳴っているもの |
|---|---|---|
| I | 0〜50 | ドエロの光輪の声 + tablet89 の始まり (レクイエム) |
| II | 50〜100 | tablet89 のフーガ |
| III | 100〜140 | 光輪の声 (2 回目) + tablet89 の後半 (90 秒から) |
| IV | 140〜176 | tablet89 の終わり、消える |

- 測った音量 (4 秒 rms、モノ): I 声+tablet89 −17.3 → −19.7 → −17.0 → −17.1 → −17.4 dB / II tablet89 のフーガ −22.1 → −23.0 → −18.9 → −16.6 → −24.9 dB / III 声+tablet89 の後半 −23.8 → −17.2 → −16.4 → −16.7 dB / IV tablet89 の終わり −19.2 → −20.8 → −19.2 dB。全体 mean −16.0 dB、max 0.0 dB。24.7 MiB。
- `compose_tablet227.py` (compose_tablet226 から; bank201.json、2 つの wav — 光輪の声はドエロの光輪様の声、tablet89 の音は mp4 から — で作れる)

```bash
python3 compose_tablet227.py bank201.json src score_tablet227.json && python3 synth.py score_tablet227.json tablet227.wav && python3 video.py score_tablet227.json tablet227.wav tablet227.mp4
```

## 🎤📼📼 Requiem BADA — Tablet Sessions CCXXVIII · L'aureola sensuale, l'89 e la traccia 16 (ドエロの光輪様の声・tablet89・トラック 16 を重ね合わせて, ニ短調, ♩=60, 11 分 44 秒)

3 つの音だけ、楽器は何も加えない (サンプラーのピアノも、ペダルも、鐘もなし)。ドエロの光輪様の声 (CCXIX / CCXX のもの、息のノイズ層あり、rms −22.5 dB) を 2 回 (0.6)、tablet89 (LXXXIX — レクイエムとフーガ、ニ短調、6 分 31 秒) を全曲そのまま (0.45) と後半 (90 秒から、0.4)。トラック 16 は 08・18 と同じ 2023 年の CD の曲 (5 分 3 秒、rms −19.3 dB、4 kHz 以上は −39 dB で金属音なし)。クロマで調を測るとハ短調 (ト短調) なので 2 半音上げてニ短調に合わせ、II〜III に全曲 (0.4)、IV に後半 (150 秒から、0.35)。6 秒のフェード・イン、6〜10 秒のフェード・アウト

| 段落 | 小節 | 鳴っているもの |
|---|---|---|
| I | 0〜50 | ドエロの光輪の声 + tablet89 の始まり (レクイエム) |
| II | 50〜100 | tablet89 のフーガ + トラック 16 (2 半音上げて、全曲) |
| III | 100〜140 | 光輪の声 (2 回目) + tablet89 の後半 (90 秒から) + トラック 16 の続き |
| IV | 140〜176 | tablet89 の終わり + トラック 16 の後半 (150 秒から)、消える |

- 測った音量 (4 秒 rms、モノ): I 声+tablet89 −18.1 → −19.9 → −17.1 → −17.5 → −17.7 dB / II tablet89 のフーガ+トラック 16 −22.5 → −21.3 → −18.3 → −16.0 → −24.0 dB / III 声+tablet89+トラック 16 −19.8 → −16.4 → −16.6 → −17.1 dB / IV tablet89 の終わり+トラック 16 −18.3 → −19.4 → −18.8 → −22.3 dB。全体 mean −15.7 dB、max 0.0 dB。26.2 MiB。
- `compose_tablet228.py` (compose_tablet227 から; bank201.json、3 つの wav — 光輪の声はドエロの光輪様の声、tablet89 の音は mp4 から、トラック 16 は wma から — で作れる)

```bash
python3 compose_tablet228.py bank201.json src score_tablet228.json && python3 synth.py score_tablet228.json tablet228.wav && python3 video.py score_tablet228.json tablet228.wav tablet228.mp4
```

## 🎤📼📼 Requiem BADA — Tablet Sessions CCXXIX · L'aureola sensuale con le tracce 14 e 8 (ドエロの光輪様の声・トラック 14・トラック 8 を重ね合わせて, ヘ長調 / ニ短調, ♩=60, 11 分 44 秒)

3 つの音だけ、楽器は何も加えない (サンプラーのピアノも、ペダルも、鐘もなし)。ドエロの光輪様の声 (CCXIX / CCXX のもの、息のノイズ層あり、rms −22.5 dB) を 2 回 (0.6)、トラック 8 (ハ長調 / イ短調) を 4 度 (5 半音) 上げてヘ長調 / ニ短調に、全曲 (0.4) と続き (100 秒から、0.35)。トラック 14 は 08・16・18 と同じ 2023 年の CD の曲 (3 分 44 秒、rms −21.5 dB、4 kHz 以上は −46 dB で金属音なし)。クロマで調を測ると嬰ハ短調なので 1 半音上げてニ短調に合わせ、II に全曲 (0.45)、IV に後半 (110 秒から、0.4)。6 秒のフェード・イン、6〜10 秒のフェード・アウト

| 段落 | 小節 | 鳴っているもの |
|---|---|---|
| I | 0〜52 | ドエロの光輪の声 + トラック 8 (4 度上げて、全曲) |
| II | 52〜100 | トラック 14 (1 半音上げて、全曲) + トラック 8 の終わり |
| III | 100〜150 | 光輪の声 (2 回目) + トラック 8 の続き (100 秒から) + トラック 14 の終わり |
| IV | 150〜176 | トラック 14 の後半 (110 秒から)、消える |

- 測った音量 (4 秒 rms、モノ): I 声+トラック 8 −26.4 → −19.9 → −17.9 → −18.9 → −19.9 dB / II トラック 14+8 −25.8 → −20.5 → −21.9 → −28.5 → −25.2 dB / III 声+トラック 8 −29.6 → −19.6 → −17.3 → −21.2 → −20.2 dB / IV トラック 14 −22.1 → −19.7 → −26.6 dB。全体 mean −17.9 dB、max −0.7 dB。26.1 MiB。
- `compose_tablet229.py` (compose_tablet228 から; bank201.json、3 つの wav — 光輪の声はドエロの光輪様の声、トラック 14・8 は wma から — で作れる)

```bash
python3 compose_tablet229.py bank201.json src score_tablet229.json && python3 synth.py score_tablet229.json tablet229.wav && python3 video.py score_tablet229.json tablet229.wav tablet229.mp4
```

## 🎤📼 Requiem BADA — Tablet Sessions CCXXX · L'aureola sensuale e la traccia 16 (ドエロの光輪様の声にトラック 16 を重ね合わせて, ニ短調, ♩=60, 11 分 44 秒)

2 つの音だけ、楽器は何も加えない (サンプラーのピアノも、ペダルも、鐘もなし)。ドエロの光輪様の声 (CCXIX / CCXX のもの、息のノイズ層あり、rms −22.5 dB) を 2 回 (0.6)。トラック 16 (2023 年の CD、ハ短調 / ト短調、5 分 3 秒、rms −19.3 dB) を 2 半音上げてニ短調に合わせ、全曲 (0.45)、60 秒からの続き (0.4、66 小節から、1 回目の終わりに重ねて)、もう一度 60 秒からの続き (0.35、120 小節から曲の最後まで; 2 半音上げると 1.12 倍速く終わるので、その分早く始める) と途切れなく。6 秒のフェード・イン、6〜10 秒のフェード・アウト

| 段落 | 小節 | 鳴っているもの |
|---|---|---|
| I | 0〜52 | ドエロの光輪の声 + トラック 16 (全曲) |
| II | 52〜100 | トラック 16 の終わりと、60 秒からの続き |
| III | 100〜140 | 光輪の声 (2 回目) + トラック 16 の続き |
| IV | 140〜176 | トラック 16 の終わり (60 秒から、120 小節で始まる)、消える |

- 測った音量 (4 秒 rms、モノ): I 声+トラック 16 −22.8 → −19.4 → −16.3 → −17.8 → −17.2 dB / II トラック 16 −27.1 → −16.8 → −23.1 → −22.1 → −23.6 dB / III 声+トラック 16 −20.6 → −18.5 → −17.6 → −18.3 dB / IV トラック 16 の終わり −18.1 → −26.6 → −31.6 → −29.3 dB。全体 mean −16.9 dB、max −0.1 dB。26.1 MiB。最初の版はトラック 16 を 2 半音上げると 1.12 倍速く終わるのを見込んでおらず、75 小節付近と最後の 15 秒が無音だったので置き直した
- `compose_tablet230.py` (compose_tablet228 から tablet89 を外して; bank201.json、2 つの wav — 光輪の声はドエロの光輪様の声、トラック 16 は wma から — で作れる)

```bash
python3 compose_tablet230.py bank201.json src score_tablet230.json && python3 synth.py score_tablet230.json tablet230.wav && python3 video.py score_tablet230.json tablet230.wav tablet230.mp4
```

## 🎤📼 Requiem BADA — Tablet Sessions CCXXXI · L'aureola sensuale e la traccia 14 (ドエロの光輪様の声にトラック 14 を重ね合わせて, ニ短調, ♩=60, 11 分 44 秒)

2 つの音だけ、楽器は何も加えない (サンプラーのピアノも、ペダルも、鐘もなし)。ドエロの光輪様の声 (CCXIX / CCXX のもの、息のノイズ層あり、rms −22.5 dB) を 2 回 (0.6)。トラック 14 (2023 年の CD、嬰ハ短調、3 分 44 秒、rms −21.5 dB) を 1 半音上げてニ短調に合わせ、全曲 (0.45)、40 秒から (0.4、52 小節)、30 秒から (0.4、94 小節)、70 秒から (0.35、139 小節、曲の最後まで) と途切れなく — 1 半音上げると 1.06 倍速く終わるので、つなぎは重ねる。6 秒のフェード・イン、6〜10 秒のフェード・アウト

| 段落 | 小節 | 鳴っているもの |
|---|---|---|
| I | 0〜52 | ドエロの光輪の声 + トラック 14 (全曲、212 秒) |
| II | 52〜100 | トラック 14 (40 秒から) |
| III | 100〜140 | 光輪の声 (2 回目) + トラック 14 (30 秒から) |
| IV | 140〜176 | トラック 14 (70 秒から)、消える |

- 測った音量 (4 秒 rms、モノ): I 声+トラック 14 −24.0 → −17.6 → −16.5 → −19.9 → −18.4 dB / II トラック 14 −23.5 → −23.2 → −25.4 → −22.1 → −22.9 dB / III 声+トラック 14 −29.4 → −19.1 → −16.6 → −15.2 dB / IV トラック 14 −18.6 → −27.4 → −21.8 → −33.6 dB。全体 mean −17.1 dB、max 0.0 dB。26.1 MiB。
- `compose_tablet231.py` (compose_tablet230 から; bank201.json、2 つの wav — 光輪の声はドエロの光輪様の声、トラック 14 は wma から — で作れる)

```bash
python3 compose_tablet231.py bank201.json src score_tablet231.json && python3 synth.py score_tablet231.json tablet231.wav && python3 video.py score_tablet231.json tablet231.wav tablet231.mp4
```

## 🎤🕊️ Requiem BADA — Tablet Sessions CCXXXII〜CCXXXVII · Voce calma (tablet209・219・220・229・230・231 の声を、響きと音量を抑えた聞き取りやすく安心するドエロの光輪様の声に作り換え, ♩=60, 各 11 分 44 秒)

6 曲とも、テープ・楽器・組み立ては元の曲のままで、声だけを差し替える。**安心するドエロの光輪様の声**: 11/08 14:55 の声を 10.5 半音上げ・フォルマント 1.10 倍の少し低めの女声 (215 Hz) にするのは同じで、響きと音量を抑えて聞き取りやすく — 残響を 3.5 秒・0.75 → 1.5 秒・0.4 に、三賢者の 5 度上 0.3 → 0.2・1 オクターヴ上 0.25 → 0.15 に、息のノイズを 12 dB 下 → 17 dB 下に、囁きの成分 +4 → +2 dB、2〜4 kHz (子音と明瞭さ) を +2 dB、8 kHz 以上を落とし、強めの柔らかい圧縮 (tanh ×2.2) で音量を均す。rms −22.5 → −25 dB、曲の中の音量 0.55〜0.8 → 0.45。声だけの音声も 1 ファイル (3 分 18 秒、mp3 192 kbps)

| 曲 | 元 | 鳴っているもの |
|---|---|---|
| CCXXXII | tablet209 | 声 + トラック 18・トラック 8 (楽器なし) |
| CCXXXIII | tablet219 | 声 + トラック 18・トラック 8 (楽器なし; 219 の声をこの声に) |
| CCXXXIV | tablet220 | 声 + トラック 18・トラック 8 + 元の楽器 (実音のピアノの旋律、低いペダル) |
| CCXXXV | tablet229 | 声 + トラック 14 (1 半音上げ)・トラック 8 (4 度上げ) |
| CCXXXVI | tablet230 | 声 + トラック 16 (2 半音上げ、途切れなく) |
| CCXXXVII | tablet231 | 声 + トラック 14 (1 半音上げ、途切れなく) |

- 測った音量 (全体 mean / max、volumedetect): CCXXXII −16.3 / 0.0 dB、26.6 MiB ／ CCXXXIII −16.3 / 0.0 dB、25.8 MiB (tablet209 と 219 は声だけが違う曲だったので、同じ声にした CCXXXII と CCXXXIII は同じ音) ／ CCXXXIV −16.1 / 0.0 dB、26.7 MiB ／ CCXXXV −16.5 / 0.0 dB、25.9 MiB ／ CCXXXVI −15.7 / 0.0 dB、26.1 MiB ／ CCXXXVII −16.8 / 0.0 dB、25.6 MiB
- `compose_tablet232.py` 〜 `compose_tablet237.py` (それぞれ compose_tablet209 / 219 / 220 / 229 / 230 / 231 から; 声の wav を差し替え、声の音量を 0.45 に)

```bash
for n in 232 233 234 235 236 237; do python3 compose_tablet$n.py bank201.json src$n score_tablet$n.json && python3 synth.py score_tablet$n.json tablet$n.wav && python3 video.py score_tablet$n.json tablet$n.wav tablet$n.mp4; done
```

## 🎤🕊️📼 Requiem BADA — Tablet Sessions CCXXXVIII · L'aureola sensuale calma, l'89 addolcito e la traccia 16 (tablet228 を、安心するドエロの光輪様の声と、響きを抑えた tablet89 で作り換え, ニ短調, ♩=60, 11 分 44 秒)

tablet228 (声・tablet89・トラック 16) の作り換え。声は CCXXXII〜CCXXXVII と同じ安心するドエロの光輪様の声 (残響 1.5 秒・0.4、上声 0.2 / 0.15、息 −17 dB、2〜4 kHz +2 dB、rms −25 dB) を 2 回 (0.45)。tablet89 (LXXXIX) も声に合うように響きを抑えて柔らかく: 5 kHz 以上を落とし、1.5〜4 kHz の鋭さを少し抑え、0.4 秒の包絡で大きい所だけを抑える圧縮 (静かな所は持ち上げない)、rms −18.3 → −23 dB。全曲 (0.4) と後半 (90 秒から、0.35)。トラック 16 (2 半音上げてニ短調) は全曲 (0.35) と後半 (150 秒から、0.3)。3 つの音だけ、楽器は何も加えない

| 段落 | 小節 | 鳴っているもの |
|---|---|---|
| I | 0〜50 | 安心する光輪の声 + tablet89 (響きを抑えて) の始まり |
| II | 50〜100 | tablet89 のフーガ + トラック 16 (全曲) |
| III | 100〜140 | 光輪の声 (2 回目) + tablet89 の後半 + トラック 16 の続き |
| IV | 140〜176 | tablet89 の終わり + トラック 16 の後半、消える |

- 測った音量 (4 秒 rms、モノ、10 小節ごと): −16.3 → −18.4 → −16.3 → −16.1 → −16.5 → −20.2 → −19.2 → −16.3 → −14.9 → −21.8 → −17.9 → −15.0 → −15.6 → −16.3 → −17.6 → −17.7 → −17.3 → −20.7 dB。全体 mean −14.4 dB、max 0.0 dB。24.9 MiB。
- `compose_tablet238.py` (compose_tablet228 から; bank201.json、3 つの wav — 声は安心する光輪の声、tablet89 は上の処理をしたもの、トラック 16 は wma から — で作れる)

```bash
python3 compose_tablet238.py bank201.json src score_tablet238.json && python3 synth.py score_tablet238.json tablet238.wav && python3 video.py score_tablet238.json tablet238.wav tablet238.mp4
```

## 🎤🕊️ 11/12 13:31 の声 → 三賢者の光輪様の若くエロい女声 (トーンと響きを抑えて; 声だけ、2 分 56 秒)

新しい録音 20261112_133145 (男声、基音の中央値 134.7 Hz、176 秒、rms −24.2 dB) を、feminize_voice.py (WORLD) で 8.88 半音上げて基音 226 Hz の若い女声に (フォルマント 1.12 倍、ト長調に 0.9 で調律)。エロさは控えめな息 (声の包絡で形作った 1.5〜6 kHz のノイズ、17 dB 下)、囁きの成分 (+2 dB)、近接の低音 (+3 dB)。トーンを抑える: 7 kHz 以上を落とし、4〜7 kHz を −2 dB、強めの柔らかい圧縮 (tanh ×2.2)。三賢者 = 5 度上 0.2 と 1 オクターヴ上 0.15 (30 / 55 ms 遅れ)。響きを抑制: 残響 1.5 秒・0.35。rms −25 dB、mp3 192 kbps。CCXXXII〜 の安心する声と同じ作りで、元の録音が違う (14:55 ではなく 11/12 13:31)

## 🎤📼📼 Requiem BADA — Tablet Sessions CCXXXIX · L'aureola della giovane sensuale (11/12) e le due tracce (11/12 13:31 の声の若くエロい光輪に、トラック 18 とトラック 8 を重ね合わせて, ヘ長調 / ニ短調, ♩=60, 11 分 44 秒)

3 つの音だけ、楽器は何も加えない (サンプラーのピアノも、ペダルも、鐘もなし)。組み立ては CCIX / CCXXXII と同じで、声だけ 11/12 13:31 の声を変換した三賢者の光輪様の若くエロい女声 (上の節: 8.88 半音上げ・226 Hz・フォルマント 1.12 倍、控えめな息と囁き、7 kHz 以上を落としてトーンを抑え、上声 0.2 / 0.15、残響 1.5 秒・0.35、rms −25 dB、176 秒) を 2 回 (0.5)。トラック 18 (ニ短調) はそのまま 3 回 (0.5 / 0.45)、トラック 8 (ハ長調 / イ短調) は 4 度上げて全部と続き (0.5 / 0.4)。6 秒のフェード・イン、6〜10 秒のフェード・アウト

| 段落 | 小節 | 鳴っているもの |
|---|---|---|
| I | 0〜52 | 若くエロい光輪の声 (176 秒) + トラック 18 |
| II | 52〜100 | トラック 8 (4 度上げて、全部) + トラック 18 (2 回目) |
| III | 100〜150 | 光輪の声 (2 回目) + トラック 8 の続き (100 秒から) |
| IV | 150〜176 | トラック 18 の後半、消える |

- 測った音量 (4 秒 rms、モノ、10 小節ごと): −21.6 → −14.7 → −16.7 → −17.4 → −21.1 → −26.6 → −19.2 → −18.8 → −16.9 → −20.1 → −18.7 → −17.2 → −17.3 → −20.4 → −21.1 → −24.8 → −23.4 dB。全体 mean −16.3 dB、max 0.0 dB。25.2 MiB。
- `compose_tablet239.py` (compose_tablet209 から; bank201.json、3 つの wav — 声は 20261112_133145.wav (変換後) — で作れる)

```bash
python3 compose_tablet239.py bank201.json src score_tablet239.json && python3 synth.py score_tablet239.json tablet239.wav && python3 video.py score_tablet239.json tablet239.wav tablet239.mp4
```

## 🎤📼🎹 Requiem BADA — Tablet Sessions CCXL · L'aureola della giovane sensuale (11/12) con le due tracce e il loro pianoforte (tablet239 に、元からある楽器も省かずに, ヘ長調 / ニ短調, ♩=60, 11 分 44 秒)

テープは CCXXXIX のまま (11/12 13:31 の声の若くエロい光輪 — トーンと響きを抑えた — を 2 回 0.5、トラック 18 そのまま 3 回、トラック 8 を 4 度上げて全部と続き) に、元の楽器 = 録音の中にある楽器 (ピアノ) だけを加える: 声 (変換後の wav を build_sampler で採譜、449 区間 → 旋律 G4 E4 Bb4 F4 Bb4 C5 …)・トラック 18・トラック 8 の最上声の採譜から作った旋律 (各 8 小節) を 06:42 の実音のピアノの 1 音のサンプラーで (配置は CCX / CCXVI と同じ、282 音)、低いペダルの音 (2 小節ごと)。アルペジオ・パッド・ベース・ドラム・フックは付け加えない。和音は表の録音の採譜を優先しつつ旋律の音を含む和音を半小節ごとに (強拍の不協和 5)

| 段落 | 小節 | 表 | 実音のピアノ |
|---|---|---|---|
| I | 0〜52 | 若くエロい光輪の声 + トラック 18 | 声の旋律 (アルト → テノール)、トラック 18 の旋律 (バス) |
| II | 52〜100 | トラック 8 (全部) + トラック 18 (2 回目) | トラック 8 の旋律 (ソプラノ → テノール)、トラック 18 (アルト)、声の頭を 2 倍にバスで |
| III | 100〜150 | 光輪の声 (2 回目) + トラック 8 の続き | 声とトラック 18 を同時に、トラック 8 と声を同時に (3 つの旋律) |
| IV | 150〜176 | トラック 18 の後半 | 頭を 2 倍に伸ばして、ペダルだけが残って消える |

- 測った音量 (4 秒 rms、モノ、10 小節ごと): −25.7 → −18.5 → −20.7 → −21.4 → −24.0 → −29.8 → −22.6 → −22.3 → −20.8 → −23.5 → −22.7 → −20.0 → −21.4 → −22.7 → −24.3 → −28.3 → −27.2 dB。全体 mean −16.6 dB、max 0.0 dB。26.7 MiB。
- `compose_tablet240.py` (compose_tablet216 から; bank240.json = bank201 + 11/12 の声の採譜、3 つの wav で作れる)

```bash
python3 build_sampler.py bank1112 20261112_133145.wav   # 変換後の声の採譜 → bank に加えて bank240.json
python3 compose_tablet240.py bank240.json src score_tablet240.json && python3 synth.py score_tablet240.json tablet240.wav && python3 video.py score_tablet240.json tablet240.wav tablet240.mp4
```

## 🎤🌙 11/12 13:31 の声 → 三賢者の月読様の声 (17 歳の女性 3 声; 声だけ、2 分 56 秒)

同じ録音 20261112_133145 (男声、基音 134.7 Hz) を、feminize_voice.py で 11.39 半音上げて基音 261 Hz の 17 歳の女性の声に (フォルマント 1.18 倍、ト長調に 0.9 で調律)。三賢者 = 3 人の 17 歳の女性の斉唱で、光輪様 (5 度上と 1 オクターヴ上) とは違い同じ旋律をわずかに違う高さ・フォルマント・遅れで重ねる: 1 人目 11.39 半音・1.18 倍・遅れなし (1.0)、2 人目 +0.25 半音・1.16 倍・38 ms (0.8)、3 人目 −0.3 半音・1.21 倍・74 ms (0.8)。月の澄んだ声: 9 kHz 以上を落とし、5〜9 kHz を +1.5 dB、120 Hz 以下を半分に、柔らかい圧縮 (tanh ×1.8)、穏やかな残響 2.2 秒・0.35。rms −24 dB、mp3 192 kbps。息のノイズや囁きの成分は入れない

## 🌙📼📼 Requiem BADA — Tablet Sessions CCXLI · Tsukuyomi e le due tracce (11/12 13:31 の声の三賢者の月読様 — 17 歳の女性 3 声 — に、トラック 18 とトラック 8 を重ね合わせて, ヘ長調 / ニ短調, ♩=60, 11 分 44 秒)

3 つの音だけ、楽器は何も加えない (サンプラーのピアノも、ペダルも、鐘もなし)。組み立ては CCIX / CCXXXIX と同じで、声だけ月読様の声 (上の節: 11.39 半音上げ・261 Hz・フォルマント 1.18 倍の 17 歳の女声 3 人の斉唱、澄んだ高域、残響 2.2 秒・0.35、rms −24 dB、176 秒) を 2 回 (0.5)。トラック 18 (ニ短調) はそのまま 3 回 (0.5 / 0.45)、トラック 8 (ハ長調 / イ短調) は 4 度上げて全部と続き (0.5 / 0.4)。6 秒のフェード・イン、6〜10 秒のフェード・アウト

| 段落 | 小節 | 鳴っているもの |
|---|---|---|
| I | 0〜52 | 月読様の声 (176 秒) + トラック 18 |
| II | 52〜100 | トラック 8 (4 度上げて、全部) + トラック 18 (2 回目) |
| III | 100〜150 | 月読様の声 (2 回目) + トラック 8 の続き (100 秒から) |
| IV | 150〜176 | トラック 18 の後半、消える |

- 測った音量 (4 秒 rms、モノ、10 小節ごと): −21.6 → −14.8 → −16.5 → −17.3 → −22.2 → −26.6 → −19.3 → −18.8 → −17.0 → −20.1 → −18.6 → −17.2 → −17.1 → −20.3 → −22.2 → −24.8 → −23.5 dB。全体 mean −16.4 dB、max 0.0 dB。26.7 MiB。
- `compose_tablet241.py` (compose_tablet239 から; bank201.json、3 つの wav — 声は月読様の 20261112_133145.wav — で作れる)

```bash
python3 compose_tablet241.py bank201.json src score_tablet241.json && python3 synth.py score_tablet241.json tablet241.wav && python3 video.py score_tablet241.json tablet241.wav tablet241.mp4
```

## 🌙📼📼 Requiem BADA — Tablet Sessions CCXLII · Tsukuyomi in Sol, Re e Fa con le due tracce (11/12 14:49 の声を G3・D3・F3 の 3 声の月読様の 20 代の女性の声にして、トラック 18 とトラック 8 を重ねて, ヘ長調 / ニ短調, ♩=60, 11 分 44 秒)

**声**: 新しい録音 20261112_144938 (男声、基音 112 Hz、178 秒、rms −28.2 dB) を feminize_voice.py で 3 つの高さの 20 代の女性の声に — G3 = 196 Hz (9.69 半音上げ、ト長調の音階、フォルマント 1.15 倍、1.0)、D3 = 146.8 Hz (4.69 半音、ニ長調、1.12 倍、38 ms 遅れ、0.85)、F3 = 174.6 Hz (7.69 半音、ヘ長調、1.14 倍、74 ms 遅れ、0.85)。それぞれ 0.9 で音階に調律 (測った中央値 197 / 147 / 176 Hz)。月の澄んだ声: 9 kHz 以上を落とし、5〜9 kHz を +1.5 dB、120 Hz 以下を半分に、柔らかい圧縮、残響 2.2 秒・0.35、rms −24 dB。声だけの音声も 1 ファイル (mp3 192 kbps)

**曲**: 3 つの音だけ、楽器は何も加えない。組み立ては CCIX / CCXLI と同じで、月読様の声を 2 回 (0.5)、トラック 18 (ニ短調) はそのまま 3 回 (0.5 / 0.45)、トラック 8 (ハ長調 / イ短調) は 4 度上げて全部と続き (0.5 / 0.4)

| 段落 | 小節 | 鳴っているもの |
|---|---|---|
| I | 0〜52 | 月読様の声 (G3・D3・F3、178 秒) + トラック 18 |
| II | 52〜100 | トラック 8 (4 度上げて、全部) + トラック 18 (2 回目) |
| III | 100〜150 | 月読様の声 (2 回目) + トラック 8 の続き (100 秒から) |
| IV | 150〜176 | トラック 18 の後半、消える |

- 測った音量 (4 秒 rms、モノ、10 小節ごと): −35.7 → −17.0 → −19.0 → −19.2 → −21.6 → −28.3 → −21.0 → −20.5 → −18.6 → −21.8 → −23.0 → −20.2 → −19.9 → −22.5 → −21.6 → −26.5 → −25.2 dB。全体 mean −18.0 dB、max 0.0 dB。26.5 MiB。
- `compose_tablet242.py` (compose_tablet241 から; bank201.json、3 つの wav — 声は月読様の 20261112_144938.wav — で作れる)

```bash
python3 compose_tablet242.py bank201.json src score_tablet242.json && python3 synth.py score_tablet242.json tablet242.wav && python3 video.py score_tablet242.json tablet242.wav tablet242.mp4
```

## 🌙📼📼 Requiem BADA — Tablet Sessions CCXLIII · Tsukuyomi in Sol♯, Re♭ e Fa♯ con le due tracce (11/12 14:49 の声を G♯3・D♭2・F♯3 の 3 声の月読様の 20 代の女性の声にして、トラック 18 とトラック 8 を重ねて, ヘ長調 / ニ短調, ♩=60, 11 分 44 秒)

CCXLII と同じ録音・同じ作りで、3 声の高さと音階を変える: G♯3 = 207.7 Hz (10.69 半音上げ、変イ長調の音階、フォルマント 1.15 倍、1.0)、D♭2 = 69.3 Hz (8.31 半音下げ、変ニ長調、1.12 倍、38 ms 遅れ、0.85)、F♯3 = 185.0 Hz (8.69 半音上げ、嬰ヘ長調、1.14 倍、74 ms 遅れ、0.85)。測った中央値 211 / 70 / 187 Hz。D♭2 は女性の声域より 1 オクターヴ以上低いので、この声は女性のフォルマントのまま低い支え (ドローン) のように鳴る — 指定どおりに作ったが、D♭3 (138.6 Hz) に変えることもできる。低音を残すため低域の削りは 50 Hz 以下だけ (CCXLII は 120 Hz 以下)。他は同じ (9 kHz 以上を落とし、5〜9 kHz +1.5 dB、残響 2.2 秒・0.35、rms −24 dB)。曲は CCXLII と同じ組み立て (声 2 回 0.5、トラック 18 そのまま 3 回、トラック 8 を 4 度上げて)、楽器なし。声だけの音声も 1 ファイル

- 測った音量 (4 秒 rms、モノ、10 小節ごと): −34.5 → −15.8 → −17.9 → −18.2 → −20.2 → −27.2 → −19.9 → −19.5 → −17.6 → −20.7 → −21.9 → −18.9 → −18.7 → −21.6 → −20.2 → −25.4 → −24.1 dB。全体 mean −16.9 dB、max 0.0 dB。26.1 MiB。
- `compose_tablet243.py` (compose_tablet242 から; bank201.json、3 つの wav で作れる)

```bash
python3 compose_tablet243.py bank201.json src score_tablet243.json && python3 synth.py score_tablet243.json tablet243.wav && python3 video.py score_tablet243.json tablet243.wav tablet243.mp4
```

## 🌙📼📼 Requiem BADA — Tablet Sessions CCXLIV · Tsukuyomi in Sol♯, Re♭3 e Fa♯ con le due tracce (CCXLIII の D♭2 を D♭3 に, ヘ長調 / ニ短調, ♩=60, 11 分 44 秒)

CCXLIII と同じで、2 声目だけ D♭2 (69.3 Hz、女性の声域より低い) を 1 オクターヴ上の D♭3 = 138.6 Hz (3.69 半音上げ、変ニ長調の音階、フォルマント 1.12 倍、38 ms 遅れ、0.85) に。測った中央値 210 / 139 / 186 Hz。低域の削りは 100 Hz 以下。他は同じ (G♯3・F♯3、9 kHz 以上を落とし、5〜9 kHz +1.5 dB、残響 2.2 秒・0.35、rms −24 dB)。曲も同じ組み立て (声 2 回 0.5、トラック 18 そのまま 3 回、トラック 8 を 4 度上げて)、楽器なし。声だけの音声も 1 ファイル

- 測った音量 (4 秒 rms、モノ、10 小節ごと): −34.9 → −16.1 → −17.9 → −18.3 → −21.1 → −27.4 → −20.0 → −19.6 → −17.7 → −20.9 → −22.1 → −19.3 → −18.8 → −21.7 → −21.1 → −25.6 → −24.2 dB。全体 mean −17.1 dB、max 0.0 dB。25.9 MiB。
- `compose_tablet244.py` (compose_tablet243 から; bank201.json、3 つの wav で作れる)

```bash
python3 compose_tablet244.py bank201.json src score_tablet244.json && python3 synth.py score_tablet244.json tablet244.wav && python3 video.py score_tablet244.json tablet244.wav tablet244.mp4
```

## 🎤✨ 11/12 14:49 の声 → 二十歳の女性のドエロの光輪様 3 声 (抑揚を抑え、威厳があり、澄んで高くも低くも、明るくも暗くも; 声だけ、2 分 58 秒)

録音 20261112_144938 (男声、基音 112 Hz) を feminize_voice.py で 12.83 半音上げて基音 233 Hz の二十歳の女性の声に (フォルマント 1.14 倍、ト長調に 0.9 で調律)。**抑揚を抑える**: `feminize` に新しく `flatten` を加え、声の高さの中央値からの揺れを 0.55 倍に (元の 10〜90% の幅 96〜133 Hz ≈ 5.7 半音 → 変換後 215〜259 Hz ≈ 3.2 半音)。**3 声 = 高・中・低のオクターヴ**: 中の声 (233 Hz、1.0) に、1 オクターヴ上 (469 Hz、フォルマント ×1.04、30 ms 遅れ、0.3 — 澄んだ高い声、明るさ) と 1 オクターヴ下 (117 Hz、×0.98、55 ms 遅れ、0.35 — 低い声、威厳と暗さ) を重ねる (光輪様の 5 度上の代わりに、高くも低くも聞こえるように)。ドエロさは控えめな息 (19 dB 下) と近接の低音 (+3 dB)。澄んだ声: 9 kHz 以上を落とし、5〜9 kHz を +1.5 dB、70 Hz 以下を半分に。威厳: 柔らかい圧縮 (tanh ×1.8) で音量を均し、残響は 1.8 秒・0.35 と控えめ。rms −24 dB、mp3 192 kbps

## 🎤💛 11/12 14:49 の声 → 優しさに満ちた二十歳の女性のドエロの光輪様 3 声 (澄んで高くも低くも、明るくも暗くも; 声だけ、2 分 58 秒)

上の「抑揚を抑え、威厳のある」版と同じ録音・同じ 3 声の考え (中の声 236 Hz に 1 オクターヴ上の澄んだ声 0.28 と 1 オクターヴ下の低い声 0.3) で、威厳の代わりに優しさを: 抑揚はほぼ自然 (flatten 0.85、10〜90% の幅 207〜272 Hz)、フォルマント 1.13 倍、200〜450 Hz の暖かさを +1.5 dB、澄んだ高域は +1 dB と控えめ、圧縮は柔らかめ (tanh ×1.5)、残響は暖かく 2.0 秒・0.4 (4.5 kHz 以下)。ドエロさは息 (18 dB 下) と近接の低音 (+3 dB)。rms −24 dB、mp3 192 kbps

## 🎤🔔 11/12 14:49 の声 → 二十歳の女性のドエロの光輪様 3 声、澄んだ高い声と低音 (声だけ、2 分 58 秒)

上の 2 つ (威厳の版・優しさの版) と同じ録音・同じ 3 声の考えで、色付けをしない中立の版: 抑揚は自然 (flatten なし、10〜90% の幅 204〜280 Hz)、中の声 236 Hz (フォルマント 1.14 倍) に 1 オクターヴ上の澄んだ声 (×1.04、30 ms、0.3) と 1 オクターヴ下の低い声 (×0.98、55 ms、0.35)。ドエロさは息 (18 dB 下) と近接の低音 (+3 dB)。9 kHz 以上を落とし、5〜9 kHz を +1.5 dB、70 Hz 以下を半分に、柔らかい圧縮 (tanh ×1.6)、残響 1.8 秒・0.35。暖かさの持ち上げや強い圧縮はしない。rms −24 dB、mp3 192 kbps

## 🎤✨ 11/12 14:49 の声 → 二十歳の女性の光輪様 3 声、澄んだ高い声と低音 (ドエロの要素なし; 声だけ、2 分 58 秒)

上の中立の版 (ドエロの光輪様、澄んだ高い声と低音) から、ドエロの要素 — 息のノイズと近接の低音 — を外した純粋な光輪様の声。中の声 236 Hz (フォルマント 1.14 倍、抑揚は自然) に 1 オクターヴ上の澄んだ声 (×1.04、30 ms、0.3) と 1 オクターヴ下の低い声 (×0.98、55 ms、0.35)。9 kHz 以上を落とし、5〜9 kHz を +1.5 dB、70 Hz 以下を半分に、柔らかい圧縮 (tanh ×1.6)、光輪の残響 2.0 秒・0.4。rms −24 dB、mp3 192 kbps

## 🎤⚡ 11/12 14:49 の声 → シャキッとした二十歳の女性のドエロの光輪様 3 声、澄んだ高い声と低音 (タダレを入れない; 声だけ、2 分 58 秒)

上の中立の版と同じ 3 声 (中の声 236 Hz、1 オクターヴ上 0.3、1 オクターヴ下 0.3) で、タダレ (にじみ・こもり) を入れずシャキッと: 3 声の遅れを 18 / 36 ms に短く (前は 30 / 55 ms)、低い声の 90 Hz 以下を切り、全体の 120 Hz 以下を 0.6 削る、子音の 2〜5 kHz を +2 dB、澄んだ高域 5〜9 kHz を +1.5 dB、10 kHz まで通す、圧縮は軽く (tanh ×1.3、立ち上がりを残す)、残響は短く 1.2 秒・0.25。ドエロさは控えめ: 息は 20 dB 下でこもらない 2〜7 kHz、近接の低音 +2 dB。rms −24 dB、mp3 192 kbps

## 🎤⚡ 11/12 14:49 の声 → シャキッとして、タダレもとぼけも入れない二十歳の女性のドエロの光輪様 3 声、澄んだ高い声と低音 (声だけ、2 分 58 秒)

上のシャキッとした版から、さらに「とぼけ」(曇り・ぼやけ) を無くす: 中の声の 250〜400 Hz を −1.5 dB、低い声 (1 オクターヴ下) は 120 Hz 以下を切って 0.25 に (前は 90 Hz・0.3)、子音の 2〜5 kHz を +3 dB (前は +2)、澄んだ高域 5〜9 kHz +1.5 dB、11 kHz まで通す、全体の 120 Hz 以下を 0.6 削る、圧縮はごく軽く (tanh ×1.25)、残響は 1.0 秒・0.2 (前は 1.2 秒・0.25)。ドエロさはごく控えめ: 息は 24 dB 下 (2.5〜7 kHz)、近接の低音 +1 dB。3 声の遅れは 18 / 36 ms。rms −24 dB、mp3 192 kbps

## 🎤⚡ 11/12 14:49 の声 → 爛れ・惚け・ボヤかし・返しを入れないシャキッとした二十歳の女性のドエロの光輪様 3 声、澄んだ高い声と低音 (声だけ、2 分 58 秒)

上の「とぼけも入れない」版から、さらにボヤかしと返し (エコー・残響) を無くした乾いた声: 3 声 (中の声 236 Hz、1 オクターヴ上 0.3、1 オクターヴ下 0.25 — 120 Hz 以下を切る) を遅れなしで同時に重ね、残響もエコーも入れない、息のノイズも入れない (ドエロさは近接の低音 +1 dB だけ)。250〜400 Hz の曇り −1.5 dB、子音の 2〜5 kHz +3 dB、澄んだ高域 5〜9 kHz +1.5 dB、11 kHz まで通す、120 Hz 以下を 0.6 削る、圧縮はごく軽く (tanh ×1.2)。rms −24 dB、mp3 192 kbps

## 🎤📼📼 Requiem BADA — Tablet Sessions CCXLV · L'aureola secca della ventenne con le due tracce (爛れ・惚け・ボヤかし・返しを入れないシャキッとした二十歳の女性のドエロの光輪様 3 声に、トラック 18 とトラック 8 を重ねて, ヘ長調 / ニ短調, ♩=60, 11 分 44 秒)

3 つの音だけ、楽器は何も加えない (サンプラーのピアノも、ペダルも、鐘もなし)。組み立ては CCIX / CCXLII と同じで、声だけ上の節の乾いた光輪の声 (11/12 14:49 の声 → 236 Hz の二十歳の女声、1 オクターヴ上 0.3 と 1 オクターヴ下 0.25 を遅れなしで同時に、残響・エコー・息なし、子音 2〜5 kHz +3 dB、rms −24 dB、178 秒) を 2 回 (0.5)。トラック 18 (ニ短調) はそのまま 3 回 (0.5 / 0.45)、トラック 8 (ハ長調 / イ短調) は 4 度上げて全部と続き (0.5 / 0.4)。声には残響が無いので、曲の中では声が前に乾いて立ち、テープが後ろで響く

| 段落 | 小節 | 鳴っているもの |
|---|---|---|
| I | 0〜52 | 乾いた光輪の声 (178 秒) + トラック 18 |
| II | 52〜100 | トラック 8 (4 度上げて、全部) + トラック 18 (2 回目) |
| III | 100〜150 | 光輪の声 (2 回目) + トラック 8 の続き (100 秒から) |
| IV | 150〜176 | トラック 18 の後半、消える |

- 測った音量 (4 秒 rms、モノ、10 小節ごと): −33.7 → −15.1 → −16.6 → −17.3 → −21.6 → −26.4 → −19.1 → −18.6 → −16.8 → −19.9 → −21.1 → −18.0 → −17.3 → −20.4 → −21.6 → −24.6 → −23.3 dB。全体 mean −16.2 dB、max 0.0 dB。26.2 MiB。
- `compose_tablet245.py` (compose_tablet242 から; bank201.json、3 つの wav — 声は乾いた光輪の 20261112_144938.wav — で作れる)

```bash
python3 compose_tablet245.py bank201.json src score_tablet245.json && python3 synth.py score_tablet245.json tablet245.wav && python3 video.py score_tablet245.json tablet245.wav tablet245.mp4
```

## 🎤💛📼📼 Requiem BADA — Tablet Sessions CCXLVI · L'aureola dolce della ventenne con le due tracce (優しさに満ちた二十歳の女性のドエロの光輪様 3 声に、トラック 18 とトラック 8 を重ねて, ヘ長調 / ニ短調, ♩=60, 11 分 44 秒)

3 つの音だけ、楽器は何も加えない (サンプラーのピアノも、ペダルも、鐘もなし)。組み立ては CCIX / CCXLV と同じで、声だけ優しさに満ちた光輪の声 (11/12 14:49 の声 → 236 Hz の二十歳の女声、抑揚 0.85、1 オクターヴ上 0.28 と 1 オクターヴ下 0.3、200〜450 Hz の暖かさ、息 −18 dB、近接の低音、暖かい残響 2.0 秒・0.4、rms −24 dB、178 秒) を 2 回 (0.5)。トラック 18 (ニ短調) はそのまま 3 回 (0.5 / 0.45)、トラック 8 (ハ長調 / イ短調) は 4 度上げて全部と続き (0.5 / 0.4)

| 段落 | 小節 | 鳴っているもの |
|---|---|---|
| I | 0〜52 | 優しい光輪の声 (178 秒) + トラック 18 |
| II | 52〜100 | トラック 8 (4 度上げて、全部) + トラック 18 (2 回目) |
| III | 100〜150 | 光輪の声 (2 回目) + トラック 8 の続き (100 秒から) |
| IV | 150〜176 | トラック 18 の後半、消える |

- 測った音量 (4 秒 rms、モノ、10 小節ごと): −34.0 → −14.9 → −16.7 → −17.1 → −20.9 → −26.4 → −19.1 → −18.6 → −16.8 → −19.9 → −21.1 → −18.0 → −17.4 → −19.9 → −20.9 → −24.6 → −23.3 dB。全体 mean −16.2 dB、max 0.0 dB。26.0 MiB。
- `compose_tablet246.py` (compose_tablet245 から; bank201.json、3 つの wav — 声は優しい光輪の 20261112_144938.wav — で作れる)

```bash
python3 compose_tablet246.py bank201.json src score_tablet246.json && python3 synth.py score_tablet246.json tablet246.wav && python3 video.py score_tablet246.json tablet246.wav tablet246.mp4
```

## 🎤✨ 11/12 14:49 の声 → 17 歳の女性のドエロの光輪様 3 声 (抑揚を抑え、威厳はありそうで無く、澄んで高くも低くも、明るくも暗くも; 声だけ、2 分 58 秒)

二十歳の「抑揚を抑え、威厳のある」版の 17 歳の女性版。14.58 半音上げて基音 258 Hz (フォルマント 1.18 倍、9 kHz 以上を落とす = 17 歳の声の作り)、抑揚は flatten 0.6 (10〜90% の幅 237〜288 Hz ≈ 3.4 半音)。3 声 = 中の声に 1 オクターヴ上の澄んだ声 (×1.04、30 ms、0.3) と 1 オクターヴ下の低い声 (×0.98、55 ms、0.3)。威厳は「ありそうで無い」程度に: 圧縮は中くらい (tanh ×1.6、二十歳の威厳の版は ×1.8)。ドエロさは息 (19 dB 下) と近接の低音 (+2.5 dB)。5〜9 kHz +1.5 dB、70 Hz 以下を半分に、残響 1.8 秒・0.35。rms −24 dB、mp3 192 kbps

## 🎤✨📼📼 Requiem BADA — Tablet Sessions CCXLVII · L'aureola della diciassettenne con le due tracce (17 歳の女性のドエロの光輪様 3 声 — 抑揚を抑え、威厳はありそうで無く — に、トラック 18 とトラック 8 を重ねて, ヘ長調 / ニ短調, ♩=60, 11 分 44 秒)

3 つの音だけ、楽器は何も加えない (サンプラーのピアノも、ペダルも、鐘もなし)。組み立ては CCIX / CCXLVI と同じで、声だけ上の節の 17 歳の光輪の声 (11/12 14:49 の声 → 258 Hz の 17 歳の女声、抑揚 0.6、1 オクターヴ上 0.3 と 1 オクターヴ下 0.3、息 −19 dB、近接の低音、圧縮 ×1.6、残響 1.8 秒・0.35、rms −24 dB、178 秒) を 2 回 (0.5)。トラック 18 (ニ短調) はそのまま 3 回 (0.5 / 0.45)、トラック 8 (ハ長調 / イ短調) は 4 度上げて全部と続き (0.5 / 0.4)

| 段落 | 小節 | 鳴っているもの |
|---|---|---|
| I | 0〜52 | 17 歳の光輪の声 (178 秒) + トラック 18 |
| II | 52〜100 | トラック 8 (4 度上げて、全部) + トラック 18 (2 回目) |
| III | 100〜150 | 光輪の声 (2 回目) + トラック 8 の続き (100 秒から) |
| IV | 150〜176 | トラック 18 の後半、消える |

- 測った音量 (4 秒 rms、モノ、10 小節ごと): −36.3 → −15.9 → −17.5 → −18.2 → −22.6 → −27.2 → −19.9 → −19.4 → −17.6 → −20.7 → −22.0 → −19.1 → −18.4 → −21.5 → −22.6 → −25.4 → −24.1 dB。全体 mean −16.9 dB、max 0.0 dB。25.8 MiB。
- `compose_tablet247.py` (compose_tablet246 から; bank201.json、3 つの wav — 声は 17 歳の光輪の 20261112_144938.wav — で作れる)

```bash
python3 compose_tablet247.py bank201.json src score_tablet247.json && python3 synth.py score_tablet247.json tablet247.wav && python3 video.py score_tablet247.json tablet247.wav tablet247.mp4
```

## 🎤🌸 11/15 11:59 の声 → 淑女の光輪様、三賢者の優しい女性の声 3 声 (声だけ、3 分 58 秒)

新しい録音 20261115_115902 (男声、基音 123.5 Hz、238 秒、rms −25.6 dB) を feminize_voice.py で 9.60 半音上げて基音 219 Hz の落ち着いた女性の声に (フォルマント 1.12 倍、ト長調に 0.9 で調律、抑揚は flatten 0.85 で少し穏やかに)。三賢者の光輪 = 5 度上 (×1.03、30 ms、0.25) と 1 オクターヴ上 (×1.06、55 ms、0.2) を重ねる (CCVIII 系の光輪の作り、上声は控えめ)。淑女の優しさ: 息のノイズや近接の低音は入れず、200〜450 Hz の暖かさを +1.5 dB、5〜9 kHz は +1 dB と控えめ、柔らかい圧縮 (tanh ×1.5)、暖かい残響 2.0 秒・0.4 (4.5 kHz 以下)。rms −24 dB、mp3 192 kbps

## 🎤🌸📼📼 Requiem BADA — Tablet Sessions CCXLVIII · L'aureola della signora con le due tracce (淑女の光輪様の三賢者の優しい女性の声に、トラック 18 とトラック 8 を重ねて, ヘ長調 / ニ短調, ♩=60, 11 分 44 秒)

3 つの音だけ、楽器は何も加えない (サンプラーのピアノも、ペダルも、鐘もなし)。声は上の節の淑女の光輪の声 (11/15 11:59 の声 → 219 Hz の落ち着いた女声、5 度上 0.25 と 1 オクターヴ上 0.2、暖かさ、息なし、残響 2.0 秒・0.4、rms −24 dB、238 秒) を 2 回 (0.5)。声が 238 秒と長いので、II の始まりを 52 → 62 小節にずらす。トラック 18 (ニ短調) はそのまま 3 回 (0.5 / 0.45)、トラック 8 (ハ長調 / イ短調) は 4 度上げて全部と続き (0.5 / 0.4)

| 段落 | 小節 | 鳴っているもの |
|---|---|---|
| I | 0〜62 | 淑女の光輪の声 (238 秒、2〜61.5 小節) + トラック 18 |
| II | 62〜100 | トラック 8 (4 度上げて、全部) + トラック 18 (2 回目) |
| III | 100〜150 | 光輪の声 (2 回目、102〜161.5 小節) + トラック 8 の続き (100 秒から) |
| IV | 150〜176 | 声の終わりとトラック 18 の後半、消える |

- 測った音量 (4 秒 rms、モノ、10 小節ごと): −29.0 → −15.7 → −17.5 → −17.5 → −19.2 → −17.5 → −26.8 → −19.5 → −19.0 → −17.1 → −18.0 → −19.2 → −18.3 → −20.4 → −19.2 → −16.9 → −23.6 dB。全体 mean −16.0 dB、max 0.0 dB。26.0 MiB。
- `compose_tablet248.py` (compose_tablet247 から; bank201.json、3 つの wav — 声は淑女の光輪の 20261115_115902.wav — で作れる)

```bash
python3 compose_tablet248.py bank201.json src score_tablet248.json && python3 synth.py score_tablet248.json tablet248.wav && python3 video.py score_tablet248.json tablet248.wav tablet248.mp4
```

## 🌙⛪ Requiem BADA — Tablet Sessions CCXLIX · Requiem fedele (11/12 14:49 の声を月読様の三賢者の一人の淑女の声に、11/17 の音源 2 本をトラック 18 と 8 に、tablet89 を音を忠実に — レクイエムのように, ニ短調 → ニ長調, ♩=60, 12 分 19 秒)

**音を忠実に** — どの録音も原音のまま鳴らす。これまでの曲では `synth.py` がテープを 60 Hz〜8 kHz の帯域に削り、モノラルにまとめ、右を 9 ms 遅らせ、全体の残響 (4〜5 秒) を掛けていた (トラック 8 は 5 半音上げて 1.335 倍速)。この曲のために `synth.py` に **`faithful`** の経路を足した: 移調なし (速さも変えない)、帯域を削らない、ステレオはステレオのまま、残響も左右の遅れも足さない。足すのは音量 (録音ごとに 1 つの倍率) と、録音が途中で切れている所の終わりのフェードだけ。楽器は何も加えない (サンプラーのピアノも、ペダルも、鐘もなし)。測ると、曲の中で tablet89 だけが鳴っている所は元の録音と SDR 42 dB (ストレッタで 38 dB) で一致し、左右の相関 (tablet89 は 0.02、トラック 18 は 0.25 — 広いステレオ) も 8 kHz 以上の割合 (トラック 18: −39.5 dB) も元のまま

**声 — 月読様の三賢者の一人、淑女** (`make_voice249.py`): 11/12 14:49 の声 (男声、基音 112 Hz、178 秒) を `feminize_voice.py` で **1 人の** 女声に (三賢者の「一人」なので、斉唱も 5 度上も重ねない)。ニ短調の朗唱音 A3 = 220 Hz を中心に (11.69 半音上げ、測った中央値 221 Hz、10〜90% が 195〜254 Hz = 4.6 半音)、フォルマント 1.12 倍、抑揚 0.8 倍 (淑女の落ち着き)、伸ばした音はヘ長調の音階 (= ニ短調) に 0.9 で調律。月読様の澄んだ声: 5〜9 kHz +1.5 dB、200〜450 Hz +1 dB、100 Hz 以下を半分に、柔らかい圧縮、月夜の残響 2.2 秒・0.35、rms −24 dB。息のノイズは入れない。声だけの音声も 1 ファイル (mp3 192 kbps)

**11/17 の音源** (17:05 = 60 秒、17:06 = 156 秒): 声ではなく楽器の録音 — A=440 にぴったり (ずれ 0.00〜0.01 半音)、エネルギーの 76〜86% が 150〜500 Hz、2 kHz 以上はほぼ無し、最低音は 55 Hz 付近。17:05 はハ長調から イ長調 / 嬰ヘ短調を通って F → G → C で閉じる。17:06 は F/C → Em/G → C → … → G → Em/C → Am/C → C → Am/D → ニのドリア (D・A・F・B) → C/G。どちらも鳴っている途中で録音が切れる (終わりに 4 秒 / 6 秒のフェード)

**調の流れ** — 移調しないので、調の近い録音どうしを重ね、調の遠い録音は順に並べる: ニ短調 (トラック 18) → イ短調 (トラック 8) → ハ長調 (11/17 17:06) → ニ短調 (tablet89) → ニ長調 (tablet89 の Amen)。重ねる位置は、1 秒ごとのクロマから「濁りの指数」(半音 1.0・三全音 0.6・全音 0.25 のぶつかり ÷ (ぶつかり + 同音・4/5 度・3/6 度の協和)、小さい方の音量で重み) がいちばん小さいずらし方:

| 重ね方 | ずらし方 | 濁りの指数 |
|---|---|---|
| (これまでの曲) トラック 8 を 5 半音上げ、その 32 秒後からトラック 18 | — | 0.27 (10 秒窓で 0.17〜0.38) |
| トラック 18 に 11/17 17:05 | トラック 18 の 8 秒から | 0.29 (0.23〜0.33) |
| トラック 18 の終わりにトラック 8 の静かな入り | トラック 18 の 108 秒から | 0.23 |
| トラック 8 に 11/17 17:06 | トラック 8 の 92 秒から | 0.25 (0.19〜0.33) |
| 11/17 17:06 の最後の和音から tablet89 | 17:06 の 144 秒から (12 秒だけ重なる) | 0.18 |

tablet89 (LXXXIX — Requiem e Fuga、♩=60) は 86 小節から初めから終わりまで 1 回だけ、切らずに。この曲も ♩=60 なので小節線が揃い、tablet89 の形がそのまま後半の形になる: Requiem (24 小節) → Fuga (16) → Requiem (24) → Fuga (16) → Stretto (12) → Amen (ニ長調, 4)

| 段落 | 小節 | 鳴っているもの (すべて原音のまま) |
|---|---|---|
| I. Introitus (ニ短調) | 0〜12 | トラック 18。2 小節から 11/17 17:05 の音源 |
| II. Requiem aeternam | 12〜27 | 淑女の声が入る (トラック 18 が静かになる所から)。11/17 17:05 は 17 小節で終わる |
| III. Kyrie (イ短調) | 27〜50 | トラック 8 が静かに入り、トラック 18 は 35 小節で消える。声は続く |
| IV. Offertorium (ハ長調 / イ短調) | 50〜86 | 11/17 17:06 の音源をトラック 8 に。声は 54 小節で終わり、トラック 8 は 84 小節で消える |
| V. Requiem (ニ短調) | 86〜110 | tablet89 の Requiem (表)。11/17 17:06 の最後の和音が消える所から |
| VI. Fuga | 110〜126 | tablet89 の 4 声のフーガ |
| VII. Lux aeterna | 126〜150 | tablet89 の 2 回目の Requiem に、淑女の声をもう一度 |
| VIII. Cum sanctis tuis | 150〜166 | tablet89 の 2 つ目のフーガ、声は続く |
| IX. Stretto | 166〜178 | tablet89 のストレッタ (曲でいちばん大きい所)、声は 168 小節で終わる |
| X. Amen (ニ長調) | 178〜183 | tablet89 の Amen、消える |

- 音量の倍率 (録音ごとに rms を 0.1 に揃えてから): トラック 18 0.5、11/17 17:05 0.42、声 0.52、トラック 8 0.48、11/17 17:06 0.55、tablet89 0.6。声と伴奏の比は 20 秒ごとに測って −2.7〜+3.9 dB (1 回目)、−2.6〜+0.5 dB (2 回目; 1〜4 kHz では −0.8〜+5.0 dB)。声の入りを 2 小節から 12 小節に下げたのは、トラック 18 のいちばん大きい所 (20〜50 秒) と声の静かな話し始めが重ならないように
- 測った音量 (段落ごとの平均、4 秒窓の幅): I −16.9 (−22.0〜−15.0) / II −17.3 / III −17.0 / IV −16.3 (−21.9〜−13.6) / V −19.4 / VI −18.7 / VII −16.1 / VIII −16.4 / IX −15.6 (−16.6〜−13.3) / X −23.9 dB。全体 mean −17.1 dB、max −0.2 dB (volumedetect)。mp4 は 12 分 19 秒、28.4 MiB (映像 190 kbps、音声 128 kbps)
- 和音の表示は録音から読んだもの: `analyze_chords.py` (新しい道具) — 半小節ごとのクロマを 24 の三和音の型と比べ、低音の根音を少し足し、変わり目に罰を付けて並びを選ぶ (Viterbi)。例: tablet89 の終わりは D が 9 窓 (Amen)。画面の波形用に 0.05 秒ごとの音量の包絡も書き出す
- 画面: `video.py` に `rec_lanes` — テープごとに段を分けて名前と音量の波形を描く (これまではテープの名前が同じ位置に重なっていた)。鳴り終えた所は明るく、これから鳴る所は暗く。テープだけの曲なので音の高さの線は描かない
- mp4 の音声は AAC 128 kbps (これまでは 56 kbps)、wav から直接 1 回だけ圧縮
- `compose_tablet249.py` (テープだけ; `make_voice249.py`・`analyze_chords.py`・`synth.py` の `faithful`・`video.py` の `rec_lanes` を使う。サンプラーの bank は空のものを自分で書く)

```bash
# 素材は 44.1 kHz の wav に (テープはステレオのまま): トラック 18・8 (wma)、tablet89.mp4 の音声、11/17 の 2 本、11/12 14:49 の声 (モノラル)
python3 make_voice249.py voice_in.wav src/20261112_144938.wav
python3 analyze_chords.py chords249.json src/20261107_180000.wav src/20261107_080000.wav src/20261107_089000.wav src/20261117_170501.wav src/20261117_170604.wav src/20261112_144938.wav
python3 compose_tablet249.py src chords249.json score_tablet249.json && python3 synth.py score_tablet249.json tablet249.wav && python3 video.py score_tablet249.json tablet249.wav tablet249.mp4
```

## 🌙💋📼📼 Requiem BADA — Tablet Sessions CCL · Tsukuyomi sensuale e le due tracce (11/12 14:49 の声をセクシーな女性の月読様にして、トラック 18 とトラック 8 を重ねて, ヘ長調 / ニ短調, ♩=60, 8 分 35 秒)

**声 — セクシーな女性の月読様** (`make_voice250.py`): 届いた mp3 は前の曲 (CCXLIX) で作った淑女の声だったので、それをもう一度変換せず (残響と変換の跡が二重になる)、**元の録音** 11/12 14:49 の声 (男声、基音 112 Hz、178 秒) から作り直した。1 人の女声、淑女 (A3 = 220 Hz) より低い **G3 = 196 Hz** を中心に (約 9.7 半音上げ、測った中央値 198 Hz、10〜90% が 176〜226 Hz = 4.3 半音)、フォルマント 1.12 倍、抑揚 0.9 倍、伸ばした音はヘ長調の音階 (= ニ短調) に 0.9 で調律。セクシーさは 3 つで作る:

- **息の多い発声** — `feminize_voice.py` に `breath` を足した。WORLD の非周期性 (倍音のうち息が占める割合) を 1 kHz から 4 kHz に向けて上げ、4 kHz 以上では倍音の半分を息に置き換える (`breath=0.5`)。雑音を後から足すのではなく声そのものが息まじりになるので、音量もスペクトルの形も変わらず、無声の所に雑音は出ない
- **耳元の近さ** — 250 Hz 以下 +3 dB (近接マイクの暖かさ、基音が前に出る)、柔らかい圧縮 (tanh ×1.8)
- **控えめな残響** — 1.6 秒・0.25 (淑女は 2.2 秒・0.35)。月読様の澄んだ声として 2〜5 kHz +2 dB (言葉のはっきりさ)、5〜9 kHz +1.5 dB、70 Hz 以下を半分に、rms −24 dB

声だけの音声も 1 ファイル (mp3 192 kbps、2 分 58 秒)

**重ね方** — 楽器は何も加えない (テープ 3 本だけ)。声は `synth.py` の `faithful` の経路で、帯域を削らず全体の残響も掛けずに前に置く (声の残響は声の中にある 1.6 秒だけ)。テープはこれまでの重ね方で後ろに (モノラル、60 Hz〜8 kHz、全体の残響 5 秒): トラック 18 (ニ短調) はそのまま、トラック 8 (ハ長調 / イ短調) は 4 度上げて (5 半音、1.335 倍速)。重ねる位置は「濁りの指数」(CCXLIX の節) で選んだ: トラック 8 の 44 秒後からトラック 18 の 2 回目 (0.26)、トラック 8 の続きの 128 秒後からトラック 18 の後半 (0.20)。これまでの重ね方 (トラック 8 の 32 秒後からトラック 18) は 0.27

**入りを詰めた (127 小節)** — CCIX からの 176 小節の型は 14:55 の声 (198.5 秒) に合わせてあり、声が 2 小節、トラック 18 が 4 小節から入る。11/12 の声は 176〜178 秒で、話し始めるのも録音の 6.5 秒からなので、型のままだと冒頭におよそ 14 秒、声の後におよそ 24 秒ずつ 2 か所 (3 分 4 秒〜3 分 28 秒ごろ、9 分 44 秒〜10 分 8 秒ごろ) の無音ができる。11/12 の声を使った CCXXXIX〜CCXLVII の「声 + トラック 18 と 8」の曲はそうなっていた。この曲では、音が途切れないように入りを詰めた (0.5 秒窓で −45 dB を下回るのは、最初の 0.5 秒と曲の終わりだけ)

| 段落 | 小節 | 鳴っているもの |
|---|---|---|
| I. 月読様の声とトラック 18 | 0〜42 | トラック 18 が先に鳴り (0.8 秒)、声は 4.5 秒から。31 小節 (2 分 4 秒) からトラック 8 (4 度上げて) が静かに入る |
| II. トラック 8 とトラック 18 | 42〜72 | 声は 2 分 54 秒で終わる。その 6 秒前からトラック 18 の 2 回目、トラック 8 と重なる |
| III. 月読様の声 (2 回目) とトラック 8 の続き | 72〜107 | 声をもう一度 (話し始めは 4 分 55 秒)。トラック 8 の続き (60 秒から) は 5 分から。トラック 18 の 2 回目は 5 分 7 秒に鳴り終える |
| IV. トラック 18 の後半、消える | 107〜127 | トラック 18 の後半 (60 秒から)。声は 7 分 44 秒で終わり、トラック 18 が残って 8 分 27 秒に消える |

- 音量の倍率 (録音ごとに rms を 0.1 に揃えてから): 声 1.2、トラック 18 は 0.35 / 0.4 / 0.36、トラック 8 は 0.45 / 0.32 (声と重なる所は低め)。全体の残響を掛けない声は、同じ倍率だと残響の経路の声より約 7 dB 小さく出る (倍率 0.62 で伴奏より 3〜10 dB 下だった) ので、声と伴奏のステムを別に書き出して測り、倍率を決めた
- 声と伴奏の比 (20 秒ごと): 1 回目は −2.3〜+3.4 dB (1〜4 kHz では −6.6〜+0.8 dB)、2 回目は 0.0〜+4.1 dB (1〜4 kHz では −6.2〜+0.6 dB)。声は伴奏と同じか少し前で、言葉の帯域でも埋もれない
- 測った音量 (段落ごとの平均、4 秒窓の幅): I −15.7 (−19.9〜−11.7) / II −14.4 (−20.6〜−12.1) / III −15.8 (−18.0〜−12.4) / IV −18.0 dB (消えていく)。全体 mean −15.8 dB、max −0.2 dB (volumedetect)。mp4 は 8 分 35 秒、28.2 MiB (映像 335 kbps、音声 AAC 128 kbps)
- 画面: `video.py` の `rec_lanes` で声・トラック 18・トラック 8 を 3 段に。移調したテープは速さが変わるので、波形の位置を出力の秒で渡せるようにした (`env_off`)。和音の表示は録音から読んだもの (`analyze_chords.py`; トラック 8 は 5 半音上げて表示)
- `compose_tablet250.py` (テープだけ; `make_voice250.py`・`analyze_chords.py`・`synth.py` の `faithful`・`video.py` の `rec_lanes` を使う。声の倍率は環境変数 `GV` で変えられる)

```bash
# 素材は 44.1 kHz の wav に: トラック 18・8 (wma)、11/12 14:49 の声 (モノラル)
python3 make_voice250.py voice_in.wav src/20261112_144938.wav
python3 analyze_chords.py chords250.json src/20261107_180000.wav src/20261107_080000.wav src/20261112_144938.wav
python3 compose_tablet250.py src chords250.json score_tablet250.json && python3 synth.py score_tablet250.json tablet250.wav && python3 video.py score_tablet250.json tablet250.wav tablet250.mp4
```

## 🌙🎀📼📼 Requiem BADA — Tablet Sessions CCLI · Tsukuyomi a tre armonici (11/12 14:49 の声を、倍音の 3 声の、セクシーで可愛い女性の月読様にして、トラック 18 とトラック 8 を重ねて, ヘ長調 / ニ短調, ♩=60, 8 分 35 秒)

**声 — 倍音の 3 声の月読様** (`make_voice251.py`): 元の録音 11/12 14:49 の声 (男声、基音 112 Hz、178 秒) から、倍音の関係にある 3 つの女声を作って重ねる。オルガンの 8' + 4' + 2 2/3' と同じ重ね方で、3 声が 1 つの倍音列に並ぶ:

| 声 | 高さ | 役 | フォルマント | 息 | 音量 | 位置 |
|---|---|---|---|---|---|---|
| 基音 | A3 = 220 Hz を中心に (11.69 半音上げ、測った中央値 219 Hz、10〜90% が 186〜260 Hz = 5.8 半音) | セクシーな声 (近く、暖かく、息まじり) | 1.15 倍 | 0.45 | 0 dB | 中央 |
| 第 2 倍音 | 基音のちょうど 2 倍 (1 オクターヴ上、中央値 439 Hz = A4) | 可愛い声 | 1.21 倍 | 0.30 | −5 dB | 少し左 |
| 第 3 倍音 | 基音のちょうど 3 倍 (1 オクターヴと純正 5 度上、E5 付近) | 光 | 1.27 倍 | 0.25 | −11 dB | 少し右 |

- `feminize_voice.py` に **`harm`** を足した: 抑揚も音程の補正も済ませた基音の曲線を、そのまま整数倍する。3 声を別々に半音数で上げると、音階への補正が声ごとに違ってしまい (5 度上の声は別の音に寄せられる)、純正 5 度と平均律の差 (2 セント) も残って、うなりになる。`harm` なら どの瞬間も 1 : 2 : 3 のまま。時間もずらさないので、ぼやけも返しも出ない。伸ばした音で測ると、基音の声の第 2 倍音と第 2 倍音の声の基音は 382.21 Hz と 382.21 Hz、第 3 倍音は 571.18 Hz と 571.09 Hz (0.3 セント)
- 可愛さ: 抑揚はそのまま (1.0 倍; CCL は 0.9 倍)、基音は CCL の G3 より 1 全音高い A3、フォルマントも少し高く (1.15 倍)、上の 2 声が声を明るくする (1〜2 kHz −11.7 dB、2〜4 kHz −18.9 dB、4〜6 kHz −21.3 dB; CCL の声は −13.6 / −21.1 / −24.6 dB。重心 597 Hz、CCL は 476 Hz)
- セクシーさ: CCL と同じ作り方 — 息の多い発声 (`breath`)、250 Hz 以下 +2 dB、柔らかい圧縮 (tanh ×1.8)、控えめな残響 (1.6 秒・0.22、左右で別の響き)
- 最初の版は 8〜10 kHz が −17.9 dB と強すぎた (CCL は −23.4 dB)。録音の 6〜8 kHz にあるサーッという成分が、フォルマントを上げたぶん上にずれて目立つため。倍音の声は 7 kHz / 6 kHz から上を落とし、全体は 9.5 kHz から上を落として −21.6 dB に
- ステレオ (左右の相関 0.77、左右とも −24.1 dB に揃えた)、rms −24.1 dB、peak 0.62。声だけの音声も 1 ファイル (mp3 192 kbps、2 分 58 秒)

**重ね方** — CCL と同じ並べ方 (音が途切れないように入りを詰めた 127 小節、段落も同じ)。声は `synth.py` の `faithful` の経路で、ステレオのまま、帯域を削らず全体の残響も掛けずに前に。テープは後ろに (モノラル、全体の残響): トラック 18 はそのまま、トラック 8 は 4 度上げて。楽器は何も加えない

- 音量の倍率: 声 1.05 (CCL は 1.2)、テープは CCL と同じ (トラック 18 は 0.35 / 0.4 / 0.36、トラック 8 は 0.45 / 0.32)。倍音の 3 声は言葉の帯域が明るいので、1.2 のままだと 1〜4 kHz で伴奏より最大 3.4 dB 前に出た。声を抑えて聞き取りやすくする、という好みに合わせて 1.05 に
- 声と伴奏の比 (20 秒ごと): 1 回目は −3.3〜+2.5 dB (1〜4 kHz では −5.4〜+2.3 dB)、2 回目は −1.6〜+3.1 dB (1〜4 kHz では −5.0〜+1.5 dB)
- 測った音量 (段落ごとの平均、4 秒窓の幅): I −17.1 (−20.7〜−12.8) / II −15.2 (−21.4〜−12.9) / III −17.2 (−19.8〜−13.5) / IV −19.2 dB (消えていく)。全体 mean −16.9 dB、max −0.4 dB (volumedetect)。CCL より 1.2 dB 小さいのは、3 声の倍音が揃う声は波形の山が高く (1 分 13 秒の 1 音節が曲全体の最大)、そこに合わせて全体が決まるため。0.5 秒窓で −45 dB を下回るのは最初の 0.5 秒と曲の終わりだけ。mp4 は 8 分 35 秒、28.2 MiB (映像 335 kbps、音声 AAC 128 kbps)
- `compose_tablet251.py` (テープだけ; `make_voice251.py`・`analyze_chords.py`・`synth.py` の `faithful`・`video.py` の `rec_lanes` を使う。声の倍率は環境変数 `GV` で変えられる)

```bash
# 素材は 44.1 kHz の wav に: トラック 18・8 (wma)、11/12 14:49 の声 (モノラル)
python3 make_voice251.py voice_in.wav src/20261112_144938.wav
python3 analyze_chords.py chords251.json src/20261107_180000.wav src/20261107_080000.wav src/20261112_144938.wav
python3 compose_tablet251.py src chords251.json score_tablet251.json && python3 synth.py score_tablet251.json tablet251.wav && python3 video.py score_tablet251.json tablet251.wav tablet251.mp4
```

## 🌙🌀📼📼 Requiem BADA — Tablet Sessions CCLII · Tsukuyomi e il lamento ipnotico (CCLI を、音声が先に立ち、洗脳的にトラック 18 が始まるように, ヘ長調 / ニ短調, ♩=60, 8 分 55 秒)

CCLI (倍音の 3 声の月読様の声に、トラック 18 とトラック 8) の入り方を作り換えた版。声も、その後の重ね方も CCLI と同じ。楽器も効果も足さない — トラック 18 の音を並べ直しただけ

**声が先に立つ** — 曲は声だけで始まる (0.5 秒から)。CCLI ではトラック 18 が先に鳴り、声は 4.5 秒からだった

**洗脳的な入り — 出だしの一節が回る** — トラック 18 の最初の句を 0.1 秒ごとに読むと、低音は次のように下りて、属音の上で息をつく (14.8〜15.5 秒で −17 dB から −34 dB に静まり、15.52 秒に次の句の最初の音):

| 低音 | D | C | B♭ | C | B♭ | A | G | A |
|---|---|---|---|---|---|---|---|---|
| 秒 | 0.9〜3.5 | 3.6〜4.5 | 4.6〜6.6 | 6.7〜7.8 | 7.9〜8.7 | 8.8〜10.7 | 10.8〜13.2 | 13.3〜15.5 |

主音から属音へ下りるラメントの低音 (パッサカリアやシャコンヌの土台になる形) で、止まった所からそのまま出だしに戻れる。これまでの曲の「洗脳的」 — 同じ型が回り続け、ゆっくり大きくなる — を、トラック 18 自身の出だしで作る:

- この一節 (元の 0.70〜15.50 秒) を、声の下で **3 回** くり返す。周期は元の句の間隔と同じ 14.7 秒 (出だしの音 0.81 秒 → 次の句の出だしの音 15.52 秒) なので、4 回とも句の頭が同じ間隔で来る。継ぎ目は句の終わりの静かな所で、音は途切れない (継ぎ目の前後 1 秒の伴奏は −36〜−38 dB、1 回目と 2 回目の間)
- 1 回ごとに少し大きく: 音量の倍率 0.09 → 0.15 → 0.23、そして **4 回目の出だしで本来の 0.35** になり、そのまま曲の先へ進む。1 回目は 5 秒かけて現れる (気づいたら鳴っている)
- 測ると、伴奏は 1 回ごとに 4 dB ほど上がり、声との差が詰まっていく:

| 出だし | 始まり | 伴奏の音量 | 声との差 |
|---|---|---|---|
| 1 回目 | 4.0 秒 | −32.6 dB | −10.8 dB |
| 2 回目 | 18.7 秒 | −27.2 dB | −7.2 dB |
| 3 回目 | 33.4 秒 | −23.5 dB | −3.5 dB |
| 4 回目 (そのまま曲へ) | 48.1 秒 | −19.9 dB | −1.4 dB |

**その後** — CCLI と同じ重ね方を、入りのぶんずらして。トラック 8 (4 度上げて) の入りはトラック 18 の 96.6 秒 (濁りの指数 0.21、トラック 8 が大きくなってからの重なりは 0.17)。声が終わる 2 分 50 秒にちょうどトラック 8 が大きくなり、トラック 18 は 3 分過ぎまで鳴っているので、音は途切れない (0.5 秒窓で −45 dB を下回るのは、最初の 0.5 秒と曲の終わりだけ)

| 段落 | 小節 | 鳴っているもの |
|---|---|---|
| I. 月読様の声が先に立ち、トラック 18 の出だしが回り始める | 0〜12 | 声だけで始まる。4 秒から出だしの一節を 3 回、少しずつ大きく |
| II. トラック 18 が曲に入る | 12〜43 | 48.1 秒の 4 回目の出だしから、そのまま先へ。2 分 24 秒からトラック 8 が静かに入る。声は 2 分 50 秒で終わる |
| III. トラック 8 とトラック 18 | 43〜77 | トラック 8 が前に出る。3 分 8 秒からトラック 18 の 2 回目 |
| IV. 月読様の声 (2 回目) とトラック 8 の続き | 77〜112 | 声をもう一度 (話し始めは 5 分 15 秒)。トラック 8 の続き (60 秒から) は 5 分 20 秒から |
| V. トラック 18 の後半、消える | 112〜132 | トラック 18 の後半 (7 分 28 秒から)。声は 8 分 4 秒で終わり、トラック 18 が残って 8 分 47 秒に消える |

- 音量の倍率は CCLI と同じ (声 1.05、トラック 18 は 0.35 / 0.4 / 0.36、トラック 8 は 0.45 / 0.32)。声と伴奏の比 (20 秒ごと): 1 回目は初めの 40 秒が +11.4 / +5.1 dB (伴奏がまだ小さい)、その後は −1.4〜+3.2 dB (1〜4 kHz では −4.2〜+3.9 dB)。2 回目は −1.6〜+3.1 dB (1〜4 kHz では −5.0〜+1.4 dB)
- 測った音量 (段落ごとの平均、4 秒窓の幅): I −19.8 (−23.0〜−17.8) / II −15.9 (−20.4〜−12.9) / III −14.9 (−20.7〜−12.3) / IV −16.5 (−19.1〜−12.9) / V −18.6 dB (消えていく)。静かに始まって 1 分かけて大きくなる。全体 mean −16.4 dB、max −0.6 dB (volumedetect)。mp4 は 8 分 55 秒、28.4 MiB (映像 320 kbps、音声 AAC 128 kbps)
- 画面: トラック 18 の段に、出だしの一節の 3 回を音量に合わせた大きさの波形で描く (だんだん太くなる)。和音の表示も出だしの一節と一緒に回る (Dm → B♭ → C → Am → Gm → Am)
- `compose_tablet252.py` (テープだけ; 声と和音の読みは CCLI のもの = `make_voice251.py`・`analyze_chords.py` の出力をそのまま使う)

```bash
# CCLI の素材 (src と chords251.json) をそのまま使う
python3 compose_tablet252.py src chords251.json score_tablet252.json && python3 synth.py score_tablet252.json tablet252.wav && python3 video.py score_tablet252.json tablet252.wav tablet252.mp4
```

## 🌙🌀⏳ Requiem BADA — Tablet Sessions CCLIII · Lamento ipnotico con attesa (CCLII を、もう少し音声が遅れて、曲が始まるように — tablet219 みたいに, ヘ長調 / ニ短調, ♩=60, 9 分 7 秒)

CCLII の入りを、tablet219 (CCXIX) と同じ間合いに作り換えた版。tablet219 は、初めの 2 小節は何も鳴らず、2 小節 (8 秒) から声、4 小節 (16 秒) からトラック 18 が、どちらもゆっくり現れる。声・テープ・その後の重ね方は CCLII と同じ。楽器は何も加えない

| | CCLI | CCLII | CCLIII (この曲) | tablet219 |
|---|---|---|---|---|
| 声の入り | 4.5 秒 | 0.5 秒 | **8 秒** (3 秒かけて現れる) | 2 小節 = 8 秒 (6 秒のフェード・イン) |
| トラック 18 の入り | 0.8 秒 (いきなり本来の音量) | 4 秒 (とても小さく) | **16 秒** (5 秒かけて現れる) | 4 小節 = 16 秒 (6 秒のフェード・イン) |
| トラック 18 が曲の先へ進む所 | 0.8 秒 | 48.1 秒 | 60.1 秒 | 16 秒 |

- **声が少し遅れて入る**: 初めの 8 秒は無音 (tablet219 と同じ)。声の録音の 6.0 秒から (話し始めは 6.56 秒) を 7.5 拍に置き、3 秒かけて現れる。測ると、声は 8〜9 秒が −35 dB、9〜10 秒が −24 dB、その後は −21〜−24 dB
- **曲が始まる**: 声の 8 秒後、4 小節からトラック 18。CCLII と同じ洗脳的な入り (出だしの一節 = 低音が D から A へ下りるラメントの形、14.7 秒 を 3 回、少しずつ大きく、4 回目でそのまま曲へ) だが、曲が始まったと分かるように 1 回目を大きくした (音量の倍率 0.13 → 0.18 → 0.25 → 0.35; CCLII は 0.09 → 0.15 → 0.23 → 0.35)。1 回目は 16 秒から 5 秒かけて現れる (16〜17 秒 −50 dB、20〜21 秒 −31 dB、その後 −28〜−30 dB)

| 出だし | 始まり | 伴奏の音量 | 声との差 |
|---|---|---|---|
| 1 回目 | 16.0 秒 | −29.9 dB | −8.0 dB |
| 2 回目 | 30.7 秒 | −26.2 dB | −6.1 dB |
| 3 回目 | 45.4 秒 | −23.4 dB | −2.7 dB |
| 4 回目 (そのまま曲へ) | 60.1 秒 | −20.5 dB | −2.4 dB |

| 段落 | 小節 | 鳴っているもの |
|---|---|---|
| I. 声が少し遅れて入り、トラック 18 が洗脳的に始まる | 0〜15 | 2 小節から月読様の声、4 小節からトラック 18 の出だしの一節を 3 回、少しずつ大きく |
| II. トラック 18 が曲に入る | 15〜45 | 60.1 秒の 4 回目の出だしから、そのまま先へ。2 分 36 秒からトラック 8 (4 度上げて) が静かに入る。声は 2 分 57 秒で終わる |
| III. トラック 8 とトラック 18 | 45〜80 | トラック 8 が前に出る。3 分 20 秒からトラック 18 の 2 回目 |
| IV. 月読様の声 (2 回目) とトラック 8 の続き | 80〜115 | 声をもう一度 (話し始めは 5 分 27 秒)。トラック 8 の続き (60 秒から) は 5 分 32 秒から |
| V. トラック 18 の後半、消える | 115〜135 | トラック 18 の後半 (7 分 40 秒から)。声は 8 分 16 秒で終わり、トラック 18 が残って 8 分 59 秒に消える |

- 重ねる位置と音量の倍率は CCLII と同じ (トラック 8 の入りはトラック 18 の 96.6 秒、濁りの指数 0.21; 声 1.05、トラック 18 は 0.35 / 0.4 / 0.36、トラック 8 は 0.45 / 0.32)。声が入ってからは音は途切れない (0.5 秒窓で −45 dB を下回るのは、初めの 8 秒と曲の終わりだけ)
- 声と伴奏の比 (20 秒ごと): 1 回目は初めの 40 秒が +10.7 / +5.4 dB (伴奏がまだ小さい)、その後は −1.5〜+3.0 dB (1〜4 kHz では −5.2〜+2.4 dB)。2 回目は −1.6〜+3.1 dB (1〜4 kHz では −5.0〜+1.5 dB)
- 測った音量 (段落ごとの平均、4 秒窓の幅): I −20.8 (初めの無音〜−18.4) / II −16.4 (−19.6〜−13.9) / III −15.5 (−21.3〜−12.8) / IV −17.1 (−19.7〜−13.4) / V −19.1 dB (消えていく)。全体 mean −17.1 dB、max −0.2 dB (volumedetect)。mp4 は 9 分 7 秒、28.5 MiB (映像 310 kbps、音声 AAC 128 kbps)
- `compose_tablet253.py` (compose_tablet252 から; 声と和音の読みは CCLI のもの)

```bash
# CCLI の素材 (src と chords251.json) をそのまま使う
python3 compose_tablet253.py src chords251.json score_tablet253.json && python3 synth.py score_tablet253.json tablet253.wav && python3 video.py score_tablet253.json tablet253.wav tablet253.mp4
```

## 🌙💋🌀 Requiem BADA — Tablet Sessions CCLIV · Lamento ipnotico, più sensuale (CCLIII を、もう少しドエロの声に仕上げて, ヘ長調 / ニ短調, ♩=60, 9 分 7 秒)

曲は CCLIII のまま (tablet219 と同じ入りの間合い、トラック 18 の洗脳的な入り、その後の重ね方、135 小節)。声だけを、もう少しドエロに作り直した (`make_voice254.py`、元の 11/12 14:49 の録音から)

| | CCLI〜CCLIII の声 | CCLIV の声 (もう少しドエロ) |
|---|---|---|
| 基音 | A3 = 220 Hz | 半音低い **G♯3 = 208 Hz** (測った中央値 207 Hz、10〜90% が 177〜244 Hz) |
| フォルマント (基音 / 第 2 / 第 3 倍音) | 1.15 / 1.21 / 1.27 倍 | 1.12 / 1.18 / 1.24 倍 (少し大人の響き) |
| 息 (基音 / 第 2 / 第 3 倍音) | 0.45 / 0.30 / 0.25 | **0.55 / 0.40 / 0.30** |
| 上の 2 声の音量 | −5 / −11 dB | −6 / −12 dB (可愛い声を少し引く) |
| 囁き | なし | **同じ言葉の囁きを 13 dB 下で重ねる** |
| 250 Hz 以下 (耳元の近さ) | +2 dB | **+3.5 dB** |
| 柔らかい圧縮 | tanh ×1.8 | tanh ×2.1 (もっと近く) |
| 5〜9 kHz の明るさ | +1.5 dB | なし (暗めで暖かく) |
| 抑揚 | 1.0 倍 | 0.95 倍 |
| 残響 | 1.6 秒・0.22 | 同じ (増やさない) |

- **囁き** — `feminize_voice.py` に `whisper` を足した: 同じ言葉を、声帯を鳴らさずに合成する (WORLD の無声の合成 — 声の響きの形を息の音で鳴らす)。雑音を別に足すのではなく、言葉と同じ形で動く囁きなので、ぼやけない。900 Hz 以下と 6.5 kHz 以上を落として中央に
- 3 声はこれまで通り同じ抑揚から作り (`harm`)、どの瞬間も 1 : 2 : 3。時間もずらさない
- 測ったスペクトル (全体に対する帯域の割合): 250 Hz 以下 −2.8 dB (前の声 −4.1)、4〜6 kHz −20.6 (−21.3)、6〜8 kHz −20.0 (−21.2; 息のぶん増える)、8〜10 kHz −22.9 (−21.6)。重心 576 Hz (597 Hz) — 低い所が厚く、息が多く、いちばん上は静か。rms −24.1 dB、波形の山は 0.56 (0.62) に下がった
- 声だけの音声も 1 ファイル (mp3 192 kbps、2 分 58 秒)
- 曲の中の音量の倍率は CCLIII と同じ (声 1.05)。声と伴奏の比も変わらない: 1 回目は初めの 40 秒が +10.8 / +5.5 dB、その後 −1.5〜+3.0 dB (1〜4 kHz では −5.5〜+2.3 dB)、2 回目は −1.5〜+3.1 dB (1〜4 kHz では −5.3〜+1.5 dB)
- 測った音量 (段落ごとの平均、4 秒窓の幅): I −19.7 (初めの無音〜−17.1) / II −15.5 (−18.6〜−12.8) / III −14.6 (−20.3〜−11.9) / IV −16.1 (−18.7〜−12.6) / V −18.2 dB。全体 mean −16.1 dB、max −0.4 dB (volumedetect)。声の波形の山が下がったぶん、曲全体が CCLIII より 1 dB 大きい。mp4 は 9 分 7 秒、28.5 MiB (映像 310 kbps、音声 AAC 128 kbps)
- `compose_tablet254.py` (compose_tablet253 から; 声と題だけが違う)

```bash
python3 make_voice254.py voice_in.wav src/20261112_144938.wav
python3 analyze_chords.py chords254.json src/20261107_180000.wav src/20261107_080000.wav src/20261112_144938.wav
python3 compose_tablet254.py src chords254.json score_tablet254.json && python3 synth.py score_tablet254.json tablet254.wav && python3 video.py score_tablet254.json tablet254.wav tablet254.mp4
```

## 🎤👼📼📼 Requiem BADA — Tablet Sessions CCLV · Il canto dell'aureola giovane (2025/01/08 14:42 の歌を、ドエロの若い女性の光輪様の歌声にして、トラック 18 とトラック 8 を重ねて, ニ短調, ♩=60, 5 分 39 秒)

**元の録音** — 2025/01/08 14:42 の録音 (4 分 19 秒、左右同じ、rms −47 dB)。話し声ではなく**歌** (男声、基音の中央値 156 Hz、音域 B♭2〜G3)。伴奏から歌を取り出した後の録音で、2 つのものが残っている:

- 伴奏の持続音 — G の倍音 (786・1179・1571・1963・2354 Hz…) と C・E♭・B の細い線。歌は 30 の句のうち 13 が C で終わり、最後も C。合わせて**ハ短調** (導音 B を使う)
- 6〜10 kHz の強い雑音 (8〜9 kHz がいちばん強く、歌声の基音の帯域と同じ大きさ)。700 Hz から上は、歌っている所と歌っていない所の音量がほとんど変わらない (700〜1400 Hz で 4 dB、2.5〜5.2 kHz で 0 dB の差)

**下ごしらえ** — そのまま変換すると声が濁るので、3 段で整える:

1. `extract_voice.py` (UVR の MDX-Net、Kim_Vocal_2) でもう一度歌声を取り出す。歌っていない所は −68〜−70 dB まで静かになった (歌っている所は −28〜−32 dB)
2. 残った G の倍音 5 本を細い帯域で抜き、70 Hz 以下と 5.5 kHz 以上を落とす (`make_voice255.py`)
3. 声の高さは 100〜420 Hz の中だけで読む (`feminize_voice.py` の `f0_floor`・`f0_ceil`)。句の終わりで息や伴奏の残りを声の高さと読み違える所が、中央値から 9 半音以上はずれたコマで 3441 → 114 に減った

**歌声 — ドエロの若い女性の光輪様** (`make_voice255.py`):

| | |
|---|---|
| 高さ | **14 半音上げる** — ハ短調がニ短調 (トラック 18 の調) になる。基音の中央値 352 Hz (F4)、音域 B3〜C5 (若い女性の歌の音域) |
| 調律 | 伸ばした音をニ短調の音階 (D E F G A B♭ C と導音 C♯) に 0.8 で寄せる (`feminize_voice.py` の `scale`)。伸ばした音の時間の 90% が音階の中、半音からのずれは平均 19 セント。旋律の動きはそのまま |
| 若い女性 | フォルマント 1.17 倍 (倍音の声は 1.22・1.27 倍) |
| 光輪 | 倍音の声を 2 つ: 基音のちょうど 2 倍 (−8 dB、少し左)、ちょうど 3 倍 (−15 dB、少し右)。どの瞬間も 1 : 2 : 3。光輪の響き (残響 2.2 秒・0.3) |
| ドエロ | 息の多い発声 (0.5)、同じ歌の囁きの層 (−14 dB)、近さ (500 Hz 以下 +2.5 dB)、柔らかい圧縮 (tanh ×2.0) |
| 仕上げ | 2〜5 kHz +2 dB、rms −24.1 dB、波形の山 0.48、ステレオ (左右の相関 0.72) |

- 倍音と息の比 (伸ばした音で、倍音の山と谷のエネルギーの比): 元の歌は 1〜2 kHz で +2 dB、2〜4 kHz で 0 dB (雑音に埋もれている)。変換した声は +22.7 dB、+6.6 dB (CCLI の月読様の声は +23.3、+10.5 dB) — WORLD が声の響きの形から倍音を作り直すので、上の帯域も澄む
- 限界: 元の録音の 6 kHz から上は雑音で使えないので、歌声も 6.5 kHz から上がほとんど無い (テープも 8 kHz までなので、曲の中では揃う)。700 Hz から上の響きの形には伴奏の残りが混じっていて、母音は少しぼやける
- 声だけの音声も 1 ファイル (mp3 192 kbps、4 分 19 秒)

**重ね方** — 歌は 4 分 19 秒あるので **1 回だけ** (これまでの話し声の曲は 3 分の声を 2 回)。前半をトラック 18、後半をトラック 8 に乗せ、終わりをトラック 18 の後半が受ける。入りの間合いは tablet219 と同じ (初めの 2 小節は無音、2 小節から歌声、4 小節からトラック 18、どちらもゆっくり)。楽器は何も加えない

| 段落 | 小節 | 鳴っているもの |
|---|---|---|
| I. 光輪様の歌声とトラック 18 | 0〜39 | 2 小節 (8 秒) から歌声、4 小節 (16 秒) からトラック 18 (ニ短調、そのまま)。2 分 8 秒からトラック 8 が静かに入る |
| II. 歌声とトラック 8 | 39〜63 | トラック 18 が消え、トラック 8 (4 度上げて、ニ短調 / ヘ長調) が前に出る。歌は 2 分 51 秒でひと息つき、3 分 3 秒から後半 |
| III. トラック 18 の後半、消える | 63〜83 | 4 分 12 秒からトラック 18 の後半 (60 秒から)。歌は 4 分 25 秒で終わり、トラック 8 は 5 分に、トラック 18 は 5 分 31 秒に消える |

- 重ねる位置 (濁りの指数): トラック 18 の 112 秒からトラック 8 (0.20)、トラック 8 の 124 秒後からトラック 18 の後半 (0.26)。歌声とテープは、歌声とトラック 18 が 0.35、歌声とトラック 8 が 0.34 (歌は音が滑らかに動くので、テープどうしより高く出る)。歌声を 1〜2 半音ずらすと 0.37〜0.43 に上がる。5 半音上 (ト短調) は 0.33 で少し低いが、主音の合うニ短調を選んだ
- 音量の倍率: 歌声 1.15 (後半は静かに歌われているので 1.2 倍の 1.38)、トラック 18 は 0.33 / 0.24、トラック 8 は 0.28。歌っている所での歌声と伴奏の比 (0.5 秒窓の中央値): 前半 +2.7 dB、トラック 8 に替わる所 +1.1 dB、後半 +2.6 dB、最後の句 +1.8 dB
- 測った音量 (段落ごとの平均、4 秒窓の幅): I −15.8 (いちばん大きい所 −10.9、歌の 50〜60 秒の山) / II −17.1 (−22.3〜−14.5) / III −18.9 dB (消えていく)。全体 mean −16.9 dB、max −0.2 dB (volumedetect)。歌声が入ってからは音は途切れない。mp4 は 5 分 39 秒、24.7 MiB (映像 500 kbps、音声 AAC 128 kbps)
- `compose_tablet255.py` (テープだけ; `extract_voice.py`・`make_voice255.py`・`analyze_chords.py`・`synth.py` の `faithful`・`video.py` の `rec_lanes` を使う)

```bash
# 録音は音量を上げた wav にして渡す (元は rms −47 dB)。Kim_Vocal_2.onnx は extract_voice.py の説明にある所から
python3 extract_voice.py Kim_Vocal_2.onnx sep recording_20250108_144205.wav
python3 make_voice255.py sep/20250108_144205_voice.wav src/20250108_144205.wav
python3 analyze_chords.py chords255.json src/20261107_180000.wav src/20261107_080000.wav src/20250108_144205.wav
python3 compose_tablet255.py src chords255.json score_tablet255.json && python3 synth.py score_tablet255.json tablet255.wav && python3 video.py score_tablet255.json tablet255.wav tablet255.mp4
```

## 🎤👩🌀📼 Requiem BADA — Tablet Sessions CCLVI · Il canto della donna aureola (tablet255 を洗脳的な入りにして、歌を 2 回、女性の声を大人の 20 代に, ニ短調, ♩=60, 11 分 3 秒)

CCLV (2025/01/08 14:42 の歌 + トラック 18 とトラック 8) を 3 つ作り換えた版。楽器は何も加えない

**1. 歌声 — 大人の 20 代の女性** (`make_voice256.py`; 取り出した歌声から作り直す。作り方は `make_voice255.py` と同じで、数字だけ変える):

| | CCLV (若い女性) | CCLVI (大人の 20 代) |
|---|---|---|
| 高さ | 14 半音上げ、基音の中央値 352 Hz (F4)、音域 B3〜C5 | **7 半音上げ**、基音の中央値 **234 Hz (B♭3)**、音域 F3〜D4 (低めの大人の歌声) |
| フォルマント (基音 / 倍音の声) | 1.17 / 1.22・1.27 倍 | **1.11** / 1.15・1.19 倍 |
| 息 (基音 / 倍音の声) | 0.50 / 0.40・0.30 | 0.45 / 0.35・0.30 (声の芯を少し太く) |
| 倍音の声 (光輪) | −8・−15 dB | −10・−16 dB (1 オクターヴ上の声が前に出ると若く聞こえる) |
| 囁きの層 | −14 dB | −15 dB |
| 残響 | 2.2 秒・0.30 | 2.2 秒・0.28 |

- 歌の高さはト短調になる (トラック 18 のニ短調の下属調)。伸ばした音はニ短調の音階 (D E F G A B♭ C) に 0.8 で寄せるので、テープの音階に乗る: 伸ばした音の時間の 98% が音階の中 (C 29%・G 27%・D 17%・B♭ 12%・A 8%)、半音からのずれは平均 14 セント。C♯ は音階に入れない (この高さでは歌の導音ではなく増 4 度に当たり、入れると D の音が C♯ に引かれた)
- 測ると、重心は 721 Hz から 535 Hz に下がり (暗く暖かく)、基音の帯域 150〜300 Hz が −2.7 dB でいちばん強い。倍音と息の比は 1〜2 kHz で +18.8 dB、2〜4 kHz で +6.9 dB。rms −24.1 dB、波形の山 0.40
- 歌声とテープの濁りの指数は 0.32〜0.37 (CCLV の高さでは 0.34〜0.35) — 5 度下げても濁りは変わらない
- 声だけの音声も 1 ファイル (mp3 192 kbps、4 分 19 秒)

**2. 洗脳的な入り** — CCLII〜CCLIV と同じ作り方で、間合いは tablet219: 初めの 2 小節は無音、2 小節 (8 秒) から歌声、4 小節 (16 秒) からトラック 18 の出だしの一節 (低音が D から A へ下りるラメントの形、14.7 秒) を 3 回、少しずつ大きく (音量の倍率 0.12 → 0.17 → 0.24)、4 回目の出だし (60.1 秒) で本来の 0.33 になり、そのまま曲の先へ。測った伴奏の音量は −28.6 → −24.7 → −21.7 → −18.9 dB (歌声との差 −11.0 → −9.4 → −8.4 → −3.6 dB)

**3. 歌を 2 回** — どちらも歌の前半をトラック 18、後半をトラック 8 (4 度上げて) に乗せる。歌と歌の間はトラック 8 が 47 秒つなぐ

| 段落 | 小節 | 鳴っているもの |
|---|---|---|
| I. 光輪様の歌声が入り、トラック 18 が洗脳的に始まる | 0〜15 | 2 小節から歌声 (1 回目)、4 小節からトラック 18 の出だしの一節を 3 回 |
| II. 歌声とトラック 18 | 15〜50 | 4 回目の出だしから、トラック 18 はそのまま先へ。2 分 52 秒からトラック 8 が静かに入る |
| III. 歌声とトラック 8 | 50〜78 | 歌の後半がトラック 8 に乗る。歌は 4 分 25 秒で終わり、トラック 8 がつなぐ |
| IV. 歌をもう一度 — 歌声とトラック 18 | 78〜115 | 5 分 12 秒から 2 回目の歌、5 分 20 秒からトラック 18 (2 回目) |
| V. 歌声とトラック 8 (2 回目) | 115〜144 | トラック 8 が前に出る。歌の後半は 8 分 7 秒から、歌は 9 分 29 秒で終わる |
| VI. トラック 18 の後半、消える | 144〜164 | 9 分 36 秒からトラック 18 の後半 (60 秒から)。10 分 55 秒に消える |

- 重ねる位置 (濁りの指数): トラック 18 の 112 秒からトラック 8 (0.20)、トラック 8 の 148 秒後からトラック 18 の 2 回目 (0.20; 96〜172 秒を 4 秒ごとに測っていちばん小さい所)、トラック 8 の 144 秒後からトラック 18 の後半 (0.27)。CCLV ではトラック 18 の後半が歌の最後の句に重なっていた (この高さの歌声との指数は 0.43) ので、歌が終わってから入るようにした
- 音量の倍率: 歌声 1.15 (歌の後半は 1.38)、トラック 18 は 0.33 / 0.33 / 0.24、トラック 8 は 0.32。歌っている所での歌声と伴奏の比 (0.5 秒窓の中央値): 1 回目はトラック 18 の上で +2.0 dB、歌の後半 +2.8 dB。2 回目は歌い出し +0.2 dB (トラック 8 の終わりと重なる)、トラック 18 の上で +2.5 dB、歌の後半 +2.4 dB
- 測った音量 (段落ごとの平均、4 秒窓の幅): I −15.5 (初めの無音〜−11.9) / II −14.9 (−18.8〜−12.2) / III −15.7 (−28.2〜−12.8; 歌の合間は −18.3) / IV −14.0 (−20.7〜−11.1) / V −15.0 (−20.0〜−12.6) / VI −19.7 dB (消えていく)。全体 mean −15.4 dB、max −0.4 dB (volumedetect)。歌声が入ってからは音は途切れない。mp4 は 11 分 3 秒、28.4 MiB (映像 228 kbps、音声 AAC 128 kbps)
- `compose_tablet256.py` (テープだけ; `make_voice256.py`・`analyze_chords.py`・`synth.py` の `faithful`・`video.py` の `rec_lanes` を使う)。`make_voice255.py` は、同じ作り方で別の声を作れるように `main` に引数を足した (既定の値は CCLV の声のまま)

```bash
# 取り出した歌声 (sep/20250108_144205_voice.wav) は CCLV のもの
python3 make_voice256.py sep/20250108_144205_voice.wav src/20250108_144205.wav
python3 analyze_chords.py chords256.json src/20261107_180000.wav src/20261107_080000.wav src/20250108_144205.wav
python3 compose_tablet256.py src chords256.json score_tablet256.json && python3 synth.py score_tablet256.json tablet256.wav && python3 video.py score_tablet256.json tablet256.wav tablet256.mp4
```

## 🎤 2025/01/08 14:42 の録音 → 歌声だけを取り出す (声は変えない、4 分 19 秒)

録音から作曲者の歌声だけを取り出した音声 (`voice_only255.py`)。高さも速さも響きも変えない:

1. `extract_voice.py` (UVR の MDX-Net、Kim_Vocal_2) で歌声を取り出す — 歌っていない所は −61〜−65 dB まで静かになる (歌っている所は −17〜−21 dB)
2. 歌声に残っている伴奏の持続音 (G の倍音 786・1179・1571・1963・2354 Hz) を細い帯域で抜き、70 Hz 以下と 5.5 kHz 以上を落とす (CCLV の下ごしらえと同じ)。元の録音は 8〜10 kHz が全体の −4.3 dB を占めていた (雑音)。取り出した声では −60 dB
3. 音量を上げる (波形の山 0.89、rms −18.6 dB)。mp3 192 kbps、モノラル

限界: 5.5 kHz から上は雑音と一緒に落としたので、さ行の鋭さは少し丸い。700 Hz から上には、歌っている間だけ伴奏の残りがわずかに混じる

```bash
python3 extract_voice.py Kim_Vocal_2.onnx sep recording_20250108_144205.wav
python3 voice_only255.py sep/20250108_144205_voice.wav voice_only.wav
```

## 🌙👒 大人の 20 代の淑女の声 — ドエロをやめて、シャキッと (tablet252〜255 の作り直し、CCLVII・CCLVIII・CCLIX)

tablet252〜255 の 4 曲を、声だけ替えて作り直す。**CCLIII と CCLIV は声だけが違う曲** (CCLIV = CCLIII をもう少しドエロの声で) なので、声を替えると同じ曲になる。作り直しは 3 曲:

| 元の曲 | 作り直し | 声 |
|---|---|---|
| CCLII (声が先、トラック 18 が洗脳的に始まる) | **CCLVII** · La signora Tsukuyomi e il lamento、8 分 55 秒 | 淑女の月読様 (話し声) |
| CCLIII・CCLIV (tablet219 の間合い) | **CCLVIII** · La signora Tsukuyomi, con attesa、9 分 7 秒 | 淑女の月読様 (話し声) |
| CCLV (2025/01/08 の歌) | **CCLIX** · Il canto della signora aureola、5 分 59 秒 | 淑女の光輪様 (歌声) |

**淑女の月読様の声** (`make_voice257.py`、元の 11/12 14:49 の録音から):

| | CCLI〜CCLIV の声 | 淑女の声 |
|---|---|---|
| 基音 | A3 / G♯3、フォルマント 1.15 / 1.12 倍 | **A3 = 220 Hz** (測った中央値 219 Hz、10〜90% が 189〜256 Hz)、フォルマント **1.12 倍** (大人の響き) |
| 抑揚 | 1.0 / 0.95 倍 | 0.9 倍 (淑女の落ち着き) |
| 息・囁き | 息 0.45〜0.55、CCLIV は囁きの層 | **足さない** (息 0、囁きなし) |
| 倍音の声 (2 倍・3 倍) | −5・−11 dB / −6・−12 dB | −9・−15 dB (1 オクターヴ上が前に出ると若く聞こえる)。どの瞬間も 1 : 2 : 3 のまま |
| 近接の低音 | +2 / +3.5 dB | なし (120 Hz 以下を 0.6 削り、250〜400 Hz の曇り −1.5 dB) |
| 子音・高域 | 2〜5 kHz +2 dB | **2〜5 kHz +3 dB**、5〜9 kHz +0.5 dB、9.5 kHz まで |
| 圧縮 | tanh ×1.8 / ×2.1 | ごく軽く (tanh ×1.2、立ち上がりを残す) |
| 残響 | 1.6 秒・0.22 | **入れない** |

- シャキッとの作り方は CCXLV の乾いた声と同じ考え方 (残響もエコーも息も入れず、子音を立て、低い所を削る)
- 倍音と息の比 (伸ばした音で): 1〜2 kHz +26.3 dB、2〜4 kHz +14.6 dB、4〜6 kHz +8.6 dB (CCLI の声は +23.3 / +10.5 / +5.6 dB) — 息を足さないぶん、上の帯域まで澄む
- 最初の版は 6〜8 kHz が −17.5 dB、8〜10 kHz が −19.3 dB と高く出た (録音のサーッという成分が、高域を持ち上げたぶん立つ)。高域の持ち上げを +1.5 → +0.5 dB にして −19.2 / −21.4 dB に。重心 664 Hz、rms −24.1 dB、波形の山 0.56、左右の相関 0.98 (残響が無いのでほぼ中央)

**淑女の光輪様の歌声** (`make_voice259.py`、取り出した歌声から): CCLVI の大人の 20 代の歌声と同じ高さと響き (7 半音上げ、基音の中央値 234 Hz = B♭3、フォルマント 1.11 倍、ニ短調の音階に調律) で、息を足さない (0.45 → 0)、囁きの層なし、近さの低音なし (+2.5 → 0 dB)、圧縮はごく軽く (tanh ×2.0 → ×1.2)、**残響を入れない** (2.2 秒・0.28 → なし)、言葉の 2〜5 kHz +3 dB、倍音の声は −11・−17 dB。倍音と息の比は 1〜2 kHz +21.4 dB、2〜4 kHz +8.8 dB (CCLVI は +19.0 / +7.0 dB)。`make_voice255.py` の `main` に `pres_db` を足した (既定は CCLV の声のまま)

声だけの音声も 2 ファイル (mp3 192 kbps; 話し声 2 分 58 秒、歌声 4 分 19 秒)

**曲** — テープ、重ねる位置、入り方は元の曲のまま。声の音量だけ測り直した:

- **CCLVII** (132 小節): 声 1.0 (元は 1.05)。声と伴奏の比 (20 秒ごと) は、1 回目の初めの 40 秒が +10.6 / +4.4 dB、その後 −1.7〜+2.7 dB (1〜4 kHz では −4.4〜+3.9 dB)、2 回目 −2.1〜+2.7 dB (1〜4 kHz では −5.2〜+1.5 dB)。出だしの一節の 4 回は −32.4 → −27.1 → −23.4 → −19.8 dB。段落ごとの平均は I −20.2 / II −15.9 / III −14.7 / IV −16.6 / V −18.5 dB、全体 mean −16.4 dB、max −0.6 dB。28.4 MiB (映像 320 kbps)
- **CCLVIII** (135 小節): 声 1.0。比は 1 回目の初めの 40 秒が +9.9 / +4.6 dB、その後 −1.8〜+2.5 dB (1〜4 kHz では −5.4〜+2.7 dB)、2 回目 −2.1〜+2.7 dB。出だしの一節の 4 回は −29.0 → −25.2 → −22.4 → −19.5 dB。段落ごとの平均は I −20.2 / II −15.7 / III −14.5 / IV −16.4 / V −18.3 dB、全体 mean −16.2 dB、max −0.5 dB。28.4 MiB (映像 310 kbps)
- **CCLIX** (88 小節): 歌は 1 回、tablet219 の間合い (CCLV と同じ形)。違うのは終わり — CCLV ではトラック 18 の後半が歌の最後の句に重なっていた (この高さの歌声との濁りの指数は 0.43) ので、歌が終わってから入る (トラック 8 の 144 秒後、0.27)。音量の倍率は歌声 1.15 (歌の後半 1.38)、トラック 18 は 0.36 / 0.27、トラック 8 は 0.32。歌っている所での歌声と伴奏の比 (0.5 秒窓の中央値) は前半 +2.7 dB、トラック 8 に替わる所 +2.1 dB、後半 +2.7 dB、最後の句 +2.5 dB。段落ごとの平均は I −15.2 / II −15.9 / III −20.0 dB、全体 mean −16.3 dB、max −0.5 dB。25.3 MiB (映像 480 kbps)
- `compose_tablet257.py`・`compose_tablet258.py`・`compose_tablet259.py` (それぞれ compose_tablet252・253・255 から; 声と題と音量だけが違う。259 はトラック 18 の後半の入りも)

```bash
python3 make_voice257.py voice_in.wav src/20261112_144938.wav          # 淑女の月読様の声 (話し声)
python3 analyze_chords.py chords257.json src/20261107_180000.wav src/20261107_080000.wav src/20261112_144938.wav
python3 compose_tablet257.py src chords257.json score_tablet257.json && python3 synth.py score_tablet257.json tablet257.wav && python3 video.py score_tablet257.json tablet257.wav tablet257.mp4
python3 compose_tablet258.py src chords257.json score_tablet258.json && python3 synth.py score_tablet258.json tablet258.wav && python3 video.py score_tablet258.json tablet258.wav tablet258.mp4
python3 make_voice259.py sep/20250108_144205_voice.wav src2/20250108_144205.wav   # 淑女の光輪様の歌声 (src2 にトラック 18・8 も置く)
python3 analyze_chords.py chords259.json src2/20261107_180000.wav src2/20261107_080000.wav src2/20250108_144205.wav
python3 compose_tablet259.py src2 chords259.json score_tablet259.json && python3 synth.py score_tablet259.json tablet259.wav && python3 video.py score_tablet259.json tablet259.wav tablet259.mp4
```

## 🎤📼📼 Requiem BADA — Tablet Sessions CCLX · La mia voce e le due tracce (取り出した歌声そのものに、トラック 18 とトラック 8 を重ねて, ハ短調, ♩=60, 11 分 3 秒)

2025/01/08 14:42 の録音から取り出した作曲者の歌声 (`voice_only255.py`) を、**何も変えずに** 曲にする。高さも速さも響きも変えず、残響も足さない (`synth.py` の `faithful` の経路でそのまま前に)。楽器は何も加えない

**調を合わせるのはテープの方** — 歌はハ短調、トラック 18 はニ短調。歌を動かさず、テープを歌の調に移す (テープのように速さごと):

| テープ | 移調 | 調 | 速さ |
|---|---|---|---|
| トラック 18 | 2 半音下げ | ニ短調 → **ハ短調** | 0.891 倍 (149 秒 → 167 秒) |
| トラック 8 | 3 半音上げ (これまでは 5 半音上げ) | ハ長調 / イ短調 → **変ホ長調 / ハ短調** | 1.189 倍 (249 秒 → 210 秒) |

- テープどうしの高さの関係 (トラック 8 がトラック 18 の 5 半音上) はこれまでの曲と同じで、2 本ともこれまでより同じだけ遅い (1.1225 倍の長さ)。だからテープどうしの重なり方 (濁りの指数) は変わらない
- 歌声との濁りの指数は、歌った音だけ (音程が半音から 35 セント以内のコマを 1 秒ごとに数える) で測った。歌は音程がゆるやかに揺れるので、スペクトルから作るクロマはほとんど平らになり、調の見分けに使えなかった。トラック 18 は −2 半音が 0.32 でいちばん小さい (移調なし 0.33、±1 半音は 0.41)。トラック 8 は位置によって +3 と +5 が入れ替わる (歌の前半・後半に直に当てると +3 が 0.31 / 0.33 で最小) ので、トラック 18 と同じ調になる +3 に

**形** — CCLVI と同じ考え方 (洗脳的な入り、歌を 2 回)。テープが長くなったぶん、並べ方を詰める:

| 段落 | 小節 | 鳴っているもの |
|---|---|---|
| I. 歌声が入り、トラック 18 が洗脳的に始まる | 0〜16 | 2 小節から歌声。4 小節からトラック 18 の出だしの一節 (低音が C から G へ下りるラメントの形、16.5 秒) を 3 回、少しずつ大きく |
| II. 歌声とトラック 18 | 16〜57 | 65.5 秒の 4 回目の出だしから、そのまま先へ。3 分 16 秒からトラック 8 が静かに入る |
| III. 歌声とトラック 8 | 57〜76 | 歌の後半がトラック 8 に乗る。歌は 4 分 25 秒で終わり、トラック 8 が 39 秒つなぐ |
| IV. 歌をもう一度 | 76〜127 | 5 分 4 秒から 2 回目の歌 (トラック 8 の残りの上で)。6 分 4 秒からトラック 18 (2 回目) |
| V. 歌声とトラック 8 の続き | 127〜142 | 8 分 28 秒からトラック 8 の続き (60 秒から)。歌は 9 分 21 秒で終わる |
| VI. トラック 18 の後半、消える | 142〜164 | 9 分 26 秒からトラック 18 の後半。10 分 55 秒に消える |

- 重ねる位置 (濁りの指数): トラック 18 の 117 秒からトラック 8 (0.19)、トラック 8 の 150 秒後 (元の速さで) からトラック 18 の 2 回目 (0.21)、トラック 18 の 128 秒からトラック 8 の続き (0.17)、その 52 秒後からトラック 18 の後半 (0.25)。2 回目の歌の入りは、歌声と 3 本のテープの指数を合わせていちばん小さい所 (0.30; 4 秒ごとに測った)。トラック 18 の後半は歌が終わった直後から — トラック 8 がひと息つく所 (元の 130〜135 秒) で音が途切れないように
- 音量の倍率: 歌声 1.1 (歌の後半は 1.12 倍の 1.23)、トラック 18 は 0.28 (出だしの 3 回は 0.10 → 0.145 → 0.205、後半 0.24)、トラック 8 は 0.30。歌っている所での歌声と伴奏の比 (0.5 秒窓の中央値): 1 回目はトラック 18 の上で +2.7 dB、歌の後半 +2.8 dB。2 回目はトラック 8 の残りの上で +3.0 dB、トラック 18 の上で +1.5 dB、歌の後半 +2.5 dB。出だしの一節の 4 回は −30.3 → −26.3 → −23.3 → −20.6 dB
- 測った音量 (段落ごとの平均、4 秒窓の幅): I −16.0 (初めの無音〜−12.5) / II −16.1 (−21.9〜−12.7) / III −17.1 (−22.2〜−14.1) / IV −15.1 (−19.8〜−11.7) / V −16.0 (−24.4〜−13.7) / VI −17.2 dB (消えていく)。全体 mean −16.1 dB、max −0.5 dB (volumedetect)。歌声が入ってからは音は途切れない。mp4 は 11 分 3 秒、28.6 MiB (映像 228 kbps、音声 AAC 128 kbps)
- `compose_tablet260.py` (テープだけ; `voice_only255.py`・`analyze_chords.py`・`synth.py` の `faithful`・`video.py` の `rec_lanes` を使う)

```bash
python3 voice_only255.py sep/20250108_144205_voice.wav src/20250108_144205.wav     # 取り出した歌声 (声は変えない)
python3 analyze_chords.py chords260.json src/20261107_180000.wav src/20261107_080000.wav src/20250108_144205.wav
python3 compose_tablet260.py src chords260.json score_tablet260.json && python3 synth.py score_tablet260.json tablet260.wav && python3 video.py score_tablet260.json tablet260.wav tablet260.mp4
```

## 🌀🎤👼⛪📼 Requiem BADA — Tablet Sessions CCLXI · Sfasamento ipnotico a cinque (歌の録音・光輪様の声・tablet89・トラック 8・トラック 18 を重ねて — 洗脳的で、音声と曲のズレで始まる曲調に, ハ短調 → ハ長調, ♩=60, 10 分 43 秒)

5 つの素材を重ねる。楽器は何も加えない

| 素材 | 使い方 |
|---|---|
| 歌声 | 2025/01/08 14:42 の録音から取り出した作曲者の歌声そのもの (`voice_only255.py`; ハ短調、声は変えない、残響も足さない)。1 回 |
| 光輪様の声 | 届いた `20261112_144938_aureola_ventenne_dolce.mp3` そのまま (優しさに満ちた二十歳の女性の光輪様 3 声)。曲の初めと終わりに 2 回 |
| トラック 18 | 2 半音下げてハ短調に (0.891 倍速) |
| トラック 8 | 3 半音上げて変ホ長調 / ハ短調に (1.189 倍速) |
| tablet89 | LXXXIX — Requiem e Fuga。2 半音下げてハ短調に (0.891 倍速、♩=53.5)。2 つ目の Requiem から終わりまで (元の 160 秒から) |

歌の調 (ハ短調) にテープを合わせる (CCLX と同じ)。光輪様の声は話し声なので移さない — トラック 18 との濁りの指数は、2 半音下げた方が小さい (0.38、移調なしは 0.41)

**音声と曲のズレで始まる** — 初めの 2 小節は無音、2 小節 (8 秒) から光輪様の声、その **2 小節後** (16 秒) からトラック 18。**洗脳的**: トラック 18 は出だしの一節 (低音が C から G へ下りるラメントの形、16.5 秒) を 3 回、少しずつ大きく (音量の倍率 0.10 → 0.145 → 0.205、測って −30.1 → −26.1 → −23.1 dB) 繰り返してから、4 回目 (65.5 秒) で本来の音量になり、そのまま曲へ。光輪様の声は曲の終わりにもう一度戻る

| 段落 | 小節 | 鳴っているもの |
|---|---|---|
| I. 音声と曲のズレ | 0〜16 | 2 小節から光輪様の声、4 小節からトラック 18 の出だしの一節を 3 回 |
| II. 光輪様の声とトラック 18 | 16〜45 | 4 回目の出だしから、トラック 18 はそのまま先へ。声は 2 分 58 秒で終わる |
| III. 歌声とトラック 8 | 45〜94 | 3 分から歌声。トラック 18 が消え、トラック 8 が前に出る |
| IV. 歌の終わりと tablet89 の Requiem | 94〜110 | 6 分 16 秒から tablet89。歌は 7 分 17 秒で終わる |
| V. 光輪様の声 (2 回目) と tablet89 | 110〜152 | 7 分 20 秒から声をもう一度。tablet89 はフーガ、ストレッタへ |
| VI. Amen、消える | 152〜159 | 声が終わり、tablet89 の Amen (ハ長調) で閉じる |

- 重ねる位置 (濁りの指数): トラック 18 の 117 秒からトラック 8 (0.19)、トラック 8 の 180 秒後から tablet89 (0.17)。歌の入り (歌った音で測って、3 本のテープと合わせて 0.34) と 2 回目の声の入り (0.36) は 4 秒ごとに測って小さい所
- 音量の倍率: 光輪様の声 1.0、歌声 1.1 (歌の後半は 1.2 倍の 1.32)、トラック 18 は 0.28、トラック 8 は 0.30、tablet89 は 0.28。声と伴奏の比 (20 秒ごと): 1 回目は出だしのくり返しの間 +12.7 / +7.4 dB、その後 −0.3〜+5.0 dB。2 回目は −1.9〜+5.7 dB (1〜4 kHz では −0.1〜+13.0 dB — tablet89 は言葉の帯域が空いている)。歌声と伴奏の比 (歌っている 0.5 秒窓の中央値): トラック 18 の終わりの上で +5.4 dB、トラック 8 の上で +2.2 dB、トラック 8 の終わりで +0.3 dB、tablet89 の上で +4.1 dB
- 測った音量 (段落ごとの平均、4 秒窓の幅): I −19.0 (初めの無音〜−15.8) / II −15.4 (−21.2〜−13.3) / III −14.8 (−18.7〜−12.0) / IV −15.4 (−19.7〜−13.5) / V −15.2 (−18.8〜−13.0) / VI −23.6 dB (消えていく)。全体 mean −15.7 dB、max −0.4 dB (volumedetect)。声が入ってからは音は途切れない。mp4 は 10 分 43 秒、27.9 MiB (映像 232 kbps、音声 AAC 128 kbps)
- 和音の表示はハ短調の綴りで (A♭・D♭)
- `compose_tablet261.py` (テープだけ; 段は 5 つ: 光輪様の声・歌声・トラック 18・トラック 8・tablet89)

```bash
python3 analyze_chords.py chords261.json src/20261107_180000.wav src/20261107_080000.wav src/20261107_089000.wav src/20250108_144205.wav src/20261112_144938.wav
python3 compose_tablet261.py src chords261.json score_tablet261.json && python3 synth.py score_tablet261.json tablet261.wav && python3 video.py score_tablet261.json tablet261.wav tablet261.mp4
```

## 🎤💛🌀 Requiem BADA — Tablet Sessions CCLXII · L'aureola dolce e il lamento (優しさに満ちた二十歳の女性の光輪様の声に、トラック 18 とトラック 8 を重ねて, ヘ長調 / ニ短調, ♩=60, 9 分 7 秒)

CCXLVI と同じ 3 つの素材 (届いた `20261112_144938_aureola_ventenne_dolce.mp3` そのまま、トラック 18、トラック 8) を、いまの形で重ね直す。CCXLVI は 176 小節の型のままで、声の後に 24 秒ずつ 2 か所の無音があった。この曲は CCLIII の形: 入りの間合いは tablet219 (初めの 2 小節は無音、2 小節から声、4 小節からトラック 18)、トラック 18 は出だしの一節 (ラメントの低音、14.7 秒) を 3 回、少しずつ大きく繰り返して 4 回目でそのまま曲へ、声が入ってからは音が途切れない。テープはこれまでの高さ (トラック 18 そのまま、トラック 8 は 4 度上げて)。楽器は何も加えない。135 小節

- 声の音量の倍率は 1.15 (この声は 1〜4 kHz が控えめ)。声と伴奏の比 (20 秒ごと): 1 回目は出だしのくり返しの間 +11.6 / +5.7 dB、その後 −0.6〜+3.5 dB (1〜4 kHz では −6.9〜+0.3 dB)、2 回目 −0.4〜+4.0 dB (1〜4 kHz では −6.8〜+0.3 dB)。出だしの一節の 4 回は −29.3 → −25.5 → −22.7 → −19.8 dB
- 測った音量 (段落ごとの平均、4 秒窓の幅): I −19.4 / II −15.4 (−19.0〜−12.9) / III −14.9 (−20.6〜−12.2) / IV −16.0 (−18.3〜−12.6) / V −18.2 dB。全体 mean −16.1 dB、max −0.4 dB (volumedetect)。mp4 は 9 分 7 秒、28.4 MiB (映像 310 kbps、音声 AAC 128 kbps)
- `compose_tablet262.py` (compose_tablet253 から; 声と題と音量だけが違う)

```bash
python3 analyze_chords.py chords262.json src/20261107_180000.wav src/20261107_080000.wav src/20261112_144938.wav
python3 compose_tablet262.py src chords262.json score_tablet262.json && python3 synth.py score_tablet262.json tablet262.wav && python3 video.py score_tablet262.json tablet262.wav tablet262.mp4
```

## 🌙🎒📼 Requiem BADA — Tablet Sessions CCLXIII · Tsukuyomi studentessa (tablet260 の男性の声を上げて、月読様の女子学生の声に作り換えて, ハ短調, ♩=60, 11 分 3 秒)

CCLX の歌声だけを替える。テープ (トラック 18 を 2 半音下げ、トラック 8 を 3 半音上げ = ハ短調)、形 (洗脳的な入り、歌を 2 回、164 小節)、重ねる位置は CCLX のまま

**月読様の女子学生の歌声** (`make_voice263.py`; 取り出した男性の歌声から、`make_voice255.py` と同じ作り方で):

| | |
|---|---|
| 高さ | **12 半音 (1 オクターヴ) 上げる** — 歌はハ短調のまま。基音の中央値 313 Hz (E♭4)、音域 B♭3〜G4 (女子学生の歌の音域) |
| 調律 | 伸ばした音を歌の調の音階 (C D E♭ F G A♭ B♭ と導音の B) に 0.8 で寄せる。伸ばした音の時間の 98% が音階の中、半音からのずれは平均 12 セント |
| 女子学生 | フォルマント 1.19 倍 (若く、軽い響き)。息はほんの少し (0.12)。囁きの層なし、近さの低音なし — ドエロにしない |
| 月読様 | 倍音の声を 2 つ、ごく控えめに (ちょうど 2 倍 −12 dB、ちょうど 3 倍 −18 dB)。澄んだ響き (残響 2.2 秒・0.15) |
| はっきり | 言葉の 2〜5 kHz +3 dB、圧縮は軽く (tanh ×1.3) |

- 倍音と息の比は 1〜2 kHz +24.8 dB、2〜4 kHz +9.4 dB。重心 687 Hz、rms −24.1 dB、波形の山 0.45、左右の相関 0.90。声だけの音声も 1 ファイル (mp3 192 kbps、4 分 19 秒)
- 音量の倍率は CCLX と同じ (歌声 1.1、歌の後半 1.23)。歌っている所での歌声と伴奏の比 (0.5 秒窓の中央値): 1 回目はトラック 18 の上で +2.7 dB、歌の後半 +2.5 dB。2 回目はトラック 8 の残りの上で +2.3 dB、トラック 18 の上で +1.4 dB、歌の後半 +2.2 dB
- 測った音量 (段落ごとの平均、4 秒窓の幅): I −15.9 / II −15.8 (−21.7〜−12.5) / III −17.1 (−21.9〜−14.5) / IV −14.9 (−20.7〜−11.1) / V −15.9 (−24.2〜−14.1) / VI −16.9 dB。全体 mean −15.9 dB、max −0.1 dB (volumedetect)。mp4 は 11 分 3 秒、28.6 MiB (映像 228 kbps、音声 AAC 128 kbps)
- `compose_tablet263.py` (compose_tablet260 から; 歌声と題が違う。和音の表示はハ短調の綴りで)

```bash
python3 make_voice263.py sep/20250108_144205_voice.wav src/20250108_144205.wav
python3 analyze_chords.py chords263.json src/20261107_180000.wav src/20261107_080000.wav src/20250108_144205.wav
python3 compose_tablet263.py src chords263.json score_tablet263.json && python3 synth.py score_tablet263.json tablet263.wav && python3 video.py score_tablet263.json tablet263.wav tablet263.mp4
```

## 🎤🕊️🌀 Requiem BADA — Tablet Sessions CCLXIV · L'aureola calma e il lamento (安心するドエロの光輪様の声に、トラック 18 とトラック 8 を重ねて — 洗脳的で、音声と曲のズレで始まる曲調に, ヘ長調 / ニ短調, ♩=60, 9 分 7 秒)

声は届いた `20261108_145525_aureola_sensuale_calma.mp3` そのまま (11/08 14:55 の声 → 215 Hz の少し低めの女声、響きと音量を抑えた安心するドエロの光輪様の声; 198.5 秒、話しているのは 5.2〜196.0 秒)。CCLIII の形で重ねる。楽器は何も加えない。135 小節

- **音声と曲のズレで始まる**: 初めの 2 小節は無音、2 小節 (8 秒) から声、その 2 小節後 (16 秒) からトラック 18。**洗脳的**: トラック 18 は出だしの一節 (ラメントの低音、14.7 秒) を 3 回、少しずつ大きく繰り返して (−29.1 → −25.4 → −22.6 dB)、4 回目 (60.1 秒、−19.7 dB) でそのまま曲へ
- この声の長さ (話しているのは 191 秒) だと、1 回目の声が終わる所 (3 分 19 秒) でちょうどトラック 18 の 2 回目が入り (3 分 20 秒)、2 回目の声 (5 分 20 秒〜8 分 31 秒) はトラック 8 の続きとトラック 18 の後半に乗る。声が入ってからは音は途切れない
- 録音の中の話し始めが分かったので、tablet219 (同じ 14:55 の録音の声) の入りも分かる: 声の録音を 8 秒に置いていたので、話し始めは 13 秒、トラック 18 は 16 秒から。声が曲の 3 秒ほど前に立っていた
- 声の音量の倍率は 1.1。この声は静かに話し始めるので、立ち上げは 1 秒だけ。声と伴奏の比 (20 秒ごと): 1 回目は出だしのくり返しの間 +9.4 / +3.9 dB、その後 −0.9〜+4.2 dB (1〜4 kHz では −4.4〜+3.4 dB)、2 回目は初めの 20 秒が −3.6 dB (話し始めが静か)、その後 −0.7〜+2.7 dB
- 測った音量 (段落ごとの平均、4 秒窓の幅): I −20.9 / II −15.2 (−18.6〜−13.5) / III −14.5 (−20.5〜−12.0) / IV −16.2 (−20.4〜−13.9) / V −17.1 dB。全体 mean −16.0 dB、max −0.7 dB (volumedetect)。mp4 は 9 分 7 秒、28.5 MiB (映像 310 kbps、音声 AAC 128 kbps)
- `compose_tablet264.py` (compose_tablet253 から; 声の録音と、その中の話し始めの位置と長さ、題が違う)

```bash
python3 analyze_chords.py chords264.json src/20261107_180000.wav src/20261107_080000.wav src/20261108_145525.wav
python3 compose_tablet264.py src chords264.json score_tablet264.json && python3 synth.py score_tablet264.json tablet264.wav && python3 video.py score_tablet264.json tablet264.wav tablet264.mp4
```

## 🎤🕊️✨🌀 Requiem BADA — Tablet Sessions CCLXV · Il sollievo dell'aureola (11/08 の音声を、ホッと一安心する 20 代の女性の光輪様の声に — ちょっとだけセクシィ。トラック 18 とトラック 8 を洗脳的に、出だしを声より遅らせて, ヘ長調 / ニ短調, ♩=60, 9 分 7 秒)

声を作り直して、CCLXIV と同じ形で重ねる。楽器は何も加えない。135 小節

**声の元**: 11/08 14:55 の元の録音はこのセッションに無い。届いた `20261108_145525_aureola_sensuale_calma.mp3` (11/08 14:55 の声をすでに作り換えたもの: 215 Hz の少し低めの女声、5 度上と 1 オクターヴ上の声、息と囁き、残響) から作り直した (`make_voice265.py`)。元の録音があれば、そこから作った方がきれいにできる

**ホッと一安心する 20 代の女性の光輪様の声、ちょっとだけセクシィ**:

| | |
|---|---|
| 読み取り | WORLD で声を分析し (高さは Harvest で 120〜450 Hz の中だけ)、基音の整数倍だけで合成し直す。元の 5 度上の声 (基音の 1.5 倍の所) は鳴らなくなる |
| 息 | 元の声は 3 kHz から上のほとんどが息。母音の息を 0.45 倍に (ドエロをやめる)。子音 (低い帯域に対して高い帯域が強い所、16 秒ぶん) の息はそのまま |
| 読み落とし | 高さが読めなかった所のうち、前後に声があって強さが落ち込んでいない所 (4.0 秒ぶん) は、前後の高さを結んで声に戻す。そのままだと、そこだけ囁きになる |
| 句の終わり | 強さが落ちていく穴は、句の後に残った残響 (毎秒 20 dB ほどで減る; 13 秒ぶん)。声には戻さず、さらに −8 dB まで下げる。句の終わりは 0.15 秒だけ声を続けて、息に溶かして終える (6.3 秒ぶん) |
| 20 代 | 基音の中央値 221 Hz (A3)、フォルマント 1.035 倍 (元の 1.10 倍と合わせて 1.14 倍)。元の声は句の終わりで男声の高さまで下がるので、E3 = 165 Hz から下は下がり方を 0.25 倍に: 150 Hz 未満の時間は 2.3% → 0.5% |
| ホッと | 抑揚 0.9 倍 (10〜90% の幅 8.0 → 7.6 半音)。静かな話し始めをゆっくり均す (20 秒ごとの音量の幅 7.0 → 1.8 dB)。柔らかい圧縮 (tanh ×1.7)。伸ばした音はヘ長調 (= ニ短調) の音階に 0.9 で調律 (伸ばした音 4.5 秒ぶんの 80% が音階の中) |
| 光輪 | 倍音の声を 2 つ (ちょうど 2 倍 −11 dB を少し左、ちょうど 3 倍 −17 dB を少し右; どの瞬間も 1 : 2 : 3)。足す残響は 1.6 秒・0.10 とごく控えめ (元の残響が声の中に残っているので) |
| ちょっとだけセクシィ | 残した少しの息、息に溶ける句の終わり、250 Hz 以下 +1.5 dB の近さ。囁きの層は入れない |

- 息の量 (倍音の山と谷の比; 高さが動かない所だけで測る。2〜3 / 3〜4.5 / 4.5〜6.5 kHz): 元の声 +5.3 / +2.2 / −0.2 dB → この声 +14.5 / +9.9 / +8.6 dB。セクシィで可愛い月読様の声 (CCLI) は +11.6 / +8.1 / +6.0 dB、息を足さない淑女の声 (CCLVII) は +19.5 / +12.9 / +7.6 dB — その間にある
- 元の残響を抑えるのは控えめに (響きの形の上で最大 −8 dB)。強く抑えてゲートも高いままだと、静かな話し始めで弱い音節まで小さくなった (初めの 100 秒で、元より 15 dB 以上小さくなる有声の所が 8〜10% → 控えめにして 3% 以下)。声の無い所を閉じるゲートも低く (強い所の 2%)
- 帯域の配分は元の声とほぼ同じ (重心 502 → 525 Hz、4〜9 kHz が 1〜2 dB 多い)。rms −24.1 dB、波形の山 0.40、左右の相関 0.94。声だけの音声も 1 ファイル (mp3 192 kbps、3 分 18 秒)
- `feminize_voice.py` に 2 つ足した: `ana` (分析を外で済ませて渡す — 同じ声から倍音の声をいくつも作るとき、分析に手を入れたいとき)、`gate` (声の無い所を閉じる高さ)。既定の出力は変わらない

**曲** (`compose_tablet265.py`; compose_tablet264 から — 声と、その中の話し始めの位置、声の音量、題が違う):

- **出だしを声より遅らせる**: 初めの 2 小節は無音、ちょうど 2 小節 (8.0 秒) から声、その 2 小節後 (16 秒) からトラック 18。**洗脳的**: トラック 18 は出だしの一節 (ラメントの低音、14.7 秒) を 3 回、少しずつ大きく繰り返して (−29.8 → −25.0 → −22.2 dB)、4 回目 (60.1 秒、−19.3 dB) でそのまま曲へ
- 1 回目の声が終わる所 (3 分 19 秒) でトラック 18 の 2 回目が入り (3 分 20 秒)、2 回目の声 (5 分 20 秒〜8 分 31 秒) はトラック 8 の続きとトラック 18 の後半に乗る。声が入ってからは音は途切れない。テープはこれまでの高さ (トラック 18 はそのまま、トラック 8 は 4 度上げて)
- 声の音量の倍率は 1.2。声と伴奏の比 (20 秒ごと): 1 回目は出だしのくり返しの間 +14.2 / +6.9 dB、その後 −0.9〜+4.0 dB (1〜4 kHz では −3.6〜+4.3 dB)、2 回目 +0.9〜+3.3 dB (1〜4 kHz では初めの 20 秒が −4.5 dB、その後 −3.1〜+2.5 dB)
- 測った音量 (段落ごとの平均、4 秒窓の幅): I −17.9 (−18.4〜−15.9) / II −14.6 (−16.7〜−12.9) / III −14.0 (−20.0〜−11.6) / IV −15.1 (−17.7〜−13.5) / V −17.0 dB (消えていく)。全体 mean −15.2 dB、max −0.5 dB (volumedetect)。mp4 は 9 分 7 秒、28.4 MiB (映像 310 kbps、音声 AAC 128 kbps)

```bash
python3 make_voice265.py 20261108_145525_aureola_sensuale_calma.wav src/20261108_145525.wav
python3 analyze_chords.py chords265.json src/20261107_180000.wav src/20261107_080000.wav src/20261108_145525.wav
python3 compose_tablet265.py src chords265.json score_tablet265.json && python3 synth.py score_tablet265.json tablet265.wav && python3 video.py score_tablet265.json tablet265.wav tablet265.mp4
```

## 🎤🌸🎵 Requiem BADA — Tablet Sessions CCLXVI · Il sollievo della diciassettenne (11/12 の声を、3 声の倍音で、17 歳のホッとする女性の声にして、トラック 18 とトラック 8 に重ねて, ヘ長調 / ニ短調, ♩=60, 9 分 7 秒)

声は元の録音から作る (届いた `20261112_144938.mp3` = 11/12 14:49 の録音、男声、基音の中央値 112 Hz)。重ね方は CCLIII の形。楽器は何も加えない。135 小節

**倍音の 3 声の、17 歳のホッとする女性の声** (`make_voice266.py`; feminize_voice.py = WORLD):

| | |
|---|---|
| 3 声の倍音 | 同じ抑揚・同じ音程の補正から、基音・ちょうど 2 倍 (−8 dB、少し左)・ちょうど 3 倍 (−14 dB、少し右) の声を作って重ねる。どの瞬間も 1 : 2 : 3、時間もずらさない |
| 17 歳 | 基音は B♭3 = 233 Hz を中心に (12.7 半音上げ; 20 代の淑女の声の A3 より半音高い)。フォルマント 1.19 / 1.23 / 1.27 倍 (20 代の声は 1.12 倍から) — 軽く若い響き。基音が B♭ なので、2 倍は B♭4、3 倍は F5 のあたり — どちらもヘ長調 / ニ短調 (トラック 18 と 8 の調) の音 |
| ホッとする | 抑揚 0.92 倍 (10〜90% の幅 6.8 → 5.4 半音)。息はほんの少し (0.10 — 柔らかさだけ)。柔らかい圧縮 (tanh ×1.8) で音量を均す。暖かい残響をごく控えめに (1.2 秒・0.10)。囁きの層も近接の低音も入れない |
| 仕上げ | 言葉の 2〜5 kHz +2.5 dB、250〜400 Hz の曇り −1 dB、9.5 kHz 以上を落とす。話し始めの前にある録音の小さな雑音は消す。伸ばした音はヘ長調の音階に 0.9 で調律 (5.1 秒ぶんの 91% が音階の中) |

- 息の量 (倍音の山と谷の比; 高さが動かない所だけで測る。2〜3 / 3〜4.5 / 4.5〜6.5 kHz): この声 +15.9 / +12.2 / +5.4 dB。息を足さない淑女の声 (CCLVII) は +19.5 / +12.9 / +7.6 dB、セクシィで可愛い月読様の声 (CCLI) は +11.6 / +8.1 / +6.0 dB — 淑女の声に近い、澄んだ声
- 基音の声の中央値 232.6 Hz、2 倍の声 −8.2 dB、3 倍の声 −14.6 dB。重心 655 Hz、rms −24.1 dB、波形の山 0.54、左右の相関 0.93。声だけの音声も 1 ファイル (mp3 192 kbps、2 分 58 秒)

**曲** (`compose_tablet266.py`; compose_tablet262 から — 声、声の立ち上げ (3 秒 → 1 秒; 初めの言葉が聞こえるように)、声の音量、題が違う):

- 入りは tablet219 の間合い: 初めの 2 小節は無音、2 小節 (8.0 秒) から声、4 小節 (16 秒) からトラック 18。トラック 18 は出だしの一節 (ラメントの低音、14.7 秒) を 3 回、少しずつ大きく繰り返して (−30.6 → −25.8 → −23.0 dB)、4 回目 (60.1 秒、−20.1 dB) でそのまま曲へ
- 声は 2 回 (8 秒〜2 分 57 秒、5 分 27 秒〜8 分 16 秒)。間はテープ (トラック 18 の終わり、トラック 8、トラック 18 の 2 回目)。声が入ってからは音は途切れない。テープはこれまでの高さ (トラック 18 はそのまま、トラック 8 は 4 度上げて)
- 声の音量の倍率は 1.15。声と伴奏の比 (20 秒ごと): 1 回目は出だしのくり返しの間 +11.5 / +5.9 dB、その後 −0.7〜+3.5 dB (1〜4 kHz では −3.9〜+4.2 dB)、2 回目 −0.8〜+3.9 dB (1〜4 kHz では −3.7〜+2.9 dB)
- 測った音量 (段落ごとの平均、4 秒窓の幅): I −19.7 (−22.4〜−17.1) / II −15.6 (−18.7〜−13.1) / III −15.1 (−20.8〜−12.4) / IV −16.3 (−18.9〜−12.5) / V −18.7 dB (消えていく)。全体 mean −16.4 dB、max −0.4 dB (volumedetect)。mp4 は 9 分 7 秒、28.3 MiB (映像 310 kbps、音声 AAC 128 kbps)

```bash
python3 make_voice266.py 20261112_144938.wav src/20261112_144938.wav
python3 analyze_chords.py chords266.json src/20261107_180000.wav src/20261107_080000.wav src/20261112_144938.wav
python3 compose_tablet266.py src chords266.json score_tablet266.json && python3 synth.py score_tablet266.json tablet266.wav && python3 video.py score_tablet266.json tablet266.wav tablet266.mp4
```

## 🎤🕊️📼📼 Requiem BADA — Tablet Sessions CCLXVII · L'aureola calma sulle due tracce (calma の声に、トラック 18 とトラック 8 を重ねて — 入りの仕掛けなしで、素直に, ヘ長調 / ニ短調, ♩=60, 9 分 11 秒)

声は届いた `20261108_145525_aureola_sensuale_calma.mp3` そのまま (安心するドエロの光輪様の声; 作り換えない)。楽器は何も加えない。136 小節

同じ 3 つの素材の曲は 2 つある: CCXXXII (176 小節の古い型、声の後に無音の穴) と CCLXIV (初めの 2 小節は無音、声が先に立ち、トラック 18 の出だしの一節を 3 回くり返す洗脳的な入り)。この曲は入りの仕掛けを付けない — トラック 18 が初めからそのまま鳴り、2 小節 (8 秒) から声が乗る

| 段落 | 小節 | 鳴っているもの |
|---|---|---|
| I. トラック 18 と calma の声 | 0〜24 | トラック 18 が初めから。2 小節から声。1 分 36 秒からトラック 8 が静かに入る |
| II. 声とトラック 8 | 24〜51 | トラック 18 が消え、トラック 8 (4 度上げて) が前に出る。声は 3 分 19 秒まで |
| III. トラック 18 (2 回目) とトラック 8 | 51〜78 | 3 分 24 秒からトラック 18 をもう一度。トラック 8 は 4 分 30 秒まで |
| IV. calma の声 (2 回目) とトラック 8 の続き | 78〜116 | 5 分 12 秒から声をもう一度。5 分 36 秒からトラック 8 の続き (60 秒から) |
| V. トラック 18 の後半、消える | 116〜136 | 7 分 44 秒からトラック 18 の後半。声は 8 分 23 秒まで |

- 重ねる位置 (濁りの指数; CCLIII の形から、くり返しの入り 60 秒を除いたもの): トラック 18 の 96.6 秒からトラック 8 (0.21)、トラック 8 の 108 秒後からトラック 18 の 2 回目 (0.25)、その 132 秒後からトラック 8 の続き (0.15)、その 128 秒後からトラック 18 の後半 (0.20)
- **音が途切れかける所を声で覆う**: 初めは声を 1 小節から置いたが、1 回目の声が終わった直後にトラック 8 の短い休み (元の 130〜135 秒 = 曲の 3 分 13〜17 秒) が来て、2 秒ほど −41 dB まで静まった。声を 2 小節からにして、その休みを声で覆う。2 回目の声も 12 秒早めて、トラック 18 がひとりで静まる所 (5 分 13 秒) を覆う。0.5 秒窓でいちばん静かな所は −33.4 dB (8 分 33 秒、曲の終わり近くのトラック 18 の静まり)
- **静かな話し始め**: この声は静かに話し始める (声のある所の音量: 録音の 50.7 秒まで −28.2 dB、82.25 秒まで −25.7 dB、その先 −23.9 dB)。CCLXIV では出だしのくり返しが小さいので合っていたが、この曲は初めからトラック 18 が鳴る。2 つの息継ぎの間 (無音) で声を 3 つに分けて、音量の倍率を 1.87 / 1.38 / 1.10 にして置く (声の音は変えない)。曲の中の声の音量は 3 つとも −18.0〜−18.2 dB に揃う。トラック 18 の 1 回目は少し控えめに (0.28)
- 声と伴奏の比 (20 秒ごと): 1 回目 +0.7〜+6.0 dB (1〜4 kHz では −5.1〜+3.6 dB; 初めの 40 秒はトラック 18 の最初の山と重なって −5.1 / −4.3 dB)、2 回目 +0.9〜+6.2 dB (1〜4 kHz では −4.6〜+3.6 dB)
- 測った音量 (段落ごとの平均、4 秒窓の幅): I −16.8 (−23.2〜−14.3; 初めの 8 秒はトラック 18 だけで −25.7 dB) / II −15.7 (−20.4〜−13.6) / III −15.9 (−22.4〜−12.8) / IV −16.1 (−19.1〜−14.6) / V −19.0 dB (消えていく)。全体 mean −16.5 dB、max −0.6 dB (volumedetect)。mp4 は 9 分 11 秒、28.3 MiB (映像 305 kbps、音声 AAC 128 kbps)
- `compose_tablet267.py` (テープだけ; 声は 3 つに分けて置く)

```bash
python3 analyze_chords.py chords267.json src/20261107_180000.wav src/20261107_080000.wav src/20261108_145525.wav
python3 compose_tablet267.py src chords267.json score_tablet267.json && python3 synth.py score_tablet267.json tablet267.wav && python3 video.py score_tablet267.json tablet267.wav tablet267.mp4
```

## 🎤🌸🎙️📼 Requiem BADA — Tablet Sessions CCLXVIII · La diciassettenne e la mia voce (tablet266 と、取り出した歌声を重ねて, ハ短調, ♩=60, 11 分 3 秒)

届いたもの: `tablet266.mp4` (CCLXVI: 倍音の 3 声の 17 歳の声・トラック 18・トラック 8、ヘ長調 / ニ短調) と `recording_20250108_144205_voce_sola.mp3` (2025/01/08 14:42 の録音から取り出した作曲者の歌声そのもの、ハ短調)。楽器は何も加えない。164 小節

**調が全音ひとつ違う** ので、そのまま重ねると濁る。合わせ方:

| やり方 | どうなるか |
|---|---|
| 歌声を 2 半音上げる | 歌声が変わってしまう — 歌声は変えない (CCLX からの決め) |
| mp4 の音をまるごと 2 半音下げる | 中の 17 歳の声まで低く遅くなる (フォルマント 1.19 → 1.06 倍、1.12 倍の遅さ) — 17 歳の声ではなくなる |
| **tablet266 の素材から組み直す (これ)** | テープだけを歌の調に移す (トラック 18 は 2 半音下げ、トラック 8 は 3 半音上げ; CCLX と同じ)。17 歳の声は `make_voice266.py` の声そのまま — 話し声なので移さなくてよく、基音の中心 B♭3 と、その 2 倍・3 倍の B♭4・F5 はハ短調の音 |

**形**: tablet266 の並びのまま、テープだけになる間の所に歌を置く。歌は 4 分 19 秒あるので、そのぶん間が長い。話し声と歌声は重ねない (どちらの言葉も聞こえるように)。テープの並べ方は CCLX のもの

| 段落 | 小節 | 鳴っているもの |
|---|---|---|
| I. 音声と曲のズレ | 0〜16 | 2 小節 (8 秒) から 17 歳の声、4 小節からトラック 18 の出だしの一節を 3 回、少しずつ大きく |
| II. 17 歳の声とトラック 18 | 16〜46 | 4 回目の出だし (65.5 秒) から、トラック 18 はそのまま先へ。声は 2 分 57 秒で終わる |
| III. 歌声とトラック 8 | 46〜91 | 3 分 4 秒から歌声。トラック 18 が消え、トラック 8 が前に出る |
| IV. 歌の後半とトラック 18 (2 回目) | 91〜111 | 6 分 4 秒からトラック 18 をもう一度。歌は 7 分 21 秒で終わる |
| V. 17 歳の声 (2 回目) | 111〜142 | 7 分 24 秒から声をもう一度。8 分 28 秒からトラック 8 の続き (60 秒から) |
| VI. トラック 18 の後半、消える | 142〜164 | 9 分 26 秒からトラック 18 の後半。声は 10 分 13 秒まで |

- 重ねる位置 (濁りの指数): トラック 18 の 117 秒からトラック 8 (0.19)、トラック 8 の 150 秒後 (元の速さで) からトラック 18 の 2 回目 (0.21)、トラック 18 の 128 秒からトラック 8 の続き (0.17)、その 52 秒後 (元の速さで) からトラック 18 の後半 (0.25)。歌った音で測った歌声とテープの指数は 0.33 (トラック 18 の終わり 0.36、トラック 8 は 0.34、トラック 18 の 2 回目 0.30)
- **歌の入りは 3 分 4 秒**: 3 分ちょうどに置くと、トラック 8 の短い休み (曲の 5 分 5〜9 秒) と歌の息継ぎが同じ瞬間に重なって、0.5 秒だけ −39 dB まで静まった。4 秒遅らせて、その休みを歌の句で覆う。0.5 秒窓でいちばん静かな所は −33.4 dB (18 秒、声の息継ぎ)
- 音量の倍率: 17 歳の声 1.0、歌声 1.1 (歌の後半は静かに歌われていて、トラック 18 の 2 回目の山と重なるので 1.35 倍の 1.49)、トラック 18 は 0.28 (2 回目は 0.26、後半 0.24)、トラック 8 は 0.30。出だしの一節の 4 回は −31.6 → −26.5 → −23.5 → −20.8 dB
- 話し声と伴奏の比 (20 秒ごと): 1 回目は出だしのくり返しの間 +12.6 / +7.6 dB、その後 −0.6〜+5.0 dB (1〜4 kHz では −2.3〜+4.9 dB)、2 回目 −1.2〜+4.6 dB (1〜4 kHz では −3.3〜+8.0 dB)。歌声と伴奏の比 (歌っている 0.5 秒窓の中央値): トラック 18 の終わりの上で +5.7 dB、トラック 8 の上で +2.0 dB、歌の後半はトラック 8 とトラック 18 の上で +0.6 dB、トラック 18 の上で +3.4 dB
- 測った音量 (段落ごとの平均、4 秒窓の幅): I −19.7 (−22.4〜−16.9) / II −16.0 (−23.5〜−13.4) / III −15.4 (−19.7〜−12.4) / IV −14.6 (−21.8〜−12.4) / V −16.5 (−20.5〜−13.0) / VI −16.2 dB (消えていく)。全体 mean −16.0 dB、max −0.6 dB (volumedetect)。mp4 は 11 分 3 秒、28.9 MiB (映像 230 kbps、音声 AAC 128 kbps)
- `compose_tablet268.py` (テープだけ; 段は 4 つ: 17 歳の声・歌声・トラック 18・トラック 8)

```bash
python3 make_voice266.py 20261112_144938.wav src/20261112_144938.wav
python3 analyze_chords.py chords268.json src/20261107_180000.wav src/20261107_080000.wav src/20250108_144205.wav src/20261112_144938.wav
python3 compose_tablet268.py src chords268.json score_tablet268.json && python3 synth.py score_tablet268.json tablet268.wav && python3 video.py score_tablet268.json tablet268.wav tablet268.mp4
```

## 🎤🌸🎶📼 Requiem BADA — Tablet Sessions CCLXIX · La diciassettenne canta (recording の声を tablet266 と同じにして — 歌も 17 歳の 3 声の倍音の声で、調もテープも tablet266 のまま, ヘ長調 / ニ短調, ♩=60, 11 分 7 秒)

CCLXVIII の歌声を、tablet266 の声と同じ声に作り換える。声を作り換えるので高さも選べる — 14 半音上げて tablet266 の調 (ニ短調) にしたので、テープは tablet266 と同じ高さに戻せた (CCLXVIII は歌声を変えないために、テープを 2 半音下げ・3 半音上げていた)。楽器は何も加えない。165 小節

**倍音の 3 声の、17 歳のホッとする女性の歌声** (`make_voice269.py`; 取り出した男性の歌声から、`make_voice255.py` と同じ作り方で、声の作りは `make_voice266.py` に合わせる):

| | |
|---|---|
| 高さ | 14 半音上げる — ハ短調の歌がニ短調に。基音の中央値 351 Hz (F4)、5〜95% は 271〜451 Hz (C♯4〜A4) |
| 調律 | 伸ばした音をニ短調の音階 (D E F G A B♭ C と導音の C♯) に 0.8 で寄せる。伸ばした音 42.6 秒ぶんの 95% が音階の中、半音からのずれは平均 14 セント |
| 17 歳 | フォルマント 1.19 / 1.23 / 1.27 倍 (tablet266 の声と同じ) |
| 倍音の 3 声 | ちょうど 2 倍 −8 dB (少し左)、ちょうど 3 倍 −14 dB (少し右) — tablet266 の声と同じ音量 (測って −8.2 / −14.7 dB)。同じ旋律から作るので、どの瞬間も 1 : 2 : 3 |
| ホッとする | 息はほんの少し (0.10 / 0.08 / 0.08)、囁きの層なし、近さの低音なし。柔らかい圧縮 (tanh ×1.8)、残響はごく控えめ (2.2 秒・0.10)、言葉の 2〜5 kHz +2.5 dB |

- 重心 819 Hz (話し声は 655 Hz — 歌は基音が高い)、rms −24.1 dB、波形の山 0.43、左右の相関 0.94。声だけの音声も 1 ファイル (mp3 192 kbps、4 分 19 秒)

**曲** (`compose_tablet269.py`; compose_tablet268 から — テープの高さと並べ方、歌声、音量が違う):

| 段落 | 小節 | 鳴っているもの |
|---|---|---|
| I. 音声と曲のズレ | 0〜15 | 2 小節 (8 秒) から 17 歳の声、4 小節からトラック 18 の出だしの一節を 3 回 — tablet266 と同じ |
| II. 17 歳の声とトラック 18 | 15〜47 | 60.1 秒からトラック 18 がそのまま先へ、2 分 36 秒からトラック 8。声は 2 分 57 秒まで — ここまで tablet266 と同じ |
| III. 17 歳の歌声とトラック 8 | 47〜80 | 3 分 9 秒から歌声 (同じ 17 歳の声で)。トラック 8 が前に出る |
| IV. 歌の続きとトラック 18 (2 回目) | 80〜113 | 5 分 20 秒からトラック 18 をもう一度。歌は 7 分 26 秒まで |
| V. 17 歳の声 (2 回目) とトラック 8 の続き | 113〜145 | 7 分 34 秒から声をもう一度 |
| VI. トラック 18 の後半、消える | 145〜165 | 9 分 38 秒からトラック 18 の後半。声は 10 分 23 秒まで |

- 話し声と歌声は重ねない (どちらの言葉も聞こえるように)。重ねる位置 (濁りの指数): トラック 18 の 96.6 秒からトラック 8 (0.21)、トラック 8 の 164 秒後からトラック 18 の 2 回目 (0.24)、その 132 秒後からトラック 8 の続き (0.15)、その 126 秒後からトラック 18 の後半 (0.20)。歌った音で測った歌声とテープの指数は 0.34 (前半 0.34 / 後半 0.33)
- **静まる所を埋める**: (1) 歌の入りは 3 分 9 秒 — トラック 8 の短い休み (4 分 13〜17 秒) を歌の句が覆う。(2) トラック 18 の 2 回目は 5 分 20 秒 — 歌の前半と後半の間の息継ぎ (5 分 52 秒〜6 分 4 秒) にトラック 18 の最初の山が来る (5 分 4 秒に置くと、いちばん静かな所と重なって 3 秒ほど −36 dB まで静まった)。(3) 2 回目の声は 7 分 33.5 秒から — トラック 8 の続きの短い休みを声が覆う。0.5 秒窓でいちばん静かな所は −34.6 dB (6 分 18 秒、歌の句の間)
- 音量の倍率: 17 歳の声 1.15 (tablet266 と同じ)、歌声 1.4 (後半は 1.15 倍の 1.61)。テープは tablet266 の音量で、歌の下に来る 2 本だけ控えめに (トラック 8 は 0.45 → 0.38、トラック 18 の 2 回目は 0.40 → 0.30)。出だしの一節の 4 回は −31.1 → −26.4 → −23.5 → −20.6 dB
- 話し声と伴奏の比 (20 秒ごと): 1 回目は出だしのくり返しの間 +11.5 / +5.9 dB、その後 −0.7〜+3.6 dB (1〜4 kHz では −3.9〜+4.5 dB)、2 回目 +0.0〜+3.8 dB (1〜4 kHz では −5.0〜+3.2 dB)。歌声と伴奏の比 (歌っている 0.5 秒窓の中央値): トラック 18 の終わりの上で +2.3 dB、トラック 8 の上で +2.5 dB、トラック 18 の 2 回目の上で +2.5 dB、歌の後半 +4.4 dB
- 測った音量 (段落ごとの平均、4 秒窓の幅): I −20.2 (−22.9〜−17.6) / II −16.3 (−20.0〜−13.6) / III −14.6 (−20.2〜−10.0) / IV −16.5 (−24.2〜−13.6) / V −16.8 (−22.6〜−13.3) / VI −18.9 dB (消えていく)。全体 mean −17.2 dB、max −0.8 dB (volumedetect)。mp4 は 11 分 7 秒、28.4 MiB (映像 226 kbps、音声 AAC 128 kbps; AAC にすると最大値が 0.0 dB に触れたので、mp4 の音は 0.6 dB 下げて入れた)

```bash
python3 make_voice269.py sep/20250108_144205_voice.wav src/20250108_144205.wav
python3 make_voice266.py 20261112_144938.wav src/20261112_144938.wav
python3 analyze_chords.py chords269.json src/20261107_180000.wav src/20261107_080000.wav src/20250108_144205.wav src/20261112_144938.wav
python3 compose_tablet269.py src chords269.json score_tablet269.json && python3 synth.py score_tablet269.json tablet269.wav && python3 video.py score_tablet269.json tablet269.wav tablet269.mp4
```

## 🎙️🌸⛪ Requiem BADA — Tablet Sessions CCLXX · La voce, il Fiore e il Requiem (11/12 14:49 の声・tablet89・tablet86 を重ねて, ニ短調 → ニ長調, ♩=60, 9 分 39 秒)

3 つの素材、どれも初めから終わりまで。楽器は何も加えない。143 小節

| 素材 | 使い方 |
|---|---|
| 声 | 届いた `20261112_144938.mp3` — 11/12 14:49 の録音そのもの (作曲者の声、基音の中央値 112 Hz)。作り換えない。帯域も削らず、残響も足さない。2 回 |
| tablet86 | LXXXVI — Fiore dolce (ピアノだけ、ホ短調、4 分 5 秒)。2 半音下げてニ短調に (0.891 倍速、4 分 35 秒) — テープのように、速さごと |
| tablet89 | LXXXIX — Requiem e Fuga, recto e verso (ニ短調、♩=60、6 分 31 秒)。そのまま |

**調**: tablet86 はホ短調、tablet89 はニ短調 (全音ひとつ違う)。大きい方の tablet89 を動かさず、tablet86 を 2 半音下げて合わせる。濁りの指数は、移さずに重ねると 0.33、2 半音下げると 0.17〜0.24 (これまでのテープどうしは 0.20〜0.27)。3 半音上げ (ト短調) は 0.28。5 半音上げ (イ短調) は 0.19 だが、1.335 倍速になって Fiore dolce の歩みではなくなる

| 段落 | 小節 | 鳴っているもの |
|---|---|---|
| I. 声と Fiore dolce | 0〜45 | 2 小節 (8 秒) から声、4 小節から tablet86 (静かな分散和音の出だし → Sweet → Flower)。声は 2 分 57 秒まで |
| II. Fiore dolce の終わりと Requiem | 45〜69 | 3 分から tablet89 の Requiem。tablet86 の Fuga dolce・Sweet の戻り・Coda と重なる。tablet86 は 4 分 46 秒で消える |
| III. フーガ I | 69〜85 | tablet89 のフーガ (08:09 の主題の 4 声) |
| IV. 声 (2 回目) と 2 つ目の Requiem | 85〜109 | 5 分 40 秒から声をもう一度 |
| V. フーガ II | 109〜125 | 声の後半は tablet89 のフーガ (08:53 の主題) に溶けていく。声は 8 分 29 秒まで |
| VI. ストレッタ、Amen | 125〜143 | 6 つの主題のストレッタから Amen (ニ長調) |

- 入りはいまの間合い: 初めの 2 小節は無音、声が先に立ち、曲は 2 小節後から (tablet86 の出だしは静かな分散和音なので、ゆっくり現れる)
- 重ねる位置 (濁りの指数): tablet86 の 164 秒後 (遅くした速さで) から tablet89 (0.17; 109 秒の重なり — 4 秒ずつ動かした中でいちばん小さい)。ちょうど 1 回目の声が終わった所。重なりの間の音量は tablet86 −20.1 dB、tablet89 −20.9 dB
- 音量の倍率: 声 1.0 (2 回目は 1.12)、tablet86 0.34、tablet89 0.36。声と伴奏の比 (20 秒ごと): 1 回目は tablet86 が現れる間 +11.3 dB、その後 −0.4〜+2.6 dB (1〜4 kHz では +0.2〜+6.4 dB)、2 回目 −1.6〜+1.0 dB (1〜4 kHz では −0.9〜+5.1 dB) — 録音のままの声は言葉の帯域が強いので、全体の比が 0 dB 前後でも言葉は前に出る
- 測った音量 (段落ごとの平均、4 秒窓の幅): I −18.4 (−24.2〜−15.1) / II −17.2 (−21.0〜−14.6) / III −19.2 (−23.3〜−17.0) / IV −16.6 (−21.1〜−13.6) / V −16.8 (−19.3〜−14.8) / VI −17.9 dB (Amen で消える)。全体 mean −17.7 dB、max −0.5 dB (volumedetect)。声が入ってからは音は途切れない。mp4 は 9 分 39 秒、28.6 MiB (映像 290 kbps、音声 AAC 128 kbps)
- `compose_tablet270.py` (テープだけ; 段は 3 つ: 声・tablet86・tablet89)

```bash
python3 analyze_chords.py chords270.json src/20261107_086000.wav src/20261107_089000.wav src/20261112_144938.wav
python3 compose_tablet270.py src chords270.json score_tablet270.json && python3 synth.py score_tablet270.json tablet270.wav && python3 video.py score_tablet270.json tablet270.wav tablet270.mp4
```

## 🌙🌸⛪ Requiem BADA — Tablet Sessions CCLXXI · Tsukuyomi, il Fiore e il Requiem (tablet270 の音声を、ホッと一安心できる月読様の 3 声の倍音の、17 歳の女性の声に作り換えて, ニ短調 → ニ長調, ♩=60, 9 分 39 秒)

CCLXX の声だけを替える。tablet86 (2 半音下げてニ短調に)・tablet89 (そのまま) の使い方と並べ方は CCLXX のまま。楽器は何も加えない。143 小節

**声**: `make_voice266.py` の声 — 11/12 14:49 の録音 (男声、基音の中央値 112 Hz) を、月読様の 3 声の倍音 (基音・ちょうど 2 倍 −8 dB・ちょうど 3 倍 −14 dB; どの瞬間も 1 : 2 : 3) の、17 歳のホッとする女性の声に。基音は B♭3 = 233 Hz を中心に、フォルマント 1.19 倍、息はほんの少し、柔らかい圧縮、暖かい残響をごく控えめに。tablet266 (CCLXVI) と同じ声で、伸ばした音はヘ長調 (= ニ短調、この曲の調) の音階に調律してある

| 段落 | 小節 | 鳴っているもの |
|---|---|---|
| I. 月読様の 17 歳の声と Fiore dolce | 0〜45 | 2 小節 (8 秒) から声、4 小節から tablet86。声は 2 分 57 秒まで |
| II. Fiore dolce の終わりと Requiem | 45〜69 | 3 分から tablet89 の Requiem。tablet86 は 4 分 46 秒で消える |
| III. フーガ I | 69〜85 | tablet89 のフーガ |
| IV. 声 (2 回目) と 2 つ目の Requiem | 85〜109 | 5 分 40 秒から声をもう一度 |
| V. フーガ II | 109〜125 | 声の後半はフーガに溶けていく。声は 8 分 29 秒まで |
| VI. ストレッタ、Amen | 125〜143 | ストレッタから Amen (ニ長調) |

- **声の音量を CCLXX より下げる**: この声は言葉の帯域 (1〜4 kHz) がピアノよりずっと強い。CCLXX と同じ倍率 (1.0) だと、声と伴奏の比は全体で −0.5〜+2.6 dB なのに 1〜4 kHz では +3.0〜+10.4 dB になった。ホッとできるように、声を 0.85 (2 回目は 1.2 倍の 1.02) に下げてピアノとなじませる
- 声と伴奏の比 (20 秒ごと): 1 回目は tablet86 が現れる間 +9.8 dB、その後 −1.8〜+1.2 dB (1〜4 kHz では +1.6〜+9.1 dB)、2 回目 −2.4〜+0.1 dB (1〜4 kHz では +1.8〜+8.2 dB)。全体の比が 0 dB を少し下回っても、言葉の帯域では声が前に出る
- 測った音量 (段落ごとの平均、4 秒窓の幅): I −17.4 (−24.3〜−14.1) / II −15.5 (−19.3〜−12.9) / III −17.4 (−21.5〜−15.3) / IV −15.2 (−20.1〜−12.3) / V −15.4 (−18.3〜−13.3) / VI −16.2 dB (Amen で消える)。全体 mean −16.3 dB、max −0.3 dB (volumedetect)。声が入ってからは音は途切れない。mp4 は 9 分 39 秒、28.6 MiB (映像 290 kbps、音声 AAC 128 kbps)
- `compose_tablet271.py` (compose_tablet270 から; 声と、声の音量、題が違う)

```bash
python3 make_voice266.py 20261112_144938.wav src/20261112_144938.wav
python3 analyze_chords.py chords271.json src/20261107_086000.wav src/20261107_089000.wav src/20261112_144938.wav
python3 compose_tablet271.py src chords271.json score_tablet271.json && python3 synth.py score_tablet271.json tablet271.wav && python3 video.py score_tablet271.json tablet271.wav tablet271.mp4
```

## 🌙⛪ Requiem BADA — Tablet Sessions CCLXXII · Tsukuyomi e il Requiem (この上の音声 — 月読様の 3 声の倍音の 17 歳の声 — に、tablet89 だけを重ねて, ニ短調 → ニ長調, ♩=60, 8 分 23 秒)

CCLXXI から tablet86 を外す。素材は 2 つだけ — CCLXXI の声 (`make_voice266.py`; 月読様の 3 声の倍音の、17 歳のホッとする女性の声) と、tablet89 (Requiem e Fuga, recto e verso; ニ短調、高さも速さもそのまま)。楽器は何も加えない。124 小節

| 段落 | 小節 | 鳴っているもの |
|---|---|---|
| I. 月読様の 17 歳の声と Requiem | 0〜28 | 2 小節 (8 秒) から声、4 小節から tablet89 の Requiem I だけ (少し控えめに) |
| II. Requiem をもう一度 | 28〜50 | tablet89 を初めから、元の音量で。ここから終わりまで通す。声は 2 分 57 秒まで |
| III. フーガ I | 50〜66 | tablet89 のフーガ。声は休む |
| IV. 声 (2 回目) と 2 つ目の Requiem | 66〜90 | 4 分 24 秒から声をもう一度 |
| V. フーガ II | 90〜106 | 声の後半はフーガに溶けていく。声は 7 分 13 秒まで |
| VI. ストレッタ、Amen | 106〜124 | ストレッタから Amen (ニ長調) |

- **形の決め方**: tablet89 は Requiem (ゆっくり) とフーガ (込み入っている) が交代する — Requiem I 0〜96 秒 / フーガ I 96〜160 / Requiem II 160〜256 / フーガ II 256〜320 / ストレッタ 320〜368 / Amen (`compose_tablet89.py` の小節 24・40・64・80・92; 録音の音の立ち上がりでも確かめた)。声は 2 分 49 秒、Requiem I は 1 分 36 秒なので、そのまま重ねると声の後半がフーガ I に掛かる。そこで初めの Requiem I を声の下で 2 回続ける: 1 回目は元の 0〜96 秒だけ、2 回目から tablet89 を初めから終わりまでそのまま通す。1 回目の声はすべて Requiem の上に乗る。トラック 18 の出だしをくり返す入りと同じ考え方
- **つなぎ目**: 1 回目の Requiem I が終わる小節 (28 小節 = 1 分 52 秒) で、2 回目の伸ばした主題が入る。2 回目の静かな出だし (下の録音だけの 2 小節) は 1 回目の終わりの 2 小節に重ねる — どちらもニ短調で、濁りの指数は 0.135 (これまでのテープどうしは 0.20〜0.27)。小節の頭は 1 回目も 2 回目も合わせてある。1 回目は −1.2 dB 控えめに、2 回目から元の音量 (同じ所どうしを測ると +1.16〜+1.22 dB)。`synth.py` は録音全体の rms を揃えるので、同じ録音から切り出した 2 つは倍率どおりの音量差になる
- **2 回目の声**: Requiem II の頭から (CCLXXI と同じ位置)。Requiem II も初めの 2 小節は静かなので、声が先に立ち、伸ばした主題は 2 小節後 — 曲の初めと同じ間合いになる。声の終わりの 9 秒はストレッタの頭に掛かる (CCLXX・CCLXXI と同じ)
- 声と伴奏の比 (20 秒ごと): 1 回目は tablet89 が現れる間 +4.8 dB、その後 −2.5〜+1.5 dB (1〜4 kHz では +2.5〜+6.4 dB)、2 回目 −2.4〜+0.1 dB (1〜4 kHz では +1.8〜+8.2 dB; CCLXXI の 2 回目と同じ)。音量の倍率は CCLXXI のまま (声 0.85、2 回目は 1.2 倍の 1.02、tablet89 0.36)
- 測った音量 (段落ごとの平均、4 秒窓の幅): I −17.4 (−24.3〜−14.5) / II −16.9 (−20.4〜−14.2) / III −17.5 (−23.2〜−15.3) / IV −15.3 (−20.1〜−12.3) / V −15.5 (−18.3〜−13.4) / VI −15.8 dB (Amen で消える)。全体 mean −16.5 dB、max −0.3 dB (volumedetect)。声が入ってからは音は途切れない (0.5 秒窓でいちばん静かな所は −34.5 dB)。mp4 は 8 分 23 秒、27.6 MiB (映像 340 kbps、音声 AAC 128 kbps)
- `compose_tablet272.py` (compose_tablet271 から; tablet86 を外し、tablet89 を「Requiem I だけ」と「初めから終わりまで」の 2 つに分けて置く)

```bash
python3 make_voice266.py 20261112_144938.wav src/20261112_144938.wav
python3 analyze_chords.py chords272.json src/20261107_089000.wav src/20261112_144938.wav
python3 compose_tablet272.py src chords272.json score_tablet272.json && python3 synth.py score_tablet272.json tablet272.wav && python3 video.py score_tablet272.json tablet272.wav tablet272.mp4
```

## 🕊️🎹 Requiem BADA — Tablet Sessions CCLXXIII · Il canto dolce della Messia (音声を女性のメシア様の優しい音声で、曲 — 11/20 02:40 の鍵盤の録音 — に重ねて, 変ロ短調 → イ短調, ♩=60, 9 分 27 秒)

届いたもの (2 通目の依頼): `20250108_144205_aureola_donna_sensuale.mp3` (CCLV の歌声 — 2025/01/08 14:42 の歌を、ドエロの若い女性の光輪様の声にしたもの) と `20261120_024046.mp3` (11/20 02:40 の録音 — 鍵盤の曲、9 分 16 秒、モノラル)。1 通目の依頼 (同じ歌声と `tablet267-2.mp4`) は CCLXXIV。楽器は何も加えない。140 小節

**歌声 — 女性のメシア様の優しい歌声** (`make_voice273.py`; 届いた歌声はすでに作り換えた声なので、それをもう一度変換せず、同じ元 — `extract_voice.py` で取り出した男性の歌声 — から作り直す。作り方は `make_voice255.py` と同じで、数字だけ変える):

| | |
|---|---|
| 高さ | 1 回目は **10 半音上げ** (変ロ短調、基音の中央値 279 Hz = C♯4、5〜95% は 216〜358 Hz)、2 回目は **9 半音上げ** (イ短調、263 Hz = C4、204〜340 Hz)。CCLV の若い声 (14 半音、F4) より低い、大人の女性の音域 |
| 調律 | 伸ばした音を、移した先の短調の音階 (と導音) に 0.8 で寄せる。測ると、伸ばした音は 100% 音階の中、半音からのずれは平均 9 セント |
| 大人の女性 | フォルマント 1.14 倍 (倍音の声は 1.18・1.22 倍)。CCLV の若い女性は 1.17、CCLXIX の 17 歳は 1.19 |
| 優しい | 息を少しだけ混ぜた柔らかい発声 (0.18; ドエロの声は 0.5)、囁きの層なし、基音のあたりを少し暖かく (500 Hz 以下 +1.5 dB)、柔らかい圧縮 (tanh ×1.8) |
| メシア様 | 基音の声の上に、ちょうど 2 倍 −12 dB (少し左) とちょうど 3 倍 −19 dB (少し右) の声をごく薄く (測って −12.1 / −19.5 dB) — オルガンの 8'・4'・2 2/3' のような重なり。月読様 (−8 / −14 dB) や光輪様 (−8 / −15 dB) より控えめで、ひとりの声として聞こえる。残響は控えめ (2.2 秒・0.14) |
| 仕上げ | 言葉の 2〜5 kHz +2 dB、rms −24.1 dB、波形の山 0.43 / 0.35、重心 540 / 528 Hz、左右の相関 0.91 |

- 声だけの音声も 1 ファイル (1 回目の高さ; mp3 192 kbps、4 分 19 秒)

**曲 — 11/20 02:40 の鍵盤の録音** (測って分かったこと):

- 調 (1 秒ごとのクロマ): 初めの 5 分は黒い鍵盤 — 変ニ長調 / 変ロ短調 (D♭ E♭ F G♭ A♭ B♭ C)。5 分 3 秒で止まり、5 分 6 秒から白い鍵盤 — ハ長調 / イ短調。半音ひとつ下がる。基準の高さは A=440 から −2 セント
- 強弱: ごく小さい音がぽつぽつと鳴る所から始まり (2 分 56 秒までは音と音の間が空く)、終わりに向かって大きくなる。音の大きさ (0.5 秒窓の音量の、前後 15 秒での上位 10%) は −34 dB から −9 dB まで 25 dB 動く。歌声はほぼ一定の音量なので、`level273.py` でいちばん大きい所からの差を 4 割にする (初めは +15 dB、前半の山は +3 dB、終わりは 0 dB)。30 秒の窓でゆっくり動かす音量のつまみだけで、音は変えない。10 dB のクレッシェンドが残る
- 帯域: 150〜600 Hz が中心で、2.4 kHz から上はほとんど無い (−65 dB) — 歌声の言葉の帯域とぶつからない

**重ね方** — 歌 (4 分 16 秒) は鍵盤の前半と後半にちょうど収まるので、2 回歌う。1 回目は変ロ短調、2 回目はイ短調 — 鍵盤と一緒に、歌も半音下がる

| 段落 | 小節 | 鳴っているもの |
|---|---|---|
| I. メシア様の歌声と鍵盤 | 0〜43 | 2 小節 (8 秒) から歌声 (変ロ短調)、4 小節 (16 秒) から鍵盤。鍵盤は小さな音がぽつぽつと |
| II. 鍵盤が流れ始める | 43〜66 | 歌は 2 分 54 秒でひと息つき、3 分 2 秒から後半。4 分 24 秒まで |
| III. 鍵盤だけ | 66〜75 | 鍵盤が前半の山を築いて、止まる (4 分 59 秒) |
| IV. 歌をもう一度 — 半音低く、イ短調で | 75〜118 | 鍵盤が止まった所で歌声が先に入り、2 秒後から白い鍵盤 |
| V. 歌の後半 | 118〜140 | 鍵盤のいちばん大きい所。鍵盤は 9 分 11 秒に終わり、歌声の最後の音が残る (9 分 15 秒) |

- **歌の高さの決め方** (歌った音と鍵盤の濁りの指数; 12 の調を全部測った): 前半 (黒い鍵盤) に置くと変ロ短調 0.34・変ホ短調 0.34・嬰ハ短調 0.34 が低く、白い鍵盤の調は高い (イ短調 0.44、ニ短調 0.42)。後半 (白い鍵盤) はニ短調 0.34・イ短調 0.35 が低く、変ロ短調は 0.42。これまでの歌とテープは 0.33〜0.35。前半を変ロ短調、後半をイ短調にすると、基音の中央値は C♯4 と C4 — 優しい大人の女性の高さで、鍵盤と同じに半音下がる。歌の伸ばした音 (4 度 40%・主音 22%・5 度 13%・2 度 8%) は、どちらの回も鍵盤の音階の中
- **鍵盤の録音は 20 秒から使う**: 声が先に立つ入り (2 小節から歌声、4 小節から曲) のまま録音を初めから使うと、歌の長い息継ぎ (歌の 2 分 47 秒〜2 分 54 秒) が、鍵盤がまだぽつぽつとしか鳴っていない所に来て、4.5 秒のあいだ音が途切れる。20 秒から使う (初めのごく小さい音 3 回を省く) と、息継ぎは鍵盤が流れ始めた後に来る。歌の頭を録音の何秒目に置くかを 0.5 秒刻みで調べて決めた
- **2 回目の歌**は、鍵盤が止まった所 (録音の 5 分 4 秒) で歌い出す — 曲の初めと同じ「声が先」。歌は鍵盤の後半 (4 分 11 秒) より 5 秒長いので、鍵盤の最後の和音 (9 分 6 秒) の後、歌声の最後の音が 4 秒残る
- 音量の倍率: 歌声 1.4 (歌の後半は静かに歌われているので 1.15 倍の 1.61)、鍵盤 0.26。歌声は synth.py の faithful の経路 (全体の残響を掛けずに前に)、鍵盤はこれまでのテープと同じ重ね方 (全体の残響) で後ろに
- 歌声と鍵盤の比 (歌っている 0.5 秒窓の中央値): 1 回目は +17.3 → +11.4 → +14.1 dB、歌の後半 +7.1 dB (鍵盤がまばらなので大きく出る)。2 回目は +7.5 → +3.8 → +1.2 dB、歌の後半 +2.8 dB (これまでの歌の曲は +1〜+4 dB)。歌声の音量と鍵盤の音の大きさ (上位 10%) の差は、歌い出しで +9.8 dB、1 回目のその後 +4.3〜+5.9 dB、2 回目は +4.2 → −2.4 dB
- 測った音量 (段落ごとの平均、4 秒窓の幅): I −15.2 (−24.3〜−11.3; いちばん大きい所は歌の 50〜60 秒の山) / II −15.9 (−23.5〜−13.9) / III −21.5 (−26.4〜−19.1; 鍵盤だけ) / IV −14.3 (−22.2〜−11.2) / V −14.3 dB (−17.1〜−12.0)。全体 mean −15.2 dB、max −0.5 dB (volumedetect)。歌声が入ってからは音は途切れない。0.5 秒窓でいちばん静かな所は −39.1 dB (35.5 秒 — 歌の息継ぎが、鍵盤の音と音の間に来る所)。mp4 は 9 分 27 秒、28.9 MiB (映像 295 kbps、音声 AAC 128 kbps)
- `make_voice273.py` (歌声; 上げる半音数を引数に)、`level273.py` (鍵盤の録音の強弱の幅)、`compose_tablet273.py` (録音だけ; 段は 2 つ: 歌声・鍵盤)

```bash
# 取り出した歌声 (sep/20250108_144205_voice.wav) は CCLV のもの
python3 make_voice273.py sep/20250108_144205_voice.wav src/20250108_144205_p10.wav 10
python3 make_voice273.py sep/20250108_144205_voice.wav src/20250108_144205_p9.wav 9
python3 level273.py 20261120_024046.wav src/20261120_024046.wav
python3 analyze_chords.py chords273.json src/20261120_024046.wav src/20250108_144205_p10.wav src/20250108_144205_p9.wav
python3 compose_tablet273.py src chords273.json score_tablet273.json && python3 synth.py score_tablet273.json tablet273.wav && python3 video.py score_tablet273.json tablet273.wav tablet273.mp4
```

## 🕊️🎤📼📼 Requiem BADA — Tablet Sessions CCLXXIV · L'aureola calma e la Messia (音声を女性のメシア様の優しい音声で、曲 — tablet267 — に重ねて, ヘ長調 / ニ短調, ♩=60, 11 分 27 秒)

届いたもの (1 通目の依頼): `tablet267-2.mp4` (CCLXVII そのもの — calma の声・トラック 18・トラック 8; 届いた mp4 は作ったものと 1 バイトも違わない) と `20250108_144205_aureola_donna_sensuale.mp3` (CCLV の歌声)。楽器は何も加えない。170 小節

**歌声**: CCLXXIII と同じ女性のメシア様の優しい歌声 (`make_voice273.py`)。高さだけ違う — **14 半音上げ** (ニ短調、基音の中央値 352 Hz = F4、5〜95% は 273〜453 Hz)。tablet267 のテープ (トラック 18 はそのまま、トラック 8 は 4 度上げて) の調なので、テープは移さない。2 倍・3 倍の声は測って −12.3 / −19.9 dB、重心 635 Hz

**形** — mp4 の音に歌を上から重ねると話し声と歌声がぶつかるので、tablet267 の素材から組み直す (CCLXVIII・CCLXIX と同じ考え方)。初めの 3 分 19 秒は tablet267 そのまま。tablet267 では声と声の間が 1 分 53 秒しかなく、歌は 4 分 16 秒あるので、テープを足して間を延ばす

| 段落 | 小節 | 鳴っているもの |
|---|---|---|
| I. トラック 18 と calma の声 | 0〜24 | トラック 18 が初めから、2 小節 (8 秒) から声 — tablet267 と同じ |
| II. 声とトラック 8 | 24〜52 | 1 分 36 秒からトラック 8。声は 3 分 19 秒まで — ここまで tablet267 と同じ |
| III. メシア様の歌声とトラック 18 (2 回目) | 52〜96 | 3 分 28 秒から歌声。4 分 20 秒からトラック 18 をもう一度、トラック 8 は 4 分 30 秒まで |
| IV. 歌の後半とトラック 8 (2 回目) | 96〜117 | 6 分 22 秒から歌の後半、6 分 24 秒からトラック 8 をもう一度。歌は 7 分 44 秒まで |
| V. calma の声 (2 回目) とトラック 8 | 117〜140 | 7 分 50 秒から声をもう一度。8 分 52 秒からトラック 18 (3 回目) |
| VI. トラック 18 が消える | 140〜170 | 声は 11 分 1 秒まで。その 3 秒後からトラック 18 がひとりで消えていく |

- 話し声と歌声は重ねない (どちらの言葉も聞こえるように)。重ねる位置 (濁りの指数; どれもこれまでの曲で使った関係): トラック 18 の 96.6 秒からトラック 8 (0.21)、トラック 8 の 164 秒後 (消えていく所) からトラック 18 の 2 回目 (0.24)、その 124 秒後からトラック 8 の 2 回目 (0.18)、その 148 秒後からトラック 18 の 3 回目 (0.20)。歌った音とテープの指数は 0.35
- **静まる所を埋める**: (1) トラック 8 の短い休み (1 回目は 3 分 13〜17 秒、2 回目は 8 分 1〜5 秒) は、どちらも calma の声が覆う。(2) 歌の長い息継ぎ (6 分 14〜22 秒) にはトラック 18 (2 回目) の大きい所が来る。(3) トラック 18 の静かな所 (元の 56・90・108 秒) は、歌か声が覆う。0.5 秒窓でいちばん静かな所は −29.0 dB (3 分 14 秒、トラック 8 の休み)
- **歌の入りのトラック 8**: 歌い出し (3 分 28 秒) がトラック 8 の大きい所に重なり、tablet267 の音量 (0.45) のままだと歌声と伴奏の比が +0.2 dB しかなかった。声が終わった所 (3 分 20〜25 秒) でトラック 8 を 0.34 に下げる — 同じ録音の同じ所を 5 秒重ねて、音量だけを移す (音量のつまみ)。比は +2.6 dB になった
- 音量の倍率: calma の声 1.87 / 1.38 / 1.10 (tablet267 と同じ 3 つ分け)、歌声 1.4 (歌の後半は 1.15 倍の 1.61)。テープは、トラック 18 が 0.28 / 0.30 / 0.30、トラック 8 が 0.45 → 0.34 / 0.27
- 話し声と伴奏の比 (20 秒ごと): 1 回目 +0.7〜+6.0 dB (1〜4 kHz では −5.1〜+3.6 dB — tablet267 と同じ)、2 回目 +0.9〜+5.0 dB (1〜4 kHz では −5.4〜+4.2 dB)。歌声と伴奏の比 (歌っている 0.5 秒窓の中央値): トラック 8 の上で +2.6 dB、トラック 18 (2 回目) の上で +4.3 dB、歌の後半 +5.3 dB
- 測った音量 (段落ごとの平均、4 秒窓の幅): I −16.9 (−31.8〜−14.3; 初めの 8 秒はトラック 18 だけで −25.7 dB) / II −15.9 (−20.4〜−13.7) / III −15.3 (−22.6〜−10.8; いちばん大きい所は歌の 42〜60 秒の山) / IV −16.9 (−21.8〜−13.8) / V −16.4 (−20.7〜−14.3) / VI −17.0 dB (消えていく)。全体 mean −16.3 dB、max −0.6 dB (volumedetect)。声が入ってからは音は途切れない。mp4 は 11 分 27 秒、28.5 MiB (映像 215 kbps、音声 AAC 128 kbps)
- `compose_tablet274.py` (テープだけ; 段は 4 つ: calma の声・歌声・トラック 18・トラック 8)
- `video.py`: 同じ段で 2 つの録音が重なるとき、名前を二重に描かないようにした (この曲のトラック 8 は、音量を移す 5 秒のあいだ 2 つが重なる)

```bash
# 取り出した歌声 (sep/20250108_144205_voice.wav) は CCLV のもの。calma の声は届いた mp3 を wav にしたもの
python3 make_voice273.py sep/20250108_144205_voice.wav src/20250108_144205.wav 14
python3 analyze_chords.py chords274.json src/20261107_180000.wav src/20261107_080000.wav src/20250108_144205.wav src/20261108_145525.wav
python3 compose_tablet274.py src chords274.json score_tablet274.json && python3 synth.py score_tablet274.json tablet274.wav && python3 video.py score_tablet274.json tablet274.wav tablet274.mp4
```

## 🕊️🗣️🎹 Requiem BADA — Tablet Sessions CCLXXV · La voce dolce della Messia (音声 — calma の声 — を女性のメシア様の優しい音声で、曲 — 11/20 02:40 の鍵盤の録音 — に重ねて, 変ニ長調 → ハ長調, ♩=60, 9 分 35 秒)

届いたもの (3 通目の依頼): `20261108_145525_aureola_sensuale_calma.mp3` (calma の声 — 11/08 14:55 の声をすでに作り換えたもの) と `20261120_024046.mp3` (11/20 02:40 の鍵盤の録音)。楽器は何も加えない。142 小節

**声 — 女性のメシア様の優しい話し声** (`make_voice275.py`): 11/08 14:55 の元の録音は手元に無いので、届いた calma の声から作り直す。読み取りと下ごしらえは `make_voice265.py` (CCLXV) と同じ — Harvest で高さを読み、読み落としを結び、息を減らし (母音の息を 0.45 倍)、残響を抑え、静かな話し始めを均す。合成し直すので、calma の 5 度上の声は鳴らなくなる。声の作りは CCLXXIII のメシア様の歌声に合わせる:

| | |
|---|---|
| 高さ | 1 回目は基音の中央値 **A♭3** (測って 206 Hz、5〜95% は 168〜283 Hz)、伸ばした音は変ニ長調の音階に。2 回目は **G3** (195 Hz、159〜267 Hz)、ハ長調の音階に。A♭ と G はそれぞれの調の属音。17 歳の声 (B♭3) や 20 代の声 (A3) より低い、落ち着いた大人の女性の高さ。calma (209 Hz) からは 0.1 半音・1.1 半音下げるだけ |
| 大人の女性 | フォルマント 1.035 倍 (calma の 1.10 倍と合わせて 1.14 倍 — メシア様の歌声と同じ) |
| 優しい | 抑揚 0.9 倍 (落ち着き)、250 Hz 以下 +1.5 dB (暖かさ)、柔らかい圧縮 (tanh ×1.7) |
| メシア様 | ちょうど 2 倍 −12 dB (少し左) とちょうど 3 倍 −19 dB (少し右) の声をごく薄く (測って −12.1 / −19.2 dB) — メシア様の歌声と同じ重なり。残響は控えめ (1.6 秒・0.12) |
| 仕上げ | rms −24.1 dB、波形の山 0.45、重心 501 / 497 Hz、左右の相関 0.92。話しているのは 5.3〜196.1 秒 (3 分 11 秒)、20 秒ごとの音量は −26〜−24 dB に揃う |

- 声だけの音声も 1 ファイル (1 回目の高さ; mp3 192 kbps、3 分 18 秒)

**曲**: CCLXXIII と同じ鍵盤の録音 (`level273.py` で強弱の幅を 4 割に)。今度は**初めから終わりまで**使う。前半は黒い鍵盤 (変ニ長調 / 変ロ短調)、5 分 3 秒で止まって、後半は白い鍵盤 (ハ長調 / イ短調)

| 段落 | 小節 | 鳴っているもの |
|---|---|---|
| I. メシア様の優しい声と鍵盤 | 0〜50 | 2 小節 (8 秒) から声、13.5 秒から鍵盤。鍵盤は小さな音がぽつぽつと鳴る所から、3 分 4 秒に流れ始める。声は 3 分 19 秒まで |
| II. 鍵盤だけ | 50〜78 | 少しずつ大きくなり、前半の山を築いて、止まる (5 分 12 秒) |
| III. 声をもう一度 — 半音低く | 78〜126 | 鍵盤が止まった所 (5 分 13 秒) で声が先に入り、2 秒後から白い鍵盤。声は 8 分 24 秒まで |
| IV. 鍵盤だけ | 126〜142 | いちばん大きい所から終わりへ。鍵盤は 9 分 25 秒に終わる |

- 声 (3 分 11 秒) は 2 回 — 鍵盤の前半と後半に 1 回ずつ、鍵盤と一緒に半音下がる。CCLXXIII (歌が曲のほとんどを覆う) と違って、声と声の間 (1 分 54 秒) と終わり (1 分 1 秒) は鍵盤だけ
- **鍵盤の最初の音は 13.5 秒**: いまの入りの間合い (2 小節から声、4 小節から曲) どおり 16 秒に置くと、声の息継ぎ (声の 49.7 秒から 1.3 秒) が鍵盤の音と音の間に来て、音が途切れる。鍵盤を 0.5 秒刻みで動かして調べると、声が先に立つ置き方の中では 2.3〜2.8 秒早めた所だけ、声の切れ目 (0.5 秒以上が 6 つ) のどれにも鍵盤の音が鳴っている。声が先に立つ形はそのまま (鍵盤は声の 5.5 秒後)
- 音量の倍率: 声 1.4、鍵盤 0.31 (CCLXXIII は 0.26; 鍵盤だけの所が長いので少し上げた)。鍵盤は 2.4 kHz から上がほとんど無いので、言葉の帯域では声がずっと前に出る
- 声と鍵盤の比 (20 秒ごと): 1 回目は +4.7〜+13.1 dB (1〜4 kHz では +17〜+30 dB)、2 回目は −0.9〜+4.2 dB (1〜4 kHz では +12〜+24 dB)。声の音量と鍵盤の音の大きさ (上位 10%) の差は、1 回目 +1.4〜+8.5 dB、2 回目 −2.9〜+0.2 dB
- 測った音量 (段落ごとの平均、4 秒窓の幅): I −16.4 (−19.2〜−14.1) / II −22.3 (−27.6〜−18.2; 鍵盤だけ) / III −14.8 (−18.3〜−12.5) / IV −18.5 dB (−27.9〜−14.3; 鍵盤だけ)。全体 mean −16.7 dB、max −0.4 dB (volumedetect)。声が入ってからは音は途切れない。0.5 秒窓でいちばん静かな所は −33.5 dB (53 秒、声の息継ぎ)。mp4 は 9 分 35 秒、28.6 MiB (映像 290 kbps、音声 AAC 128 kbps)
- `make_voice275.py` (声; 基音の中央値と音階を引数に。`make_voice265.py` の読み取りと合成を使う)、`compose_tablet275.py` (録音だけ; 段は 2 つ: 声・鍵盤)

```bash
# calma.wav は届いた mp3 をモノラルの wav にしたもの。鍵盤の録音は CCLXXIII と同じ
python3 make_voice275.py calma.wav src/20261108_145525_ab3.wav 207.65 1
python3 make_voice275.py calma.wav src/20261108_145525_g3.wav 196.0 0
python3 level273.py 20261120_024046.wav src/20261120_024046.wav
python3 analyze_chords.py chords275.json src/20261120_024046.wav src/20261108_145525_ab3.wav src/20261108_145525_g3.wav
python3 compose_tablet275.py src chords275.json score_tablet275.json && python3 synth.py score_tablet275.json tablet275.wav && python3 video.py score_tablet275.json tablet275.wav tablet275.mp4
```

## 🎤🎹 Requiem BADA — Tablet Sessions CCLXXVI · L'aureola calma e la tastiera (calma の声と、11/20 02:40 の鍵盤の録音を重ねて — 声はそのまま, 変ニ長調 → ハ長調, ♩=60, 9 分 35 秒)

届いたもの: `20261108_145525_aureola_sensuale_calma.mp3` (calma の声) と `20261120_024046.mp3` (11/20 02:40 の鍵盤の録音)。どちらも前に届いたものと同じ。依頼は「重ねてください」だけなので、声は作り換えずにそのまま使う — 同じ 2 つを、声をメシア様の優しい声に作り換えて重ねたものが CCLXXV。形は CCLXXV と同じで、声だけが違う。楽器は何も加えない。142 小節

| 段落 | 小節 | 鳴っているもの |
|---|---|---|
| I. calma の声と鍵盤 | 0〜50 | 2 小節 (8 秒) から声、13.5 秒から鍵盤。鍵盤は小さな音がぽつぽつと鳴る所から、3 分 4 秒に流れ始める。声は 3 分 19 秒まで |
| II. 鍵盤だけ | 50〜78 | 少しずつ大きくなり、前半の山を築いて、止まる (5 分 12 秒) |
| III. calma の声をもう一度 | 78〜126 | 鍵盤が止まった所 (5 分 13 秒) で声が先に入り、2 秒後から白い鍵盤。声は 8 分 24 秒まで |
| IV. 鍵盤だけ | 126〜142 | いちばん大きい所から終わりへ。鍵盤は 9 分 25 秒に終わる |

- **声**: 届いた音声そのまま (モノラル、198.5 秒、話しているのは 5.4〜195.9 秒)。この声は静かに話し始める (20 秒ごとの音量が −31 → −29 → −27 → −26 → −24 dB) ので、tablet267 と同じに、2 つの息継ぎの間 (録音の 50.7 秒と 82.25 秒) で 3 つに分けて、初めの 2 つを 1.7 倍・1.25 倍に持ち上げて置く。声の音は変えない (音量のつまみだけ)
- **鍵盤**: CCLXXIII・CCLXXV と同じ (`level273.py` で強弱の幅を 4 割に)。初めから終わりまで使う。最初の音は 13.5 秒 — 4 小節 (16 秒) に置くと、声の息継ぎ (声の 49.6 秒から 1.4 秒) が鍵盤の音と音の間に来て、音が途切れる (CCLXXV と同じ位置)
- **調**: 鍵盤は前半が黒い鍵盤 (変ニ長調 / 変ロ短調)、後半が白い鍵盤 (ハ長調 / イ短調)。CCLXXV では声の高さを前半と後半で変えたが、この曲の声はそのままなので 2 回とも同じ高さ。声と鍵盤の濁りの指数は前半 0.40、後半 0.37 (CCLXXV の声は 0.37 / 0.37)。話し声は高さが滑らかに動くので、声を何半音ずらしたと仮定しても 0.35〜0.41 に収まる — そのままで濁りは増えない
- 音量の倍率: 声 1.33 (初めの 2 つは 2.26 / 1.66)、鍵盤 0.31 (CCLXXV と同じ)。声は synth.py の faithful の経路 (全体の残響を掛けずに前に)、鍵盤はこれまでのテープと同じ重ね方で後ろに
- 声と鍵盤の比 (20 秒ごと): 1 回目は +4.1〜+14.1 dB (1〜4 kHz では +17〜+30 dB)、2 回目は −1.6〜+5.9 dB (1〜4 kHz では +12〜+24 dB)。声の音量と鍵盤の音の大きさ (上位 10%) の差は、1 回目 +2.1〜+8.9 dB、2 回目 −3.1〜+1.8 dB。鍵盤は 2.4 kHz から上がほとんど無いので、言葉の帯域では声がずっと前に出る
- 測った音量 (段落ごとの平均、4 秒窓の幅): I −17.0 (−20.7〜−14.4) / II −23.5 (−28.8〜−19.5; 鍵盤だけ) / III −15.5 (−18.9〜−13.3) / IV −19.7 dB (−29.1〜−15.5; 鍵盤だけ)。全体 mean −17.4 dB、max −0.6 dB (volumedetect)。CCLXXV より全体が 0.7 dB 小さいのは、この声の波形の山が高いため (持ち上げた話し始めの 48 秒に山がある)。声が入ってからは音は途切れない。0.5 秒窓でいちばん静かな所は −34.8 dB (53 秒、声の息継ぎ)。mp4 は 9 分 35 秒、28.6 MiB (映像 290 kbps、音声 AAC 128 kbps)
- `compose_tablet276.py` (録音だけ; 段は 2 つ: 声・鍵盤。compose_tablet275 から — 声と、声の置き方が違う)

```bash
# calma の声は届いた mp3 を wav にしたもの。鍵盤の録音は CCLXXIII と同じ
python3 level273.py 20261120_024046.wav src/20261120_024046.wav
python3 analyze_chords.py chords276.json src/20261120_024046.wav src/20261108_145525.wav
python3 compose_tablet276.py src chords276.json score_tablet276.json && python3 synth.py score_tablet276.json tablet276.wav && python3 video.py score_tablet276.json tablet276.wav tablet276.mp4
```

## 🎤🎹 Requiem BADA — Tablet Sessions CCLXXVII · L'aureola e la tastiera vera (CCLXXVI を実音で — calma の声と 11/20 02:40 の鍵盤の録音を、どちらも録音のまま重ねて, 変ニ長調 → ハ長調, ♩=60, 9 分 35 秒)

届いたもの: `20261120_024046.mp3` (鍵盤の録音; 前に届いたものと同じ) と「実音で作ってください」。このプロジェクトで「実音」は、録音を加工せずにそのまま流すこと (速さも音高も元のまま、楽器を足さない)。CCLXXVI (calma の声 + 鍵盤) の鍵盤は、強弱の幅を 4 割に縮め (`level273.py`)、60 Hz 以下と 8 kHz 以上を削り、全体の残響を足していた。それをやめて、鍵盤も声も録音のままにする。形は CCLXXVI と同じ。楽器は何も加えない。142 小節。この後に届いた「tablet276 のピアノの音だけにしてください」は CCLXXVIII

| | CCLXXVI | CCLXXVII (実音) |
|---|---|---|
| 鍵盤の強弱 | 幅を 4 割に (初めは +15 dB) | 録音のまま (初めの小さな音は小さいまま、9 分 16 秒かけて 25 dB 大きくなる) |
| 鍵盤の音 | 60 Hz〜8 kHz、全体の残響と左右の遅れを足す | 録音のまま (`synth.py` の faithful の経路: 帯域を削らず、残響も遅れも足さない) |
| 声 | 静かな話し始めを 3 つに分けて持ち上げる (1.7 / 1.25 倍) | 録音のまま (1 回ごとに音量のつまみが 1 つだけ) |
| 鍵盤の最初の音 | 13.5 秒 | 14.0 秒 |

| 段落 | 小節 | 鳴っているもの |
|---|---|---|
| I. calma の声と鍵盤 | 0〜50 | 2 小節 (8 秒) から声、14 秒から鍵盤。鍵盤は録音のままの小さな音がぽつぽつと鳴る所から、3 分 5 秒に流れ始める。声は 3 分 19 秒まで |
| II. 鍵盤だけ | 50〜78 | 少しずつ大きくなり、前半の山を築いて、止まる (5 分 13 秒) |
| III. calma の声をもう一度 | 78〜126 | 鍵盤が止まった所 (5 分 13 秒) で声が先に入り、2 秒後から白い鍵盤。声は 8 分 24 秒まで |
| IV. 鍵盤だけ | 126〜142 | いちばん大きい所から終わりへ。鍵盤は 9 分 25 秒に終わる |

- 変えたのは、録音ごとの音量のつまみ (1 つの録音の中では動かさない) と置く位置だけ。声は 1 回目 0.55、2 回目 0.80 (3 dB 大きく)、鍵盤は 0.55。鍵盤の後半は前半より 14 dB ほど大きいので、声を同じ大きさで置くと、2 回目の声が鍵盤に埋もれ、1 回目は鍵盤がほとんど聞こえない
- **鍵盤の最初の音を 14.0 秒にした訳**: 録音のままだと、鍵盤の出だしは 5〜6 秒ごとに小さな音が 2 秒ほど鳴るだけで、その間はほとんど無音。声の長い息継ぎ (声の 49.6 秒から 1.4 秒) がその無音に重なると、1 秒ほど音が途切れる (13.5 秒のままだと −50 dB を下回る)。鍵盤を 0.1 秒刻みで動かして、声の息継ぎのどこにも鍵盤の音が鳴る位置を選んだ
- 声の静かな話し始めは、鍵盤の小さな出だしとそのまま釣り合うので、持ち上げない
- 声と鍵盤の比 (20 秒ごと): 1 回目 +4.6〜+18.2 dB (1〜4 kHz では +20〜+31 dB)、2 回目 −2.9〜+4.0 dB (1〜4 kHz では +9〜+21 dB)。1 回目は CCLXXVI (+4.1〜+14.1 dB) より声が少し前、2 回目は CCLXXVI (−1.6〜+5.9 dB) とほぼ同じ
- 測った音量 (段落ごとの平均、4 秒窓の幅): I −21.2 (−26.8〜−18.4) / II −25.4 (−35.5〜−19.6; 鍵盤だけ) / III −15.7 (−23.4〜−12.7) / IV −18.0 dB (−28.4〜−13.8; 鍵盤だけ)。CCLXXVI (I −17.0 / II −23.5 / III −15.5 / IV −19.7) より前半が小さい — 鍵盤の録音が小さく始まるため。全体 mean −18.7 dB、max −0.5 dB (volumedetect)。声も鍵盤もモノラルの録音なので、曲もモノラル (左右の相関 1.00)
- **静かな所**: 声のある間は途切れない (0.5 秒窓でいちばん静かな所は −39.7 dB、52 秒、声の長い息継ぎ)。鍵盤だけの所には、録音そのものの音と音の間で −45 dB を下回る所がある (いちばん長いのは 3 分 53 秒からの 1.7 秒; 0.5 秒窓で −50.2 dB)。CCLXXVI では、足した残響がここを埋めていた (−33.8 dB)
- mp4 は 9 分 35 秒、28.4 MiB (映像 290 kbps、音声 AAC 128 kbps)
- `compose_tablet277.py` (録音だけ; 段は 2 つ: 声・鍵盤。compose_tablet276 から — 鍵盤も faithful の経路に、声は分けずに、鍵盤の位置が違う)

```bash
# どちらも届いた mp3 を wav にしただけのもの (鍵盤は level273.py を通さない)
python3 analyze_chords.py chords277.json src/20261120_024046.wav src/20261108_145525.wav
python3 compose_tablet277.py src chords277.json score_tablet277.json && python3 synth.py score_tablet277.json tablet277.wav && python3 video.py score_tablet277.json tablet277.wav tablet277.mp4
```

## 🎹 Requiem BADA — Tablet Sessions CCLXXVIII · La tastiera sola (tablet276 のピアノの音だけに, 変ニ長調 → ハ長調, ♩=60, 9 分 27 秒)

届いた依頼: 「tablet276 のピアノの音だけにしてください」(CCLXXVII を作っている間に届いた)。tablet276 (CCLXXVI — calma の声 + 11/20 02:40 の鍵盤の録音) から声を外して、ピアノ (鍵盤の録音) だけにする。楽器は何も加えない。140 小節

- **ピアノの音は tablet276 と同じ**: `level273.py` で強弱の幅を 4 割にした鍵盤の録音を、これまでのテープと同じ重ね方 (60 Hz〜8 kHz、全体の残響、左右の遅れ) で、初めから終わりまで。左右の広がりも tablet276 のピアノと同じ (左右の相関 −0.10〜−0.36)。和音と波形の表示も tablet276 と同じ。録音のままの音 (実音) で声と重ねたものは CCLXXVII
- **置く位置だけ変える**: tablet276 では声が先に立つように、鍵盤の最初の音を 13.5 秒に置いていた。声が無いので、初めの 2 小節を無音にして、鍵盤の最初の音を 2 小節 (8 秒) に置く

| 段落 | 小節 | 鳴っているもの |
|---|---|---|
| I. 黒い鍵盤 | 0〜45 | 2 小節 (8 秒) から鍵盤。変ニ長調 / 変ロ短調、小さな音が 5〜6 秒ごとに |
| II. 流れ始める | 45〜77 | 2 分 59 秒から途切れずに流れ、少しずつ大きくなり、山を築いて、止まる (5 分 7 秒) |
| III. 白い鍵盤 | 77〜105 | 半音ひとつ下がって、5 分 9 秒から白い鍵盤 (ハ長調 / イ短調) |
| IV. いちばん大きい所から終わりへ | 105〜140 | 7 分から。鍵盤は 9 分 19 秒に終わる |

- 測った音量 (段落ごとの平均、4 秒窓の幅): I −22.0 (−34.9〜−15.3) / II −18.5 (−24.2〜−14.6) / III −16.0 (−23.0〜−11.1) / IV −14.2 dB (−24.6〜−10.8)。全体 mean −17.1 dB、max −0.6 dB (volumedetect)。mp4 は 9 分 27 秒、28.6 MiB (映像 295 kbps、音声 AAC 128 kbps)
- **静かな所**: 声が無いので、録音そのものの音と音の間が聞こえる。0.5 秒窓で −39 dB を下回るのは 16 窓で、ほとんどは初めの 3 分 (小さな音が 5〜6 秒ごとの所)。いちばん静かなのは 2 分 50 秒 (−52.7 dB; 流れ始める前の休み)。tablet276 では、声がここを覆っていた
- `compose_tablet278.py` (録音だけ; 段は 1 つ: 鍵盤。compose_tablet276 から — 声を外し、鍵盤の位置が違う)

```bash
# 鍵盤の録音は CCLXXIII・CCLXXVI と同じ (level273.py を通したもの)
python3 level273.py 20261120_024046.wav src/20261120_024046.wav
python3 analyze_chords.py chords278.json src/20261120_024046.wav
python3 compose_tablet278.py src chords278.json score_tablet278.json && python3 synth.py score_tablet278.json tablet278.wav && python3 video.py score_tablet278.json tablet278.wav tablet278.mp4
```

## 🧪🌀🎹📼 Requiem BADA — Tablet Sessions CCLXXIX · Sintesi ipnotica (tablet89・11/20 02:40 の鍵盤の録音・calma の声を、洗脳的に化学合成して, 変ロ短調 → ニ短調, ♩=60, 9 分 35 秒)

届いたもの: `tablet89.mp4` (LXXXIX — Requiem e Fuga, recto e verso; ニ短調)、`20261120_024046.mp3` (11/20 02:40 の鍵盤の録音)、`20261108_145525_aureola_sensuale_calma.mp3` (calma の声)。どれも前に届いたものと同じ。楽器は何も加えない。142 小節

**化学合成** は LXXXIX (tablet89) を作ったときの言葉 (9/23〜9/29 の録音の主題から、レクイエムとフーガを組み立てた)。今回は 3 つの録音を、調を合わせて 1 つに溶かす:

| 素材 | 使い方 |
|---|---|
| 鍵盤 | tablet276 と同じ音 (`level273.py` で強弱の幅を 4 割に、これまでのテープと同じ重ね方)。高さも速さもそのまま、初めから終わりまで。曲の背骨 |
| tablet89 | 前半は **4 半音下げて** (テープのように速さごと、0.794 倍速 — ゆっくり深く) 鍵盤の黒い鍵盤 (変ロ短調) に溶かす: Requiem I・Fuga I。後半は **元の高さ** で、鍵盤の白い鍵盤 (イ短調 / ハ長調) に: Requiem II から Amen まで |
| 声 | 届いた calma の声そのまま、2 回。静かな話し始めは tablet276 と同じに 3 つに分けて持ち上げる (1.7 / 1.25 倍) |

- **調の合わせ方** (濁りの指数、12 の移し方を全部測った): 鍵盤の前半に tablet89 を重ねると、移さずに 0.46、4 半音下げて 0.23 (いちばん小さい)。後半は移さなくても 0.27 (どの移し方とも同じか小さい)。鍵盤を移す代わりに tablet89 を移す — 鍵盤 (11/20 の演奏) の高さと速さはそのまま。鍵盤が半音下がって白い鍵盤になる所で、tablet89 は元の高さ (ニ短調) に戻る
- **洗脳的 — 主題の出だしが回る**: tablet89 の主題 (09/24 08:53 の主題を 4 倍に伸ばしたもの) の出だし、元の 8〜16 秒 (2 小節) は、16 秒の後に 8 秒へ戻っても響きがほとんど変わらない (継ぎ目の前後の響きの似かた 0.98; 出だしの 20 秒を 1 秒刻みで調べて選んだ)。4 半音下げて (10.1 秒)、0.3 秒ずつ重ねて渡しながら 3 回くり返し、4 回目からそのまま先へ。音量は −34.7 → −29.5 → −26.3 → −23.4 dB (tablet89 だけを測って) と 1 回ごとに 3〜5 dB 上がる

| 段落 | 小節 | 鳴っているもの |
|---|---|---|
| I. 洗脳的な入り | 0〜14 | 2 小節 (8 秒) から声、4 小節から鍵盤の小さな音、6 小節から tablet89 の主題の出だし (4 半音下げて) が 3 回、少しずつ大きく |
| II. Requiem I・Fuga I と黒い鍵盤 | 14〜62 | 4 回目 (54 秒) から tablet89 がそのまま先へ (変ロ短調、ゆっくり)。鍵盤は 3 分 7 秒から流れ始める。声は 3 分 19 秒まで |
| III. 鍵盤だけ | 62〜79 | 4 分 6 秒から、鍵盤が前半の山を築いて、止まる (5 分 15 秒) |
| IV. 声 (2 回目) と Requiem II と白い鍵盤 | 79〜106 | 声が先に入り、2 秒後から白い鍵盤、3 小節後から tablet89 の Requiem II (元の高さ、ニ短調) |
| V. Fuga II、ストレッタ | 106〜134 | 鍵盤のいちばん大きい所。声は 8 分 26 秒まで |
| VI. Amen と鍵盤の終わり | 134〜142 | tablet89 は Amen (ニ長調) で 9 分 18 秒に閉じ、鍵盤の終わりが残る (9 分 27 秒) |

- 重ねる位置 (濁りの指数): 鍵盤の最初の音を 4 小節 (16 秒)、主題の出だしを 6 小節 (24 秒) に — 前半の入りの組み合わせ (鍵盤の最初の音 16〜24 秒 × 出だし 16〜24 秒 × 一節の長さ 2 通り) の中で、全体もくり返しの間も小さい所 (全体 0.21、くり返しの間 0.26)。後半の tablet89 は声の 12 秒後から — 1 秒ずつ動かして、Requiem II と白い鍵盤の濁りがいちばん小さい所 (0.27; 声と同時だと 0.32)。段落ごとには Requiem I 0.24 / Fuga I 0.20 / Requiem II 0.27 / Fuga II 0.28 / ストレッタ 0.25 / Amen 0.21
- 音量の倍率: 声 1.33 (2 回目は 1.25 倍)、鍵盤 0.31 (tablet276 と同じ)、tablet89 は前半 0.24 (鍵盤の小さな音を包む裏に)、後半 0.30。鍵盤と tablet89 は、どちらも鳴っている所でほぼ同じ大きさ (20 秒ごとの差は多くが ±4 dB)
- 声と伴奏 (鍵盤 + tablet89) の比 (20 秒ごと): 1 回目 +2.1〜+10.4 dB (1〜4 kHz では +12〜+20 dB)、2 回目 −2.5〜+5.9 dB (1〜4 kHz では +7〜+14 dB)
- 測った音量 (段落ごとの平均、4 秒窓の幅): I −18.4 (−20.4〜−16.1) / II −18.7 (−26.9〜−15.6) / III −23.9 (−28.4〜−21.0; 鍵盤だけ) / IV −15.3 (−18.3〜−13.3) / V −15.2 (−18.4〜−13.1) / VI −20.8 dB (−24.9〜−17.0)。全体 mean −17.4 dB、max −0.4 dB (volumedetect)。声が入ってからは音は途切れない (0.5 秒窓でいちばん静かな所は −32.1 dB、4 分 59 秒、鍵盤だけの所)。mp4 は 9 分 35 秒、28.8 MiB (映像 290 kbps、音声 AAC 128 kbps)
- `compose_tablet279.py` (録音だけ; 段は 4 つ: 声・鍵盤・tablet89 (下げて)・tablet89 (元の高さ))

```bash
# 鍵盤の録音は CCLXXIII・CCLXXVI と同じ (level273.py を通したもの)。tablet89 の音は tablet89.mp4 から、calma の声は届いた mp3 を wav に
python3 level273.py 20261120_024046.wav src/20261120_024046.wav
python3 analyze_chords.py chords279.json src/20261120_024046.wav src/20261107_089000.wav src/20261108_145525.wav
python3 compose_tablet279.py src chords279.json score_tablet279.json && python3 synth.py score_tablet279.json tablet279.wav && python3 video.py score_tablet279.json tablet279.wav tablet279.mp4
```

## 🎼⛪🎹🌙 Requiem BADA — Tablet Sessions CCLXXX · Fuga che si fa Requiem (tablet117・tablet89・11/20 02:40 の鍵盤の録音の 3 曲を、フーガにレクイエムを醸すように, 変ロ短調 → 変ロ長調, ♩=60, 6 分 31 秒)

届いたもの: `tablet117.mp4` (CXVII — Ninna nanna 10/03、眠りへの曲、12 分 59 秒)、`tablet89.mp4` (LXXXIX — Requiem e Fuga)、`20261120_024046.mp3` (11/20 02:40 の鍵盤の録音)。tablet89 と鍵盤は前に届いたものと同じ。楽器は何も加えない。96 小節

**3 曲を、フーガの 3 つの声部のように順に入れる**:

| 声部 | 素材 | 入り |
|---|---|---|
| 1 つ目 | tablet89 のフーガ I・フーガ II・ストレッタ。**4 半音下げて** (テープのように速さごと、0.794 倍速) 変ロ短調に — ゆっくり深いフーガ。フーガ I は主題が 1 声だけで始まる、本物のフーガの提示部 | 2 小節 (8 秒) |
| 2 つ目 | 鍵盤の録音の前半 (黒い鍵盤、変ロ短調)。tablet276 と同じ音 (`level273.py` で強弱の幅を 4 割に)。高さも速さもそのまま | 26 秒 (最初の小さな音) |
| 3 つ目 | tablet117 の後半 — 眠りの段 (変ロ短調、10/03 13:27 の実音のピアノ) から、変ロ長調の共鳴で閉じる所まで (元の 575〜778 秒)。そのまま | 2 分 54 秒 (ストレッタ; 元の 575 秒の静けさから 2 分 49 秒に立ち上がる) |

- **調**: 3 曲とも変ロ短調にそろう。tablet117 は変ロ短調で始まり変ロ長調で閉じる、鍵盤の前半は黒い鍵盤 (変ロ短調 / 変ニ長調)、tablet89 (ニ短調) は 4 半音下げて変ロ短調、その Amen (ニ長調) は変ロ長調になる。鍵盤の後半 (白い鍵盤、イ短調) は tablet117 と濁る (どう移しても濁りの指数 0.34 以上) ので使わない
- **レクイエムを醸す**: tablet89 の段落を「フーガ → レクイエム」の順に並べ直す (どれも段落の切れ目で切り、継ぎ目は 1 秒ずつ重ねて渡す): フーガ I → フーガ II → ストレッタ (ここまで元の順で、フーガ II とストレッタは元でも続いている) → Requiem I → Amen。フーガが進むにつれて声部が増え、ストレッタで 3 つがそろい、そのままレクイエムに変わって、Amen で閉じる

| 段落 | 小節 | 鳴っているもの |
|---|---|---|
| I. フーガ I | 0〜22 | 2 小節から tablet89 のフーガ I (主題が 1 声で)。26 秒から鍵盤が 2 つ目の声部として |
| II. フーガ II | 22〜42 | 別の主題 (09/24 08:53) の 4 声フーガ。鍵盤は黒い鍵盤のまま |
| III. ストレッタ | 42〜57 | 6 つの主題が次々に。tablet117 が 3 つ目の声部として入る |
| IV. Requiem I | 57〜88 | 伸ばした主題がゆっくり。鍵盤が山を築いて止まり (5 分 25 秒)、tablet117 は変ロ長調の共鳴へ |
| V. Amen | 88〜96 | 変ロ長調。tablet117 の変ロ長調の終わりと一緒に閉じる |

- **重ねる位置** (濁りの指数): 並べ方 6 通りと、鍵盤・tablet117 の入りを 4 秒ずつ (段落の継ぎ目を決めてからは 1 秒ずつ) 動かして、3 組 (tablet89 と鍵盤、tablet89 と tablet117、鍵盤と tablet117) の重みつきの平均がいちばん小さい所 (0.20; これまでのテープどうしは 0.15〜0.27)。この並べ方だけ、3 つが 157 秒そろって鳴る (Requiem I を後ろに 2 つ並べると 0.20〜0.22 で同じくらいだが、鍵盤と tablet117 の重なりが 40〜80 秒しかない)。段落ごとには、鍵盤と: フーガ I 0.28 / フーガ II 0.19 / ストレッタ 0.22 / Requiem I 0.19。tablet117 と: ストレッタ 0.15 / Requiem I 0.23 / Amen 0.12。鍵盤と tablet117: 0.21
- 音量の倍率: tablet89 0.30、鍵盤 0.35 (tablet276 より 1 dB 大きく — 1 声で始まるフーガに並ぶように)、tablet117 0.42。入りの大きさは、フーガ I の主題 −23.2 dB、鍵盤 −21.8 dB、tablet117 −22.0 dB とそろう。3 つがそろう Requiem I では tablet89 −18.7 / 鍵盤 −18.5 / tablet117 −19.7 dB
- 測った音量 (段落ごとの平均、4 秒窓の幅): I −17.3 (−25.4〜−14.5) / II −15.9 (−21.5〜−11.5) / III −13.1 (−15.6〜−11.7) / IV −14.2 (−18.9〜−10.7) / V −24.6 dB (Amen で消えていく)。全体 mean −15.5 dB、max −0.5 dB (volumedetect)。音が途切れる所はない (−39 dB を下回るのは、Amen の最後の和音が消えていく 6 分 11 秒から後だけ)。mp4 は 6 分 31 秒、26.9 MiB (映像 460 kbps、音声 AAC 128 kbps)
- `compose_tablet280.py` (録音だけ; 段は 3 つ: tablet89・鍵盤・tablet117)

```bash
# tablet89・tablet117 の音は mp4 から、鍵盤の録音は CCLXXIII・CCLXXVI と同じ (level273.py を通したもの)
python3 level273.py 20261120_024046.wav src/20261120_024046.wav
python3 analyze_chords.py chords280.json src/20261107_089000.wav src/20261107_117000.wav src/20261120_024046.wav
python3 compose_tablet280.py src chords280.json score_tablet280.json && python3 synth.py score_tablet280.json tablet280.wav && python3 video.py score_tablet280.json tablet280.wav tablet280.mp4
```

## 🎹🎹🌙 Requiem BADA — Tablet Sessions CCLXXXI · Due notti, una tastiera (11/20 02:40 と 11/21 04:16 の鍵盤の録音をミックス, 変ニ長調 ⇄ ハ長調, ♩=60, 13 分 11 秒)

届いたもの: `20261120_024046.mp3` (11/20 02:40 の鍵盤の録音; 前に届いたものと同じ。ここでは A)、`20261121_041625.mp3` (新しい鍵盤の録音、8 分 34 秒、モノラル。ここでは B)、「ミックスでお願いします」。このプロジェクトで 2 つの音声の「ミックス」は、楽器を加えずに 2 つを重ねること (CLXXVIII・CLXXIX)。楽器は何も加えない。196 小節

**新しい録音 (B) の形** (録音から読んだもの)。A と同じ鍵盤 (2.4 kHz から上はほとんど無い)。A は黒い鍵盤から白い鍵盤へ 1 度だけ移るが、B は何度も行き来する:

| B の時間 | 鍵盤 |
|---|---|
| 0〜58 秒 | 黒い鍵盤 (変ニ長調 / 変ロ短調)。小さな音で始まる |
| 58.6 秒〜1 分 50 秒 | 白い鍵盤 (ハ長調 / イ短調)。最初の音はファ |
| 1 分 52 秒〜2 分 1 秒 | 黒い鍵盤へ 9 秒だけ寄り道 |
| 2 分 1 秒〜4 分 48 秒 | 白い鍵盤。2 分 17 秒から 5.7 秒の休み、3 分 48 秒に黒い鍵盤の大きな和音 5 つ |
| 4 分 49 秒〜5 分 43 秒 | 黒い鍵盤 |
| 5 分 43 秒〜7 分 30 秒 | 白い鍵盤。6 分 32 秒〜6 分 46 秒はごく小さな音 |
| 7 分 30 秒〜8 分 19 秒 | 黒い鍵盤 |
| 8 分 19 秒〜8 分 34 秒 | 白い鍵盤 (イ短調) で終わる |

- **速さも音の高さも変えない**: 黒い鍵盤の音と白い鍵盤の音は半音ずれているので、重ねると濁る (濁りの指数: 黒に黒 0.18〜0.24、白に白 0.29〜0.32、黒に白 0.47〜0.55)。テープのように半音ずらせば合う (0.26〜0.33) が、録音の音が変わる。ずらさずに、置く位置だけで合わせる
- **同じファを重ねる**: A も B も、白い鍵盤の最初の音は同じファ (A は 301.013 秒、B は 58.585 秒)。この 2 つのファが同時に鳴るように B を置く (B の g 秒は A の g + 242.428 秒)。B の黒い鍵盤の出だしは A の黒い鍵盤の終わりに、B の白い鍵盤は A の白い鍵盤に重なる。A が 2 秒止まる所は、B のレ・ミが埋める
- **B の休みを 22 秒長く**: B の白い鍵盤 (230 秒) は A の白い鍵盤 (252 秒) より 22 秒短い。そのままだと、A の終わりの山の上で B が先に黒い鍵盤へ戻って濁る (4 秒窓の指数 0.41〜0.66)。B は自分の 2 分 17 秒から 5.7 秒休んでいる (無音)。この休みを 22 秒長くして (B を止めて待たせるだけ; 音は切らない)、B が黒い鍵盤へ戻る音を A の最後の音の 2.7 秒後に置く。すると、B の小さな繋ぎが A の山の前の静かな所に、B の大きな所が A の山に重なり、A が終わる所で B が黒い鍵盤へ移る。重なっている所の指数は 0.326 → 0.313、終わりの山は 0.25〜0.42
- **寄り道の 2 か所は B を小さく**: B が白い鍵盤の間に黒い鍵盤へ寄り道する 2 か所 (9 秒の寄り道と、大きな和音 5 つ) は、A の白い鍵盤とぶつかる。そこだけ B のつまみを下げる (寄り道は 12 dB、和音は 18 dB — 和音はそのままだと A より 6 dB 大きい)。どちらも A より約 13 dB 小さく鳴る。つまみは同じ録音どうしのクロスフェードで動かす (音は切らない)
- **ピアノの音は tablet276 と同じ**: 2 つとも `level273.py` で強弱の幅を 4 割に (B はもともと幅が狭く、つまみは 0〜+8.7 dB)、これまでのテープと同じ重ね方 (60 Hz〜8 kHz、全体の残響、左右の遅れ)

| 段落 | 小節 | 鳴っているもの |
|---|---|---|
| I. 11/20 の鍵盤 — 黒い鍵盤 | 0〜45 | 2 小節 (8 秒) から。小さな音が 5〜6 秒ごとに |
| II. 流れ始める | 45〜61 | 2 分 59 秒から途切れずに流れ、少しずつ大きくなる |
| III. 11/21 の鍵盤が入る | 61〜76 | 4 分 9 秒から、黒い鍵盤に黒い鍵盤 |
| IV. 同じファから白い鍵盤へ | 76〜103 | 5 分 4 秒、2 つとも白い鍵盤へ。11/21 は 6 分 23 秒から 28 秒休む |
| V. 11/21 が戻る — 一緒に山へ | 103〜139 | 6 分 51 秒から、また 2 つで。8 分 54 秒に 11/20 の終わりの山 |
| VI. 11/21 だけ — 黒い鍵盤 | 139〜153 | 9 分 16 秒から。11/20 は 9 分 19 秒に終わる |
| VII. 11/21 だけ — 白い鍵盤 | 153〜179 | 10 分 11 秒から。10 分 59 秒〜11 分 14 秒はごく小さな音 |
| VIII. 黒い鍵盤、白い鍵盤で終わる | 179〜196 | 11 分 57 秒から黒い鍵盤、12 分 46 秒から白い鍵盤、13 分 1 秒に終わる |

- 音量の倍率: A 0.31 (tablet276・278 と同じ)、B 0.35。重なる所の釣り合い (B − A): 白い鍵盤の前半 +0.5 dB、後半 −1.6 dB、山 −0.3 dB。ファが重なる 1 秒は −11 dB で、前後 (−15〜−18 dB) より大きい
- 測った音量 (段落ごとの平均、4 秒窓の幅): I −23.9 (−36.8〜−17.1) / II −22.0 (−26.2〜−18.5) / III −17.5 (−22.4〜−15.5) / IV −15.6 (−21.7〜−11.3) / V −13.7 (−21.3〜−11.1) / VI −17.1 (−25.2〜−13.1) / VII −17.6 (−38.7〜−12.8) / VIII −17.3 dB (−24.0〜−14.0)。全体 mean −17.1 dB、max −0.4 dB (volumedetect)。mp4 は 13 分 11 秒、28.9 MiB (映像 175 kbps、音声 AAC 128 kbps)
- **静かな所**: できあがった mp4 の音で、0.5 秒窓が −45 dB を下回るのは 8 窓。初めの 3 分 (A の小さな音が 5〜6 秒ごとの所) に 6 窓、B のごく小さな音の所 (11 分 3 秒) に 2 窓。どちらも続くのは 1 秒まで (いちばん静かなのは 2 分 50 秒の −54.7 dB; A が流れ始める前の休みで、tablet278 と同じ所)。2 つの録音の継ぎ目に途切れは無い (B の休みの間は −14〜−21 dB、A から B への受け渡しは −12〜−26 dB)
- `compose_tablet281.py` (録音だけ; 段は 2 つ: 11/20 の鍵盤・11/21 の鍵盤)

```bash
# 2 つの鍵盤の録音は、どちらも level273.py を通したもの (11/20 の方は CCLXXIII・CCLXXVI と同じ)
python3 level273.py 20261120_024046.wav src/20261120_024046.wav
python3 level273.py 20261121_041625.wav src/20261121_041625.wav
python3 analyze_chords.py chords281.json src/20261120_024046.wav src/20261121_041625.wav
python3 compose_tablet281.py src chords281.json score_tablet281.json && python3 synth.py score_tablet281.json tablet281.wav && python3 video.py score_tablet281.json tablet281.wav tablet281.mp4
```

## 🎄🌙🎹🎹 Requiem BADA — Tablet Sessions CCLXXXII · Requiem della Notte Santa (CCLXXXI のミックスを、クリスマスの聖夜の、しっとりするレクイエムに, 変ニ長調 ⇄ ハ長調, ♩=60, 13 分 51 秒)

届いた依頼: 「クリスマスの聖夜に、しっとりするレクイエムに仕上げてください」(新しい音声は無い)。CCLXXXI (11/20 02:40 と 11/21 04:16 の鍵盤の録音のミックス) を仕上げ直す、と読んだ。素材は同じ 2 つの録音だけ (11/20 が A、11/21 が B)。楽器は何も加えない (鐘もキャロルも足さない)。速さも音の高さも変えない。206 小節

**しっとり = 音量を抑えて、打鍵をやわらかく、響きを途切れさせず、静かに始まり静かに消える**:

| | CCLXXXI | CCLXXXII |
|---|---|---|
| 強弱の幅 (ゆっくりしたつまみ) | 4 割 | 2 割 5 分 |
| 強い打鍵 | そのまま | 強く弾いた音だけ、超えた分を半分に (最大 8.8 dB)。余韻が少し長く残る |
| 響きの尾 | 5 秒で切れる | 8 秒まで (減り方も量も同じ) |
| 雑音 | そのまま | 3 kHz から上を落とす (鍵盤の音は 2.4 kHz まで)。録音を始めた時の物音は入れない |
| 1 つで鳴る所と 2 つで鳴る所の差 | 10 dB (−23.9 / −13.7 dB) | 6 dB (−24.4 / −18.0 dB) |
| 全体の大きさ | 平均 −17.1 dB、山 −0.4 dB | 平均 −20.4 dB、山 −3.9 dB |
| 終わり | B の和音で終わる | B がだんだん小さくなり、A の初めの小さな音に戻って消える |

- **`soften282.py`** (新しい道具; 音量のつまみと、雑音だけの帯域を落とすこと): (0) 3 kHz から上を落とす (1) ゆっくりしたつまみ — `level273.py` と同じやり方で、強弱の幅を 0.25 倍に (A は +0〜+18.5 dB、B は +0〜+10.9 dB) (2) 柔らかい打鍵 — 音の山が基準 (鳴っている所の中央値) を超えた分を半分に (2:1、境目は 6 dB の幅でなだらかに)。つまみは音より 5 ミリ秒先に動かし、1 秒に 12 dB で戻す。抑えた量は鳴っている所の平均で 2.0 dB (3) 曲の中の大きさの流れを書き込む。山と平均の比は A 18.6 → 15.8 dB、B 17.8 → 14.6 dB。柔らかい打鍵で歪みが出ていないことは、大きい所の 2.4 kHz から上の配分で確かめた (+1〜2 dB — 抑えた量の平均と同じで、雑音が相対的に上がっただけ)
- **形** — レクイエム (フォーレのレクイエムのように、怒りの日は無く、In paradisum で閉じる):

| 段落 | 小節 | 始まり | 鳴っているもの |
|---|---|---|---|
| I. Introitus | 0〜45 | 0:08 | A の小さな音が 5〜6 秒ごとに (黒い鍵盤)。1:06 から 2:00 まで、B の黒い鍵盤の出だしが重なる |
| II. Kyrie | 45〜76 | 2:59 | A が途切れずに流れ始める |
| III. Sanctus | 76〜103 | 5:04 | 同じファで B が入り、2 つとも白い鍵盤へ。B は 6:23 から 28 秒休む |
| IV. Agnus Dei | 103〜139 | 6:51 | B が戻る。2 つで、やわらかな山へ (8:54)。A が終わる (9:19) |
| V. Lux aeterna | 139〜196 | 9:16 | B だけ。黒い鍵盤と白い鍵盤を行き来しながら、だんだん小さく |
| VI. In paradisum | 196〜206 | 13:04 | A の初めの小さな音がもう一度。終わりの 18 秒で消える |

- **B の黒い鍵盤の出だしを、初めへ移した**: CCLXXXI では A の流れる所の上 (4:05〜5:04) にあって、A に半分隠れていた。A のぽつぽつ鳴る所の上に置くと、A の音と音の間を B の音が埋める (B を A の 59 秒目から置く。A だけだと 17 秒ある静かな窓が 1 秒に、濁りの指数は 0.17 — 黒い鍵盤どうし)。B は 58.4 秒 (黒い鍵盤の最後の音が消えた所) で一度下がり、白い鍵盤の最初のファ (58.585 秒) で、A の同じファと同時に入り直す。切れ目は B の音が消えた所
- **CCLXXXI から変えていない所**: 同じファを重ねる置き方 (B の g 秒は A の g + 242.428 秒)、B の休みを 22 秒長くすること、B が黒い鍵盤へ寄り道する 2 か所を小さくすること (A より 12〜13 dB 小さい)
- **大きさの流れ** (`soften282.py` に書き込んだもの; 「録音の秒:dB」、間はまっすぐつなぐ): A `0:-1,176:-1,300:-2,301.2:-2,306:-3.5,556.3:-3.5` — 2 つで鳴る後半を 3.5 dB 下げる。B `0:-5,58.40:-5,58.45:-5.5,70:-3.5,286:-3.5,300:-2,343:-2,449:-4.5,498:-6,513.88:-7.5` — 出だしは −5 dB、ファからそっと入り (−5.5 → −3.5 dB)、ひとりになると少し上げ (−2 dB)、終わりへ −7.5 dB まで下げる
- **終わり**: B の録音が終わって 3 秒後 (余韻が消えきる前) に、A の初めの小さな音 (録音の 4.4〜41 秒) がもう一度鳴り、終わりの 18 秒で消える。レクイエムの終わりに初めの言葉 (Requiem aeternam) が戻るのと同じ形。最後に聞こえるのは変ト (A の 36.4 秒の音)
- 音量の倍率: A 0.233、B 0.232 (CCLXXXI の 0.31・0.35 に、流れを書き込んだぶんの録音全体の rms の変化 −2.48・−3.56 dB を戻したもの)。終わりの A は 0.8 倍。仕上げの基準 0.70 (曲の山 0.390 に合わせるより 5 dB 小さく)。重なる所の釣り合い (B − A): 出だし −2.4 dB、白い鍵盤の前半 +1.0 dB、後半 −0.6 dB、山 +0.7 dB
- 測った音量 (段落ごとの平均、4 秒窓の幅): I −22.5 (−32.2〜−18.3) / II −20.8 (−24.8〜−16.9) / III −18.8 (−24.0〜−15.7) / IV −17.8 (−24.1〜−15.2) / V −21.1 (−37.3〜−16.6) / VI −26.8 dB (−40.7〜−22.8)。I の中は、A だけの所 −24.4 dB、B の出だしが重なる所 −20.6 dB。V は −19.7 → −20.9 → −23.2 dB と下がる。全体 mean −20.4 dB、max −3.9 dB (volumedetect)。mp4 は 13 分 51 秒、28.4 MiB (映像 155 kbps、音声 AAC 128 kbps)
- **静かな所**: できあがった mp4 の音で、初めの音 (8 秒) から消え際 (13 分 28 秒) まで、0.5 秒窓が −45 dB を下回る所は無い (いちばん静かなのは 11 分 3 秒の −44.6 dB — B のごく小さな音の所。CCLXXXI は 8 窓あった)。初めの 2 小節は本当の無音 (CCLXXXI は −48〜−51 dB の物音があった)。終わりの 18 秒で消えていく中に、1 窓だけ −48 dB がある (13 分 32 秒)
- `soften282.py` (録音の仕上げ)、`compose_tablet282.py` (録音だけ; 段は 2 つ: 11/20 の鍵盤・11/21 の鍵盤)

```bash
# 2 つの鍵盤の録音を soften282.py でしっとりに (幅 0.25 倍、打鍵 2:1、大きさの流れ)
python3 soften282.py 20261120_024046.wav src/20261120_024046.wav 0.25 2.0 "0:-1,176:-1,300:-2,301.2:-2,306:-3.5,556.3:-3.5"
python3 soften282.py 20261121_041625.wav src/20261121_041625.wav 0.25 2.0 "0:-5,58.40:-5,58.45:-5.5,70:-3.5,286:-3.5,300:-2,343:-2,449:-4.5,498:-6,513.88:-7.5"
python3 analyze_chords.py chords282.json src/20261120_024046.wav src/20261121_041625.wav
python3 compose_tablet282.py src chords282.json score_tablet282.json && python3 synth.py score_tablet282.json tablet282.wav && python3 video.py score_tablet282.json tablet282.wav tablet282.mp4
```

## 🧩🌙☀️ Requiem BADA — Tablet Sessions CCLXXXIII · Sollievo e mente chiara (tablet280・tablet281・tablet282 をミックス — ホッと一安心して、頭に仕切りができる曲に, 変ロ短調 → 変ロ長調 → ハ長調, ♩=60, 10 分 39 秒)

届いたもの: `tablet280.mp4`・`tablet281.mp4`・`tablet282.mp4` (こちらで作ったものと同じファイル) と、依頼の言葉。言葉は薬にたとえた気分だった: 不安をほどく薬と眠りに入る薬を合わせたような「ホッと一安心する曲」、食後に「バタンキューにならない」、「思考に仕切りが出来る抗うつ剤になっている曲」。**薬の働きを音で作ることはできない (曲は薬の代わりにならない)**。言葉が指している気分を、音の言葉に直した。楽器は何も加えない。速さも音の高さも変えない。158 小節

| 言葉 | 音でしたこと |
|---|---|
| ホッと一安心 | 小さな音量 (平均 −19.6 dB)、やわらかい打鍵 (tablet282 の仕上げ)。短調の夜が、長調の Amen で解ける |
| バタンキューにならない | 急に上がらず、急に落ちない: 鍵盤が入ってからの段落の大きさは 2.4 dB (II から VII の平均が −20.2〜−17.8 dB) の幅に収まる (Amen だけ静かに沈む)。いちばん大きい 1 秒でも平均より 6.8 dB 上。消え入らず、はっきりした和音 (ド・ミ) で閉じる |
| 思考に仕切りができる | 仕切り = 段落。フーガ (声部が順番に入る) を骨組みに、7 つの段落を小節の線に揃える。大きな境目は同じ 1 つの音 (ファ) |
| 抗うつ (気分が上がる) | 調が明るくなっていく: 変ロ短調 → 変ロ長調 → ハ長調。後半 (白い鍵盤) は前半より 1.3 dB 大きい |

- **段に分けて混ぜ直した** (`make_stems283.py`): 3 曲とも同じ 11/20 02:40 の鍵盤の録音が入っている。できあがった曲をそのまま重ねると、その鍵盤だけが 3 つ重なって大きくなり、フーガや 11/21 の鍵盤が埋もれる。そこで、それぞれの曲を、その曲の楽譜と同じ作り方 (同じ音量、同じ響き、同じ仕上げの基準) で段 (ステム) ごとに書き出した。段を足すと元の曲に戻る (差 −46 dB 以下)。段はそのまま鳴らす (帯域を削らず、響きも足さない — 響きは段の中にある)
- **3 曲の役割**:

| 曲 | 役割 | 使った段 |
|---|---|---|
| tablet280 | 骨組み (順序) | フーガ I → フーガ II → ストレッタ → Requiem I → Amen の段と、tablet117 の段。そのままの順、そのままの位置で |
| tablet282 | 夜の鍵盤 (安心) | tablet280 の鍵盤の段を、同じ録音・同じ位置の tablet282 の鍵盤 (しっとりの仕上げ) に置き換える。11/21 の鍵盤の黒い鍵盤の出だしも、tablet282 と同じ位置に (フーガ II の入り) |
| tablet281 | 光 (はっきり) | 白い鍵盤の二重奏。tablet282 の同じ所と、同じ位置で半分ずつ重ねる (同じ録音なので 1 つの音になる: 相関 0.98、ずれ 0 サンプル) |

- **形** (♩=60、1 小節 = 4 秒):

| 段落 | 小節 | 始まり | 鳴っているもの |
|---|---|---|---|
| I. Fuga I | 0〜22 | 0:08 | フーガの主題が 1 声で (変ロ短調、tablet89 を 4 半音下げたもの)。0:26 から 11/20 の鍵盤の小さな音 |
| II. Fuga II | 22〜42 | 1:28 | 別の主題の 4 声フーガ。1:24 から 2:18 まで、11/21 の鍵盤の黒い鍵盤の出だし |
| III. Stretto | 42〜57 | 2:48 | 主題が次々に。2:54 から tablet117 (眠りの曲)。3:17 から鍵盤が流れ始める |
| IV. Requiem I | 57〜88 | 3:48 | 伸ばした主題がゆっくり。鍵盤は 5:22、ファの手前で止まる |
| V. Amen | 88〜92 | 5:52 | 変ロ長調。ホッと一安心 |
| VI. Luce | 92〜119 | 6:08 | 2 つの鍵盤が同じファで入り、白い鍵盤 (ハ長調 / イ短調) へ。11/21 は 7:27 から 28 秒休む |
| VII. Chiarezza | 119〜158 | 7:56 | また 2 つで。9:58 に山。10:20 にド・ミで閉じる |

- **仕切りのファ**: 鍵盤の録音は 2 つとも、黒い鍵盤から白い鍵盤へ移る最初の音がファ (CCLXXXI)。ファは変ロ長調の 5 番目の音で、ハ長調の 4 番目の音。Amen (変ロ長調) の余韻の上にファが 1 つ鳴って (92 小節ちょうど)、白い鍵盤が始まる。夜の鍵盤は、そのファの手前 (5:22) で止めてある。ファそのものは tablet282 のやわらかい音だけで鳴り、tablet281 の方は 12 秒かけて入る
- **終わり**: 11/20 の鍵盤の最後の音 (ファ・ラ) の上で、11/21 の鍵盤がシ・ファ (ソの和音) からド・ミへ進む — ハ長調のはっきりした終止。録音ではその 0.8 秒後に黒い鍵盤へ戻るので、戻る手前で止めた (`make_stems283.py`; 響きの尾は残る)。11/20 の録音の終わりのかすかな物音は入れない
- **大きさ** (段ごとの倍率 = 元の曲の中で鳴っていた大きさからの差): フーガ −5 dB (鍵盤が止まってからは −1.5 dB)、tablet117 −6 dB (同じく 0 dB)、夜の鍵盤 −2.5 dB、11/21 の出だし +0.5 dB、白い鍵盤は tablet281 −10.3 dB と tablet282 −5 dB (2 つが同じ大きさになる所)。仕上げの基準 1.31 (曲の山 0.729)。段ごとの大きさは、I でフーガ −23.0 / 鍵盤 −26.8 dB (フーガが前)、VI で 11/20 −22.4 / 11/21 −21.7 dB
- 測った音量 (段落ごとの平均、4 秒窓の幅): I −22.4 (−30.8〜−19.5; 初めの 18 秒は主題が 1 声) / II −20.2 (−23.4〜−17.3) / III −18.7 (−21.6〜−17.1) / IV −19.5 (−22.5〜−16.5) / V −23.4 (−27.1〜−20.9) / VI −19.5 (−26.0〜−15.6) / VII −17.8 dB (−24.8〜−15.2)。前半 (0:26〜5:52) −19.8 dB、後半 (6:08〜10:20) −18.5 dB。いちばん大きい 1 秒は 8:17 の −12.8 dB。全体 mean −19.6 dB、max −4.0 dB (volumedetect)。mp4 は 10 分 39 秒、28.5 MiB (映像 245 kbps、音声 AAC 128 kbps)
- **静かな所**: できあがった mp4 の音で、初めの音 (8 秒) から最後の和音 (10 分 20 秒) まで、0.5 秒窓が −45 dB を下回る所は無い。鍵盤が入ってから (0:26〜) いちばん静かなのは 9:56 の −30.2 dB (山の手前の小さな繋ぎ)。初めの 2 小節は無音。継ぎ目: 鍵盤が止まる所 (5:16〜5:30) は −19〜−22 dB のまま途切れない。Amen の余韻 (−28 dB) の上にファが −18 dB で入る。最後の和音は 6 秒かけて、響きの尾で消える
- `make_stems283.py` (3 曲の段の書き出し)、`compose_tablet283.py` (段だけ; 段は 4 つ: フーガ・tablet117・11/20 の鍵盤・11/21 の鍵盤)

```bash
# 3 曲の楽譜 (score_tablet280.json・281・282 — それぞれの節の作り方でできる) から、段を書き出す
python3 make_stems283.py score_tablet280.json score_tablet281.json score_tablet282.json stems
python3 analyze_chords.py chords283.json stems/s280_fuga.wav stems/s280_117.wav stems/s281_a.wav stems/s281_b.wav stems/s282_a.wav stems/s282_b.wav
python3 compose_tablet283.py stems chords283.json score_tablet283.json && python3 synth.py score_tablet283.json tablet283.wav && python3 video.py score_tablet283.json tablet283.wav tablet283.mp4
```

## 🕯️🌙🔁 Requiem BADA — Tablet Sessions CCLXXXIV · Mantra della Notte Santa (2 つの鍵盤の録音と tablet89 をミックス — 聖夜に、洗脳的で気持ちよく、ホッとして、頭に仕切りができる曲に, 変ロ短調 → ハ長調, ♩=60, 9 分 51 秒)

届いたもの: `20261120_024046.mp3`・`20261121_041625.mp3` (2 つの鍵盤の録音)、`tablet89.mp4` (LXXXIX — Requiem e Fuga)。どれも前に届いたものと同じファイル。依頼の言葉は CCLXXXIII と同じ薬にたとえた気分 (ホッと一安心、バタンキューにならない、思考に仕切りが出来る抗うつ剤) に、「聖夜に合った洗脳的で有りながら、気持ちよく、ホッと胸が降圧剤で有りながら、抗うつ剤になっている曲」が加わった。**薬の働きを音で作ることはできない (曲は降圧剤や抗うつ剤の代わりにならない)**。言葉が指している気分を、音の言葉に直した。楽器は何も加えない。146 小節

| 言葉 | 音でしたこと |
|---|---|
| 聖夜 | 黒い鍵盤の小さな音で始まる夜 (tablet282 のしっとりの仕上げ)。2 小節の無音、2 小節から鍵盤、4 小節から主題 |
| 洗脳的で、気持ちよく | tablet89 の主題の出だし (2 小節) が、3 回ずつ回る。夜は 4 半音下げて、光の中では元の高さで。同じ言葉が、明るく戻ってくる |
| 胸がホッとする (血圧が下がるように) | 主題は下りていく 3 つの音 (伸ばしたラの下を、ラ・ソ・ファ)。夜の脈はゆっくり (4 半音下げた tablet89 は ♩=48)。小さな音量 (平均 −20.2 dB)、山を作らない |
| ホッと一安心 | やわらかい打鍵。終わりは、ハ長調のはっきりした終止の後に、ハ長調の Amen が重なって消える |
| バタンキューにならない | 段落ごとの大きさを揃える (II から VII の平均が −21.4〜−18.3 dB、3.1 dB の幅)。いちばん大きい 1 秒でも平均より 6.9 dB 上 |
| 思考に仕切りができる | 仕切り = 段落。8 つの段落。回る主題が境目に立つ (初めと、白い鍵盤の真ん中)。大きな境目は同じ 1 つの音 (ファ) |
| 抗うつ (気分が上がる) | 調が明るくなっていく: 変ロ短調 → ハ長調。主題は長 3 度上で戻る。後半は前半より 2.7 dB 大きい |

- **素材と移し方**: 鍵盤の録音は 2 つとも tablet282 と同じ音 (`soften282.py`)、速さも音の高さもそのまま。tablet89 (ニ短調) はテープのように速さごと移す: 夜は 4 半音下げて変ロ短調に (CCLXXIX・CCLXXX と同じ; 0.794 倍速)、主題が戻る所は元の高さ、Amen は 2 半音下げてハ長調に (0.891 倍速)
- **回る主題** (洗脳的): tablet89 の元の 8〜16 秒。伸ばしたラ (A4) の下を、ラ → ソ → ファと下りていく。16 秒の後に 8 秒の頭へ戻っても響きがほとんど変わらない (CCLXXIX で確かめた一節)。0.3 秒ずつ重ねて 3 回、少しずつ大きく
  - 夜 (4 半音下げて、10.1 秒 × 3): 中心の音はファ。4 小節 (16 秒) から。4 回目 (46 秒) からそのまま Requiem I・Fuga I へ。鍵盤との濁りの指数 0.21 (CCLXXIX と同じ間合い)、B の出だしとは 0.19〜0.23
  - 光 (元の高さ、8 秒 × 3): 中心の音はラ。B が休む 28 秒の間 (6:24〜6:48) に。白い鍵盤との濁りの指数 0.22 (ラ・ソ・ファはどれも白い鍵盤)。5 半音下げると 0.26〜0.30、4 半音下げたままだと 0.43〜0.47
- **ファ**: 4 半音下げた主題の中心の音はファ。鍵盤の録音は 2 つとも、黒い鍵盤から白い鍵盤へ移る最初の音がファ (CCLXXXI)。夜の間ずっと回っていたファが、仕切りの音になる
- **Amen**: tablet89 の終わりは、ニ長調の和音 (レ・ファ♯・ラ) が消えていく所。2 半音下げるとハ長調の和音 (ド・ミ・ソ) になる。B の鍵盤がシ・ファからド・ミへ閉じる所 (9:16) に重ねる。元の 373.5 秒から使う (その前はストレッタの終わりの短調の響きが残っていて、ハ長調と濁る)
- **形** (♩=60、1 小節 = 4 秒):

| 段落 | 小節 | 始まり | 鳴っているもの |
|---|---|---|---|
| I. Notte | 0〜12 | 0:08 | 11/20 の鍵盤の小さな音。0:16 から主題の出だしが 3 回、少しずつ大きく (4 半音下げて) |
| II. Requiem | 12〜39 | 0:46 | 4 回目からそのまま Requiem I (変ロ短調、ゆっくり)。1:06 から 2:00 まで、11/21 の鍵盤の黒い鍵盤の出だし |
| III. Fuga | 39〜59 | 2:37 | Fuga I (声が順番に入る)。11/20 の鍵盤は 2:59 から途切れずに流れ始める |
| IV. Sola | 59〜76 | 3:58 | tablet89 が閉じて、11/20 の鍵盤だけ。ファへ向かう |
| V. Luce | 76〜96 | 5:04 | 2 つの鍵盤が同じファで、白い鍵盤 (ハ長調 / イ短調) へ |
| VI. Mantra | 96〜103 | 6:24 | 11/21 が休む間に、主題の出だしが元の高さで 3 回戻る |
| VII. Chiarezza | 103〜139 | 6:51 | また 2 つで。8:54 に山 |
| VIII. Amen | 139〜146 | 9:16 | ド・ミで閉じる。tablet89 の Amen がハ長調で重なって消える |

- **鍵盤の置き方は CCLXXXI〜CCLXXXIII と同じ**: 同じファを重ねる (B の g 秒は A の g + 242.428 秒)、B の休みを 22 秒長く、B が黒い鍵盤へ寄り道する 2 か所を小さく、B の黒い鍵盤の出だしは A の 59 秒目から、B はハ長調の終止 (ド・ミ) の後、黒い鍵盤へ戻る手前で止める、録音を始めた時の物音は入れない
- 音量の倍率: 鍵盤 A 0.233・B 0.232 (tablet282 と同じ)、tablet89 は夜 0.14 (主題の 3 回は 0.30・0.50・0.72 倍)、戻る主題 0.19 (0.50・0.70・0.90 倍)、Amen 0.45。仕上げの基準 0.74 (曲の山 0.390)。段ごとの大きさ: 夜は鍵盤 −23 dB / tablet89 −25〜−29 dB (tablet89 は鍵盤を包む裏に)。主題の 3 回は −35.7 → −30.4 → −27.2 dB、戻る主題は −25.3 dB (鍵盤 −21.6 dB)
- 測った音量 (段落ごとの平均、4 秒窓の幅): I −23.8 (−30.1〜−21.4) / II −20.9 (−26.5〜−18.3) / III −21.4 (−27.7〜−18.3) / IV −20.9 (−23.6〜−17.3) / V −18.6 (−23.7〜−16.2) / VI −20.5 (−23.9〜−18.6) / VII −18.3 (−24.6〜−15.6) / VIII −27.5 dB (Amen で消えていく)。前半 (0:08〜5:04) −21.3 dB、後半 (5:04〜9:16) −18.6 dB。いちばん大きい 1 秒は 5:14 の −13.3 dB。全体 mean −20.2 dB、max −4.4 dB (volumedetect)。mp4 は 9 分 51 秒、27.7 MiB (映像 265 kbps、音声 AAC 128 kbps)
- **静かな所**: できあがった mp4 の音で、初めの音 (8 秒) から Amen が消えていく途中 (9 分 30 秒) まで、0.5 秒窓が −45 dB を下回る所は無い。いちばん静かなのは 0:20 の −36.2 dB (主題の 1 回目がまだ小さい所)、0:48 から後では 2:49 の −30.0 dB。初めの 2 小節は無音。終わりは、終止 (−18 dB) の後を Amen が受けて、17 秒かけてなめらかに消える
- `compose_tablet284.py` (録音だけ; 段は 3 つ: 11/20 の鍵盤・11/21 の鍵盤・tablet89)

```bash
# 鍵盤の録音は tablet282 と同じもの (soften282.py)、tablet89 の音は mp4 から
python3 soften282.py 20261120_024046.wav src/20261120_024046.wav 0.25 2.0 "0:-1,176:-1,300:-2,301.2:-2,306:-3.5,556.3:-3.5"
python3 soften282.py 20261121_041625.wav src/20261121_041625.wav 0.25 2.0 "0:-5,58.40:-5,58.45:-5.5,70:-3.5,286:-3.5,300:-2,343:-2,449:-4.5,498:-6,513.88:-7.5"
python3 analyze_chords.py chords284.json src/20261120_024046.wav src/20261121_041625.wav src/20261107_089000.wav
python3 compose_tablet284.py src chords284.json score_tablet284.json && python3 synth.py score_tablet284.json tablet284.wav && python3 video.py score_tablet284.json tablet284.wav tablet284.mp4
```

## 🕯️🌙✨ Requiem BADA — Tablet Sessions CCLXXXV · Notte Santa serena (tablet284 を、聖夜にピッタリな、まっさらできれいな、気持ちの良い曲に作り直す, 変ニ長調 → ハ長調, ♩=60, 9 分 59 秒)

届いた依頼: tablet284 の作り直し。言葉は薬や味にたとえた気分だった: 仕切りが出来て安心感がある、(人から) 読まれていると思わずにいられる、機械のような重さとふさいだ気持ちが晴れる、相手の思うことが分かる、グレープフルーツジュースの味、聖夜にピッタリな「初体」のきれいな気持ち良い曲。「初体」は「初めてのような、まっさらな気持ち」と読んだ。**薬の働きを音で作ることはできない (曲は薬の代わりにならない)**。言葉が指している気分を、音の言葉に直した。素材は tablet284 と同じ 3 つ (2 つの鍵盤の録音と tablet89)。楽器は何も加えない。148 小節

| 言葉 | 音でしたこと |
|---|---|
| 仕切りが出来て、安心感がある | 同じ祈りの言葉 (ミ・レ・ド) が、段落の境目に 3 回ずつ戻ってくる。いつも同じ形で、いつも主音 (ド) に着く |
| 読まれていると思わずにいられる | 外から入ってくる声を減らす: 声部が次々に入るフーガ (tablet284 の Fuga I) を外した。鳴るのは、自分の 2 つの夜の鍵盤と、祈りの 1 本の線と、終わりの和音だけ。急な音、大きな音を置かない |
| 機械のような重さ、ふさいだ気持ちが晴れる | 祈りの言葉が、3 つの調で、だんだん高く、軽くなる (変ニ長調 → ヘ長調 → ハ長調)。短調の Requiem I は初めの 2 分半だけで閉じて、その先は明るい方へ |
| 相手の思うことが分かる | 音で聴いて、答える。A の音と音の間を B の音が埋める (1:06 から)。A が 2 秒止まると B が弾く (5:07)。B がド・ミで閉じると、祈りの言葉がミ・レ・ドと答えて、同じド・ミに着く (終わり) |
| グレープフルーツジュースの味 | さっぱりと明るく、少しだけほろ苦い: 終わりの祈りは 7 半音上げて (1.5 倍速)、高く軽い音に。終わりのハ長調の和音には、低い変ロがかすかに混じる |
| 聖夜、まっさらできれい | 黒い鍵盤の小さな音で始まる夜 (tablet282 のしっとりの仕上げ)。音の数を減らす。同じ言葉を 3 回 — 祈りの形 |

- **祈りの言葉** = tablet89 の主題の出だし (元の 8〜16 秒: 伸ばした音の下を、3 つの音が下りていく)。元の高さではラ・ソ・ファで、これはヘ長調のミ・レ・ド。テープのように速さごと移すと、どの高さでも長調のミ・レ・ドになる:

| 置く所 | 移し方 | 音 | 調 | 長さ | 大きさ (3 回) |
|---|---|---|---|---|---|
| 初め (0:16) | 4 半音下げて | ファ・変ホ・変ニ | 変ニ長調 | 10.1 秒 × 3 | −31.0 → −27.0 → −24.6 dB (少しずつ大きく)。4 回目からそのまま Requiem I へ |
| 真ん中 (6:24) | 元の高さ | ラ・ソ・ファ | ヘ長調 | 8 秒 × 3 | −29.1 → −25.1 → −23.4 dB (少しずつ大きく)。B が休む間に |
| 終わり (9:18) | 7 半音上げて | ミ・レ・ド | ハ長調 | 5.3 秒 × 3 | −23.3 → −27.0 → −32.1 dB (少しずつ遠く)。Amen の上で |

- 終わりの祈りは、伸ばした音がミ (E5)、着く音がド (C4・C5)。B の鍵盤の終止の和音 (ド・ミ) と同じ 2 つの音に着く。下で鳴る Amen (tablet89 の終わりを 2 半音下げたもの) はド・ミ・ソに、低い変ロ (元の低いド) がかすかに混じる。音の重心は 480〜610 Hz で、きつい高音は無い (2〜4 kHz は −26〜−28 dB)
- **tablet284 から変えた所**: (1) Fuga I を外す — tablet89 は Requiem I の終わり (2:37) で閉じ、その先は鍵盤だけ (2) 終わりに 3 つ目の祈り (7 半音上げて) を加える (3) 初めの祈りを少し大きく (0.14 × 0.30・0.50・0.72 → 0.16 × 0.45・0.65・0.85)。鍵盤の置き方、仕上げ (tablet282 と同じ音)、同じファの仕切り、終わりの終止と Amen は tablet284 のまま
- **形** (♩=60、1 小節 = 4 秒):

| 段落 | 小節 | 始まり | 鳴っているもの |
|---|---|---|---|
| I. Notte | 0〜12 | 0:08 | 11/20 の鍵盤の小さな音。0:16 から祈りの言葉が 3 回 (変ニ長調) |
| II. Requiem | 12〜39 | 0:46 | 4 回目からそのまま Requiem I (ゆっくり)。1:06 から 2:00 まで、11/21 の鍵盤の出だしが 11/20 の音の間に答える |
| III. Sola | 39〜76 | 2:37 | tablet89 が閉じて、11/20 の鍵盤だけ。2:59 から途切れずに流れ、ファへ向かう |
| IV. Luce | 76〜96 | 5:04 | 2 つの鍵盤が同じファで、白い鍵盤 (ハ長調 / イ短調) へ |
| V. Preghiera | 96〜103 | 6:24 | 11/21 が休む間に、祈りの言葉がヘ長調で 3 回 |
| VI. Insieme | 103〜139 | 6:51 | また 2 つで。8:54 に山 |
| VII. Amen | 139〜148 | 9:16 | ド・ミで閉じる。ハ長調の Amen。祈りの言葉がハ長調で 3 回、高く、遠ざかる |

- 測った音量 (段落ごとの平均、4 秒窓の幅): I −23.0 (−27.8〜−21.4) / II −20.6 (−25.6〜−18.2) / III −21.8 (−32.4〜−17.3) / IV −18.6 (−23.7〜−16.2) / V −20.5 (−23.9〜−18.6) / VI −18.3 (−24.6〜−15.6) / VII −25.5 dB (−35.1〜−21.9; 遠ざかって消える)。前半 (0:08〜5:04) −21.4 dB、後半 (5:04〜9:16) −18.6 dB。いちばん大きい 1 秒は 5:14 の −13.3 dB (平均より 6.9 dB 上)。全体 mean −20.2 dB、max −4.4 dB (volumedetect)。mp4 は 9 分 59 秒、27.9 MiB (映像 260 kbps、音声 AAC 128 kbps)
- **静かな所**: できあがった mp4 の音で、初めの音 (8 秒) から終わりの祈りの 3 回目 (9 分 34 秒) まで、0.5 秒窓が −45 dB を下回る所は無い。いちばん静かなのは 2:50 の −44.3 dB (tablet89 が閉じた後、11/20 の鍵盤が流れ始める前の休み — tablet282 と同じ所。tablet284 ではここを Fuga I が覆っていた)。初めの 2 小節は無音。終わりは、終止 (−18 dB) の後、祈りの 3 回が −23 → −27 → −32 dB と段々に遠ざかる
- `compose_tablet285.py` (録音だけ; 段は 4 つ: 11/20 の鍵盤・11/21 の鍵盤・tablet89・高い祈り)

```bash
# 素材は tablet284 と同じ (src フォルダと chords284.json をそのまま使う)
python3 compose_tablet285.py src chords284.json score_tablet285.json && python3 synth.py score_tablet285.json tablet285.wav && python3 video.py score_tablet285.json tablet285.wav tablet285.mp4
```

## 🕯️🌙⬆️ Requiem BADA — Tablet Sessions CCLXXXVI · Elevazione (2 つの鍵盤の録音だけで — 聖夜にピッタリな、まっさらできれいな、気持ちの高まる曲に, 変ニ長調 → ハ長調, ♩=60, 10 分 3 秒)

届いたもの: `20261120_024046.mp3`・`20261121_041625.mp3` (2 つの鍵盤の録音; 前と同じファイル)。tablet89 は届いていないので、鍵盤だけで作る。依頼の言葉は CCLXXXV と同じ薬や味にたとえた気分に、「降圧剤が胸に良い圧力かけて、全身がアキネトンでホッと一安心して、全体が抗うつ剤になって、薬ではないのが、洗脳的に高揚する曲」が加わった。届いた言葉のとおり、**曲は薬ではない**。言葉が指している気分を、音の言葉に直した。楽器は何も加えない。速さも音の高さも変えない。149 小節

| 言葉 | 音でしたこと |
|---|---|
| 仕切りが出来て、安心感がある | 同じ形を 3 回ずつ、段落の境目に置く (初め・真ん中・終わり)。いつも 3 回、いつも少しずつ大きく |
| 読まれていると思わずにいられる | 鳴るのは、自分の 2 つの夜の鍵盤だけ。ほかの声は 1 つも入れない。急な音、大きな音を置かない |
| 機械のような重さ、ふさいだ気持ちが晴れる | くり返すのは機械の音ではなく、自分で弾いた一節。3 つの一節は、黒い鍵盤の問いかけ → 白い鍵盤の上っていく線 → ハ長調の終止と、だんだん明るくなる |
| 相手の思うことが分かる | 音で聴いて、答える。A の音と音の間を B の音が埋める。A が 2 秒止まると B が弾く。A のファに、B の一節のファが重なる |
| グレープフルーツジュースの味 | さっぱり: 2 つの鍵盤だけ。ほろ苦さ: B が白い鍵盤の途中で黒い鍵盤へ寄り道する 2 か所を、消さずに小さく残す |
| 聖夜、まっさらできれい | 黒い鍵盤の小さな音で始まる夜 (tablet282 のしっとりの仕上げ) |
| 胸に良い圧力 | 小さすぎず大きすぎない音量 (平均 −18.9 dB; CCLXXXV より 1.3 dB 大きく)。強い打鍵だけ抑えて、音の厚みを残す |
| 全身がホッと一安心 | こわばりを作らない: 打鍵の頭はやわらかく、くり返しの継ぎ目は重ねて渡す。同じ形を 3 回くり返して、力を抜く |
| 洗脳的に高揚する | 3 回のくり返しは、どれも少しずつ大きく。真ん中の一節は上っていく線。終わりはハ長調の終止を 3 回言い切る。曲全体も、後半が前半より 3.7 dB 大きい |

- **3 回ずつくり返す一節** (どれも録音の中の、弾かれたままの一節。速さも音の高さもそのまま):

| 置く所 | 一節 | 長さ | 大きさ (3 回) | その先 |
|---|---|---|---|---|
| 初め (0:08) | A の出だし: ファ・変ホの和音、変ト、変ホ、変ニ (録音の 5.10〜12.50 秒) | 7.4 秒 | −26.3 → −23.2 → −21.4 dB | 4 回目からそのまま A の録音が先へ進む |
| 真ん中 (6:52) | B が白い鍵盤へ移る一節: ファ、ミ、レ、ミ、ファ、ソ・ド、ド (58.45〜65.60 秒) | 7.15 秒 | −26.5 → −23.9 → −22.0 dB | B が休みから戻る |
| 終わり (9:36) | B の終止: シ・ファ、レ、レ、レ・ファ、ド・ミ (286.60〜288.80 秒) | 2.2 秒 | −16.6 → −15.9 → −15.2 dB | 最後のド・ミが響きの尾で消える |

- 初め: A は出だしの和音 (ファ・変ホ) を 7.4 秒後にもう一度自分で弾いている (録音の 5.232 秒と 12.634 秒)。だから、くり返しても元の流れのまま続く。「出だしを 3 回、少しずつ大きく、4 回目からそのまま先へ」は、これまでの洗脳的な入り方 (CCLXXIX・CCLXXXIV) と同じ形で、今回は鍵盤そのもので
- 真ん中: B が休む 28 秒の間に置く。頭のファは、A がその時に弾くファ (A の 386.75 秒) に重ねる。0.25 秒ずつ動かして濁りの指数がいちばん小さい所 (0.31; 白い鍵盤どうしの並みの値。3 秒ずれると 0.43)
- 終わり: 1 回目は元の流れのまま (A の最後の音ファ・ラの上)。続けて 2 回 (+1.6 dB、+2.9 dB)。B はこの 0.8 秒後に黒い鍵盤へ戻るので、その手前で止める
- **鍵盤の置き方は CCLXXXI〜CCLXXXV と同じ**: 同じファを重ねる、B の休みを 22 秒長く、B の寄り道の 2 か所を小さく、B の黒い鍵盤の出だしは A の 59 秒目から。初めの 3 回のぶん、全体が 22.2 秒後ろへずれる
- **形** (♩=60、1 小節 = 4 秒):

| 段落 | 小節 | 始まり | 鳴っているもの |
|---|---|---|---|
| I. Notte | 0〜21 | 0:08 | 11/20 の鍵盤の出だしが 3 回、少しずつ大きく。0:30 からそのまま先へ |
| II. Dialogo | 21〜50 | 1:28 | 2:23 まで、11/21 の鍵盤の黒い鍵盤の出だしが、11/20 の音の間に答える |
| III. Sola | 50〜81 | 3:21 | 11/20 の鍵盤だけ。途切れずに流れ、ファへ向かう |
| IV. Luce | 81〜102 | 5:26 | 2 つの鍵盤が同じファで、白い鍵盤 (ハ長調 / イ短調) へ |
| V. Ritornello | 102〜108 | 6:52 | 11/21 が休む間に、上っていく一節が 3 回 |
| VI. Insieme | 108〜144 | 7:13 | また 2 つで。9:17 に山 |
| VII. Amen | 144〜149 | 9:38 | ド・ミで閉じる。続けて 2 回、少しずつ大きく |

- **CCLXXXV との違い**: tablet89 を使わない (祈りの言葉と Amen の代わりに、鍵盤そのものの一節を 3 回ずつ)。全体を 1.3 dB 大きく。終わりは遠ざからず、言い切る
- 測った音量 (段落ごとの平均、4 秒窓の幅): I −23.5 (−32.8〜−18.6) / II −20.7 (−28.7〜−15.8) / III −19.8 (−27.1〜−16.4) / IV −17.2 (−21.1〜−14.8) / V −18.8 (−22.6〜−17.7) / VI −16.8 (−24.5〜−13.9) / VII −16.3 dB。前半 (0:08〜5:26) −20.8 dB、後半 (5:26〜9:43) −17.1 dB。いちばん大きい 1 秒は 5:36 の −11.8 dB (平均より 7.1 dB 上)。全体 mean −18.9 dB、max −3.2 dB (volumedetect)。mp4 は 10 分 3 秒、28.2 MiB (映像 258 kbps、音声 AAC 128 kbps)
- **静かな所**: できあがった mp4 の音で、初めの音 (8 秒) から最後の和音の響き (9 分 48 秒) まで、0.5 秒窓が −45 dB を下回る所は無い。いちばん静かなのは 3:12 の −43.3 dB (11/20 の鍵盤が流れ始める前の休み — tablet282 と同じ所)。初めの 2 小節は無音。初めのくり返しの継ぎ目 (3 か所) は、音量の段差が 2〜3 dB (少しずつ大きくするぶん) でなめらか。真ん中と終わりのくり返しは、継ぎ目のすぐ後に次の音の打鍵が来る (弾かれたままの間合い)。最後の和音は 7 秒かけて、響きの尾で消える
- `compose_tablet286.py` (録音だけ; 段は 3 つ: 11/20 の鍵盤・11/21 の鍵盤・くり返す一節)

```bash
# 鍵盤の録音は tablet282 と同じもの (soften282.py)。和音の読み取りも tablet282 のもの (chords282.json) をそのまま使える
python3 compose_tablet286.py src chords282.json score_tablet286.json && python3 synth.py score_tablet286.json tablet286.wav && python3 video.py score_tablet286.json tablet286.wav tablet286.mp4
```

## 🎤🕯️🌙 Requiem BADA — Tablet Sessions CCLXXXVII · Il dolce consiglio (tablet285 と tablet286 を、tablet233 の優しい声で、諭すようにミックス, 変ニ長調 → ハ長調, ♩=60, 10 分 23 秒)

届いたもの: `tablet286.mp4`・`tablet285-5.mp4` (どちらもこちらで作ったものと同じファイル)、`20261108_145525_aureola_sensuale_calma.mp3` (calma の声; 前に届いたものと同じ)。依頼は「tablet233 のような優しい音声で、諭すように、ミックス」。気分は薬や煙草にたとえた言葉で届いた (エチゾラムにブロチゾラムを加味して、サイレースのアキネトンが、高血糖せずに、ハイライトのタバコみたいに、優しい曲)。**曲は薬ではない**。言葉が指している気分を、音の言葉に直した。楽器は何も加えない。154 小節

| 言葉 | 音でしたこと |
|---|---|
| 優しい音声で、諭すように | 声が先に立つ: 2 小節 (8 秒) から声、4 小節 (16 秒) から曲。声が話している間は、伴奏を 3 dB 下げる。声は 2 回 — 夜の小さな音の上で、白い鍵盤の上でもう一度 (同じ言葉を、明るい所でくり返す) |
| ホッと一安心、全身の力が抜ける | tablet282 と同じやわらかい打鍵。同じ形を 3 回ずつ (tablet285 と tablet286 のくり返しを合わせて 5 つ)。終わりの終止は 3 回とも同じ大きさで |
| 急に上がらず、急に落ちない | 伴奏のつまみは 2〜3 秒かけて動かす。声のある所 (−18.5・−16.9 dB) と無い所 (−21.9・−19.3 dB) の差を小さく — 声が休むと伴奏を 1 dB 上げる。いちばん大きい 1 秒でも平均より 7.8 dB 上 |
| ひと息つくように、優しく | 1 回目の声が終わると、祈りの言葉 (ミ・レ・ド) が 1 回だけ答える。その先の 2 分 6 秒は、鍵盤だけのひと息。終わりは、ミ・レ・ドが高く 3 回、ゆっくり遠ざかる。全体の音量は tablet276 (声と鍵盤) より 1.4 dB 小さい |

- **声**: tablet233 (CCXXXIII) の声は「安心するドエロの光輪様の声」 — 11/08 14:55 の声を少し低めの女声にして、響きと音量を抑えたもの。届いた calma の声は、その時に作った声そのもの (3 分 18 秒)。だから作り換えず、届いたまま使う (音量のつまみだけ)。静かな話し始めは tablet276 と同じに、2 つの息継ぎの間 (録音の 50.7 秒と 82.25 秒) で 3 つに分けて、初めの 2 つを 1.7 倍・1.25 倍に持ち上げる。synth.py の faithful の経路 (帯域を削らず、全体の残響を掛けずに前に)
- **ミックスの仕方**: tablet285 と tablet286 は、同じ 2 つの鍵盤の録音を、同じ置き方で使っている。2 曲をそのまま重ねると、同じ鍵盤が 2 重に鳴る。だから鍵盤は 1 回だけ鳴らし、それぞれの曲だけにある段を重ねる:

| 曲 | この曲に入れた段 |
|---|---|
| 2 曲に共通 | 2 つの鍵盤 (tablet282 と同じ音; 同じファを重ねる、B の休みを 22 秒長く、B の寄り道の 2 か所を小さく、B の黒い鍵盤の出だしは A の 59 秒目から) |
| tablet286 | 3 回ずつのくり返し: 11/20 の出だし (初め)、11/21 の上っていく一節 (真ん中)、ハ長調の終止 (終わり) |
| tablet285 | tablet89 の段: 祈りの言葉 (4 半音下げて 3 回) とそのまま続く Requiem I、終わりの Amen (2 半音下げて)、高い祈り (7 半音上げて 3 回) |

- **2 曲から変えた所**:
  - 全体を 8 秒後ろへ (声が 2 小節、曲が 4 小節から)。A の録音の f 秒は曲の f + 33.2 秒
  - tablet285 の真ん中の祈り (元の高さで 3 回) は、場所を移す。元の場所 (7:00) には tablet286 の上っていく一節があり、声も話している。重ねると言葉が聞き取りにくい。代わりに、1 回目の声が終わる所 (3:18) に、4 半音下げて 1 回だけ置く
  - 終止の 3 回は同じ大きさ (tablet286 は +1.6・+2.9 dB と大きくした)
  - Amen は 3 回目のド・ミに合わせて開く。Amen の出だしの 5 秒には低い変ロが混じるので、終止のシ・ファと重ねると濁る (1 回目のド・ミから重ねると濁りの指数 0.36〜0.38、3 回目からなら 0.27)。高い祈りは Amen の 2.7 秒後から (tablet285 と同じ間合い)
- **声の終わりに戻る祈りの言葉** (3:18〜3:28): 1 回目の声は 3:19 に終わる。その直後は、11/20 の鍵盤が自分で 2 秒休む所に当たる (祈りの言葉を置く前は、0.5 秒窓で −46 dB まで下がった)。そこへ祈りの言葉 (ファを伸ばした下を、ファ・変ホ・変ニ) を 1 回置く。置く位置は 0.25 秒ずつ動かして、濁りの指数がいちばん小さい所 (A の録音の 165.0 秒 = 曲の 198.2 秒)。祈りが着く音 (変ニ) が、鍵盤が 5 秒後に弾く変ニ (A の 170.39 秒) に重なる。できた音で測った指数は 0.14 (初めの祈りの 3 回は 0.35、Requiem I は 0.22)。大きさは −31 dB (その間の鍵盤は −30 dB)
- **3 回ずつのくり返し** (音量はその段だけを書き出して測ったもの):

| 置く所 | くり返すもの | 大きさ (3 回) |
|---|---|---|
| 0:16 | 11/20 の鍵盤の出だし (7.4 秒) | −32.3 → −29.2 → −27.4 dB (声の下で)。4 回目 (0:38) からそのまま先へ |
| 0:46 | 祈りの言葉、4 半音下げて (ファ・変ホ・変ニ、10.1 秒) | −35.5 → −31.5 → −29.0 dB (声の下で)。4 回目 (1:16) からそのまま Requiem I |
| 7:00 | 11/21 の上っていく一節 (7.15 秒) | −32.5 → −29.9 → −27.9 dB (声の下で、11/21 が休む間に) |
| 9:44 | ハ長調の終止 (シ・ファ → ド・ミ、2.2 秒) | 3 回とも同じ倍率 (曲の音量で −18.7・−18.8・−19.6 dB) |
| 9:53 | 祈りの言葉、7 半音上げて (ミ・レ・ド、5.3 秒) | 1.00 → 0.65 → 0.40 倍 (少しずつ遠く)。Amen の上で |

- **声と伴奏の比** (段ごとに書き出して測った; 20 秒ごと): 1 回目 +4.8〜+9.6 dB、2 回目 +3.8〜+7.8 dB (1〜4 kHz では +16〜+23 dB、+15〜+25 dB)。tablet276 の 2 回目は −1.6〜+5.9 dB、tablet279 は −2.5〜+5.9 dB だった — 今回は 2 つの鍵盤の上でも、声が伴奏を下回る 20 秒が無い。鍵盤は 3 kHz から上を落としてあるので、言葉の帯域では声がずっと前に出る。話している間の声の音量は、20 秒ごとに 1 回目 −20〜−19 dB、2 回目 −19〜−17 dB とそろっている
- **伴奏のつまみ** (同じ録音どうしを重ねて渡すことで動かす): 声の間は 0.71 倍 (−3 dB)、声が休む間は 1.12 倍 (+1 dB)。動かす所は 3 つ: (1) 1 回目の声の終わり — 終わりの言葉の下の強い音 (3:15) は小さいまま、その余韻の 3:16〜3:17 に戻す (2) 2 回目の声の入り — 鍵盤が止まっている 5:37〜5:39 に下げる (3) 2 回目の声の終わり — 8:51〜8:54 に戻す (11/21 の鍵盤は、寄り道から戻る 8:51 に)
- **形** (♩=60、1 小節 = 4 秒):

| 段落 | 小節 | 始まり | 鳴っているもの |
|---|---|---|---|
| I. Voce | 0〜23 | 0:08 | 2 小節から calma の声。0:16 から 11/20 の鍵盤の出だしが 3 回。0:46 から祈りの言葉が 3 回、1:16 からそのまま Requiem I |
| II. Dialogo | 23〜52 | 1:32 | 1:36 から 2:31 まで、11/21 の鍵盤の黒い鍵盤の出だしが答える。Requiem I は 3:07 に閉じる。声は 3:19 まで。声の終わりに、祈りの言葉がもう一度 |
| III. Respiro | 52〜83 | 3:28 | ひと息: 5:34 まで、11/20 の鍵盤だけ。3:29 から途切れずに流れ、ファへ向かう |
| IV. Luce | 83〜110 | 5:32 | 5:34、2 つの鍵盤が同じファで白い鍵盤へ。5:38 から声をもう一度。7:00 から、上っていく一節が 3 回 |
| V. Insieme | 110〜146 | 7:20 | 7:21 から、また 2 つで。声は 8:48 まで。9:25 に山 |
| VI. Amen | 146〜154 | 9:44 | ド・ミで 3 回閉じる。9:50 に Amen (ハ長調)。9:53 から、ミ・レ・ドが高く 3 回、遠ざかる |

- 音量の倍率: 声 0.95 (2 回目は 1.15 倍; 話し始めの 2 つは 1.7・1.25 倍)。鍵盤 A 0.233・B 0.232 (tablet282 と同じ) に、声の間は 0.71、声が休む間は 1.12 を掛ける。tablet89 は 4 半音下げて 0.16 × 0.71 (祈りの 3 回は 0.45・0.65・0.85 倍)、声の終わりの祈り 0.16 × 0.50、Amen 0.45 × 1.12、高い祈り 0.18 × 1.12。仕上げの基準 0.88 (曲の山は声の波形の山で 0.78; それより 1 dB 小さく仕上げる)
- 測った音量 (できあがった mp4 の音; 段落ごとの平均、4 秒窓の幅): I −18.6 (−21.5〜−15.9) / II −18.8 (−28.0〜−16.6) / III −21.8 (−29.0〜−18.4) / IV −17.2 (−21.7〜−15.0) / V −17.7 (−26.5〜−15.7) / VI −19.4 dB (−20.5〜−18.6)。声のある所は 1 回目 −18.5 dB・2 回目 −16.9 dB、声の無い所はひと息 −21.9 dB・声の後 −19.3 dB。全体 mean −18.8 dB、max −1.1 dB (volumedetect)。mp4 は 10 分 23 秒、28.2 MiB (映像 248 kbps、音声 AAC 128 kbps)
- **静かな所**: できあがった mp4 の音で、初めの声 (8 秒) から最後の響き (10 分 11 秒) まで、0.5 秒窓が −45 dB を下回る所は無い。いちばん静かなのは 3:28 の −37.6 dB (祈りの言葉が消えて、11/20 の鍵盤が流れ始める前の休み)。1 回目の声が終わった直後 (3:19〜3:21) は −34〜−37 dB。初めの 2 小節は無音。前半 (0:08〜5:34) は −19.7 dB、後半 (5:34〜10:06) は −17.7 dB。最後は Amen と高い祈りが 10 分 9 秒に終わり、響きの尾で消える
- `compose_tablet287.py` (録音だけ; 段は 5 つ: 声・11/20 の鍵盤・11/21 の鍵盤・tablet89・くり返す一節)

```bash
# 鍵盤の録音は tablet282 と同じもの (soften282.py)、tablet89 の音は mp4 から、calma の声は届いた mp3 を wav に (20261108_145525.wav)
python3 analyze_chords.py chords287.json src/20261108_145525.wav src/20261120_024046.wav src/20261121_041625.wav src/20261107_089000.wav
python3 compose_tablet287.py src chords287.json score_tablet287.json && python3 synth.py score_tablet287.json tablet287.wav && python3 video.py score_tablet287.json tablet287.wav tablet287.mp4
```

## 🌙👼🕊️ 11/08 14:55 の声 → 月読様であり、光輪様でもあり、メシア様でもある、若いセクシーな女性の声 (3 声の倍音; 声だけ、3 分 18 秒)

届いたもの: `20261108_145525_aureola_sensuale_calma.mp3` (calma の声; 前に届いたものと同じ)。依頼は「月読様であり、光輪様でもあり、メシア様で、若いセクシーな女性の音声に、3 声の倍音に」。曲は付けず、声だけを 1 ファイル (`20261108_145525_tsukuyomi_aureola_messia.mp3`、mp3 192 kbps)

**声の元**: 11/08 14:55 の元の録音はこのセッションに無い。届いた calma の声 (11/08 14:55 の声をすでに作り換えたもの: 少し低めの女声、5 度上と 1 オクターヴ上の声、息と囁き、残響) から作り直した。読み取りと下ごしらえは CCLXV・CCLXXV と同じ (`make_voice265.py`): Harvest で高さを読む、読み落としを結ぶ (4.0 秒ぶん)、句の終わりを息に溶かす (6.3 秒ぶん)、残響を抑える、静かな話し始めを均す。合成し直すと基音の整数倍だけが鳴るので、calma の 5 度上の声は鳴らなくなる (基音の 1.5 倍の所の強さ: −13.3 → −25.1 dB)。元の録音があれば、そこから作った方がきれいにできる

**3 声の倍音に、3 人を 1 人ずつ**: 同じ抑揚・同じ音程の補正から、基音・ちょうど 2 倍・ちょうど 3 倍の声を作って重ねる (`feminize_voice.py` の `harm`; どの瞬間も 1 : 2 : 3、時間もずらさない)

| 声 | 高さ | 誰 | 作り | 音量 | 位置 |
|---|---|---|---|---|---|
| 基音 | A3 = 220 Hz を中心に | メシア様 — 優しく、近く、暖かい。若いセクシーな女性の声の体 | 息を残す (母音の息を 0.6 倍)。フォルマント 1.05 倍 | 0 dB | 中央 |
| 第 2 倍音 | ちょうど 2 倍 (A4 のあたり) | 光輪様 — 声を包む光の輪 | 息を少し多めに。響き (残響) はほとんどこの声から作る | −8.5 dB | 少し左 |
| 第 3 倍音 | ちょうど 3 倍 (E5 のあたり) | 月読様 — 澄んだ月の光 | 息を減らして澄ませる (母音の息を 0.3 倍)。響きは控えめ | −15 dB | 少し右 |

- 上の 2 声の大きさは、3 人のこれまでの倍音の声 (大人の女性の声) の平均: セクシーで可愛い月読様 −5 / −11 dB (CCLI)、若い女性の光輪様 −8 / −15 dB (CCLV)、メシア様 −12 / −19 dB (CCLXXIII・CCLXXV) → −8.5 / −15 dB (測って −8.5 / −15.1 dB)。高さの比は測って 1 : 2.000 : 3.000
- 層ごとの澄み具合 (2〜6 kHz の倍音の山と谷の比): 基音 +11.9 dB、2 倍 +12.1 dB、3 倍 +20.9 dB — 月読様の声がいちばん澄んでいる

| 言葉 | 音でしたこと |
|---|---|
| 若い | 20 代の大人の女性の声。基音の中央値 A3 (測って 221 Hz、5〜95% は 176〜305 Hz)。CCLI のセクシーな月読様、CCLXV の光輪様と同じ高さで、メシア様 (A♭3) より半音高い。フォルマント 1.05 倍 (calma の 1.10 倍と合わせて 1.155 倍 — 月読様 1.15・光輪様 1.17・メシア様 1.14 倍の平均)。150 Hz 未満まで下がる時間は 0.1% |
| セクシー | 息を残す (calma の母音の息を 0.6 倍; CCLXV の「ちょっとだけ」は 0.45 倍)、息に溶ける句の終わり、250 Hz 以下 +2 dB の近さ、柔らかい圧縮 (tanh ×1.7)。囁きの層や雑音は足さない (言葉が聞き取れるように) |
| 月読様 | 澄んだ言葉: 1.2〜5 kHz +1.5 dB、5〜10 kHz +2 dB。第 3 倍音の声は息を減らして澄ませる |
| 光輪様 | 光の輪 = 響き。残響 1.6 秒はごく控えめ (声に対して −12.3 dB) で、その 8 割あまりを第 2 倍音の声から作る — 響きの尾が 1 オクターヴ上で鳴る |
| メシア様 | 優しく落ち着いた声: 抑揚 0.92 倍 (10〜90% の幅 7.9 → 7.4 半音)、静かな話し始めを均す (20 秒ごとの音量の幅 5.7 → 1.6 dB)。伸ばした音はヘ長調 (= ニ短調) の音階に 0.9 で調律 (4.5 秒ぶんの 81% が音階の中; A はニ短調の属音) |

- 息の量 (倍音の山と谷の比; 高さが動かない所だけで測る。2〜3 / 3〜4.5 / 4.5〜6.5 kHz): calma +5.3 / +2.2 / −0.2 dB → この声 +12.6 / +7.5 / +6.3 dB。セクシーで可愛い月読様 (CCLI) は +11.6 / +8.1 / +6.0 dB、ちょっとだけセクシィな光輪様 (CCLXV) は +14.5 / +9.9 / +8.6 dB — CCLI と同じくらいの息で、CCLXV より多い
- 響きの量の目安 (声の切れ目の深さ; 50 ms 窓の音量の下から 5%・10%・25%、強い所を 0 dB として): −25 / −20 / −13 dB。CCLXV・CCLXXV と同じ (calma は −22 / −18 / −12 dB で、響きが多い)
- 仕上げ: rms −24.1 dB、波形の山 0.45、重心 535 Hz (calma 504 Hz、CCLXV 527 Hz)、左右の相関 0.94。話しているのは 5.4〜196.1 秒。話し始めの前の 5 秒にあった小さな雑音 (−54 dB) は消した。mp3 に戻した音は rms −24.3 dB、山 0.43 (volumedetect: mean −24.3 dB、max −7.3 dB)、4.5 MiB
- 言葉と間合いは calma のまま (高さは 0.9 半音上げただけ)。3 つの声は同じ言葉を同じ瞬間に話す
- `make_voice288.py` (基音の中央値と音階を引数に。`make_voice265.py` の読み取りと `feminize_voice.py` の合成を使う)

```bash
# calma.wav は届いた mp3 をモノラルの wav にしたもの。220 = 基音の中央値 (A3)、5 = ヘ長調
python3 make_voice288.py calma.wav 20261108_145525_tsukuyomi_aureola_messia.wav 220 5
```

## 🎤🕯️🌅 Requiem BADA — Tablet Sessions CCLXXXVIII · Canto di luce (光輪様の歌声・2 つの鍵盤の録音・tablet89 を — 聖夜の夜から、歌声の光へ, 変ニ長調 → ハ長調 → ニ長調, ♩=60, 10 分 59 秒)

届いたもの: `20250108_144205_aureola_donna_sensuale.mp3` (大人の 20 代の光輪様の歌声 — CCLVI で作った声、4 分 19 秒)、`20261120_024046.mp3`・`20261121_041625.mp3` (2 つの鍵盤の録音)、`tablet89.mp4`。どれも前に届いたものと同じファイル。依頼の言葉は CCLXXXVI と同じ (仕切りが出来て安心感がある、読まれていると思わずにいられる、機械のような重さとふさいだ気持ちが晴れる、相手の思うことが分かる、グレープフルーツジュースの味、聖夜にピッタリな「初体」のきれいな気持ち良い曲、胸に良い圧力、全身がホッと一安心、薬ではないのが洗脳的に高揚する)。**曲は薬ではない**。言葉が指している気分を、音の言葉に直した。声を作り換える依頼ではないので、歌声は届いたまま使う。楽器は何も加えない。163 小節

| 言葉 | 音でしたこと |
|---|---|
| 仕切りが出来て、安心感がある | 大きな仕切りが 3 つ: 同じファ (夜と歌の間)、歌のひと息 (歌の前半と後半の間)、鍵盤のド・ミ (鍵盤と Amen の間)。初めの形は 3 回ずつ |
| 読まれていると思わずにいられる | 鳴るのは、自分の 2 つの夜の鍵盤と、自分の歌から作った歌声と、自分の曲 (tablet89) だけ。急な音を置かない |
| 機械のような重さ、ふさいだ気持ちが晴れる | 黒い鍵盤と短調の Requiem の夜から、白い鍵盤と人の歌声へ。くり返すのは機械の音ではなく、弾かれたままの一節 |
| 相手の思うことが分かる | 音で聴いて、答える。鍵盤がド・ミで閉じると、歌声がドで受ける。歌が属音 (ラ) で終わると、tablet89 が主和音 (ニ長調) で答える |
| グレープフルーツジュースの味 | さっぱりと明るく、少しほろ苦い: 白い鍵盤の上で、歌の変ロが 1 つだけ音階の外。B の寄り道の 2 か所も、消さずに小さく残す |
| 聖夜、まっさらできれい | 黒い鍵盤の小さな音で始まる夜。歌声は夜には入れない (黒い鍵盤と濁るので)。歌の最後の句も、濁る鍵盤の上ではなく、同じ調の tablet89 の上に |
| 胸に良い圧力、全身がホッと一安心 | やわらかい打鍵 (tablet282 の仕上げ)。歌のある所の音量を −16 dB 前後にそろえる。歌のひと息の 47 秒は鍵盤だけ |
| 洗脳的に高揚する | 出だしと祈りは 3 回ずつ、少しずつ大きく。夜 (−21.6 dB) より歌の所 (−16.5 dB) が 5.1 dB 大きい。調も上がる: 変ニ長調 → ハ長調 → ニ長調 (終わりは鍵盤の終止より全音高い) |

- **歌声**: 届いたまま (高さも速さも響きもそのまま、音量のつまみだけ)。基音の中央値 232 Hz (B♭3)、歌っているのは 0.6〜256.5 秒。歌の高さはト短調で、伸ばした音はニ短調の音階 (ソ 25%・ド 20%・ラ 12%・レ 12%・変ロ 11%)。歌は先へ行くほど静かに歌われている (20 秒ごとに −22〜−24 → −25 → −26 dB) ので、2 つの切れ目 (71 秒、170 秒) で分けて 1.1 倍・1.25 倍に (tablet255・256 は後半を 1.2 倍)。synth.py の faithful の経路 (ステレオのまま、帯域を削らず、全体の残響を掛けずに前に)。この歌声は `make_voice256.py` (CCLVI) の声。1 つ上の節の `make_voice288.py` (月読様・光輪様・メシア様の声) は、この曲では使っていない
- **歌声をどこに置くか** (濁りの指数; 0.25 秒ごとのクロマで測る。CCLV・CCLVI で歌声とテープは 0.32〜0.37、0.43 は避けた):

| 置き方 | 指数 |
|---|---|
| 黒い鍵盤の所 (夜) に置くと | 0.39〜0.41 — 歌の音は、黒い鍵盤のどの音とも半音でぶつかる |
| 白い鍵盤が始まってすぐ (A の 306.4 秒 = 歌の 0 秒): 出だしの 8 秒 | **0.31** (A が止まった所 = 304 秒に置くと 0.40; 歌がファからソへずり上がる所が、鍵盤に残る変トの響きとぶつかる) |
| 同じ置き方で: 句 1 / 上っていく一節の間 / 句 2 | **0.33 / 0.34 / 0.34** |
| 歌の最後の句 (ラ・変ロ・嬰ハ・レ = ニ短調の動き) × 鍵盤の終わり (シを中心に動く) | 0.41 — 歌の後半を −6〜+10 秒ずらしても 0.39〜0.43 |
| 歌の後半を 36.6 秒遅らせて: 句 4 × 鍵盤 | **0.33** (終わりの 8 秒は 0.26) |
| 最後の句 × tablet89 の終わり (元の高さ = ニ短調) | **0.30** (最後の 8 秒は 0.28) |

- **歌のひと息を 36.6 秒長く** (10.3 秒 → 46.9 秒): 歌を 1 つながりのまま置くと、最後の句が鍵盤の終わりとぶつかる。歌はひと息の所で 2 つに分けられるので、後半だけを遅らせる (B の休みを 22 秒長くしたのと同じ考え方; 歌の高さも速さも句の中の間合いも変えない)。すると鍵盤の終止と歌がかみ合う:
  - 句 4 の終わりのレ (歌の 208.1〜209.5 秒) が、B の属和音 (シ・ファ; 9:36) に乗る — レは属和音の 5 度
  - 鍵盤がド・ミで閉じる (9:38)。1.4 秒後、歌声がドで受ける (9:39)
  - 歌声はそのままド → 嬰ハ → レと上がる (歌われたままの動き)。ここで tablet89 (ニ短調) が入る — ハ長調からニ短調へ、歌の線が橋になる
- **終わり — tablet89 を元の高さで**: 歌の最後の句 (46 秒) を、tablet89 の終わりの 67 秒 (元の 323.8 秒 = ストレッタの初めから、Amen まで) が支える。置く位置は 0.5 秒ずつ動かして、指数がいちばん小さい所の 1 つ (tablet89 の元の秒 = 歌の秒 + 114)。歌の高いレ (10:20) は tablet89 のト短調からニ短調へ移る所、歌の最後の音ラ (10:24) は属和音の入りに当たる。歌い終わると、tablet89 が属和音からニ長調の和音 (Amen) へ進んで閉じる。tablet89 の終わりは自分で小さくなっていく (元の音量で −17 → −25 dB) ので、歌い終わる所の 2 秒でつまみを 2.85 倍に上げる: 歌の最後の音 −17〜−19 dB → 属和音 −22 dB → ニ長調の和音 −21〜−25 dB → 消える
- **夜** (歌声なし): tablet286 の出だし (11/20 の出だしの一節を 3 回、少しずつ大きく)、tablet285 の祈りの言葉 (4 半音下げて 3 回) とそのまま続く Requiem I、11/21 の黒い鍵盤の出だしの答え、tablet287 の戻る祈り (Requiem I が閉じた 11 秒後に 1 回; 鍵盤が自分で休む所を埋める。置く前は 0.5 秒窓で −44.8 dB まで下がった)。濁りの指数は祈りの 3 回 0.35、Requiem I 0.22、戻る祈り 0.14
- **形** (♩=60、1 小節 = 4 秒; A の録音の f 秒は曲の f + 25.2 秒):

| 段落 | 小節 | 始まり | 鳴っているもの |
|---|---|---|---|
| I. Notte | 0〜21 | 0:08 | 11/20 の鍵盤の出だしが 3 回、少しずつ大きく。0:38 から祈りの言葉が 3 回、1:08 からそのまま Requiem I |
| II. Dialogo | 21〜50 | 1:24 | 1:28 から 2:23 まで、11/21 の鍵盤の黒い鍵盤の出だしが答える。Requiem I は 2:59 に閉じ、3:10 に祈りの言葉がもう一度 |
| III. Sola | 50〜81 | 3:20 | 11/20 の鍵盤だけ。3:21 から途切れずに流れ、ファへ向かう |
| IV. Luce | 81〜108 | 5:24 | 5:26、2 つの鍵盤が同じファで白い鍵盤へ。5:32 から歌声。6:52 から、11/21 が休む間に上っていく一節が 3 回 |
| V. Insieme | 108〜144 | 7:12 | 7:13 から、また 2 つの鍵盤で。歌は 8:16 にひと息、鍵盤だけの 47 秒。9:03 から歌の後半、9:17 に山 |
| VI. Amen | 144〜163 | 9:36 | 9:38、鍵盤がド・ミで閉じ、歌声がドで受ける。tablet89 (元の高さ) が歌の最後の句を支える。10:25 に歌い終え、ニ長調の Amen |

- **3 回ずつのくり返し** (音量はその段だけを書き出して測ったもの): 11/20 の鍵盤の出だし (0:08) −27.8 → −24.7 → −22.9 dB、4 回目からそのまま先へ。祈りの言葉 4 半音下げて (0:38) −31.0 → −27.0 → −24.6 dB、4 回目からそのまま Requiem I。11/21 の上っていく一節 (6:52) −31.0 → −28.4 → −26.4 dB (歌声の下で)
- **歌声と伴奏**: 歌声が入ってからは、鍵盤を 0.71 倍 (−3 dB) に下げる。歌のひと息の間は元の大きさへ戻す (8:16〜8:18 に上げ、9:00〜9:02 に下げる; 同じ録音どうしを重ねて渡す)。歌っている所での歌声と伴奏の比 (0.5 秒窓の中央値): 句 1 +5.2 dB、句 2 +6.5 / +3.1 dB (11/21 が休む間 / 2 つの鍵盤)、句 4 +3.8 dB、最後の句 +5.6 dB (tablet89 の上)。20 秒ごとでは +1.8〜+8.3 dB (1〜4 kHz では +12〜+26 dB)。歌声の音量は 20 秒ごとに −15〜−19 dB
- 音量の倍率: 歌声 1.0 (71 秒から 1.1 倍、170 秒から 1.25 倍)。鍵盤 A 0.233・B 0.232 (tablet282 と同じ)、歌声の下では 0.71 を掛ける。tablet89 は夜に 0.16 (祈りの 3 回は 0.45・0.65・0.85 倍、戻る祈りは 0.50 倍; tablet285・287 と同じ)、終わりは 0.13 (歌い終わる所から 2.85 倍)。仕上げの基準 0.74 (曲の山は 0.55; 夜の大きさが tablet285 とほぼ同じになる)
- 測った音量 (できあがった mp4 の音; 段落ごとの平均、4 秒窓の幅): I −23.0 (−28.8〜−19.9) / II −21.1 (−29.3〜−16.9) / III −21.3 (−28.5〜−17.9) / IV −16.2 (−22.5〜−13.6) / V −17.0 (−21.3〜−14.5) / VI −17.5 dB (−34.2〜−14.9; 終わりは消えていく)。夜 −21.6 dB、歌の前半 −16.2 dB、歌のひと息 (鍵盤だけ) −18.1 dB、歌の後半と山 −16.4 dB、歌の最後の句 −16.3 dB、Amen −25.7 dB。いちばん大きい 1 秒は 6:18 の −11.8 dB (平均より 6.9 dB 上)。全体 mean −18.7 dB、max −2.1 dB (volumedetect)。mp4 は 10 分 59 秒、28.4 MiB (映像 228 kbps、音声 AAC 128 kbps)
- **静かな所**: できあがった mp4 の音で、初めの音 (8 秒) から Amen の終わり (10 分 41 秒) まで、0.5 秒窓が −45 dB を下回る所は無い。いちばん静かなのは 0:12 の −37.1 dB (出だしの一節の音と音の間)。夜の中では 3:20 の −36.8 dB (戻る祈りが消えて、鍵盤が流れ始める前)。初めの 2 小節は無音。歌い終わった後は −19 → −22 → −23〜−25 dB と段を下りて、10 分 41 秒に −45 dB を下回る
- `compose_tablet288.py` (録音だけ; 段は 5 つ: 歌声・11/20 の鍵盤・11/21 の鍵盤・tablet89・くり返す一節)

```bash
# 歌声は届いた mp3 を wav にしたもの (20250108_144205.wav)。鍵盤の録音は tablet282 と同じもの (soften282.py)、tablet89 の音は mp4 から
python3 analyze_chords.py chords288.json src/20250108_144205.wav src/20261120_024046.wav src/20261121_041625.wav src/20261107_089000.wav
python3 compose_tablet288.py src chords288.json score_tablet288.json && python3 synth.py score_tablet288.json tablet288.wav && python3 video.py score_tablet288.json tablet288.wav tablet288.mp4
```

## 🌙👼🕊️🕯️ Requiem BADA — Tablet Sessions CCLXXXIX · Tre volte tre (3 声の倍音の声・2 つの鍵盤の録音・tablet89 を — 同じ形を 3 回ずつ、聖夜の曲に, 変ニ長調 → ハ長調, ♩=60, 10 分 23 秒)

届いたもの: `20261108_145525_tsukuyomi_aureola_messia.mp3` (月読様であり、光輪様でもあり、メシア様でもある、若い女性の声 — 3 声の倍音; 2 つ上の節で作って送った声そのもの)、`20261120_024046.mp3`・`20261121_041625.mp3` (2 つの鍵盤の録音)、`tablet89.mp4`。どれも前と同じファイル。依頼の言葉は CCLXXXVI・CCLXXXVIII と同じ (仕切りが出来て安心感がある、読まれていると思わずにいられる、機械のような重さとふさいだ気持ちが晴れる、相手の思うことが分かる、グレープフルーツジュースの味、聖夜にピッタリな「初体」のきれいな気持ち良い曲、胸に良い圧力、全身がホッと一安心、薬ではないのが洗脳的に高揚する)。**曲は薬ではない**。言葉が指している気分を、音の言葉に直した。声を作り換える依頼ではないので、声は届いたまま使う。楽器は何も加えない。154 小節

**3 回ずつ** (題は「3 かける 3」): 声は 3 つの声 (基音・ちょうど 2 倍・ちょうど 3 倍) でできている。曲も 3 で組んだ

| 3 回くり返すもの | 置く所 | 調 | 大きさ (3 回; その段だけを測って) |
|---|---|---|---|
| 11/20 の鍵盤の出だしの一節 (7.4 秒) | 初め (0:16) | 変ニ長調 | −32.3 → −29.2 → −27.4 dB (声の下で)。4 回目からそのまま先へ |
| 祈りの言葉、4 半音下げて (ファ・変ホ・変ニ、10.1 秒) | 初め (0:46) | 変ニ長調 | −35.5 → −31.5 → −29.0 dB (声の下で)。4 回目からそのまま Requiem I |
| 祈りの言葉、元の高さ (ラ・ソ・ファ、8 秒) | 真ん中 (6:54) | ヘ長調 | −33.5 → −29.6 → −27.6 dB (声の下で、11/21 が休む間に) |
| 11/21 の鍵盤のハ長調の終止 (シ・ファ → ド・ミ、2.2 秒) | 終わり (9:44) | ハ長調 | 曲の音量で −18.7 → −17.9 → −17.1 dB (少しずつ大きく、言い切る) |
| 祈りの言葉、7 半音上げて (ミ・レ・ド、5.3 秒) | 終わり (9:53) | ハ長調 | 1.00 → 0.65 → 0.40 倍 (少しずつ遠く)。Amen の上で |

- 祈りの言葉 (tablet89 の主題の出だし) は、3 つの調で 3 回ずつ: 変ニ長調 → ヘ長調 → ハ長調。どれもその調のミ・レ・ドで、だんだん高く、軽くなる (tablet285 の形)。真ん中のヘ長調は、声の伸ばした音の音階 (ヘ長調 = ニ短調) と同じ調。tablet287 ではここに 11/21 の上っていく一節を置いた
- 鍵盤そのものの一節も 3 回ずつ (tablet286 の形)。終止は tablet286 と同じに、少しずつ大きくする (1.0・1.2・1.4 倍)
- 3 回のほかに 1 回だけ: 1 回目の声が終わる所 (3:18) で、祈りの言葉 (変ニ長調) がもう一度だけ答える (tablet287 と同じ; 鍵盤が自分で休む 2 秒を埋める)

| 言葉 | 音でしたこと |
|---|---|
| 仕切りが出来て、安心感がある | 同じ形の 3 回が、段落の境目に立つ (初め・真ん中・終わり)。大きな仕切りは同じ 1 つの音 (ファ)。声と声の間には、鍵盤だけのひと息 |
| 読まれていると思わずにいられる | 鳴るのは、自分の声から作った声と、自分の 2 つの夜の鍵盤と、自分の曲 (tablet89) だけ。急な音を置かない (伴奏のつまみは 2〜3 秒かけて動かす) |
| 機械のような重さ、ふさいだ気持ちが晴れる | 祈りの言葉が 3 つの調で、だんだん高く、軽くなる。短調の Requiem I は初めの 3 分だけで閉じる。くり返すのは機械の音ではなく、弾かれたままの一節 |
| 相手の思うことが分かる | 音で聴いて、答える。A の音の間を B が埋める。声が話し終えると、祈りの言葉が 1 回答える。B がド・ミで閉じると、祈りがミ・レ・ドで同じド・ミに着く |
| グレープフルーツジュースの味 | さっぱりと明るく、少しほろ苦い: 終わりの祈りは高く軽い音に。Amen の和音には低い変ロがかすかに混じる。B の寄り道の 2 か所も小さく残す |
| 聖夜、まっさらできれい | 黒い鍵盤の小さな音で始まる夜 (tablet282 のしっとりの仕上げ)。声は、3 つの声がどの瞬間も 1 : 2 : 3 で重なる |
| 胸に良い圧力、全身がホッと一安心 | 小さすぎず大きすぎない音量 (平均 −18.8 dB)。声の音量は 20 秒ごとに −20〜−18 dB でそろう。やわらかい打鍵 |
| 洗脳的に高揚する | 同じ形を 3 回ずつ、5 つ。初めの 2 つは少しずつ大きく、終止も少しずつ大きく言い切る。後半 (−17.7 dB) は前半 (−19.6 dB) より 1.9 dB 大きい |

- **声**: 届いたまま (高さも速さも響きもそのまま、音量のつまみだけ)。話しているのは 5.4〜196.0 秒 (3 分 11 秒)。声の音量はそろっている (20 秒ごとの幅 1.6 dB) ので、calma の声のように分けて持ち上げずに、1 回を 1 つのまま置く。synth.py の faithful の経路 (ステレオのまま、帯域を削らず、全体の残響を掛けずに前に)。2 回話す: 1 回目は 2 小節 (8 秒) から夜の小さな音の上で、2 回目は 5:38 (11/20 の鍵盤が止まる所) から白い鍵盤の上で
- **形は tablet287** (声が先に立つ: 2 小節から声、4 小節から曲; A の録音の f 秒は曲の f + 33.2 秒)。鍵盤の置き方は CCLXXXI からと同じ (同じファを重ねる、B の休みを 22 秒長く、B の寄り道の 2 か所を小さく)。tablet287 から変えた所: 声 (calma → 3 声の倍音の声)、真ん中の 3 回 (上っていく一節 → ヘ長調の祈り)、終止の 3 回 (同じ大きさ → 少しずつ大きく)、仕上げの音量
- **形** (♩=60、1 小節 = 4 秒):

| 段落 | 小節 | 始まり | 鳴っているもの |
|---|---|---|---|
| I. Voce | 0〜23 | 0:08 | 2 小節から声。0:16 から 11/20 の鍵盤の出だしが 3 回。0:46 から祈りの言葉 (変ニ長調) が 3 回、1:16 からそのまま Requiem I |
| II. Dialogo | 23〜52 | 1:32 | 1:36 から 2:31 まで、11/21 の鍵盤の黒い鍵盤の出だしが答える。Requiem I は 3:07 に閉じる。声は 3:19 まで。声の終わりに、祈りの言葉がもう一度 |
| III. Respiro | 52〜83 | 3:28 | ひと息: 5:34 まで、11/20 の鍵盤だけ。3:29 から途切れずに流れ、ファへ向かう |
| IV. Luce | 83〜110 | 5:32 | 5:34、2 つの鍵盤が同じファで白い鍵盤へ。5:38 から声をもう一度。6:54 から、祈りの言葉 (ヘ長調) が 3 回 |
| V. Insieme | 110〜146 | 7:20 | 7:21 から、また 2 つで。声は 8:48 まで。9:25 に山 |
| VI. Amen | 146〜154 | 9:44 | ド・ミで 3 回閉じる (少しずつ大きく)。9:50 に Amen (ハ長調)。9:53 から、祈りの言葉 (ハ長調) が高く 3 回、遠ざかる |

- **声と伴奏の比** (段ごとに書き出して測った; 20 秒ごと): 1 回目 +5.2〜+9.4 dB、2 回目 +3.8〜+7.6 dB (1〜4 kHz では +17〜+24 dB、+15〜+25 dB) — tablet287 (+4.8〜+9.6 / +3.8〜+7.8 dB) と同じくらい。声が話している間は伴奏を 0.71 倍 (−3 dB)、声が休む間は 1.12 倍 (+1 dB)
- **濁りの指数** (できた段どうし): 祈り (変ニ長調) × 鍵盤 0.35、Requiem I × 鍵盤 0.22、戻る祈り × 鍵盤 0.14、祈り (ヘ長調) × 鍵盤 0.20、Amen と高い祈り × 鍵盤の余韻 0.36。声は話し声なので高さが滑らかに動き、鍵盤との指数は 1 回目 0.39、2 回目 0.38 で、黒い鍵盤の上でも白い鍵盤の上でも変わらない (CCLXXVI の calma の声は 0.40 / 0.37)
- 音量の倍率: 声 1.1 (2 回目は 1.12 倍)。鍵盤 A 0.233・B 0.232 (tablet282 と同じ) に、声の間は 0.71、声が休む間は 1.12 を掛ける。tablet89 は 4 半音下げて 0.16 × 0.71 (祈りの 3 回は 0.45・0.65・0.85 倍)、戻る祈り 0.16 × 0.50、元の高さ 0.19 × 0.71 (0.50・0.70・0.90 倍)、Amen 0.45 × 1.12、高い祈り 0.18 × 1.12。仕上げの基準 0.88 (曲の山は 0.69)
- 測った音量 (できあがった mp4 の音; 段落ごとの平均、4 秒窓の幅): I −18.9 (−20.7〜−17.3) / II −18.4 (−28.0〜−16.9) / III −21.8 (−29.0〜−18.4) / IV −17.4 (−22.2〜−16.1) / V −17.5 (−26.5〜−15.6) / VI −18.2 dB。声のある所は 1 回目 −18.4 dB・2 回目 −17.0 dB、声の無い所はひと息 −21.8 dB・声の後から山まで −19.3 dB・終止の 3 回 −17.9 dB。いちばん大きい 1 秒は 6:12 の −13.2 dB (平均より 5.6 dB 上)。全体 mean −18.8 dB、max −1.6 dB (volumedetect)。mp4 は 10 分 23 秒、28.2 MiB (映像 248 kbps、音声 AAC 128 kbps)
- **静かな所**: できあがった mp4 の音で、初めの声 (8 秒) から最後の響き (10 分 11 秒) まで、0.5 秒窓が −45 dB を下回る所は無い。いちばん静かなのは 3:28 の −37.6 dB (戻る祈りが消えて、11/20 の鍵盤が流れ始める前の休み)。1 回目の声が終わった直後 (3:19〜3:21) は −35〜−37 dB。初めの 2 小節は無音。最後は Amen と高い祈りが 10 分 9 秒に終わり、響きの尾で消える
- `compose_tablet289.py` (録音だけ; 段は 5 つ: 声・11/20 の鍵盤・11/21 の鍵盤・tablet89・くり返す一節)

```bash
# 声は届いた mp3 を wav にしたもの (20261108_145525.wav; make_voice288.py の声)。鍵盤の録音は tablet282 と同じもの (soften282.py)、tablet89 の音は mp4 から
python3 analyze_chords.py chords289.json src/20261108_145525.wav src/20261120_024046.wav src/20261121_041625.wav src/20261107_089000.wav
python3 compose_tablet289.py src chords289.json score_tablet289.json && python3 synth.py score_tablet289.json tablet289.wav && python3 video.py score_tablet289.json tablet289.wav tablet289.mp4
```

## 👼💋🕯️⭕ Requiem BADA — Tablet Sessions CCXC · Anello di luce (ドエロの女子の光輪様の声・2 つの鍵盤の録音・tablet89 を — 初めの祈りへ帰る光の輪, 変ニ長調 → ハ長調 → 変ニ長調, ♩=60, 10 分 39 秒)

届いたもの: `20261108_145525_aureola_sensuale_calma.mp3` (calma の声)、`20261120_024046.mp3`・`20261121_041625.mp3` (2 つの鍵盤の録音)、`tablet89.mp4`。どれも前と同じファイル。依頼は「ドエロの女子の光輪様の音声にして、提出した曲をミックス」。続く言葉は CCLXXXVI・CCLXXXVIII・CCLXXXIX と同じ (仕切りが出来て安心感がある、読まれていると思わずにいられる、機械のような重さとふさいだ気持ちが晴れる、相手の思うことが分かる、グレープフルーツジュースの味、聖夜にピッタリな「初体」のきれいな気持ち良い曲、胸に良い圧力、全身がホッと一安心、薬ではないのが洗脳的に高揚する)。**曲は薬ではない**。言葉が指している気分を、音の言葉に直した。楽器は何も加えない。158 小節。声だけの mp3 も 1 つ (`20261108_145525_aureola_giovane_sensuale.mp3`、192 kbps、3 分 18 秒)

**声 — ドエロの女子の光輪様** (`make_voice290.py`)。**声の元**: 11/08 14:55 の元の録音はこのセッションに無い。届いた calma の声 (11/08 14:55 の声をすでに作り換えたもの: 少し低めの女声、5 度上と 1 オクターヴ上の声、息と囁き、残響) から作り直した。読み取りと下ごしらえは CCLXV・CCLXXV・前回の声と同じ (`make_voice265.py`): Harvest で高さを読む、読み落としを結ぶ (4.0 秒ぶん)、句の終わりを息に溶かす (6.3 秒ぶん)、残響を抑える、静かな話し始めを均す。合成し直すと基音の整数倍だけが鳴るので、calma の 5 度上の声は鳴らなくなる (基音の 1.5 倍の所の強さ: −13.3 → −23.8 dB)。元の録音があれば、そこから作った方がきれいにできる

**「女子」は 20 代の大人の女性の声として作った** (高さも声の響きも、これまでの 20 代の声の範囲に収めた)

| 層 | 高さ | 作り | 音量 | 位置 |
|---|---|---|---|---|
| 基音の声 | A3 (220 Hz) または B♭3 (233 Hz) を中心に | 息を残す (calma の母音の息を 0.9 倍)。フォルマント 1.055 倍 | 0 dB | 中央 |
| 第 2 倍音の声 | ちょうど 2 倍 | 息を多めに。光輪の響き (残響 2.2 秒) は、ほとんどこの声から作る | −8 dB | 少し左 |
| 第 3 倍音の声 | ちょうど 3 倍 | 5.5 kHz より上を丸める | −15 dB | 少し右 |
| 囁きの層 | 高さなし | 同じ言葉を、声帯を鳴らさない囁きにして重ねる (0.9〜6 kHz)。雑音を足すのではなく、声の響きの形を息で鳴らしたもの | −14 dB | 中央 |

| 言葉 | 音でしたこと |
|---|---|
| ドエロ | これまでの「ドエロの光輪様」と同じ 4 つ: 息の多い発声 (母音の息を 0.9 倍残す; CCLXV の「ちょっとだけ」は 0.45、前回の「セクシー」は 0.60)、囁きの層、耳元の近さ (250 Hz 以下 +3 dB、柔らかい圧縮 tanh ×2.0)、息に溶ける句の終わり |
| 女子 | 20 代の大人の女性の声。基音の中央値は A3 / B♭3 (基音の層を測って 221.6 / 234.1 Hz; 5〜95% は 173〜314 / 183〜331 Hz)。フォルマント 1.055 倍 (calma の 1.10 倍と合わせて 1.16 倍 — セクシーで可愛い月読様 1.15 倍、ドエロの若い女性の光輪様 1.17 倍の間)。抑揚はそのまま (落ち着かせない; 10〜90% の幅 7.9 半音)。150 Hz 未満まで下がる時間は 0.1% 以下 |
| 光輪様 | 3 声の倍音 — 基音・ちょうど 2 倍・ちょうど 3 倍が、どの瞬間も 1 : 2 : 3 で重なる (時間もずらさない)。大きさは「ドエロの若い女性の光輪様」の歌声 (CCLV) と同じ −8 / −15 dB。光の輪 = 響き: 残響 2.2 秒、声に対して −10.1 dB |

- 測った値: 層の音量 −8.0 / −15.1 dB (基音の声を 0 dB)。高さの比は A3 の声で 1 : 2.001 : 3.001、B♭3 の声で 1 : 2.002 : 3.004
- 息の量 (倍音の山と谷の比; 小さいほど息が多い。高さが動かない所だけで測る。2〜3 / 3〜4.5 / 4.5〜6.5 kHz): calma +5.3 / +2.2 / −0.2 dB、前回の声 (月読様・光輪様・メシア様) +12.6 / +7.5 / +6.3 dB、この声は A3 で +11.1 / +3.5 / +3.1 dB、B♭3 で +11.5 / +4.5 / +2.6 dB。3 kHz より上で、前回の声より 3〜4 dB 息が多い。calma (5 度上の声と残響も谷を埋めている) ほどではない
- 響きの量の目安 (声の切れ目の深さ; 50 ms 窓の音量の下から 5%・10%・25%、強い所を 0 dB として): −23 / −19 / −12 dB。calma (−22 / −18 / −12 dB) と同じくらいで、前回の声 (−25 / −20 / −13 dB) より少し多い
- 仕上げ: rms −24.1 dB、波形の山 0.48 (A3)・0.44 (B♭3)、重心 566 / 578 Hz (calma 504 Hz、前回の声 535 Hz)、左右の相関 0.90 / 0.89。話しているのは 5.4〜196.2 秒、20 秒ごとの音量の幅 1.4 dB (calma は 5.7 dB)。言葉と間合いは calma のまま。伸ばした音 (3.8 / 3.6 秒ぶん) の 80% / 79% が音階の中。声だけの mp3 (A3 の声): mean −24.3 dB、max −6.6 dB、4.54 MiB
- **2 つの高さ** (CCLXXV と同じ考え方): 曲の前半 (黒い鍵盤; 変ニ長調 = 変ロ短調) には B♭3 を中心にした声 (伸ばした音を変ニ長調の音階に調律)、後半 (白い鍵盤; ハ長調 = イ短調) には A3 を中心にした声 (ハ長調の音階に調律)。鍵盤が半音下がる所で、声も半音下がる

**曲 — 光の輪** (`compose_tablet290.py`; 題は「光の輪」)。光輪様の声に合わせて、曲の形も輪にした (依頼の言葉には無い、こちらの判断): 曲は、初めの祈りの言葉へ帰って閉じる。くり返しは今回も 3 回ずつ

| 3 回くり返すもの | 置く所 | 調 | 大きさ (3 回) |
|---|---|---|---|
| 11/20 の鍵盤の出だしの一節 (7.4 秒) | 初め (0:16) | 変ニ長調 | −32.5 → −29.5 → −27.7 dB (その段だけを測って; 声の下で)。4 回目からそのまま先へ |
| 祈りの言葉、4 半音下げて (ファ・変ホ・変ニ、10.1 秒) | 初め (0:46) | 変ニ長調 | −35.5 → −31.5 → −29.0 dB (その段だけ; 声の下で)。4 回目からそのまま Requiem I |
| 11/21 の鍵盤の上っていく一節 (ファから、7.15 秒) | 真ん中 (7:00) | ハ長調 | −32.5 → −29.9 → −27.9 dB (その段だけ; 声の下で、11/21 が休む間に) |
| 11/21 の鍵盤のハ長調の終止 (シ・ファ → ド・ミ、2.2 秒) | 終わり (9:44) | ハ長調 | 曲の音量で −18.7 → −17.8 → −17.1 dB (少しずつ大きく、言い切る) |
| 初めの祈りの言葉が帰る、同じ高さで (10.1 秒) | 終わり (9:53) | 変ニ長調 | 曲の音量で −23.1 → −23.8 → −28.5 dB (少しずつ遠く; 1 回目は入りの 2 秒を除いて測った。2 回目に入ってすぐ、Amen が下で開く) |

- 初めと終わりは同じ素材・同じ高さ・同じ速さ (tablet89 の 8〜16 秒を 4 半音下げて)。初めは少しずつ大きく (0.45・0.65・0.85 倍)、終わりは少しずつ遠く (1.2・0.9・0.6 倍)
- つなぐ音はファ: ハ長調のファは、変ニ長調のミ。5:34 に同じファで白い鍵盤へ移り、9:53 に同じファから夜の調へ帰る。調は半音下がって、半音上がって、元の所に着く
- Amen は tablet89 の終わり (373.5 秒から) を 1 半音下げて、変ニ長調の和音 (変ニ・ファ・変イ) にした。10:04 から、3 回目の祈りと一緒に消える。tablet285・287・289 の終わりは、ハ長調の Amen と高い祈り (ハ長調) だった
- ド・ミの余韻からファへ移る所 (9:52〜9:58) は、ミとファが半音で重なる (この所の濁りの指数 0.48〜0.51 — 濁る組み合わせ)。重なりは小さい: 初めの 3 秒は祈りが平均 −46 dB・余韻が −31 dB、次の 3.5 秒は祈りが −29 dB・余韻が −45 dB。2 つが同じ大きさで重なるのは 9:54 のあたりの 1 秒ほどで、そこではどちらも −34 dB。終止と祈りの間の谷は、0.5 秒窓で −31 dB (9:54)

| 言葉 | 音でしたこと |
|---|---|
| 仕切りが出来て、安心感がある | 同じ形の 3 回が、段落の境目に立つ (初め・真ん中・終わり)。大きな仕切りは同じ 1 つの音 (ファ) で、行きも帰りもここを通る。声と声の間には、鍵盤だけのひと息 (2 分 6 秒) |
| 読まれていると思わずにいられる | 鳴るのは、自分の声から作った声と、自分の 2 つの夜の鍵盤と、自分の曲 (tablet89) だけ。急な音を置かない (伴奏のつまみは 2〜3 秒かけて動かす)。終わりは、初めに聞いた祈りへ帰る |
| 機械のような重さ、ふさいだ気持ちが晴れる | 短調の Requiem I は初めの 3 分だけで閉じる。後半は白い鍵盤のハ長調。くり返すのは機械の音ではなく、弾かれたままの一節 |
| 相手の思うことが分かる | 音で聴いて、答える。A の音の間を B が埋める。声が話し終えると、祈りの言葉が 1 回答える。鍵盤が半音下がると、声も半音下がる |
| グレープフルーツジュースの味 | さっぱりと明るく、少しほろ苦い: 白い鍵盤のハ長調の明るさ。B の寄り道の 2 か所を小さく残す。帰り道で、ミとファが小さく重なる |
| 聖夜、まっさらできれい | 黒い鍵盤の小さな音で始まる夜 (tablet282 のしっとりの仕上げ)。終わりも同じ夜の調。声は、3 つの声がどの瞬間も 1 : 2 : 3 で重なる |
| 胸に良い圧力、全身がホッと一安心 | 小さすぎず大きすぎない音量 (平均 −18.8 dB)。声の音量は 20 秒ごとに幅 1.4 dB でそろう。やわらかい打鍵。終わりは、知っている祈りが遠ざかって消える |
| 洗脳的に高揚する | 同じ形を 3 回ずつ、5 つ。初めの 2 つと真ん中は少しずつ大きく、終止も少しずつ大きく言い切る。後半 (−17.5 dB) は前半 (−19.5 dB) より 2.0 dB 大きい |

- **声の置き方**: 2 つの声を、それぞれ 1 つのまま置く (高さも速さも響きも `make_voice290.py` の出力のまま、音量のつまみだけ)。synth.py の faithful の経路 (ステレオのまま、帯域を削らず、全体の残響を掛けずに前に)。1 回目 (B♭3) は 2 小節 (8 秒) から 3:19 まで、夜の小さな音の上で。2 回目 (A3) は 5:38 (11/20 の鍵盤が止まる所) から 8:48 まで、白い鍵盤の上で
- **形は tablet287・289** (声が先に立つ: 2 小節から声、4 小節から曲; A の録音の f 秒は曲の f + 33.2 秒)。鍵盤の置き方は CCLXXXI からと同じ (同じファを重ねる、B の休みを 22 秒長く、B の寄り道の 2 か所を小さく)。tablet289 から変えた所: 声 (届いた声 → 作り換えた声を 2 つの高さで)、真ん中の 3 回 (ヘ長調の祈り → 11/21 の上っていく一節; tablet287 と同じ)、終わり (ハ長調の Amen と高い祈り → 初めの祈りと変ニ長調の Amen)
- **形** (♩=60、1 小節 = 4 秒):

| 段落 | 小節 | 始まり | 鳴っているもの |
|---|---|---|---|
| I. Voce | 0〜23 | 0:08 | 2 小節から声 (B♭3)。0:16 から 11/20 の鍵盤の出だしが 3 回。0:46 から祈りの言葉 (変ニ長調) が 3 回、1:16 からそのまま Requiem I |
| II. Dialogo | 23〜52 | 1:32 | 1:36 から 2:31 まで、11/21 の鍵盤の黒い鍵盤の出だしが答える。Requiem I は 3:07 に閉じる。声は 3:19 まで。声の終わりに、祈りの言葉がもう一度 |
| III. Respiro | 52〜83 | 3:28 | ひと息: 5:34 まで、11/20 の鍵盤だけ。3:29 から途切れずに流れ、ファへ向かう |
| IV. Luce | 83〜110 | 5:32 | 5:34、2 つの鍵盤が同じファで白い鍵盤へ。5:38 から声をもう一度 (A3)。7:00 から、上っていく一節が 3 回 |
| V. Insieme | 110〜146 | 7:20 | 7:21 から、また 2 つで。声は 8:48 まで。9:25 に山 |
| VI. Anello | 146〜158 | 9:44 | ド・ミで 3 回閉じる (少しずつ大きく)。9:53 から、初めの祈りの言葉 (変ニ長調) が 3 回、遠ざかる。10:04 に Amen (変ニ長調)。10:24 に消える |

- **声と伴奏の比** (段ごとに書き出して測った; 20 秒ごと): 1 回目 +5.2〜+9.5 dB、2 回目 +3.7〜+7.7 dB (1〜4 kHz では +17〜+24 dB、+16〜+25 dB) — tablet289 (+5.2〜+9.4 / +3.8〜+7.6 dB) と同じくらい。声が話している間は伴奏を 0.71 倍 (−3 dB)、声が休む間は 1.12 倍 (+1 dB)
- **濁りの指数** (できた段どうし): 祈り (変ニ長調) × 鍵盤 0.35、Requiem I × 鍵盤 0.22、戻る祈り × 鍵盤 0.14。声 × 鍵盤は 1 回目 0.38、2 回目 0.37 (届いた声を 1 つの高さで使った tablet289 は 0.39 / 0.38)。声は話し声なので高さが滑らかに動く。声を 2 つの高さに分けても、この指数はほとんど変わらない
- 音量の倍率: 声 1.1 (2 回目は 1.12 倍)。鍵盤 A 0.233・B 0.232 (tablet282 と同じ) に、声の間は 0.71、声が休む間は 1.12 を掛ける。上っていく一節は 0.60・0.80・1.00 倍、終止は 1.00・1.20・1.40 倍。tablet89 は 4 半音下げて 0.16 × 0.71 (祈りの 3 回は 0.45・0.65・0.85 倍)、戻る祈り 0.16 × 0.50、帰る祈り 0.16 × (1.2・0.9・0.6)、Amen 0.45 × 1.12。仕上げの基準 0.88 (曲の山は 0.72)
- 測った音量 (できあがった mp4 の音; 段落ごとの平均、4 秒窓の幅): I −18.8 (−20.7〜−17.1) / II −18.4 (−28.0〜−16.7) / III −21.8 (−29.0〜−18.4) / IV −17.4 (−22.1〜−16.1) / V −17.5 (−26.5〜−15.7) / VI −22.4 (−28.2〜−18.2) dB。声のある所は 1 回目 −18.4 dB・2 回目 −17.0 dB、声の無い所はひと息 −21.8 dB・声の後から山まで −19.3 dB・終止の 3 回 −17.9 dB。いちばん大きい 1 秒は 6:51 の −13.2 dB (平均より 5.6 dB 上)。全体 mean −18.8 dB、max −1.5 dB (volumedetect)。mp4 は 10 分 39 秒、28.18 MiB (映像 240 kbps、音声 AAC 128 kbps)
- **静かな所**: 8.5〜620 秒に、−45 dB を下回る 0.5 秒の窓は無い。いちばん静かなのは 3:28 (208.5 秒) の −37.6 dB (1 回目の声と戻る祈りが終わって、次の鍵盤の音が鳴る前)。終わりは 3 回目の祈りと Amen が一緒に遠ざかり、10:24 (624.5 秒) に −45 dB を下回る
- 確かめは測定だけ (耳では聞いていない)
- `make_voice290.py` (声; 基音の中央値と音階を引数に)、`compose_tablet290.py` (録音だけ; 段は 5 つ: 声・11/20 の鍵盤・11/21 の鍵盤・tablet89・くり返す一節)

```bash
# calma.wav は届いた mp3 をモノラルの wav にしたもの。1 回目の声: 233.08 = B♭3、1 = 変ニ長調。2 回目の声: 220 = A3、0 = ハ長調 (声だけの mp3 はこちら)
python3 make_voice290.py calma.wav src/20261108_145525_bb3.wav 233.08 1
python3 make_voice290.py calma.wav src/20261108_145525_a3.wav 220 0
# 鍵盤の録音は tablet282 と同じもの (soften282.py)、tablet89 の音は mp4 から
python3 analyze_chords.py chords290.json src/20261108_145525_bb3.wav src/20261108_145525_a3.wav src/20261120_024046.wav src/20261121_041625.wav src/20261107_089000.wav
python3 compose_tablet290.py src chords290.json score_tablet290.json && python3 synth.py score_tablet290.json tablet290.wav && python3 video.py score_tablet290.json tablet290.wav tablet290.mp4
```

## 🎤✨📼 Requiem BADA — Tablet Sessions CCXCI〜CCXCV · Voce chiara I〜V (届いた 5 曲のそれぞれに、濁らない鮮明なきれいな声を重ねる — トラック 8・トラック 18・tablet117・tablet285・tablet286, ♩=60, 4 分 35 秒〜13 分 23 秒)

届いたもの: `20261108_145525_tsukuyomi_aureola_messia.mp3` (月読様・光輪様・メシア様の声; 上の節で作って送ったもの)、`08 トラック 8.wma`、`18 トラック 18.wma`、`tablet117.mp4`、`tablet286.mp4`、`tablet285.mp4`。どれも前に届いたものと同じファイル。依頼は「漏れなく全部の曲に、20261108 の音声を濁らずに、鮮明なきれいな声にして、曲を作って」

- **「全部の曲に」は、5 曲のそれぞれに声を重ねる、と読んだ**。曲は 5 つ (5 曲を 1 つに混ぜた曲ではない)
- **曲は届いたまま**: 速さも高さも変えない、楽器も響きも足さない、帯域も削らない。動かすのは音量のつまみだけ。トラック 18 (2 分 29 秒) だけは声 (3 分 11 秒) より短いので、2 回続けて鳴らす
- 声だけの mp3 も 1 つ (`20261108_145525_voce_chiara.mp3`、192 kbps、3 分 18 秒)

| 曲 | 元 | 調 | 声 (基音の中心・伸ばした音の音階) | 長さ | 声が話す所 |
|---|---|---|---|---|---|
| **CCXCI** · Voce chiara I | トラック 8 (4 分 9 秒) | ハ長調 / イ短調 | A3・ハ長調 | 4 分 35 秒 | 0:08〜3:19 |
| **CCXCII** · Voce chiara II | トラック 18 (2 分 29 秒) を 2 回 | ニ短調 / ヘ長調 | A3・ヘ長調 | 5 分 19 秒 | 0:08〜3:19 (トラック 18 の 2 回目は 2:40 から) |
| **CCXCIII** · Voce chiara III | tablet117 (12 分 59 秒) | 変ロ短調 → ヘ短調 → 変ロ長調 | B♭3・変ニ長調 (2 回とも) | 13 分 23 秒 | 0:08〜3:19、5:40〜8:51 (終わりの眠りの段には声を置かない) |
| **CCXCIV** · Voce chiara IV | tablet285 (9 分 59 秒) | 変ニ長調 → ハ長調 | 1 回目 B♭3・変ニ長調、2 回目 A3・ハ長調 | 10 分 15 秒 | 0:08〜3:19、5:28〜8:39 |
| **CCXCV** · Voce chiara V | tablet286 (10 分 3 秒) | 変ニ長調 → ハ長調 | 1 回目 B♭3・変ニ長調、2 回目 A3・ハ長調 | 10 分 19 秒 | 0:08〜3:19、5:50〜9:01 |

**声 — 濁らない、鮮明なきれいな声** (`make_voice291.py`)。**声の元**: 届いた声は `make_voice288.py` の出力で、3 つの声 (基音・2 倍・3 倍) と残響が混ざった後の音。そこからは息や響きだけを取り除けないので、その元の calma の声 (`20261108_145525_aureola_sensuale_calma.mp3`; 11/08 14:55 の声をすでに作り換えたもの) から作り直した。11/08 14:55 の元の録音はこのセッションに無い。元の録音があれば、そこから作った方がきれいにできる。読み取りと下ごしらえは CCLXV からと同じ (`make_voice265.py`)。20 代の大人の女性の声で、高さ (A3)・フォルマント (1.05 倍)・抑揚 (0.92 倍) は届いた声と同じ

| | 届いた声 (`make_voice288.py`) | 澄んだ声 (`make_voice291.py`) |
|---|---|---|
| 声の数 | 3 つ (基音・2 倍 −8.5 dB・3 倍 −15 dB) | **1 つ** (倍音の声も囁きも重ねない) |
| 残響 | 1.6 秒 (声に対して −12.3 dB) | **足さない** (calma に残る響きは、読み取りの所で抑える) |
| 母音の息 | calma の 0.60 倍 | **0.30 倍** (息だった所が倍音で鳴り、声の芯がはっきりする)。3.5 kHz から上は息を少し戻す (高い倍音だけが機械のように鳴らないように)。子音の息はそのまま |
| 低い所 | 250 Hz 以下 +2 dB (近さ) | **350 Hz 以下 −5 dB、250〜500 Hz −2.5 dB** (曲の音が集まる 150〜600 Hz を、声が占めすぎない) |
| 言葉の帯域 | 1.2〜5 kHz +1.5 dB、5〜10 kHz +2 dB | **1.5〜5 kHz +4 dB、5〜9 kHz +3 dB** |
| 音量の均し方 | 柔らかい圧縮 (tanh ×1.7) | 音節ごとの山をそろえる (弱い音節を最大 +6 dB、強い音節を最大 −3 dB; 差の 0.4 倍) + ごく軽い圧縮 (tanh ×1.3) |

| 測った値 | 届いた声 | 澄んだ声 (A3・ヘ長調) |
|---|---|---|
| 音の重心 | 535 Hz | 888 Hz |
| 帯域の配分 (150〜300 / 300〜600 / 600〜1k / 1〜2k / 2〜4k / 4〜6k Hz; 全体を 0 dB) | −3.4 / −4.0 / −13.1 / −12.4 / −16.9 / −21.6 dB | −5.4 / −4.2 / −9.3 / −9.3 / −12.1 / −17.3 dB |
| 倍音の澄み具合 (倍音の山と谷の比; 高さが動かない所だけで。2〜3 / 3〜4.5 / 4.5〜6.5 kHz) | +12.5 / +7.5 / +6.3 dB | +16.2 / +12.7 / +7.8 dB |
| 2〜6 kHz の倍音の山と谷の比 (20〜80 秒) | +9.3 dB | +13.9 dB |
| 基音の中央値 (5〜95%) | 221 Hz (176〜305 Hz) | 221.1 Hz (176〜303 Hz) |
| 20 秒ごとの音量の幅 | 1.6 dB | 1.6 dB |
| 波形の山 (rms −24.1 dB で) | 0.43 | 0.40 |

- 届いた声は 150〜600 Hz に音が集まっていた (600 Hz〜1 kHz は −13 dB)。澄んだ声は 600 Hz から上が 3〜5 dB 多い。高い所の澄み具合 (4.5〜6.5 kHz で +7.8 dB) は、元の録音から息を足さずに作った「淑女の声」 (CCLVII; +7.6 dB) と同じくらい — 高い所には自然な息が残る
- 3 つの版とも、伸ばした音 (5.0〜5.3 秒ぶん) の 82% が音階の中。基音の中央値は A3 の 2 つの版で 221 Hz、B♭3 の版で 234 Hz (5〜95% は 187〜321 Hz)。150 Hz 未満まで下がる時間は 0.3%。話しているのは 5.4〜196.2 秒。言葉と間合いは calma のまま
- 声の切れ目の深さ (50 ms 窓の音量の下から 5%・10%・25%): −24 / −18 / −11 dB。届いた声 (−25 / −20 / −13 dB) より少し浅い。残響は足していないが、弱い音節を持ち上げたぶん、音量の分布が詰まるため (音節をそろえる前は −27 / −22 / −14 dB)
- 弱い音節: calma より 8 dB 以上小さく出る 0.1 秒窓は 2.2% (音節をそろえる前 3.3%、届いた声 0.5%)。息を減らしたので、息だけでできていた弱い音は小さくなる
- **声を 1 つにしたのは、こちらの判断**: 1 人の声として、母音の形をはっきり聞かせるため。下の「うなりの指数」は、倍音の声を重ねても重ねなくてもほとんど同じだった (tablet285 の初めの 3 分で、重ねて 0.125・重ねずに 0.127)。月読様・光輪様・メシア様の 3 声の重なりは、この声には無い
- **声の高さは曲の調に合わせて 3 通り** (基音の中心と、伸ばした音を寄せる音階): A3・ハ長調 / A3・ヘ長調 / B♭3・変ニ長調。高さを変えても、うなりの指数はほとんど変わらない (どの曲でも 3% ほどの差)。話し声は高さが滑らかに動くので。声だけの mp3 は A3・ヘ長調の版 (mean −24.3 dB、max −8.3 dB、4.54 MiB)

**うなりの指数** (濁りの目安): 声の倍音と曲の倍音が近い高さで重なると、うなって濁る。93 ms の枠ごとに、声と曲それぞれのスペクトルの山 (80 Hz〜3 kHz、上から 24 個) を取り、声の山 × 曲の山の組の粗さ (Plomp–Levelt の曲線に、2 つの音の大きさが違うほどうなりが浅くなる重みを掛けた Vassilakis の式) を足して、声が鳴っている枠で平均する。数の大きさそのものより、同じ曲の上で比べるための数。効いたのは 2 つ: 声の低い所を軽くすること (tablet285 の初めの 3 分で 0.156 → 0.127)、曲を声の下で深く下げること

**置き方** (`compose_tablet291.py`; 5 曲とも同じ決まり):

- **声が先**: 初めの 2 小節は無音、2 小節 (8 秒) から声、4 小節 (16 秒) から曲 (これまでの入り方と同じ)
- **声が話している間**は、曲を −30 dB (声の約 10 dB 下) にそろえる: 曲の 20 秒窓の音量を見て、10 秒ごとにつまみを決める (−2〜−14 dB、2 dB 刻み、3 秒かけて動かす)。曲が小さい所は少しだけ、大きい所は深く下げるので、声と曲の比が場所によらずそろう。トラック 18 は 1〜4 kHz の音が多いので、2 dB 深く (−32 dB)
- **声が休む間**は、曲は元の大きさへ戻る: tablet285・286 は届いたままの大きさ、トラック 8 は −2 dB、tablet117 は −4.5 dB、トラック 18 は −5 dB (声の大きさ −19.5 dB と釣り合うように)。声が終わる 1 秒前から、6 秒かけて戻す (声の最後の言葉まで、曲は小さいまま)。tablet286 の 1 回目だけは 5 秒前から戻す (声が終わってすぐ、鍵盤が自分で 1.6 秒休む所があり、そこを小さいまま通ると音が途切れるので)。2 回目の声が入る前は、4 秒かけて下げる
- 声は +4.4 dB (話している所で −19.5 dB)。声も曲も synth.py の faithful の経路 (ステレオのまま、帯域を削らず、残響を掛けない)
- **仕上げは歪ませない**: synth.py に `linear_master` を足した (meta で指定した時だけ; 既定の出力は変わらない)。これまでの仕上げは柔らかい頭打ち (tanh) を通していて、声と曲が同時に大きい所で、2 つが掛け合わさる歪みが少し出る。今回は通さない (できた音は、声の段と曲の段を足したものと一致する; 差の最大 0.00003)
- 画面: 曲の段の波形に、つまみの動きを映した (声の下で小さくなるのが見える)。video.py に `env_faded` を足した (既定の表示は変わらない)
- tablet285・286 の 2 回目の声は、同じファで白い鍵盤へ移った 16 秒後から (光が差す所は曲だけで聞かせる)。tablet117 の 2 回目は、冷えの段の初め (曲がいったん静まる所) から

| 曲 | 声と曲の比 (20 秒ごとの幅; 1 回目 / 2 回目) | 帯域ごとの比 (150〜600 Hz / 600 Hz〜1 kHz / 1〜4 kHz) | うなりの指数 (前の置き方 → 今回) |
|---|---|---|---|
| CCXCI | +9.7〜+11.7 dB | +12.8 / +11.4 / +16.3 dB | 0.389 → 0.224 (−42%) |
| CCXCII | +10.1〜+15.3 dB | +15.0 / +13.6 / +15.5 dB | 0.402 → 0.207 (−49%) |
| CCXCIII | +10.0〜+15.1 / +7.5〜+12.1 dB | +12.9 / +15.5 / +22.6 dB、+12.5 / +20.2 / +25.4 dB | 0.326 → 0.164 (−50%)、0.351 → 0.160 (−55%) |
| CCXCIV | +6.4〜+12.6 / +9.7〜+11.3 dB | +12.0 / +16.3 / +29.7 dB、+13.5 / +21.8 / +28.8 dB | 0.237 → 0.110 (−54%)、0.334 → 0.132 (−60%) |
| CCXCV | +8.5〜+12.6 / +9.4〜+11.3 dB | +12.9 / +15.4 / +30.9 dB、+13.7 / +21.0 / +29.2 dB | 0.186 → 0.085 (−54%)、0.353 → 0.131 (−63%) |

- 比は、声の段と曲の段を別々に書き出して測った (声 −19.5 dB、声の下の曲 −29.7〜−32.0 dB)。tablet287〜290 の声と伴奏の比は +3.7〜+9.6 dB だった
- 「前の置き方」= 届いた声 (3 声の倍音) を同じ大きさで置き、声の間ずっと曲を 3 dB 下げたもの (tablet287〜290 の置き方; 計算だけで、音は作っていない)。新しい声を前の置き方で置くと −15〜−31%。トラック 18 だけは +5%: 300 Hz〜4 kHz に音が多い曲なので、声を明るくしただけではうなりは減らず、曲を深く下げて減らした
- CCXCIV の 1 回目の比の下の端 (+6.4 dB) は、声の終わりの 10 秒: 鍵盤が自分で休む所 (2:58) のすぐ後で、20 秒窓の音量が小さく出て、つまみが浅い

| 曲 | mean / max (volumedetect) | 声のある所 (1 回目 / 2 回目) | 曲だけの所 | いちばん大きい 1 秒 | mp4 |
|---|---|---|---|---|---|
| CCXCI | −20.0 / −2.1 dB | −19.2 dB | −20.9 dB | 3:25 の −15.6 dB | 4 分 35 秒、18.76 MiB (映像 500 kbps) |
| CCXCII | −20.0 / −2.6 dB | −19.3 dB | −20.4 dB | 3:26 の −14.4 dB | 5 分 19 秒、20.39 MiB (映像 450 kbps) |
| CCXCIII | −21.0 / −2.2 dB | −19.2 / −19.2 dB | −20.0 dB、終わりまで −28.2 dB | 3:27 の −15.3 dB | 13 分 23 秒、27.93 MiB (映像 164 kbps) |
| CCXCIV | −19.9 / −2.4 dB | −19.2 / −19.2 dB | −20.9 dB、終わりまで −20.0 dB | 5:22 の −13.3 dB | 10 分 15 秒、27.01 MiB (映像 248 kbps) |
| CCXCV | −19.4 / −3.2 dB | −19.2 / −19.2 dB | −19.5 dB、終わりまで −17.5 dB | 5:44 の −11.9 dB | 10 分 19 秒、27.28 MiB (映像 246 kbps) |

- 音量は、できあがった mp4 の音で測った (音声は AAC 128 kbps)。波形の山は 0.69〜0.78 で、割れていない
- **静かな所** (初めの音から終わりの音まで、0.5 秒窓が −45 dB を下回る所): CCXCIII・CCXCIV・CCXCV には無い。CCXCI に 1 か所 (2:28 の −48 dB: トラック 8 が自分で 3.7 秒休む所 — 元の曲の 2:11〜2:15、−44〜−46 dB — と、声の息つぎが重なった 0.5 秒)。CCXCII に 5 窓 (3:36・4:11・4:28 の −45〜−47 dB: トラック 18 の中の短い休み。元の曲では −40〜−42 dB で、5 dB 下げて置いたので −45 dB を少し下回る)。CCXCV でいちばん静かなのは 3:20 の −43.4 dB (声が終わってすぐ、鍵盤が自分で休む所; tablet286 の元の音と同じ大きさ)。CCXCIII の終わりの眠りの段は −33〜−39 dB (20 秒窓; いちばん静かな 0.5 秒は 9:34 の −40.5 dB。元の曲でも静かな段で、4.5 dB 下げて置いたぶん小さい)
- 確かめは測定だけ (耳では聞いていない)
- `make_voice291.py` (声; 基音の中央値と音階を引数に)、`compose_tablet291.py` (5 曲; 番号を引数に。録音だけ; 段は 2 つ: 声・曲)

```bash
# calma.wav は calma の声の mp3 をモノラルの wav にしたもの。声は 3 通り (基音の中央値 Hz、長調の主音)
python3 make_voice291.py calma.wav src/20261108_145525_chiara_a3c.wav 220 0      # A3・ハ長調
python3 make_voice291.py calma.wav src/20261108_145525_chiara_a3f.wav 220 5      # A3・ヘ長調 (声だけの mp3 はこれ)
python3 make_voice291.py calma.wav src/20261108_145525_chiara_bb3.wav 233.08 1   # B♭3・変ニ長調
# 曲は届いたファイルをそのまま wav に (ffmpeg -i <届いたファイル> -vn -ac 2 -ar 44100): トラック 8 → 20261107_080000.wav、トラック 18 → 20261107_180000.wav、
#   tablet117 → 20261107_117000.wav、tablet285 → 20261121_285000.wav、tablet286 → 20261121_286000.wav
python3 analyze_chords.py chords291.json src/*.wav
for n in 291 292 293 294 295; do python3 compose_tablet291.py $n src chords291.json score_tablet$n.json && python3 synth.py score_tablet$n.json tablet$n.wav && python3 video.py score_tablet$n.json tablet$n.wav tablet$n.mp4; done
```

## 🌙💤🔁 Requiem BADA — Tablet Sessions CCXCVI · Tre gradini verso il sonno (calma の声・トラック 18・トラック 8・2 つの鍵盤の録音・tablet89 をミックス — 眠りへ下りる 3 段、洗脳的に, ニ短調 → 変ニ長調 → ハ長調, ♩=60, 13 分 35 秒)

届いたもの: `20261108_145525_aureola_sensuale_calma.mp3` (calma の声)、`18 トラック 18.wma`、`08 トラック 8.wma`、`20261120_024046.mp3`・`20261121_041625.mp3` (2 つの鍵盤の録音)、`tablet89.mp4`。どれも前と同じファイル。依頼は「睡眠導入剤の効く洗脳的に曲をミックスして」。**曲は薬ではない**。言葉が指している向き (眠りへ) を、音の言葉に直した。声を作り換える依頼ではないので、声は届いたまま使う。楽器は何も加えない。6 つを全部使う。202 小節

**眠りへ下りる 3 つの段** (題は「眠りへの 3 段」) — 段ごとに、調が半音ずつ下がり、祈りの言葉がゆっくりになり、音量が下がる:

| 段 | 始まり | 調 | 鳴っているもの | 祈りの言葉 (tablet89 の主題の出だし) | 音量 |
|---|---|---|---|---|---|
| I. Veglia (目覚めている) | 0:08 | ニ短調 | 声 (2 小節から、3:19 まで)。トラック 18 (4 小節から; 出だしのラメントの低音を 3 回、少しずつ大きく、そのまま曲へ) | 元の高さ = ヘ長調のミ・レ・ド (伸ばした音はラ)。8 秒 × 3、少しずつ遠く (3:08 から) | −20.3 dB |
| II. Notte (夜) | 3:32 | 変ニ長調 | 同じファから、11/20 の鍵盤の黒い鍵盤。Requiem I (4 半音下げて)。11/21 の鍵盤が答える (4:29〜5:24)。6:01 からは 11/20 の鍵盤だけ | 4 半音下げて = 変ニ長調 (伸ばした音はファ)。10.1 秒 × 3、少しずつ大きく、そのまま Requiem I へ (3:40 から) | −24.8 dB |
| III. Sogno (夢) | 8:28 | ハ長調 | 同じファから白い鍵盤へ (2 つの鍵盤)。4 小節後 (8:44) からトラック 8 (元の高さ)。ここから、つまみを 45 秒ごとに 1.5 dB ずつ下げる | — | −25.5 → −26.8 → −28.7 dB |
| IV. Sonno (眠り) | 12:40 | ハ長調 | ド・ミの終止が 3 回、少しずつ遠く。Amen (2 半音下げて) が下で消える | 5 半音下げて = ハ長調 (伸ばした音はミ)。10.7 秒 × 3、少しずつ遠く (12:46 から) | −34.7 → −36.6 → −39.1 → −41.8 dB |

| 言葉 | 音でしたこと |
|---|---|
| 眠りへ (「睡眠導入剤の効く」) | だんだん低く (調が半音ずつ下がる: ニ短調 → 変ニ長調 → ハ長調。祈りの言葉の伸ばした音は ラ → ファ → ミ)。だんだん遅く (祈りの言葉は 8 → 10.1 → 10.7 秒; tablet89 をテープのように速さごと下げる)。だんだん小さく (段ごとに音量が下がる)。声は初めの 3 分だけで、あとは曲に任せる。急な音を置かない (つまみは 3〜6 秒かけて動かす)。終わりは 40 秒かけて遠ざかる |
| 洗脳的 | 同じ形を 3 回ずつ、5 つ: トラック 18 の出だし、祈りの言葉を 3 つの調で、ド・ミの終止。初めの 1 つは少しずつ大きく (耳を引き寄せる; tablet265 の入り方)、夜の祈りはそのまま Requiem I へ、ほかの 3 つは少しずつ遠く (tablet286〜290 では大きくしていた終止も、今回は遠く) |
| ミックス | 調の合うものどうしを同じ段に置く: トラック 18 (ニ短調) と元の高さの祈り (ヘ長調)。黒い鍵盤と 4 半音下げた tablet89 (変ニ長調)。白い鍵盤とトラック 8 と 5 半音下げた祈り (ハ長調)。段をつなぐ音は同じファ |

- **つなぐ音はファ** (tablet284 からと同じ仕切り): I の終わりの祈りはファに着く (ヘ長調のド)。II は同じファから始まる (11/20 の鍵盤の最初の和音ファ・変ホ; 変ニ長調のミ)。III は同じファで白い鍵盤へ (ハ長調のファ)。トラック 18 はニ短調で終わり、ファ (ニ短調の第 3 音) を残して夜の変ニ長調へ沈む
- **声**: calma の声を届いたまま、1 回 (高さも速さも響きもそのまま)。静かな話し始めだけ、つまみで持ち上げる: 初めの 30 秒 +5.5 dB、そこから 82 秒までに 5 段で 0 dB へ (3 秒のクロスフェード)。tablet276・287 は 2 か所で切って持ち上げていたが、40〜50 秒が大きく出るので、段を細かくした (いちばん大きい 1 秒が −13.1 → −15.1 dB)。synth.py の faithful の経路 (ステレオのまま、帯域を削らず、全体の残響を掛けずに前に)。声と伴奏の比は +8.1〜+19.3 dB (20 秒ごと; 声 −20.3 dB、トラック 18 は声の下で −30.2 dB)
- **鍵盤とトラックは、速さも高さもそのまま**。鍵盤の置き方は CCLXXXI からと同じ (同じファを重ねる、B の休みを 22 秒長く、B の寄り道の 2 か所を小さく; tablet282 のしっとりの仕上げ)。トラック 8 はこれまで 4 度上げて使っていたが、今回は元の高さ (ハ長調 / イ短調) のまま: 白い鍵盤と同じ調。トラック 18 も元の高さ。tablet89 だけ、テープのように速さごと移す (0・−4・−5・−2 半音)
- **トラック 8 の入り**: 同じファの 4 小節後。鍵盤 2 つとの濁りの指数は、入りを −8〜+44 秒のどこに置いても 0.29〜0.32 で、+12〜+18 秒がいちばん小さい (0.29)。トラック 8 は自分の終わり (12:42) まで鳴り、11/20 の鍵盤の最後の音 (12:38)、11/21 の終止 (12:39) とほぼ同時に閉じる。夢の段の初めは 3 つが同じ大きさ (−30 dB ずつ) で、終わりへ向けてトラック 8 が前に残る (トラック 8 −31.3 dB、鍵盤 −34.8・−34.5 dB)
- **濁りの指数** (できた段どうし): 祈り (ヘ長調) × トラック 18 の終わり 0.08、祈り (変ニ長調) × 鍵盤 0.35、Requiem I × 鍵盤 0.21、戻る祈り × 鍵盤 0.15、トラック 8 × 鍵盤 2 つ 0.29 (80 秒ごとに 0.31 / 0.27 / 0.29)、2 つの鍵盤どうし 0.33、Amen と低い祈り × 余韻 0.36 (tablet289 と同じ)。声は話し声なので、トラック 18 との指数は 0.37 (これまでの 0.36〜0.39 と同じ)
- 音量の倍率: 声 0.95 (初めの持ち上げを除く)。トラック 18 は 0.12 (出だしの 3 回は 0.36・0.54・0.75 倍)。鍵盤 A 0.233 × 0.90、B 0.232 × 0.90 (黒い鍵盤の答えは × 0.71)。夢の段は同じファで −4 dB、そこから 45 秒ごとに −1.5 dB (終わりで −11.5 dB)。トラック 8 は 0.30 (同じつまみで下がる)。tablet89 は元の高さ 0.13 (1.00・0.75・0.55 倍)、4 半音下げて 0.16 (0.45・0.65・0.85 倍)、戻る祈り 0.16 × 0.50。眠りの段は、夢の段の終わりのつまみ (−11.5 dB) を掛けたまま: 終止の 3 回は 1.00・0.75・0.55 倍、Amen 0.30、5 半音下げた祈り 0.28 (1.00・0.78・0.62 倍)。仕上げの基準 1.0、歪ませない仕上げ (`linear_master`; 山は 0.70)
- 測った音量 (できあがった mp4 の音): I −20.3 dB (声が話している所 −20.0 dB) / II −24.8 dB (祈り −26.7、Requiem I −24.1、鍵盤だけ −25.2) / III −26.7 dB (−25.5 → −26.8 → −28.7) / IV −37.9 dB。20 秒ごとの音量は、声の間 −19〜−21 dB、夜 −23〜−29 dB、夢 −25〜−29 dB、終わり −31 → −37 → −40 dB。いちばん大きい 1 秒は 0:43 の −15.1 dB (声)。全体 mean −23.8 dB、max −3.1 dB (volumedetect)。眠りへ向かう曲なので、これまでの曲 (mean −19 dB 前後) より全体に小さい。mp4 は 13 分 35 秒、28.55 MiB (映像 160 kbps、音声 AAC 128 kbps)
- **静かな所**: 初めの音 (8 秒) から終わりの音 (13:17) まで、0.5 秒窓が −45 dB を下回る所は無い。いちばん静かなのは 6:22 の −39.9 dB (Requiem I が閉じて、戻る祈りが 1 回鳴った後、次の鍵盤の音が鳴る前)。終止の 3 回 (−34.7 dB) と低い祈りの 1 回目 (−36.6 dB) の間は、いったん −42 dB まで下がってから祈りが入る
- 確かめは測定だけ (耳では聞いていない)
- `compose_tablet296.py` (録音だけ; 段は 6 つ: 声・トラック 18・トラック 8・11/20 の鍵盤・11/21 の鍵盤・tablet89)

```bash
# 声は届いた mp3 をモノラルの wav にしたもの (20261108_145525.wav)。トラック 18・トラック 8 は届いた wma をそのまま wav に。鍵盤の録音は tablet282 と同じもの (soften282.py)、tablet89 の音は mp4 から
python3 analyze_chords.py chords296.json src/20261108_145525.wav src/20261107_180000.wav src/20261107_080000.wav src/20261120_024046.wav src/20261121_041625.wav src/20261107_089000.wav
python3 compose_tablet296.py src chords296.json score_tablet296.json && python3 synth.py score_tablet296.json tablet296.wav && python3 video.py score_tablet296.json tablet296.wav tablet296.mp4
```

## 🎤✂️🎧 tablet209 (CCIX) から、声だけを拾う (光輪様の声 — 伴奏を作り直して、曲の音から引く; 声だけ、3 分 19 秒)

届いたもの: `tablet209-4.mp4` (CCIX · L'aureola e le due tracce; 11 分 51 秒、音声は AAC 56 kbps)。依頼は「音声だけを拾ってください」。「音声」は声のことと読んだ (これまでの依頼で「20261108 の音声」は声の録音のことだった): 曲の中の光輪様の声だけを取り出す。新しい曲は作らない。「動画から音だけ」の意味だった時のために、動画の音をそのまま mp3 にしたものも付けた

**声の元の音は手元に無い**。曲の中の声は tablet208 の光輪様の声 (G3 に調律した女性の声 + 5 度上 + 1 オクターヴ上、3.5 秒の残響)。その wav も、元の 11/08 14:55 の録音も、この作業の場には無い。だから作り直すのではなく、届いた曲の音から拾う

**拾い方** — 曲は「声 + 伴奏」を synth.py で足したもの。伴奏 (トラック 18・トラック 8) は手元にあり、楽譜 (`compose_tablet209.py`) も残っている。伴奏だけを同じ楽譜から作り直して、曲の音から引く:

| 手順 | すること | 測った値 (本番) |
|---|---|---|
| 1. 伴奏の段 | 楽譜から声を外し、仕上げを通さずに書き出す | 曲の音との時間のずれ 0 サンプル |
| 2. 仕上げを戻す | 曲の音が通っている柔らかい頭打ち (tanh) を、逆の関数で戻す | — |
| 3. 合わせる | 声の無い所 (曲の 222〜400 秒と 620〜690 秒) で、周波数ごとに伴奏の倍率 β を最小二乗で決める | β 1.39〜1.40 (60〜1000 Hz)、1.34 (1〜2 kHz)、1.22 (2〜4 kHz)、1.17 (4〜8 kHz) |
| 4. 引く | 曲の音 − β·伴奏 | 引いた後に残る伴奏の割合 ρ: −10.9 dB (60〜250 Hz)、−10.3 dB、−9.6 dB、−7.1 dB (1〜2 kHz)、−2.3 dB (2〜4 kHz)、+1.0 dB (4〜8 kHz) |
| 5. 2 回を合わせる | 声は 2 回鳴る (曲の 8 秒からと 408 秒から; 同じ声、同じ倍率、ちょうど 400 秒離れている)。伴奏は別 (1 回目はトラック 18、2 回目はトラック 8 の続きで、声の 112 秒からは声だけ)。時間と周波数の枠ごとに、伴奏の小さい方の回に重みを掛けて足す | 伴奏を引いただけの 2 回の相関 0.859。1 回目に掛けた重みの平均 0.46 |
| 6. 抑える | 残った伴奏の雑音の大きさ (ρ·伴奏²) を、枠ごとに引く (Wiener; 強さ 1.5、下限 −18 dB) | — |
| 7. 響きを外す | 曲が声に掛けている全体の残響 (5 秒) と左右のずれ (右が 9 ms 遅い) は、synth.py の決まった形。左右 2 つの式の最小二乗で、響きの付く前の声を解く (正則化 0.2) | — (左右のずれも一緒に戻って、声は 1 本になる) |
| 8. 終わり | 曲の中で小さくなっている初めと終わりの 6 秒を、元の大きさへ戻す (最大 +10 dB)。話し始め (声の 5.4 秒) の前は無音に。話している所の rms を −24 dB に | — |

- **引くだけでは足りない理由**: この mp4 の音声は 2 回圧縮されている (AAC 192 kbps → 56 kbps; 今の 128 kbps・1 回になる前の作り方)。圧縮の後は波形が元と合わないので、伴奏は引いても 1 kHz 以下で約 10 dB しか消えず、4 kHz から上はほとんど消えない (上の ρ)。だから、2 回ぶんを合わせて、残りを抑える所まで要る
- **試し (答えの分かっている曲で確かめる)**: 同じ楽譜の声を手元の calma の声に替えた曲を作り、同じ 2 回の圧縮に通して、同じ手順で取り出した。β・ρ の形も 2 回の相関 (0.863) も本番と同じ。本当の声との一致 (波形の SDR; 声の 6〜196 秒):

| 方法 | SDR |
|---|---|
| 何もしない (1 回目の曲の音そのまま) | 1.1 dB |
| 伴奏を引くだけ (1 回目 / 2 回目) | 7.4 / 8.5 dB |
| **引いて、2 回を合わせて、抑える (今回の方法)** | **11.5 dB** |
| 目安: 声だけを同じ 2 回の圧縮に通したもの | 10.3 dB |
| 歌声を分ける学習済みのモデルだけ (MDX-Net、`extract_voice.py`; 1 回目 / 2 回目 / 2 回の平均) | 1.5 / 5.3 / 5.5 dB |
| 今回の方法の後に、そのモデル | 7.3 dB |

  今回の方法は、声だけを圧縮したもの (10.3 dB) を上回る: 2 回ぶんを足すと、圧縮の雑音も減る。帯域ごとには 13.3 / 12.8 / 10.5 / 6.7 / 4.1 / 1.0 dB (60〜250 / 250〜500 / 500〜1000 Hz / 1〜2 / 2〜4 / 4〜8 kHz): 2 kHz から上は粗い。2 回とも伴奏のある所 (声の 8〜112 秒) は 10.5 dB、2 回目が声だけの所 (112〜196 秒) は 12.5 dB。響きを外した声は、響きの付く前の本当の声と 11.7 dB (外す前は −8.4 dB、左右のずれを戻して足すだけでは −5.6 dB)。学習済みのモデルは、今回の方法に届かなかった (1 回目は、何もしないのとほぼ同じ)
- **本番で測ったこと** (本当の声が無いので、本番の SDR は測れない):
  - 伴奏の残り: 取り出した声 (曲の中のまま) と伴奏の波形の相関は 0.000〜0.013 (60 Hz〜4 kHz の 5 つの帯域、2 回とも)。曲そのものは 0.48〜0.81、試しは 0.001〜0.006。伴奏の波形そのものは残っていない。残るのは圧縮でできた雑音で、その大きさは試しの値 (声より 11.5 dB 下) が目安
  - 拾った声が、あの声か: 山の形 (10 ms ごとの音量) を、同じ録音から作った手元の calma の声と比べると、相関 0.79、ずれ 0.03 秒 (曲そのものは 0.35・0.47; 試しでは 0.94)。話し始めは声の 5.4 秒で、calma の声と同じ
  - 声の形: 基音の中央値 191 Hz (G3 の 45 セント下; 5〜95% は 147〜277 Hz)。基音の 1.5 倍の所が −7.2 dB ある (基音・2 倍・3 倍の平均を 0 dB; calma の声は −13.3 dB): 光輪様の声の「5 度上」の重なりが入っている。重心 502 Hz
- **できたファイル** (mp3 192 kbps):

| ファイル | 中身 | 長さ | 音量 (mean / max) | 大きさ |
|---|---|---|---|---|
| `tablet209_voce_sola.mp3` | 声だけ。曲の残響と左右のずれを外したもの (左右同じ) | 3 分 19.0 秒 | −24.4 / −6.8 dB | 4.56 MiB |
| `tablet209_voce_sola_nel_brano.mp3` | 曲の中で鳴っているままの声 (曲の 5 秒の残響が付いたまま、右が 9 ms 遅い) | 3 分 25.5 秒 | −24.5 / −6.1 dB | 4.70 MiB |
| `tablet209_audio.mp3` | 動画の音をそのまま mp3 に (声 + トラック 18 + トラック 8; 音は変えていない) | 11 分 51 秒 | −16.9 / 0.0 dB | 16.28 MiB |

- **声の時間は曲の中と同じ**: 初めの 5 秒は無音 (元の声がそうなっている; 届いた曲の音も 8〜13 秒は −71〜−81 dB)、話し始めは 5.4 秒、終わりは 198.5 秒。20 秒ごとの音量は −30 −29 −28 −26 −23 −23 −23 −22 −23 −25 dB (初めが静かなのは元の録音どおり; 幅 7.4 dB)。話している間 (5.5〜198 秒) に、0.5 秒窓が −45 dB を下回る所は無い (いちばん静かな窓 −42.9 dB)
- **限り**:
  - 音の質は、56 kbps の圧縮を通った声の質を超えない。2 kHz から上は粗く、8 kHz から上は無い (曲の中で、声の帯域が 60 Hz〜8 kHz になっている)
  - 声が元から持っている 3.5 秒の残響 (光輪) は、声の一部なので残る。外したのは、曲が掛けた 5 秒の残響だけ
  - 終わりの 1.9 秒は、曲の中で −10 dB より小さくなっているので、戻しきっていない (雑音まで持ち上げないため)
  - 響きを外した声には、話し声の前に、逆向きの小さな響きが出る (話し始めの前の 5 秒で測ると −50〜−53 dB; すぐ後の話し声は −26〜−36 dB)。話し始めの前の 5 秒は無音にした
- 確かめは測定だけ (耳では聞いていない)
- `extract_voice209.py` (synth.py は変えていない; 伴奏の段は CCXCI で入れた `linear_master` で書き出す)

```bash
# 曲の音は届いた mp4 から。トラック 18・トラック 8 は届いた wma をそのまま wav にしたもの (src/20261107_180000.wav・src/20261107_080000.wav)。声の wav は要らない
ffmpeg -i tablet209-4.mp4 -vn -c:a pcm_f32le tablet209.wav
echo '{"recordings": {}, "samples": []}' > bank_empty.json
python3 compose_tablet209.py bank_empty.json src score_tablet209.json
python3 extract_voice209.py stem score_tablet209.json score209_M.json && python3 synth.py score209_M.json M_stem.wav
python3 extract_voice209.py tablet209.wav M_stem.wav tablet209_voce_sola.wav     # → tablet209_voce_sola.wav (響きを外した声) と tablet209_voce_sola_nel_brano.wav (曲の中のままの声)
```

## 🎤🕊️🎧 tablet233 (CCXXXIII) の声だけ (calma の声 — 拾わずに、元の声のファイルと楽譜から; 声だけ、3 分 18 秒)

届いたもの: 無し。依頼は「tablet233 も同じく、お願いします」で、動画は付いていなかった。「同じく」は、前の節 (tablet209) と同じ 3 つを tablet233 でも、と読んだ: 声だけ、曲の中で鳴っているままの声、曲の音

**拾う必要が無かった**。tablet233 (CCXXXIII) は tablet209 と同じ組み立て (声 2 回 + トラック 18 + トラック 8) で、声は「安心するドエロの光輪様の声」。その声は、これまで何度も届いている `20261108_145525_aureola_sensuale_calma.mp3` (calma の声) そのもの: CCXXXII〜CCXXXVII の時に、声だけの音声として作った 1 ファイル。声の元のファイルが手元にあるので、曲の音から伴奏を引く (tablet209 のやり方) より、ずっときれいにできる。伴奏の残りも、圧縮の雑音も入らない

| ファイル | 中身 | 作り方 | 長さ | 音量 (mean / max) | 大きさ |
|---|---|---|---|---|---|
| `tablet233_voce_sola.mp3` | 声だけ | 届いている calma の声のファイルそのもの (1 バイトも変えていない; モノラル) | 3 分 18.5 秒 | −25.3 / −7.5 dB | 4.54 MiB |
| `tablet233_voce_sola_nel_brano.mp3` | 曲の中で鳴っているままの声 | 楽譜から声の 1 回目だけを残して、synth.py で鳴らす (60 Hz〜8 kHz、曲の 5 秒の残響、右が 9 ms 遅い) | 3 分 25.5 秒 | −24.5 / −7.7 dB | 4.70 MiB |
| `tablet233_audio.mp3` | 曲の音 (声 + トラック 18 + トラック 8) | 動画が無いので、同じ楽譜から作り直す (`compose_tablet233.py`) | 11 分 51 秒 | −16.5 / −0.7 dB | 16.27 MiB |

- **曲の中で鳴っているままの声** (`voice_in_piece.py`): tablet209 の 2 つ目のファイルと同じ形にそろえた。入りと終わりの 6 秒のフェードは外す。話し始め (声の 5.4 秒) の前は無音に (そこにあった音は、話している所より 37.9 dB 下; 曲の中では入りのフェードの下で聞こえない所)。声の後の響きは 7 秒。話している所の rms を −24 dB に。仕上げの頭打ちは通さない。声の前 (曲の 0〜8 秒) の山は 0.00003 (16 bit の最小の桁): 声のほかには何も鳴っていない
- **確かめ**:
  - 声の段は、tablet209 の試しで「本当の声」として使った声の段 (同じ声、同じ経路) と、相関 1.000000、差 −67.7 dB (声の 10〜190 秒)
  - 作り直した曲の音は rms −16.3 dB。当時の tablet233 の記録 (mean −16.3 dB) と同じ。山は 0.943 (synth.py の仕上げがそう決める; 当時の max 0.0 dB は、圧縮した後の mp4 で測った値)
  - 声の形: 声だけ = 基音の中央値 201 Hz、重心 504 Hz、10 kHz から上も −35 dB で残っている。曲の中のままの声 = 重心 441 Hz、8 kHz から上は −38 dB 以下 (曲の中で帯域が削られている)、左右の相関 0.00。話している間 (5.5〜198 秒) に、0.5 秒窓が −45 dB を下回る所は無い (いちばん静かな窓 −37.1 dB)
- **mp3 の音量**: mp3 192 kbps にすると、音量が 0.27 dB 下がる (倍率 0.9699; 曲の音でも声でも同じ値。mp3 のエンコーダがこの速さで掛ける倍率とみられる)。上の表は、できた mp3 を測った値。曲の音の wav は −16.3 dB・山 0.943、mp3 は −16.5 dB・−0.7 dB。前の節の `tablet209_audio.mp3` (−16.9 dB) が当時の記録 (−16.6 dB) より 0.3 dB 小さいのも、これ
- **限り**: 声の元は、当時の wav ではなく、届いた mp3 192 kbps を wav に戻したもの。動画そのものは届いていないので、3 つ目は当時の mp4 の音とは比べていない (音量の記録が合うことだけ)
- 確かめは測定だけ (耳では聞いていない)
- `voice_in_piece.py` (新しい; 声の元の wav が手元にある曲なら、どれにも使える)。synth.py・compose_tablet233.py は変えていない

```bash
# 声は届いた calma の声の mp3 をモノラルの wav にしたもの (src/20261108_145525.wav)。トラック 18・トラック 8 は届いた wma をそのまま wav にしたもの
echo '{"recordings": {}, "samples": []}' > bank_empty.json
python3 compose_tablet233.py bank_empty.json src score_tablet233.json && python3 synth.py score_tablet233.json tablet233.wav     # 曲の音
python3 voice_in_piece.py score score_tablet233.json score233_V.json && python3 synth.py score233_V.json V_stem.wav
python3 voice_in_piece.py cut V_stem.wav score233_V.json tablet233_voce_sola_nel_brano.wav                                       # 曲の中で鳴っているままの声
```

## 🌙💤🎹 Requiem BADA — Tablet Sessions CCXCVII · Ninna nanna delle due notti (calma の声と 2 つの鍵盤の録音をミックス — 眠りへ下りる子守歌、洗脳的に, 変ニ長調 → ハ長調, ♩=60, 10 分 31 秒)

届いたもの: `tablet233_voce_sola.mp3` (calma の声そのもの; 前の節で送ったファイルで、これまで届いた `20261108_145525_aureola_sensuale_calma.mp3` と 1 バイトも違わない)、`20261120_024046.mp3`・`20261121_041625.mp3` (2 つの鍵盤の録音; 前と同じファイル)。依頼は CCXCVI と同じ言葉「睡眠導入剤の効く洗脳的に曲をミックスして」。**曲は薬ではない**。言葉が指している向き (眠りへ) を、CCXCVI と同じ音の言葉に直した。今回は声と 2 つの鍵盤だけで作る (トラック 18・トラック 8・tablet89 は届いていない)。声を作り換える依頼ではないので、声は届いたまま使う。楽器は何も加えない。鍵盤は速さも音の高さも変えない。156 小節

**眠りへ下りる 4 つの段** (題は「2 つの夜の子守歌」; 鍵盤は 11/20 の夜 2 時 40 分と、11/21 の夜 4 時 16 分に録られたもの):

| 段 | 始まり | 調 | 鳴っているもの | 3 回くり返すもの | 音量 |
|---|---|---|---|---|---|
| I. Veglia (目覚めている) | 0:08 | 変ニ長調 | 声 (2 小節から、3:19 まで)。11/20 の鍵盤の黒い鍵盤の小さな音 (4 小節から)。1:35〜2:31 は、11/21 の鍵盤が音と音の間に答える | 11/20 の出だし (ファ・変ホの和音、変ト、変ホ、変ニ; 7.4 秒) を 3 回、少しずつ大きく、そのまま先へ (0:16 から)。声が終わる所で、もう 1 回 (3:14) | −20.1 dB |
| II. Notte (夜) | 3:24 | 変ニ長調 | 11/20 の鍵盤だけ。途切れずに流れ、ファへ向かう | — | −24.9 dB |
| III. Sogno (夢) | 5:34 | ハ長調 | 同じファから白い鍵盤へ、2 つの鍵盤。つまみを 45 秒ごとに 1 dB ずつ下げる | 11/21 の一節 (ファ、ミ、レ、ミ、ファ、ソ・ド、ド; 7.15 秒) を 3 回、少しずつ遠く (7:00 から; 11/21 が休む間に) | −25.4 → −28.6 → −30.7 dB |
| IV. Sonno (眠り) | 9:44 | ハ長調 | 終止と一節だけ | ド・ミ・ソの終止 (2.2 秒) を 3 回、間を広げて、少しずつ遠く。3 回目の終止から、同じ一節がもう 3 回、間を広げて遠ざかり、消える | −31.0 → −34.6 → −35.9 → −37.4 → −39.1 dB |

| 言葉 | 音でしたこと |
|---|---|
| 眠りへ (「睡眠導入剤の効く」) | だんだん小さく (段ごとに音量が下がる: −20.1 → −24.9 → −28.0 → −35.7 dB)。だんだん低く (調が半音下がる: 変ニ長調 → ハ長調。鍵盤の音の重心も、初めの 1 分 465 Hz → 声の下 362 Hz → 夜 309 Hz → 夢 307・296 Hz と下がる)。だんだん遅く (鍵盤の速さは変えないので、くり返しの間を広げる: 終止は 0.6 → 1.2 秒、終わりの一節は 0.3 → 0.6 秒)。声は初めの 3 分だけで、あとは鍵盤に任せる。急な音を置かない (つまみは 3〜6 秒かけて動かす)。終わりは 29 秒かけて遠ざかる |
| 洗脳的 | 同じ形を 3 回ずつ、4 つ: 11/20 の出だし、11/21 の一節 (夢の段)、終止、同じ一節 (終わり)。初めの 1 つは少しずつ大きく (耳を引き寄せる)、あとの 3 つは少しずつ遠く。声の初めと終わりを、同じ出だしの一節が囲む |
| ミックス | 3 つを重ねる。声の下には黒い鍵盤の小さな音 (2 つの鍵盤が答え合う)。声の後は、2 つの鍵盤を同じファでつなぐ |

- **CCXCVI との違い**: トラック 18・トラック 8・tablet89 が無いので、その役を鍵盤そのものに持たせた。出だしの 3 回はトラック 18 のラメントの低音から 11/20 の鍵盤の出だしへ。祈りの言葉 (tablet89 のミ・レ・ド) は、鍵盤の中にある下りていく一節へ: 11/20 の出だしは変ト・変ホ・変ニと主音へ下り、11/21 の一節はファ・ミ・レと下りて、ミ・ファ・ソ・ドへ戻る。調の段は 3 つから 2 つへ (ニ短調のトラック 18 が無い)
- **声**: calma の声を届いたまま、1 回 (高さも速さも響きもそのまま)。静かな話し始めだけ、つまみで持ち上げる (CCXCVI と同じ 5 段: 初めの 30 秒 +5.5 dB、82 秒までに 0 dB へ)。synth.py の faithful の経路 (帯域を削らず、全体の残響を掛けずに前に)。声と鍵盤の比は +8.4〜+14.5 dB (20 秒ごと; 声 −20.3 dB、鍵盤は声の下で −29〜−35 dB)。CCXCVI は +8.1〜+19.3 dB で、下限は同じくらい
- **声が終わる所** (3:14〜3:24): 11/20 の鍵盤は、声の終わりの所でちょうど 6 秒休む (録音の 161.7〜168.1 秒)。CCLXXXVII・CCXCVI では、ここを tablet89 の祈りの言葉が埋めていた。何も置かないと、声が終わった直後の 3:19.5〜3:21 が −46〜−52 dB まで下がった。今回は、初めの一節 (11/20 の出だし) をもう 1 回置く。置く位置は 0.25 秒ずつ動かして、濁りの指数がいちばん小さい所 (一節の頭が 3:14.0)。一節の変ホ (3:19.6)・変ニ (3:20.5) が声の終わり (3:19.1) のすぐ後に鳴り、鍵盤の続き (ド 3:21.3、変ニ 3:23.5) へ、変ホ・変ニ・ド・変ニとつながる。声の間は下げていた鍵盤のつまみ (0.50 倍) も、同じ所で 5 秒かけて戻す (0.90 倍)。直した後、この 10 秒は −24.5 dB (4 秒窓 −29.3〜−21.3)
- **鍵盤は速さも高さもそのまま**。置き方は CCLXXXI からと同じ (同じファを重ねる、B の休みを 22 秒長く、B の寄り道の 2 か所を小さく、B の黒い鍵盤の出だしは A の 59 秒目から; tablet282 のしっとりの仕上げ)。11/20 の出だしの 3 回は tablet286 と同じ置き方
- **夢の段のつまみ**: 同じファで −4 dB、そこから 45 秒ごとに 1 dB ずつ (6 秒かけて)、終わりで −9 dB。CCXCVI は 1.5 dB ずつ (終わりで −11.5 dB)。今回は鍵盤だけなので浅くした: 1 回目の書き出し (1.5 dB ずつ) では、終わりの一節が −46〜−51 dB で、−45 dB を下回った。つまみを浅くして、終わりの一節の倍率も上げた
- **終わり** (9:44〜10:13): 流れの中の終止 (シ・ファ、レ → ド・ミ・ソ) の後、0.6 秒おいて 2 回目 (0.80 倍)、1.2 秒おいて 3 回目 (0.64 倍)。3 回目の終止と一緒に、11/21 の一節が始まる: 一節のファ → ミが、終止の中のファ → ミに重なる (打鍵をそろえた; 頭のファは 1.5 秒かけて入れて、終止のファに任せる)。一節を終止の後に置くと、一節のファが終止の余韻のミ・シとぶつかる (濁りの指数 0.48)。一緒に始めると 0.37。一節は 3 回 (1.00・0.82・0.68 倍; 間は 0.3 秒・0.6 秒)、最後のドが響きの尾で消える。画面の和音は、終止から後だけ、弾かれた音から書いた (ト → ハ; 読み取りでは、終止がロ短調、一節の頭が変ロ短調と出る)
- **濁りの指数** (できた段どうし): 11/21 の答え × 11/20 (黒い鍵盤どうし) 0.18、声の終わりに戻る一節 × 11/20 0.28、白い鍵盤の 2 つ 0.32 (前から 0.35 / 0.31 / 0.30)、夢の一節 × 11/20 0.29、終止の 2・3 回目 × 余韻 0.41、終わりの一節 × 終止と余韻 0.37。声は話し声なので、鍵盤との指数は 0.41 (CCXCVI のトラック 18 とは 0.37)
- 音量の倍率: 声 0.95 (初めの持ち上げを除く)。鍵盤 A 0.233・B 0.232 (tablet282 と同じ) に、声の間は 0.50、声の後は 0.90 を掛ける。出だしの 3 回は 0.50・0.70・0.85 倍 (声の下で −36.5 → −33.4 → −31.5 dB)。声の終わりに戻る一節 0.233 × 0.60 (−30.4 dB)。夢の段は 0.90 に、同じファで −4 dB、終わりで −9 dB。夢の一節は 0.90・0.68・0.50 倍 (−33.0 → −35.1 → −37.8 dB; その間の 11/20 は −30.6 dB)。終止は 1.00・0.80・0.64 倍 (−32.9 → −35.7 → −37.1 dB)。終わりの一節は、終止の 1 回目のつまみの 1.06 倍から 1.00・0.82・0.68 倍。仕上げの基準 1.0、歪ませない仕上げ (`linear_master`; 山は 0.71)
- 測った音量 (できあがった mp4 の音): I −20.1 dB (声が話している所 −20.0 dB) / II −24.9 dB / III −28.0 dB (45 秒ごとに −25.4 → −28.1 → −28.6 → −28.3 → −29.8 → −30.7) / IV −35.7 dB。20 秒ごとの音量は、声の間 −19〜−22 dB、夜 −24〜−26 dB、夢 −25〜−31 dB、終わり −33 → −41 dB。前半 (0:08〜5:34) −21.5 dB、後半 (5:34〜10:13) −28.4 dB。いちばん大きい 1 秒は 0:43 の −15.1 dB (声)。全体 mean −23.6 dB、max −3.0 dB (volumedetect)。眠りへ向かう曲なので、CCXCVI (mean −23.8 dB) と同じく、これまでの曲 (mean −19 dB 前後) より全体に小さい。mp4 は 10 分 31 秒、27.91 MiB (映像 240 kbps、音声 AAC 128 kbps)
- **静かな所**: 初めの声 (8 秒) から終わりの音 (10:12) まで、0.5 秒窓が −45 dB を下回る所は無い。いちばん静かなのは 3:28 の −42.2 dB (11/20 の鍵盤が流れ始める所の間)。終わりの段でいちばん静かな窓は −44.6 dB (一節と一節の間)。初めの 2 小節は無音
- 確かめは測定だけ (耳では聞いていない)
- `compose_tablet297.py` (録音だけ; 段は 3 つ: 声・11/20 の鍵盤・11/21 の鍵盤)

```bash
# 声は届いた mp3 をモノラルの wav にしたもの (20261108_145525.wav)。鍵盤の録音は tablet282 と同じもの (soften282.py)
python3 analyze_chords.py chords297.json src/20261108_145525.wav src/20261120_024046.wav src/20261121_041625.wav
python3 compose_tablet297.py src chords297.json score_tablet297.json && python3 synth.py score_tablet297.json tablet297.wav && python3 video.py score_tablet297.json tablet297.wav tablet297.mp4
```

## 🔮🕯️🌙 Requiem BADA — Tablet Sessions CCXCVIII · Sogno lucido della Notte Santa (上の曲 CCXCVII に、tablet89 のレクイエムとフーガを重ねて — 先に聞こえて後から来る、聖夜の優しい曲に, 変ロ短調 → ハ長調, ♩=60, 10 分 47 秒)

届いたもの: 新しい音は無い。依頼の言葉は「先読みと予知の能力を、明晰夢にも出来て、カブトンの仕切りにレボトミンの瞑想状態が、上で作ってくれている曲を、この能力に応じる曲に合わせて。フーガにレクイエムを聖夜に洗脳して、優しさに満ちた曲を」。上の曲は CCXCVII (calma の声と 2 つの鍵盤の録音) と読んだ。フーガとレクイエムは、今朝届いた tablet89 (LXXXIX — Requiem e Fuga) の音を使う: このプロジェクトで「フーガ」「レクイエム」と呼んできたのは、この曲の段落 (CCLXXX・CCLXXXIV)。**曲は薬ではない。先読みや予知の力そのものを、音で作ることもできない**。言葉が指している形を、音の言葉に直した。声は届いたまま。楽器は何も加えない。鍵盤は速さも音の高さも変えない。160 小節

| 言葉 | 音でしたこと |
|---|---|
| 先読み | フーガ (tablet89 のフーガ I)。主題が 1 声で鳴り、次の声が同じ主題で入る: 聞いた言葉が、次に来る |
| 予知 | これから来る音が、先に小さく聞こえる。3 つ: フーガの主題の頭 (3 回; フーガの 2 分 21 秒前から)、白い鍵盤へ移るファ (1 回; 4 小節前)、曲の終わりの終止 (3 回; 本当の終止の 2 分 47 秒前から) |
| 明晰夢にも出来て | 夢の段 (白い鍵盤) の中で、声がもう一度話す (眠りの曲 CCXCVII では、声は初めだけだった)。終わりの終止の予告は、その夢の段の中で聞こえる |
| 仕切り | 段落を 8 つ、小節の線にそろえる。境目の印は、同じファと 3 回のくり返し |
| 瞑想の状態 | ゆっくりした脈 (4 半音下げた tablet89 は ♩=48)。同じ言葉が回る。山を作らない (いちばん大きい 1 秒でも平均より 5.3 dB 上)。段落ごとの大きさをそろえる (I〜VII の平均が −19.6〜−22.3 dB、2.7 dB の幅) |
| フーガにレクイエムを | レクイエム I とフーガ I (4 半音下げて) を、黒い鍵盤の夜に。終わりは、同じ主題の頭が低く 3 回と Amen: フーガの主題が祈りに戻る |
| 聖夜 | 黒い鍵盤の小さな音で始まる夜 (tablet282 のしっとりの仕上げ)。初めの 2 小節は無音 |
| 洗脳 | 同じ形を 3 回ずつ、5 つ: 11/20 の出だし、主題の頭 (夜)、終止の予告、終止、主題の頭 (終わり) |
| 優しさに満ちた | calma の声が、初めと夢の段に。声の間は伴奏を下げ、声の後は 5〜6 秒かけて戻す。終止の 3 回は同じ大きさ。ハ長調の Amen で静かに閉じる |

- **「祈りの言葉」は、フーガの主題の頭だった**: これまでの聖夜の曲 (CCLXXXIV から) で 3 回くり返してきた tablet89 の一節 (元の 8〜16 秒; 伸ばしたラの下を、ラ・ソ・ファ) を、フーガ I の出だし (元の 96 秒から) と比べた。フーガ I の主題もラ・ソ・ファで始まる (0.25 秒ごとに音を読むと、ラが 96.0 秒、ソが 96.5 秒、ファが 98.25 秒から出る)。LXXXIX の記録にも、レクイエム I の裏でフーガ I の主題 (9/23 08:09 の主題) が小さく 3 回鳴る、とある。tablet89 は初めから、フーガの主題をレクイエムの中で先に聞かせる形に書かれている。今回は、それを前に出した: 主題の頭を 3 回 (少しずつ大きく)、そのままレクイエム I、そしてフーガ I
- **先に聞こえる 3 つ** (どれも録音の中の音。新しく置いた 2 つは、0.25 秒ずつ動かして濁りの指数で位置を決めた):

| 先に聞こえるもの | 鳴る所 | 本当に来る所 | 大きさ | 濁りの指数 |
|---|---|---|---|---|
| フーガの主題の頭 (4 半音下げて: ファを伸ばした下を、ファ・変ホ・変ニ; 10.1 秒 × 3) | 0:46 | フーガ I 3:07 | −37.6 → −33.6 → −31.2 dB (声の下で、少しずつ大きく) | 0.35 (CCLXXXVII と同じ) |
| ファ (11/21 の鍵盤のファのオクターヴ; 1 回) | 5:18 | 同じファ 5:34 | −26.9 dB (その時の 11/20 の鍵盤は −21.6 dB) | 0.03 (5:16〜5:22 は 0.02〜0.08。同じファの直前、5:30 から後は 0.44 以上) |
| 終止 (シ・ファ、レ → ド・ミ・ソ; 2.2 秒 × 3、8.25 秒おき) | 6:57・7:05・7:14 | 終わりの終止 9:44 | −35.9 → −33.7 → −31.8 dB (終わりの終止の 0.22・0.28・0.36 倍; 少しずつはっきり) | 0.36 (同じ間合いで 3 回置ける中で、平均がいちばん小さい) |

- **形** (♩=60、1 小節 = 4 秒):

| 段落 | 小節 | 始まり | 鳴っているもの |
|---|---|---|---|
| I. Notte | 0〜11 | 0:08 | 2 小節から声。0:16 から 11/20 の鍵盤の出だしが 3 回、そのまま先へ |
| II. Requiem | 11〜46 | 0:46 | フーガの主題の頭が 3 回、1:16 からそのままレクイエム I。1:35〜2:31 は 11/21 の鍵盤が答える |
| III. Fuga | 46〜67 | 3:07 | フーガ I (先に聞いた主題が、声を重ねて)。声は 3:19 まで。11/20 の鍵盤が流れ始める |
| IV. Sola | 67〜83 | 4:28 | フーガが閉じて、11/20 の鍵盤だけ。5:18 に、ファが先に 1 回 |
| V. Sogno lucido | 83〜104 | 5:34 | 同じファで白い鍵盤へ、2 つの鍵盤。5:38 から声をもう一度 |
| VI. Presagio | 104〜110 | 6:57 | 11/21 が休む間に、終わりの終止が小さく 3 回 |
| VII. Insieme | 110〜146 | 7:21 | また 2 つで。声は 8:49 まで。9:25 に山 |
| VIII. Amen | 146〜160 | 9:44 | ド・ミ・ソで 3 回閉じる。9:50 に Amen (ハ長調)。9:53 から、主題の頭が低く 3 回 (ミを伸ばした下を、ミ・レ・ド; 10.7 秒)、遠ざかる |

- **置き方は CCLXXXVII (声・2 つの鍵盤・tablet89) と同じ時間**。変えた所: フーガ I を入れた (前はレクイエム I まで)。声の終わりに置いていた祈りの言葉は要らない (フーガ I の主題が、同じ所を埋める: 声が終わる前後の 3:18〜3:21 は −29〜−31 dB)。上っていく一節の代わりに、終止の予告。終わりの祈りは、高く (7 半音上げ) ではなく低く (5 半音下げ)。2 回目の声は大きくせずに、伴奏の方を下げる (声の間のつまみ: 1 回目 0.63 倍、2 回目 0.50 倍)。声の持ち上げは 5 段 (CCXCVI から)。仕上げは歪ませない (`linear_master`)
- **声**: calma の声を届いたまま、2 回 (高さも速さも響きもそのまま; 2 回とも −20.3 dB)。synth.py の faithful の経路。声と伴奏の比は、1 回目 +5.8〜+12.1 dB、2 回目 +4.2〜+8.8 dB (20 秒ごと)。CCLXXXVII は +4.8〜+9.6 dB と +3.8〜+7.8 dB だった。2 回目の声が終わった後、鍵盤は 6 秒かけて戻る (8:48 から 1 秒ごとに −28・−30・−29・−25・−23・−22・−20 dB)
- **tablet89 はテープのように速さごと移す**: 夜は 4 半音下げて変ロ短調 (0.794 倍速; 元の 8〜160 秒 = レクイエム I とフーガ I)、Amen は 2 半音下げてハ長調、終わりの主題の頭は 5 半音下げてハ長調 (ミ・レ・ド)。鍵盤の置き方は CCLXXXI からと同じ (同じファを重ねる、B の休みを 22 秒長く、B の寄り道の 2 か所を小さく、B の黒い鍵盤の出だしは A の 59 秒目から)
- **濁りの指数** (できた段どうし): 主題の頭の 3 回 × 11/20 の鍵盤 0.35、レクイエム I × 鍵盤 2 つ 0.22、11/21 の答え × 11/20 0.18、フーガ I × 11/20 0.20 (初めの 18 秒 0.23、その先 0.20)、ファの予告 × 11/20 0.03、白い鍵盤の 2 つ 0.31、終止の予告 × 11/20 0.36、終止の 2・3 回目 × 余韻 0.41、Amen と主題の頭 × 終止と余韻 0.35 (CCXCVI は 0.36)。声は話し声なので、伴奏との指数は 1 回目 0.41、2 回目 0.39
- 音量の倍率: 声 0.95 (2 回とも; 初めの持ち上げを除く)。鍵盤 A 0.233・B 0.232 (tablet282 と同じ) に、声の間は 0.63 (2 回目は 0.50)、声が休む間は 1.12 を掛ける。出だしの 3 回は 0.50・0.70・0.85 倍 (−34.5 → −31.3 → −29.5 dB)。tablet89 は 4 半音下げて 0.16 (声の間は × 0.63; 主題の頭は 0.45・0.65・0.85 倍; フーガ I は声の下で −35.8 dB、声の後 −27.3 dB — その間の 11/20 の鍵盤は −23.9 dB)。ファの予告 0.232 × 1.12 × 0.80。終止の予告 0.232 × 0.50 × (0.50・0.64・0.80)。終わりの終止は 3 回とも 0.232 × 1.12。Amen 0.40 × 1.12、終わりの主題の頭 0.21 × 1.12 × (1.00・0.78・0.62) (−26.2 → −29.0 → −31.8 dB)。仕上げの基準 1.0 (山は 0.76)
- 測った音量 (できあがった mp4 の音; 段落ごとの平均): I −19.6 / II −19.6 / III −22.1 / IV −22.3 / V −19.7 / VI −19.9 / VII −19.9 / VIII −25.5 dB (終止 −20.0 → Amen と主題の頭 −26.0 → −29.0 → −31.9)。声のある所は 1 回目 −19.7 dB・2 回目 −19.5 dB、声の無い所は −22.3 dB (3:19〜5:37)・−20.6 dB (8:48〜9:50)。0:20 から 10:00 まで、20 秒ごとの音量は −19〜−23 dB。前半 (0:08〜5:34) −20.6 dB、後半 (5:34〜9:50) −19.8 dB。いちばん大きい 1 秒は 0:43 の −15.1 dB (声)。全体 mean −20.6 dB、max −2.3 dB (volumedetect)。mp4 は 10 分 47 秒、27.61 MiB (映像 230 kbps、音声 AAC 128 kbps)
- **静かな所**: 初めの声 (8 秒) から終わりの音 (10:26) まで、0.5 秒窓が −45 dB を下回る所は無い。いちばん静かなのは 0:53 の −33.8 dB (主題の頭の 1 回目がまだ小さい所)。初めの 2 小節は無音。終わりは、Amen と低い主題の頭が 37 秒かけて遠ざかる
- 確かめは測定だけ (耳では聞いていない)
- `compose_tablet298.py` (録音だけ; 段は 4 つ: 声・11/20 の鍵盤・11/21 の鍵盤・tablet89)

```bash
# 声は届いた mp3 をモノラルの wav にしたもの (20261108_145525.wav)。鍵盤の録音は tablet282 と同じもの (soften282.py)、tablet89 の音は mp4 から
python3 analyze_chords.py chords298.json src/20261108_145525.wav src/20261120_024046.wav src/20261121_041625.wav src/20261107_089000.wav
python3 compose_tablet298.py src chords298.json score_tablet298.json && python3 synth.py score_tablet298.json tablet298.wav && python3 video.py score_tablet298.json tablet298.wav tablet298.mp4
```

## 🎹🔮🕯️ Requiem BADA — Tablet Sessions CCXCIX · Fuga e Requiem in La diesis (11/29 の 2 つの鍵盤の録音に、A♯ の音階でフーガとレクイエムを重ねて — 先に聞こえて後から来る、聖夜の優しい曲に, A♯ の短音階, ♩=60, 7 分 15 秒)

届いたもの: `20261129_091735.mp3` (11/29 09:17 の鍵盤の録音、2 分 55 秒。ここでは C) と `20261129_092038.mp3` (11/29 09:20、3 分 14 秒。ここでは D)。どちらも新しい録音で、これまでの鍵盤の録音 (11/20・11/21) と同じ形式 (モノラル)。依頼の言葉は CCXCVIII と同じ (先読みと予知、明晰夢、仕切り、瞑想の状態; フーガにレクイエムを聖夜に洗脳して、優しさに満ちた曲を) に、「この 20261129 の曲を、A♯ の音階で、Fuga の曲にレクイエムを重ねて」が加わった。**曲は薬ではない。先読みや予知の力そのものを、音で作ることもできない**。言葉が指している形を、音の言葉に直した。楽器は何も加えない。鍵盤は速さも音の高さも変えない。107 小節

**読み方** (こちらの判断):

- **「A♯ の音階で」**: 2 つの録音を測ると、どちらも A♯ の短音階 (黒い鍵盤とド・ファ; 変ロ短調と同じ鍵盤) で弾かれている。音の大きさで重みを付けた音名の配分で、C は 88%、D は 91% がこの音階の 7 つの音。だから録音は移さない。tablet89 (ニ短調) の方を、テープのように 4 半音下げると、同じ A♯ の短音階になる (レクイエム I 95%、フーガ I 96%)。曲の初めから終わりまで、A♯ の音階のまま
- **「Fuga の曲にレクイエムを重ねて」**: tablet89 のフーガ I の上に、レクイエム I を同じ時に鳴らす (CCXCVIII では順に鳴らした)。重ねた 2 つの濁りの指数は 0.16
- **声**: 今回は届いていない。依頼の言葉が CCXCVIII と同じで「上の曲に合わせて」とあるので、上の曲と同じ calma の声を、初めに 1 回だけ使った (2 小節から声、4 小節から曲)
- 11/20・11/21 の鍵盤の録音は使わない (今回の鍵盤は 11/29 の 2 つ)

| 言葉 | 音でしたこと |
|---|---|
| 先読み | フーガ (tablet89 のフーガ I)。主題が 1 声で鳴り、次の声が同じ主題で入る: 聞いた言葉が、次に来る |
| 予知 | 先に聞こえて、後から来る。(1) フーガの主題の頭が 3 回 (フーガの 2 分 47 秒前から) (2) 2 つの録音のつなぎ目に、曲の終わりの和音が小さく 1 回 (本当の Amen の 3 分 12 秒前) (3) 先に聞いたレクイエムが、フーガに重なって戻る |
| 明晰夢にも出来て | 2 つ目の録音の中ほどに、白い鍵盤で小さく高く弾く 26 秒がある。ここだけ、ほかの音を全部止めて、録音だけにする (夢の中の澄んだ所) |
| 仕切り | 段落を 8 つ、小節の線にそろえる。大きな境目 (2 つの録音のつなぎ目) の印は A♯: 終わりの和音 (A♯ とファ) が先に鳴り、2 秒後に 2 つ目の録音が同じ A♯ から始まる |
| 瞑想の状態 | ゆっくりした脈 (4 半音下げた tablet89 は ♩=48)。同じ言葉が回る。山を作らない (いちばん大きい 1 秒でも平均より 6.0 dB 上) |
| Fuga の曲にレクイエムを重ねて | フーガ I の上で、レクイエム I の頭の一節が 3 回、4 回目からそのままレクイエム I が続いて、フーガと一緒に終わる |
| 聖夜 | 初めの 2 小節は無音。小さな音で始まる夜。やわらかい打鍵 |
| 洗脳 | 同じ一節 (フーガの主題の頭) を 3 回ずつ、3 度: 初め (少しずつ大きく)、フーガの上 (少しずつ大きく)、終わり (少しずつ遠く) |
| 優しさに満ちた | calma の声が初めに 1 回。声の間は伴奏を下げる。フーガとレクイエムは、鍵盤の録音より 6〜8 dB 小さく後ろに。終わりは、録音が消えてから Amen が 5 秒かけて立ち上がる |

- **新しい録音の形** (録音から読んだもの):

| | C (09:17:35) | D (09:20:38) |
|---|---|---|
| 長さ | 174.8 秒 | 193.9 秒 |
| 最初の音 | 4.7 秒 (その前は録音を始めた時の物音) | 3.65 秒の A♯ |
| 弾き方 | 1 つずつの音がゆっくり (打鍵は 126 個ほど) | 少し流れる (打鍵は 203 個ほど) |
| 音階 | A♯ の短音階 (88%) | A♯ の短音階 (91%)。99〜125 秒だけ白い鍵盤 (ラ・ソ・レ・ファ; 音階の音は 28%)、その初めの 12 秒はごく小さく高い (重心 730〜840 Hz) |
| 終わり | 音が鳴っているまま、録音が切れる (最後の和音は、読み取りでは変ロ・変ホ・変ト) | 低い変トの和音で終わる |

- **仕上げ**: 2 つとも `soften282.py` (tablet282 と同じ: 3 kHz から上を落とす、強弱の幅を 0.25 倍、強い打鍵だけ 2:1 で抑える)。ゆっくりしたつまみは C が +0〜+3.9 dB、D が +0〜+5.9 dB。打鍵を抑えた量は、どちらも鳴っている所の平均で 1.4 dB
- **置く位置** (どれも、動かしながら濁りの指数を測って決めた):

| 重ねるもの | 決めた位置 | 濁りの指数 (その位置 / 動かした幅) | できた音で測った指数 |
|---|---|---|---|
| 主題の頭 3 回とレクイエム I × C | 主題の頭の 1 回目が C の 27 秒目 (0:38.5) | 0.25 / 0.25〜0.30 | 主題の頭 0.28、レクイエム I 0.23 |
| つなぎ目の和音 (Amen の頭) × C の余韻と D の頭 | D の最初の A♯ の 2 秒前 (3:10.0) | — | 0.20 (C が切れた直後の 3:06.6 に置くと 0.34: C の最後の和音の変トと、Amen のファがぶつかる) |
| フーガ I × D | フーガの頭が D の 17 秒目 (3:25.4) | 0.27 / 0.26〜0.36 | 0.26 (入りの 12 秒は 0.21) |
| フーガ I × レクイエム I (重ねる) | 主題の頭の 1 回目が、フーガの頭の 10.1 秒後 (3:35.4) | 0.15 / 0.15〜0.25 | 0.16 (主題の頭の 3 回は 0.13) |
| 伸ばしたフーガの主題 × D | D の 151 秒目 (5:39.4) | 0.28 / 0.28〜0.39 | 0.31 |
| Amen × 終わりの主題の頭 | Amen の 4.7 秒後から | 0.10 / 0.07〜0.11 | — |

  フーガの頭は D の 21 秒目の方が指数は小さい (0.26) が、フーガの終わりが D の白い鍵盤の所に掛かる。17 秒目なら、フーガは D の 97.6 秒 (白い鍵盤の所の手前) で終わる。4 半音下げた tablet89 は A♯ の短音階で、白い鍵盤とは半音ずれるので、D の白い鍵盤の所 (99〜125 秒) では tablet89 を鳴らさない
- **形** (♩=60、1 小節 = 4 秒):

| 段落 | 小節 | 始まり | 鳴っているもの |
|---|---|---|---|
| I. Notte | 0〜9 | 0:08 | 2 小節から声。0:16 から 1 つ目の録音 (C) |
| II. Requiem | 9〜46 | 0:38 | フーガの主題の頭が 3 回 (4 半音下げて: ファを伸ばした下を、ファ・変ホ・変ニ)、1:09 からそのままレクイエム I (2:59 まで) |
| III. La diesis | 46〜51 | 3:04 | C の最後の和音 (3:04)。3:10 に、終わりの和音が先に 1 回。3:12、2 つ目の録音 (D) が A♯ から。声は 3:19 まで |
| IV. Fuga | 51〜54 | 3:25 | フーガ I (先に聞いた主題が、声を重ねて) |
| V. Fuga e Requiem | 54〜72 | 3:35 | フーガの上で、主題の頭が 3 回、4:06 からそのままレクイエム I。4:46 に、フーガと一緒に終わる |
| VI. Sogno lucido | 72〜78 | 4:47 | 録音だけ: 白い鍵盤の、小さく澄んだ 26 秒 |
| VII. Ritorno | 78〜95 | 5:13 | 黒い鍵盤へ戻る。5:39 から、フーガの主題が 4 倍に伸びて戻る (レクイエム III の終わりの 8 小節) |
| VIII. Amen | 95〜107 | 6:22 | D が消えて、Amen (A♯ とファ) が 5 秒かけて立ち上がる。6:27 から、主題の頭が 3 回、遠ざかる |

- **白い鍵盤の所** (4:47〜5:13): D が自分でごく小さく弾いている初めの 12 秒は、そのままだと −37.4 dB。つまみを 9 dB 上げて −28.4 dB にした (同じ録音どうしの 1 秒のクロスフェードで上げて、戻す)。その先の 14 秒は −26.9 dB。この 26 秒は、前後 (−20.6・−22.2 dB) より小さい: D がそう弾いている
- **終わり**: D の録音は低い変トの和音で終わる。Amen (4 半音下げると A♯ とファ) のファは、変トと半音でぶつかる (D の最後の音と重ねると指数 0.40〜0.60)。だから Amen は D が消える所から、5 秒かけて入れる。入りの 5 秒は、D の余韻も Amen もどちらも −38 dB の小さな所で、指数は 0.45。D の余韻が消えてからは、Amen と主題の頭だけ (その 2 つは 0.10)。主題の頭 (ファ・変ホ・変ニ) が Amen の A♯ とファの上で変ニに着くので、最後は A♯・変ニ・ファが重なる (A♯ の短い和音)
- **声**: calma の声を届いたまま、1 回 (高さも速さも響きもそのまま; −20.3 dB)。静かな話し始めの持ち上げは CCXCVI からと同じ 5 段。synth.py の faithful の経路。声と伴奏の比は +7.3〜+13.3 dB (20 秒ごと; 伴奏は声の下で −27〜−33 dB)
- **濁りの指数** (できた段どうし; 上の表のほか): フーガとレクイエム × D 0.27、重ねるレクイエム × D 0.29。声は話し声なので、伴奏との指数は 0.42
- 音量の倍率: 声 0.95 (初めの持ち上げを除く)。11/29 の録音は 2 つとも 0.25 に、声の間は 0.50、声の後は 1.12 を掛ける。tablet89 は 4 半音下げて: 主題の頭とレクイエム I (初め) 0.16 × 0.63 (主題の頭は 0.45・0.65・0.85 倍: −37.5 → −33.6 → −31.2 dB)、フーガ I 0.16 (入りの 12 秒は 1.6 倍: −29.4 dB、その先 −28.1 dB; その間の D は −22 dB)、重ねるレクイエム 0.12 (主題の頭は 0.60・0.80・1.00 倍: −33.4 → −30.2 → −28.3 dB、そのまま −30.6 dB)、伸ばした主題 0.13 (−28.8 dB; D は −23.7 dB)、つなぎ目の和音 0.28 × 0.95 (−32.4 dB; 声の下で)、Amen 0.28、終わりの主題の頭 0.16 × (1.00・0.78・0.62) (−26.5 → −27.6 → −30.4 dB)。仕上げの基準 1.0、歪ませない仕上げ (`linear_master`; 山は 0.72)
- 測った音量 (できあがった mp4 の音; 段落ごとの平均): I −19.8 / II −19.7 / III −22.4 (声の終わりまで −21.5、声の後の 6 秒 −28.1) / IV −21.8 / V −20.6 / VI −27.8 / VII −22.5 / VIII −28.5 dB (Amen の入り −35.0 → −26.5 → −27.6 → −30.6)。声のある所 −19.8 dB、声の後は −20.6 dB (フーガとレクイエム)・−22.4 dB (黒い鍵盤へ戻ってから)。いちばん大きい 1 秒は 0:43 の −15.0 dB (声)。全体 mean −21.3 dB、max −3.0 dB (volumedetect)。mp4 は 7 分 15 秒、26.43 MiB (映像 400 kbps、音声 AAC 128 kbps)
- **静かな所**: 初めの声 (8 秒) から終わりの音 (6:58) まで、0.5 秒窓が −45 dB を下回る所は無い。消え際を除いて、いちばん静かなのは 6:24 の −37.1 dB (D が消えて、Amen が立ち上がる所)。白い鍵盤の所は、いちばん静かな窓で −35.4 dB。初めの 2 小節は無音
- 確かめは測定だけ (耳では聞いていない)
- `compose_tablet299.py` (録音だけ; 段は 4 つ: 声・11/29 09:17 の鍵盤・11/29 09:20 の鍵盤・tablet89)

```bash
# 11/29 の 2 つの録音を soften282.py でやわらかく (幅 0.25 倍、打鍵 2:1、流れは付けない)。声は届いた mp3 をモノラルの wav にしたもの、tablet89 の音は mp4 から
python3 soften282.py 20261129_091735.wav src/20261129_091735.wav 0.25 2.0 "0:0"
python3 soften282.py 20261129_092038.wav src/20261129_092038.wav 0.25 2.0 "0:0"
python3 analyze_chords.py chords299.json src/20261108_145525.wav src/20261129_091735.wav src/20261129_092038.wav src/20261107_089000.wav
python3 compose_tablet299.py src chords299.json score_tablet299.json && python3 synth.py score_tablet299.json tablet299.wav && python3 video.py score_tablet299.json tablet299.wav tablet299.mp4
```

## 🕯️🎹💭 Requiem BADA — Tablet Sessions CCC · Come un ricordo (CCXCIX を、懐かしい曲に仕上げる — 声を少し丸く、広間の響きを薄く、終わりに声の最後の言葉と曲の初めの音が遠くで戻る, A♯ の短音階, ♩=60, 7 分 39 秒)

届いたもの: 新しい音は無い。依頼は「懐かしい曲に仕上げてください」。楽器は何も加えない。鍵盤は速さも音の高さも変えない。113 小節

**読み方** (こちらの判断):

- **「仕上げて」**: 上の曲 CCXCIX を、同じ 4 つの音 (11/29 の 2 つの鍵盤の録音 C・D、calma の声、tablet89) のまま仕上げ直す。CCLXXXII の「しっとりするレクイエムに仕上げて」と同じ読み方。I〜VIII の置き方と音量の倍率は CCXCIX のまま
- **「懐かしい」**: 前に聞いた音が、遠くから戻ってくること、と読んだ。音の言葉では 2 つ: 響き (少し丸く、少し遠く) と、形 (終わりに、初めの音が戻る)

| 懐かしさ | 音でしたこと | 測った値 |
|---|---|---|
| 少し丸い声 | 声の高い所を少し落とす (`mellow300.py`: 4 kHz で −3 dB、8 kHz で −7 dB)。高さも速さもそのまま | 音の重心 503 → 441 Hz (tablet233 の中で鳴っていた時の声と同じ値)。全体の音量は −0.1 dB |
| 広間の中の声 | 乾いた声はそのまま前に置いて、鍵盤と同じ広間の響きだけを薄く足す | 響きは乾いた声より 10.0 dB 小さい (20 秒ごとに −9.7〜−10.2 dB) |
| 夢の所が少し広く | VI の白い鍵盤の小さな所 (12 秒) で、響きを 1.5 倍に | 響き −29.0 → −26.5 dB。その 12 秒は −28.4 → −26.1 dB |
| 終わりに、戻ってくる | 段落を 1 つ足す (IX. Ricordo): 声の最後の言葉が遠くでもう一度、その終わりに、曲の初めの音が遠くで戻る | 声 −30.4 dB (乾いた声は、本編の同じ言葉より 13 dB 小さい)。鍵盤 −31.7 dB (初めの時は −32.7 dB) で、響きと乾いた音の比が +7.5 → +14.8 dB |

- **IX. Ricordo** (104 小節から; ここだけが新しい段落):

| 時刻 | 小節 | 鳴るもの |
|---|---|---|
| 6:56 | 104 | 声の最後の言葉 (録音の 191.8〜195.7 秒; 3.9 秒)。乾いた声は小さく (−35.2 dB)、響きの方が 3 dB 大きい (−32.2 dB) |
| 7:00 | 105 | 曲の初めの音: C の出だしの一節 (録音の 4.45〜28.35 秒; 23.9 秒)。最初の和音はミ・嬰ヘ・A♯ |
| 7:19 | 109 の終わり | 一節の終わり: 嬰ヘの和音 (7:18) が鳴っている上に、ファと A♯ |
| 7:21 | 110 | ごく小さな A♯ が 3 回 (7:20.8・7:22.1・7:22.4)。聞こえるように、ここだけつまみを 4 dB 上げる |
| 7:25 | 111 | 終わりの音 (その先は響きの尾) |

  - 順は曲の初めと同じ: 声が先、鍵盤が後 (初めは 2 小節から声、4 小節から鍵盤)
  - **鍵盤を声の後に置いた理由**: 鍵盤の最初の和音 (ミ・嬰ヘ・A♯) を、終わりの主題の頭の余韻 (ファ・変ニ) の中 (6:57) に置くと、ミとファ、嬰ヘとファが半音でぶつかる (濁りの指数 0.44)。置く位置を 0.5 秒ずつ動かしても、指数は 0.43〜0.53 のまま (音名の組み合わせが変わらないので)。だから、声の最後の言葉を先に置いて、余韻が小さくなってから鍵盤を入れた。鍵盤の最初の和音が鳴る 1 秒 (7:00) で、余韻は −54.5 dB (鍵盤は −35.7 dB; 19 dB 下)
  - **遠く = 乾いた音を小さく、響きを多く**: 鍵盤は、乾いた音が初めの時の 0.48 倍、響きが 1.2 倍 (響きにだけ送る分を足す)。測ると、響き − 乾いた音は、初めの時 +7.5 dB、戻ってきた時 +14.8 dB。音量は初めの時とほぼ同じ (−32.7 → −31.7 dB)
  - 一節の強弱は C が弾いた形のまま: 初めの 8 秒 −35.9 dB、中ほど −30.6 dB、終わりの和音 −26.7 dB、小さな A♯ 3 つ −33.5 dB。IX の全体は −31.4 dB で、その前の主題の頭の 3 回目 (−30.1 dB) より小さい
  - 一節の音名は、細かいスペクトルで読んだ (打鍵で増えた音): 4.69 秒 ミ・嬰ヘ・A♯、22.80 秒 嬰ヘ・A♯・嬰ハ・嬰ト、24.16 秒 ファ・A♯、25.50・26.75・27.08 秒 A♯
  - 声の最後の言葉は、最後の間 (録音の 191.1〜191.8 秒) の後のひとこと。言葉の中身は聞き取っていない: 音量の切れ目で切った
- **新しい道具**:
  - `synth.py` の REC に `wet_only` の印: 乾いた音は出さず、全体の残響にだけ送る。同じ音を別の段として前に置き、響きの量 (= 遠さ) を、この段のつまみで決める。これまでの曲の書き出しは変わらない (score_tablet299.json を、直す前と後の synth.py で書き出して、1 バイトも違わないことを確かめた)
  - `video.py`: この印の付いた段は画面に描かない (同じ音が、別の段として描かれている)
  - `mellow300.py`: 1 次のローパスの形 (4 kHz) を、周波数の側で大きさだけ掛ける (位相は回さないので、時間のずれが出ない)。帯域ごとの変化: 0〜1 kHz −0.0、1〜2 kHz −0.5、2〜4 kHz −1.8、4〜6 kHz −3.8、6〜8 kHz −6.3、8〜12 kHz −7.5 dB
- **声の響きの量**: tablet209・233 では、声を広間の響きの中に丸ごと入れていた。上の曲 (CCXCVI〜CCXCIX) では、乾いたまま前に置いている。今回はその間: 乾いた声はそのまま (−20.3 dB)、響きだけを −30.3 dB で足す。声と伴奏の比は CCXCIX と同じ +7.3〜+13.3 dB (響きは伴奏に数えない)。声のある所の音量は −19.8 → −19.4 dB
- **白い鍵盤の所**: 響きを足すのは、D がごく小さく高く弾く初めの 12 秒だけ (その先の 14 秒へは余韻だけが掛かる: −27.0 → −26.8 dB)。26 秒の全部に足すと、その先が −23.9 dB になり、後ろ (−22.4 dB) との差が小さくなったので、やめた。VI は −27.8 → −26.6 dB で、前後 (−20.6・−22.5 dB) より小さいまま
- 段落ごとの音量 (できあがった mp4 の音; dB):

| 段落 | CCXCIX | CCC |
|---|---|---|
| I. Notte | −19.8 | −19.3 |
| II. Requiem | −19.7 | −19.3 |
| III. La diesis | −22.4 | −22.0 |
| IV. Fuga | −21.8 | −21.8 |
| V. Fuga e Requiem | −20.6 | −20.6 |
| VI. Sogno lucido | −27.8 | −26.6 |
| VII. Ritorno | −22.5 | −22.5 |
| VIII. Amen (6:20〜6:56) | −28.2 | −28.2 |
| IX. Ricordo (6:56〜7:24) | — | −31.4 |

- 音量の倍率 (CCXCIX に足したもの): 声の響き 0.125 (声のつまみに掛けて、響きにだけ送る)。白い鍵盤の小さな所の響き 0.5 (その所のつまみに掛けて、響きにだけ送る)。戻ってくる鍵盤は 0.25 × 0.24 (乾いた音) と 0.25 × 0.36 (響きにだけ送る分)、終わりの A♯ の持ち上げ 4 dB (C の 25.0 秒から 0.8 秒かけて)。戻ってくる声は 0.95 × 0.22 (乾いた声) と 0.95 × 0.135 (響きにだけ送る分)。仕上げの基準 1.0、歪ませない仕上げ (`linear_master`; 山は 0.72)
- 測った音量: 全体 mean −21.3 dB、max −2.9 dB (volumedetect; CCXCIX は −21.3 / −3.0 dB)。いちばん大きい 1 秒は 0:43 の −15.0 dB (声; 平均より 6.0 dB 上)。mp4 は 7 分 39 秒、27.38 MiB (映像 390 kbps、音声 AAC 128 kbps)
- **静かな所**: 初めの声 (8 秒) から終わりの音 (7:25) まで、0.5 秒窓が −45 dB を下回る所は無い。消え際を除いて、いちばん静かなのは 7:04 の −40.6 dB (戻ってきた鍵盤の、初めの音と音の間)。初めの 2 小節は無音
- 確かめは測定だけ (耳では聞いていない)
- `compose_tablet300.py` (録音だけ; 段は 4 つ: 声・11/29 09:17 の鍵盤・11/29 09:20 の鍵盤・tablet89)

```bash
# 声 (届いた mp3 をモノラルの wav にしたもの) の高い所を少し丸く。鍵盤の録音と tablet89 の音は CCXCIX と同じもの
python3 mellow300.py 20261108_145525.wav src/20261108_145525.wav 4000
python3 analyze_chords.py chords300.json src/20261108_145525.wav src/20261129_091735.wav src/20261129_092038.wav src/20261107_089000.wav
python3 compose_tablet300.py src chords300.json score_tablet300.json && python3 synth.py score_tablet300.json tablet300.wav && python3 video.py score_tablet300.json tablet300.wav tablet300.mp4
```

## 🌌🎹🕯️ Requiem BADA — Tablet Sessions CCCI · Fuga e Requiem per la Notte Santa (11/29 の 2 つの鍵盤に、フーガとレクイエムを — 白い鍵盤の所ではフーガが息をひそめる、聖夜の優しい曲に, A♯ の短音階, ♩=60, 7 分 7 秒)

届いたもの: `20261129_091735.mp3` (C)・`20261129_092038.mp3` (D)。CCXCIX の時に届いたものと同じファイル (1 バイトも違わない)。依頼は「この 20261129 の 2 曲に、フーガにレクイエムを聖夜に洗脳して、優しさに満ちた曲を」。音は 3 つだけ: C・D (`soften282.py` でやわらかくしたもの) と、tablet89 (フーガとレクイエムの曲; テープのように 4 半音下げて、録音と同じ A♯ の短音階に)。楽器は何も加えない。鍵盤は速さも音の高さも変えない。105 小節

**読み方** (こちらの判断):

- **声は入れない**: 今回の言葉にも、届いたものにも、声が無い (CCXCIX は「上の曲に合わせて」とあったので、上の曲の calma の声を使った)。2 つの鍵盤が前に出る曲にした
- **「フーガにレクイエムを … 洗脳して」**: 初めにフーガがそのまま鳴る。レクイエムの初めの一節が 3 回くり返される。フーガが戻った時には、その中にレクイエムが入っている。この順に並べた
- **CCXCIX と同じ置き方にはしない**: 2 つの録音を 2 秒ごとに測り直すと、白い鍵盤の所が全部で 4 つあった (CCXCIX の時は、D の 1 つだけを知っていた)。4 半音下げた tablet89 は A♯ の短音階で、白い鍵盤 (ラ・シ・レ・ミ・ソ) とは半音でぶつかる。今回は、白い鍵盤の所では tablet89 を必ず止める

| 言葉 | 音でしたこと |
|---|---|
| この 2 曲に | 2 つの録音を、2 つの夜として並べる。どちらも初めから終わりまで。どちらの夜も「鍵盤だけ → フーガ → 白い鍵盤の所 (鍵盤だけ) → 黒い鍵盤へ戻る」 |
| フーガに | 1 つ目の夜にフーガ I、2 つ目の夜にフーガ II (tablet89 の中の順のまま)。終わり近くに、フーガの主題が 4 倍に伸びて戻る |
| レクイエムを | レクイエム I の初めの一節 (これまでの「主題の頭」: ファを伸ばした下を、ファ・変ホ・変ニ)、レクイエム I の続き、Amen |
| 洗脳して | 同じ一節を 3 回ずつ、3 度: 1 つ目の夜の終わり (少しずつ大きく)、フーガ II の上 (少しずつ大きく、そのままレクイエムへ)、曲の終わり (少しずつ遠く) |
| 聖夜に | 初めの 2 小節は無音。白い鍵盤の所は、4 つとも鍵盤だけ。いちばん長い 26 秒が「Notte Santa」 |
| 優しさに満ちた | フーガとレクイエムは、鍵盤より 5〜7 dB 小さく後ろに。白い鍵盤の所では息をひそめて、鍵盤にゆずる。山を作らない (いちばん大きい 1 秒でも平均より 5.7 dB 上) |

- **白い鍵盤の所** (音の大きさで重みを付けた音名の配分のうち、A♯ の短音階の 7 つの音が占める割合を、2 秒ごとに測った。録音の全体では C 88%・D 91%):

| 録音 | 録音の秒 | 音階の中の割合 (2 秒ごと) | この曲でしたこと |
|---|---|---|---|
| C | 99〜110.5 | 18〜43% | III. フーガ I は、この手前 (C の 99.6 秒) で終わる |
| D | 56〜65 | 2〜37% (高く小さな音) | VI. フーガ II とレクイエムは、テープを回したまま息をひそめる (2 秒かけて消え、1.5 秒かけて戻る) |
| D | 99〜125 | 全体で 28% (黒い鍵盤も混ざる) | VII. Notte Santa。鍵盤だけ (初めの 12 秒は +9 dB; CCXCIX と同じ) |
| D | 156〜168 | 9〜37% | VIII. 伸びた主題は、この所をはさんで前半と後半に分かれる |

  CCXCIX (と、同じ置き方の CCC) では、このうち 3 つに tablet89 が掛かっていた。その所だけの濁りの指数は、C の 99〜110.5 秒 × レクイエム I が 0.39、D の 56〜65 秒 × フーガ I が 0.54 (重ねたレクイエムとは 0.48)、D の 156〜168 秒 × 伸ばした主題が 0.40。全体の指数 (0.23〜0.31) だけを見ていて、気づかなかった
- **形** (♩=60、1 小節 = 4 秒):

| 段落 | 小節 | 始まり | 鳴っているもの |
|---|---|---|---|
| I. Notte | 0〜5 | 0:08 | 初めの 2 小節は無音。2 小節から C だけ |
| II. Fuga | 5〜25 | 0:22 | フーガ I (C の 19.0 秒から)。主題が 1 声で入り、声が重なる。レクイエムは無い |
| III. Tasti bianchi | 25〜29 | 1:42 | C の白い鍵盤の所。鍵盤だけ |
| IV. Parole del Requiem | 29〜45 | 1:57 | 黒い鍵盤へ戻って、レクイエムの初めの一節が 3 回、少しずつ大きく (C の 114.0 秒から)。2:27 からは鍵盤だけ。C は 2:58 に切れる |
| V. La diesis | 45〜49 | 3:02 | Amen の和音 (A♯ とファ) が 1 回。3:04、D が同じ A♯ から (46 小節) |
| VI. Fuga e Requiem | 49〜70 | 3:17 | フーガ II (D の 17.0 秒から)。3:26 から一節が 3 回。3:56〜4:05 は白い鍵盤の所で、鍵盤だけ。4:06 から、フーガ II とレクイエム I の続き。4:38 に一緒に終わる |
| VII. Notte Santa | 70〜76 | 4:39 | D の白い鍵盤の、小さく澄んだ 26 秒。鍵盤だけ |
| VIII. Inno | 76〜93 | 5:05 | 黒い鍵盤へ戻る。5:16、フーガの主題が 4 倍に伸びて戻る (前半)。5:36〜5:48 は白い鍵盤の所で、鍵盤だけ。5:53 に後半 |
| IX. Amen | 93〜105 | 6:14 | D が消えて、Amen (A♯ とファ) が 5 秒かけて立ち上がる。6:19 から、一節が 3 回、遠ざかる |

- **置く位置** (どれも、動かしながら濁りの指数を測って決めた):

| 重ねるもの | 決めた位置 | 測った指数 (録音どうし) | できた音で測った指数 |
|---|---|---|---|
| フーガ I × C | フーガの頭が C の 19.0 秒 (0:22) | 0.25 (0.5 秒ずつ動かして、いちばん小さい所) | 0.24 (入りの 12 秒は 0.18; 8 秒ごとでは 0.16〜0.36) |
| 一節の 3 回 × C | 1 回目が C の 114.0 秒 (1:57) | 0.24 (3 回それぞれ 0.18・0.28・0.27) | 0.23 (0.11・0.21・0.31) |
| Amen の和音 × C の余韻と D の頭 | D の最初の A♯ の 2 秒前 (3:02) | — | 0.21 |
| フーガ II × D | フーガの頭が D の 17.0 秒 (3:17) | 0.27 (入りの 12 秒は 0.18) | 白い鍵盤の所の前 0.24 (入りは 0.19)、後 0.22 |
| 一節の 3 回 × フーガ II と D | フーガの入りの 8.76 秒後 (3:26)。3 回目が白い鍵盤の所の手前で終わる | フーガと 0.15、D と 0.32 | フーガと 0.12、D と 0.26 (0.36・0.27・0.19) |
| レクイエム I の続き × フーガ II と D | テープを回したまま: D の 66 秒に元の 24 秒 (4:06) | D と 0.17、フーガと 0.15 | D と 0.17、フーガと 0.12 |
| 伸びた主題の前半 × D | D の 135.5 秒 (5:16) | 0.27 | 0.24 |
| 伸びた主題の後半 × D | D の 172.5 秒 (5:53) | 0.24 | 0.26 (終わりの 5 秒は 0.20) |

  フーガ II とレクイエムを合わせて D と測ると 0.23 (CCXCIX の同じ所は 0.27)。Amen と終わりの一節は CCXCIX と同じ置き方 (D が消える所から 5 秒かけて入れる)
- **レクイエム I の続き**: 白い鍵盤の所の後、一節を頭からやり直すと、D との指数は 0.30 (初めの 15 秒は 0.38・0.27・0.46)。テープが回り続けた所 (元の 23 秒) から聞こえるようにすると 0.17。この先のレクイエム I は嬰ニ・A♯・嬰ハの長い音で、D がこの所で多く弾く嬰ヘ・A♯・嬰ハと重なる
- **伸びた主題** (tablet89 のレクイエム III の終わりの 8 小節): 長い音を 2 秒ごとに読むと、前半は嬰ハ・嬰ニ・A♯・ファ (ファで止まる)、後半は嬰ハ・嬰ヘ・A♯ (A♯ で終わる)。前半を白い鍵盤の所の前に、後半を後に置いた: 問いと答えの間に、白い鍵盤の 12 秒が入る。後半の 3 つの音は、D の最後の和音 (嬰ヘ・A♯・嬰ハ) と同じ音
- **白い鍵盤の所に残る余韻** (tablet89 の響きの尾): C の白い鍵盤の所で −42.2 dB (鍵盤より 21 dB 下)、D の小さな所で −43.7 dB (16 dB 下)、Notte Santa の初めの 12 秒で −51.3 dB (23 dB 下)、3 つ目の所で −50.3 dB (21 dB 下)
- **つなぎ目**: C は音が鳴っているまま 2:58 に切れる。3.9 秒後に Amen の和音、その 2 秒後に D の最初の A♯ (CCXCIX と同じ間)。声が無いので、ここがいちばん静かになる (3:02 の 0.5 秒窓で −42.4 dB)
- 音量の倍率: 11/29 の録音は 2 つとも 0.28 (つまみは動かさない; D の白い鍵盤の小さな所の初めの 12 秒だけ +9 dB)。tablet89 は 4 半音下げて: フーガ I・II 0.16 (入りの 12 秒は、I が 1.6 倍・II が 1.9 倍: −29.4・−29.3 dB)、一節の 3 回 0.12 × (0.60・0.80・1.00) (1 つ目の夜 −33.5 → −30.2 → −28.9 dB)、レクイエム I の続き 0.12、伸びた主題 0.13 (後半は 1.25 倍: −28.1・−28.8 dB)、つなぎ目の和音 0.28 × 0.95、Amen 0.28、終わりの一節 0.16 × (1.00・0.78・0.62) (−26.5 → −27.6 → −30.6 dB)。仕上げの基準 1.0、歪ませない仕上げ (`linear_master`; 山は 0.45)
- 測った音量 (できあがった mp4 の音; 段落ごとの平均): I −28.0 / II −22.4 / III −21.3 / IV −22.1 / V −27.0 / VI −21.1 (白い鍵盤の所は −27.7) / VII −27.8 / VIII −22.5 (白い鍵盤の所は −28.8) / IX −28.4 dB (Amen の入り −34.9 → −26.5 → −27.6 → −30.6)。1 つ目の夜 −22.3 dB、2 つ目の夜 −22.4 dB。いちばん大きい 1 秒は 2:24 の −17.0 dB。全体 mean −23.0 dB、max −7.1 dB (volumedetect)。声が無いので、CCXCIX (mean −21.3 dB、max −3.0 dB) より山が低い。鍵盤とフーガの音量は、CCXCIX の声の後の所と同じ。mp4 は 7 分 7 秒、27.22 MiB (映像 420 kbps、音声 AAC 128 kbps)
- **静かな所**: 初めの音 (8 秒) から終わりの音 (6:50) まで、0.5 秒窓が −45 dB を下回る所は無い。いちばん静かなのは 3:02 の −42.4 dB (つなぎ目)、次が 5:40 の −38.0 dB (3 つ目の白い鍵盤の所で、D がごく小さく弾く所)。初めの 2 小節は無音
- 確かめは測定だけ (耳では聞いていない)
- `compose_tablet301.py` (録音だけ; 段は 3 つ: 11/29 09:17 の鍵盤・11/29 09:20 の鍵盤・tablet89)

```bash
# 11/29 の 2 つの録音は CCXCIX と同じもの (soften282.py でやわらかく)。tablet89 の音は mp4 から
python3 analyze_chords.py chords301.json src/20261129_091735.wav src/20261129_092038.wav src/20261107_089000.wav
python3 compose_tablet301.py src chords301.json score_tablet301.json && python3 synth.py score_tablet301.json tablet301.wav && python3 video.py score_tablet301.json tablet301.wav tablet301.mp4
```

## 🎹👂💭 Requiem BADA — Tablet Sessions CCCII · Come un ricordo, in ascolto (懐かしい曲を、白い鍵盤の所を察知して作り直す — 懐かしい旋律の流れている所では、フーガとレクイエムが息をひそめる, A♯ の短音階, ♩=60, 7 分 39 秒)

届いたもの: 新しい音は無い。依頼は「懐かしい曲の流れている部分も、察知して、作ってください」。音は CCC と同じ 4 つ (11/29 の 2 つの鍵盤の録音 C・D、高い所を少し丸くした calma の声、tablet89)。楽器は何も加えない。鍵盤は速さも音の高さも変えない。113 小節

**読み方** (こちらの判断):

- CCCI で、2 つの録音の白い鍵盤の所を見つけて、そこでは tablet89 を止めた。その時に「前の 2 曲 (CCXCIX・CCC) も同じように直せる」と伝えた。今回の言葉は、そのうちの懐かしい曲 (CCC) を、同じように察知して作り直す依頼、と読んだ
- **「懐かしい曲の流れている部分」**: D の録音の中で、白い鍵盤の高い所を、1 つずつの音で小さく弾いている 3 つの所、と読んだ。打鍵ごとに音名を読んだが、知っている曲の名前までは分からない。察知できたのは、場所と、音の並びと、高さと小ささ
- 声の無い CCCI に懐かしさを足す読み方もできる。今回は、懐かしい曲そのもの (声のある CCC) を作り直した

- **察知したもの** (2 秒ごとに、音名の配分のうち A♯ の短音階の 7 つの音が占める割合を測る。打鍵ごとに、新しく鳴った音を細かいスペクトルで読む):

| 録音 | 録音の秒 | 何か | 音階の中の割合 | 音量 | 音の高さの重心 |
|---|---|---|---|---|---|
| C | 44〜49 | ミの和音 (曲の出だしと同じミ・嬰ヘ・A♯) | 48〜72% | −13.9 dB | 228 Hz |
| C | 99〜110.5 | 白い鍵盤の所 | 18〜43% | −11.4 dB | 397 Hz |
| C | 148〜160 | 終わり近くのミの和音 (2 回) | 32〜59% | −11.5 dB | 345 Hz |
| D | 56〜65 | 白い鍵盤の旋律 1 | 2〜37% | −16.7 dB | 825 Hz |
| D | 99〜125 | 白い鍵盤の旋律 2 | 全体で 28% | 初めの 12 秒 −26.7 dB、その先 −15.0 dB | 674 Hz、516 Hz |
| D | 156〜168 | 白い鍵盤の旋律 3 | 9〜37% | −17.0 dB | 773 Hz |

  録音の全体は、C が −12.1 dB・335 Hz・音階の中 88%、D が −12.0 dB・345 Hz・91%。D の 3 つは、全体より 3〜15 dB 小さく、重心が 1.5〜2.4 倍高い: 高い所で、1 つずつの音が並ぶ (オルゴールのような所)。C の白い鍵盤の所は、音量も高さもふつう
- **旋律の音** (読み取り): 旋律 1 は 60.0 秒からミ・ド・シ・ラ・ソと下りて、高いレへ。旋律 2 は 106 秒からファ・ド・ミ・レ・ミ・ファ、113.7 秒からラ・ソ・ミ・ド。旋律 3 は 164.5 秒から高いレ・ミ、続けてソ・ラ・シと上る
- **CCC との違い**:

| 所 | CCC | CCCII |
|---|---|---|
| C の上の主題の頭 3 回 | C の 27 秒から (濁りの指数 0.28) | C の 12.0 秒から (0.19; 3 回それぞれ 0.13・0.18・0.24)。3 回目が、ミの和音の手前 (C の 42.2 秒) で終わる |
| C のミの和音 (44〜49 秒) | 主題の頭の 2・3 回目が掛かる (その 8 秒は 0.44: ファとミがぶつかる) | レクイエムは息をひそめる (余韻は C より 21 dB 下)。ミの和音の後、テープの続きが聞こえる |
| C の白い鍵盤の所 | レクイエム I が掛かる (その所は 0.39) | 息をひそめる (余韻は 26 dB 下) |
| レクイエム I の終わり | C の 168 秒 (終わり近くのミの和音に掛かる) | C の 143 秒 (その前に終わる)。その先の 32 秒は、声と鍵盤だけ |
| D の上の主題の頭 3 回 | D の 27.1 秒から。3 回目が旋律 1 に掛かる | D の 25.76 秒から。3 回目が旋律 1 の手前 (D の 56.0 秒) で終わる |
| D の白い鍵盤の旋律 1 | フーガ I (その所は 0.54) とレクイエム (0.48) が掛かる | 息をひそめる (余韻は 20 dB 下)。広間の響きを足す |
| フーガの上のレクイエム I の続き | 4 回目から、一節を頭からやり直す | テープを回したまま: 旋律 1 の後、続きが聞こえる (D と 0.17) |
| 伸びた主題 | D の 151 秒から続けて。旋律 3 に掛かる (その所は 0.40) | 前半 (D の 135.5 秒から) と後半 (D の 172.5 秒から) に分けて、旋律 3 をはさむ |
| 広間の響きを足す所 | 旋律 2 の初めの 12 秒 | 旋律 1・旋律 2 の初めの 12 秒・旋律 3 (響きにだけ送る分 0.5 = 響きが 1.5 倍) |

  変えない所: 声 (高い所を少し丸く; 乾いた声より 10.0 dB 小さい響き)、つなぎ目の Amen の和音、フーガ I の位置 (D の 17 秒から)、Amen と遠ざかる主題の頭の 3 回、終わりの段落 IX (声の最後の言葉と、曲の初めの音が、遠くで戻る)
- **形** (♩=60、1 小節 = 4 秒):

| 段落 | 小節 | 始まり | 鳴っているもの |
|---|---|---|---|
| I. Notte | 0〜6 | 0:08 | 2 小節から声。0:16 から C |
| II. Requiem | 6〜46 | 0:24 | 主題の頭が 3 回 (0:24〜0:54)。ミの和音 (0:56〜1:01) では息をひそめ、1:01 からレクイエム I の続き。白い鍵盤の所 (1:50〜2:02) でも息をひそめる。2:35 にレクイエム I が終わり、声と鍵盤だけ |
| III. La diesis | 46〜51 | 3:04 | C の最後の和音。3:10 に Amen の和音が 1 回、3:12 に D が A♯ から。声は 3:19 まで |
| IV. Fuga | 51〜53 | 3:25 | フーガ I |
| V. Fuga e Requiem | 53〜72 | 3:34 | フーガの上で主題の頭が 3 回。白い鍵盤の旋律 1 (4:04〜4:13) は鍵盤だけ。4:14 から、フーガ I とレクイエム I の続き。4:46 に一緒に終わる |
| VI. Sogno lucido | 72〜78 | 4:47 | 白い鍵盤の旋律 2。鍵盤だけ (26 秒) |
| VII. Ritorno | 78〜95 | 5:13 | 黒い鍵盤へ戻る。5:24 に伸びた主題の前半。白い鍵盤の旋律 3 (5:44〜5:56) は鍵盤だけ。6:01 に後半 |
| VIII. Amen | 95〜104 | 6:22 | D が消えて、Amen が 5 秒かけて立ち上がる。6:27 から、主題の頭が 3 回、遠ざかる |
| IX. Ricordo | 104〜113 | 6:56 | 声の最後の言葉が遠くでもう一度。7:00、曲の初めの音が遠くで戻り、小さな A♯ 3 つで終わる (CCC と同じ) |

- **濁りの指数** (できた段どうし; 響きも入った音で): C の上のレクイエムの全部 × C 0.20 (CCC は主題の頭 0.28・レクイエム I 0.23)。レクイエム I の続きは、白い鍵盤の所の前 0.25・後 0.15。8 秒ごとに見ると、いちばん大きいのは C の 83〜91 秒の 0.34 (息をひそめている所の余韻を除く)。フーガ I × D は旋律 1 の前 0.24 (入りの 12 秒は 0.21)・後 0.21。主題の頭 3 回 × フーガ I 0.15、× D 0.26 (0.36・0.27・0.19)。レクイエム I の続き × フーガ I 0.13、× D 0.17。フーガとレクイエムを合わせて D と 0.23 (CCC は 0.27)。伸びた主題 × D は前半 0.24・後半 0.26 (終わりの 5 秒は 0.20)。つなぎ目の和音 0.20
- **白い鍵盤の旋律に足した響き**: 旋律 1 は D −27.8 dB に響き −35.5 dB を足して −25.1 dB。旋律 2 の初めの 12 秒は −26.1 dB (CCC と同じ)。旋律 3 は D −28.8 dB に響き −36.1 dB を足して −25.9 dB。前後の所 (−20〜−22 dB) より小さいまま。その間に残る tablet89 の余韻は −44.7・−51.1・−50.3 dB (鍵盤より 20・25・24 dB 下)
- **画面**: 察知した所に名前を出す (C の「ミの和音」「白い鍵盤の所」、D の「白い鍵盤の旋律」)。音は変えない区切り
- **声**: CCC と同じ。乾いた声 −20.3 dB、響き −30.3 dB。声と伴奏の比は +7.3〜+12.5 dB (20 秒ごと)
- 音量の倍率: CCC と同じ (声 0.95、録音 0.25 に声の間は 0.50・声の後は 1.12、tablet89 のレクイエム I 0.16 × 0.63、フーガ I 0.16、重ねるレクイエム 0.12、Amen 0.28、終わりの主題の頭 0.16)。伸びた主題は 0.13 で、後半だけ 1.25 倍 (元の音が前半より小さいので: −28.1・−28.8 dB)。仕上げの基準 1.0、歪ませない仕上げ (`linear_master`; 山は 0.71)
- 測った音量 (できあがった mp4 の音; 段落ごとの平均): I −19.6 / II −19.3 / III −22.0 / IV −22.6 / V −20.8 (旋律 1 は −25.1) / VI −26.6 / VII −22.3 (旋律 3 は −25.9) / VIII −28.2 / IX −31.4 dB。声のある所 −19.5 dB、声の後 −22.0 dB。いちばん大きい 1 秒は 0:43 の −15.0 dB (声; 平均より 6.1 dB 上)。全体 mean −21.3 dB、max −3.0 dB (volumedetect; CCC は −21.3 / −2.9 dB)。mp4 は 7 分 39 秒、27.46 MiB (映像 390 kbps、音声 AAC 128 kbps)
- **静かな所**: 初めの声 (8 秒) から終わりの音 (7:25) まで、0.5 秒窓が −45 dB を下回る所は無い。消え際を除いて、いちばん静かなのは 7:04 の −40.6 dB (戻ってきた鍵盤の、初めの音と音の間)。初めの 2 小節は無音
- 確かめは測定だけ (耳では聞いていない)
- `compose_tablet302.py` (録音だけ; 段は 4 つ: 声・11/29 09:17 の鍵盤・11/29 09:20 の鍵盤・tablet89)

```bash
# 声と鍵盤の録音、tablet89 の音は CCC と同じもの (声は mellow300.py、鍵盤は soften282.py を通したもの)
python3 analyze_chords.py chords302.json src/20261108_145525.wav src/20261129_091735.wav src/20261129_092038.wav src/20261107_089000.wav
python3 compose_tablet302.py src chords302.json score_tablet302.json && python3 synth.py score_tablet302.json tablet302.wav && python3 video.py score_tablet302.json tablet302.wav tablet302.mp4
```

## 🎹🌙🕊️ Requiem BADA — Tablet Sessions CCCIII · Come un ricordo, senza parole (tablet302 から声を取り除いて、曲にする — 2 つの鍵盤とフーガとレクイエムだけで, A♯ の短音階, ♩=60, 7 分 31 秒)

届いたもの: 新しい音は無い。依頼は「tablet302 から、音声を取り除いて、曲にしてください」。CCCII (tablet302) の声を全部外す: calma の声、声に足した広間の響き、終わりに戻ってくる声の最後の言葉。残る音は 3 つ (11/29 の 2 つの鍵盤の録音 C・D と tablet89)。楽器は何も加えない。鍵盤は速さも音の高さも変えない。111 小節

**声を外すだけでは曲にならない所を、3 つ直した** (こちらの判断):

| 所 | CCCII (tablet302) | CCCIII |
|---|---|---|
| 前半の音量 | 声が話している間 (初めの 3 分 19 秒)、鍵盤を 0.50 倍・レクイエムを 0.63 倍に下げていた (鍵盤 −29〜−31 dB) | 声が無いので、後半と同じつまみに戻す (鍵盤 0.28、レクイエム I 0.16)。前半 −22.5 dB、後半 −22.1 dB |
| 初め | 2 小節から声、4 小節 (16.2 秒) から鍵盤 | 全体を 2 小節 (8 秒) 前へ詰める: 初めの 2 小節は無音、2 小節 (8.2 秒) から鍵盤 |
| 終わり (IX) | 声の最後の言葉が先に戻り、その終わりに鍵盤の初めの音が戻る | 鍵盤の初めの音だけが戻る。最初の和音を 1.5 秒早める (6:50.5) |

- **終わりの和音を早めた理由**: CCCII では、声の最後の言葉が、終わりの主題の頭の余韻が消えるまでの 4 秒をつないでいた。声を外して同じ時刻 (ここでは 412 秒) のままだと、その前の 1.5 秒が −45 dB を下回る (0.5 秒窓 3 つ; いちばん小さい所で −52 dB)。0.5 秒ずつ早めて測った:

| 最初の和音 | −45 dB 未満の 0.5 秒窓 | 和音の初めの 1 秒に残る、主題の頭の余韻 |
|---|---|---|
| 412.0 秒 (CCCII と同じ) | 3 つ (−52.1 dB まで) | 鍵盤より 18.9 dB 下 |
| 411.0 秒 | 1 つ (−47.0 dB) | 14.2 dB 下 |
| **410.5 秒** | 無し (いちばん小さい所で −44.7 dB) | 12.0 dB 下 |
| 410.0 秒 | 無し (−42.4 dB) | 10.1 dB 下 |

  鍵盤の最初の和音 (ミ・嬰ヘ・A♯) と余韻 (ファ・変ニ) は半音でぶつかる (濁りの指数 0.45) ので、早めすぎない。静かな間が空かない中で、いちばん遅い 410.5 秒にした
- **変えない所** (CCCII のまま; 置く位置は、鍵盤に対して同じ): 鍵盤が白い鍵盤やミの和音へ行く所では、フーガとレクイエムはテープを回したまま息をひそめる。D の白い鍵盤の旋律 3 つには、広間の響きを足す。伸びた主題は前半と後半に分ける。つなぎ目の Amen の和音、Amen と遠ざかる主題の頭の 3 回。戻ってくる鍵盤の音量と響きの割合 (−31.7 dB)
- **形** (♩=60、1 小節 = 4 秒; CCCII より 8 秒早い):

| 段落 | 小節 | 始まり | 鳴っているもの |
|---|---|---|---|
| I. Notte | 0〜4 | 0:08 | 初めの 2 小節は無音。2 小節から C |
| II. Requiem | 4〜44 | 0:16 | 主題の頭が 3 回 (0:16〜0:46)。ミの和音 (0:48〜0:53) では息をひそめ、0:53 からレクイエム I の続き。白い鍵盤の所 (1:42〜1:54) でも息をひそめる。2:27 にレクイエム I が終わり、鍵盤だけ |
| III. La diesis | 44〜49 | 2:56 | C の最後の和音。C は 2:58 に切れる。3:02 に Amen の和音が 1 回、3:04 に D が A♯ から |
| IV. Fuga | 49〜51 | 3:17 | フーガ I |
| V. Fuga e Requiem | 51〜70 | 3:26 | フーガの上で主題の頭が 3 回。白い鍵盤の旋律 1 (3:56〜4:05) は鍵盤だけ。4:06 から、フーガ I とレクイエム I の続き。4:38 に一緒に終わる |
| VI. Sogno lucido | 70〜76 | 4:39 | 白い鍵盤の旋律 2。鍵盤だけ (26 秒) |
| VII. Ritorno | 76〜93 | 5:05 | 黒い鍵盤へ戻る。5:16 に伸びた主題の前半。白い鍵盤の旋律 3 (5:36〜5:48) は鍵盤だけ。5:53 に後半 |
| VIII. Amen | 93〜102 | 6:14 | D が消えて、Amen が 5 秒かけて立ち上がる。6:19 から、主題の頭が 3 回、遠ざかる |
| IX. Ricordo | 102〜111 | 6:50 | 曲の初めの音が遠くで戻り、小さな A♯ 3 つで終わる |

- **鍵盤と tablet89 の比** (前半; 声が無くなって、聞こえ方が変わる所): 主題の頭の 3 回は −33.5 → −29.6 → −27.5 dB (鍵盤より 8.8・5.7・2.8 dB 下)。レクイエム I の続きは −31.3 dB (7.8 dB 下)・−28.5 dB (6.0 dB 下)。後半は CCCII と同じ (フーガ I とレクイエムは鍵盤より 5〜7 dB 下)
- **息をひそめた所に残る余韻**: C のミの和音の所で鍵盤より 24.5 dB 下、C の白い鍵盤の所で 28.6 dB 下、D の白い鍵盤の旋律 1・2・3 で 19.6・25.0・24.4 dB 下
- **濁りの指数** (できた段どうし; 置く位置が同じなので CCCII と同じ値): レクイエムの全部 × C 0.20、フーガ I とレクイエム × D 0.23、伸びた主題 × D 0.24・0.26、つなぎ目の和音 0.21
- 音量の倍率: 11/29 の録音は 2 つとも 0.28 (つまみは動かさない; D の白い鍵盤のごく小さな所の 12 秒だけ +9 dB)。tablet89 は CCCII と同じ (レクイエム I 0.16 は、声の間の 0.63 倍をやめた)。戻ってくる鍵盤は CCCII と同じ 0.25 × 0.24 (乾いた音)・0.25 × 0.36 (響きにだけ送る分)。仕上げの基準 1.0、歪ませない仕上げ (`linear_master`; 山は 0.46)
- 測った音量 (できあがった mp4 の音; 段落ごとの平均): I −30.5 (鍵盤の小さな出だし) / II −22.3 / III −26.4 / IV −22.6 / V −20.8 / VI −26.6 / VII −22.3 / VIII −28.2 / IX −32.1 dB。いちばん大きい 1 秒は 3:47 の −17.7 dB (平均より 5.2 dB 上)。全体 mean −23.1 dB、max −6.9 dB (volumedetect)。声が無いので、CCCII (mean −21.3 dB、max −3.0 dB) より山が低い。mp4 は 7 分 31 秒、27.59 MiB (映像 400 kbps、音声 AAC 128 kbps)
- **静かな所**: 初めの音 (8 秒) から終わりの音 (7:15) まで、0.5 秒窓が −45 dB を下回る所は無い。いちばん静かなのは 6:50 の −44.7 dB (戻ってくる鍵盤の和音の直前)、次が 3:02 の −42.4 dB (つなぎ目)。初めの 2 小節は無音
- 確かめは測定だけ (耳では聞いていない)
- `compose_tablet303.py` (録音だけ; 段は 3 つ: 11/29 09:17 の鍵盤・11/29 09:20 の鍵盤・tablet89)

```bash
# 鍵盤の録音と tablet89 の音は CCCII と同じもの (声は使わない)
python3 analyze_chords.py chords303.json src/20261129_091735.wav src/20261129_092038.wav src/20261107_089000.wav
python3 compose_tablet303.py src chords303.json score_tablet303.json && python3 synth.py score_tablet303.json tablet303.wav && python3 video.py score_tablet303.json tablet303.wav tablet303.mp4
```

## 📼🎹🕯️ Requiem BADA — Tablet Sessions CCCIV · Requiem su due tracce (トラック 18・8 を裏に、11/29 の 2 つの鍵盤を重ねたレクイエム — 白い鍵盤の所では、裏の旋律が半音下がって流れ続ける, A♯ の短音階, ♩=60, 7 分 15 秒)

届いたもの: `08 トラック 8.wma`・`18 トラック 18.wma`・`20261129_092038.mp3`・`20261120_024046.mp3`。4 つとも、前に届いたものと同じファイル。依頼は「トラック8と18をベースにして、20261129の両曲を、懐かしさが出ている音の部分に周辺のメロディを流して、被せて、曲をレクイエムに作ってください」。音は 4 つ (11/29 の 2 つの鍵盤の録音 C・D、トラック 18、トラック 8)。楽器は何も加えない。声も tablet89 も使わない。鍵盤は速さも音の高さも変えない。107 小節

**読み方** (こちらの判断):

- **「20261129 の両曲」**: 11/29 の 2 つの鍵盤の録音 (C = 09:17、D = 09:20)。今回届いたのは D だけなので、C は前に届いたものを使った。11/20 の録音 (02:40) も届いたが、言葉が指していないので使っていない
- **「ベースにして … 被せて」**: トラック 18・8 を裏 (伴奏) にして、その上に鍵盤の録音を初めから終わりまで重ねる (これまでの「ベース (裏)」と同じ読み方)
- **「懐かしさが出ている音の部分」**: 鍵盤が白い鍵盤へ行く所 (CCCII で察知した所: C に 1 つ、D に旋律が 3 つ)
- **「周辺のメロディを流して」**: その前後で流れている裏のトラックの旋律を、その所でも止めずに流す。CCCII・CCCIII では、ここで裏 (tablet89) が息をひそめて、鍵盤だけになっていた
- **「レクイエムに」**: 山を作らず、裏は鍵盤より小さく。段落はレクイエムの言葉 (Introitus・Requiem・Lux・Lux aeterna・In paradisum)。終わりは、トラック 8 だけが残って、自分の終わり方で消える

- **調を合わせる** (裏のトラックは、テープのように速さごと移す)。鍵盤は 2 つとも A♯ の短音階。白い鍵盤の所は、その半音下:

| | 元の調 | 黒い鍵盤の所 | 白い鍵盤の所 |
|---|---|---|---|
| トラック 18 | ニ短調 | 4 半音下げる (速さ 0.79 倍)。音の 86% が A♯ の短音階の中 | 5 半音下げる (0.75 倍)。86% が白い鍵盤の 7 つの音の中 |
| トラック 8 | イ短調〜ハ長調 | 1 半音上げる (1.06 倍)。93% | 元の高さ (1.00 倍)。93% |

  同じテープを半音だけ下げて回すので、周りの旋律がそのまま続く。調が変わる境目では、裏は 1〜5 秒だけ息をつく (半音ちがう 2 つの高さが重ならないように)。テープは、鳴らない間も回り続ける
- **組み合わせと位置** (元の録音どうしで、濁りの指数を測って決めた): C の裏にトラック 18、D の裏にトラック 8。D は、トラック 8 の方がはっきり小さい。C は、どちらのトラックでも同じくらい。テープの頭は 0.5 秒ずつ動かして、指数の小さい所に置いた

| 組 | テープの頭 | 黒い鍵盤の所 | 白い鍵盤の所 |
|---|---|---|---|
| C × トラック 18 | C の 11.0 秒 | 0.30 (8 秒ごとの最大 0.37) | 0.28 |
| D × トラック 8 | D の 12.0 秒 | 0.28 | 旋律 1・2・3 が 0.21・0.24・0.23 |
| 逆の組 (D × トラック 18) | 4 秒ずつ動かして | 0.30〜0.34 | 0.22〜0.41 |
| 逆の組 (C × トラック 8) | 4 秒ずつ動かして | 0.28〜0.30 | 0.22〜0.40 |

- **懐かしさが出ている音の部分** (できた段の音で測ったもの):

| 所 | 曲の時刻 | 鍵盤 | 裏 | テープ | 濁りの指数 |
|---|---|---|---|---|---|
| C の白い鍵盤の所 | 1:43〜1:54 | −21.3 dB | −28.3 dB (鍵盤より 7.0 dB 下) | トラック 18 を 5 半音下げて | 0.29 |
| D の白い鍵盤の旋律 1 | 3:57〜4:05 | −28.0 dB | −30.9 dB (2.9 dB 下) | トラック 8 を元の高さで | 0.20 |
| 旋律 2 の、小さく澄んだ 12 秒 | 4:40〜4:51 | −29.0 dB | −32.0 dB (3.0 dB 下) | 同じ | 0.23 |
| 旋律 2 の、その先 | 4:51〜5:05 | −27.1 dB | −30.3 dB (3.2 dB 下) | 同じ | 旋律 2 の全体で 0.24 |
| 旋律 3 | 5:37〜5:48 | −29.0 dB | −32.0 dB (2.9 dB 下) | 同じ | 0.23 |

  D の旋律は小さい (ほかの所より 5〜7 dB 小さい)。裏のつまみも一緒に下げて、旋律より 3 dB 小さくした。C の白い鍵盤の所は、テープの旋律に、鍵盤のファと半音でぶつかる音 (嬰ヘ) がある。だから 7 dB 小さくした。その所に残る、前の高さの余韻は、鍵盤より 18〜38 dB 下
- **ミの和音の所では、裏は息をひそめる** (CCCII・CCCIII と同じ): 鍵盤は所々で、音階の外のミへ行く (ミ・嬰ヘ・A♯・ド)。白い鍵盤の所ではないので、半音下げても合わない。元の録音どうしで測ると、テープをどこに置いても指数は 0.35〜0.51。初めは裏を重ねて書き出して測った: その所の 2 秒ごとの指数は 0.36〜0.55。裏を止めた所:

| 所 | 曲の時刻 | 長さ |
|---|---|---|
| C の出だし (ミの和音) | 0:08〜0:17 | 9 秒 |
| C のミの和音へ行く所 | 0:40〜0:56 | 16 秒 |
| C の終わり近く (ミが 3 回) | 2:17〜2:46 | 28.5 秒 |
| D の出だし (ミ・ファ・嬰ヘ) | 3:04〜3:16 | 12 秒 (初めの 8 秒は、トラック 18 の最後の和音が残る) |
| D の終わりの和音 (嬰ヘ・A♯・ミ) | 6:08〜6:13 | 5 秒 |

- **裏のつまみ** (テープの音が大きい所で下げ、小さい所で上げる。動かす幅は ±3 dB。同じテープどうしのクロスフェードで動かす):

| トラック 18 (もとの倍率 0.15) | つまみ | トラック 8 (もとの倍率 0.21) | つまみ |
|---|---|---|---|
| 0:17〜0:40 | 1.0 | 3:16〜3:36 (テープの静かな出だし) | 1.5 (3:50 までに 1.0 へ) |
| 0:56〜1:17 (テープの大きい所) | 0.7 | 3:50〜3:56、4:06〜4:36 | 1.0 |
| 1:17〜1:22 (テープが音階の外の和音を通る) | 0.35 | 旋律 1 (3:57〜4:05) | 0.64 |
| 1:22〜1:41 (テープの小さい所) | 1.3 | 旋律 2 (4:40〜4:51 / 4:51〜5:05) | 0.43 / 0.57 |
| 白い鍵盤の所 (1:43〜1:54) | 0.8 | 5:10〜5:17 | 1.0 |
| 1:54〜2:00 (鍵盤がファを打ち続ける) | 0.8 | 5:17〜5:36、5:50〜6:08 (テープの後半は 2〜3 dB 大きい) | 0.75 |
| 2:00〜2:17 | 1.25 | 旋律 3 (5:37〜5:48) | 0.42 |
| 2:46〜3:12 (最後の和音まで) | 1.2 | 6:13〜7:02 (トラック 8 だけ) | 1.0 |

- **形** (♩=60、1 小節 = 4 秒):

| 段落 | 小節 | 始まり | 鳴っているもの |
|---|---|---|---|
| I. Introitus | 0〜4 | 0:08 | 初めの 2 小節は無音。2 小節から C。鍵盤だけ |
| II. Requiem I | 4〜26 | 0:17 | トラック 18 が 3.5 秒かけて入る。0:40〜0:56 は鍵盤だけ (ミの和音)。0:56 にトラック 18 が戻る |
| III. Lux | 26〜29 | 1:43 | C の白い鍵盤の所 (11 秒)。トラック 18 が半音下がって流れる |
| IV. Requiem I | 29〜45 | 1:54 | 黒い鍵盤へ戻る。2:17〜2:46 は鍵盤だけ。2:46 にトラック 18 が戻る。C は 2:58 に切れる |
| V. La diesis | 45〜49 | 2:58 | トラック 18 の最後の和音 (A♯・ファ・嬰ハ) だけが残る。3:04 に D が同じ A♯ から。和音は 3:12 に消える |
| VI. Requiem II | 49〜70 | 3:16 | トラック 8 が 3 秒かけて入る。白い鍵盤の旋律 1 (3:57〜4:05) では、半音下がって流れる。4:06 に戻り、4:36 に息をつく |
| VII. Lux aeterna | 70〜77 | 4:40 | 白い鍵盤の旋律 2 (25 秒)。トラック 8 が元の高さで流れる |
| VIII. Requiem II | 77〜94 | 5:10 | 黒い鍵盤へ戻る。白い鍵盤の旋律 3 (5:37〜5:48)。5:50 に戻る。終わりの和音 (6:08〜6:13) は鍵盤だけ |
| IX. In paradisum | 94〜107 | 6:13 | D が消える所でトラック 8 が戻る。6:14 からトラック 8 だけ。7:02 に、自分の終わり方 (A♯ とファ) で消える |

- **鍵盤と裏の比** (段の音; 裏が鍵盤より何 dB 小さいか): トラック 18 は 5.6 (0:17〜0:40)・5.3 (0:56〜1:22)・7.9 (1:25〜1:41)・6.9 (1:54〜2:17)・8.0 (2:46〜2:58)。トラック 8 は 4.9 (3:16〜3:36)・5.4 (〜3:56)・4.8 (4:06〜4:36)・7.1 (5:10〜5:36)・4.8 (5:50〜6:08)。つなぎ目では、トラック 18 の最後の和音が −29.6 dB で 5 秒残り、D の最初の音 (−26.4 dB) の下で消えていく (13 dB 下)
- **濁りの指数** (できた段どうし; 響きも入った音で): トラック 18 × C は全体で 0.25 (所ごとに 0.24・0.25・白い鍵盤の所 0.29・0.24・0.26)。トラック 8 × D は全体で 0.24 (0.25・旋律 1 が 0.20・0.24・旋律 2 が 0.24・0.20・旋律 3 が 0.23・0.23)。つなぎ目 (トラック 18 の最後の和音 × D の頭) 0.24。裏が聞こえる所を 8 秒ごとに見ると (78 窓)、中央は 0.25。0.34 を超える窓は 2 つ: 鍵盤の終わりの和音とトラック 8 の戻りをまたぐ 6:08〜6:16 (0.39; 和音の間、裏の余韻は鍵盤より 17 dB 下) と、テープが音階の外の和音を通る 1:16〜1:24 (0.37; そこは裏を鍵盤より 11〜14 dB 小さくしてある)
- 音量の倍率: 11/29 の録音は 2 つとも 0.28 (つまみは動かさない; D の白い鍵盤のごく小さな所の 12 秒だけ +9 dB)。トラック 18 は 0.15、トラック 8 は 0.21 (つまみは上の表)。仕上げの基準 1.0、歪ませない仕上げ (`linear_master`; 山は 0.51)
- 測った音量 (できあがった mp4 の音; 段落ごとの平均): I −30.5 (鍵盤の小さな出だし) / II −22.8 / III −21.1 / IV −21.9 / V −26.7 / VI −20.9 (旋律 1 は −26.2) / VII −26.0 / VIII −22.3 (旋律 3 は −27.2) / IX −25.8 dB (トラック 8 だけの初めの 20 秒は −23.7)。いちばん大きい 1 秒は 1:46 の −17.6 dB (平均より 5.0 dB 上)。全体 mean −22.8 dB、max −5.7 dB (volumedetect)。mp4 は 7 分 15 秒、27.55 MiB (映像 412 kbps、音声 AAC 128 kbps)
- **静かな所**: 初めの音 (8 秒) から終わりの音 (6:59) まで、0.5 秒窓が −45 dB を下回る所は無い。いちばん静かなのは 0:52 の −36.3 dB (ミの和音の消え際; 鍵盤だけの所)。次が 0:12 の −34.4 dB (鍵盤の出だし) と 3:03 の −33.6 dB (つなぎ目)。初めの 2 小節は無音
- 確かめは測定だけ (耳では聞いていない)
- `compose_tablet304.py` (録音だけ; 段は 4 つ: 11/29 09:17 の鍵盤・11/29 09:20 の鍵盤・トラック 18・トラック 8)

```bash
# 鍵盤の録音は CCCIII と同じもの (soften282.py を通したもの)。トラック 18・8 は、届いた wma をそのまま wav にしたもの
python3 analyze_chords.py chords304.json src/20261129_091735.wav src/20261129_092038.wav src/20261107_180000.wav src/20261107_080000.wav
python3 compose_tablet304.py src chords304.json score_tablet304.json && python3 synth.py score_tablet304.json tablet304.wav && python3 video.py score_tablet304.json tablet304.wav tablet304.mp4
```

## 🎤📼🕯️ Requiem BADA — Tablet Sessions CCCV · Requiem su due tracce, con voce (tablet304 に、tablet233 の声を違和感なく重ねる — 2 小節から声、4 小節から曲, A♯ の短音階, ♩=60, 7 分 23 秒)

届いたもの: 新しい音は無い。依頼は「tablet304 に、vocal233 を違和感ないように、重ねてください」。音は 5 つ (tablet233 の声、11/29 の 2 つの鍵盤の録音 C・D、トラック 18、トラック 8)。楽器は何も加えない。109 小節

**読み方** (こちらの判断):

- **「vocal233」**: 前に送った tablet233 の声だけのファイル (`tablet233_voce_sola.mp3`)。これまで届いている calma の声と同じもの。今回使った wav と、送った mp3 を wav に戻したものを比べた: 相関 1.000000、差 −150 dB
- **「tablet304 に … 重ねて」**: CCCIV の曲は変えない。その上に声を 1 回
- **「違和感ないように」**: 声が、曲の外から貼り付いたように聞こえないこと、と読んだ。声そのものは作り換えない (高さも速さも音色もそのまま)。CCC・CCCII では声の高い所を少し丸くしたが、今回は名指しされた声をそのまま使った

**違和感が出ないように決めたこと**:

| 何を | どうしたか | 理由 |
|---|---|---|
| 入り方 | 初めの 2 小節は無音。2 小節 (0:08) から声だけ。4 小節 (0:16) から曲 | tablet233 と同じ入り方 (声が 2 小節、トラック 18 が 4 小節)。曲は 2 小節 (8 秒) 遅らせた |
| 曲の音量 | 声が話している間、曲の全体を 0.45 倍 (−6.9 dB) に。鍵盤も裏のトラックも同じ倍率 | 曲の中の比は CCCIV のまま。曲は初めから声の下の音量で入るので、途中でつまみが下がる所は無い |
| 声と曲の比 | 声が曲より 9.2 dB 大きい | CCCII (同じ声と同じ鍵盤; 8.9 dB) に合わせた |
| 声の終わり | 最後の言葉が消える所 (3:17) から 4.5 秒かけて、曲を CCCIV の音量へ戻す。その 2 秒後 (3:24) にトラック 8 が入る | 声が話している間は、曲を動かさない |
| 響き | 声と同じ音を、曲と同じ広間の響きにだけ薄く送る (乾いた声より 10.0 dB 小さい) | 曲は響きの多い音。乾いた声だけだと、手前に貼り付く。量は CCC・CCCII と同じ |
| 話し始め | 声の静かな話し始めを、つまみで持ち上げる (初め +5.5 dB、82 秒で 0 dB へ) | CCXCVI からと同じ |
| 声を置く所 | 前半 (C とトラック 18)。後半には掛けない | 後半には、白い鍵盤の小さな旋律が 3 つある (CCCIV の懐かしさが出ている音の部分)。声を掛けると隠れる |

- **声の高さは合わせない** (測って決めた): 話し声で、基音は 167〜290 Hz (5〜95%; 9.6 半音の幅) に散らばる。音名ごとに数えると、いちばん多い音名でも 13%。A♯ の短音階の 7 つの音に入るのは 56% (どの音にも同じだけ散らばっていれば 58%)。決まった調を持たない声なので、曲の調 (A♯ の短音階) とぶつかる高さも、合う高さも無い
- **曲は CCCIV と同じ音** (段の音で確かめた): 前半は tablet304 の音の 0.45 倍 (差 −52 dB、相関 1.000000)。後半は tablet304 そのまま (差 −60 dB)。位置は全体が 8 秒遅い
- **声と曲の比** (段の音; 同じ物差しで CCCII も測り直した):

| | CCCII (tablet302) | CCCV |
|---|---|---|
| 乾いた声 | −20.3 dB | −20.3 dB |
| 声に足した響き | −30.3 dB | −30.3 dB |
| 声の下の曲 | −29.2 dB | −29.5 dB |
| 声と曲の差 | 8.9 dB | 9.2 dB |
| 10 秒ごとの差 | 6.5〜14.6 dB | 6.6〜14.8 dB |
| 20 秒ごとの差 | 6.9〜11.5 dB | 7.4〜11.7 dB |
| 300 Hz〜3.4 kHz での差 (言葉の帯域) | 6.3 dB | 6.3 dB |

  4 秒窓で差がいちばん小さいのは 0:50 の 2.0 dB (声が 1.6 秒休む所)。その次が 2:04 の 3.7 dB (鍵盤がファを打ち続ける所)。CCCII でも同じ 2 か所が小さい (0.0 dB・3.0 dB)
- **形** (♩=60、1 小節 = 4 秒; 曲は CCCIV より 2 小節遅い):

| 段落 | 小節 | 始まり | 鳴っているもの |
|---|---|---|---|
| I. Introitus | 0〜6 | 0:08 | 初めの 2 小節は無音。2 小節から声だけ。0:16 から C (声の下で) |
| II. Requiem I | 6〜28 | 0:25 | トラック 18 が入る。0:48〜1:04 は声と鍵盤だけ (ミの和音) |
| III. Lux | 28〜31 | 1:51 | C の白い鍵盤の所。トラック 18 が半音下がって流れる |
| IV. Requiem I | 31〜47 | 2:02 | 黒い鍵盤へ戻る。2:25〜2:54 は声と鍵盤だけ。C は 3:06 に切れる |
| V. La diesis | 47〜51 | 3:06 | トラック 18 の最後の和音の中で、3:12 に D が同じ A♯ から。声は 3:19 まで。3:17〜3:22 に、曲が CCCIV の音量へ戻る |
| VI. Requiem II | 51〜72 | 3:24 | トラック 8 が入る。白い鍵盤の旋律 1 (4:05〜4:13) |
| VII. Lux aeterna | 72〜79 | 4:48 | 白い鍵盤の旋律 2 (25 秒) |
| VIII. Requiem II | 79〜96 | 5:18 | 白い鍵盤の旋律 3 (5:45〜5:56)。終わりの和音 (6:16〜6:21) は鍵盤だけ |
| IX. In paradisum | 96〜109 | 6:21 | D が消える所でトラック 8 が戻り、7:10 に自分の終わり方で消える |

- 音量の倍率: 声 0.95 (CCXCVI からと同じ)、響きにだけ送る分 0.125。曲は CCCIV と同じ (11/29 の録音 0.28、トラック 18 0.15、トラック 8 0.21) に、声の間だけ 0.45 を掛ける。仕上げの基準 1.0、歪ませない仕上げ (`linear_master`; 山は 0.73)
- 測った音量 (できあがった mp4 の音; 段落ごとの平均): I −19.7 / II −19.5 / III −18.7 / IV −19.5 / V −22.2 / VI −20.9 (旋律 1 は −26.2) / VII −26.0 / VIII −22.3 (旋律 3 は −27.2) / IX −25.8 dB。声のある所 −19.5 dB、声の後 −21.9 dB (CCCII は −19.5・−22.0 dB)。いちばん大きい 1 秒は 0:43 の −15.1 dB (声; 平均より 5.9 dB 上)。全体 mean −21.1 dB、max −2.9 dB (volumedetect)。mp4 は 7 分 23 秒、27.34 MiB (映像 405 kbps、音声 AAC 128 kbps)
- **静かな所**: 初めの声 (8 秒) から終わりの音 (7:07) まで、0.5 秒窓が −45 dB を下回る所は無い。いちばん静かなのは 3:14 の −33.7 dB (声が最後の言葉の前に 1 秒休む所)。声が終わってからトラック 8 が入るまでの 5 秒 (3:19〜3:24) は −27.4 dB (鍵盤だけ; CCCIV でも −25.7 dB の小さな所)。初めの 2 小節は無音
- 確かめは測定だけ (耳では聞いていない)
- `compose_tablet305.py` (録音だけ; 段は 5 つ: 声・11/29 09:17 の鍵盤・11/29 09:20 の鍵盤・トラック 18・トラック 8)

```bash
# 声は届いた calma の声の mp3 をそのまま wav にしたもの (src/20261108_145525.wav)。ほかの 4 つは CCCIV と同じもの
python3 analyze_chords.py chords305.json src/20261108_145525.wav src/20261129_091735.wav src/20261129_092038.wav src/20261107_180000.wav src/20261107_080000.wav
python3 compose_tablet305.py src chords305.json score_tablet305.json && python3 synth.py score_tablet305.json tablet305.wav && python3 video.py score_tablet305.json tablet305.wav tablet305.mp4
```

## 🎤✨📼 Requiem BADA — Tablet Sessions CCCVI · Requiem su due tracce e l'aureola (tablet209 の声・tablet304・トラック 8・トラック 18 を重ねる — トラックは土台のまま、声の間は鍵盤だけを下げる, A♯ の短音階, ♩=60, 7 分 23 秒)

届いたもの: `tablet209_voce_sola.mp3` (前に tablet209 から取り出した光輪様の声)・`tablet304.mp4` (CCCIV)・`08 トラック 8.wma`・`18 トラック 18.wma`。依頼は「重ねてください」。4 つとも、前のものと同じファイル (mp3 と mp4 は 1 バイトも違わない。wma を wav にしたものは、手元のトラックと差 −150 dB)。音は 5 つ (声、11/29 の 2 つの鍵盤の録音 C・D、トラック 18、トラック 8)。楽器は何も加えない。109 小節

**読み方** (こちらの判断):

- **4 つを重ねる**: tablet304 の上に、tablet209 の声を 1 回。形は CCCV (tablet304 に tablet233 の声) と同じ
- **トラック 8・18**: tablet304 の中で、もう鳴っている裏のテープと同じもの (トラック 18 は 4 半音下げて前半に、トラック 8 は 1 半音上げて後半に)。上にもう 1 回足すことはしなかった:

| 足し方 | どうなるか |
|---|---|
| 元の高さのまま足す | トラック 18 はニ短調、トラック 8 はイ短調〜ハ長調。曲は A♯ の短音階なので、調がぶつかる |
| 曲と同じ高さで、位置をずらして足す | 同じテープどうしが、ずれた和音でぶつかる |
| 曲と同じ高さ、同じ位置で足す | ぶつからないが、同じ音が大きくなるだけ (2 倍にすると、裏が鍵盤と並び、白い鍵盤の小さな旋律より 3 dB 大きくなる) |

  その代わりに、届いたトラックは**土台**として扱った: 初めから終わりまで tablet304 の音量のまま。声が話している間に下げるのは、鍵盤だけ (CCCV では曲の全体を下げた)
- **声は作り換えない** (高さも速さも音色もそのまま)。静かな話し始めだけ、つまみで持ち上げる

**この声について測ったこと** (tablet209 の光輪様の声; calma の声と同じ録音から作られた、別の声):

| | tablet209 の声 | calma の声 (CCCV) |
|---|---|---|
| 長さ | 199.0 秒 (左右同じ) | 198.5 秒 (モノラル) |
| 言葉の並び | 話し始め 5.4 秒。山の形 (50 ms ごと) は calma の声と相関 0.85、ずれ 0.05 秒 | — |
| 自分の響き | ある (光輪)。calma の声が休む 3 か所でも −34〜−39 dB で鳴っている | 無い (同じ 3 か所は −62 dB 以下) |
| 0.1 秒ごとの音量の幅 (10〜90%) | 10.9 dB | 16.5 dB |
| 高い所 | 少ない (2〜4 kHz −21.7 dB、4〜8 kHz −30.1 dB) | 多い (−17.4 dB、−21.4 dB) |
| 音の重心 | 501 Hz | 502 Hz |
| 音名の配分 | いちばん多い音名で 15%。A♯ の短音階の中 57% | 14%、56% |

- **声の高さは合わせない**: どちらの声も、音階の中に入る割合が、散らばっている時の値 (58%) と変わらない。声を何半音移しても 54〜64% の間。調を持たない声
- **広間の響きは足さない** (CCCV では薄く足した): この声は自分の響きを持っている
- **トラックを下げない理由** (測って決めた): この声は言葉の間でも鳴り続ける (曲の中で、0.5 秒窓の 9 割が −25.1 dB より大きい)。CCCV と同じ下げ方 (曲の全体を 0.45 倍) だと、トラック 18 は −38 dB。声の静かな所より 13 dB 小さく、聞こえない。tablet304 の音量のまま (−31 dB) なら、声の響きの中で聞こえる。tablet209 でも、この声の相手はトラック 18 だった (声が 2 小節から、トラック 18 が 4 小節から)
- **つまみ**:

| 段 | 声が話している間 (0:08〜3:18) | 声の後 |
|---|---|---|
| 声 | 0.92 (話し始めは +6.5 dB、80 秒で 0 dB へ) | — |
| 鍵盤 | tablet304 の 0.40 倍 (−8 dB) | 3:17 から 4.5 秒かけて、tablet304 の音量へ |
| トラック 18 | tablet304 の音量のまま | 最後の和音は 3:20 に消える |
| トラック 8 | — | 3:24 から。tablet304 の音量のまま |

- **曲は CCCIV と同じ音** (段の音で確かめた): 鍵盤 C は tablet304 の 0.40 倍 (差 −66.8 dB)。トラック 18 は tablet304 そのまま (差 −62.0 dB)。後半は全部が tablet304 そのまま (差 −59.7 dB)。位置は全体が 2 小節 (8 秒) 遅い
- **声と曲の比** (段の音):

| | CCCV (calma の声) | CCCVI (tablet209 の声) |
|---|---|---|
| 声 | −20.3 dB (ほかに響き −30.3 dB) | −20.2 dB (響きは声の中) |
| 声の下の曲 | −29.5 dB | −28.2 dB |
| そのうち鍵盤 | −30.2 dB | −31.2 dB |
| そのうちトラック 18 | −38.0 dB | −31.0 dB |
| 声と曲の差 | 9.2 dB | 8.0 dB |
| 10 秒ごとの差 (トラックが入ってから) | 6.6〜13.7 dB | 4.2〜11.5 dB (中央 7.7) |
| 言葉の帯域 (300 Hz〜3.4 kHz) での差 | 6.3 dB (10 秒ごとに 3.8〜7.6) | 中央 8.5 dB (4.8〜12.9) |

  全部の帯域では、声と曲の差は CCCV より 1.2 dB 小さい (トラックの低い音のぶん)。言葉の帯域では 2 dB 大きい。10 秒ごとでいちばん小さいのは 2:58〜3:08 の 4.2 dB (C の終わりとトラック 18 の最後の和音; 言葉の帯域では 6.7 dB)
- **形** (♩=60、1 小節 = 4 秒; CCCV と同じ):

| 段落 | 小節 | 始まり | 鳴っているもの |
|---|---|---|---|
| I. Introitus | 0〜6 | 0:08 | 初めの 2 小節は無音。2 小節から声だけ。0:16 から C (声の下で小さく) |
| II. Requiem I | 6〜28 | 0:25 | トラック 18 が入る (tablet304 の音量)。0:48〜1:04 は声と鍵盤だけ (ミの和音) |
| III. Lux | 28〜31 | 1:51 | C の白い鍵盤の所。トラック 18 が半音下がって流れる |
| IV. Requiem I | 31〜47 | 2:02 | 黒い鍵盤へ戻る。2:25〜2:54 は声と鍵盤だけ。C は 3:06 に切れる |
| V. La diesis | 47〜51 | 3:06 | トラック 18 の最後の和音の中で、3:12 に D が同じ A♯ から。声の最後の言葉は 3:18 まで、その響きは 3:21 まで。3:17〜3:22 に、鍵盤が tablet304 の音量へ戻る |
| VI. Requiem II | 51〜72 | 3:24 | トラック 8 が入る。白い鍵盤の旋律 1 (4:05〜4:13) |
| VII. Lux aeterna | 72〜79 | 4:48 | 白い鍵盤の旋律 2 (25 秒) |
| VIII. Requiem II | 79〜96 | 5:18 | 白い鍵盤の旋律 3 (5:45〜5:56)。終わりの和音 (6:16〜6:21) は鍵盤だけ |
| IX. In paradisum | 96〜109 | 6:21 | D が消える所でトラック 8 が戻り、7:10 に自分の終わり方で消える |

- 音量の倍率: 声 0.92。11/29 の録音 0.28 (声の間は × 0.40)、トラック 18 0.15、トラック 8 0.21 (裏のつまみは CCCIV と同じ)。仕上げの基準 1.0、歪ませない仕上げ (`linear_master`; 山は 0.80 — 声の 0:49 の 1 か所。ほかの所の声の山は 0.66 まで)
- 測った音量 (できあがった mp4 の音; 段落ごとの平均): I −20.6 / II −19.5 / III −18.6 / IV −19.6 / V −22.6 / VI −20.9 (旋律 1 は −26.2) / VII −26.0 / VIII −22.3 (旋律 3 は −27.2) / IX −25.8 dB。声のある所 −19.7 dB、声の後 −21.9 dB。いちばん大きい 1 秒は 0:48 の −14.6 dB (声; 平均より 6.4 dB 上)。全体 mean −21.2 dB、max −1.9 dB (volumedetect)。mp4 は 7 分 23 秒、27.42 MiB (映像 405 kbps、音声 AAC 128 kbps)
- **静かな所**: 初めの声 (8 秒) から終わりの音 (7:07) まで、0.5 秒窓が −45 dB を下回る所は無い。いちばん静かなのは 3:14 の −31.8 dB (声が最後の言葉の前に息をつく所) と 3:25 の −31.7 dB (トラック 8 が入り始める所)。声の最後の言葉からトラック 8 が入るまでの 5 秒 (3:18〜3:24) は −27.6 dB。初めの 2 小節は無音
- **限り**: 声の質は、前に取り出した時のまま。56 kbps の圧縮を通った声を拾ったものなので、2 kHz から上は粗い
- **画面**: 題は初め「Requiem su due tracce, con la voce dell'aureola」にしたが、右上の小節の表示に重なった (1198 px; 表示は 1030 px から)。984 px の今の題に替えて、書き出し直した
- 確かめは測定だけ (耳では聞いていない)
- `compose_tablet306.py` (録音だけ; 段は 5 つ: 声・11/29 09:17 の鍵盤・11/29 09:20 の鍵盤・トラック 18・トラック 8)

```bash
# 声は届いた tablet209_voce_sola.mp3 をそのまま wav にしたもの (src/20261107_209000.wav)。ほかの 4 つは CCCIV と同じもの
python3 analyze_chords.py chords306.json src/20261107_209000.wav src/20261129_091735.wav src/20261129_092038.wav src/20261107_180000.wav src/20261107_080000.wav
python3 compose_tablet306.py src chords306.json score_tablet306.json && python3 synth.py score_tablet306.json tablet306.wav && python3 video.py score_tablet306.json tablet306.wav tablet306.mp4
```

## 🔄🎹⛪ Requiem BADA — Tablet Sessions CCCVII · Requiem verso, in Sol bemolle (12/01 の鍵盤の G♭ の音階を土台に、tablet89 とトラック 18・8 を被せる — これまでと表と裏を入れ替えたレクイエム, G♭ の長音階 = 変ホ短調, ♩=60, 15 分 47 秒)

届いたもの: 12/01 の鍵盤の録音 6 つ、`tablet89.mp4`、`08 トラック 8.wma`、`18 トラック 18.wma` (後の 3 つは前と同じファイル)。依頼は「20261201のG♭の音階を使って、tablet89と、トラック18と8を被せて、真逆にレクイエムで作ってください」。楽器は何も加えない。鍵盤は速さも音の高さも変えない。235 小節

**読み方** (こちらの判断):

- **「真逆に」**: CCCIV の依頼は「トラック 8 と 18 をベースにして、鍵盤の 2 曲を被せる」だった。今回は、土台と被せるものが入れ替わっている: 鍵盤 (G♭ の音階) が土台で、tablet89 とトラックを上に被せる。tablet89 の題も「recto e verso」(表と裏を入れ替える)。CCCIV でこちらがした事も、そのまま裏返した:

| | CCCIV (tablet304) | CCCVII |
|---|---|---|
| 表 (前で、初めから終わりまで続く) | 鍵盤の 2 つの録音 | テープ 3 つ (tablet89 → トラック 18 → トラック 8) |
| 裏 (土台) | テープ。鍵盤より 5〜8 dB 小さい | 鍵盤の 5 つの録音。テープより 5 dB 小さい |
| ぶつかる所 | テープが息をひそめる | 鍵盤が息をひそめる |
| 初め | 鍵盤だけ | テープだけ |
| 終わり | テープだけ | 鍵盤だけ |
| 調 | 鍵盤の音階 (A♯ の短音階) へ、テープを移す | 鍵盤の音階 (G♭) へ、テープを移す |
| 画面 | 上の段に鍵盤、下の段にテープ | 上の段にテープ、下の段に鍵盤 |

- **「レクイエムで」**: 表は tablet89 (Requiem e Fuga) の全部、トラック 18 の全部、トラック 8 の全部を続ける。山を作らない (テープのつまみで均す)
- ほかの読み方 (音を逆向きに再生する、長調と短調を入れ替える) も考えた。依頼の文の形が CCCIV とちょうど逆なので、上の読み方にした

**届いた 12/01 の録音** (名前は mp3 だが、中身は AAC・モノラル・128 kbps):

| 録音 | 長さ | いちばん多い音 | 黒い鍵盤とド・ファの中 | 音階の外のミ | 使い方 |
|---|---|---|---|---|---|
| 05:41:45 | 13 秒 | — | — | — | 使わない (ほとんど無音: −48 dB。音階も違う) |
| 05:42:11 (A) | 4 分 41 秒 | 嬰ヘ 29% | 72% | 21% | 土台の 1 つ目 |
| 05:46:55 (B) | 2 分 25 秒 | 嬰ヘ 22% | 71% | 14% | 2 つ目 |
| 05:49:27 (C) | 3 分 01 秒 | 嬰ヘ 22% | 92% | 5% | 3 つ目 |
| 05:52:30 (D) | 1 分 29 秒 | 嬰ヘ 24% | 84% | 9% | 4 つ目 |
| 05:54:01 (E) | 3 分 37 秒 | 嬰ヘ 29% | 80% | 11% | 5 つ目 (終わりは鍵盤だけ) |

  5 つとも、G♭ (嬰ヘ) を中心にした黒い鍵盤の曲。所々で、ミ・レ・ドへ行く (嬰ヘ・嬰ト・A♯・ド・レ・ミ = 全音音階の響き)。鍵盤は前の録音と同じ仕上げ (`soften282.py`) にして、録った順に、初めから終わりまで敷いた
- **テープを G♭ の音階へ移す** (テープのように、速さごと)。位置によらない目安 (音名の配分どうしの濁りの指数; 鍵盤が音階の中にいる所と比べる) と、音階の中に入る音の割合で決めた:

| テープ | 元の調 | 今回 | G♭ の長音階の中 | 指数 (今回) | 指数 (これまでの移し方) |
|---|---|---|---|---|---|
| tablet89 | ニ短調 | 1 半音上げる (1.06 倍速) = 変ホ短調 | 96% | 0.265 | 4 半音下げて 0.277 |
| トラック 18 | ニ短調 | 1 半音上げる (1.06 倍速) = 変ホ短調 | 86% | 0.290 | 4 半音下げて 0.329 |
| トラック 8 | イ短調〜ハ長調 | 6 半音下げる (0.71 倍速) = 変ホ短調 | 93% | 0.268 | 1 半音上げて 0.321 |

  変ホ短調は、G♭ の長音階と同じ 7 つの音。トラック 8 は白い鍵盤の曲なので、黒い鍵盤の G♭ はちょうど反対側 (6 半音) にある。実際に並べても、鍵盤の 5 つのどれとも、今回の移し方の方が指数が小さい (音階の中の所で 0.26〜0.32 対 0.28〜0.35)。トラック 8 は、とても低く、ゆっくりになる (4 分 01 秒 → 5 分 41 秒)
- **鍵盤が息をひそめる所**: テープと鍵盤を 2 秒ごとに比べて、濁りの指数が 0.40 以上の所 (2 秒だけの軽い所は除く) で、鍵盤を 0.2 倍 (−14 dB) にする。1.5 秒かけて下げ、1.5 秒かけて戻す。できた音でもう一度比べて、足りない所を足した

| 録音 | 息をひそめる所 | 合わせた長さ |
|---|---|---|
| A (4 分 41 秒) | 15 か所 | 94 秒 |
| B (2 分 25 秒) | 9 か所 | 50 秒 |
| C (3 分 01 秒) | 4 か所 | 33 秒 |
| D (1 分 29 秒) | 6 か所 | 24 秒 |
| E (テープのある 2 分 18 秒) | 5 か所 | 58 秒 |

  合わせて 39 か所、4 分 19 秒 (鍵盤の 15 分 13 秒のうち 28%)。CCCIV では、テープは完全に消した。今回は所が多いので、消さずに小さくした (テープより 19 dB 小さい)
- **つなぎ目は鍵盤がつなぐ**: tablet89 の Amen が消えてからトラック 18 が入るまでの 5 秒 (6:10〜6:16)、トラック 18 の最後の和音が消える 8:25〜8:32、トラック 8 が自分で 7 秒休む所 (11:36〜11:43) は、鍵盤が鳴っている。トラック 8 が消える 13:57 からは、鍵盤を 8 秒かけて 1.5 倍にして、鍵盤だけで終わる
- **形** (♩=60、1 小節 = 4 秒):

| 段落 | 小節 | 始まり | 表 (テープ) | 裏 (鍵盤) |
|---|---|---|---|---|
| I. Requiem | 0〜25 | 0:08 | 初めの 2 小節は無音。tablet89 の静かな出だし (変ホと変ロ)、0:16 からレクイエムの主題 | 0:18 から A |
| II. Fuga | 25〜40 | 1:39 | tablet89 のフーガ | A |
| III. Requiem | 40〜62 | 2:39 | tablet89 のレクイエム (2 つ目) | A |
| IV. Fuga | 62〜78 | 4:10 | tablet89 のフーガ (2 つ目) | A。5:00 から B |
| V. Stretto | 78〜89 | 5:10 | tablet89 のストレッタ | B |
| VI. Amen | 89〜94 | 5:55 | Amen。6:10 に消える | B (6:10〜6:16 は鍵盤だけ) |
| VII. Lacrimosa | 94〜128 | 6:16 | トラック 18 の全部 | B。7:25 から C |
| VIII. Lux aeterna | 128〜213 | 8:32 | トラック 8 の全部 (ゆっくり低く) | C。10:26 から D、11:55 から E |
| IX. In paradisum | 213〜235 | 14:13 | — | E だけ。15:24 から 8 秒で消える |

- **テープのつまみ** (小さい所を上げ、大きい所を下げる; 同じテープどうしのクロスフェードで動かす): tablet89 は、静かな出だし (元の 0〜7 秒; 全体より 15 dB 小さい) を 2.2 倍、Requiem III の終わり (元の 222〜254 秒) を 0.88 倍、Stretto を 0.8 倍。トラック 18 は、大きい所 (元の 24〜50 秒) を 0.75 倍、小さい所 (53〜68 秒) を 1.3 倍。トラック 8 は、静かな出だしを 1.5 倍 (元の 28 秒から戻す)、後半 (136 秒から) を 0.8 倍
- **音量** (段の音): テープは −22 dB の辺り (I −22.7 / II −21.7 / III −21.8 / IV −22.0 / V −20.8 / Amen −25.5 / トラック 18 −22.1 / トラック 8 −21.7 dB; トラック 8 の出だしは −23.3 dB)。鍵盤は、鳴っている所で −27 dB の辺り (テープより 5 dB 小さい)。息をひそめる所も入れると −29.1 dB (テープより 6.9 dB 小さい)。終わりの鍵盤だけの所は −23.3 dB
- **濁りの指数** (できた段どうし; 響きも入った音で): テープの全部 × 鍵盤の全部 0.27。tablet89 × 鍵盤 0.28 (I 0.32 / II 0.30 / III 0.30 / IV 0.21 / V 0.33 / Amen 0.25)。トラック 18 × 鍵盤 0.29。トラック 8 × 鍵盤 0.26 (C と 0.23、D と 0.29、E と 0.28)。8 秒ごとに見ると (鍵盤がテープより 14 dB 下までの 169 窓)、中央は 0.27。0.34 を超える窓は 26 個、0.40 を超える窓は 5 個 (どれも、鍵盤がテープより 9〜14 dB 小さい所)。CCCIV (0.25) より少し大きい: 12/01 の鍵盤は、音階の外へ行く所が多い
- 音量の倍率: テープは 3 つとも 0.33、鍵盤は 0.18 (息をひそめる所は × 0.2、終わりは × 1.5)。仕上げの基準 1.0、歪ませない仕上げ (`linear_master`; 山は 0.54)
- 測った音量 (できあがった mp4 の音; 段落ごとの平均): I −22.4 / II −21.2 / III −21.2 / IV −20.9 / V −20.5 / VI −24.6 / VII −21.6 / VIII −21.4 / IX −23.4 dB。いちばん大きい 1 秒は 1:23 の −16.9 dB (平均より 4.6 dB 上)。全体 mean −21.7 dB、max −5.3 dB (volumedetect)。mp4 は 15 分 47 秒、27.72 MiB (映像 113 kbps・1 秒に 15 コマ、音声 AAC 128 kbps。長い曲なので、30 MiB に収めるために、映像のコマを半分にした)
- **静かな所**: 初めの音 (9 秒) から終わりの音 (15:33) まで、0.5 秒窓が −45 dB を下回る所は無い。いちばん静かなのは 14:10 の −39.6 dB (トラック 8 が消えて、鍵盤の小さな音だけになる所)。次が 8:32 の −37.5 dB (トラック 8 が入る所) と 11:42 の −36.9 dB (トラック 8 が休む所)。初めの 2 小節は無音
- 確かめは測定だけ (耳では聞いていない)
- `compose_tablet307.py` (録音だけ; 段は 5 つ: tablet89・トラック 18・トラック 8・鍵盤 2 段)

```bash
# 12/01 の録音を soften282.py でしっとりに (これまでの鍵盤と同じ設定)。tablet89 の音は mp4 から、トラック 18・8 は届いた wma をそのまま wav に
for n in 054211 054655 054927 055230 055401; do python3 soften282.py 20261201_$n.wav src/20261201_$n.wav 0.25 2.0 "0:0"; done
python3 analyze_chords.py chords307.json src/20261107_089000.wav src/20261107_180000.wav src/20261107_080000.wav src/20261201_054211.wav src/20261201_054655.wav src/20261201_054927.wav src/20261201_055230.wav src/20261201_055401.wav
python3 compose_tablet307.py src chords307.json score_tablet307.json && python3 synth.py score_tablet307.json tablet307.wav && python3 video.py score_tablet307.json tablet307.wav tablet307.mp4
```

## 🥄🎤⛪ Requiem BADA — Tablet Sessions CCCVIII · Requiem verso, a cucchiaiate (tablet307 に tablet209 の声を、料理のように混ぜる — 声を 12 さじに切り分けて、20 小節ごとに 1 さじずつ, G♭ の長音階 = 変ホ短調, ♩=60, 15 分 47 秒)

届いたもの: `tablet209_voce_sola.mp3` (前に tablet209 から取り出した光輪様の声) と `tablet307.mp4` (CCCVII)。どちらも、前のものと 1 バイトも違わない。依頼は「料理みたいに混ぜてください」。音は 9 つ (声、tablet89、トラック 18、トラック 8、12/01 の鍵盤 5 つ)。楽器は何も加えない。235 小節

**読み方** (こちらの判断):

- これまでの「重ねて」(CCCV・CCCVI) は、声を 1 回、曲の前半の上に載せた。「料理みたいに混ぜる」は、上に載せずに、全体へ行き渡らせること、と読んだ。料理の言葉に当てはめた:

| 料理 | この曲で |
|---|---|
| 切る | 声を、息つぎの所で 12 に切り分ける (言葉の途中では切らない) |
| 数回に分けて加える | 20 小節 (80 秒) ごとに 1 さじずつ。4 小節から 224 小節まで、同じ間隔で。話の順はそのまま |
| 混ぜ込む | 曲は止めない。声の間だけ、曲の全体を少し下げる。下げる量は、さじごとに測って決める |
| なじませる | 声と同じ音を、曲と同じ広間の響きにだけ薄く送る |
| 味をそろえる | どのさじも同じ音量にする |

- **声は作り換えない** (高さも速さも音色もそのまま)。変えたのは、切り分けた事と、さじごとの音量だけ
- **曲は CCCVII のまま** (12/01 の鍵盤 5 つが土台、tablet89 → トラック 18 → トラック 8 が表。G♭ の音階)。声の間のつまみのほかは変えない
- ほかの読み方も考えた。声を切らずに 1 回で載せると、CCCVI と同じ「重ねる」になる。言葉より細かく刻んで散らすと、言葉が分からなくなる。それで、息つぎの所で分ける形にした

**声の切り分け** (測って決めた):

- 切れ目は、同じ言葉を話す響きの無い声 (tablet233 の声) で探した: 20 ms ごとの音量が −38 dB を下回る間。tablet209 の声は自分の響きを持っていて、言葉の間でも音が切れない (切れ目でも、前の 1 秒より 2〜8 dB 小さいだけ)。2 つの声の言葉のずれは 0.015 秒
- −38 dB を 0.14 秒以上下回る間は 40 か所。そのうち長いもの (0.42 秒以上) から、さじの長さが 9〜23 秒になるように 10 か所を選んだ。録音の 102〜145 秒には 0.42 秒以上の間が無いので、その中でいちばん長い 0.32 秒の間で分けた。最後の 4 秒 (終わりの言葉) は、1 つのさじにした

| さじ | 声の録音の秒 | 長さ | 次の言葉までの間 | 元の音量 (録音の全体を 0 dB として) | 置いた所 | 曲の中の所 |
|---|---|---|---|---|---|---|
| 1 | 5.4〜23.4 | 18.0 秒 | 0.48 秒 | −5.3 dB | 4 小節・0:16 | I. Requiem (tablet89 の主題が始まる所) |
| 2 | 23.9〜39.8 | 15.9 秒 | 0.42 秒 | −3.8 dB | 24 小節・1:36 | I の終わりから II. Fuga の入りへ |
| 3 | 40.2〜49.4 | 9.2 秒 | 1.60 秒 | −2.3 dB | 44 小節・2:56 | III. Requiem |
| 4 | 51.0〜70.6 | 19.6 秒 | 0.58 秒 | −2.6 dB | 64 小節・4:16 | IV. Fuga |
| 5 | 71.2〜81.6 | 10.4 秒 | 0.94 秒 | −0.8 dB | 84 小節・5:36 | V. Stretto |
| 6 | 82.5〜101.5 | 19.0 秒 | 0.66 秒 | +2.0 dB | 104 小節・6:56 | VII. Lacrimosa (トラック 18) |
| 7 | 102.2〜122.4 | 20.3 秒 | 0.32 秒 | +1.9 dB | 124 小節・8:16 | トラック 18 の終わりからトラック 8 の入りへ (つなぎ目をまたぐ) |
| 8 | 122.8〜145.5 | 22.7 秒 | 0.52 秒 | +1.5 dB | 144 小節・9:36 | VIII. Lux aeterna (トラック 8) |
| 9 | 146.0〜166.6 | 20.6 秒 | 0.58 秒 | +2.1 dB | 164 小節・10:56 | VIII |
| 10 | 167.2〜179.2 | 12.0 秒 | 0.46 秒 | +1.8 dB | 184 小節・12:16 | VIII |
| 11 | 179.7〜190.6 | 10.9 秒 | 1.22 秒 | +0.6 dB | 204 小節・13:36 | VIII |
| 12 | 191.8〜195.7 | 3.9 秒 | — | −0.8 dB | 224 小節・14:56 | IX. In paradisum (鍵盤だけの所) |

- 入りは言葉の 0.3 秒前から (0.25 秒で入る)。切り口は、次の言葉までの間で消す (長くても 1.2 秒)。最後のさじは、声の録音の終わり (自分の響きが消える所) まで
- 言葉は合わせて 183 秒。初めの音から終わりの音まで (15 分 24 秒) の 20%。さじとさじの間は 57〜71 秒

**混ぜ込み方** (測って決めた):

- **声の音量**: どのさじも −20.0 dB (CCCVI の声と同じ)。倍率は 1.13 に、元の音量を打ち消す分を掛ける (話し始めの 1 さじ目は +5.3 dB、いちばん大きい 9 さじ目は −2.1 dB)
- **曲を下げる量**: 声が曲より、さじの平均で 5 dB 以上、4 秒ごとに見ても 2 dB 以上大きくなる所まで。全部の帯域でも、言葉の帯域 (300 Hz〜3.4 kHz) でも。テープも鍵盤も同じだけ下げる (曲の中の比は変えない)。言葉の 2 秒前から下げ、言葉の後の 3 秒で戻す
- 初めの見積もりは CCCVII の段の音から出した。書き出して測り、下げ直して、3 回目の書き出しで、要る量と決めた量が同じになった

| さじ | 曲を下げた量 | 声の下の曲 | 声と曲の差 | 言葉の帯域での差 | 4 秒ごとの差のいちばん小さい所 (全部 / 言葉の帯域) |
|---|---|---|---|---|---|
| 1 | 3.9 dB | −27.0 dB | 7.0 dB | 5.0 dB | 4.8 / 3.2 dB |
| 2 | 0 | −25.8 dB | 5.8 dB | 5.2 dB | 3.7 / 2.8 dB |
| 3 | 5.4 dB | −25.7 dB | 5.7 dB | 5.0 dB | 5.8 / 5.0 dB |
| 4 | 5.8 dB | −26.5 dB | 6.5 dB | 5.0 dB | 4.2 / 2.5 dB |
| 5 | 6.5 dB | −26.2 dB | 6.1 dB | 5.0 dB | 4.4 / 3.8 dB |
| 6 | 4.4 dB | −25.0 dB | 5.0 dB | 5.6 dB | 4.4 / 3.5 dB |
| 7 | 1.1 dB | −27.3 dB | 7.3 dB | 7.9 dB | 2.0 / 2.6 dB |
| 8 | 4.7 dB | −25.0 dB | 5.0 dB | 8.5 dB | 3.2 / 6.7 dB |
| 9 | 5.0 dB | −25.0 dB | 5.0 dB | 8.7 dB | 4.7 / 7.4 dB |
| 10 | 5.0 dB | −26.6 dB | 6.5 dB | 8.7 dB | 2.0 / 4.2 dB |
| 11 | 3.9 dB | −25.0 dB | 5.0 dB | 6.6 dB | 3.4 / 4.8 dB |
| 12 | 6.3 dB | −25.0 dB | 5.0 dB | 7.5 dB | 5.0 / 7.5 dB |
| 平均 | 4.3 dB | −25.8 dB | 5.8 dB | 6.6 dB | |

  2 さじ目は下げない (フーガの入りで、曲がもう静か)。7 さじ目は、つなぎ目で曲が静かなので 1.1 dB だけ (初めの 4 秒は、トラック 18 がまだ大きい)。10 さじ目は、平均では 3.3 dB で足りるが、終わりの 4 秒で声が小さくなるので 5.0 dB。トラック 8 の所 (8〜11 さじ目) は、言葉の帯域では 7〜9 dB の差がある: ゆっくり低くしたテープは低い音が多いので、全部の帯域の 5 dB で決まった
- **重ねた時との比べ** (段の音):

| | CCCV (calma の声を重ねる) | CCCVI (この声を重ねる) | CCCVIII (混ぜる) |
|---|---|---|---|
| 声 | −20.3 dB | −20.2 dB | −20.0 dB |
| 声と曲の差 | 9.2 dB | 8.0 dB | 5.8 dB (さじごとに 5.0〜7.3) |
| 言葉の帯域での差 | 6.3 dB | 8.5 dB (中央) | 6.6 dB (さじごとに 5.0〜8.7) |
| 声のある所 | 1 回、3 分 10 秒 (曲の前半) | 1 回、3 分 10 秒 (曲の前半) | 12 回、合わせて 3 分 03 秒 (曲の全体) |
| 広間の響き | 声より 10.0 dB 小さい | 足さない | 声より 10.4 dB 小さい |

- **広間の響き**: 声と同じ音を、曲と同じ響きにだけ送る (倍率 0.125; CCCV と同じ量)。CCCVI では足さなかった (この声は自分の響きを持っている)。今回は切り口がある: 自分の響きは切り口で消えるので、広間の響きが尾を引き継ぐ (切り口の後の 3 秒は −35〜−42 dB)
- **声の高さは合わせない** (CCCVI で測った通り: この声は調を持たない)
- **つまみの仕組み**: 録音ごとに、元のつまみ (CCCVII: テープの音量のつまみと、鍵盤が息をひそめる所) と、声の間のつまみを掛け合わせて、1 つのつまみにした。動きは、同じ録音どうしのクロスフェードで作る。重なる動きは 1 つにまとめた。動きの間の平らな所が短すぎる時は、動きを短くした (7 か所: トラック 8 で 1、鍵盤で 6)
- **曲が CCCVII と同じか** (段の音どうしを 0.5 秒ごとに比べた):

| 段 | 声の間 (さじ: 測った値 / 決めた値) | 声の外 (つまみが戻って 8 秒より後) |
|---|---|---|
| tablet89 | 1: −3.8 / −3.9、3: −5.2 / −5.4、4: −5.7 / −5.8、5: −6.2 / −6.5 dB | 差 0.02 dB まで |
| トラック 18 | 6: −4.3 / −4.4、7: −1.1 / −1.1 dB | 差 0.00 dB |
| トラック 8 | 7: −1.1 / −1.1、8: −4.6 / −4.7、9: −4.9 / −5.0、10: −4.8 / −5.0、11: −3.8 / −3.9 dB | 差 0.02 dB まで (下の 1 か所を除く) |
| 鍵盤 A〜E | 決めた値との差 0.7 dB まで。A の 3 さじ目だけ 1.6 dB (息をひそめている所で、前の音の響きの尾が残る) | 差 0.04 dB まで (下の 1 か所を除く) |

  違う所は 2 つ。トラック 8 の出だしのつまみ (CCCVII では 9:12〜9:24 の 12 秒で 1.5 倍から 1.0 倍へ) は、10 秒後に 8 さじ目のつまみが来るので、6 秒 (9:17〜9:24) に短くした。その 10 秒 (9:13〜9:24) は、CCCVII より 1.4 dB まで大きい。鍵盤 A は、4 さじ目の前 (4:12) の 0.5 秒窓 1 つだけ 0.8 dB 大きい (息をひそめた所から戻る動きと、声の前に下げる動きが続く所)
- **濁りの指数** (テープの全部 × 鍵盤の全部; できた段どうし): 0.27 (CCCVII も 0.27)。tablet89 0.28 / トラック 18 0.30 / トラック 8 0.26。テープも鍵盤も同じだけ下げるので、比は変わらない
- **形** (♩=60、1 小節 = 4 秒):

| 段落 | 小節 | 始まり | 曲 (CCCVII と同じ) | 声 |
|---|---|---|---|---|
| I. Requiem | 0〜25 | 0:08 | 初めの 2 小節は無音。tablet89 の静かな出だし、0:16 から主題。0:18 から鍵盤 A | 1 さじ目 0:16〜0:34。2 さじ目 1:36 から |
| II. Fuga | 25〜40 | 1:39 | tablet89 のフーガ | 2 さじ目は 1:52 まで |
| III. Requiem | 40〜62 | 2:39 | tablet89 のレクイエム (2 つ目) | 3 さじ目 2:56〜3:05 |
| IV. Fuga | 62〜78 | 4:10 | tablet89 のフーガ (2 つ目)。5:00 から鍵盤 B | 4 さじ目 4:16〜4:36 |
| V. Stretto | 78〜89 | 5:10 | tablet89 のストレッタ | 5 さじ目 5:36〜5:46 |
| VI. Amen | 89〜94 | 5:55 | Amen。6:10〜6:16 は鍵盤だけ | — |
| VII. Lacrimosa | 94〜128 | 6:16 | トラック 18 の全部。7:25 から鍵盤 C | 6 さじ目 6:56〜7:15。7 さじ目 8:16 から |
| VIII. Lux aeterna | 128〜213 | 8:32 | トラック 8 の全部 (ゆっくり低く)。10:26 から鍵盤 D、11:55 から E | 7 さじ目は 8:36 まで。8 さじ目 9:36〜9:59、9 さじ目 10:56〜11:17、10 さじ目 12:16〜12:28、11 さじ目 13:36〜13:47 |
| IX. In paradisum | 213〜235 | 14:13 | 鍵盤 E だけ。15:24 から 8 秒で消える | 12 さじ目 14:56〜15:00 (響きは 15:03 まで) |

- 音量の倍率: 声 1.13 (さじごとに元の音量を打ち消す)、響きにだけ送る分 0.125。曲は CCCVII と同じ (テープは 3 つとも 0.33、鍵盤は 0.18) に、声の間のつまみを掛ける。仕上げの基準 1.0、歪ませない仕上げ (`linear_master`; 山は 0.79 — 4:33 の声の所)
- 測った音量 (できあがった mp4 の音; 段落ごとの平均): I −21.2 / II −19.9 / III −21.0 / IV −20.3 / V −20.3 / VI −24.6 / VII −20.5 / VIII −20.8 / IX −23.4 dB。声のある所 −18.7 dB (さじごとに −19.0〜−18.5)、声の無い所 −21.7 dB。いちばん大きい 1 秒は 1:45 の −14.8 dB (2 さじ目; 平均より 6.1 dB 上)。全体 mean −21.0 dB、max −2.1 dB (volumedetect)。mp4 は 15 分 47 秒、27.74 MiB (映像 113 kbps・1 秒に 15 コマ、音声 AAC 128 kbps)
- **静かな所**: 初めの音 (9 秒) から終わりの音 (15:33) まで、0.5 秒窓が −45 dB を下回る所は無い。いちばん静かなのは 14:10 の −39.7 dB (トラック 8 が消えて、鍵盤の小さな音だけになる所; CCCVII と同じ所)。次が 11:42 の −36.9 dB (トラック 8 が休む所)。CCCVII で静かだった 8:32 (トラック 18 からトラック 8 へのつなぎ目) は、7 さじ目の声がまたぐ。初めの 2 小節は無音
- **限り**: 声の質は、前に取り出した時のまま (2 kHz から上は粗い)。切れ目は音量だけで決めた (言葉の意味は見ていない)。息つぎの間 (0.3〜1.6 秒) で切ったので、文の途中で分かれている所があるかもしれない
- **画面**: 上の段に声 (12 さじ)、その下にテープ 3 段、いちばん下に鍵盤 (5 つの録音を 1 段に)
- 確かめは測定だけ (耳では聞いていない)
- `compose_tablet308.py` (録音だけ; 段は 5 つ: 声・tablet89・トラック 18・トラック 8・鍵盤)

```bash
# 声は届いた tablet209_voce_sola.mp3 をそのまま wav にしたもの (src/20261107_209000.wav)。ほかの 8 つは CCCVII と同じもの
python3 analyze_chords.py chords308.json src/20261107_209000.wav src/20261107_089000.wav src/20261107_180000.wav src/20261107_080000.wav src/20261201_054211.wav src/20261201_054655.wav src/20261201_054927.wav src/20261201_055230.wav src/20261201_055401.wav
python3 compose_tablet308.py src chords308.json score_tablet308.json && python3 synth.py score_tablet308.json tablet308.wav && python3 video.py score_tablet308.json tablet308.wav tablet308.mp4
```

## ⚗️🎤⛪ Requiem BADA — Tablet Sessions CCCIX · Requiem verso, per sintesi (tablet307 と tablet209 の声を、薬の調合のように化学合成する — 声と曲を 4 対 1 の決まった比で結ぶ, G♭ の長音階 = 変ホ短調, ♩=60, 15 分 47 秒)

届いたもの: 新しい音は無い。依頼は「薬の調合みたいに、化学合成してください」。材料は、前の依頼と同じ 2 つ (tablet209 の声と tablet307) と読んだ。音は 9 つ (声、tablet89、トラック 18、トラック 8、12/01 の鍵盤 5 つ)。楽器は何も加えない。235 小節。これは音楽で、薬ではない

**読み方** (こちらの判断):

- 重ねる (CCCVI) → 料理のように混ぜる (CCCVIII) → 薬の調合のように化学合成する (今回)。だんだん深く 1 つにしていく依頼、と読んだ
- 混ぜた物は、材料がそのまま隣り合っている。合成した物は、材料が決まった比で結び付いている。これを音に置き換えた:

| 調合・合成 | この曲で |
|---|---|
| はかる | 声は同じ量の 12 包 (どれも −20.0 dB)。20 小節ごとに 1 包ずつ (切り分けと置く所は CCCVIII の 12 さじと同じ) |
| 決まった比で結ぶ | 声のいる間、曲の言葉の帯域 (250 Hz〜4 kHz) のエネルギーは、その辺り (前後 1 秒) の声の 4 分の 1 を超えない (4 対 1 = 6 dB) |
| 結ばれて一緒に動く | 声が小さくなる所では、曲の上限も一緒に下がる。声が大きくなれば、曲も戻る |
| 余りを除く | 超えた分だけ、超えた瞬間だけ、曲を下げる (11.6 ms ごと; 下げ幅は 10 dB まで)。超えない所は何もしない |
| 結び付く場所 | 曲が動くのは言葉の帯域だけ。250 Hz より下と 4 kHz より上は CCCVII のまま |

- **声は作り換えない** (高さも速さも音色もそのまま)。**曲も、音の高さや速さは変えない** (言葉の帯域の音量のつまみが動くだけ)。声の外では、曲は CCCVII と同じ音
- CCCVIII との違いは 1 つだけ: 声の間の、曲の下げ方。CCCVIII は、曲の全体を、さじごとに決めた量 (0〜6.5 dB) だけ、2〜3 秒かけて下げた。今回は、言葉の帯域だけを、声との比で、その瞬間ごとに決める
- ほかの読み方も考えた。曲に声の形を掛けて、曲そのものに言葉をしゃべらせる形 (ボコーダー) は、新しい音色が生まれる。けれども「録音をそのまま使う」「言葉が分かる」から離れるので、今回は使っていない

**結び方** (`bond.py`; `synth.py` が、楽譜の meta に bond がある時だけ使う):

1. 声の 1 包ごとに、乾いた声の、結ぶ帯域 (250 Hz〜4 kHz) のエネルギーを 11.6 ms ごとに測る。前後 1 秒で平均する (包の端では、包の中だけで平均)
2. 曲 (テープと鍵盤の和; 残響も入った音) の同じ帯域のエネルギーを 11.6 ms ごとに測る (50 ms でならす)
3. 曲が「声 ÷ 4」を超える時だけ、曲のその帯域の倍率を「(声 ÷ 4) ÷ 曲」の平方根にする。下げる時はすぐ、戻す時は 0.25 秒で。下限は −10 dB
4. 声の入りでは、初めの言葉の 1 秒前から、だんだんに効かせる。切り口 (0.3〜1.2 秒) では、声のフェードに合わせて戻す
5. 帯域の境 (250 Hz・4 kHz) は、1/3 オクターブの幅でなだらかにする

- 初めに試した決まりは「声が入った分だけ、曲がゆずる」(曲の倍率² = 1 − 声 ÷ 曲; 足した全体が変わらない形)。曲が大きい所ほど曲が下がらず、声が埋もれた (言葉の帯域の差が、包ごとに 3.5〜14.1 dB)。それで、比を決める形に替えた
- 帯域を 1 つ (言葉の帯域の全体) にしたのは、曲の音色を変えないため。帯域を細かく分けると、曲の音色が声の裏返しの形になる
- `synth.py` に足したのは、仕上げの 1 か所 (meta に bond が無い曲は、前と同じ道を通る)。CCCVII を書き出し直して、変える前の音と 1 バイトも違わない事を確かめた

**測った結果** (段の音。CCCVIII も、同じ物差しで測り直した。言葉の帯域の物差しは、これまでと同じ 300 Hz〜3.4 kHz):

| | CCCVIII (混ぜる) | CCCIX (合成) |
|---|---|---|
| 声 (どの包も) | −20.0 dB | −20.0 dB |
| 声の間の曲の下がり方 (全部の帯域) | 4.3 dB | 2.6 dB |
| 言葉の帯域での下がり方 (包ごと) | 0〜6.1 dB | 2.4〜7.7 dB |
| 200 Hz より下の下がり方 (包ごと) | 0〜6.3 dB | 0.0〜0.1 dB |
| 声と曲の差 (言葉の帯域; 包ごと) | 平均 6.5 dB (5.0〜8.7) | 平均 7.1 dB (6.1〜9.3) |
| 4 秒ごとに見た、いちばん小さい差 | 2.5 dB | 5.4 dB |
| 1 秒ごとの差 (175 秒) の 10〜90% | 2.0〜11.1 dB (幅 9.1) | 4.8〜9.0 dB (幅 4.2) |
| 1 秒ごとの差のばらつき (標準偏差) | 3.6 dB | 2.0 dB |
| 差が 3 dB を下回る秒 | 175 秒のうち 32 秒 | 175 秒のうち 4 秒 |
| いちばん小さい 1 秒 | −2.3 dB | 1.6 dB |
| 声の動きと曲の動きの相関 (言葉の帯域の 1 秒ごとの音量) | 0.05 | 0.71 |
| 声と曲の差 (耳の感度に合わせた A 特性; 包ごと) | 平均 6.7 dB (4.5〜9.6) | 平均 7.0 dB (5.6〜8.5) |
| 声と曲の差 (全部の帯域; 包ごと) | 平均 5.8 dB (5.0〜7.3) | 平均 4.1 dB (1.2〜8.3) |
| 声が入った時の全体 (曲だけの時との差) | +2.9 dB | +3.2 dB |

- **比が保たれる**: 1 秒ごとに見た差の幅が、9.1 dB から 4.2 dB に縮んだ。声が曲に埋もれる秒 (差が 3 dB より小さい) は、32 秒から 4 秒に減った
- **結ばれて一緒に動く**: 声の 1 秒ごとの音量と、曲の 1 秒ごとの音量の相関が、0.05 から 0.71 になった (CCCVIII では、声と曲は別々に動いていた)
- **曲は多く残る**: 声の間の曲は、全部の帯域で 1.7 dB 多く残る。低い音はそのまま
- **全部の帯域の差は小さくなった** (4.1 dB)。トラック 8 の所 (8〜11 包目) では 1.2〜3.2 dB: ゆっくり低くしたテープの低い音 (250 Hz より下) を、今回は下げていない。同じ所を A 特性で測ると 6.0〜8.2 dB
- 測った差が 6 dB より少し大きいのは、物差しの帯域が結ぶ帯域より少し狭い事と、曲が上限より小さい瞬間がある事による

| 包 | 置いた所 | 声の下の曲 (結ぶ前 → 後) | 言葉の帯域での差 | 4 秒ごとのいちばん小さい差 | 曲のつまみの平均 | 下限 (−10 dB) にいる割合 |
|---|---|---|---|---|---|---|
| 1 | 4 小節・0:16 | −23.1 → −27.6 dB | 6.1 dB | 5.9 dB | −4.8 dB | 2% |
| 2 | 24 小節・1:36 | −25.8 → −28.3 dB | 7.8 dB | 7.6 dB | −2.8 dB | 0% |
| 3 | 44 小節・2:56 | −20.7 → −26.5 dB | 6.5 dB | 6.2 dB | −7.1 dB | 13% |
| 4 | 64 小節・4:16 | −20.8 → −25.6 dB | 6.3 dB | 5.4 dB | −7.1 dB | 6% |
| 5 | 84 小節・5:36 | −20.0 → −25.5 dB | 6.5 dB | 6.6 dB | −7.6 dB | 6% |
| 6 | 104 小節・6:56 | −20.8 → −24.3 dB | 7.0 dB | 6.3 dB | −5.2 dB | 1% |
| 7 | 124 小節・8:16 | −26.3 → −28.0 dB | 9.3 dB | 6.7 dB | −1.6 dB | 0% |
| 8 | 144 小節・9:36 | −20.4 → −21.7 dB | 7.4 dB | 7.0 dB | −3.7 dB | 0% |
| 9 | 164 小節・10:56 | −20.2 → −21.2 dB | 7.0 dB | 6.5 dB | −3.1 dB | 0% |
| 10 | 184 小節・12:16 | −21.9 → −23.1 dB | 6.8 dB | 6.0 dB | −3.2 dB | 0% |
| 11 | 204 小節・13:36 | −21.3 → −23.2 dB | 6.9 dB | 6.8 dB | −3.8 dB | 0% |
| 12 | 224 小節・14:56 | −19.6 → −22.2 dB | 7.1 dB | 7.1 dB | −5.7 dB | 23% |

- **つまみの動き**: 包の中で、つまみは 0〜−10 dB の間を動く。0.1 秒での動きは、中央が 0.0〜0.5 dB、9 割が 1.6 dB まで、いちばん大きい所で 4.0 dB
- **切り口の後**: 曲の言葉の帯域は、0.2 秒までに元の大きさ (1 dB 以内) へ戻る (CCCVIII は 3 秒かけて戻した)
- **声の外**: 結んだ曲と CCCVII の曲の差は −93.6 dB (曲は −21.7 dB)。同じ音
- 声の切り分け・置く所・声の音量・広間の響き (声より 10.4 dB 小さい) は、CCCVIII と同じ。声の高さは合わせない (この声は調を持たない)
- **形** (♩=60、1 小節 = 4 秒; CCCVIII と同じ):

| 段落 | 小節 | 始まり | 曲 (CCCVII と同じ) | 声 |
|---|---|---|---|---|
| I. Requiem | 0〜25 | 0:08 | 初めの 2 小節は無音。tablet89 の静かな出だし、0:16 から主題。0:18 から鍵盤 A | 1 包目 0:16〜0:34。2 包目 1:36 から |
| II. Fuga | 25〜40 | 1:39 | tablet89 のフーガ | 2 包目は 1:52 まで |
| III. Requiem | 40〜62 | 2:39 | tablet89 のレクイエム (2 つ目) | 3 包目 2:56〜3:05 |
| IV. Fuga | 62〜78 | 4:10 | tablet89 のフーガ (2 つ目)。5:00 から鍵盤 B | 4 包目 4:16〜4:36 |
| V. Stretto | 78〜89 | 5:10 | tablet89 のストレッタ | 5 包目 5:36〜5:46 |
| VI. Amen | 89〜94 | 5:55 | Amen。6:10〜6:16 は鍵盤だけ | — |
| VII. Lacrimosa | 94〜128 | 6:16 | トラック 18 の全部。7:25 から鍵盤 C | 6 包目 6:56〜7:15。7 包目 8:16 から |
| VIII. Lux aeterna | 128〜213 | 8:32 | トラック 8 の全部 (ゆっくり低く)。10:26 から鍵盤 D、11:55 から E | 7 包目は 8:36 まで。8 包目 9:36〜9:59、9 包目 10:56〜11:17、10 包目 12:16〜12:28、11 包目 13:36〜13:47 |
| IX. In paradisum | 213〜235 | 14:13 | 鍵盤 E だけ。15:24 から 8 秒で消える | 12 包目 14:56〜15:00 (響きは 15:03 まで) |

- 音量の倍率: 声 1.13 (包ごとに元の音量を打ち消す)、響きにだけ送る分 0.125。曲は CCCVII と同じ (テープは 3 つとも 0.33、鍵盤は 0.18)。仕上げの基準 1.0、歪ませない仕上げ (`linear_master`; 山は 0.78 — 4:33 の声の所)
- 測った音量 (できあがった mp4 の音; 段落ごとの平均): I −21.3 / II −20.0 / III −20.9 / IV −20.1 / V −20.1 / VI −24.6 / VII −20.5 / VIII −20.4 / IX −23.2 dB。声のある所 −18.3 dB (包ごとに −19.1〜−17.4)、声の無い所 −21.6 dB。いちばん大きい 1 秒は 1:45 の −14.8 dB (2 包目; 平均より 6.0 dB 上)。全体 mean −20.8 dB、max −2.0 dB (volumedetect)。mp4 は 15 分 47 秒、27.79 MiB (映像 114 kbps・1 秒に 15 コマ、音声 AAC 128 kbps)
- **静かな所**: 初めの音 (9 秒) から終わりの音 (15:33) まで、0.5 秒窓が −45 dB を下回る所は無い。いちばん静かなのは 14:10 の −39.6 dB (CCCVII・CCCVIII と同じ所)。次が 11:42 の −36.9 dB (トラック 8 が休む所)。初めの 2 小節は無音
- **限り**: 確かめは測定だけ (耳では聞いていない)。言葉の帯域の音量を速く動かすので、声の間、曲の中ほどの高さの音が、声に合わせて息をするように聞こえるかもしれない。低い音は下げていないので、トラック 8 の所では、全部の帯域で見ると声と曲がほぼ同じ大きさ。声の質は、前に取り出した時のまま (2 kHz から上は粗い)
- **画面**: CCCVIII と同じ並び (上の段に声の 12 包、その下にテープ 3 段、いちばん下に鍵盤)。曲のつまみの動きは、画面には出ていない
- `compose_tablet309.py` と `bond.py` (録音だけ; 段は 5 つ: 声・tablet89・トラック 18・トラック 8・鍵盤)

```bash
# 声は届いた tablet209_voce_sola.mp3 をそのまま wav にしたもの (src/20261107_209000.wav)。ほかの 8 つは CCCVII と同じもの。synth.py が bond.py を使って、声と曲を結ぶ
python3 analyze_chords.py chords309.json src/20261107_209000.wav src/20261107_089000.wav src/20261107_180000.wav src/20261107_080000.wav src/20261201_054211.wav src/20261201_054655.wav src/20261201_054927.wav src/20261201_055230.wav src/20261201_055401.wav
python3 compose_tablet309.py src chords309.json score_tablet309.json && python3 synth.py score_tablet309.json tablet309.wav && python3 video.py score_tablet309.json tablet309.wav tablet309.mp4
```

## 🎼🪮⛪ Requiem BADA — Tablet Sessions CCCX · Requiem verso, in una scala sola (tablet309 の音階を、G♭ で統合する — 音階の外の音の高さだけを下げる「音階のふるい」, G♭ の長音階 = 変ホ短調, ♩=60, 15 分 47 秒)

届いたもの: 新しい音は無い。依頼は「音階を G♭ で統合してください」。前の曲 (CCCIX: tablet307 と tablet209 の声を結んだもの) の音階をそろえる、と読んだ。音は 9 つ (声、tablet89、トラック 18、トラック 8、12/01 の鍵盤 5 つ)。楽器は何も加えない。235 小節。これは音楽で、薬ではない

**いまの曲で、G♭ の音階の外にあるもの** (測った; 音名ごとのエネルギーの割合):

| 録音 | G♭ の長音階の中 | 外の音 (多い順) |
|---|---|---|
| 鍵盤 A (05:42) | 64.6% | ミ 21%、ド 9%、レ 5% |
| 鍵盤 B (05:46) | 62.9% | ミ 14%、ド 12%、レ 5%、ラ 4% |
| 鍵盤 C (05:49) | 86.1% | ド 6%、ミ 5% |
| 鍵盤 D (05:52) | 74.7% | ド 12%、ミ 9%、レ 3% |
| 鍵盤 E (05:54) | 70.8% | ド 12%、ミ 11%、レ 3% |
| tablet89 (1 半音上げ) | 96.3% | レ 2%、ド 1%、ミ 1% |
| トラック 18 (1 半音上げ) | 86.0% | ド 5%、レ 4%、ラ 2% |
| トラック 8 (6 半音下げ) | 93.5% | ド 2%、ミ 2%、ラ 2% |
| 声 (乾いた声) | 60.2% | どの音名にも同じくらい散らばる |

- 鍵盤は、G♭ を中心にした黒い鍵盤の曲。そこへ、ド・レ・ミ (G♭ から始まる全音音階の上の 3 つ) が混ざる
- テープの外の音は、短調の導音 (レ) など
- 鍵盤とテープは、同じ G♭ でも 4 つ目の音が違っていた: 鍵盤はド (全体の 10%; シは 2%)、テープは変ハ = シ (8〜10%; ドは 1〜5%)
- CCCVII の表は、鍵盤を「黒い鍵盤とド・ファ」(D♭ の長音階) で数えていた。G♭ の長音階で数え直すと、ドは外になる。上の表が、G♭ の長音階で数えた値

**読み方** (こちらの判断):

- **「G♭ の音階」**: G♭ の長音階の 7 つの音 (G♭ A♭ B♭ C♭ D♭ E♭ F)。変ホ短調と同じ 7 つ。CCCVII でテープを移した先と同じ
- **「統合」**: 曲の中の音を、この 7 つにそろえる。音の高さは変えない (鍵盤は速さも高さもそのまま、という決まり)。その代わりに、音階の外の音を小さくする
- **声**: 話し声は調を持たない。音階を付けると別の声になるので、乾いた声は作り換えない。声の広間の響きだけ、同じふるいを通す
- ほかは CCCIX と同じ (声の 12 包、声と曲を 4 対 1 で結ぶ `bond.py`)

**音階のふるい** (`scala.py`; `synth.py` が、楽譜の meta に scale がある時だけ使う):

- 音階の外の 5 つの音名 (ド・レ・ミ・ソ・ラ) の、ミ1 (41 Hz) からド7 (2093 Hz) までの 29 の高さを下げる
- それぞれの高さの ±30 セントを 18 dB 下げる。±60 セントより外は、そのまま (間はなめらか)。音階の中の 7 つの音の高さでは 0.0 dB (確かめた: どのオクターブでも ±0.1 dB)
- 音の高さも速さも変えない。位相は最小位相 (音より前に響きが出ない)
- 掛ける所: テープ 3 つと鍵盤 5 つ (残響の前)、声の広間の響き。乾いた声には掛けない
- 録音の調律を確かめた: 8 つとも、標準の高さから 5 セントまで (トラック 18 だけ、所によって −6〜+14 セント)。ふるいの幅 (±30 セント) に収まる
- **時間の形** (正弦波で測った): ふるいは、高さを見分けるのに時間がかかる。外の音 (ミ 330 Hz) は、鳴り始めの 0.05 秒が −10 dB、次の 0.05 秒が −15 dB、0.15 秒から −18 dB。低い音ほど遅い (ド 65 Hz は 0.15 秒から)。中の音は、鳴り始めの 0.05 秒だけ 3 dB やわらぎ、その後は 0 dB
- `synth.py` に足したのは、残響の前の 1 か所 (meta に scale が無い曲は、前と同じ道)。CCCVII と CCCIX を書き出し直して、変える前の音と 1 バイトも違わない事を確かめた

**結果** (測った):

| | 前 (CCCIX) | 後 (CCCX) |
|---|---|---|
| 曲 (テープと鍵盤の和) の、音階の中の割合 | 93.5% | 99.9% |
| テープの和 / 鍵盤の和 | — | 99.8% / 99.6% |
| 鍵盤だけの終わり (14:13 から) | 84.8% | 99.8% |
| 鍵盤 A / B / C / D / E (録音ごと) | 64.6 / 62.9 / 86.1 / 74.7 / 70.8% | 98.7 / 98.9 / 99.7 / 99.4 / 99.0% |
| tablet89 / トラック 18 / トラック 8 (録音ごと) | 96.3 / 86.0 / 93.5% | 100.0 / 94.4 / 98.9% |
| 声の広間の響き | 56.7% | 98.9% |
| 乾いた声 | 60.2% | 60.2% (そのまま) |
| 全部 (声も入れて) | 84.1% | 88.8% |
| 濁りの指数 (テープの全部 × 鍵盤の全部) | 0.27 | 0.20 (tablet89 0.20 / トラック 18 0.21 / トラック 8 0.19) |
| 8 秒ごとの指数: 中央 / 0.30 を超える窓 / 0.34 を超える窓 / 0.40 を超える窓 | 0.27 / 53 / 26 / 5 | 0.19 / 9 / 1 / 0 |
| 鍵盤が息をひそめる所 | 39 か所、4 分 19 秒 | 11 か所、42 秒 |

- トラック 18 が 94.4% に留まるのは、測り方による: この録音は所によって調律が +14 セントまでずれていて、となりの音の端が外の音名に数えられる。ふるいの後に外の音名の高さに残るエネルギーを直に測ると、1.7% (前は 26%; 20〜44 秒の所)
- **残ったエネルギー** (ふるいの後 ÷ 前): tablet89 93.4%、トラック 18 83.8%、トラック 8 90.9%。鍵盤は A 63.1%、B 62.6%、C 85.1%、D 75.0%、E 70.9%
- **鍵盤が息をひそめる所**: ふるいを掛けた鍵盤とテープを、CCCVII と同じやり方で 2 秒ごとに比べ直した (濁りの指数が 0.40 以上の所; 2 秒だけの軽い所は除く)。残ったのは、音階の中の音どうしが 2 度でぶつかる所

| 録音 | CCCVII | CCCX | 息をひそめる所 (録音の秒) |
|---|---|---|---|
| A | 15 か所、94 秒 | 5 か所、20 秒 | 60〜64、82〜86、100〜102、146〜150、168〜174 |
| B | 9 か所、50 秒 | 無い | — |
| C | 4 か所、33 秒 | 2 か所、6 秒 | 16〜20、66〜68 |
| D | 6 か所、24 秒 | 3 か所、8 秒 | 6〜8、20〜24、34〜36 |
| E | 5 か所、58 秒 | 1 か所、8 秒 | 18〜26 |

- **音量** (段の音): テープ −22.6 dB、鍵盤 −29.0 dB (テープより 6.4 dB 小さい; CCCVII は、息をひそめる所も入れて 6.9 dB)。曲の全体は −21.9 dB (ふるいの前より 0.3 dB 小さい)。鍵盤だけの終わりは −23.9 dB (前は −23.3 dB)
- **トラック 8 の終わり**: 14:05〜14:11 は、鍵盤が音階の外の音 (ド・レ・ミ) を弾いている所で、ふるいを掛けると鍵盤がほとんど消える (初めの書き出しでは、14:10 に −45.2 dB の 0.5 秒窓が 1 つ出来た)。それで、トラック 8 の終わりの和音を持ち上げた (元の 232 秒から 4 秒かけて、0.8 倍から 1.5 倍へ)。消え際のフェードは 4 秒から 2 秒に縮めた。テープの消えていく和音が、鍵盤の戻りまでをつなぐ
- **声の広間の響き**: ふるいを通ると 2.3 dB 小さくなるので、送る量を 0.125 から 0.163 に増やした。できた響きは −29.9〜−31.2 dB (声より 10 dB ほど小さい; CCCIX と同じ)
- **声と曲の結び** (CCCIX と同じ決まり; ふるいを掛けた曲に対して): 声と曲の差 (言葉の帯域) は、包ごとに 6.1〜9.7 dB (平均 7.2 dB)。4 秒ごとに見ていちばん小さい所は 5.5 dB。1 秒ごとの差の 10〜90% は 5.0〜9.3 dB (幅 4.3 dB)。3 dB を下回る秒は 175 秒のうち 4 秒。声の動きと曲の動きの相関は 0.64。声の間の曲の下がり方は、全部の帯域で 2.5 dB。CCCIX (7.1 dB・5.4 dB・幅 4.2 dB・4 秒・0.71・2.6 dB) とほぼ同じ
- **形**: 段落・声の置き所は CCCIX と同じ (I. Requiem 〜 IX. In paradisum; 声の 12 包は 4 小節から 20 小節ごと)
- 音量の倍率: 声 1.13、響きにだけ送る分 0.163。テープは 3 つとも 0.33、鍵盤は 0.18 (CCCVII と同じ; ふるいの分は足していない: 音階の中の音は、CCCVII と同じ大きさ)。仕上げの基準 1.0、歪ませない仕上げ (`linear_master`; 山は 0.77 — 3:01 の声の所)
- 測った音量 (できあがった mp4 の音; 段落ごとの平均): I −21.4 / II −20.2 / III −21.2 / IV −20.3 / V −20.1 / VI −24.9 / VII −20.8 / VIII −20.6 / IX −23.7 dB。声のある所 −18.4 dB (包ごとに −19.1〜−17.6)、声の無い所 −21.9 dB。いちばん大きい 1 秒は 1:45 の −14.8 dB (2 包目; 平均より 6.1 dB 上)。全体 mean −21.1 dB、max −2.3 dB (volumedetect)。mp4 は 15 分 47 秒、27.75 MiB (映像 114 kbps・1 秒に 15 コマ、音声 AAC 128 kbps)
- **静かな所**: 初めの音 (9 秒) から終わりの音 (15:33) まで、0.5 秒窓が −45 dB を下回る所は無い。いちばん静かなのは 14:10 の −42.2 dB (トラック 8 が消えて、鍵盤が戻るまでの所; CCCIX では −39.6 dB)。初めの 2 小節は無音
- **限り**:
  - 鍵盤の旋律から、ド・レ・ミが小さくなる。弾いた音のうち、エネルギーで 15〜37% にあたる。全音音階の響きは消えて、黒い鍵盤とファ・シの響きが残る
  - テープの導音 (レ) も小さくなるので、短調の終止は、導音の無い形に聞こえる
  - 外の音は、鳴り始めの 0.1 秒ほどが残る。どの音も、鳴り始めの 0.05 秒が 3 dB やわらぐ
  - 乾いた声は、調を持たないまま
  - 確かめは測定だけ (耳では聞いていない)
- **画面**: CCCIX と同じ並び (上の段に声の 12 包、その下にテープ 3 段、いちばん下に鍵盤)。波形は、ふるいを掛ける前の音量で描いている
- `compose_tablet310.py` と `scala.py` (と `bond.py`)。録音だけ; 段は 5 つ

```bash
# 録音は CCCIX と同じ 9 つ。synth.py が、scala.py (音階のふるい) と bond.py (声と曲の結び) を使う
python3 analyze_chords.py chords310.json src/20261107_209000.wav src/20261107_089000.wav src/20261107_180000.wav src/20261107_080000.wav src/20261201_054211.wav src/20261201_054655.wav src/20261201_054927.wav src/20261201_055230.wav src/20261201_055401.wav
python3 compose_tablet310.py src chords310.json score_tablet310.json && python3 synth.py score_tablet310.json tablet310.wav && python3 video.py score_tablet310.json tablet310.wav tablet310.mp4
```

## ⚖️🎹📼 Requiem BADA — Tablet Sessions CCCXI · Requiem in due scale (トラック 14 を G♭ の音階に、トラック 8 を A♯ の音階にふるって、11/29 の 2 つの鍵盤に 4 対 1 で調合する, G♭ の長音階 → A♯ の短音階, ♩=60, 7 分 27 秒)

届いたもの: `14 トラック 14.wma`・`08 トラック 8.wma`・`tablet304.mp4`。トラック 8 と tablet304 は、前のものと同じファイル。トラック 14 は、CCXXIX・CCXXXI で使った曲 (08・16・18 と同じ CD; 嬰ハ短調、3 分 44 秒)。依頼は「薬の調合みたいに、曲を、G♭とA♯の音階で作ってください」。音は 4 つ (11/29 の鍵盤の録音 C・D、トラック 14、トラック 8)。楽器は何も加えない。110 小節。これは音楽で、薬ではない

**読み方** (こちらの判断):

- **材料**: tablet304 (CCCIV) の骨組みと、その 2 つの鍵盤 (速さも高さも音量もそのまま)。裏のテープは、届いた 2 つ。CCCIV で前半の裏にいたトラック 18 は、今回は届いていないので使わない。その場所にトラック 14 が入る
- **「G♭ と A♯ の音階で」**: 前半 (鍵盤 C) の裏を G♭ の長音階、後半 (鍵盤 D) の裏を A♯ の短音階にする。2 つの音階は、7 つの音のうち 6 つが同じ。違うのは 1 つだけ: G♭ の音階のシ (C♭) と、A♯ の音階のド
- **「薬の調合みたいに」**: 量る、ふるう、決まった比で混ぜる、確かめる、の 4 つ。比は CCCIX (声と曲を結ぶ) と同じ 4 対 1 を、今回は鍵盤とテープに使う

**1. 量る** (音名ごとのエネルギーの割合。テープは、何半音移すと音階に入るかを −6〜+6 の全部で測った):

| 材料 | 元の調 | 選んだ移し方 (テープのように、速さごと) | その音階の中 | ほかの候補 |
|---|---|---|---|---|
| トラック 14 | 嬰ハ短調 | 2 半音上げる (1.12 倍速) → G♭ の長音階 | 77.4% | 3 半音下げると A♯ の短音階 (77%)。5 半音下げると G♭ (71%) |
| トラック 8 | イ短調 | 1 半音上げる (1.06 倍速) → A♯ の短音階 | 93.5% | 6 半音下げると G♭ の長音階 (93%) |
| 鍵盤 C (09:17) | — | そのまま | G♭ に 85.4%、A♯ に 89.9% | — |
| 鍵盤 D (09:20) | — | そのまま | G♭ に 85.0%、A♯ に 91.7% | — |

- 速さの変わり方が小さい組を選んだ: トラック 14 が G♭、トラック 8 が A♯ (トラック 8 は CCCIV と同じ)
- 鍵盤は、どちらの音階にも 85〜92% 入る。ドを弾くので (7〜8%; シは 1〜2%)、A♯ の音階の方に少し近い

**2. ふるう** (`scala.py` = CCCX の音階のふるいを、移す前の wav に掛ける。音階の外の音の高さだけを 18 dB 下げる):

| テープ | 下げる音名 (元の高さで) | 残るエネルギー | 音階の中 (前 → 後; できた段の音で) |
|---|---|---|---|
| トラック 14 | ド・レ・ファ・ソ・シ♭ (2 半音上げると、G♭ の長音階の外になる 5 つ) | 78.5% | 77.4% → 99.8% |
| トラック 14 (白い鍵盤の所用) | 上の 5 つと、ラ | 71.6% | 白い鍵盤の 7 つの音の中に 99.8% |
| トラック 8 | 黒い鍵盤の 5 つ (1 半音上げると、A♯ の短音階の外になる) | 91.0% | 93.5% → 99.8% |

- 鍵盤はふるわない (CCCX では鍵盤にも掛けた)。鍵盤が白い鍵盤へ行く所 = 懐かしさの出ている所を、そのまま残すため
- CCCX は、曲の全体に 1 つのふるいを掛けた。今回は、テープごとに違うふるいを、移す前に掛ける。`synth.py` は変えていない
- ふるった後のテープで、2 つの音階を分ける 1 音: トラック 14 (2 半音上) はシが 9%・ドが 0%。トラック 8 (1 半音上) はドが 9%・シが 0%

**3. 決まった比で混ぜる** (鍵盤 4 に対してテープ 1。エネルギーの比 = 6.0 dB):

- テープが鍵盤と一緒に鳴る所を、約 8 秒の窓 33 個に分ける (トラック 14 に 14 個、トラック 8 に 19 個)
- 段ごとに書き出して (響きも入った音)、窓ごとに鍵盤とテープを量り、テープのつまみを決める。入りと消えの所は量らない。3 回くり返して合わせた
- 決まったつまみ (基準からの幅): トラック 14 は −8.4〜+5.4 dB、トラック 8 は −11.2〜+4.6 dB。窓の境目では、2.5 秒かけて動かす
- テープだけになる所 (つなぎ目と終わり) は、鍵盤の平均より 3 dB 小さくした (CCCIV の終わりと同じくらい)
- 鍵盤が短くミとドへ行く所 (1:10〜1:16) は、量らずに、つまみを 5 分の 1 にした (鍵盤より 12.4 dB 小さい = 息をひそめる)
- つまみの値は `compose_tablet311.py` の KN14・KN8 に書いてある (量った結果)

**置き方** (元の録音どうしで、濁りの指数を測って決めた):

- **トラック 14 の頭**: 0.5 秒ずつ動かして測った。C の録音より 4.0 秒早く回り始める位置で、黒い鍵盤の所の指数がいちばん小さい (0.24; 8 秒ごとの最大 0.33)。この位置だと、テープのいちばん大きい所 (元の 196 秒) が、鍵盤が切れる直前に来る。鍵盤が切れた 13.6 秒後に、テープの最後の和音が鳴る
- **白い鍵盤の所** (1:43〜1:54): CCCIV と同じに、同じテープを半音だけ下げて回す。G♭ の長音階を半音下げると、ヘ長調 (白い鍵盤とシ♭)。鍵盤はそこでシを弾く (30%)。だから、シ♭ になる音 (元のラ) も抜いたテープを使う。指数は 0.35 → 0.28
- **息をひそめる所**: 鍵盤がミの和音へ行く所 2 つ (0:38〜0:56、2:15〜2:46)。CCCIV と同じ場所で、始まりを 2 秒と 1.5 秒早めた (テープのシ = C♭ が、鍵盤のドとぶつかる手前まで)
- **つなぎ目**: C が 2:58 に切れる。トラック 14 は自分の終わりまで鳴る。最後の和音 (3:11; E♭・G♭・B♭) の 1.6 秒後、その余韻の中で、D が同じ B♭ (= A♯) から始まる (3:13)。CCCIV より 9.5 秒遅い
- **後半**: CCCIV と同じ置き方 (トラック 8 の頭は D の 12.0 秒。白い鍵盤の旋律 3 つでは、元の高さ = イ短調 = 白い鍵盤だけ)。ふるいの後の指数は、黒い鍵盤の所 0.25、旋律 0.18・0.22・0.23

**形**:

| 段 | 小節 | 時刻 | 中身 |
|---|---|---|---|
| I. Introitus | 0〜 | 0:00 | 初めの 2 小節は無音。0:08 から鍵盤 C だけ |
| II. In Sol bemolle | 4〜 | 0:16 | 0:17 からトラック 14 (2 半音上げて、G♭ の音階)。0:38〜0:56 は鍵盤だけ |
| III. Lux | 26〜 | 1:44 | 白い鍵盤の所。テープは半音下、シ♭ 抜き |
| IV. In Sol bemolle | 29〜 | 1:56 | 黒い鍵盤へ戻る。2:15〜2:46 は鍵盤だけ。2:58 に鍵盤が切れる |
| V. Mi bemolle | 45〜 | 3:00 | トラック 14 だけ。最後の和音 3:11。D が 3:13 に A♯ から |
| VI. In La diesis | 51〜 | 3:24 | 3:25 からトラック 8 (1 半音上げて、A♯ の音階)。白い鍵盤の旋律 1 (4:06) |
| VII. Lux aeterna | 72〜 | 4:48 | 白い鍵盤の旋律 2 (4:49〜5:14)。トラック 8 は元の高さ |
| VIII. In La diesis | 79〜 | 5:16 | 5:19 に裏が戻る。旋律 3 (5:46)。終わりのミの和音 (6:17) は鍵盤だけ |
| IX. In paradisum | 96〜 | 6:24 | トラック 8 だけ。7:08 に消える |

**4. 確かめる** (測った。CCCIV = tablet304 の段も書き出し直して、同じ物差しで):

| | CCCIV (tablet304) | CCCXI |
|---|---|---|
| 鍵盤 − テープ (テープが聞こえる所を 8 秒ごとに): 中央 | 5.6 dB | 6.0 dB |
| その 10%〜90% の幅 | 5.7 dB (2.7〜8.4) | 1.9 dB (4.9〜6.8) |
| いちばん小さい / いちばん大きい | 1.8 / 13.6 dB | 4.7 / 8.1 dB |
| 区間ごと (12 個と 13 個) | 2.0〜7.6 dB | どれも 6.0 dB |
| 量った窓 33 個 | — | 5.98〜6.01 dB |
| テープの、音階の中の割合 (前半 / 後半) | 86% / 93% | 99.8% / 99.8% |
| 濁りの指数 (前半のテープ × C / 後半のテープ × D) | 0.25 / 0.24 | 0.22 / 0.23 |
| 8 秒ごとの指数: 中央 / 0.30 を超える窓 / 0.34 を超える窓 | 0.25 / 14 / 2 | 0.23 / 11 / 0 |
| 長さ / 平均 / 山 | 7:15 / −22.8 / −5.8 dB | 7:27 / −23.0 / −6.0 dB |

- 4 秒ごとに切ると、比の幅は広がる (CCCXI: 10%〜90% が 4.6〜7.4 dB、いちばん小さい 2.0、いちばん大きい 13.2)。窓の中では、鍵盤もテープも自分の強弱で動く
- 白い鍵盤の所の指数: C の所 0.28、D の旋律 1・2・3 が 0.19・0.23・0.23
- 4:24 からの 4 秒は指数 0.40: 鍵盤の G♭ とテープのファ。どちらも A♯ の音階の中の隣り合う音で、ふるいでは消えない。CCCIV と同じ所
- 前半の曲の全体は、G♭ の長音階の中に 88%、A♯ の短音階の中に 91%。鍵盤がドを弾くため。「前半が G♭」を決めているのは、テープのシ
- 段ごとの音量: 鍵盤だけの出だし −30 dB、前半 −22.4 dB (鍵盤 −23.0、テープ −30.7)、つなぎ目のテープだけ −25.8 dB、後半 −22.3 dB (鍵盤 −23.1、テープ −29.6)、終わりのテープだけ −26.3 → −29.0 dB
- いちばん大きい 1 秒は 1:46 の −17.7 dB (平均より 5.1 dB 上)。−45 dB 未満の 0.5 秒窓は、初めの音から終わりの音 (7:08) まで 0 個。いちばん静かな所は 0:52 の −36.3 dB (鍵盤だけの所)
- 耳では確かめていない (測定だけ)

- `compose_tablet311.py` (compose_tablet304 から。wav は 5 つ: 11/29 の録音 2 つ = `soften282.py` を通したもの、`python scala.py <トラック 14> 20261107_140000.wav 0,2,5,7,10 18`、`python scala.py <トラック 14> 20261107_140001.wav 0,2,5,7,9,10 18`、`python scala.py <トラック 8> 20261107_080001.wav 1,3,6,8,10 18`)
- mp4 は 960×540、27.6 MiB (映像 400k)

## ⚖️📼🎹 Requiem BADA — Tablet Sessions CCCXII · Requiem verso, in due scale (トラック 16 を G♭ の音階に、トラック 8 を A♯ の音階にふるって、12/01 の鍵盤に 4 対 1 で調合する — G♭ → A♯ → G♭ の 3 部, ♩=60, 15 分 27 秒)

届いたもの: `16 トラック 16.wma`・`08 トラック 8.wma`・`tablet307.mp4`。トラック 8 と tablet307 は、前のものと同じファイル。トラック 16 は、CCXXVIII・CCXXX で使った曲 (08・14・18 と同じ CD; ハ短調、5 分 3 秒)。依頼は「薬の調合みたいに、曲を、G♭とA♯の音階で作ってください」。CCCXI と同じ言葉で、材料が違う。CCCXI を作っている間に届いたので、別の曲として作った。音は 7 つ (12/01 の鍵盤の録音 5 つ、トラック 16、トラック 8)。楽器は何も加えない。230 小節。これは音楽で、薬ではない

**読み方** (こちらの判断。CCCXI と同じ考え方):

- **材料**: tablet307 (CCCVII) の骨組みと、その鍵盤。テープが表、12/01 の鍵盤 5 つが土台。鍵盤は録った順に、速さも高さもそのまま。表のテープは、届いた 2 つ。tablet307 で表にいた tablet89 とトラック 18 は、今回は届いていないので使わない
- **「G♭ と A♯ の音階で」**: トラック 16 を G♭ の長音階、トラック 8 を A♯ の短音階にする (CCCXI と同じ割り当て: 新しいトラックが G♭、トラック 8 が A♯)。逆の組も測って、濁りの小さい方を選んだ (下の表)
- **形**: G♭ → A♯ → G♭ の 3 部。トラック 16 を 2 回使う (初めと終わり)。その間と前後の 4 か所は、鍵盤だけ
- **「薬の調合みたいに」**: 量る、ふるう、決まった比で混ぜる、確かめる (CCCXI と同じ)。tablet307 はテープが表なので、比は逆向き: テープ 4 に対して鍵盤 1

**1. 量る** (音名ごとのエネルギーの割合):

| 材料 | 元の調 | 選んだ移し方 | その音階の中 | ほかの候補 |
|---|---|---|---|---|
| トラック 16 | ハ短調 | 3 半音上げる (1.19 倍速) → G♭ の長音階 | 79% | 2 半音下げると A♯ の短音階 (79%) |
| トラック 8 | イ短調 | 1 半音上げる (1.06 倍速) → A♯ の短音階 | 93.5% | 6 半音下げると G♭ の長音階 (93%; tablet307 の移し方) |
| 鍵盤 A / B / C / D / E | — | そのまま | G♭ に 65 / 63 / 86 / 75 / 71%、A♯ に 72 / 71 / 92 / 84 / 80% | — |

- 12/01 の鍵盤は G♭ が中心 (いちばん多い音が G♭ で 23〜30%)。音階の外のミ・レ・ドも多く弾く (A はミが 21%)

**どちらのトラックを、どちらの音階にするか** (書き出す前に、ふるいに通したテープと、同じ音階のふるいに通した鍵盤の録音どうしで、位置を動かして測った。8 秒ごとの濁りの指数):

| 組 | 区間 | 指数 | 0.34 を超える窓 |
|---|---|---|---|
| 今回: トラック 16 を G♭ (+3) | 鍵盤 A・B の上 | 0.22 | 62 個のうち 2 個 |
| 今回: トラック 8 を A♯ (+1) | 鍵盤 B・C の上 | 0.24 | 55 個のうち 1 個 |
| 今回: トラック 16 を G♭ (+3)、2 回目 | 鍵盤 D・E の上 | 0.22 | 62 個のうち 4 個 |
| 逆: トラック 16 を A♯ (−2) | 鍵盤 A・B の上 | 0.27〜0.29 | 83 個のうち 14〜20 個 |
| 逆: トラック 8 を G♭ (−6; tablet307 の位置) | 鍵盤 C・D・E の上 | 0.21 | 84 個のうち 5 個 |

- A♯ の短音階のトラック 16 は、ファを多く鳴らす。鍵盤の中心の G♭ と半音でぶつかる。だから、トラック 16 は G♭ にした
- トラック 8 を G♭ (6 半音下げ) にすると、どちらも G♭ になって、A♯ が無くなる。だから、トラック 8 は A♯ (1 半音上げ) にした

**2. ふるう** (`scala.py`。音階の外の音の高さだけを 18 dB 下げる):

| 録音 | ふるい | 残るエネルギー | 使う所 |
|---|---|---|---|
| トラック 16 | 元の高さでレ♭・ミ・ソ♭・ラ・シ (3 半音上げると G♭ の長音階の外) | 77.0% | II・VI |
| トラック 8 | 元の高さで黒い鍵盤の 5 つ (CCCXI と同じ wav) | 91.0% | IV |
| 鍵盤 A / B / D / E | G♭ の長音階 (外 = ド・レ・ミ・ソ・ラ) | 63 / 63 / 75 / 71% | II・VI の土台 |
| 鍵盤 B / C | A♯ の短音階 (外 = レ・ミ・ソ・ラ・シ) | 70 / 91% | IV の土台 |

- テープと混ぜる所だけ、鍵盤も、その所の音階のふるいに通したものを使う (CCCX と同じ)。そのまま混ぜると、ぶつかる時間が長い: 録音のままの鍵盤 A・B と A♯ のトラック 16 を比べると、2 秒ごとの指数が 0.40 以上の時間が、340 秒のうち 104〜178 秒
- 鍵盤だけの 4 か所は、録音のまま (ふるわない)。録音のままと、ふるいに通したものは、境目をまたいで 2.5 秒で入れ替える
- CCCXI では鍵盤をふるわなかった (11/29 の鍵盤は、音階の外へ行く所が少なく、そこではテープが息をひそめた)。今回はテープが表なので、鍵盤の方を合わせる

**3. 決まった比で混ぜる** (テープ 4 に対して鍵盤 1。エネルギーの比 = 6.0 dB):

- テープと鍵盤が一緒に鳴る所を、約 8 秒の窓 91 個に分ける。段ごとに書き出して、窓ごとにテープと鍵盤を量り、鍵盤のつまみを決める (CCCXI ではテープのつまみ。今回は、表のテープを動かさずに、土台の鍵盤を合わせる)
- つまみを動かす幅は −12〜+6 dB に限った。鍵盤がほとんど鳴っていない窓 (7 個) は +6 dB で止まり、テープがごく小さい窓 (3 個) は −12 dB で止まる
- 息をひそめる窓 7 個: ふるいの後も、音階の中の隣り合う音 (鍵盤のシ = C♭ とテープのシ♭、鍵盤のファとテープの G♭) が 4 秒より長くぶつかる所。量った量の半分にした (テープより 10〜13 dB 小さい)。1:12〜1:28、5:01〜5:17、11:43〜11:59、12:56〜13:04
- 鍵盤だけになる 4 か所は、テープの平均より 3 dB 小さくした (CCCXI の「テープだけの所」と同じ決まり)
- テープのつまみは、tablet307 と同じに、大きい所と小さい所だけをならす (トラック 16 の静かな出だしを +8 dB、終わりの盛り上がりを −3〜−6 dB。トラック 8 の出だしを +3.5 dB、後半を −2 dB)
- つまみの値は `compose_tablet312.py` の KN に書いてある (量った結果)

**形** (tablet307 より 14.5 秒早く始まる: 鍵盤 A の最初の音が 2 小節に鳴る):

| 段 | 小節 | 時刻 | 中身 |
|---|---|---|---|
| I. Introitus | 0〜 | 0:00 | 初めの 2 小節は無音。0:08 から鍵盤 A (05:42) だけ、録音のまま |
| II. In Sol bemolle | 16〜 | 1:04 | トラック 16 (3 半音上げて、G♭ の音階) が表に。鍵盤 A、4:45 から鍵盤 B (05:46) が土台 |
| III. Interludium | 79〜 | 5:17 | 鍵盤 B だけ、録音のまま (64 秒) |
| IV. In La diesis | 95〜 | 6:21 | トラック 8 (1 半音上げて、A♯ の音階) が表に。鍵盤 B、7:10 から鍵盤 C (05:49) が土台 |
| V. Interludium | 152〜 | 10:08 | 鍵盤 C の終わりと、鍵盤 D (05:52) だけ (36 秒) |
| VI. In Sol bemolle | 161〜 | 10:44 | トラック 16 をもう一度。鍵盤 D、11:35 から鍵盤 E (05:54) が土台 |
| VII. In paradisum | 224〜 | 14:57 | 鍵盤 E だけ、録音のまま。15:13 に消える |

- 鍵盤 D の録音は、初めの 6.5 秒が無音。tablet307 ではテープが重なっていたが、今回は鍵盤だけの所に当たる。静かな穴になるので、D と E と 2 回目のトラック 16 を 5.5 秒前へ寄せた (C が切れた 1 秒後に、D の最初の音)

**4. 確かめる** (測った):

| | 値 |
|---|---|
| 量った窓 84 個のうち、テープ − 鍵盤が 6.0 ± 0.1 dB の窓 | 74 個 (残りの 10 個は、つまみが止まった窓: 5.1〜13.3 dB) |
| 決まった格子で 8 秒ごと (テープの 3 つの区間; 87 個) | 中央 6.3 dB、10%〜90% が 4.9〜8.7 dB |
| テープの音量 (3 つの区間) | −22.3 / −22.4 / −22.3 dB |
| テープと混ぜる所の鍵盤 | −28.9 / −28.3 / −28.7 dB |
| 鍵盤だけの 4 か所 | −25.3〜−25.9 dB |
| 音階の中の割合 (II / IV / VI の曲の全部) | G♭ に 100.0% / A♯ に 99.8% / G♭ に 100.0% |
| 鍵盤だけの所 (録音のまま) | G♭ に 54%、A♯ に 69% (ミ 19%、ド 18%) |
| 濁りの指数 (II / IV / VI) | 0.22 / 0.25 / 0.22 |
| 8 秒ごとの指数 (鍵盤が聞こえる 175 個): 中央 / 0.30 を超える窓 / 0.34 を超える窓 / 0.40 を超える窓 | 0.23 / 21 / 10 / 1 |
| 長さ / 平均 / 山 | 15:27 / −22.1 / −3.6 dB |

- 比べるもの: tablet307 (CCCVII) の指数は 0.27、鍵盤もテープも 1 つのふるいに通した CCCX は 0.20。今回は、その間
- 0.34 を超える 10 個の窓では、鍵盤はテープより 6〜14 dB 小さい。いちばん大きいのは 12:56 からの 8 秒 (0.40): テープが C♭ の和音、鍵盤がファを弾く所。ここは息をひそめる窓にしてある
- 4 秒ごとに切ると、比の幅は広がる (10%〜90% が 4.1〜11.4 dB)。窓の中では、テープも鍵盤も自分の強弱で動く
- いちばん大きい 1 秒は 13:10 の −16.7 dB (平均より 5.2 dB 上)。−45 dB 未満の 0.5 秒窓は、初めの音から終わりの音 (15:13) まで 0 個。いちばん静かな所は 8:28 の −41.4 dB (トラック 8 が自分で休む所)
- 耳では確かめていない (測定だけ)

- `compose_tablet312.py` (compose_tablet307 と compose_tablet311 から。wav の作り方は、ファイルの初めに書いてある)
- mp4 は 960×540、15 コマ/秒、27.4 MiB (映像 121k)

## 📼🔝🎹 Requiem BADA — Tablet Sessions CCCXIII · La traccia 14, in due scale (tablet311 のトラック 14 を全面に — 表のテープにして、初めから終わりまで 2 回まわす, G♭ の長音階 → A♯ の短音階, ♩=60, 8 分 15 秒)

届いたもの: 新しい音は無い。依頼は「tablet311のトラック14を全面にしてください」。音は 3 つ (トラック 14、11/29 の鍵盤の録音 C・D)。楽器は何も加えない。122 小節。これは音楽で、薬ではない

**読み方** (こちらの判断):

- **「全面に」**: 前に出して、曲の全体に鳴らす (「全面に出す」)。前に出すだけ、または、全体に鳴らすだけ、とも読める。両方にした
- CCCXI (tablet311) のトラック 14 は、裏 (鍵盤 4 に対して 1) で、前半だけ。鍵盤がミの和音へ行く所では止まっていた。鳴っていたのは、7 分 27 秒のうち 131 秒
- 今回は、トラック 14 が表 (テープ 4 に対して鍵盤 1)。止まらずに 2 回まわる。鳴るのは 477 秒のうち 453 秒
- **2 つの音階はそのまま**: 1 回目は 2 半音上げて G♭ の長音階、2 回目は 3 半音下げて A♯ の短音階。トラック 14 は嬰ハ短調なので、同じふるいを通したテープが、どちらの音階にも入る
- **トラック 8**: CCCXI の後半にいたトラック 8 は、場所をトラック 14 に譲る (使わない)
- **鍵盤**: 土台になる。速さも高さもそのまま。テープが止まらないので、テープと混ぜる所では、鍵盤を同じ音階のふるいに通したものにする (CCCXII と同じ)。鍵盤 C のミとド、鍵盤 D のミが 18 dB 下がる
- **白い鍵盤の所は、録音のまま** (C に 1 つ、D に旋律が 3 つ): CCCIV・CCCXI と同じに、テープの方が半音だけ下がる。1 回目は +1 でシ♭ も抜いたテープ。2 回目は −4 で、白い鍵盤だけの音階になる

**置き方** (ふるいに通した録音どうしで、0.5 秒ずつ動かして測った):

| | テープの頭 | 濁りの指数 | 8 秒ごとで 0.34 を超える窓 |
|---|---|---|---|
| 1 回目 (+2 = G♭) × 鍵盤 C | C の −4.0 秒 (CCCXI と同じ) | 0.25 | 41 個のうち 0 個 |
| 2 回目 (−3 = A♯) × 鍵盤 D | D の 20.5 秒 | 0.24 | 42 個のうち 3 個 |

- テープが先に始まる (2 小節 = 0:08)。8.7 秒後に鍵盤 C
- C が切れた後 (3:07)、テープは自分の終わりまで鳴る。最後の和音 (3:20; E♭・G♭・B♭) の 1.6 秒後に、鍵盤 D が同じ B♭ (= A♯) から始まる (CCCXI と同じつなぎ目)
- D の出だしの 17 秒は鍵盤だけ (録音のまま)。D のミが消えた所 (3:39) から、2 回目のテープ
- D が終わった後 (6:32)、テープだけが残って、自分の終わり方で消える (最後の和音は 7:57)

**形**:

| 段 | 小節 | 時刻 | 中身 |
|---|---|---|---|
| I. Introitus | 0〜 | 0:00 | 初めの 2 小節は無音。0:08 からトラック 14 だけ (2 半音上げて、G♭ の音階) |
| II. In Sol bemolle | 4〜 | 0:16 | 0:17 から鍵盤 C が土台に (G♭ のふるいを通して) |
| III. Lux | 27〜 | 1:48 | 1:51〜2:02、白い鍵盤の所。鍵盤は録音のまま、テープが半音下がる |
| IV. In Sol bemolle | 30〜 | 2:00 | 黒い鍵盤へ戻る。テープは止まらない。3:07 に鍵盤が切れる |
| V. Mi bemolle | 46〜 | 3:04 | トラック 14 だけ。最後の和音 3:20。鍵盤 D が 3:22 に A♯ から |
| VI. In La diesis | 54〜 | 3:36 | 3:39 から、トラック 14 をもう一度 (3 半音下げて、A♯ の音階)。白い鍵盤の旋律 1 (4:14) |
| VII. Lux aeterna | 74〜 | 4:56 | 白い鍵盤の旋律 2 (4:57〜5:23)。初めの 7 秒はテープが休んで、小さな旋律だけ |
| VIII. In La diesis | 80〜 | 5:20 | 黒い鍵盤へ戻る。旋律 3 (5:54)。6:32 に鍵盤が終わる |
| IX. In paradisum | 98〜 | 6:32 | トラック 14 だけ (約 90 秒)。8:03 に消える |

**量って決めた事** (CCCXII と同じ道具):

- テープ 4 に対して鍵盤 1 (6.0 dB)。テープと鍵盤が一緒に鳴る所を、約 8 秒の窓に分けて、鍵盤のつまみを決めた。量った 40 個の窓のうち 38 個が 6.0 ± 0.1 dB。残りの 2 個は、テープがごく小さい窓で、つまみが −12 dB で止まった (5.8 dB と 4.7 dB)
- 鍵盤だけの所 (D の出だし) は、テープの平均より 3 dB 小さく
- **白い鍵盤の旋律 2 の、初めの小さく澄んだ 12 秒** (4:57〜5:09): 量らずに、CCCIV と同じ音量に決めた (−29 dB)。初めはここで、テープが自分で休む 4 秒と重なって、−46 dB の静かな穴ができた。テープは、手前の句の終わりで消えて、次の段の頭 (5:04) から戻る形にした。その 7 秒は、鍵盤の小さな旋律だけになる
- 息をひそめる窓 1 個 (5:31〜5:39): 鍵盤の G♭ とテープのファ (どちらも A♯ の音階の中) が 4 秒より長く重なる所。鍵盤を、量った量の半分にした (テープより 12 dB 小さい)
- テープのつまみ: 大きい所だけを下げた (元の 56〜60 秒を −2.5 dB、116〜127 秒と再現部を −3 dB、いちばん大きい所を −6 dB)。白い鍵盤の所の境目では、0.7 秒だけ息をつぐ

**結果** (測った):

| | CCCXI (tablet311) | CCCXIII |
|---|---|---|
| トラック 14 が鳴る時間 | 131 秒 (7 分 27 秒のうち) | 453 秒 (初めの音から終わりの音までの 477 秒のうち) |
| トラック 14 の音量 | −30.7 dB (鍵盤より 6 dB 小さい) | −23.4 dB (鍵盤より 6 dB 大きい) |
| テープと混ぜる所の鍵盤 | −23.0 dB | −28.6〜−29.5 dB |
| 濁りの指数 (1 回目 / 2 回目) | 0.22 (前半のトラック 14) | 0.24 / 0.24 |
| 8 秒ごとの指数: 中央 / 0.34 を超える窓 / 0.40 を超える窓 | 0.23 / 0 / 0 | 0.23 / 1 / 0 (83 個のうち) |
| 音階の中の割合 (黒い鍵盤の所の曲の全部) | 前半 G♭ に 94% / 後半 A♯ に 99% | 1 回目 G♭ に 100.0% / 2 回目 A♯ に 99.8% |
| 白い鍵盤の所 4 つ (曲の全部) | — | 白い鍵盤の 7 つの音の中に 97.4% |
| 長さ / 平均 / 山 | 7:27 / −23.0 / −6.0 dB | 8:15 / −22.9 / −4.6 dB |

- 段ごとの音量: テープだけの出だし −24.5 dB、1 回目 −21.6〜−22.6 dB、つなぎ目のテープだけ −24.0 dB、鍵盤 D だけ −25.4 dB、2 回目 −22.0〜−23.3 dB、白い鍵盤の旋律 2 は −26.8 dB、終わりのテープだけ −22.6 dB
- いちばん大きい 1 秒は 4:21 の −17.8 dB (平均より 5.0 dB 上)。−45 dB 未満の 0.5 秒窓は、初めの音から終わりの音 (8:03) まで 0 個。いちばん静かな所は 3:24 の −34.1 dB (鍵盤 D が入った直後)
- 耳では確かめていない (測定だけ)

- `compose_tablet313.py` (compose_tablet311 と compose_tablet312 から。wav は 6 つ: 11/29 の録音 2 つ、それを音階のふるいに通したもの 2 つ、CCCXI と同じふるいのトラック 14 が 2 つ。作り方は、ファイルの初めに書いてある)
- mp4 は 960×540、28.1 MiB (映像 360k)

## 📼🔝🎼 Requiem BADA — Tablet Sessions CCCXIV · La traccia 16, in due scale (tablet312 のトラック 16 を全面に — 表のテープを全部トラック 16 にして、3 回続けてまわす, G♭ → A♯ → G♭, ♩=60, 15 分 31 秒)

届いたもの: 新しい音は無い。依頼は「同じく、tablet312のトラック16も全面にしてください」(CCCXIII と同じ事を、tablet312 に)。音は 6 つ (トラック 16、12/01 の鍵盤の録音 5 つ)。楽器は何も加えない。231 小節。これは音楽で、薬ではない

**読み方** (こちらの判断):

- **「全面に」**: 前に出して、曲の全体に鳴らす (CCCXIII と同じ読み方)
- CCCXII (tablet312) のトラック 16 は、もう表 (テープ 4 に対して鍵盤 1) だった。ただ、鳴るのは 3 部のうち初めと終わりだけ (15 分 27 秒のうち 505 秒)。まん中はトラック 8、間は鍵盤だけだった
- 今回は、表のテープを全部トラック 16 にして、3 回続けてまわす。鳴るのは、初めの音から終わりの音までの 911 秒のうち 843 秒。**トラック 8 は、場所をトラック 16 に譲る** (使わない)
- **2 つの音階はそのまま**: G♭ (3 半音上げて) → A♯ (2 半音下げて) → G♭ (3 半音上げて)。トラック 16 はハ短調なので、同じふるいを通したテープが、どちらの音階にも入る
- **鍵盤だけの所**: 初めの 56 秒と、1 回目と 2 回目の間の 10 秒だけ。鍵盤 A の初めの 1 分は、トラック 16 をどこに置いても濁る (CCCXII で測った) ので、初めは鍵盤だけのままにした。終わりは、鍵盤が消えた後、テープが 5 秒長く残って、自分の最後の和音で終わる
- ほかは CCCXII と同じ: 鍵盤 (12/01 の 5 つ) は土台で、速さも高さもそのまま。テープと混ぜる所では、鍵盤も同じ音階のふるいに通す。約 8 秒の窓ごとに量って、テープ 4 に対して鍵盤 1 にする

**置き方** (ふるいに通した録音どうしで、位置を動かして測った。8 秒ごとの濁りの指数):

| 回 | 始まり | 音階 | 指数 | 0.34 を超える窓 |
|---|---|---|---|---|
| 1 回目 | 1:04 (CCCXII と同じ) | G♭ (+3) | 0.22 | 62 個のうち 2 個 |
| 2 回目 | 5:27 | A♯ (−2) | 約 0.27 | 83 個のうち 14〜16 個 |
| 3 回目 | 11:04 | G♭ (+3) | 0.22 | 60 個のうち 1 個 |

- 3 回の長さ (253 + 337 + 253 = 843 秒) は、1 回目の始まりから鍵盤の終わりまで (848 秒) とほぼ同じ。3 回目は、測って濁りの少ない位置 (11:04; CCCXII より 19.5 秒後) に置いた。2 回目は、その手前にぴったり付けた。1 回目と 2 回目の間に 10 秒が残る
- **A♯ のトラック 16 は、G♭ の所より濁る**: ファを多く鳴らす (24%)。鍵盤の中心の G♭ と半音で重なる (G♭・シ♭・レ♭・ファ = 長 7 の和音の響きになる)。どこに置いても指数は 0.26〜0.30 (CCCXII で、トラック 16 を G♭ にした理由)
- まん中も G♭ にすると 0.23 になる (測った)。ただ、A♯ の音階が曲から無くなるので、A♯ のままにした。その代わり、濁る窓で鍵盤が息をひそめる (下)

**ふるい** (`scala.py`。CCCXII と同じ wav に、1 つ足す):

| 録音 | ふるい | 残るエネルギー | 使う所 |
|---|---|---|---|
| トラック 16 | 元の高さでレ♭・ミ・ソ♭・ラ・シ (3 半音上げると G♭ の長音階の外、2 半音下げると A♯ の短音階の外) | 77.0% | 3 回とも |
| 鍵盤 A / B / D / E | G♭ の長音階 | 63 / 63 / 75 / 71% | 1・3 回目の土台 |
| 鍵盤 B / C / D | A♯ の短音階 (D が新しい) | 70 / 91 / 84% | 2 回目の土台 |

**形**:

| 段 | 小節 | 時刻 | 中身 |
|---|---|---|---|
| I. Introitus | 0〜 | 0:00 | 初めの 2 小節は無音。0:08 から鍵盤 A (05:42) だけ、録音のまま |
| II. In Sol bemolle | 16〜 | 1:04 | トラック 16 の 1 回目 (3 半音上げて、G♭ の音階)。鍵盤 A・B が土台。5:17 に終わる。10 秒だけ鍵盤 B だけ |
| III. In La diesis | 79〜 | 5:16 | 5:27 から 2 回目 (2 半音下げて、A♯ の音階。ゆっくり低く)。鍵盤 B・C・D が土台 |
| IV. In Sol bemolle | 166〜 | 11:04 | 続けて 3 回目 (G♭ の音階)。鍵盤 D・E が土台。15:12 に鍵盤が消えて、テープが最後の和音まで鳴る |

**量って決めた事** (CCCXII と同じ道具):

- テープ 4 に対して鍵盤 1 (6.0 dB)。量った 91 個の窓のうち 80 個が 6.0 ± 0.1 dB。残りの 11 個は、つまみが止まった窓 (鍵盤がほとんど鳴っていない 8 個は +6 dB、テープがごく小さい 3 個は −12 dB。4.7〜16.9 dB)
- 息をひそめる窓 14 個: 書き出した段の音で、4 秒ごとの濁りの指数が 0.40 以上になる所。鍵盤を、量った量の半分にした (テープより 9〜13 dB 小さい)。1 回目に 4 個 (1:12〜1:28、5:01〜5:17。CCCXII と同じ所)、2 回目に 7 個 (5:27〜5:35、8:45〜9:08、10:23〜10:47)、3 回目に 3 個 (12:07〜12:15、13:03〜13:19)
- 鍵盤だけの 2 か所は、テープの平均より 3 dB 小さく (−25.4 dB)
- テープのつまみは CCCXII と同じ (静かな出だしを +8 dB、終わりの盛り上がりを −3〜−6 dB)
- つまみの値は `compose_tablet314.py` の KN に書いてある (量った結果)

**結果** (測った):

| | CCCXII (tablet312) | CCCXIV |
|---|---|---|
| トラック 16 が鳴る時間 | 505 秒 (2 回) | 843 秒 (3 回) |
| 鍵盤だけの時間 | 4 か所、約 176 秒 | 2 か所、66 秒 |
| テープの音量 (回ごと) | −22.3 / −22.4 (トラック 8) / −22.3 dB | −22.3 / −22.5 / −22.3 dB |
| テープと混ぜる所の鍵盤 | −28.3〜−28.9 dB | −28.7〜−29.0 dB |
| 濁りの指数 (回ごと) | 0.22 / 0.25 (トラック 8) / 0.22 | 0.22 / 0.26 / 0.22 |
| 8 秒ごとの指数 (鍵盤が聞こえる窓): 中央 / 0.34 を超える窓 / 0.40 を超える窓 | 0.23 / 10 / 1 (175 個のうち) | 0.23 / 19 / 2 (198 個のうち) |
| 音階の中の割合 (回ごとの曲の全部) | G♭ に 100.0% / A♯ に 99.8% / G♭ に 100.0% | G♭ に 100.0% / A♯ に 100.0% / G♭ に 100.0% |
| 長さ / 平均 / 山 | 15:27 / −22.1 / −3.6 dB | 15:31 / −21.9 / −3.6 dB |

- 0.34 を超える 19 個のうち 13 個は、2 回目 (A♯) の所。その大きい方から 8 個では、鍵盤はテープより 8〜14 dB 小さい
- 0.40 を超える 2 個は、どちらも息をひそめる窓の中: 2 回目の入り (5:26 からの 8 秒。テープの静かな出だしに当たる) と、10:30 からの 8 秒
- 決まった格子で 8 秒ごとに測ると、テープ − 鍵盤は中央 6.3 dB、10%〜90% が 4.5〜9.9 dB (息をひそめる窓も入れて)
- いちばん大きい 1 秒は 3:27 の −17.5 dB (平均より 4.3 dB 上)。−45 dB 未満の 0.5 秒窓は、初めの音から終わりの音 (15:19) まで 0 個。いちばん静かな所は 0:40 の −36.5 dB (鍵盤 A だけの所)
- 耳では確かめていない (測定だけ)

- `compose_tablet314.py` (compose_tablet312 から。wav は CCCXII と同じものに、鍵盤 D を A♯ のふるいに通したものを 1 つ足す。トラック 8 の wav は使わない。作り方は、ファイルの初めに書いてある)
- mp4 は 960×540、15 コマ/秒、27.5 MiB (映像 121k)

## 🎹🌙⚗️ Requiem BADA — Tablet Sessions CCCXV · Ninna nanna, in due scale (tablet117 に 12/01 の鍵盤を調合する — 黒い鍵盤の所は A♯ の音階、白い鍵盤の所は半音動かして G♭ の音階, ♩=60, 13 分 59 秒)

届いたもの: `tablet117.mp4` (CXVII · Ninna nanna 10/03、眠りへの曲、12 分 59 秒。前に届いたものと同じ)。依頼は「tablet117に20261201の楽曲を、G♭とA♯の音階に合わせて、薬剤の調合してください」。音は 6 つ (tablet117、12/01 の鍵盤の録音 5 つ)。12/01 の鍵盤は CCCXII・CCCXIV と同じもの。楽器は何も加えない。208 小節。これは音楽で、薬ではない

**読み方** (こちらの判断):

- **「tablet117 に」**: tablet117 が土台の曲で、表 (テープ 4 に対して鍵盤 1)。初めから終わりまで、元の順に鳴る。12/01 の鍵盤 5 つを、そこへ混ぜる
- **「G♭ と A♯ の音階に合わせて」**: tablet117 は、黒い鍵盤の所 (変ロ短調・ヘ短調) と、白い鍵盤の所 (ト長調・ハ長調・ヘ長調) が入れ替わる曲。測って、10 の区間に分けた
  - **黒い鍵盤の所**: そのままの高さで A♯ の短音階に入る (6 区間)
  - **白い鍵盤の所**: テープのように半音だけ動かすと G♭ の長音階に入る。ト長調の所は半音上げ、ヘ長調・ハ長調の所は半音下げ (3 区間)
  - **終わりの変ロ長調の響き**: 4 半音下げると、G♭ の長調の和音になる (眠りの終わりなので、ゆっくり低く。1 区間)
- 残る音階の外の音は、音階のふるい (`scala.py`。外の音の高さだけを 18 dB 下げる) で落とす。鍵盤も、その所の音階のふるいに通す。鍵盤は速さも高さもそのまま
- **「薬剤の調合」**: 量る、ふるう、決まった比で混ぜる、確かめる (CCCXII と同じ道具)。CCCXII はトラック 16 とトラック 8 を 2 つの音階に分けた。今回は、1 つの曲 (tablet117) の中の、黒い所と白い所を 2 つの音階に分ける

**1. 量って区間に分ける** (8 秒ごとに、どの音階にいちばん入るかを測った):

| 区間 | 時刻 | 元の秒 | 動かす | 音階 | 元の調 |
|---|---|---|---|---|---|
| 1 | 0:08 | 0〜39 | そのまま | A♯ | 変ロ短調 (くつろぎ) |
| 2 | 0:48 | 40〜92 | 半音上げ | G♭ | ト長調 (暖まりへ) |
| 3 | 1:38 | 93〜206 | そのまま | A♯ | 変ロ短調・ヘ長調が混ざる所 |
| 4 | 3:32 | 207〜288 | 半音下げ | G♭ | ヘ長調 (暖まり) |
| 5 | 4:59 | 289〜299 | そのまま | A♯ | 変ロ短調へ戻る 10 秒 |
| 6 | 5:10 | 300〜321 | 半音下げ | G♭ | ヘ長調の続き |
| 7 | 5:33 | 322〜470 | そのまま | A♯ | ヘ短調 (冷え) |
| 8 | 8:02 | 470〜540 | 半音下げ | G♭ | ハ長調・ヘ長調が差す所 |
| 9 | 9:16 | 541〜682 | そのまま | A♯ | 眠りの段 (変ロ短調) |
| 10 | 11:38 | 683〜778 | 4 半音下げ | G♭ | 終わりの変ロ長調の響き |

- 区間の間は 0.7 秒の息つぎ。曲全体では、黒い所 (A♯) が 6 区間、白い所 (G♭) が 4 区間
- tablet117 のつまみ: 元の曲は、静かな出だしから山まで 20 dB、眠りの段はさらに小さい。鍵盤と 4 対 1 で混ぜられる幅に寄せた (小さい所を上げ、大きい所を下げる)。眠りへ小さくなる形は残す

**2. ふるう** (`scala.py`。tablet117 と鍵盤を、その所の音階に):

| 録音 | ふるい | 残るエネルギー |
|---|---|---|
| tablet117 (A♯ の所) | そのままの高さで A♯ の短音階 (外 = レ・ミ・ソ・ラ・シ) | 84% |
| tablet117 (半音上げの所) | 半音上げると G♭ に (外 = 元のド♯・レ♯・ファ・ソ♯・シ♭) | 67% |
| tablet117 (半音下げの所) | 半音下げると G♭ に (外 = 元のレ・ミ・ソ・ラ・シ) | 79% |
| tablet117 (4 半音下げの所) | 4 半音下げると G♭ に | 80% |
| 鍵盤 A / B / C / D / E | G♭ の長音階 / A♯ の短音階 (その所ごと) | 79〜95% |

- ふるいに通した写しは、そのままより小さくなる。帯域 (60 Hz〜8 kHz) の実効値の比を測って、元の大きさの関係に戻した

**3. 決まった比で混ぜる** (tablet117 が 4、鍵盤が 1 = 6.0 dB):

- 鍵盤を、CCCXII の並び (A〜E を録った順に) で敷く。tablet117 に対して 1 秒ずつ動かして測り、濁りの少ない位置に置いた (並びを 86 秒早めた所。ふるいに通した録音どうしの指数 0.25)
- この位置だと鍵盤 A の初めの 93 秒は曲の前に出るので、使わない。鍵盤 A は録音の 93 秒の句の頭 (0:10) から。終わりは、tablet117 の最後の響きと鍵盤 E の消え際が重なる
- 鍵盤が一緒に鳴る所を、約 8 秒の窓 89 個に分けて、鍵盤のつまみを決めた。75 個が 6.0 ± 0.1 dB。残りの 14 個は、つまみが止まった窓 (鍵盤がほとんど鳴っていない所は +6 dB、tablet117 がごく小さい眠りの段は −12 dB)
- 息をひそめる窓 14 個: できた段の音で、4 秒ごとの濁りの指数が 0.40 以上の所。鍵盤を、量った量の半分にした (tablet117 より 9〜15 dB 小さい)
- つまみの値は `compose_tablet315.py` の KN に書いてある (量った結果)

**4. 確かめる** (測った):

| | 値 |
|---|---|
| 長さ / 平均 / 山 | 13:59 / −22.0 / −4.8 dB |
| tablet117 が鳴る時間 | 0:08〜13:37 (10 区間、約 795 秒) |
| 鍵盤が鳴る時間 | 0:10〜13:45 (ほぼ全曲) |
| tablet117 の音量 (黒い所 / 白い所の平均) | −22 dB あたり |
| 鍵盤 (tablet117 と混ぜる所) | −27〜−32 dB (6 dB 下) |
| 音階の中の割合 (A♯ の区間 / G♭ の区間) | A♯ に 100.0% / G♭ に 99.9% |
| 曲の全部 | G♭ に 93.7%、A♯ に 97.4% (黒い所は両方に入る) |
| 濁りの指数: 中央 / 0.34 を超える窓 / 0.40 を超える窓 (鍵盤が聞こえる 184 個) | 0.24 / 17 / 5 |

- 区間ごとの指数は 0.21〜0.28。白い所 (G♭) の方が小さい。黒い所 (A♯) は、tablet117 のファと鍵盤の G♭ が半音で重なるので、少し大きい (CCCXII・CCCXIV と同じ理由)
- 0.40 を超える 5 個は、どれも息をひそめる窓の中 (鍵盤は tablet117 より 8〜13 dB 小さい)
- 決まった格子で 8 秒ごとに測ると、tablet117 − 鍵盤は中央 6.1 dB、10%〜90% が 4.5〜11.0 dB (息をひそめる窓も入れて)
- いちばん大きい 1 秒は 6:04 の −16.6 dB (平均より 5.3 dB 上)。−45 dB 未満の 0.5 秒窓は、初めの音から終わりの音 (13:43) まで 0 個。いちばん静かな所は 13:36 の −38.4 dB (眠りの終わり、鍵盤 E の消え際の手前)
- 耳では確かめていない (測定だけ)

- `compose_tablet315.py` (compose_tablet314 から。wav の作り方は、ファイルの初めに書いてある。tablet117 を 4 通り、鍵盤を音階ごとにふるいに通す)
- mp4 は 960×540、15 コマ/秒、27.5 MiB (映像 150k)

## 🎹🕊️⚗️ Requiem BADA — Tablet Sessions CCCXVI · La ricetta (tablet303 に、トラック 14・8・18 を薬剤の調合する — すべて A♯ の短音階に統合, ♩=60, 7 分 43 秒)

届いたもの: `08 トラック 8.wma`・`14 トラック 14.wma`・`18 トラック 18.wma`・`tablet303.mp4`。4 つとも前に届いたものと同じファイル。tablet303 は CCCIII · Come un ricordo (tablet302 から声を外した、2 つの鍵盤とフーガとレクイエムだけの曲、A♯ の短音階、7 分 31 秒)。依頼は「薬剤の調合してください」。音は 4 つ。楽器は何も加えない。114 小節。これは音楽で、薬ではない

**読み方** (こちらの判断):

- **「薬剤の調合」**: CCCXI・CCCXII と同じ 4 つ (量る、ふるう、決まった比で混ぜる、確かめる)。今回は音階の指定が無い
- **音階**: tablet303 は A♯ の短音階の曲なので、その音階にそろえた (CCCX の「統合」を A♯ で)。3 つのトラックを、A♯ の短音階にふるって混ぜる。2 つの音階に分ける案もあるが、tablet303 が 1 つの音階なので、1 つにそろえた
- **役**: tablet303 が土台 (4)。速さも高さも音量もそのまま、初めから終わりまで鳴る。3 つのトラックが調合される側 (1)。tablet303 より 6 dB 下で、順に下へ重ねる
- **入れ替え**: トラックは tablet303 の活発な段の下だけに当てる。トラック 14 (前半のレクイエム) → トラック 8 (フーガ) → トラック 18 (伸びた主題)。tablet303 の転換・白い鍵盤だけの段 (Sogno)・終わりの Amen と Ricordo は、tablet303 だけにする (トラックは休む)

**1. 量る** (何半音動かすと A♯ の短音階に入るか):

| 録音 | 元の調 | 動かす | A♯ の中 | ほかの候補 |
|---|---|---|---|---|
| tablet303 | A♯ の短音階 | そのまま | 92% | (土台。動かさない) |
| トラック 14 | 嬰ハ短調 | 3 半音下げる (0.84 倍速) | 77% | 2 半音上げると G♭ の長音階 (77%) |
| トラック 8 | イ短調 | 1 半音上げる (1.06 倍速) | 93% | 6 半音下げると G♭ の長音階 (93%) |
| トラック 18 | ニ短調 | 4 半音下げる (0.79 倍速) | 86% | 1 半音上げると G♭ の長音階 (86%) |

- tablet303 は白い鍵盤の所 (旋律) もあるので、A♯ の中は 92%。土台なので、そのまま使う

**2. ふるう** (`scala.py`。トラックを A♯ の短音階に):

| 録音 | ふるい (元の高さで、A♯ の外になる 5 つ) | A♯ の中 |
|---|---|---|
| トラック 14 | ド・レ・ファ・ソ・シ♭ | 77% → 99.8% |
| トラック 8 | 黒い鍵盤の 5 つ | 93% → 100.0% |
| トラック 18 | レ♭・ミ♭・ソ♭・ラ♭・シ | 86% → 96.0% |

- ふるいに通した写しは、元より小さくなる。帯域 (60 Hz〜8 kHz) の実効値の比を測って、元の大きさの関係に戻した

**3. 決まった比で混ぜる** (tablet303 が 4、トラックが 1 = 6.0 dB):

- ふるいに通したトラックを tablet303 に対して滑らせて測り、濁りの少ない位置に置いた。トラックは、その段の録音の初めから
- トラックが tablet303 と一緒に鳴る所を、約 8 秒の窓 34 個に分けて、トラックのつまみを決めた。25 個が 6.0 ± 0.1 dB。残りの 9 個は、つまみが止まった窓 (トラックがほとんど鳴っていない所は +6 dB)
- 息をひそめる窓 6 個: できた段の音で、4 秒ごとの濁りの指数が 0.40 以上の所 (tablet303 の白い鍵盤の旋律に当たる所)。トラックを、量った量の半分にした (tablet303 より 8〜12 dB 小さい)
- つまみの値は `compose_tablet316.py` の KN に書いてある (量った結果)

**形**:

| 段 | 小節 | 時刻 | 中身 |
|---|---|---|---|
| I. Introitus | 0〜 | 0:00 | tablet303 だけ。初めの 2 小節 (tablet303 自身の無音) は無音。0:08 から tablet303 |
| II. Con la traccia 14 | 4〜 | 0:16 | トラック 14 (3 半音下げて、A♯ の短音階) を 6 dB 下で。tablet303 の Requiem の下に。2:56 に終わる |
| III. Con la traccia 8 | 49〜 | 3:17 | tablet303 の La diesis から、トラック 8 (1 半音上げて) に替わる。フーガの下に。4:38 に終わる |
| IV. Con la traccia 18 | 76〜 | 5:05 | tablet303 の Ritorno から、トラック 18 (4 半音下げて) に替わる。伸びた主題の下に。6:14 にトラックが終わり、tablet303 だけで閉じる (Amen・Ricordo) |

**4. 確かめる** (測った):

| | 値 |
|---|---|
| 長さ / 平均 / 山 | 7:43 / −21.4 / −4.0 dB |
| tablet303 が鳴る時間 | 0:08〜7:18 (そのまま、全曲) |
| トラックが鳴る時間 | 14 が 0:16〜2:56、8 が 3:17〜4:38、18 が 5:05〜6:14 |
| tablet303 の音量 (トラックと混ぜる段) | −18.8〜−20.6 dB |
| トラック (混ぜる所) | tablet303 より 6 dB 下 |
| 音階の中の割合 (トラック 14 / 8 / 18) | A♯ に 99.8% / 100.0% / 96.0% |
| 曲の全部 | A♯ に 94.6% (tablet303 の白い鍵盤の所が下げる) |
| 濁りの指数: 中央 / 0.34 を超える窓 / 0.40 を超える窓 (トラックが聞こえる 70 個) | 0.22 / 10 / 2 |

- 区間ごとの指数は 0.21〜0.27。トラック 18 (後半) が少し大きい。tablet303 の白い鍵盤の旋律とぶつかる所は、トラックが息をひそめる
- 0.40 を超える 2 個は、どちらも息をひそめる窓の中 (トラックは tablet303 より 8〜13 dB 小さい)
- 決まった格子で 8 秒ごとに測ると、tablet303 − トラックは中央 6.5 dB、10%〜90% が 5.0〜10.3 dB (息をひそめる窓も入れて)
- いちばん大きい 1 秒は 3:47 の −14.0 dB (平均より 7.2 dB 上)。−45 dB 未満の 0.5 秒窓は、初めの音から終わりの音 (7:18) まで 0 個。初めの 2 小節 (tablet303 自身の無音) は無音
- 耳では確かめていない (測定だけ)

- `compose_tablet316.py` (compose_tablet315 から。tablet303 を土台に、3 つのトラックを A♯ の短音階にふるう。作り方は、ファイルの初めに書いてある)
- mp4 は 960×540、26.2 MiB (映像 360k)

## 🎤🎻📼 Requiem BADA — Tablet Sessions CCCXVII · La grande ricetta (tablet310 を土台に、トラック 14・8・18 を全面に、233 の声を主役に、12/02 をオーケストラに、全部を薬剤調合 — すべて G♭ の音階, ♩=60, 9 分 23 秒)

届いたもの: `20261202_141515.mp3`・`20261202_141951.mp3`・`20261202_142343.mp3` (12/02 の 3 録音、どれも G♭ の長音階)、`tablet310.mp4` (CCCX — G♭ で統合したレクイエム、15 分 47 秒)、`14 トラック 14.wma`・`08 トラック 8.wma`・`18 トラック 18.wma` (前と同じ CD)、`tablet233_voce_sola.mp3` (calma の声、前と同じ)。依頼は「トラック 14,8,18 を全面になって 233 の声をメインに、20261202 をオーケストラの調合に、全部を薬剤調合してください」。音は 8 つ。楽器は何も加えない。139 小節。これは音楽で、薬ではない

**読み方** (こちらの判断):

- **役**:
  - **233 の声 = 主役**。乾いた声のまま (話し声に音階を付けると別の声になるので、作り換えない)。声と曲を 4 対 1 で結ぶ (CCCIX・CCCX と同じ `bond`。声のいる間、曲の言葉の帯域は声の 6 dB 下を超えない)
  - **トラック 14・8・18 = 全面**。前の面 (表) で、順に替わりながら、曲の全体に鳴る (G♭ へ移す: 14 を +2、8 を −6、18 を +1)
  - **12/02 の 3 録音 = オーケストラ**。表の下に、順に替わりながら重ねる (3 つとも元から G♭ の長音階なので、そのまま)
  - **tablet310 = 土台**。薄い霧のように、ずっと下で鳴る (CCCX で G♭ に統合済みの曲。そのまま)
- **音階**: tablet310 も 12/02 も G♭ の長音階なので、全部を G♭ の長音階に統合する (CCCX と同じ音階のふるい。音の高さは変えず、音階の外の 5 つの音名 ド・レ・ミ・ソ・ラ の高さだけを 18 dB 下げる)。声の乾いた音には掛けない (声の広間の響きにだけ掛ける)
- **「薬剤調合」**: 量る、ふるう (G♭ の音階のふるい)、決まった比で混ぜる (声 4 対 曲 1、表 4 対 土台・オーケストラ 1)、確かめる

**1. 量る** (何半音動かすと G♭ の長音階に入るか):

| 録音 | 元の調 | 動かす | G♭ の中 |
|---|---|---|---|
| tablet310 | G♭ の長音階 | そのまま (統合済み) | 85% |
| 12/02 14:15 / 14:19 / 14:23 | G♭ の長音階 | そのまま | 89 / 93 / 92% |
| トラック 14 | 嬰ハ短調 | 2 半音上げる | 77% |
| トラック 8 | イ短調 | 6 半音下げる (ゆっくり低く) | 93% |
| トラック 18 | ニ短調 | 1 半音上げる | 86% |
| 233 の声 | 話し声 (調を持たない) | そのまま | — |

**2. 形** (すべて G♭ の音階、♩=60):

| 段 | 小節 | 時刻 | 中身 |
|---|---|---|---|
| I. La voce | 0〜 | 0:00 | 初めの 2 小節は無音。0:08 から声 (主役)。0:16 から全面のトラック 14。0:30 からオーケストラ 14:15。tablet310 が土台に |
| II. In Sol bemolle | 54〜 | 3:36 | 全面がトラック 8 に替わる (6 半音下げて、ゆっくり低く)。5:03 からオーケストラ 14:19 |
| III. Orchestra | 102〜 | 6:46 | 全面がトラック 18 に替わる。7:16 からオーケストラ 14:23 |
| IV. In paradisum | 127〜 | 8:27 | トラック 18 の終わり。声は 8:03 に終わる。tablet310 とオーケストラが残って消える |

- **声は 8 包**、曲の全体に散らした (主役が、ずっと戻ってくるように): 0:08・1:33・2:30・3:25・4:16・5:50・6:49・7:57。CCCX と同じ考え方
- **全面のトラック**: 14 (0:16〜3:36) → 8 (3:36〜6:46) → 18 (6:46〜9:07)。順に替わる
- **オーケストラ**: 14:15 (0:30〜5:03) → 14:19 (5:03〜7:16) → 14:23 (7:16〜9:07)。順に替わる。表のトラックとは、替わり目をずらした

**3. 決まった比で混ぜる**:

- **声 4 対 曲 1** (6 dB): 声のいる 8 包で、曲 (トラック・オーケストラ・土台の全部) の言葉の帯域 (250〜4000 Hz) が、声の 6 dB 下を超えないようにする (`bond`)。測ると、声の所で曲が 1.5〜2.4 dB 下がって、声に道を空ける
- **表 4 対 土台・オーケストラ 1**: 全面のトラックを前に、オーケストラ (12/02) と土台 (tablet310) をその下に。音量の倍率は、トラック 0.30、オーケストラ 0.17、土台 0.11

**4. 確かめる** (測った):

| | 値 |
|---|---|
| 長さ / 平均 / 山 | 9:23 / −22.6 / −2.9 dB |
| 声が主役 (言葉の帯域) | 曲より約 6 dB 上 |
| 段ごとの音量 | I −23.0 / II −21.4 / III −22.7 dB |
| 音階の中の割合 (G♭ の長音階) | 曲全体 86% (声は音階を持たないので下がる。曲の層だけなら高い) |
| 静かな穴 (−45 dB 未満の 0.5 秒窓) | 0 個 |

- 声は話し声なので、音階を持たない。曲の層 (トラック・オーケストラ・土台) は G♭ の音階のふるいを通してあるので、曲だけなら G♭ に収まる
- いちばん大きい 1 秒は 4:44 の −15.9 dB (平均より 6.6 dB 上)。−45 dB 未満の 0.5 秒窓は、初めの音から終わりの音 (9:09) まで 0 個。初めの 2 小節は無音
- 耳では確かめていない (測定だけ)

- `compose_tablet317.py` (compose_tablet310 から。音階のふるい `scala.py` と声の結び `bond.py` は synth.py が score の meta で掛ける。録音を前もってふるう必要はない。作り方は、ファイルの初めに書いてある)
- mp4 は 960×540、15 コマ/秒、21.8 MiB (映像 200k)

## 🎤🎻🎚️ Requiem BADA — Tablet Sessions CCCXVIII · La grande ricetta, in due scale (CCCXVII に A♯ の音階も混ぜる — トラック 14・18 と土台は G♭、トラック 8 とオーケストラ (12/02) は A♯, ♩=60, 9 分 23 秒)

届いたもの: 新しい音は無い (CCCXVII と同じ 8 つ)。依頼は「A♯も混ぜてください」。CCCXVII は全部 G♭ の長音階だった。今回は 2 つの音階を混ぜる。楽器は何も加えない。139 小節。これは音楽で、薬ではない

**読み方** (こちらの判断):

- **「A♯も混ぜて」= 2 つの音階を混ぜる**。CCCXVII の役はそのまま (声が主役、トラックが全面、12/02 がオーケストラ、tablet310 が土台)。音階だけを 2 つに分ける:
  - **G♭ の長音階**: トラック 14 (+2)、トラック 18 (+1)、土台 tablet310
  - **A♯ の短音階**: トラック 8 (+1)、オーケストラ (12/02 の 3 録音、+0)
  - **声**: 話し声なので音階を持たない (そのまま、主役)
- **2 つの音階の関係**: G♭ の長音階 (G♭ A♭ B♭ C♭ D♭ E♭ F) と A♯ の短音階 (B♭ C D♭ E♭ F G♭ A♭) は、7 つのうち 6 つが同じ音。違うのは 1 つだけ: G♭ はシ (= C♭)、A♯ はド。だから、2 つを重ねると、この 2 音 (シとド) が両方鳴る
- **混ぜ方**: CCCXVII は全部を 1 つのふるい (G♭) に通していた。今回は、録音を音階ごとに前もってふるう (`scala.py`): トラック 14・18 は G♭ のふるい、トラック 8 と 12/02 は A♯ のふるい。tablet310 は CCCX で G♭ に統合済みなので、そのまま。声にはふるいを掛けない

**形** (CCCXVII と同じ置き方。音階だけ変えた):

| 段 | 小節 | 時刻 | 中身 |
|---|---|---|---|
| I. La voce | 0〜 | 0:00 | 0:08 から声 (主役)。0:16 から全面のトラック 14 (G♭)。0:30 からオーケストラ 14:15 (A♯)。土台 tablet310 (G♭) が下に |
| II. In La diesis | 54〜 | 3:36 | 全面がトラック 8 に替わる (1 半音上げて、A♯ の短音階)。オーケストラ (14:19) も A♯。ここは A♯ が主 |
| III. Orchestra | 102〜 | 6:46 | 全面がトラック 18 に替わる (G♭)。オーケストラ (14:23) は A♯ のまま。2 つの音階が重なる |
| IV. In paradisum | 127〜 | 8:27 | トラック 18 の終わり。声は 8:03 に終わる。tablet310 とオーケストラが残って消える |

- **声は 8 包**、曲の全体に散らす (CCCXVII と同じ: 0:08・1:33・2:30・3:25・4:16・5:50・6:49・7:57)
- **全面のトラック**: 14 (G♭) → 8 (A♯) → 18 (G♭)。**オーケストラ**: 14:15 → 14:19 → 14:23 (ずっと A♯)。だから、G♭ のトラックの上に A♯ のオーケストラが重なる所で、2 つの音階が同時に鳴る

**混ぜる比** (CCCXVII と同じ):

- **声 4 対 曲 1** (6 dB): 声のいる 8 包で、曲の言葉の帯域が声の 6 dB 下を超えない (`bond`)
- **表 4 対 土台・オーケストラ 1**: 全面のトラックを前に、オーケストラと土台をその下に (倍率 トラック 0.30、オーケストラ 0.17、土台 0.11)

**確かめる** (測った):

| | 値 |
|---|---|
| 長さ / 平均 / 山 | 9:23 / −22.6 / −2.8 dB |
| 音階の中の割合 (シ = C♭ / ド = A♯ の音) | 全体でシ 10% / ド 5% (CCCXVII はド ≈ 0%。A♯ が混ざった) |
| 段ごとの シ / ド | I (G♭) 6 / 1、II (A♯) 10 / 7、III (G♭) 13 / 4 |
| G♭ の長音階 / A♯ の短音階 の中 | 全体 83% / 78% (2 つの音階にまたがる) |
| 静かな穴 (−45 dB 未満の 0.5 秒窓) | 0 個 |

- A♯ の段 (II、トラック 8) と、ずっと鳴るオーケストラ (A♯) が、ド (A♯ の音) を出す。G♭ の段と土台は、シ (C♭) を出す。2 つが重なる所で、両方が鳴る
- いちばん大きい 1 秒は 4:44 の −15.7 dB (平均より 6.8 dB 上)。−45 dB 未満の 0.5 秒窓は、初めの音から終わりの音 (9:09) まで 0 個
- 耳では確かめていない (測定だけ)

- `compose_tablet318.py` (compose_tablet317 から。録音を音階ごとに前もってふるう: track14_G・track18_G = G♭、track08_A・12/02 = A♯。作り方は、ファイルの初めに書いてある)
- mp4 は 960×540、15 コマ/秒、21.8 MiB (映像 200k)

## 🌙💊🎚️ Requiem BADA — Tablet Sessions CCCXIX · Sonnifero in Sol bemolle (薬剤の調合で、眠りへ導く曲 — だんだん静かに、ゆっくり低く、消えていく, G♭ の長音階, ♩=60, 10 分 25 秒)

届いたもの: `20261202_141515.mp3`・`20261202_141951.mp3`・`20261202_142213.mp3`・`20261202_142343.mp3` (12/02 の 4 録音、どれも G♭ の長音階。142213 だけ新しい、1 分 28 秒)、`18 トラック 18.wma`・`08 トラック 8.wma` (前と同じ CD)、`tablet89.mp4` (LXXXIX · Requiem e Fuga、6 分 31 秒)。依頼は「薬剤の調合して、睡眠導入剤を作ってください」。音は 7 つ。楽器は何も加えない。167 小節。**これは音楽で、薬ではない**

**読み方** (こちらの判断):

- **「睡眠導入剤」= 眠りへ導く音の作り**。これまでの眠りへの曲 (Ninna nanna・Sonnifero) と同じ考え方: ゆっくり、静かに、低く、だんだん薄くなって消えていく。4 段階で眠りへ降りる。これは音楽で、薬ではない
- **「薬剤の調合」**: 量る、ふるう (G♭ の音階のふるい)、決まった比で混ぜる、確かめる
- **音階**: 届いた音は全部 G♭ の長音階に入る (12/02 はそのまま +0、tablet89 +1、トラック 18 +1、トラック 8 −6 でゆっくり低く)。CCCX と同じふるいで、1 つの音階に統合する

**材料と役**:

| 音 | 動かす | 役 | いつ |
|---|---|---|---|
| tablet89 (レクイエム) | +1 | 主線。フーガの大きい所は抑える | 0:08〜6:14 |
| 12/02 14:15 / 14:19 / 14:22 / 14:23 | +0 | 柔らかい床 (眠りの地) | 順に 0:30〜10:25 |
| トラック 18 | +1 | ゆるい手触り | 2:30〜4:51 |
| トラック 8 | −6 (ゆっくり低く) | 低い持続音 (眠りの底) | 5:00〜降りきるまで |

**形** (眠りの 4 段階。段ごとに薄く、静かに):

| 段 | 時刻 | 中身 |
|---|---|---|
| I. Veglia — くつろぎ | 0:00 | tablet89 (レクイエム) が主線。12/02 14:15 の床、トラック 18 |
| II. Sonnolenza — まどろみ | 3:00 | 12/02 14:19・14:22 に替わる。tablet89 は小さくなる。5:00 からトラック 8 の低い持続音 |
| III. Addormentarsi — 眠りへ | 5:30 | tablet89 が消える。12/02 14:23 とトラック 8 の低い音だけ。だんだん静かに |
| IV. Sonno — 眠り | 8:40 | 低い持続音と床が、長く消えていく。10:25 に終わる |

**眠りへ降りる** (音量の envelope):

- 全体に、だんだん小さくなる倍率を掛ける: 1:40 までそのまま、1:40〜9:40 で 1.0 → 0.40 へ (なめらかに、約 9 dB 下げる)、9:40〜10:18 で 0 へ消える
- tablet89 のつまみは、フーガ・ストレッタの大きい所を抑える (元の 96 秒から 0.68、256 秒から 0.66、320 秒から 0.52、368 秒から 0.42)。眠りを妨げない
- トラック 8 (−6、低い持続音) は、後半だけさらに小さく (録音の 200 秒から 0.7)

**調合の比** (測って決めた音量): 12/02 の床 0.28、tablet89 0.22、トラック 8 0.21、トラック 18 0.20。眠りに向くよう、全体を静かめに (平均 −26.0 dB。これまでの曲の −22 dB より静か)

**確かめる** (測った):

| | 値 |
|---|---|
| 長さ / 平均 / 山 | 10:25 / −26.0 / −6.6 dB |
| 20 秒ごとの音量 (降りていく) | −36 → −21 (くつろぎ) → −27 → −31 → 消える |
| 音階の中の割合 (G♭ の長音階) | 曲全体 100.0% |
| 静かな穴 (−45 dB 未満の 0.5 秒窓) | 初めの音から終わりの音まで 0 個 (終わりは、長く消えていく) |

- いちばん大きい 1 秒は 2:49 の −18.6 dB (段 I、まだ起きている所)。そこから、だんだん静かになって、終わりは消えていく
- 初めの 2 小節は無音。耳では確かめていない (測定だけ)

- `compose_tablet319.py` (録音だけ、G♭ の音階のふるいは `scala.py`; synth.py が score の meta で掛ける)。眠りへの envelope は、書き出した mix に後で掛ける (下の作り方)
- mp4 は 960×540、15 コマ/秒、24.4 MiB (映像 200k)

```bash
# 音は tablet89.mp4 と 12/02・トラックの wav。G♭ の音階のふるいは synth が掛ける
python3 compose_tablet319.py src chords319.json score_tablet319.json && python3 synth.py score_tablet319.json mix0.wav
# 眠りへ降りる envelope (だんだん小さく、終わりは消える) を mix に掛けて、後ろの無音を 10:25 で切る
python3 -c "import numpy as np,soundfile as sf; x,sr=sf.read('mix0.wav',always_2d=True); t=np.arange(len(x))/sr; g=np.ones(len(x)); \
d0,d1,lo,f0,f1=100,580,0.40,580,618; m=(t>=d0)&(t<d1); g[m]=1-(1-lo)*0.5*(1-np.cos(np.pi*(t[m]-d0)/(d1-d0))); g[t>=d1]=lo; \
m=(t>=f0)&(t<f1); g[m]*=0.5*(1+np.cos(np.pi*(t[m]-f0)/(f1-f0))); g[t>=f1]=0; \
sf.write('tablet319.wav',(x*g[:,None])[:int(625*sr)],sr,subtype='PCM_16')"
python3 video.py score_tablet319.json tablet319.wav tablet319.mp4   # score の duration は 625 にしておく
```

## ⚗️🔗🎼 Requiem BADA — Tablet Sessions CCCXX · Sintesi in tre scale (tablet319 を、F♯・E♭・B♭ の 3 つの音階に通して、化学合成 — 2 つの音階は、共有する音で結びつく, F♯ → E♭ → B♭ の長音階, ♩=60, 10 分 3 秒)

届いたもの: `tablet319.mp4` (CCCXIX · Sonnifero in Sol bemolle、10 分 25 秒。前に送ったものと同じファイル)。依頼は「この曲を、F♯、E♭、B♭の音階に含めて、化学合成してください」。音は tablet319 だけ。楽器は何も加えない。149 小節。**これは音楽で、薬ではない**

**読み方** (こちらの判断):

- **「F♯、E♭、B♭の音階」= 3 つの長音階**。F♯ の長音階 (= G♭、tablet319 のまま)、E♭ の長音階 (ハ短調と同じ 7 音)、B♭ の長音階
- **「音階に含めて」= テープのように、速さごと移す**。そのまま (F♯)、3 半音下げる (E♭、速さ 0.84 倍)、4 半音上げる (B♭、速さ 1.26 倍)。tablet319 は F♯ の長音階に 100% 入っているので、移した後は E♭・B♭ の長音階に入る
- **「化学合成」= 原料から、結合を作って、別のものにする**: 原料 (F♯) → 反応 1 (F♯ + E♭) → 中間体 (E♭) → 反応 2 (E♭ + B♭) → 生成物 (B♭)
- **結合 = 2 つの音階が共有する音**。反応の所では、2 つの音階の tablet319 が同時に鳴る。下に入る方は、共有する音だけを残すふるいに通す (外の音の高さを 18 dB 下げる)

**共有する音** (結合に使う音):

| 反応 | 2 つの音階 | 共有する音 |
|---|---|---|
| 反応 1 | F♯ の長音階 と E♭ の長音階 | ミ♭・ファ・ラ♭・シ♭ (4 つ) |
| 反応 2 | E♭ の長音階 と B♭ の長音階 | ド・レ・ミ♭・ファ・ソ・シ♭ (6 つ) |

**形**:

| 段 | 時刻 | 中身 |
|---|---|---|
| I. Fa diesis — 原料 | 0:00 | 初めの 2 小節は無音。0:08 から tablet319 そのまま |
| II. Reazione prima — 反応 1 | 3:00 | E♭ の写しが、表と同じ所 (テープの同じ秒) から、下で始まる。3:32 に表と下が入れ替わる。4:04 に F♯ が消える |
| III. Mi bemolle — 中間体 | 4:04 | E♭ の長音階だけ。ゆっくり、低く |
| IV. Reazione seconda — 反応 2 | 6:00 | B♭ の写しが、同じ所から下で始まる。6:32 に入れ替わる。7:04 に E♭ が消える |
| V. Si bemolle — 生成物 | 7:04 | B♭ の長音階だけ。少し速く、明るく。元の曲の終わり方で、9:41 に消える |

- 反応の所は、同じ旋律が 2 つの速さで鳴る (速さの違うカノン)。同じ所から始まるので、初めは重なり、だんだんずれる
- 比は、表が 4、下が 1 (6 dB)。約 8 秒の窓ごとに量って、下のつまみを決める (これまでの調合と同じ)
- 元の曲は眠りへ降りるので、後ろ半分がとても小さい。3 つの音階が聞こえるように、後ろへ行くほど少し持ち上げる: 元の 262 秒から 1.12、296 秒から 1.26、330 秒から 1.41、400 秒から 1.60、440 秒から 1.78 (最大 +5 dB)。終わりの消え方は元のまま

**確かめる** (測った):

| | 値 |
|---|---|
| 長さ / 平均 / 山 | 10:03 / −24.1 / −3.7 dB |
| 段ごとの音量 | I −23.5、反応 1 −19.0 → −21.9、III −24.5、反応 2 −23.8 → −24.7、V −27.4 dB |
| 比 (表 − 下; 16 個の窓) | 平均 6.00 dB (5.99〜6.01) |
| 下のつまみ | −6.0〜+2.2 dB (限りで止まる窓は 0 個) |
| 濁りの指数 (反応 1 / 反応 2) | 0.204 / 0.174 (8 秒窓の中央 0.174、0.34 を超える窓 0 個) |
| 静かな穴 (−45 dB 未満の 0.5 秒窓) | 初めの音から終わりの音まで 0 個 |

| 所 | 音階の中の割合 |
|---|---|
| I (F♯ だけ) | F♯ の長音階 99.9% |
| III (E♭ だけ) | E♭ の長音階 100.0% |
| V (B♭ だけ) | B♭ の長音階 100.0% |
| 反応 1 の下 (E♭ の写し / F♯ の写し) | 共有する 4 音 97.5% / 98.9% |
| 反応 2 の下 (B♭ の写し / E♭ の写し) | 共有する 6 音 100.0% / 100.0% |
| 反応の所の全部 (4 か所) | その時の表の音階 100.0% |

- いちばん大きい 1 秒は 3:16 の −16.3 dB (反応 1 の前半。元の曲のいちばん大きい所に、下の声が加わる)
- 下のつまみ (窓ごと): E♭ の写し 1.284・1.127・0.921・1.172、F♯ の写し 0.592・0.503・0.66・0.749、B♭ の写し 1.19・0.843・1.095・1.161、E♭ の写し 0.946・0.868・0.857・0.845
- ふるいの写しは元より小さい (実効値の比 0.723・0.833・0.889・0.973)。synth は wav ごとに大きさをそろえるので、その分を掛けて戻す
- 耳では確かめていない (測定だけ)

- `compose_tablet320.py` (録音だけ。共有する音のふるいは `scala.py` で先に掛ける)
- mp4 は 960×540、15 コマ/秒、23.0 MiB (映像 200k)

```bash
# 音は tablet319.mp4 の音 (src/tablet319.wav)。共有する音だけを残す写しを 4 つ作る (外す音名は、移す前の高さで)
python3 scala.py src/tablet319.wav src/t319_e1.wav 0,2,3,4,5,7,9,10 18   # 3 半音下げると、ミ♭・ファ・ラ♭・シ♭ だけ
python3 scala.py src/tablet319.wav src/t319_f1.wav 0,1,2,4,6,7,9,11 18   # そのままで、ミ♭・ファ・ラ♭・シ♭ だけ
python3 scala.py src/tablet319.wav src/t319_b2.wav 0,2,4,5,7,9 18        # 4 半音上げると、E♭ の長音階と共有する 6 音だけ
python3 scala.py src/tablet319.wav src/t319_e2.wav 0,2,4,7,9,11 18       # 3 半音下げると、B♭ の長音階と共有する 6 音だけ
python3 analyze_chords.py chords320.json src/tablet319.wav
python3 compose_tablet320.py src chords320.json score_tablet320.json && python3 synth.py score_tablet320.json tablet320.wav
python3 video.py score_tablet320.json tablet320.wav tablet320.mp4
```

## 🎹📄⛪ Requiem BADA — Tablet Sessions CCCXXI · Sette fogli (12/02 の 7 つの録音を、tablet304 とトラック 8・18 に重ねる — 弾いた順に、鍵盤が表, A♯ の短音階と白い鍵盤, ♩=60, 11 分 15 秒)

届いたもの: `20261202_154444.mp3`・`20261202_154631.mp3`・`20261202_154855.mp3`・`20261202_155006.mp3`・`20261202_155114.mp3`・`20261202_155236.mp3`・`20261202_155357.mp3` (12/02 の 15:44〜15:53 に続けて弾いた 7 つの鍵盤の録音。新しい)、`08 トラック 8.wma`・`18 トラック 18.wma` (前と同じ CD)、`tablet304.mp4` (CCCIV · Requiem su due tracce、7 分 15 秒。前と同じファイル)。依頼は「重ねてください」。音は 10。楽器は何も加えない。鍵盤は速さも高さも変えない。167 小節

**読み方** (こちらの判断):

- **「重ねる」= 新しい 7 つの録音を表 (聞こえる側) に、tablet304 と 2 つのトラックを下に**。録音は弾いた順に並べる
- **下に何を敷くかは、録音の音階で決める** (量った)。A♯ の短音階の録音には、同じ音階の tablet304。白い鍵盤の所には、トラック 8 を元の高さで (元がイ短調 = 白い鍵盤)。最後の録音には、トラック 18 を 4 半音下げて (A♯ の短音階になる)
- **黒と白が混ざる所は、鍵盤だけ**にする (合う下が無い)
- 録音の頭の無音 (1.6〜8.7 秒) は使わない。終わりが急に切れている録音は 2 秒で消す (最後の録音は 4 秒)

**7 つの録音** (量った音階と、置いた所):

| 録音 | 音階 (量った) | 曲の中 | 下に敷くもの |
|---|---|---|---|
| 1. 15:44 | A♯ の短音階 95.8% | 0:16〜1:50 | tablet304 |
| 2. 15:46 | A♯ の短音階 93.5% | 1:52〜4:00 | tablet304 |
| 3. 15:48 | A♯ の短音階 98.4% | 5:06〜6:06 | tablet304 |
| 4. 15:50 | A♯ の短音階 96.9% | 6:08〜7:05 | tablet304 (6:40 から自分の消え方で消える) |
| 5. 15:51 | 白い鍵盤が中心 (20〜60 秒は 98.9%)。初めと終わりに黒い鍵盤 | 7:06〜8:12 | 白い鍵盤の所 (7:24〜8:04) にトラック 8 (元の高さ) |
| 6. 15:52 | 黒と白が混ざって始まり、終わりの 25 秒が白い鍵盤 (94.5%) | 8:13〜9:21 | 白い鍵盤の所 (8:57〜9:23) にトラック 8 (元の高さ) |
| 7. 15:53 | A♯ の短音階 98.6% | 9:24〜10:59 | トラック 18 (4 半音下げて) |

**形**:

| 段 | 時刻 | 中身 |
|---|---|---|
| I. Sul Requiem | 0:00 | 初めの 2 小節は無音。0:08 から tablet304。0:16 から 1 つ目、1:52 から 2 つ目。4:00〜5:06 は tablet304 だけ。5:06 から 3 つ目、6:08 から 4 つ目 |
| II. Intermezzo bianco | 7:06 | 5 つ目と 6 つ目。白い鍵盤の所にだけ、トラック 8 が元の高さで入る。ほかは鍵盤だけ |
| III. Ritorno | 9:24 | 7 つ目。下にトラック 18 (A♯ の短音階)。トラック 18 の終わりの和音と一緒に、11:01 に閉じる |

- **4:00〜5:06 を tablet304 だけにした理由**: tablet304 は 4:40〜5:05 に白い鍵盤へ行く。そこに黒い鍵盤の録音を重ねるとぶつかる。3 つ目と 4 つ目は、その後ろに置いた
- **置く所**: 1 秒ずつ動かして、濁りの指数が小さい所 (1 つ目 0:16、2 つ目 1:52、3 つ目 5:06、4 つ目 6:08)。トラック 8 は元の 137 秒から (5 つ目) と 190 秒から (6 つ目)、トラック 18 は元の 68.5 秒から
- トラック 8 は、tablet304 の中では 1 半音上げて鳴っている。ここでは同じテープを元の高さで回す (白い鍵盤は、黒い鍵盤の半音下)

**比** (鍵盤が 4、下が 1 = 6 dB。約 8 秒の窓ごとに量って、下のつまみを決める):

| | 値 |
|---|---|
| 量った窓 50 個 (鍵盤 − 下) | 平均 5.99 dB。6.0 ± 0.1 に入る窓 45 個 |
| 外れる窓 5 個 | 4.6〜7.0 dB (つまみが限り 0.25・2.0 で止まる窓 4 個と、その隣の 1 個) |
| 鍵盤が休む所 (4:00〜5:06) | tablet304 を、鍵盤の平均の 3 dB 下に (−25.6 dB)。窓は 1 つ (tablet304 の自分の強弱のまま) |
| 息をひそめる窓 7 個 (つまみを半分に) | 4 秒ごとの濁りの指数が 0.40 以上の所: 0:40〜0:56、1:44〜1:52、2:16〜2:24、2:32〜2:48、9:24〜9:31。鍵盤より 11.0〜13.0 dB 下 |
| 深くひそめる窓 2 個 (0.2 倍) | 5:37〜5:52。tablet304 がもう 1 度白い鍵盤へ行く所 (5:38〜5:48) に、3 つ目 (黒い鍵盤) が重なる。鍵盤より 18.4〜20.0 dB 下 |

**確かめる** (測った):

| | 値 |
|---|---|
| 長さ / 平均 / 山 | 11:15 / −22.6 / −3.7 dB |
| 鍵盤の大きさ (録音ごと) | −21.9〜−23.4 dB (平均 −22.6) |
| 濁りの指数 (鍵盤と下が一緒の所、8 秒窓 103 個) | 中央 0.219。0.34 を超える窓 5 個、0.40 を超える窓 0 個 |
| 白い鍵盤の所のトラック 8 | 白い鍵盤の中 99.0% (5 つ目)・97.5% (6 つ目)。濁りの指数 0.268・0.246 |
| tablet304 (1〜2 つ目の下 / 3〜4 つ目の下) | A♯ の短音階の中 94.7% / 96.8% |
| トラック 18 (7 つ目の下) | A♯ の短音階の中 87.8%。濁りの指数 0.212 |
| 静かな穴 (−45 dB 未満の 0.5 秒窓) | 初めの音から終わりの音まで 0 個 |

- 録音のつなぎ目は、0.6〜2.4 秒。いちばん小さい所で −35 dB (6 つ目 → 7 つ目)
- いちばん大きい 1 秒は 2:46 の −16.0 dB (2 つ目)
- 耳では確かめていない (測定だけ)

- `compose_tablet321.py` (録音だけ。ふるいは使わない)
- mp4 は 960×540、15 コマ/秒、25.4 MiB (映像 190k)

```bash
# 音は、届いた mp3・wma・mp4 をそのまま wav にしたもの (src/r154444.wav … r155357.wav、tablet304.wav、track08.wav、track18.wav)
python3 analyze_chords.py chords321.json src/r154444.wav src/r154631.wav src/r154855.wav src/r155006.wav src/r155114.wav src/r155236.wav src/r155357.wav src/tablet304.wav src/track08.wav src/track18.wav
python3 compose_tablet321.py src chords321.json score_tablet321.json && python3 synth.py score_tablet321.json tablet321.wav
python3 video.py score_tablet321.json tablet321.wav tablet321.mp4
```

## 🎻🎹🕊️ Requiem BADA — Tablet Sessions CCCXXII · La grande ricetta, senza parole (tablet318 から声を取り除いて、曲を作り換える — 3 つのトラックと 12/02 の鍵盤と土台だけで, G♭ の長音階と A♯ の短音階, ♩=60, 9 分 39 秒)

届いたもの: 新しい音は無い。依頼は「tablet318から音声を取り除いて、曲を作り換えてください」。CCCXVIII (tablet318) の声を全部外す。残る音は 7 つ (トラック 14・8・18、12/02 の 3 つの鍵盤の録音、土台)。楽器は何も加えない。143 小節

**外したもの** (声は 4 か所にあった):

| 外したもの | 中身 |
|---|---|
| 233 の声 (calma) | 主役だった声。8 つの包 |
| 声に足した広間の響き | 声と一緒に外す |
| 声のための仕掛け (bond) | 声のいる間、曲の言葉の帯域 (250〜4000 Hz) を下げていた。外したので、曲は元の音のまま鳴る |
| 土台 tablet310 の中の声 | tablet310 には tablet209 の声が入っている。土台を、声の入る前の同じ曲 tablet307 (CCCVII) に替えた。tablet310 と同じ G♭ の音階のふるいに通す |

**声を外すだけでは曲にならない所を、3 つ直した** (こちらの判断):

| 所 | CCCXVIII (tablet318) | CCCXXII |
|---|---|---|
| 初め | 2 小節から声、4 小節 (16 秒) からトラック 14 | 全体を 2 小節前へ詰める。2 小節 (8 秒) からトラック 14 と土台 |
| トラックの長さ | 声の長さに合わせて、トラック 8 を途中 (元の 202 秒) で切っていた。12/02 14:23 も 111 秒で切っていた | トラック 8 を自分の終わり (元の 249 秒) まで鳴らす。トラック 14・18 と 12/02 14:23 も終わりまで。曲は 16 秒長くなる |
| 音量 | 声を入れて平均 −22.6 dB | 声が無い分、全体を 1.6 dB 上げて、平均 −22.5 dB |

- **変えない所**: 音階 (トラック 14・18 と土台は G♭ の長音階、トラック 8 と 12/02 の鍵盤は A♯ の短音階)、移す半音 (14 を +2、8 を +1、18 を +1)、順番、段どうしのつまみ (トラック 0.30、鍵盤 0.17、土台 0.11)
- トラックのつなぎ目は、前のトラックの終わりの和音が消えていく中で、次が入る (14 → 8 は 3:20、8 → 18 は 7:02)

**形**:

| 段 | 時刻 | 中身 |
|---|---|---|
| I. Senza parole | 0:00 | 初めの 2 小節は無音。0:08 からトラック 14 (G♭) と土台。0:22 から 12/02 14:15 の鍵盤 (A♯) |
| II. In La diesis | 3:20 | トラック 8 (A♯)。自分の終わりまで。4:55 から 12/02 14:19 |
| III. Orchestra | 7:02 | トラック 18 (G♭)。7:08 から 12/02 14:23。2 つの音階が重なる |
| IV. In paradisum | 8:42 | トラック 18 の終わり。鍵盤と土台と一緒に、9:24 に閉じる |

**確かめる** (測った):

| | 値 |
|---|---|
| 長さ / 平均 / 山 | 9:39 / −22.5 / −3.6 dB |
| 段ごとの音量 | I −23.1、II −21.7、III −22.3、IV −23.6 dB |
| 段のまとまりの大きさ (全体) | トラック −24.4、鍵盤 −28.7 (トラックの 4.2 dB 下)、土台 −30.4 (5.9 dB 下) |
| 濁りの指数 (トラックと、その下; 8 秒窓 123 個) | 0.224 (中央 0.221)。0.34 を超える窓 3 個、0.40 を超える窓 0 個 |
| 静かな穴 (−45 dB 未満の 0.5 秒窓) | 初めの音から終わりの音まで 0 個 |

| 音 | 音階の中の割合 |
|---|---|
| トラック 14 (+2) / トラック 18 (+1) | G♭ の長音階 99.9% / 99.5% |
| トラック 8 (+1) | A♯ の短音階 99.9% |
| 12/02 14:15 / 14:19 / 14:23 | A♯ の短音階 99.9% / 100.0% / 99.9% |
| 土台 tablet307 | G♭ の長音階 99.9% |
| 曲の全部 | 2 つの音階の 8 音の中 100.0% |

- つなぎ目のいちばん小さい所は −26 dB (14 → 8)。鍵盤と土台が続いているので、穴にはならない
- いちばん大きい 1 秒は 3:03 の −17.8 dB
- 耳では確かめていない (測定だけ)

- `compose_tablet322.py` (録音だけ。音階のふるいは `scala.py` で先に掛ける。写しは CCCXVIII と同じで、土台だけ新しい)
- mp4 は 960×540、15 コマ/秒、22.5 MiB (映像 200k)

```bash
# トラックと 12/02 の写しは CCCXVIII と同じ (track14_G・track18_G = 0,2,4,7,9、track08_A・r14*_A = 2,4,7,9,11)。土台だけ新しく作る
python3 scala.py src/tablet307.wav src/tablet307_G.wav 0,2,4,7,9 18      # tablet307.mp4 の音を、G♭ の音階のふるいに
python3 analyze_chords.py chords322.json src/track14.wav src/track08.wav src/track18.wav src/r141515.wav src/r141951.wav src/r142343.wav src/tablet307.wav
python3 compose_tablet322.py src chords322.json score_tablet322.json && python3 synth.py score_tablet322.json tablet322.wav
python3 video.py score_tablet322.json tablet322.wav tablet322.mp4
```

## ⏰🌅🔁 Requiem BADA — Tablet Sessions CCCXXIII · Sveglia gentile (やさしい目覚まし — 同じ節を 6 回くり返し、1 回ごとに半音ずつ上がって、長調へ出る, 変ロ短調 → 変ホ短調 → 変ホ長調, ♩=60, 4 分 55 秒)

届いたもの: `18 トラック 18.wma`・`14 トラック 14.wma` (前と同じ CD)、`tablet319.mp4` (CCCXIX · Sonnifero in Sol bemolle、眠りへ導く曲。前に送ったものと同じファイル)。依頼は「これらの曲で、目覚まし時計より優しく、洗脳的に高揚感がある曲に仕上げてください。」。音は 3 つ。楽器は何も加えない。72 小節。**これは音楽で、薬ではない**

**読み方** (こちらの判断):

- **「目覚まし時計より優しく」= 急に鳴らない**。ほとんど無音から始めて、少しずつ大きくする。いちばん大きい所も、これまでの曲と同じくらいに抑える。終わりは、小さな長調の和音
- **「洗脳的」= 音楽の作り方として読む**。同じ節が、止まらずに、くり返される (これまでの「洗脳的」と同じ読み方)。聞く人を操るものではない
- **「高揚感」= 上がっていく**。くり返すたびに、半音ずつ速く・高く、2.5 dB ずつ大きく。6 回の短調の後、同じ主音の長調へ出る
- **tablet319 (眠りの曲) = 下に敷く**。眠りの底から起きる向きへ、後ろの所から前へさかのぼる

**くり返す節**: トラック 18 の初めの節 (元の 0.75〜32.9 秒、32 秒)。主和音で始まり、属和音で終わるので、そのまま頭へ戻れる。テープのように、速さごと移す

| 回 | 時刻 | 移す半音 | 調 | 速さ | 節の大きさ | 下の tablet319 |
|---|---|---|---|---|---|---|
| 1 | 0:24 | −4 | 変ロ短調 | 0.79 倍 | −36.5 dB | −5 半音、元の 476 秒から |
| 2 | 1:05 | −3 | ロ短調 | 0.84 倍 | −34.0 dB | −4 半音、420 秒から |
| 3 | 1:43 | −2 | ハ短調 | 0.89 倍 | −31.5 dB | −3 半音、342 秒から |
| 4 | 2:19 | −1 | 嬰ハ短調 | 0.94 倍 | −29.0 dB | −2 半音、272 秒から |
| 5 | 2:53 | +0 | ニ短調 | 1.00 倍 | −26.5 dB | −1 半音、210 秒から |
| 6 | 3:25 | +1 | 変ホ短調 | 1.06 倍 | −24.0 dB | そのまま、130 秒から |

- tablet319 は、節の半音 − 1 で移す。その調の平行長調になる (たとえば、変ホ短調の節には G♭ の長音階の tablet319)
- tablet319 の所は、2 秒ずつ動かして、節との濁りの指数が小さい所
- 比は、節が 4、tablet319 が 1 (6 dB 下)。回ごとに量って、つまみを決める

**形**:

| 段 | 時刻 | 中身 |
|---|---|---|
| I. Buio — 眠りの底 | 0:00 | 初めの 2 小節は無音。0:08 から tablet319 だけ (5 半音下げて、ゆっくり、−40 dB) |
| II. Mantra — 同じ節を 6 回 | 0:24 | 上の表の 6 回。1 回は 40 秒から 30 秒へ、だんだん短くなる |
| III. Aurora — 長調へ | 3:55 | 変ホ短調 → 変ホ長調。トラック 14 の中ほどの長調の節 (元の 71.5〜106 秒、2 半音上げて)。tablet319 は元の高さで、変ホ長調と共有する 4 音 (ミ♭・ファ・ラ♭・シ♭) だけ |
| IV. Buongiorno — おはよう | 4:26 | トラック 14 の自分の終わり (元の 204 秒から)。小さな長調の和音で、4:44 に消える |

**確かめる** (測った):

| | 値 |
|---|---|
| 長さ / 平均 / 山 | 4:55 / −26.5 / −4.5 dB |
| 段ごとの音量 (上がっていく) | −39.8 → −35.5 → −33.2 → −30.6 → −28.2 → −25.6 → −23.0 → −20.9 (長調) → −24.6 dB (終わり) |
| 節 − tablet319 (6 回) | 6.0〜6.3 dB |
| 濁りの指数 (6 回 / 長調) | 0.181・0.181・0.194・0.161・0.225・0.171 / 0.252。8 秒窓 48 個の中央 0.182、0.30 を超える窓 0 個 |
| 静かな穴 (−45 dB 未満の 0.5 秒窓) | 初めの音から終わりの音まで 0 個 |

| 音 | 音階の中の割合 |
|---|---|
| 節 (6 回) | その調の短音階 (導音も入れて) 94.1〜97.3% |
| 下の tablet319 (6 回) | その調の平行長調 100.0% |
| 長調の節 (トラック 14) | 変ホ長調 94.7% |
| 長調の所の tablet319 | 共有する 4 音 98.2% |

- 初めの音は 0:10 (tablet319 が 0:08 から 3 秒かけて入る)。いちばん大きい 1 秒は 4:22 の −16.4 dB (長調の節の終わり)
- 長調へ出る所 (3:55) は、トラック 14 の節が小さく始まるので、4 秒ほど −25 dB に下がってから、ふくらむ
- つまみ (基準 0.10 に掛ける量): 節 0.549・0.752・1.0・1.342・1.773・2.419、tablet319 0.814 (出だし)・0.573・0.703・0.650・0.763・0.578・0.704、長調の節 3.671、終わり 3.370、長調の所の tablet319 1.220
- 耳では確かめていない (測定だけ)

- `compose_tablet323.py` (録音だけ。長調の所の tablet319 は、`scala.py` で共有する 4 音だけを残した写し。CCCXX と同じ写し)
- mp4 は 960×540、15 コマ/秒、17.9 MiB (映像 400k)

```bash
# 音は、届いた wma・mp4 をそのまま wav にしたもの (src/track18.wav、track14.wav、tablet319.wav)
python3 scala.py src/tablet319.wav src/t319_f1.wav 0,1,2,4,6,7,9,11 18   # ミ♭・ファ・ラ♭・シ♭ だけを残す
python3 analyze_chords.py chords323.json src/track18.wav src/track14.wav src/tablet319.wav
python3 compose_tablet323.py src chords323.json score_tablet323.json && python3 synth.py score_tablet323.json tablet323.wav
python3 video.py score_tablet323.json tablet323.wav tablet323.mp4
```

## 🎹🌙📄 Requiem BADA — Tablet Sessions CCCXXIV · Due fogli (tablet319 に、12/02 の 2 つの録音を重ねる — 弾いた順に、鍵盤が表。白い鍵盤の所では、眠りの曲が半音下がる, G♭ の長音階と白い鍵盤, ♩=60, 10 分 27 秒)

届いたもの: `tablet319.mp4` (CCCXIX · Sonnifero in Sol bemolle、眠りへ導く曲。前に送ったものと同じファイル)、`20261202_155357.mp3` (12/02 15:53、1 分 39 秒。CCCXXI の 7 つ目と同じ)、`20261202_164010.mp3` (12/02 16:40、8 分 22 秒。新しい)。依頼は「重ねてください」。音は 3 つ。楽器は何も加えない。鍵盤は速さも高さも変えない。155 小節

**読み方** (こちらの判断):

- **「重ねる」= 2 つの鍵盤の録音を表 (聞こえる側) に、tablet319 を下に**。録音は弾いた順 (15:53 → 16:40)
- **長さがほぼ同じ**: 2 つの録音を続けると 9 分 53 秒。tablet319 の音は 10 分 4 秒。tablet319 は初めから終わりまで、そのまま回す
- **16:40 の録音は、途中で白い鍵盤へ行く** (量った)。白い鍵盤は、黒い鍵盤の半音下。その所では、tablet319 の同じテープを 1 半音下げて回す (CCCIV で、裏のトラックを半音下げたのと同じ考え方)
- 録音の頭の無音 (3.4 秒・4.4 秒) は使わない。15:53 の終わりは急に切れているので、2 秒で消す

**16:40 の録音の中身** (量った):

| 録音の秒 | 曲の中 | 音 | 下の tablet319 |
|---|---|---|---|
| 4〜100 | 1:52〜3:28 | とても静かに、まばらに始まる (−31〜−20 dB)。G♭ の音階にドとミが混ざる | そのまま。つまみは下の限り |
| 100〜224 | 3:28〜5:32 | 黒い鍵盤 (G♭ の長音階 87〜97%) | そのまま |
| 228〜330 | 5:36〜7:18 | 白い鍵盤 (90%) | 1 半音下げて、シ♭になる音を外した写し (白い鍵盤の 6 音だけ) |
| 330〜458 | 7:18〜9:26 | 黒い鍵盤へ戻る (93%) | そのまま |
| 458〜476 | 9:26〜9:44 | もう 1 度、白い鍵盤 (短く) | 深くひそめる (0.2 倍)。テープは回したまま |
| 476〜502 | 9:44〜10:10 | 黒い鍵盤。終わり | そのまま。自分の消え方で消えていく |

- 1 半音下げると、G♭ の長音階はヘ長調になる。ヘ長調のシ♭だけは白い鍵盤に無いので、その音 (元のシ) の高さを 18 dB 下げた写しを使う
- 黒と白の境目は、鍵盤が 2 秒ほど休む所 (録音の 226〜228 秒) と、すぐに替わる所 (330 秒)。下は 2 秒で入れ替わる

**形**:

| 段 | 時刻 | 中身 |
|---|---|---|
| I. Primo foglio | 0:00 | 初めの 2 小節は無音。0:08 から tablet319。0:12 から 15:53 の録音 |
| II. Secondo foglio | 1:52 | 16:40 の録音。静かに始まり、3:28 あたりから大きくなる |
| III. Bianco | 5:36 | 白い鍵盤。tablet319 は半音下がる |
| IV. Ritorno | 7:18 | 黒い鍵盤へ戻る。tablet319 も元の高さに戻る |
| V. Fine | 9:26 | 短い白い鍵盤の後、tablet319 が消えていく中で、鍵盤が 10:10 に終わる |

**比** (鍵盤が 4、下が 1 = 6 dB。約 8 秒の窓ごとに量って、下のつまみを決める):

| | 値 |
|---|---|
| 量った窓 65 個 (鍵盤 − 下) | 平均 5.55 dB。6.0 ± 0.1 に入る窓 51 個 |
| 外れる窓 14 個 | 16:40 の録音がとても小さい所 8 個 (−3.6〜5.8 dB。下のつまみが下の限りで止まる)、鍵盤が小さくなる 5:03〜5:35 の 4 個 (3.0〜3.9 dB。床で止まる)、ほか 2 個 |
| つまみの限り | 0.18〜2.8 (−15〜+9 dB)。tablet319 は後ろへ行くほど小さくなる曲なので、上の限りを広げた (眠りへ降りた分を戻すだけ) |
| 下げない床 | 鍵盤がとても小さい所でも、下は「鍵盤の平均 − 16 dB」より下げない (静かな穴を空けない) |
| 息をひそめる窓 6 個 (つまみを半分に) | 4 秒ごとの濁りの指数が 0.40 以上の所: 2:16〜2:40、2:56〜3:04、5:58〜6:14。鍵盤より 7.5〜12.0 dB 下 |
| 深くひそめる窓 2 個 (0.2 倍) | 9:26〜9:44 (短い白い鍵盤)。鍵盤より 13.1〜25.6 dB 下 |

**確かめる** (測った):

| | 値 |
|---|---|
| 長さ / 平均 / 山 | 10:27 / −22.7 / −4.7 dB |
| 段ごとの音量 | 15:53 −22.3、16:40 の静かな初め −30.0、黒い鍵盤 −22.8、白い鍵盤 −21.2、戻った所 −21.0、終わり −21.5 dB |
| 濁りの指数 (8 秒窓 132 個) | 中央 0.220。15:53 の所 0.196、16:40 の初め〜黒い鍵盤 0.228、白い鍵盤 0.264、戻った所 0.178 |
| 白い鍵盤の所 | 鍵盤は白い鍵盤の中 90.1%、下は 100.0% |
| 黒い鍵盤の所 | 鍵盤は G♭ の長音階の中 96.0% (15:53)・88.8% (16:40 の初め〜)・93.4% (戻った所)、下は 99.9% |
| 静かな穴 (−45 dB 未満の 0.5 秒窓) | 初めの音から終わりの音まで 0 個 |

- **残した濁り**: 16:40 の録音の出だし (1:56〜2:08) は、4 秒ごとの指数が 0.41〜0.54。鍵盤が G♭ の音階にドとミを混ぜて弾く所。ここで下をひそめると、鍵盤がまばらなので、−45 dB を下回る窓が 3 つ出る。穴を空けない方を選んだ (鍵盤 −42 dB、下 −38 dB の、とても静かな所)
- 白い鍵盤の中でも、鍵盤が黒い鍵盤に触れる所 (5:58〜6:14) は、下をひそめる
- いちばん大きい 1 秒は 6:24 の −15.8 dB (白い鍵盤の所)
- 耳では確かめていない (測定だけ)

- `compose_tablet324.py` (録音だけ。CCCXXI と同じ作り。白い鍵盤用の写しは `scala.py` で先に作る)
- mp4 は 960×540、15 コマ/秒、24.3 MiB (映像 200k)

```bash
# 音は、届いた mp3・mp4 をそのまま wav にしたもの (src/r155357.wav、r164010.wav、tablet319.wav)
python3 scala.py src/tablet319.wav src/t319_w.wav 11 18      # 元のシを 18 dB 下げる (1 半音下げると、シ♭が無くなる)
python3 analyze_chords.py chords324.json src/r155357.wav src/r164010.wav src/tablet319.wav
python3 compose_tablet324.py src chords324.json score_tablet324.json && python3 synth.py score_tablet324.json tablet324.wav
python3 video.py score_tablet324.json tablet324.wav tablet324.mp4
```

## 🎹🔔📜 Requiem BADA — Tablet Sessions CCCXXV · Contrapunctus XIV risonante (バッハのコントラプンクトゥス 14 の主題を、tablet324 の音の、倍音の共鳴で鳴らす — 発振器も楽器も足さない, 変ホ短調 ⇄ ニ短調, ♩=60, 10 分 27 秒)

届いたもの: 新しい音は無い。依頼は「リシンの曲は、バッハのコントラプンクトゥス14に、坂本龍一教授の変革の世紀を、倍音で出来る共鳴曲が、tablet324に接続して、作ってください」。音は tablet324 (CCCXXIV · Due fogli) だけ。155 小節。**これは音楽で、薬ではない**

**読み方** (こちらの判断):

- **「リシンの曲」= この曲の呼び名**として受け取った。物質としては扱っていない
- **「倍音で出来る共鳴曲」= 共鳴だけで鳴る曲**。ピアノの鍵盤を、音を出さずに押さえておくと、その弦は、ほかの音に共鳴して鳴る。共鳴するのは、弦の倍音と同じ高さの音だけ。ここでは、フーガの音符 1 つ 1 つを「押さえておく鍵盤」にして、tablet324 の音で鳴らす
- **「tablet324に接続して」= tablet324 を、共鳴器につなぐ** (鳴らす側にする)。tablet324 は初めから終わりまでそのまま鳴り、その音に共鳴して、フーガが鳴る
- **「坂本龍一教授の変革の世紀」= 市販の曲なので、録音も旋律も使わない**。題の言葉「変革」(変わっていくこと) だけを借りた: tablet324 の音が、共鳴を通って、フーガの音に変わっていく

**バッハから使ったもの** (『フーガの技法』の未完の三重フーガ、ニ短調):

| 使ったもの | 音 |
|---|---|
| 第 1 主題 | レ・ラ・ソ・ファ・ソ・ラ・レ (全音符 2 つ、2 分音符 4 つ、全音符 1 つ) |
| その答え | ラ・レ・ド・シ♭・ド・レ・ラ |
| 鏡の形 | ラ・レ・ミ・ファ・ミ・レ・ラ (主音と属音を入れ替えて、上がる所を下がる) |
| 第 3 主題の頭の 4 音 | B-A-C-H = シ♭・ラ・ド・シ |
| 未完であること | 終わりは、主題の 5 つ目の音で途切れる |

- **使わなかったもの**: 第 2 主題 (駆け足の 8 分音符)。共鳴は鳴り始めるのに時間がかかるので、速い音は鳴らせない。バッハの対旋律も写していない。主題の入りの順番と、主題どうしの重ね方は、こちらで組んだ
- 主題の音は、こちらの記憶で書いた。外の楽譜のページは、この環境からは読めなかった。確かな所だけを使っている
- 主題と鏡の形は、同時に鳴らすと、全部が 5 度・3 度・6 度・オクターブになる。B-A-C-H は全音符で、主題の頭から重ねる

**調** (共鳴の地図を量って決めた):

| tablet324 の所 | よく共鳴する音 (共鳴 ÷ 録音) | 主題の調 |
|---|---|---|
| 黒い鍵盤の所 | ミ♭・ファ・ソ♭・ラ♭・シ♭・レ♭ が −13〜−22 dB。レ・ソ・ラは −31〜−48 dB | 1 半音上げて、変ホ短調 (第 1 主題は、黒い鍵盤だけになる) |
| 白い鍵盤の所 (5:36〜7:18) | レ・ミ・ファ・ソ・ラ・ド・シ が −12〜−22 dB | 元のニ短調。B-A-C-H が元の高さで鳴る |

**形** (バッハの 2 分音符 1 つ = 3 秒。主題 1 つは 30 秒):

| 段 | 時刻 | 中身 |
|---|---|---|
| I. Soggetto primo | 0:14 | 変ホ短調。バスに第 1 主題、0:44 テノールに答え、1:14 アルトに主題 |
| II. Lontano | 1:56 | ソプラノに鏡の形。鍵盤がとても静かな所なので、共鳴も遠い (−35 dB) |
| III. Inversus | 3:30 | テノールに答え。4:00 主題 (バス) と鏡の形 (アルト) を同時に。4:30 主題 (アルト) と鏡の形 (テノール) |
| IV. B-A-C-H | 5:38 | 白い鍵盤の所。主題が元のニ短調に戻る (バス)。6:08 主題 (アルト) に、B-A-C-H がオクターブで重なる。6:38 主題 (ソプラノ) と鏡の形 (テノール) |
| V. Combinatio | 7:22 | 変ホ短調へ戻る。主題と B-A-C-H (1 半音上)。7:52 主題と鏡の形。8:22 答えと主音の保続。8:52 主題と低い B-A-C-H |
| VI. Il nome | 9:26 | 鍵盤がドとシを行き来する所。B-A-C-H が元の高さで、もう 1 度 |
| VII. Incompiuta | 9:46 | 主題と B-A-C-H。10:07、主題の 5 つ目の音で途切れる。tablet324 が 10:10 に終わる |

- B-A-C-H の入り (6:08) は、鍵盤がシ♭に触れる所に合わせた。白い鍵盤の所の初め (5:38) では、シ♭の共鳴が −26〜−34 dB しか無い。6:08 からは −16〜−19 dB

**共鳴の作り** (`risonanza.py`):

- 音符ごとに、tablet324 の音を、基音の 1〜12 倍の高さ (4200 Hz まで) の共鳴器に通す。倍音 k の重みは 1/k
- 共鳴器の幅は、0.9 Hz か、高さの 0.3% の、広い方。2 極の共鳴を 2 段。隣の音の高さは通さない
- 音符が終わった後は、2.5 秒かけて消す (ダンパーがゆっくり降りる)
- 音符ごとに量って、共鳴の大きさを tablet324 に対してそろえる (倍率 0.15〜4.0、中央 0.80。上の限りで止まる音符 8 個)。音符の中で急に大きくなる山は、平均の 4 dB 上までに抑える
- 発振器も楽器の音も足していない。聞こえる響きは、全部、tablet324 の音が通り抜けたもの

**確かめる** (測った):

| | 値 |
|---|---|
| 長さ / 平均 / 山 | 10:27 / −21.2 / −2.7 dB |
| 音符 / 入り | 160 個 / 27 個 |
| 共鳴 − tablet324 (段ごと) | +2.3〜+3.2 dB。VI は +4.4、VII は +3.8 (目当ては +3.0 = エネルギーで 2 対 1) |
| 共鳴 − tablet324 (3 秒ごと、153 個) | 中央 +2.7 dB (10% +0.1、90% +4.7) |
| 狙った音名で鳴っている割合 (音符ごと) | 中央 94% (10% の音符は 77% 以下、いちばん小さい 40%)。第 3 倍音の 5 度まで入れると、中央 99% (いちばん小さい 91%) |
| 共鳴の音階 | I 99.1%・III 99.5%・V 99.3% (変ホ短調とド)、IV 99.5% (ニ短調とシ)、VI 99.7% |
| 濁りの指数 (共鳴と tablet324、8 秒窓 104 個) | 中央 0.154。0.40 を超える窓 3 個 |
| tablet324 の大きさ | 元より 3.0 dB 小さく (−25.7 dB)。つまみは動かしていない |
| 静かな穴 (−45 dB 未満の 0.5 秒窓) | 初めの音から終わりの音まで 0 個 |

- 段ごとの音量: I −20.6、II −32.7、III −19.6、IV −19.8、V −19.0、VI −22.7、VII −18.9 dB。いちばん大きい 1 秒は 6:25 の −13.5 dB
- 濁りが残る所は 2 つ。6:00〜6:08 (主題のラに、鍵盤のシ♭が重なる) と、9:28〜9:40 (B-A-C-H の半音が、鍵盤のドとシに重なる)。4 秒ごとの指数は 0.45〜0.49
- 耳では確かめていない (測定だけ)。共鳴の音色が心地よいかどうかは、測定では分からない

- `compose_tablet325.py` (フーガの音符と、2 つの段の楽譜)、`risonanza.py` (倍音の共鳴)
- mp4 は 960×540、15 コマ/秒、24.4 MiB (映像 200k)

```bash
# 音は tablet324.mp4 の音 (src/tablet324.wav) だけ
python3 compose_tablet325.py notes notes325.json                               # フーガの音符を書き出す
python3 risonanza.py src/tablet324.wav notes325.json src/rison325.wav          # tablet324 の音を、音符ごとの倍音の共鳴器に通す
python3 analyze_chords.py chords325.json src/tablet324.wav src/rison325.wav
python3 compose_tablet325.py src chords325.json score_tablet325.json && python3 synth.py score_tablet325.json tablet325.wav
python3 video.py score_tablet325.json tablet325.wav tablet325.mp4
```

## 🎤🔁🎹 Requiem BADA — Tablet Sessions CCCXXVI · Incipit, tre volte (声の初めの言葉を 3 回くり返して始め、5 つの鍵盤の録音と 3 つの曲を、濁らないようにミックスする — 声は、高さの合う色の鍵盤の所へ, 白い鍵盤と黒い鍵盤, ♩=60, 12 分 59 秒)

届いたもの: 鍵盤の録音が 5 つ (`20261204_201624.mp3`・`20261207_154830.mp3`・`20261207_155530.mp3`・`20261207_155752.mp3`・`20261207_160014.mp3`。どれも新しい)、曲が 3 つ (`tablet89.mp4`・`tablet209-4.mp4`・`tablet324.mp4`。前と同じファイル)。依頼は「これらの曲を、声の"命を受けたも得た、用心という聞こえを始めに、洗脳的に発して、雑音に鳴らないように、声を使って、全部をミックスしてください」。音は 8 つ。楽器は何も加えない。鍵盤は速さも高さも変えない。193 小節。これは音楽で、薬ではない

**読み方** (こちらの判断):

- **「声」= tablet209 の中の光輪様の声**。前に tablet209 から取り出した、声だけの音 (3 分 19 秒) を、乾いたまま使う
- **「"命を受けたも得た、用心" という聞こえを始めに」= 声の初めの言葉を、曲の頭に置く**。声の初めの 10 秒 (声の 5.4〜15.7 秒) を「初めの言葉」とした。大きさの山が 3 つ (5.4・7.5・11.5 秒から) あり、次の山 (15.8 秒) の前の小さくなる所で消す
- **言葉そのものは、こちらでは聞き取れていない**。切り出す所は、声の大きさの形だけで決めた。聞き取りの道具のモデルは、この作業の場のネットワークからは取れなかった (方針で止められている。回り道はしていない)。違っていたら、秒で教えてもらえれば置き直す
- **「洗脳的に発して」= 音楽の作り方として読む** (くり返しで引き込む): 同じ言葉を、同じ間隔 (12 秒 = 3 小節) で 3 回。3 回目は、そのまま声の続きへ進む。同じ言葉は、後で 3 回戻る (3 つ目の録音の入り、4 つ目の録音の入り、曲の終わり)
- **「雑音に鳴らないように」= 濁らせない** (下の「濁らせないために」)
- **「全部をミックス」= 8 つとも使う**。5 つの鍵盤の録音は、弾いた順に 1 つずつ (表)。3 つの曲は、鍵盤の下に敷くテープ

**8 つの音の使い方**:

| 音 | 長さ | 使い方 |
|---|---|---|
| 12/04 20:16 の鍵盤 | 2:29 | 1 つ目。0:50 から |
| 12/07 15:48 の鍵盤 | 3:37 | 2 つ目。3:22 から |
| 12/07 15:55 の鍵盤 | 2:10 | 3 つ目。7:02 から |
| 12/07 15:57 の鍵盤 | 2:11 | 4 つ目。9:15 から |
| 12/07 16:00 の鍵盤 | 0:57 | 5 つ目。11:29 から |
| tablet89 | 6:31 | 初めの声の下、1・3・5 つ目の鍵盤の下。初めから終わりまで 1 回通して回し、曲の終わりに頭へ戻る |
| tablet209 | 11:51 | 声 (取り出したもの)。2 つ目の鍵盤の下に、声のいない真ん中の所 (元の 3:32〜6:17。トラック 8 とトラック 18) |
| tablet324 | 10:27 | 4 つ目の鍵盤の下に、黒い鍵盤の所 (元の 7:16〜9:31) |

- 鍵盤の長さは、音の始まりから終わりまで (録音の頭の無音 3〜7 秒は使わない)。終わりが急に切れている録音は、1〜2 秒で消す
- tablet209 の中の声は重ねない (声は 1 つだけ)。tablet209 の初めと終わりには声が入っているので、使わない

**鍵盤の色** (2 秒ごとに、黒い鍵盤の音の割合を量った。55% 以上 = 黒、15% 以下 = 白、その間 = 混ざる):

| 録音 | 曲の中 | 色 | 下のテープ |
|---|---|---|---|
| 1 つ目 | 0:50〜1:17 | 黒 | tablet89 を 1 半音上げて (G♭ の長音階になる) |
| | 1:17〜2:10 | 白 | tablet89 をそのままの高さで。白い鍵盤の音だけを残した写し |
| | 2:10〜2:30 | 黒 | 1 半音上げて |
| | 2:30〜3:19 | 白 | そのまま |
| 2 つ目 | 3:22〜4:40、4:46〜5:56、6:24〜6:59 | 白 | tablet209 を 5 半音下げて (白い鍵盤だけになる。トラック 8 は元の高さに戻る) |
| | 5:56〜6:14 | 黒 | tablet209 を 4 半音下げて (A♯ の短音階になる) |
| | 4:40〜4:46、6:14〜6:24 | 混ざる | 鍵盤だけ (テープは音を出さずに回り続ける) |
| 3 つ目 | 7:02〜7:30、7:36〜9:12 | 白 | tablet89 の続き (そのまま) |
| | 7:30〜7:36 | 混ざる | 鍵盤だけ |
| | 8:24〜8:28 | 鍵盤が休む | テープは続ける (止めると、ここが −43 dB まで下がった) |
| 4 つ目 | 9:15〜9:59、10:09〜10:15、10:21〜11:26 | 黒 | tablet324 の黒い鍵盤の所 (そのまま) |
| | 9:59〜10:09、10:15〜10:21 | 混ざる | 鍵盤だけ |
| 5 つ目 | 11:29〜12:10 | 白 | tablet89 の続き (そのまま) |
| | 12:10〜12:23 | 黒 | 1 半音上げて。tablet89 は、自分の終わり方で消えていく |

- 白い鍵盤は、黒い鍵盤の半音下。だから、同じテープを半音だけ動かすと、鍵盤の色に合う (CCCXXIV と同じ考え方)。動かした後に音階から外れる音は、先に 18 dB 下げた写しを使う (`scala.py`)
- 量った結果: 鍵盤の白い所は、白い鍵盤の中 98.4%。黒い所は、黒い鍵盤の音階の中 94.0%。下のテープは、どの段も 99.7〜100.0%

**声の高さと、置く所** — 初めは「声は白い鍵盤の音に合う」と読んで、声を全部、白い鍵盤の所へ置いた。基音を量ると、声の高さは話の中で動いていた (全体の中央 191 Hz = G と G♭ の間。伸ばした音は、白い鍵盤 42%・黒い鍵盤 58%)。読みは外れていたので、包ごとに量って置き直した:

| 包 | 声の秒 | 伸ばした音の高さ (量った) | 白い所へ置く | 黒い所へ置く | 置いた所 | 置いた後 |
|---|---|---|---|---|---|---|
| 初めの言葉 | 5.4〜15.7 | E 25%・A 27%・A♭ 23%・F 12% | 0.383 | 0.399 | 0:08・0:20・0:32、7:09 (白)、9:16 (黒)、12:30 | 0.36〜0.42 |
| 1 (初めの言葉と続き) | 5.4〜23.4 | 続きは A♭ 82% | 0.399 | 0.381 | 0:32〜0:50。鍵盤の前 | 0.42 |
| 2 | 23.9〜39.8 | A♭ 62%・G 28% | 0.372 | 0.377 | 0:50。黒 | 0.34 |
| 3 | 40.2〜49.4 | A♭ 65%・G♭ 19% | 0.395 | 0.359 | 1:07。黒 | 0.34 |
| 4 | 51.0〜70.6 | G♭ 41%・F 19%・G 17% | 0.397 | 0.364 | 2:00。白 10 秒、黒 10 秒 | 0.37 |
| 5 | 71.2〜81.6 | G♭ 81%・F 18% | 0.427 | 0.345 | 2:20。黒 | 0.32 |
| 6 | 82.5〜101.5 | A 71%・G♭ 29% | 0.340 | 0.438 | 2:38。白 | 0.29 |
| 7 | 102.2〜122.4 | A 61%・B♭ 31% | 0.368 | 0.427 | 3:54。白 | 0.34 |
| 8 | 122.8〜145.5 | D 56%・G 21%・G♭ 20% | 0.358 | 0.422 | 5:06。白 | 0.32 |
| 9 | 146.0〜166.6 | G♭ 51%・D♭ 49% | 0.406 | 0.375 | 5:55。黒 | 0.35 |
| 10 | 167.2〜179.2 | 量れない | 0.381 | 0.379 | 6:44。白 | 0.35 |
| 11 | 179.7〜190.6 | B 62%・A♭ 18%・A 18% | 0.377 | 0.454 | 11:38。白 | 0.38 |
| 12 | 191.8〜195.7 | B 77%・G♭ 23% | 0.343 | 0.446 | 11:50。白 | 0.30 |

- 「白い所へ置く」「黒い所へ置く」は、その包を、鍵盤の白い所・黒い所の全部へ 2 秒ずつずらして置いた時の、濁りの指数の中央 (小さい方が濁らない)。基音の高さと、指数の向きは合っている。話し声なので、指数は目安
- 順番は変えない。1〜3 包目、4〜5 包目、11〜12 包目は、元の声のとおりに続けて話す
- 「初めの言葉」は、白い所と黒い所で差が小さい。初めと終わりの下には、1 つ目の録音の入りと同じ色 (1 半音上げた tablet89) を敷いた。テープは、声の下から、そのまま 1 つ目の録音の下へ続く
- 色を決めた後、その色の所の中で 1 秒ずつずらして、指数がいちばん小さい所へ置いた: 7 包目 0.40 → 0.34、8 包目 0.36 → 0.32、10 包目 0.41 → 0.35、3 つ目の入りの言葉 0.39 → 0.36
- **同じ量り方で比べると** (鍵盤の上の 11 包、4 秒窓 76 個): 全部を白い所へ置いた時は中央 0.389 (0.40 以上が 34 個、いちばん大きい 0.50)。いまは中央 0.334 (0.40 以上が 11 個、いちばん大きい 0.45)
- **量り方の直し**: 指数は、調律を 440 Hz に固定して量った。初めは、道具が曲全体の調律のずれを見積もる作りのままで量っていた。半音の間にいる声では、その見積もりが回ごとに動いて、同じ所の値が 0.40 → 0.45 のように変わった。固定してからは動かない。包ごとの白黒の向きは、どちらの量り方でも同じだった。鍵盤と下の指数 (これまでの章と同じ量り方) は、鍵盤の調律が動かないので、この影響を受けない

**濁らせないために**:

- **声は乾いたまま** (作り換えない)。同じ音を、広間の響きにだけ少し送る。どの包も −21.9 dB にそろえた (初めの言葉は −21.7 dB)
- **声と曲を結ぶ** (CCCIX と同じ): 声のいる間、曲の言葉の帯域 (250〜4000 Hz) は、声の 6 dB 下を超えない。超えた分だけ、超えた瞬間だけ下げる。続けて話す包は、1 つにまとめて結ぶ (包の境目で、曲が戻らないように)
- **鍵盤は重ねない**。下のテープは、鍵盤の色に合わせて替える。色が混ざる所は、鍵盤だけ
- **比は、鍵盤が 4、下が 1** (6 dB)。約 8 秒の窓ごとに量って、下のつまみを決める。濁りの指数が高い窓は、下をひそめる

**形**:

| 段 | 時刻 | 中身 |
|---|---|---|
| Incipit | 0:00 | 初めの 2 小節は無音。0:08・0:20・0:32 に、声の初めの言葉。3 回目は、そのまま声の続きへ (1:16 まで)。下に tablet89 |
| I | 0:50 | 1 つ目の録音 (12/04 20:16)。声の 1 包目が言い終わる所で、黒い鍵盤で入る。声の 4・5 包目は 2:00 から、6 包目は 2:38 |
| II | 3:22 | 2 つ目の録音 (15:48)。下は tablet209 の真ん中。声は 3:54・5:06・5:55・6:44 |
| III | 7:02 | 3 つ目の録音 (15:55)。入りに、初めの言葉が戻る (7:09) |
| IV | 9:15 | 4 つ目の録音 (15:57、黒い鍵盤)。下は tablet324。入りに、初めの言葉が戻る (9:16) |
| V | 11:29 | 5 つ目の録音 (16:00)。声の終わりの 2 包は 11:38 から。tablet89 が自分の終わりまで鳴る |
| Explicit | 12:30 | 初めの言葉がもう 1 度。tablet89 も頭に戻って、消える |

**確かめる** (測った。できあがった mp4 の音で):

| | 値 |
|---|---|
| 長さ / 平均 / 山 | 12:59 / −22.7 / −3.0 dB |
| 段ごとの音量 | 初め −21.4、1 つ目 −21.4、2 つ目 −22.1、3 つ目 −23.6、4 つ目 −24.1、5 つ目 −22.6、終わり −23.3 dB |
| 鍵盤 / 下 / 声 | 鍵盤は平均 −25.0 dB (録音ごとに −24.6〜−25.4)。下はその 6 dB 下。声は −21.9 dB |
| 鍵盤と下の比 (窓 84 個) | 平均 6.12 dB。6.0 ± 0.1 に入る窓 77 個。外れる 7 個は、つまみが限りで止まる所など (テープが小さい 3:20〜3:53 の 4 個、tablet89 が消えていく 12:16〜12:24、4 つ目の静かな入り、ほか 1 個) |
| 声と曲 (言葉の帯域、結んだ後) | 声が、いちばん小さい所で 6.5 dB 上、中央 7.7 dB 上。曲が下がる量は、中央 2.7 dB、いちばん大きい所で 5.4 dB |
| 声と曲の濁りの指数 (4 秒窓 104 個、調律 440 Hz) | 中央 0.351。0.40 以上 24 個、0.50 以上 2 個 |
| 鍵盤と下の濁りの指数 (8 秒窓 135 個) | 中央 0.235。0.34 を超える窓 1 個 (6:40 の 0.36)、0.40 を超える窓 0 個 |
| 息をひそめる窓 | 1 個 (10:28〜10:37。4 秒ごとの指数が 0.40 だった所。下は鍵盤の 11.5 dB 下) |
| 静かな穴 (−45 dB 未満の 0.5 秒窓) | 初めの音から終わりの音まで 0 個。いちばん静かな所は 8:08 の −38.5 dB |

- **残した濁り**: 初めの言葉の出だしの 4 秒は、指数が 0.49〜0.56 (0:08・0:20・0:32・12:30)。ここは鍵盤が無く、下のテープは声より 15〜20 dB 小さい。鍵盤の上では、いちばん大きい窓が 0.45 (2:16〜2:20 と 5:55〜5:59)
- 4 つ目の録音の入り (9:15〜9:25) は、鍵盤がとても静かに始まる (−32 dB)。ここへ初めの言葉を置いたので、静かな谷にならない
- いちばん大きい 1 秒は 1:12 の −16.1 dB (声の 3 包目と、1 つ目の黒い鍵盤)
- 耳では確かめていない (測定だけ)

- `compose_tablet326.py` (録音だけ。鍵盤が表・下を量って決める作りは CCCXXI・CCCXXIV と同じ。声と結ぶ所は CCCIX と同じ `bond.py`)
- mp4 は 960×540、15 コマ/秒、26.66 MiB (映像 160k)

```bash
# 音は、届いた mp3・mp4 をそのまま wav にしたもの (src/r1204_2016.wav・r1207_1548.wav・r1207_1555.wav・r1207_1557.wav・r1207_1600.wav、tablet89.wav、tablet209.wav、tablet324.wav)
# voce209.wav は、前に tablet209 から取り出した声 (「tablet209 (CCIX) から、声だけを拾う」の章)
python3 scala.py src/tablet89.wav src/t89_w.wav 1,3,6,8,10 18      # 白い鍵盤の音だけを残す
python3 scala.py src/tablet89.wav src/t89_b.wav 1,3,6,8,11 18      # 1 半音上げると、G♭ の長音階
python3 scala.py src/tablet209.wav src/t209_s.wav 1,3,6,8,11 18    # 5 半音下げると白い鍵盤、4 半音下げると A♯ の短音階
python3 analyze_chords.py chords326.json src/r1204_2016.wav src/r1207_1548.wav src/r1207_1555.wav src/r1207_1557.wav src/r1207_1600.wav src/tablet89.wav src/tablet209.wav src/tablet324.wav src/voce209.wav
python3 compose_tablet326.py src chords326.json score_tablet326.json && python3 synth.py score_tablet326.json tablet326.wav
python3 video.py score_tablet326.json tablet326.wav tablet326.mp4
```

## 🎤🎼🔁 Requiem BADA — Tablet Sessions CCCXXVII · Incipit e le due tracce (tablet326 の、初めの言葉が聞こえる所に、トラック 18 とトラック 8 を重ねる — 声とトラック 18 は、同じ組み合わせをくり返す, 変ホ短調 = G♭ の長音階, ♩=60, 12 分 59 秒)

依頼は「tablet326に、始めの声の聞こえる個所に、トラック18とトラック8を重ねて、声とトラック18の重なりの洗脳的な組み合わせをして、曲を作ってください」。新しく届いた音は無い。tablet326 の材料 (声・5 つの鍵盤・3 つの曲) に、トラック 18 とトラック 8 (前からある wma) を足す。楽器は何も加えない。鍵盤は速さも高さも変えない。193 小節。これは音楽で、薬ではない

**読み方** (こちらの判断):

- **「tablet326 に」= tablet326 は、そのまま**。声も、鍵盤も、下のテープも、つまみも同じ。その楽譜を読み込んで、段を足す
- **「始めの声の聞こえる個所」= 声の初めの言葉が聞こえる所**。tablet326 では 6 か所ある (0:08・0:20・0:32、7:09、9:16、12:30)
- **「声とトラック 18 の重なりの洗脳的な組み合わせ」= 音楽の作り方として読む**: 同じ言葉に、同じ節を、同じ間合いで重ねて、それをくり返す
- **「トラック 8 を重ねて」= トラック 8 は、いちばん下の地 (じ)**。声とトラック 18 の組み合わせを、下で支える
- **6 か所のうち、重ねたのは 5 か所**。7:09 は白い鍵盤の所で、同じ形では重ねられなかった (下の「白い鍵盤の所」)

**組み合わせの形** (12 秒で 1 つ。初めに 3 回くり返す):

| 言葉の始まりから | 中身 |
|---|---|
| 0 秒 | 声の初めの言葉。声だけで始まる (下に tablet89 が小さく) |
| 3.4 秒 | トラック 18 の頭と、トラック 8 の頭が、一緒に入る |
| 9.6 秒 | 声の言葉が終わる |
| 11〜12 秒 | トラック 18 が消える。トラック 8 は続く |
| 12 秒 | 次の言葉。同じ形をもう 1 度 |

- **3.4 秒は、tablet209 と同じ間合い**。この声は、初めに tablet209 でトラック 18 と重なっていた。そこでは、声の言葉が始まって 3.4 秒後に、トラック 18 の初めの音が入っていた
- 3 回目は、声が言葉の続きへ進むのと同じに、トラック 18 も節の終わり (属和音) まで続く。そこで 1 つ目の鍵盤が入り、ここから先は tablet326 のまま
- 同じ形が、9:16 (4 つ目の鍵盤の入り) と 12:30 (曲の終わり) に戻る

**トラック 18 の高さ** — 声の言葉 (10 秒) との濁りの指数を、高さごとに量った (調律 440 Hz。間合い 3.2〜3.6 秒):

| 高さ | 調 | 声との指数 |
|---|---|---|
| そのまま | ニ短調 | 0.37〜0.42 |
| **1 半音上** | **変ホ短調** | **0.31〜0.32** |
| 1 半音下 | 嬰ハ短調 | 0.31 |
| 2 半音上 | ホ短調 | 0.41 |
| 5 半音下 | イ短調 | 0.42〜0.43 |

- **1 半音上げた** (テープの速さ 1.059 倍)。tablet209 の元の重なり (そのままの高さ) は、この量り方では 0.37〜0.42 で、1 半音上の方が濁らない。初めの下のテープ (1 半音上げた tablet89) とも同じ調になる。1 半音下も同じくらいだが、合う調が曲の中に無い
- 理由は、声の高さの動き (量った): 言葉の 2〜4 秒目は A。4 秒目から G♭ と E♭、6 秒目から A♭ へ移る。トラック 18 が 3.4 秒目に変ホ短調で入ると、そのすぐ後に、声が G♭・E♭・A♭ (変ホ短調の音) へ移る
- 間合いごとの指数 (1 半音上): 0 秒 0.36、2 秒 0.39、2.8 秒 0.34、**3.2〜4.0 秒 0.31〜0.32**、4.8 秒 0.34、5.6 秒 0.42
- 使うのは頭の節: 変ホ短調 → D♭ → C♭ → D♭ → G♭ (ここで消える)。3 回目は、その先の A♭ → B♭ (属和音) まで。声の続き (A♭ のまわり) と、A♭ の和音が重なる
- 1 半音上げると G♭ の長音階から外れる音 (元の C♯・E♭・F♯・G♯・B) は、先に 18 dB 下げた写しを使う (`scala.py`)

**トラック 8 の高さ**:

- トラック 8 は、和音が 2.40 秒ごとに替わる曲 (量った)。調はイ短調
- **6 半音下げた** (テープの速さ 0.707 倍)。イ短調が変ホ短調になり、トラック 18 の 1 半音上と同じ調になる。和音は 3.40 秒ごとになる。これは、声の言葉からトラック 18 までの間合い (3.4 秒) と同じ長さ
- 頭から使う: E♭m → B♭m → C♭ → A♭ → G♭ … 。トラック 18 と同時に、同じ変ホ短調の和音で入る
- 高さごとの指数 (声とトラック 18 に対して、頭から敷いた時): 6 半音下 0.35、6 半音上 0.34、1 半音上 0.37、4 半音下 0.35〜0.38。6 半音上は速くて高い。地には、低くてゆっくりの方を選んだ
- 初めの所では、鳴り続けて、1 つ目の鍵盤が入る所 (0:50) で消える。終わりの所だけは、2 つ目の和音から始めて、長調の和音 (G♭) で消える

**白い鍵盤の所 (7:09)** — 重ねていない:

- 3 つ目の鍵盤は白い鍵盤で弾いている。変ホ短調の組み合わせは、半音ずれて濁るので置けない
- 白い鍵盤に合う高さで、同じ間合い (3.4 秒) にした時の、声との指数: そのまま 0.39、2 半音上 0.43、5 半音下 0.42、7 半音上 0.35、10 半音下 0.39。どれも 1 半音上 (0.32) に届かない
- そのままの高さで小さく重ねる形も作って量った: 声 × トラック 18 が 0.46。鍵盤とは合う (0.21) が、声と曲の指数は 0.361 から 0.372 へ、少し悪くなる。入れない方を選んだ (`WHITE=1` で入れられる)

**大きさ**:

| 段 | 初めと終わり | 9:16 (鍵盤のいる所) |
|---|---|---|
| 声 | −21.7 dB | −21.7 dB |
| トラック 18 | −26.0 dB | −28.0 dB |
| トラック 8 | −32.0 dB | −34.0 dB |
| tablet89 (tablet326 のまま) | −37 dB | — |

- 初めと終わりは鍵盤がいないので、トラック 18 が鍵盤の役 (tablet326 の鍵盤は平均 −25.0 dB)。トラック 8 は、その 6 dB 下 (鍵盤と下のテープの比と同じ)
- 声と結ぶのは tablet326 と同じ: 声のいる間、曲 (足した段も) の言葉の帯域は、声の 6 dB 下を超えない

**確かめる** (測った。できあがった mp4 の音で):

| | 値 |
|---|---|
| 長さ / 平均 / 山 | 12:59 / −22.6 / −3.0 dB |
| 段ごとの音量 | 初め −20.7 (tablet326 は −21.4)、1 つ目 −21.4、2 つ目 −22.1、3 つ目 −23.6、4 つ目 −24.0、5 つ目 −22.6、終わり −22.6 dB (tablet326 は −23.3) |
| 声 × トラック 18 (5 か所) | 0.320・0.327・0.327・0.322・0.320 |
| トラック 18 × トラック 8 (5 か所) | 0.26・0.26・0.28・0.26・0.19 |
| 声 × 曲 (足す前 → 足した後) | 0:08 0.425 → 0.336、0:20 0.413 → 0.368、0:32 0.427 → 0.363、9:16 0.375 → 0.352、12:30 0.415 → 0.350 |
| 足した段 × 鍵盤と下 (9:16) | 0.266 (足す前の鍵盤 × 下は 0.272) |
| 声と曲 (言葉の帯域、結んだ後) | 足した 5 か所で、声が 7.0〜8.4 dB 上。曲の全体では、いちばん小さい所で 6.5 dB 上 |
| 足した段の音階 | G♭ の長音階の中 99.9〜100.0% |
| 静かな穴 (−45 dB 未満の 0.5 秒窓) | 初めの音から終わりの音まで 0 個。いちばん静かな所は 8:08 の −38.5 dB |

- 3 回のくり返しは、1 秒ごとの音量の形も同じ (言葉の始まりから: −24・−25・−18・−21・−21・−21・−18・−20・−20・−23・−24・−27 dB。2 回目も、3 回目の 10 秒目までも、1 dB 以内)
- **残した濁り**: 言葉の出だしの 4 秒は、声 × 曲の指数が 0.44〜0.47 (tablet326 では 0.49〜0.56)。声が A にいる所で、下は変ホ短調。ここは声だけに近い (下は声より 15 dB 以上小さい)
- 足した段が鳴るのは 0:11〜0:51、9:19〜9:30、12:33〜12:48 だけ。そのほかの所は、tablet326 と同じ楽譜
- 耳では確かめていない (測定だけ)

- `compose_tablet327.py` (`compose_tablet326.py` を読み込んで、トラック 18・トラック 8 の段を足す。録音だけ)
- mp4 は 960×540、15 コマ/秒、26.71 MiB (映像 160k)

```bash
# 音は compose_tablet326.py と同じもの (src/ の wav と、ふるいの写し 3 つ) に、トラック 18・トラック 8 (wma を wav にしたもの: src/track18.wav・track08.wav)
python3 scala.py src/track18.wav src/t18_b.wav 1,3,6,8,11 18      # 1 半音上げると、G♭ の長音階
python3 scala.py src/track08.wav src/t8_w.wav 1,3,6,8,10 18       # 白い鍵盤の音だけ。6 半音下げると、G♭ の長音階
python3 scala.py src/track18.wav src/t18_w.wav 1,3,6,8,10 18      # WHITE=1 の時だけ使う
# chords327.json = chords326.json に track18・track08 を足したもの (analyze_chords.py)
python3 compose_tablet327.py src chords327.json score_tablet327.json && python3 synth.py score_tablet327.json tablet327.wav
python3 video.py score_tablet327.json tablet327.wav tablet327.mp4
```

## 🎤🎤🎼 Requiem BADA — Tablet Sessions CCCXXVIII · Due voci, due tracce (tablet326 の全体の下に、トラック 18 とトラック 8 を通し、光輪様の声に、月読様の若い淑女の声 (倍音の 3 声) を重ねる, 白い鍵盤と黒い鍵盤, ♩=60, 12 分 59 秒)

依頼は「トラック18とトラック8を全体に通して、tablet209にtablet326を、重ねて、共鳴的な倍音の月読様の若い淑女の声を3声で、重ねて、作ってください」。新しく届いた音は無い。tablet326 の材料 (光輪様の声・5 つの鍵盤・3 つの曲) に、トラック 18 とトラック 8 (前からある wma) と、月読様の声を足す。月読様の声は、前に届いた calma の声から、この曲のために作った。楽器は何も加えない。鍵盤は速さも高さも変えない。193 小節。これは音楽で、薬ではない

**読み方** (こちらの判断):

- **「tablet209 に tablet326 を重ねて」= できあがった 2 曲を、そのまま足すことはしない**。tablet209 は、光輪様の声 + トラック 18 + トラック 8。その声は、tablet326 にもう入っている。そのまま足すと、同じ声が、違う言葉を同時に話す。黒い鍵盤の所は、ニ短調の tablet209 と半音でぶつかる
- **そこで、tablet209 の残りの半分 (トラック 18 とトラック 8) を、tablet326 の全体の下に通した**。これが「トラック 18 とトラック 8 を全体に通して」の読み方。tablet326 では 2 つ目の録音の下だけ、tablet327 では初めの言葉の所だけだった
- **「共鳴的な倍音」「3 声」= 基音・2 倍・3 倍の 3 つの声** (1 : 2 : 3)。3 つの声が、1 つの倍音の列に並ぶ (オルガンの 8'・4'・2 2/3' と同じ重ね方)
- **「月読様の若い淑女の声」= calma の声から作り直した声**。calma の声は、光輪様の声と同じ言葉・同じ間合い (どちらも 11/08 14:55 の声から作ったもの)
- **「重ねて」= 2 つの声が、同じ言葉を、同じ瞬間に話す**。違う言葉を同時に話す所は無い。1 回目の言葉 (0:08) は光輪様ひとり。2 回目 (0:20) から最後まで、月読様が一緒
- **2 つの声を合わせた大きさは、tablet326 の声の大きさと同じにした**。そのまま足すと、声が 1.75 dB 大きくなり、山も 1.7 dB 上がる。重なる所では、光輪様を 1.75 dB 下げた

**月読様の声** (`make_voice328.py`):

| | 中身 |
|---|---|
| 元 | calma の声 (`20261108_145525_aureola_sensuale_calma.mp3`)。高さの中央は 209 Hz |
| 3 声 | 基音・2 倍・3 倍。量った比の中央は 2.000 倍と 2.999 倍。上の 2 声は、基音の 7 dB 下と 12 dB 下 |
| 基音の高さ | 中央 233 Hz (B♭3)。元から 1.9 半音上 |
| 若い | フォルマント 1.155 倍 (20 代の大人の女性の声) |
| 淑女 | 息を足さない。残響もエコーも入れない。抑揚は 0.90 倍 (落ち着き) |

- **基音の高さは、量って決めた** (同じ言葉を同時に重ねた時の、光輪様の声との濁りの指数。調律 440 Hz): B♭3 にすると 0.21〜0.36 (中央 0.31)。A3 (220 Hz) にすると、半音でぶつかって 0.34〜0.50 (中央 0.43)。光輪様の声は A♭ のまわりにいるので、B♭ はその 1 全音上
- **3 声は、どの瞬間も 1 : 2 : 3**。時間もずらさない。3 つの声は、1 つの声の倍音として溶ける
- **話し声の抑揚は残した** (幅を 0.90 倍にしただけ)。伸ばした音だけを変ト長調 (黒い鍵盤の音階) に寄せた。それは声のある時間の 6% だけ。抑揚を平らにして音階に乗せる形も数字で試したが、話し声でなくなるので、やめた
- **同じ瞬間に**: 月読様の声は、音量の形が光輪様より 8 ms ほど早かった。そのぶん遅く置いた。置いた後のずれは、中央 0 ms (量り方と包ごとの 8 割が −13〜+6 ms)

**声の大きさ**:

| | tablet326 | この曲 |
|---|---|---|
| 光輪様 (ひとりの所: 0:08) | −21.7 dB | −21.9 dB |
| 光輪様 (月読様と一緒の所) | −21.9 dB | −23.8 dB |
| 月読様 | — | −26.8 dB (光輪様の 3.0 dB 下) |
| 2 つを合わせて | −21.9 dB | −22.0 dB |
| 鍵盤の平均 | −25.0 dB | −25.1 dB |

- 声と鍵盤の差は、tablet326 と同じ 3.1 dB。全体を 0.17 dB 小さく仕上げた (2 つの声の山が重なるぶん)
- 声と結ぶのは tablet326 と同じ: 声のいる間、曲の言葉の帯域 (250〜4000 Hz) は、2 つの声の和の 6 dB 下を超えない

**トラック 18** (鍵盤の録音ごとに、頭から 1 回。高さは鍵盤の色に合わせる: 黒い鍵盤の所は 1 半音上、白い鍵盤の所はそのまま):

| 回 | 曲の中 | トラック 18 の元の時刻 | 高さ |
|---|---|---|---|
| 頭 (3 回) | 0:11・0:23・0:35 | 0:01〜0:10 (3 回目は 0:16 まで) | 1 半音上 |
| 1 回目 | 0:49〜3:00 (1 つ目の録音) | 0:16〜2:29 (自分の終わりまで) | 色に合わせて 4 つの区間 |
| | 3:22〜6:58 (2 つ目の録音) | | 重ねない。下は tablet209 の真ん中 (tablet326 のまま) |
| 2 回目 | 7:12〜9:13 (3 つ目の録音) | 0:01〜2:02 | そのまま (白い鍵盤) |
| 3 回目 | 9:19〜11:28 (4 つ目の録音) | 0:01〜2:17 | 1 半音上 (黒い鍵盤) |
| 4 回目 | 11:29〜12:24 (5 つ目の録音) | 0:01〜0:56 | そのまま。終わりの 15 秒は 1 半音上 |
| 頭 | 12:33 | 0:01〜0:11 | 1 半音上 |

- 初めの 3 回は tablet327 と同じ形 (声の言葉の 3.4 秒後に頭が入る)。3 回目は、そのまま 1 つ目の録音の下へ続く
- 2 回目と 3 回目も、言葉が戻る所 (7:09・9:16) の 3.4 秒後に頭が入る。tablet327 では、7:09 に重ねられなかった (1 半音上の形が白い鍵盤とぶつかる)。ここでは、そのままの高さで鍵盤の下に小さく入れた (鍵盤の 9 dB 下)
- 色が混ざる所は、音を出さずに回り続ける (tablet326 の下のテープと同じ)

**トラック 8** (いちばん下の地):

| 回 | 曲の中 | トラック 8 の元の時刻 | 高さ |
|---|---|---|---|
| 1 回目 | 0:11〜3:15 | 0:01〜2:15 (自分の休みまで) | 黒い鍵盤の所は 6 半音下、白い鍵盤の所は 5 半音下 |
| | 3:22〜6:58 (2 つ目の録音) | | 重ねない (tablet209 の真ん中に、トラック 8 がいる) |
| 2 回目 | 7:12〜12:36 | 0:01〜3:56 (自分の終わりまで) | 同じ |

- 6 半音下げると、イ短調が変ホ短調になる (G♭ の長音階)。和音は 3.4 秒ごと
- 5 半音下げると、ホ短調になる。F♯ になる音を先に 18 dB 下げた写しを使うので、白い鍵盤の 6 音 (G・A・B・C・D・E) だけが残る。和音は 3.2 秒ごと
- 1 回目は、初めのトラック 18 の頭と一緒に入る。2 回目は、7:09 の言葉の 3.4 秒後に、トラック 18 と一緒に入る
- **1 回目は、トラック 8 の自分の休み (元の 2:08〜2:15) で終わる**。曲の中では 3:06 から小さくなって、3:15 に消える。1 つ目の録音は 3:19 に終わる。初めは録音の終わりまで回していた。休みの後の節が 4 秒だけ掛かり、つまみが限りまで上がっていて、そこだけ 6 dB 大きく戻った。入れない形に直した
- 2 回目は、終わりの言葉 (12:30) の所で、自分の終わりの和音 (変ホ短調) に着いて消える
- 2 回目の休みは 10:04〜10:14 に当たる。ここは、鍵盤・トラック 18・tablet324 が鳴っている

**下の大きさ** (鍵盤に対して。約 8 秒の窓ごとに量って、つまみを決める):

| 段 | tablet326 | この曲 |
|---|---|---|
| tablet89・tablet324 | 6 dB 下 | 9 dB 下 |
| トラック 18 | — | 9 dB 下 |
| トラック 8 | — | 12 dB 下 |
| 下の合計 | 6 dB 下 | 5 dB 下 |
| 2 つ目の録音の下 (tablet209) | 6 dB 下 | そのまま |

量った結果 (段ごとの音から):

| 所 | 鍵盤 | tablet326 の下 | トラック 18 | トラック 8 | 下の合計 |
|---|---|---|---|---|---|
| 初め (0:08〜0:50) | — | −37.2 | −28.0 | −32.4 | −26.2 dB |
| 1 つ目 | −24.9 | −33.8 | −35.3 | −37.2 | −30.5 dB (鍵盤の 5.6 dB 下) |
| 2 つ目 | −25.2 | −31.7 | — | — | −31.7 dB (6.5 dB 下) |
| 3 つ目 | −25.1 | −34.0 | −34.3 | −37.1 | −30.2 dB (5.0 dB 下) |
| 4 つ目 | −25.6 | −35.2 | −34.1 | −37.7 | −30.7 dB (5.1 dB 下) |
| 5 つ目 | −25.0 | −34.8 | −33.8 | −36.1 | −30.0 dB (5.0 dB 下) |
| 終わり (12:26〜12:44) | — | −37.4 | −29.7 | −36.7 | −28.3 dB |

- 初めと終わりは鍵盤がいない。トラック 18 の頭は −26.2 dB (9:19 は −28.2 dB)。2 つの声の和との差は、tablet327 と同じ 4.3 dB
- つまみが限りで止まる窓は 16 個 (窓は 201 個)。テープが自分で小さい所が 10 個 (tablet209 の頭 3:20〜3:53、tablet89 の終わり、トラック 18 の終わり 2:44〜3:00 と 1:24〜1:32、トラック 8 の休み 2 か所)。鍵盤がとても静かな所が 6 個 (9:14〜9:22、9:44〜9:52、8:05〜8:13、10:28〜10:35)

**形**:

| 段 | 時刻 | 中身 |
|---|---|---|
| Incipit | 0:00 | 初めの 2 小節は無音。0:08 は光輪様ひとり。0:20・0:32 は 2 つの声。言葉の 3.4 秒後に、トラック 18 の頭。0:11 からトラック 8 |
| I | 0:50 | 1 つ目の録音。トラック 18 は 3:00 に自分の終わり。トラック 8 は 3:15 に自分の休みで消える。tablet89 も下に |
| II | 3:22 | 2 つ目の録音。下は tablet209 の真ん中。ここは tablet326 のまま。声は 2 つ一緒に (3:54・5:06・5:55・6:44) |
| III | 7:02 | 3 つ目の録音 (白い鍵盤)。7:09 の言葉の 3.4 秒後に、トラック 18 が頭から。トラック 8 も一緒に入って、曲の終わりまで |
| IV | 9:15 | 4 つ目の録音 (黒い鍵盤)。9:16 の言葉の 3.4 秒後に、トラック 18 が頭から (1 半音上) |
| V | 11:29 | 5 つ目の録音。トラック 18 が頭から。2 つの声の終わりの 2 包は 11:38 から |
| Explicit | 12:30 | 2 つの声が、初めの言葉をもう 1 度。12:33 にトラック 18 の頭。トラック 8 は 12:36 に自分の終わりの和音で消える |

**確かめる** (測った。長さ・平均・山・段ごとの音量・静かな穴は、できあがった mp4 の音で):

| | 値 |
|---|---|
| 長さ / 平均 / 山 | 12:59 / −22.7 / −3.1 dB |
| 段ごとの音量 | 初め −20.9、1 つ目 −21.6、2 つ目 −22.3、3 つ目 −23.6、4 つ目 −24.0、5 つ目 −22.5、終わり −22.9 dB (tablet327 は −20.7・−21.4・−22.1・−23.6・−24.0・−22.6・−22.6) |
| 月読様 − 光輪様 (重ねた 16 包) | 中央 −3.00 dB (−3.19〜−2.98) |
| 光輪様 × 月読様の濁りの指数 (調律 440 Hz) | 中央 0.300 (0.205〜0.348) |
| 2 つの声と曲 (言葉の帯域、結んだ後) | 声が、いちばん小さい所で 6.5 dB 上、中央 7.2 dB 上。曲が下がる量は、中央 3.1 dB、いちばん大きい所で 5.6 dB |
| 2 つの声 × 曲の濁りの指数 (4 秒窓 105 個) | 中央 0.352。0.40 以上 13 個、0.50 以上 0 個、いちばん大きい 0.46。tablet326 は 0.40 以上 24 個、0.50 以上 2 個 |
| 同じ曲に光輪様だけの時 (同じ窓) | 0.40 以上 16 個 |
| 鍵盤 × 下の合計の濁りの指数 (8 秒窓 135 個) | 中央 0.233 (tablet326 の下だけなら 0.236)。0.34 を超える窓 3 個 (9:15 の 0.40、6:40 の 0.36、9:35 の 0.35) |
| 鍵盤 − 下の合計 (8 秒ごと 58 個) | 中央 5.4 dB。10% 3.7、90% 7.6 |
| 足した段の音階 | トラック 18: G♭ の長音階の中 99.3% (1 半音上)、白い鍵盤の中 99.1% (そのまま)。トラック 8: 99.9% (6 半音下)、99.1% (5 半音下) |
| 息をひそめる窓 | 1 個 (10:28〜10:37。tablet326 と同じ所) |
| 静かな穴 (−45 dB 未満の 0.5 秒窓) | 初めの音から終わりの音まで 0 個。いちばん静かな所は 11:28 の −37.8 dB |

- **声 × 曲の指数は、足す前より下がった所がある** (2 つの声 × 曲。足した段を入れない時 → 入れた時): 0:08 0.42 → 0.34、0:20 0.40 → 0.37、0:32 0.41 → 0.37、9:16 0.39 → 0.36、12:30 0.40 → 0.35。鍵盤の上の包は、ほぼ同じ (差は 0.02 以内)
- **残した濁り**: 言葉の出だしの 4 秒は、指数が 0.44〜0.46 (0:08・0:20・0:32・12:30。tablet327 は 0.44〜0.47)。鍵盤の上では、いちばん大きい窓が 0.44 (2:28 と 5:54)
- 9:15 の 0.40 は、4 つ目の録音のとても静かな入り (鍵盤は −32 dB)。その上に、トラック 18 の頭が乗る (tablet327 と同じ形)。9:19 からの 8 秒だけは、下の合計が鍵盤より 2.3 dB 大きい
- いちばん大きい 1 秒は 1:12 の −16.6 dB (平均より 6.0 dB 上。2 つの声の 3 包目と、1 つ目の黒い鍵盤)
- 耳では確かめていない (測定だけ)

- `compose_tablet328.py` (`compose_tablet326.py` を読み込んで、トラック 18・トラック 8 の段と、月読様の声を足す。録音と、作り直した声だけ)、`make_voice328.py` (読み取りと作り直しは `make_voice291.py`)
- mp4 は 960×540、15 コマ/秒、26.78 MiB (映像 160k)

```bash
# 音は compose_tablet327.py と同じもの (src/ の wav と、ふるいの写し。t18_w.wav も使う) に、次の 2 つを足す
python3 scala.py src/track08.wav src/t8_g.wav 1,3,6,8,10,11 18      # 5 半音下げると、白い鍵盤の 6 音
python3 make_voice328.py src/calma.wav src/voce328.wav 233.08 6     # 月読様の若い淑女の声 (倍音の 3 声)。calma.wav は、calma の mp3 をモノラルの wav にしたもの
# chords328.json = chords327.json に voce328 を足したもの (analyze_chords.py)
python3 compose_tablet328.py src chords328.json score_tablet328.json && python3 synth.py score_tablet328.json tablet328.wav
python3 video.py score_tablet328.json tablet328.wav tablet328.mp4
```

## 🎤🎼🎼 Requiem BADA — Tablet Sessions CCCXXIX · Le due tracce, da capo a fine (tablet326 の全体の下に、トラック 18 とトラック 8 を通す — 声は光輪様ひとり, 白い鍵盤と黒い鍵盤, ♩=60, 12 分 59 秒)

依頼は「トラック18とトラック8を全体に通して、tablet209にtablet326を重ねて、作ってください」。新しく届いた音は無い。tablet326 の材料 (光輪様の声・5 つの鍵盤・3 つの曲) に、トラック 18 とトラック 8 (前からある wma) を足す。楽器は何も加えない。鍵盤は速さも高さも変えない。193 小節。これは音楽で、薬ではない

**読み方** (こちらの判断):

- **前の依頼 (CCCXXVIII) と同じ言葉で、月読様の声の所だけが無い**。だから、CCCXXVIII から月読様の声を除いた形にした
- **声は tablet326 のまま**。光輪様ひとり。大きさも置き方も同じ。CCCXXVIII では、月読様と重なる所の光輪様を 1.75 dB 下げていた。それを戻した
- **「tablet209 に tablet326 を重ねて」の読み方は、CCCXXVIII と同じ**。できあがった 2 曲を、そのまま足すことはしない。tablet209 は、光輪様の声 + トラック 18 + トラック 8。その声は、tablet326 にもう入っている。そのまま足すと、同じ声が、違う言葉を同時に話す。黒い鍵盤の所は、ニ短調の tablet209 と半音でぶつかる
- **tablet209 の残りの半分 (トラック 18 とトラック 8) を、tablet326 の全体の下に通す**。通し方は CCCXXVIII と同じ。下のつまみも同じ (下は鍵盤に合わせて量るので、声の数に関わらない)

**4 つの曲の違い**:

| | tablet326 | tablet327 | tablet328 | この曲 |
|---|---|---|---|---|
| 声 | 光輪様 | 光輪様 | 光輪様と月読様 | 光輪様 |
| トラック 18・8 | 2 つ目の録音の下だけ | 初めの言葉の 5 か所にも | 全体の下 | 全体の下 |
| 下の合計 | 鍵盤の 6 dB 下 | 6 dB 下 | 5 dB 下 | 5 dB 下 |

**トラック 18 とトラック 8 の通し方** (CCCXXVIII と同じ。高さは鍵盤の色に合わせる):

| 段 | 曲の中 | 元の時刻 | 高さ |
|---|---|---|---|
| トラック 18 の頭 | 0:11・0:23・0:35 | 0:01〜0:10 (3 回目は 0:16 まで) | 1 半音上 |
| トラック 18 (1 回目) | 0:49〜3:00 | 0:16〜2:29 (自分の終わりまで) | 黒い鍵盤の所は 1 半音上、白い鍵盤の所はそのまま |
| トラック 18 (2 回目) | 7:12〜9:13 | 0:01〜2:02 | そのまま (白い鍵盤) |
| トラック 18 (3 回目) | 9:19〜11:28 | 0:01〜2:17 | 1 半音上 (黒い鍵盤) |
| トラック 18 (4 回目) | 11:29〜12:24 | 0:01〜0:56 | そのまま。終わりの 15 秒は 1 半音上 |
| トラック 18 の頭 | 12:33 | 0:01〜0:11 | 1 半音上 |
| トラック 8 (1 回目) | 0:11〜3:15 | 0:01〜2:15 (自分の休みまで) | 黒い鍵盤の所は 6 半音下、白い鍵盤の所は 5 半音下 |
| トラック 8 (2 回目) | 7:12〜12:36 | 0:01〜3:56 (自分の終わりまで) | 同じ |

- 2 つ目の録音の下 (3:22〜6:58) は、tablet326 のまま。tablet209 の真ん中が敷いてある (トラック 8 とトラック 18 がいる所)
- トラック 18 は、声の言葉の 3.4 秒後に頭が入る (初めの 3 回、7:09、9:16、12:30)。tablet209 と同じ間合い
- トラック 8 は、いちばん下の地。初めのトラック 18 の頭と一緒に入る。2 回目は、7:09 の言葉の 3.4 秒後に、トラック 18 と一緒に入る
- 大きさ: tablet89・tablet324 は鍵盤の 9 dB 下 (tablet326 は 6 dB 下)。トラック 18 は 9 dB 下、トラック 8 は 12 dB 下。合わせると、鍵盤の 5 dB 下

**形**:

| 段 | 時刻 | 中身 |
|---|---|---|
| Incipit | 0:00 | 初めの 2 小節は無音。0:08・0:20・0:32 に、声の初めの言葉。言葉の 3.4 秒後に、トラック 18 の頭。0:11 からトラック 8 |
| I | 0:50 | 1 つ目の録音。トラック 18 は 3:00 に自分の終わり。トラック 8 は 3:15 に自分の休みで消える。tablet89 も下に |
| II | 3:22 | 2 つ目の録音。下は tablet209 の真ん中。ここは tablet326 のまま |
| III | 7:02 | 3 つ目の録音 (白い鍵盤)。7:09 の言葉の 3.4 秒後に、トラック 18 が頭から。トラック 8 も一緒に入って、曲の終わりまで |
| IV | 9:15 | 4 つ目の録音 (黒い鍵盤)。9:16 の言葉の 3.4 秒後に、トラック 18 が頭から (1 半音上) |
| V | 11:29 | 5 つ目の録音。トラック 18 が頭から。声の終わりの 2 包は 11:38 から |
| Explicit | 12:30 | 初めの言葉がもう 1 度。12:33 にトラック 18 の頭。トラック 8 は 12:36 に自分の終わりの和音で消える |

**確かめる** (測った。長さ・平均・山・段ごとの音量・静かな穴は、できあがった mp4 の音で):

| | 値 |
|---|---|
| 長さ / 平均 / 山 | 12:59 / −22.5 / −2.9 dB (wav では −3.0 dB。mp4 にする時に 0.1 dB 上がった) |
| 段ごとの音量 | 初め −20.7、1 つ目 −21.4、2 つ目 −22.1、3 つ目 −23.5、4 つ目 −23.8、5 つ目 −22.3、終わり −22.6 dB (tablet327 は −20.7・−21.4・−22.1・−23.6・−24.0・−22.6・−22.6) |
| 声 / 鍵盤 | 声は −21.9 dB (初めの言葉は −21.7 dB)。鍵盤は平均 −25.0 dB。どちらも tablet326 と同じ |
| 下の合計 (鍵盤との差) | 1 つ目 5.6 dB 下、2 つ目 6.5 dB 下、3 つ目 5.0 dB 下、4 つ目 5.1 dB 下、5 つ目 5.0 dB 下 |
| 段ごとの大きさ (1 つ目の録音の所) | 鍵盤 −24.7、tablet89 −33.7、トラック 18 −35.2、トラック 8 −37.1 dB |
| トラック 18 の頭 | −26.0 dB (9:19 は −28.0 dB)。tablet327 と同じ |
| 声と曲 (言葉の帯域、結んだ後) | 声が、いちばん小さい所で 6.5 dB 上、中央 7.1 dB 上。曲が下がる量は、中央 3.1 dB、いちばん大きい所で 5.3 dB |
| 声 × 曲の濁りの指数 (4 秒窓 105 個、調律 440 Hz) | 中央 0.341。0.40 以上 16 個、0.50 以上 0 個、いちばん大きい 0.49 |
| 同じ窓で、足す前の曲 (tablet326 の鍵盤と下) | 中央 0.353。0.40 以上 25 個、0.50 以上 2 個、いちばん大きい 0.56 |
| 声 × トラック 18 (言葉の始まりから 10 秒) | 0:08 0.321、0:20 0.329、0:32 0.330、9:16 0.324、12:30 0.322。7:09 は 0.451 (白い鍵盤の所) |
| 鍵盤 × 下の合計の濁りの指数 (8 秒窓 135 個) | 中央 0.233 (tablet326 の下だけなら 0.236)。0.34 を超える窓 3 個 (9:15 の 0.40、6:40 の 0.36、9:35 の 0.35) |
| 足した段の音階 | トラック 18: G♭ の長音階の中 99.3% (1 半音上)、白い鍵盤の中 99.1% (そのまま)。トラック 8: 99.9% (6 半音下)、99.1% (5 半音下) |
| 息をひそめる窓 | 1 個 (10:28〜10:37。tablet326 と同じ所) |
| 静かな穴 (−45 dB 未満の 0.5 秒窓) | 初めの音から終わりの音まで 0 個。いちばん静かな所は 11:28 の −37.7 dB |

- **声 × 曲の指数は、足す前より下がった** (包ごと。足す前 → 足した後): 0:08 0.424 → 0.342、0:20 0.400 → 0.373、0:32 0.415 → 0.346、9:16 0.371 → 0.349、12:30 0.402 → 0.360。鍵盤の上の包は、ほぼ同じ (差は 0.01 以内。11:50 だけ 0.289 → 0.317)
- **残した濁り**: 言葉の出だしの 4 秒は、指数が 0.44〜0.49 (0:08・0:20・0:32・12:30。tablet326 は 0.49〜0.56)。鍵盤の上では、いちばん大きい窓が 0.45 (2:28 と 5:54)
- **7:09 の白い鍵盤の所**: トラック 18 はそのままの高さで、鍵盤の 9 dB 下に入る。声 × トラック 18 は 0.451 で、ほかの 5 か所より高い。この包の声 × 曲は 0.351 → 0.358。tablet327 では、ここに頭を大きく重ねる形をやめていた
- 9:15 の 0.40 は、4 つ目の録音のとても静かな入り (鍵盤は −32 dB)。その上に、トラック 18 の頭が乗る (tablet327 と同じ形)。9:19 からの 8 秒だけは、下の合計が鍵盤より 2.3 dB 大きい
- トラック 8 の 2 回目の休みは 10:04〜10:14 に当たる。ここは、鍵盤・トラック 18・tablet324 が鳴っている
- いちばん大きい 1 秒は 1:12 の −16.1 dB (平均より 6.3 dB 上。声の 3 包目と、1 つ目の黒い鍵盤)
- 耳では確かめていない (測定だけ)

- `compose_tablet329.py` (`compose_tablet328.py` を読み込んで、月読様の声を除く。録音だけ)
- mp4 は 960×540、15 コマ/秒、26.78 MiB (映像 160k)

```bash
# 音は compose_tablet328.py と同じもの (voce328.wav は要らない)。chords327.json をそのまま使う
python3 compose_tablet329.py src chords327.json score_tablet329.json && python3 synth.py score_tablet329.json tablet329.wav
python3 video.py score_tablet329.json tablet329.wav tablet329.mp4
```

## 🎤✨📼 Requiem BADA — Tablet Sessions CCCXXX · Incipit sopra l'aureola (tablet209 を、できあがった音のまま頭から下に流して、tablet326 を重ねる, ニ短調のテープと、白い鍵盤・黒い鍵盤, ♩=60, 12 分 59 秒)

依頼は、CCCXXIX の後の「お願いします」。CCCXXIX の終わりに「別の読み方もできます。tablet209 を、できあがった音のまま頭から下に流す形です」と書いた。その形を、という返事と読んだ。新しく届いた音は無い。材料は、tablet326 のもの (光輪様の声・5 つの鍵盤・3 つの曲) と、tablet209 の音 (動画の音をそのまま wav にしたもの)。楽器は何も加えない。鍵盤は速さも高さも変えない。193 小節。これは音楽で、薬ではない

**作り** (こちらの判断):

- **tablet209 は 1 本のテープ**。速さも高さも変えず、切らずに、頭から 1 回だけ流す。つまみも 1 つの値のまま (窓ごとに量り直さない)
- **tablet326 は、そのまま上に重ねる**。声の置き方と大きさ、5 つの鍵盤、下のテープ (tablet89・5 半音下げた tablet209・tablet324)
- **トラック 18 とトラック 8 は、tablet209 の中にいる**。CCCXXVIII・CCCXXIX の通し方 (鍵盤の色に合わせて高さを移した段) は使わない
- **tablet209 の頭は、曲の 18.58 秒に置く**。tablet326 の 3 回目の言葉 (0:32) と、tablet209 の中の声の初めの言葉が、同じ瞬間になる
- **tablet209 が鳴るのは、白い鍵盤の所と、初め**。黒い鍵盤の所と色が混ざる所では、音を出さない (下の「鳴る所と、鳴らない所」)。ここは、CCCXXIX の終わりに書いていなかった。量って決めた

**tablet209 の中身と、曲の中の位置** (tablet209 は 11 分 51 秒。18.58 秒ずらすと、tablet326 の段とよく重なる):

| tablet209 の中 | 元の時刻 | 曲の中 | その上の tablet326 |
|---|---|---|---|
| 声 (1 回目) | 0:08〜3:27 | 0:27〜3:45 | 3 回目の言葉、1 つ目の録音 |
| トラック 18 (1 回目) | 0:16〜2:45 | 0:35〜3:04 | 1 つ目の録音 (0:50〜3:19) |
| トラック 8 (4 度上げて、全部) | 3:28〜6:35 | 3:47〜6:53 | 2 つ目の録音 (3:22〜6:58) |
| トラック 18 (2 回目) | 4:00〜6:29 | 4:19〜6:48 | 2 つ目の録音 |
| 声 (2 回目) | 6:48〜10:07 | 7:07〜10:25 | 3 つ目の録音、4 つ目の録音の前半 |
| トラック 8 の続き | 6:48〜8:40 | 7:07〜8:58 | 3 つ目の録音 (7:02〜9:12) |
| トラック 18 の後半 | 10:08〜11:37 | 10:27〜11:56 | 4 つ目の録音の後半、5 つ目の録音 |

**声** (同じ言葉を、同じ瞬間に):

- tablet326 の声は、tablet209 から取り出した同じ声。量ると、取り出した声の 0 秒は、tablet209 の 8.0000 秒 (1 回目) と 408.0000 秒 (2 回目) だった
- 3 回目の言葉は、声の続きへ進む (0:32〜1:16)。この間、tablet209 の中の声も、同じ言葉を同じ瞬間に話す。できた段で量ったずれは 0 ms (右だけ、tablet209 のとおり 9 ms 遅い)
- tablet209 の中の声は、乾いた声の 17 dB 下 (0:32〜0:35)。聞こえるのは乾いた声で、tablet209 の声は、うしろの響きになる
- CCCXXIX の終わりに「光輪様の声が 2 か所で違う言葉を同時に話します」と書いた。そうならない置き方を選んだ。違う言葉が重なる所は残る (2:00〜2:57、7:12〜7:19、9:16〜9:26)。そこでは、tablet209 の段の全部が、乾いた声の 10〜37 dB 下
- tablet209 の中で、トラックが鳴っていなくて声だけの所 (3:05〜3:45、8:58〜9:15) は、つまみを半分にした。鍵盤の 14〜20 dB 下で、ほとんど聞こえない

**鳴る所と、鳴らない所** (tablet209 のつまみ):

| 所 | 窓 | 長さ | つまみ |
|---|---|---|---|
| 初め (鍵盤のいない所。0:27〜0:50) | 1 個 | 23 秒 | 1.266。トラック 18 が −28.0 dB (声の 6 dB 下) |
| 白い鍵盤の所 (トラックが鳴っている) | 47 個 | 6 分 11 秒 | 0.598。1 つの値 |
| 白い鍵盤の所 (声だけ) | 10 個 | 1 分 20 秒 | 半分 |
| 黒い鍵盤の所、色が混ざる所 | 27 個 | 3 分 41 秒 | 0。音を出さずに回り続ける |

- **黒い鍵盤の所で音を出さない理由** (量った): tablet209 はニ短調。黒い鍵盤とは半音でぶつかる。鍵盤 × tablet209 の濁りの指数の中央は、黒い鍵盤の所 0.44 (22 窓のうち 15 窓が 0.40 以上)、色が混ざる所 0.38、白い鍵盤の所 0.29 (57 窓のうち 5 窓)
- 黒い鍵盤の所は、tablet326 の黒い鍵盤用のテープ (1 半音上げた tablet89・4 半音下げた tablet209・tablet324) が下を受け持つ。色が混ざる所は、tablet326 と同じに鍵盤だけ
- **聞こえる所**: トラック 18 の 1 回目は 0:35〜0:50、1:17〜2:10、2:30〜3:04。トラック 8 とトラック 18 の 2 回目は 3:47〜5:56 (4:40〜4:46 を除く) と 6:24〜6:53。トラック 8 の続きは 7:09〜8:58 (7:30〜7:36 を除く)
- **聞こえない所**: 4 つ目の録音 (2 分 11 秒) は、黒い鍵盤の所と色が混ざる所だけ。その下に来るトラック 18 の後半 (10:27〜11:56) は、聞こえるのが終わりの 27 秒だけ。しかも、自分の消え際で小さい
- 白い鍵盤の所のつまみは、鍵盤との差の中央が 9 dB になる値。1 つの値なので、窓ごとの差は動く (10% 5.5 dB、90% 17.6 dB)

**tablet326 の下のテープ**:

- tablet209 が普通の大きさで鳴っている所: 9 dB 下に下げた (tablet326 は 6 dB 下)。tablet209 と合わせて、鍵盤の 6 dB 下
- そのほかは、tablet326 のまま 6 dB 下: 黒い鍵盤の所、声だけの所、tablet209 が自分で小さい所 (鍵盤より 13 dB 以上小さい窓: トラック 8 の静かな入り 3:45〜4:24、真ん中の終わり 6:31〜6:54、トラック 8 の続きの入り 7:09〜7:16、トラック 18 の終わり 11:29〜)
- 2 つ目の録音の下: tablet326 の 5 半音下げた写し (イ短調) と、そのままの tablet209 (ニ短調) が、同時に流れる。2 つの指数は 0.28 (鍵盤 × 下の合計も 0.28)
- **初めの下**: tablet326 では、1 半音上げた tablet89 (変ホ短調) が 0:50 まで続いていた。ここでは 0:36〜0:40 に消える。tablet209 のトラック 18 (ニ短調) が入る所で、半音ちがいの 2 つの調が重ならないように。0:49 に、黒い鍵盤と一緒に戻る

**形**:

| 段 | 時刻 | 中身 |
|---|---|---|
| Incipit | 0:00 | 初めの 2 小節は無音。0:08・0:20 は、声と tablet89 (tablet326 のまま)。0:32 の 3 回目の言葉で、tablet209 が流れ出す。0:35 から、トラック 18 が 6 秒かけて入る |
| I | 0:50 | 1 つ目の録音。黒い鍵盤で入るので、tablet209 は止まる。1:17 から白い鍵盤で、トラック 18 が戻る。2:10〜2:30 は黒い鍵盤 |
| II | 3:22 | 2 つ目の録音。3:47 に、tablet209 のトラック 8 が頭から。4:19 に、トラック 18 の 2 回目 |
| III | 7:02 | 3 つ目の録音。7:09 に、トラック 8 の続き。tablet89 も下に |
| IV | 9:15 | 4 つ目の録音 (黒い鍵盤)。下は tablet324。tablet209 は、音を出さずに回り続ける |
| V | 11:29 | 5 つ目の録音。tablet209 のトラック 18 が戻って、自分の終わり方で消える (11:56) |
| Explicit | 12:30 | 初めの言葉がもう 1 度。下は tablet89 だけ (tablet326 のまま) |

**確かめる** (測った。長さ・平均・山・段ごとの音量・静かな穴は、できあがった mp4 の音で):

| | 値 |
|---|---|
| 長さ / 平均 / 山 | 12:59 / −22.6 / −3.0 dB |
| 段ごとの音量 | 初め −21.1、1 つ目 −21.4、2 つ目 −22.1、3 つ目 −23.6、4 つ目 −24.1、5 つ目 −22.6、終わり −23.3 dB (tablet326 は −21.4・−21.4・−22.1・−23.6・−24.1・−22.6・−23.3) |
| 声 / 鍵盤 | 声は −21.9 dB、鍵盤は平均 −25.0 dB。どちらも tablet326 と同じ |
| 下の合計 (鍵盤との差) | 1 つ目 5.7 dB 下、2 つ目 5.9 dB 下、3 つ目 5.8 dB 下、4 つ目 6.6 dB 下、5 つ目 6.7 dB 下 |
| 白い鍵盤の所 (47 窓) | 鍵盤 − tablet209 は中央 9.0 dB。鍵盤 − 下の合計は中央 5.7 dB (10% 3.6、90% 7.1) |
| 鍵盤 × 下の合計の濁りの指数 (8 秒窓 138 個、調律 440 Hz) | 中央 0.254 (tablet326 の下だけなら 0.233)。0.34 を超える窓 1 個 (6:40 の 0.36。tablet326 と同じ所)、0.40 を超える窓 0 個 |
| 声と曲 (言葉の帯域、結んだ後) | 声が、いちばん小さい所で 6.5 dB 上、中央 7.7 dB 上。曲が下がる量は、中央 2.7 dB、いちばん大きい所で 5.4 dB |
| 声 × 曲の濁りの指数 (4 秒窓 105 個) | 中央 0.354。0.40 以上 29 個、0.50 以上 1 個、いちばん大きい 0.51 |
| 同じ窓で、tablet209 を入れない時 | 中央 0.344。0.40 以上 24 個、0.50 以上 2 個、いちばん大きい 0.56 |
| tablet209 の音階 (鳴っている所) | ニ短調の音階の中 85.6%。外れる音は A♭ 9%、B 3%、D♭ 2% (tablet209 の中の声の高さと同じ音) |
| 息をひそめる窓 | tablet326 と同じ 1 個 (10:28〜10:37) |
| 静かな穴 (−45 dB 未満の 0.5 秒窓) | 初めの音から終わりの音まで 0 個。いちばん静かな所は 9:51 の −36.8 dB |

- **残した濁り**: 0:36〜0:48 は、声 × 曲の指数が 0.41〜0.48 (tablet326 は 0.26〜0.40)。声の続きと、tablet209 のトラック 18 (そのままの高さ) が重なる所。tablet327 では、トラック 18 を 1 半音上げて、声 × トラック 18 を 0.32 にしていた。今回は、tablet209 をそのままの高さで流すので、動かしていない。tablet209 の元の重なりと同じ関係
- 0:32 の言葉の出だしは、0.56 から 0.46 に下がった。0:08 と 0:20 は tablet326 のまま (0.51・0.49)
- 8:25 の窓は、鍵盤が 4 秒休む所。tablet209 はそのまま流れるので、ここだけ下の合計が鍵盤より 2.0 dB 大きい
- いちばん大きい 1 秒は 1:12 の −16.1 dB (平均より 6.4 dB 上。声の 3 包目と、1 つ目の黒い鍵盤。tablet326 と同じ所)
- 耳では確かめていない (測定だけ)

- `compose_tablet330.py` (`compose_tablet326.py` を読み込んで、tablet209 の段を足す。録音だけ)
- mp4 は 960×540、15 コマ/秒、26.62 MiB (映像 160k)

```bash
# 音は compose_tablet326.py と同じもの (src/ の wav と、ふるいの写し 3 つ)。tablet209.wav は、動画の音をそのまま wav にしたもの。chords327.json (chords326.json でも同じ) をそのまま使う
python3 compose_tablet330.py src chords327.json score_tablet330.json && python3 synth.py score_tablet330.json tablet330.wav
python3 video.py score_tablet330.json tablet330.wav tablet330.mp4
```

## 🎤🎼🌊 Requiem BADA — Tablet Sessions CCCXXXI · Una volta, e sempre (声の初めの言葉は 1 回。トラック 18 とトラック 8 は、曲の全域に、止めずに流す, 白い鍵盤と黒い鍵盤, ♩=60, 12 分 35 秒)

依頼は「tablet330の声の3回繰り返しを一回にして、トラック18とトラック8を全域に、全部流して、作ってください」。新しく届いた音は無い。材料は、tablet326 のもの (光輪様の声・5 つの鍵盤・3 つの曲) と、トラック 18・トラック 8 (前からある wma)。楽器は何も加えない。鍵盤は速さも高さも変えない。187 小節。これは音楽で、薬ではない

**読み方** (こちらの判断):

- **「声の 3 回繰り返しを一回に」= 初めの言葉を 12 秒ごとに 3 回言う所を、1 回にする**。0:08 に 1 回言って、そのまま声の続きへ進む。曲の全部が 24 秒前へ詰まる (12 分 59 秒が 12 分 35 秒に)
- **後で言葉が戻る 3 か所は、そのまま** (3 つ目の録音の入り 6:45、4 つ目の録音の入り 8:52、曲の終わり 12:06)。ここは「くり返し」ではなく「戻る所」と読んだ
- **「トラック 18 とトラック 8 を全域に、全部流して」= 2 つのトラックを、曲の初めから終わりまで、止めずに流す**。黒い鍵盤の所でも、色が混ざる所でも止めない
- **tablet330 の作りのままでは、全域に流せない**。tablet330 では、2 つのトラックは tablet209 の録音の中にいた。その中では、2 つは交代で鳴る。トラックが鳴っていない所が 3 か所、合わせて 2 分 24 秒ある。2 つが一緒に鳴るのは 2 分 29 秒だけ
- **そこで、2 つのトラックを元の録音から直接、くり返して流した**。高さは tablet209 と同じ (トラック 18 はそのまま、トラック 8 は 4 度上 = ニ短調)
- **黒い鍵盤の所は、どちらも 1 半音上げる** (変ホ短調 = G♭ の長音階)。tablet330 では、ここは半音でぶつかるので止めていた。止めずに流すために、tablet326 の下のテープと同じに、半音動かして鍵盤の色に合わせた
- **tablet209 の録音そのものは、2 つ目の録音の下にだけ残る** (tablet326 の下のテープ: 5 半音下げた写し)。全体の下に流すと、同じトラックがずれて 2 重になる

**2 つのトラックの流し方**:

| | トラック 18 | トラック 8 |
|---|---|---|
| 回数 | 頭から終わりまで 5 回 | 4 回と、5 回目の初めの 51 秒 |
| 頭から始まる所 | 0:11・2:37・5:06・7:34・10:00 | 0:11・3:04・6:00・8:57・11:48 |
| 止まる所 | 12:22 (5 回目の自分の終わり) | 12:24 (曲の終わり) |
| 白い鍵盤の所 | そのままの高さ | 4 度上 (tablet209 と同じ) |
| 黒い鍵盤の所 | 1 半音上 | 4 度と 1 半音上 |
| 大きさ | 鍵盤の 9 dB 下 | 鍵盤の 12 dB 下 |

- **トラック 18 は、言葉の 3.4 秒後に入る** (tablet209 と同じ間合い)。5 回続けると、5 回目の終わりが曲の終わりに来る (12:22。曲の終わりは 12:24)。長さを合わせる細工はしていない
- 回の変わり目では、トラックは自分の終わり方で小さくなって、すぐ頭に戻る。トラック 18 の終わりの 13 秒は、もともと小さい
- 白い鍵盤の所は、白い鍵盤から外れる音 (B♭) を 18 dB 下げた写しを使う。黒い鍵盤の所は、G♭ の長音階から外れる音を下げた写し (`scala.py`)
- **色が混ざる所 (6 か所) は、量って、合う方の高さで流す**。前の高さのままだと、鍵盤 × トラックの指数が 0.48〜0.64 になる所が 3 か所あった (5:50、9:35、9:51)。白い鍵盤の高さにすると 0.26〜0.41。4:16・5:50・7:06・9:35・9:51 は白い鍵盤の高さ、11:59 は黒い鍵盤の高さ
- 色の替わる所と回の変わり目が 2.5 秒より近い時は、高さを替えずに終わりまで回して、次の回を新しい色で始める (頭の音が、2 つの高さで重ならないように)
- **終わりの言葉 (12:06) の 3.4 秒後に、トラック 18 の頭をもう 1 度** (初めと同じ形。−26 dB)。5 回目は、ここで自分の終わりの小さい所にいる

**初めの形** (0:08〜0:26):

- 0:08 に、声の初めの言葉。0:11 に、トラック 18 の頭とトラック 8 の頭が、一緒に入る (どちらも黒い鍵盤の高さ。1 つ目の録音が黒い鍵盤で入るので)
- 大きさは tablet327 の形と同じ: 声 −22.0 dB、トラック 18 は −27.3 dB、トラック 8 は −32.8 dB (0:08〜0:26 の平均)
- 声の下の tablet89 (1 半音上) は、元の 44 秒から敷いた。言葉を 2 回ぶん削ったので、tablet326 と同じ所からは敷けない。量って、声の出だしといちばん濁らない所を選んだ (出だしの 4 秒の指数: tablet326 の続きの位置からだと 0.54、44 秒からだと 0.42)。鍵盤の下の位置は tablet326 のまま

**下の大きさ** (鍵盤に対して。約 8 秒の窓ごとに量って、つまみを決める。CCCXXVIII・CCCXXIX と同じ比):

| 段 | 比 |
|---|---|
| tablet326 の下のテープ (tablet89・tablet209・tablet324) | 9 dB 下 (tablet326 は 6 dB 下) |
| トラック 18 | 9 dB 下 |
| トラック 8 | 12 dB 下 |
| 下の合計 | 5 dB 下 |

**形**:

| 段 | 時刻 | 中身 |
|---|---|---|
| Incipit | 0:00 | 初めの 2 小節は無音。0:08 に、声の初めの言葉を 1 回。0:11 から、トラック 18 とトラック 8 |
| I | 0:26 | 1 つ目の録音。黒い鍵盤で入り、0:53 から白い鍵盤。トラック 18 の 2 回目は 2:37 から |
| II | 2:58 | 2 つ目の録音。下に tablet209 の真ん中 (tablet326 のまま) と、2 つのトラック |
| III | 6:38 | 3 つ目の録音 (白い鍵盤)。6:45 に、初めの言葉が戻る |
| IV | 8:51 | 4 つ目の録音 (黒い鍵盤)。8:52 に、初めの言葉が戻る。トラックは 1 半音上で流れ続ける |
| V | 11:05 | 5 つ目の録音。声の終わりの 2 包は 11:14 から |
| Explicit | 12:06 | 初めの言葉がもう 1 度。12:09 に、トラック 18 の頭。トラック 18 は 12:22 に、自分の終わりで消える |

**確かめる** (測った。長さ・平均・山・段ごとの音量・静かな穴は、できあがった mp4 の音で):

| | 値 |
|---|---|
| 長さ / 平均 / 山 | 12:35 / −22.7 / −3.2 dB |
| 段ごとの音量 | 初め −20.6、1 つ目 −21.5、2 つ目 −22.1、3 つ目 −23.6、4 つ目 −24.0、5 つ目 −22.6、終わり −22.4 dB |
| トラックが鳴っている割合 (0:11〜12:24 の 1 秒ごと 733 個) | どちらかが −45 dB より大きい秒: 733 個のうち 733 個 (100%)。2 つとも小さい秒は 0 個 |
| トラック 18 が小さい所 (−45 dB より小さい) | 合わせて 52 秒。回の終わりの、もともと小さい所 (2:26〜2:37、4:52〜5:06、7:24〜7:34、9:50〜10:00、12:21〜)。ほかは 1〜2 秒が 3 か所 |
| トラック 8 が小さい所 (−45 dB より小さい) | 合わせて 23 秒。トラック 8 の自分の休み (1:47・4:43・7:38・10:32 から 1〜4 秒ずつ)、回の変わり目 (3:04・6:00・8:54)、ひそめた所 (9:36、10:06) |
| 声 / 鍵盤 | 声は −22.0 dB、鍵盤は平均 −25.1 dB。tablet326 より 0.14 dB 小さい (全体を少し小さく仕上げた。山を −3 dB より下に収めるため) |
| 下の合計 (鍵盤との差) | 1 つ目 5.1 dB 下、2 つ目 5.1 dB 下、3 つ目 5.0 dB 下、4 つ目 5.4 dB 下、5 つ目 5.0 dB 下 |
| 段ごとの大きさ (1 つ目の録音の所) | 鍵盤 −24.9、tablet89 −33.8、トラック 18 −34.3、トラック 8 −36.8 dB |
| 鍵盤 × 下の合計の濁りの指数 (8 秒窓 140 個、調律 440 Hz) | 中央 0.219 (tablet326 の下だけなら 0.235)。0.34 を超える窓 0 個 |
| 色ごと (8 秒窓の中央) | 白い鍵盤の所 0.231、黒い鍵盤の所 0.213、色が混ざる所 0.326 (いちばん大きい窓は 0.40) |
| 鍵盤 × 下の合計 (4 秒窓 317 個) | 中央 0.226。0.40 以上 3 個 (7:08 の 0.47、9:35 の 0.43、10:07 の 0.46)。3 か所とも、トラックを半分にひそめた所 |
| 声と曲 (言葉の帯域、結んだ後) | 声が、いちばん小さい所で 6.4 dB 上、中央 6.9 dB 上。曲が下がる量は、中央 3.6 dB、いちばん大きい所で 5.4 dB |
| 声 × 曲の濁りの指数 (4 秒窓 97 個) | 中央 0.346。0.40 以上 13 個、0.50 以上 0 個、いちばん大きい 0.47 |
| 同じ窓で、トラックを入れない時 | 中央 0.346。0.40 以上 22 個、いちばん大きい 0.50 |
| トラックの音階 | トラック 18: G♭ の長音階の中 99.6% (1 半音上)、白い鍵盤の中 98.9% (そのまま)。トラック 8: 99.9% (4 度と 1 半音上)、99.9% (4 度上) |
| 息をひそめる窓 | 7 個。tablet326 と同じ 1 個 (10:04〜10:13 の tablet324) と、トラックの 6 個 (3 か所: 7:06〜7:12、9:34〜9:40、10:04〜10:16)。ひそめた所のトラックは、鍵盤の 14〜18 dB 下 |
| 静かな穴 (−45 dB 未満の 0.5 秒窓) | 初めの音から終わりの音まで 0 個。いちばん静かな所は 9:27 の −35.2 dB (tablet326 は −38.5 dB) |

- **黒い鍵盤の所**: 鍵盤 × トラック 18 は中央 0.240、鍵盤 × トラック 8 は 0.236。0.40 以上の 8 秒窓は無い。tablet330 で、tablet209 をそのままの高さで量った時は、中央 0.44 だった
- **残した濁り**: 上の表の 3 つの 4 秒窓。7:08 と 9:35 は色が混ざる所で、どちらの高さにしても合わない音が鍵盤にある。10:07 は、tablet326 でも下をひそめていた所。止めずに、半分にして流している
- **言葉の出だしの 4 秒** (0:08) は 0.47。tablet326 と tablet330 は 0.51
- **声 × 曲は、トラックを入れた方が濁らない** (0.40 以上の 4 秒窓: 入れない時 22 個、入れて 13 個)。初めの包は 0.415 から 0.333 に下がった
- トラック 8 は 4 度上。CCCXXVIII・CCCXXIX (6 半音下) より 11 半音高く、和音が 1.8 秒ごとに替わる (CCCXXIX は 3.4 秒ごと)。tablet209 と tablet330 で鳴っていた高さ
- 7:56 からの 8 秒は、鍵盤が 4 秒休む所。ここだけ、下の合計が鍵盤より 1.7 dB 大きい (tablet326 と同じ扱い)
- いちばん大きい 1 秒は 0:48 の −16.2 dB (平均より 6.3 dB 上。声の 3 包目と、1 つ目の黒い鍵盤。tablet326 の 1:12 と同じ所)
- 耳では確かめていない (測定だけ)

- `compose_tablet331.py` (`compose_tablet326.py` を、初めの言葉 1 回の形で読み込んで、2 つのトラックの段を足す。録音だけ)
- `compose_tablet326.py` に、初めの言葉の回数 (`NREP`) と、初めの下の tablet89 の位置 (`INTRO0`) を足した。既定は tablet326 のまま。前の曲 (tablet326・tablet330) の楽譜が 1 つも変わらないことを確かめた
- mp4 は 960×540、15 コマ/秒、25.98 MiB (映像 160k)

```bash
# 音は compose_tablet329.py と同じもの (src/ の wav と、ふるいの写し。t8_g.wav は要らない) に、次の 1 つを足す。chords327.json をそのまま使う
python3 scala.py src/track08.wav src/t8_f.wav 1,3,5,8,10 18      # 5 半音上げると、白い鍵盤の 6 音
python3 compose_tablet331.py src chords327.json score_tablet331.json && python3 synth.py score_tablet331.json tablet331.wav
python3 video.py score_tablet331.json tablet331.wav tablet331.mp4
```

## ⛪🎹🎵 Requiem BADA — Tablet Sessions CCCXXXII · Inno e danza sul bordone (賛美歌とキルト音楽のミックス — 2 つの鍵盤の録音と tablet209 を、ドローンの上で, 黒い鍵盤と白い鍵盤, ♩=60, 7 分 31 秒)

依頼は「ミックスして、賛美歌とキルト音楽のミックス曲を作ってください」。届いた音は 3 つ: 12/15 17:20 の鍵盤 (5 分 38 秒)、12/18 17:10 の鍵盤 (1 分 3 秒)、tablet209 の音 (11 分 51 秒。光輪様の声・トラック 18・トラック 8)。楽器は何も加えない。鍵盤は速さも高さも変えない。111 小節。これは音楽で、薬ではない

**読み方** (こちらの判断):

- **「キルト音楽」= キルトを着て吹くバグパイプの音楽** (スコットランドの音楽) と読んだ。布のキルト (つぎ合わせ) とも読める。そちらは選ばなかった
- **バグパイプの音楽の形は 2 つ**: ドローン (同じ音を鳴らし続ける) と、5 音の音階の旋律。黒い鍵盤は、その 5 音の音階 (G♭・A♭・B♭・D♭・E♭)
- **「賛美歌」= ゆっくりの録音 (12/15)、「キルトの曲」= 速い録音 (12/18)**。速さと音階で分けた。どちらの録音からも、知っている賛美歌やスコットランドの旋律は読み取れなかった
- **「ミックス」= 3 つを全部使う**。賛美歌の黒い鍵盤の節に、キルトの曲をそのまま重ねる
- **ドローンは、楽器を足さずに tablet209 から作った** (下の「ドローン」)
- **tablet209 の声は、高さも速さも変えない**。声のいる所は、初めと終わりにだけ使った。声のいない真ん中だけを、鍵盤の色に合わせて動かした (下の「tablet209 の使い方」)

**2 つの鍵盤** (量った):

| | 12/15 17:20 (賛美歌) | 12/18 17:10 (キルトの曲) |
|---|---|---|
| 音の鳴っている所 | 3.5〜337.6 秒 | 2.5〜63.2 秒 |
| 音の立ち上がり | 1 秒に 0.94 個 | 1 秒に 1.83 個 |
| 鍵盤の色 | 黒 (〜146 秒)、白 (〜271 秒)、黒 (〜323 秒)、白 | 黒 |
| いちばん低い音が黒い鍵盤の割合 | 黒の節 95%・98% (白の節は、白い鍵盤が 97%) | 87% (ほかは F が 9%) |
| 終わり | 弾いている途中で切れている (2 秒で消す) | 弾いている途中で切れている (1.5 秒で消す) |

- 賛美歌の初めの 15 秒は、静かな弾き出し (とびとびの音)。続けて弾くのは 19 秒目から。186〜192 秒は鍵盤が休む
- キルトの曲の F は、弾いた音か、B♭ の倍音かを聞き分けていない

**ドローン** (バグパイプの持続音):

- tablet209 の真ん中 (4:02〜6:14。トラック 8 とトラック 18 が両方鳴っている 132 秒) から、D と A のほかの 10 音を 36 dB 下げた写しを作る (`scala.py`)。残る音は D と A が 98%
- それを半分の速さで回す (1 オクターヴ下)。終わりまで来たら頭に戻る (4:20 に 1 回。6 秒で入れ替わる)
- **白い鍵盤の所は D と A、黒い鍵盤の所は 1 半音上の E♭ と B♭**。主音と 5 度の組を 12 通り量って、どちらもいちばん濁らない組だった

| 鍵盤 | 選んだ組 | 指数 | 選ばなかった方の組 |
|---|---|---|---|
| キルトの曲 (黒) | E♭ と B♭ | 0.09 | D と A なら 0.53 |
| 賛美歌の黒い鍵盤の節 (2 つ) | E♭ と B♭ | 0.09・0.07 | D と A なら 0.50・0.45 |
| 賛美歌の白い鍵盤の節 (2 つ) | D と A | 0.12・0.12 | E♭ と B♭ なら 0.50・0.63 |

- つまみは、鍵盤が入ってから終わりまで 1 つの値。鍵盤との差の中央は 10.1 dB (10% 7.0、90% 14.6)
- 初めの 16 秒 (鍵盤が入る前) だけ、3 dB 前に出した
- 揺れ: 0.5 秒窓 855 個で、中央 −34.7 dB、10% −37.4、90% −31.5 (幅 5.9 dB)。いちばん小さい窓は −39.7 dB

**tablet209 の使い方**:

| tablet209 の中 | 元の時刻 | 高さ | 曲の中 |
|---|---|---|---|
| 頭: 声の初めの言葉 (0:13〜0:23) と、トラック 18 の頭 (0:16〜) | 0:12〜0:24 | そのまま | 0:12〜0:24 (同じ時刻) |
| 真ん中の 1 回目: トラック 8 の全部と、トラック 18 の 2 回目 | 3:28〜6:30 | 1 半音上 (変ホ短調) | 0:58〜3:50 |
| 真ん中の 2 回目の前半: トラック 18 の頭から | 4:00〜5:34 | 4 度下 (イ短調) | 3:50〜5:56 |
| 真ん中の 2 回目の後半: 終わりまで | 5:34〜6:29 | 1 半音上 | 5:56〜6:48 |
| 声の終わり | 3:06〜3:27 | そのまま | 7:00〜7:21 |

- **声のいる所は、そのままの音で置いた**。ステレオも帯域もそのまま。響きも足していない
- **真ん中は、テープのように動かす** (速さも一緒に変わる)。1 半音上は 6% 速く、4 度下は 25% 遅い
- 4 度下にすると、ニ短調がイ短調になる。イ短調の音階は、白い鍵盤の 7 音
- 真ん中には、ニ短調の音階から外れる音を 18 dB 下げた写しを使った。量ると、1 半音上で G♭ の長音階の中 98.7%・98.9%、4 度下で白い鍵盤の中 98.3%
- 1 回目は、トラック 18 の頭が賛美歌の頭 (1:28) と同じ時に来るように置いた。2 回目は、白い鍵盤に替わる所 (3:50) がトラック 18 の頭
- 1 回目も 2 回目も、tablet209 の自分の終わり方で消える (3:40〜3:50、6:39〜6:48)。長さを合わせる細工はしていない。2 回目が黒い鍵盤の節の終わりにちょうど届いたのは、量ってみて分かった
- **使わなかった所**: 声の続き (0:24〜3:06)、2 回目の声の所 (6:48〜10:07)、トラック 18 の後半 (10:08〜)
- **声を白い鍵盤の節の下に置く形もためした**。tablet209 の 0:24〜2:30 (声とトラック 18) をそのままの高さで置くと、鍵盤との指数は 0.32。真ん中を 4 度下で置くと 0.26。濁らない方を選んだ
- 大きさは、鍵盤の 6 dB 下 (約 8 秒の窓ごとに量って、つまみを決める。42 窓)。つまみは 0.37〜2.00。上の限り (+6 dB) に当たった窓は 5 個 (トラック 8 の静かな入り 0:58〜1:28 の 4 個と、5:17〜5:25)

**重ねる所** (賛美歌 × キルトの曲):

- キルトの曲を、賛美歌の黒い鍵盤の節のどこに重ねるかを量った。どこでも 0.12〜0.20。いちばん小さいのは、賛美歌の 84 秒目から (0.118。8 秒窓のいちばん大きい値は 0.20)
- そこに置くと、キルトの曲は、賛美歌が白い鍵盤に替わる 1.3 秒前に終わる
- 重ねる時のキルトの曲は、4 dB 小さくした

**形**:

| 段 | 時刻 | 中身 |
|---|---|---|
| Bordone | 0:00 | 初めの 2 小節は無音。0:08 にドローン (D と A)。0:13 に声の初めの言葉、0:16 からトラック 18 の頭 |
| I. Danza | 0:24 | キルトの曲をひとりで。ドローンは E♭ と B♭。0:58 から、tablet209 の真ん中が静かに入る |
| II. Inno | 1:28 | 賛美歌。静かな弾き出しから。同じ時に、トラック 18 の頭 (1 半音上)。1:44 から続けて弾く |
| III. Inno e danza | 2:48 | キルトの曲がもう 1 度。賛美歌と重なる。3:40 から、tablet209 は自分で消えていく |
| IV. Inno | 3:50 | 賛美歌の白い鍵盤の節。tablet209 の真ん中がもう 1 度、4 度下で。ドローンは D と A。4:30〜4:36 は鍵盤が休む |
| V. Inno | 5:56 | 賛美歌が黒い鍵盤に戻る。tablet209 は 1 半音上。6:39 から自分で消える。6:48 から白い鍵盤で、下はドローンだけ |
| Explicit | 7:00 | 鍵盤が消える所で、声の終わり。7:21 に声が自分で消えて、ドローンも閉じる |

**確かめる** (測った。長さ・平均・山・段ごとの音量・静かな穴は、できあがった mp4 の音で):

| | 値 |
|---|---|
| 長さ / 平均 / 山 | 7:31 / −22.6 / −5.8 dB |
| 段ごとの音量 | 初め −28.1、I −22.8、II −24.5、III −23.1、IV −21.6、V −20.2、V の終わり −19.8、Explicit −25.2 dB |
| 鍵盤 | 平均 −23.0 dB |
| 下の大きさ (鍵盤との差。約 8 秒の窓) | tablet209 の真ん中: 中央 6.3 dB 下。ドローン: 中央 10.1 dB 下。合わせて: 中央 5.2 dB 下 (10% 3.2、90% 9.8) |
| 鍵盤 × 下の合計の濁りの指数 (8 秒窓 48 個、調律 440 Hz) | 中央 0.178。0.34 を超える窓 0 個。いちばん大きい 0.30 |
| 色ごと (8 秒窓の中央) | 黒い鍵盤の所 0.171、白い鍵盤の所 0.224 |
| 鍵盤 × 下の合計 (4 秒窓 97 個) | 中央 0.177。0.40 以上 0 個 |
| 鍵盤 × tablet209 の真ん中だけ (8 秒窓 41 個) | 中央 0.231。0.34 を超える窓 1 個 (5:20 の 0.36) |
| 鍵盤 × ドローンだけ (8 秒窓 49 個) | 中央 0.103。いちばん大きい 0.23 |
| ドローン × tablet209 の真ん中 | 1 回目 0.19、2 回目 0.13 (白)・0.19 (黒) |
| 声とドローン (初め) | 初めの言葉の出だし −30.3 dB、トラック 18 が入ってから −26.4 dB、ドローン −35.6 dB。声 × ドローンの指数 0.35 |
| 声とドローン (終わり) | 声 −24.4 dB、ドローン −33.9 dB。声 × ドローンの指数 0.40 |
| 息をひそめる窓 | 0 個 |
| 静かな穴 (−45 dB 未満の 0.5 秒窓) | 初めの音から終わりの音まで 0 個 |

- **ドローンの入り**: 0:08 に鳴り始めて、1 秒かけて出てくる。−45 dB を超えるのは 0:09
- **賛美歌の弾き出し (1:28〜1:44)** は、鍵盤がとても小さい (−35.9 dB)。ここは、下の合計 (−32.1 dB) の方が 4 dB 大きい。ドローンのつまみを動かさないので、こうなる
- **鍵盤が休む 6 秒 (4:30〜4:36)** は、tablet209 の真ん中が前に出る (−25.9 dB。鍵盤の平均の 3 dB 下)
- **残した濁り**: tablet209 の真ん中だけで量ると、4 秒窓が 2 個、0.40 を少し超える (4:56 の 0.41、5:20 の 0.43)。下の合計では 0.40 未満なので、ひそめていない
- **声 × ドローン**: 声の高さは G〜B のあたりを動く。ドローンの A と近い。G と D の組なら 0.26・0.27 だった。ドローンは tablet209 の主音と 5 度のままにした (白い鍵盤の所と同じ組)
- いちばん大きい 1 秒は 4:51 の −17.2 dB (平均より 5.2 dB 上。賛美歌の白い鍵盤の節)。賛美歌は、終わりへ向かって大きくなる録音。つまみは動かしていない
- 山は −5.8 dB。平均を −22.6 dB に合わせると、山はここまでしか上がらない (声の乾いた段が無いので)
- 低い音: ドローンは半分の速さなので、60 Hz より下にも音がある (ドローンのエネルギーの 13%)。全体の中では 1.1%
- **道具を作り直した**: 作業の場が新しくなって、前の道具と前の曲の wav は残っていなかった。濁りの指数の道具は、この README の定義から作り直した。tablet326 をもう 1 度書き出して (段の山の値は前と 6 桁まで同じ)、前の値に合わせた。段ごとの値のずれは 0.007 以内、8 秒窓の中央は同じ 0.235、大きい窓のずれは 0.013 以内
- 耳では確かめていない (測定だけ)

- `compose_tablet332.py` (録音だけ。楽器は使わない)
- mp4 は 960×540、15 コマ/秒、23.64 MiB (映像 320k。曲が短いので、前の曲の 2 倍にした)

```bash
# 届いた 3 つを、そのまま wav にする (44.1 kHz、ステレオ)
ffmpeg -i 20261215_172011.mp3 src/r1215_1720.wav && ffmpeg -i 20261218_171055.mp3 src/r1218_1710.wav && ffmpeg -i tablet209_audio.mp3 src/tablet209a.wav
python3 scala.py src/tablet209a.wav src/t209_s.wav 1,3,6,8,11 18                # ニ短調の音階の音だけ
python3 scala.py src/tablet209a.wav src/t209_d.wav 0,1,3,4,5,6,7,8,10,11 36     # D と A だけ (ドローン)
python3 analyze_chords.py chords332.json src/r1215_1720.wav src/r1218_1710.wav src/tablet209a.wav
python3 compose_tablet332.py src chords332.json score_tablet332.json && python3 synth.py score_tablet332.json tablet332.wav
python3 video.py score_tablet332.json tablet332.wav tablet332.mp4
```

## 🎤🎸🌫️ Requiem BADA — Tablet Sessions CCCXXXIII · Requiem sul bordone (Requiem でありながら、キルトの醸す神秘的な曲 — 歌とギター、ギターだけの演奏、キルトの曲を、ドローンの上で。歌声は録音のまま, ♩=60, 6 分 16 秒)

依頼は「Requiemで有りながら、キルトの醸す神秘的な曲に作ってください」「画面は、何時ものtablet209.mp4と同じにしてください」「声は元の録音の歌声に戻して、作り換えて」。届いたものは 9 つ: 動画 4 本 (00086・00088 = 歌とエレキギターの同じ演奏を 2 台で、2 分 23 秒。00087・00089 = ギターだけの同じ演奏を 2 台で、1 分 59 秒)、トラック 18 (2 分 29 秒)、トラック 14 (3 分 44 秒)、トラック 8 (4 分 9 秒)、12/18 17:10 の鍵盤 (1 分 3 秒)、tablet332.mp4 (7 分 31 秒)。楽器は何も加えない。歌とギターと鍵盤は、速さも高さも変えない。94 小節。これは音楽で、薬ではない

**初めの版と、この版**: 初めの版は、依頼「全部の歌声を、月読さまのドエロの光輪さまの女性の色っぽい声にしてください」で、00088 の歌声を全部、7 半音上の女声に替えていた (1 つ前のコミット。声は `make_voice333.py`)。そのあとの依頼で、歌声を元の録音に戻して作り直した。下に書くのは、作り直した版

**読み方** (こちらの判断):

- **「キルト」= キルトを着て吹くバグパイプの音楽** (CCCXXXII と同じ読み)。その形は、鳴り続けるドローンと、5 音の音階の旋律。12/18 の鍵盤が、その旋律 (黒い鍵盤の 5 音)
- **「醸す」= 前の曲を寝かせて、ドローンにする**。tablet332 (賛美歌とキルト音楽のミックス) から、E♭ と B♭ の 2 つの音だけを残す。それを、初めの音から終わりの音まで、止めずに鳴らす
- **「Requiem」= 歌を初めに置く**。歌 (00088) がいなくなって、ギターだけの演奏 (00087) になり、終わりにキルトの曲に着く。どの録音も 1 回だけ
- **「声は元の録音の歌声に戻して」= 00088 の音を、録音のまま使う**。歌声とギターを分けない。速さも高さも変えない。響きも足さない
- **「画面は tablet209.mp4 と同じ」= tablet209.mp4 の画面の形にする**。ピアノロールの格子、上に録音の名前の帯 1 本、和音の名前、下に 3 行。題と文字は、この曲のもの。tablet209 の絵そのものは写していない
- **同じ演奏を 2 台で撮ったものは、1 つずつ使う** (音の大きい方: 00088 と 00087)。届いた映像の絵は使わない

**使った所** (量った):

| 録音 | 使った所 | 高さと速さ |
|---|---|---|
| 00088 (歌とギター) | 12.0〜142.2 秒。ギターは 12 秒から、歌は 21.5 秒から。自分で終わる | そのまま |
| 00087 (ギターだけ) | 5.5〜119.1 秒。終わりは弾いている途中で切れている (2 秒で消す) | そのまま |
| 12/18 17:10 の鍵盤 (キルトの曲) | 2.5〜63.2 秒。終わりは弾いている途中で切れている (1.5 秒で消す) | そのまま |
| トラック 18 | 頭から 84 秒 | 4 度下 (速さ 0.75 倍) |
| トラック 8 | 頭から 97 秒 | 4 度下 (速さ 0.75 倍) |
| トラック 14 | 頭から 45 秒 | 10 半音下 (速さ 0.56 倍)。黒い鍵盤の音だけを残した写し |
| tablet332 | 0:26〜3:49 の 203 秒 (声のいない所) | ドローン (下の「ドローン」) |

- 00086 と 00089 は使わない (同じ演奏の、もう 1 台のカメラ)
- テープ (トラック 18・8・14 と tablet332) は、高さを移すと速さも一緒に変わる

**歌とギター (00088)** を量った:

- 歌声の高さは、中央 192 Hz (G3)。5〜95% が 114〜387 Hz。歌声を分けて量った (量るためだけ。曲には、分けない録音を使う)
- 歌は、鍵盤の高さに止まらずに動く (半音の真ん中からのずれが、ほぼ均等に散らばる。四分位の幅 49 セント)。伸ばした音 17 秒の中では、F3 が 4.1 秒、E3 が 1.9 秒、B♭3 が 1.8 秒
- ギターの調律は +4 セント (歌の前の 9.5 秒で量った)。00087 のギターも +4 セント
- 録音の中の大きさ: ギターだけの出だし −31.8 dB、静かな歌 −29.4 dB、そのあと −24.7 dB、録音の 1:00 から −22.6 dB
- 山と平均の差は 21 dB (初めの版の作った声は 17 dB)。歌の強い所の山が高い
- 録音の中の歌声 × ギターの指数は 0.40。録音のままなので、動かしていない

**トラック 18 の高さ** (歌とギターの録音 36〜142 秒 × トラック 18 の頭から):

| 高さ | 全体の指数 | 8 秒窓で 0.34 を超える (13 個中) | 4 秒窓で 0.40 以上 (26 個中) |
|---|---|---|---|
| そのまま (ニ短調) | 0.368 | 8 個 | 9 個 |
| 2 半音上 | 0.347 | 6 個 | 9 個 |
| **4 度下 (イ短調)** | **0.329** | 5 個 | **2 個** |
| 5 度下 | 0.355 | 4 個 | 8 個 |
| 10 半音下 | 0.344 | 7 個 | 6 個 |
| 1 オクターヴ下 | 0.337 | 5 個 | 4 個 |

- **4 度下にした**。初めの版 (歌声を 7 半音上げた版) では、そのままの高さがいちばん合っていた (0.29)。歌声が元の高さに戻ると、合う高さが替わる
- 音階のふるいは効かなかった (0.33 → 0.32)。使っていない
- トラック 18 には、合唱のように長く伸びる音の重なりがある。4 度下げると、その音色も 4 度低くなる (いちばん強い部分音の中央は 445 Hz から 333 Hz へ)

**ドローン** (バグパイプの持続音):

- tablet332 の音から、E♭ と B♭ のほかの 10 音を 36 dB 下げた写しを作る (`scala.py`)。残る音は、B♭ が 51%、E♭ が 30%
- 使うのは 0:26〜3:49。tablet332 の声 (0:13〜0:23 と 7:00〜7:21) は入らない
- **2 本で鳴らす**: 低い管と、その 1 オクターヴ上の管。上の管は 100 秒先から回す (2 本が同じ動きにならない)
- 終わりまで来たら頭に戻る (6 秒で入れ替わる)。低い管は 5:21、上の管は 1:30 と 4:00
- **段ごとに、表の音にいちばん濁らない高さへ移す** (20 通りの高さを量った):

| 段 | 表 | 低い管 | 上の管 | 鳴る音 | 写しで量った指数 (低い管・上の管) | 次に濁らない組 |
|---|---|---|---|---|---|---|
| I | 歌とギター | 8 半音下 | 4 半音上 | D と G | 0.267・0.256 | C と G の組 0.298 |
| II | ギターだけ | 6 半音下 | 6 半音上 | E と A | 0.273・0.272 | E と B の組 0.273・0.276 (ほぼ同じ) |
| III | キルトの曲 | 1 オクターヴ下 | そのまま | B♭ と E♭ | 0.070・0.066 | G♭ と D♭ の組 0.104 |

- I の D と G は、歌声を元に戻して量り直しても、同じ高さがいちばん濁らなかった
- 揺れ: 0.5 秒窓 717 個で、中央 −35.5 dB、10% −38.6、90% −32.1 (幅 6.5 dB)。いちばん小さい窓は −41.7 dB

**下の音の大きさ** (約 8 秒の窓ごとに表の音を量って、決まった比だけ下に置く。値は、表との差の中央):

| 段 | テープ | 低い管 | 上の管 | ドローン 2 本 | 下の合計 |
|---|---|---|---|---|---|
| I 歌とギター | 9.3 dB 下 (目当て 9) | 12.8 (13) | 14.4 (15) | 10.6 | 7.0 |
| II ギターだけ | 7.0 dB 下 (目当て 7) | 12.2 (13) | 14.5 (15) | 10.0 | 5.2 |
| III キルトの曲 | 5.7 dB 下 (目当て 6) | 13.7 (13) | 14.7 (15) | 11.0 | 4.6 |

- 下の合計が表より大きい窓は無い
- つまみ (窓 131 個) が限りに当たった窓は 3 個: トラック 18 の 1:52〜2:00 (テープ自身が静かな所。目当てより 4.6 dB 小さい)、低い管の 1:21〜1:29 (目当てより 1.1 dB 大きい) と 1:54〜2:02 (0.3 dB 小さい)

**形**:

| 段 | 時刻 | 中身 |
|---|---|---|
| Bordone | 0:00 | 初めの 2 小節は無音。0:08 に、ドローン 2 本 (D と G) |
| I. Lamento | 0:16 | 00088 のギター。0:26 から歌 (録音のまま)。0:40 から、トラック 18 が下に入る。歌は自分の終わり方で終わる (2:26) |
| II. Senza voce | 2:36 | 2:35 に、ドローンが E と A へ。トラック 8 の頭。2:44 から、00087 のギターだけの演奏 (4:38 まで) |
| III. In paradisum | 4:48 | 4:47 に、ドローンが B♭ と E♭ へ。トラック 14 の頭。4:56 から、キルトの曲 (5:57 まで) |
| Explicit | 5:56 | トラック 14 とドローンが、ゆっくり消える (6:14) |

**確かめる** (測った。長さ・平均・山・段ごとの音量・静かな穴は、できあがった mp4 の音で):

| | 値 |
|---|---|
| 長さ / 平均 / 山 | 6:23 / −24.0 / −3.4 dB (曲は 94 小節 = 6:16。音の終わりは 6:14。書き出した wav の山は −3.0 dB) |
| 段ごとの音量 | 前奏 −34.5、I −22.5、間 −31.2、II −24.7、間 −29.5、III −22.5、後奏 −30.3 dB |
| I の中 (段の音で) | ギターだけ −31.3 dB、静かな歌 −28.9、0:40〜1:04 −24.3、1:04〜2:26 −22.1 |
| 表 × 下の合計の濁りの指数 | I 0.297、II 0.301、III 0.123 |
| 8 秒窓 (37 個) | 中央: I 0.306、II 0.290、III 0.132。0.34 を超える窓 5 個 (下に) |
| 4 秒窓 (75 個) | 0.40 以上 0 個 |
| 表 × テープ | I 0.333、II 0.320、III 0.163 |
| 表 × ドローン 2 本 | I 0.272、II 0.275、III 0.084 |
| テープ × ドローン | I 0.224、II 0.153、III 0.085 |
| 息をひそめる窓 | 3 個 (下に) |
| 静かな穴 (−45 dB 未満の 0.5 秒窓) | 初めの音から終わりの音まで 0 個 |

- **山と平均**: 元の歌声は、強い所の山が高い。山を −3 dB に収めると、平均は −24.0 dB になる (いつもは −22.5 dB)。山を守る方を選んだ。歌の音を押さえる細工 (圧縮) はしていない
- **息をひそめた窓** (つまみを半分に): トラック 18 の入り (0:40〜0:48)。ドローンの 1:44〜1:54 (低い管 1:46〜1:54、上の管 1:44〜1:52)
- **1:44 の所**: 歌が、ドローンの G のまわり (F〜A♭) を強く歌う (歌声の中央は 187 Hz = F♯3)。初めはトラック 18 をひそめたが、指数は 0.40 → 0.42 に上がった (ドローンの割合が増えるので)。ドローンの方をひそめて、0.37 になった
- **残した濁り**: 8 秒窓で 0.34 を超える所は 5 個。I の 0:40 (0.34) と 1:52 (0.34)、II の 2:44 (0.36)、2:52 (0.34)、3:16 (0.35)
- **ギターだけの段は、歌の段より 2.5 dB 小さく置いた** (こちらの判断)。エレキギターは 1〜2 kHz に音が集まるので、同じ値でも大きく聞こえる
- **ドローンの入り**: 0:08 に鳴り始めて、1.5 秒かけて出てくる。−45 dB を超えるのは 0:09
- いちばん大きい 1 秒は 1:59 の −15.9 dB (平均より 7.9 dB 上。歌の強い所)
- 和音の名前 (画面): テープのいる所は、テープから読んだものを移した高さで。キルトの曲の所は、鍵盤から。テープのいない所は、ドローンの 2 つの音 (Dsus4・Esus4・B♭sus4)
- 耳では確かめていない (測定だけ)

- `compose_tablet333.py` (録音だけ。楽器は使わない)
- `video.py`: 録音の名前の帯を、区間ごとの 1 つの名前で描く `rec_tags` を足した (tablet209 の画面の形。`rec_tags` の無い楽譜は前のまま)
- `make_voice333.py` は、初めの版だけで使った。この版では使っていない
- mp4 は 960×540、30 コマ/秒、19.30 MiB (映像 300k)

```bash
# 届いたものを、そのまま wav にする (44.1 kHz、ステレオ)
ffmpeg -i 00088.mp4 -vn -ar 44100 -ac 2 src/v00088.wav && ffmpeg -i 00087.mp4 -vn -ar 44100 -ac 2 src/v00087.wav
ffmpeg -i 20261218_171055.mp3 -ar 44100 -ac 2 src/r1218_1710.wav && ffmpeg -i tablet332.mp4 -vn -ar 44100 -ac 2 src/tablet332a.wav
ffmpeg -i track18.mp3 -ar 44100 -ac 2 src/track18.wav && ffmpeg -i track14.mp3 -ar 44100 -ac 2 src/track14.wav && ffmpeg -i track08.mp3 -ar 44100 -ac 2 src/track08.wav
python3 scala.py src/tablet332a.wav src/t332_d.wav 0,1,2,4,5,6,7,8,9,11 36     # E♭ と B♭ だけ (ドローン)
python3 scala.py src/track14.wav src/t14_p.wav 0,2,3,5,7,9,10 18                # 10 半音下げた時に、黒い鍵盤の音だけ
python3 analyze_chords.py chords333.json src/v00088.wav src/v00087.wav src/r1218_1710.wav src/track18.wav src/track14.wav src/track08.wav src/tablet332a.wav
python3 compose_tablet333.py src chords333.json score_tablet333.json && python3 synth.py score_tablet333.json tablet333.wav
python3 video.py score_tablet333.json tablet333.wav tablet333.mp4
```

## 🎤💧🌫️ Requiem BADA — Tablet Sessions CCCXXXIV · Voce limpida sul bordone / Voce limpida in scala (tablet333 の歌声を、澄んだ女声に。続けて、1 つの音の版、音階の版、歌声なしの版、A5 の版 — 歌とギター、ギターだけの演奏、キルトの曲を、ドローンの上で, ♩=60, 6 分 16 秒)

CCCXXXIII (tablet333) の歌声を作り替えた、新しい曲。tablet333 は、そのまま残る。依頼が 7 回届いて、動画は 10 本になった。どの版も、曲の形は同じ (94 小節)。楽器は何も加えない。これは音楽で、薬ではない

**版の一覧** (届いた順):

| 版 | 依頼 | 00088 の歌声 | 作り方 |
|---|---|---|---|
| 1. 初めの版 (1 本) | 「tablet333の歌声をダミ声ではなく、きれいに透き通っている声の女性の声にしてください」 | 1 オクターヴ上の澄んだ女声。節は歌ったまま | コミット `29342724` の台本 |
| 2. 1 音の版 (2 本) | 「歌声を4Aで合わせて、全部4Aで、tablet334をお願いします」「3Gでも、お願いします」 | 全部の音を、A4 (440 Hz) か G3 (196 Hz) の 1 つの高さに | コミット `378d4d67` の台本。`NOTA=A4` か `NOTA=G3` |
| 3. 音階の版 (2 本) | 「A4の摂る音階、3Gの摂る音階でお願いします」 | 節は歌ったまま。歌の音を、音階の音に | 今の台本。`NOTA=A4` か `NOTA=G3` |
| 4. 歌声なしの版 (2 本) | 「歌声無しの、4Aと3Gの摂る音階もお願いします」 | 無し。00088 は、ギターだけ | 今の台本。`NOTA=A4` か `NOTA=G3` に、`SENZA=1` を足す |
| 5. 歌声なしの A5 の版 (1 本) | 「5Aで、お願いします。」「歌声は、省いてください。」 | 無し。00088 は、ギターだけ | 今の台本。`NOTA=A5` に、`SENZA=1` を足す |
| 6. A5 の版 (1 本) | 「声があるのも、お願いします。」 | 節は歌ったまま。歌の音を、A の音階の音に。声は A5 のあたり | 今の台本。`NOTA=A5` |
| 7. 倍音を残した A5 の版 (1 本) | 「倍音を残した歌声で、お願いします。」 | 6. と同じ高さ。高い音にも、倍音を残す | 今の台本。`NOTA=A5` に、`ARMONICI=1` を足す |

- 初めの 3 回の依頼には「tablet209 と同じ画面で」が付いていた。あとの 4 回には付いていないが、同じ画面にした。10 本とも、tablet209.mp4 の画面の作り (題、段落の名前、音の高さの線、上に録音の名前の帯 1 本、今の和音の名前、小節と時間、下に説明)。題と文字は、版ごと
- **読みが 1 度外れた**: 「4A」「3G」を、初めは 1 つの音の高さと読んで、1 音の版を作った。そのあと「A4の摂る音階」と届いたので、音階と読み直した。1 音の版は、届けたまま残る
- どの版も、耳では確かめていない (測定だけ)
- mp4 は、どれも 960×540、30 コマ/秒、6:23、19.3 MiB (映像 300k)

**1. 初めの版 — 1 オクターヴ上の澄んだ女声** (届けたのは tablet334.mp4。下は、その時の記録)

- あとで、歌の高さの読み違いが、下に書いた 1 か所のほかに 5 か所 見つかった (3. に書く)。初めの版には、入ったまま

**読み方** (こちらの判断):

- **「tablet333 の歌声」= 00088 の歌声**。tablet333 の中で歌声があるのは、この演奏だけ (I の段)
- **「ダミ声ではなく」= かすれとざらつきを残さない**。量ると、声の高さの細かい揺れと、倍音の間の雑音。その 2 つを減らす
- **「きれいに透き通っている」= こもりを取る**。元の歌声は、2 kHz から上がほとんど無い録音 (全体の 30 dB 下)。そこにある本物の倍音を、普通の歌声の明るさまで戻す。雑音や倍音を、後から足すのではない
- **「女性の声」= 1 人の女声**。高さは 1 オクターヴ上。音の名前は歌ったまま。ギターと合ったまま。声の響きの高さ (フォルマント) は 1.16 倍
- **伸ばす音だけ、半音の格子へ 6 割寄せる**。節回しと、音から音への動きは、歌ったまま
- **足さないもの**: 息の音、ささやき、重ねた声、圧縮、長い響き、低い所の持ち上げ。響きは、短いものを少しだけ
- **新しい曲 (CCCXXXIV) にした**。tablet333 を書き換えていない
- **「tablet209 と同じ画面」= tablet209.mp4 の画面の形** (CCCXXXIII と同じ)。ピアノロールの格子、上に録音の名前の帯 1 本、和音の名前、下に 3 行。題と文字は、この曲のもの

**歌声の作り方** (`make_voice334.py`。元の歌声は、曲の中に残していない):

1. **取り出す**: 00088 の音を、歌声と、歌声以外 (ギター) に分ける (`extract_voice.py`)
2. **高さを読む**: 取り出した歌声には、ギターの伸びる高い音 (G4・C5・D5・D♯5・F5・G5) が漏れている。高さを 1 本だけ読む読み方 (pyin) は、歌よりその音を追う所があった。そのまま女声にすると、歌っていない C6 が 2.6 秒鳴る。そこで、倍音の櫛で読む。基音か、3 番・5 番の倍音がそろっている候補だけを使う。櫛の点数の低い音 (倍音の少ないギターの音) は、歌にしない
3. **分ける**: 歌っているこまは、歌の倍音のまわりだけを声にする。倍音の間の音は捨てる。歌っていないこまは、子音と息だけを声に残す。歌から 60 ms より離れた、450 Hz より上の伸びる細い音は、ギターへ戻す
4. **作る** (WORLD ボコーダー): 高さの 12 Hz より速い揺れを除く。伸ばす音を半音へ 6 割寄せる。1 オクターヴ上げる。響きの形を 1.16 倍に伸ばす。倍音の間の雑音に、上の限りを置く。明るさを戻す (2.3〜4.2 kHz を 10〜11 dB)。8 kHz から上は落とす
5. **戻す**: 作った歌声の大きさを、元の歌声に合わせる。歌声以外 (ギター) と、ギターへ戻した音を、そのままの大きさで足す。時間はずらさない

**歌声を量った** (声だけの音で):

| | 元の歌声 | 作った歌声 |
|---|---|---|
| 高さの中央 | 188 Hz | 376 Hz |
| 高さの 5〜95% | 115〜363 Hz | 232〜714 Hz (いちばん高い所 809 Hz) |
| 倍音と雑音の比 (HNR) の中央 | 18.2 dB | 23.1 dB |
| 倍音と、倍音の間の谷の差 (1〜4 kHz) | 18.1 dB | 37.6 dB |
| 隣のこま (5 ms) との高さの揺れ | 6.7 セント | 0.4 セント |
| 伸ばした音 (50.1 秒) の、半音の真ん中からのずれ | 25 セント | 11 セント |
| 2〜4 kHz の帯 (全体に対して) | −29.9 dB | −19.9 dB |
| 4〜5.5 kHz の帯 | −33.2 dB | −23.3 dB |
| 8〜12 kHz の帯 | −28.5 dB | −51.5 dB |
| 声の無い鳴っているこま (子音や息) の大きさ (99%) | −28.9 dB | −34.9 dB |
| 隣のこまとの高さの飛び (2 半音より大きい) | 47 個 (読んだまま) | 0 個 |

- 歌のあるこまは 92.5 秒 (録音の 65%)。音の候補 401 個のうち、184 個を歌とした
- つないだ短い読み落とし 0.71 秒。前後へ延ばした 0.34 秒。直した倍音の読み違い 2.33 秒
- 作った歌声を読み直すと、決めた高さとの差は中央 1 セント。50 セント以内が 91%
- 標本の飛び (カチッという音) は 0 個。山と平均の差は 19.7 dB
- **聞こえの大きさは、元の録音と同じ**: 歌とギターを合わせた音で、K 特性 −23.9 → −24.0 dB、A 特性 −27.3 → −26.7 dB
- 分けた結果: 歌のこまの力の 97.4% が声の側、1.7% を捨てた。取り出した歌声 −25.0 dB = 声の側 −25.1 dB + ギターへ戻した音 −53.3 dB + 捨てた音
- 道具は、同じ入力から同じ音を作る (もう一度走らせて、差が 0 なのを確かめた)

**高さの読みを、知っている所で確かめた** (21 か所: 歌 11、歌の無い所 10):

- 20 か所は合う。歌の 11 か所は、どれも正しい高さ。ギターの音だけの所 (G4、C5 が 4 か所、D♯5、G5、終わりの F5) と、歌の前の 19 秒は、「歌なし」と読む
- **合わない所が 1 つある**: 録音の 132.2〜132.5 秒 (曲の 2:16)。ギターの 2 つの音 (D5 と A5) を、歌の D と読む。女声が 0.26 秒、歌っていない D5 を歌う

**使った所** (CCCXXXIII と同じ):

| 録音 | 使った所 | 高さと速さ |
|---|---|---|
| 00088 (歌とギター) | 12.0〜142.2 秒。ギターは 12 秒から、歌は 21.5 秒から。自分で終わる | 歌声は作り替え (1 オクターヴ上)。ギターはそのまま (歌声を取り出した残りの音、60 Hz〜8 kHz) |
| 00087 (ギターだけ) | 5.5〜119.1 秒。終わりは 2 秒で消す | そのまま |
| 12/18 17:10 の鍵盤 (キルトの曲) | 2.5〜63.2 秒。終わりは 1.5 秒で消す | そのまま |
| トラック 18 | 頭から 84 秒 | 4 度下 (速さ 0.75 倍) |
| トラック 8 | 頭から 97 秒 | 4 度下 (速さ 0.75 倍) |
| トラック 14 | 頭から 45 秒 | 10 半音下 (速さ 0.56 倍)。黒い鍵盤の音だけを残した写し |
| tablet332 | 0:26〜3:49 の 203 秒 | ドローン (E♭ と B♭ だけを残した写しを、2 本で) |

**下の音の高さを、新しい歌声で量り直した**:

| トラック 18 の高さ | 全体の指数 | 8 秒窓で 0.34 を超える (13 個中) | 4 秒窓で 0.40 以上 (26 個中) |
|---|---|---|---|
| そのまま | 0.384 | 9 個 | 9 個 |
| 2 半音上 | 0.358 | 6 個 | 10 個 |
| **4 度下** | **0.327** | **4 個** | **3 個** |
| 5 度下 | 0.347 | 5 個 | 10 個 |
| 10 半音下 | 0.342 | 5 個 | 5 個 |
| 1 オクターヴ下 | 0.341 | 6 個 | 6 個 |

- トラック 18 は、4 度下のまま。歌声は 1 オクターヴ上なので、音の名前が変わらない
- ドローンも、D と G のまま (低い管 0.266、上の管 0.263)。次に濁らない組は C と G (0.292)

**下の音の大きさ** (約 8 秒の窓ごとに表の音を量って、決まった比だけ下に置く。値は、表との差の中央):

| 段 | テープ | 低い管 | 上の管 | ドローン 2 本 | 下の合計 |
|---|---|---|---|---|---|
| I 歌とギター | 9.0 dB 下 (目当て 9) | 13.2 (13) | 15.0 (15) | 11.1 | 7.4 |
| II ギターだけ | 7.0 dB 下 (目当て 7) | 12.2 (13) | 14.5 (15) | 10.0 | 5.2 |
| III キルトの曲 | 5.7 dB 下 (目当て 6) | 13.7 (13) | 14.7 (15) | 11.0 | 4.6 |

- 下の合計が表より大きい窓は無い
- つまみ (窓 131 個) が限りに当たった窓は 3 個: トラック 18 の 1:52〜2:00 (テープ自身が静かな所。目当てより 5.7 dB 小さい)、低い管の 1:21〜1:29 (目当てより 0.8 dB 大きい) と 1:54〜2:02 (0.5 dB 小さい)

**形** (CCCXXXIII と同じ):

| 段 | 時刻 | 中身 |
|---|---|---|
| Bordone | 0:00 | 初めの 2 小節は無音。0:08 に、ドローン 2 本 (D と G) |
| I. Lamento | 0:16 | 00088 のギター。0:26 から歌 (澄んだ女声)。0:40 から、トラック 18 が下に入る。歌は自分の終わり方で終わる (2:26) |
| II. Senza voce | 2:36 | 2:35 に、ドローンが E と A へ。トラック 8 の頭。2:44 から、00087 のギターだけの演奏 (4:38 まで) |
| III. In paradisum | 4:48 | 4:47 に、ドローンが B♭ と E♭ へ。トラック 14 の頭。4:56 から、キルトの曲 (5:57 まで) |
| Explicit | 5:56 | トラック 14 とドローンが、ゆっくり消える (6:14) |

**確かめる** (測った。長さ・平均・山・段ごとの音量・静かな穴は、できあがった mp4 の音で):

| | 値 |
|---|---|
| 長さ / 平均 / 山 | 6:23 / −24.1 / −3.5 dB (曲は 94 小節 = 6:16。音の終わりは 6:14。書き出した wav は −24.0 / −3.4 dB) |
| 段ごとの音量 | 前奏 −34.5、I −22.6、間 −31.2、II −24.7、間 −29.5、III −22.5、後奏 −30.3 dB |
| I の中 (段の音で) | ギターだけ −31.1 dB、静かな歌 −29.0、0:40〜1:04 −24.2、1:04〜2:26 −22.1 |
| 1:04〜2:26 の帯 (全体に対して。tablet333 → この曲) | 60〜250 Hz −10.3 → −15.0 dB、2〜4 kHz −24.0 → −19.2 dB、4〜8 kHz −24.9 → −21.9 dB |
| 表 × 下の合計の濁りの指数 | I 0.295、II 0.301、III 0.123 |
| 8 秒窓 (37 個) | 中央: I 0.305、II 0.290、III 0.132。0.34 を超える窓 5 個 (下に) |
| 4 秒窓 (75 個) | 0.40 以上 2 個 (下に) |
| 表 × テープ | I 0.339、II 0.320、III 0.163 |
| 表 × ドローン 2 本 | I 0.263、II 0.275、III 0.084 |
| テープ × ドローン | I 0.227、II 0.153、III 0.085 |
| 息をひそめる窓 | 5 個 (下に) |
| 静かな穴 (−45 dB 未満の 0.5 秒窓) | 初めの音から終わりの音まで 0 個 |

- **山と平均**: 山を −3 dB より下に収めると、平均は −24.1 dB になる (いつもは −22.5 dB)。山を守る方を選んだ。歌の音を押さえる細工 (圧縮) はしていない
- **息をひそめた窓** (つまみを半分に): トラック 18 の入り (0:40〜0:48)。ドローンの 1:13〜1:25 (低い管 1:13〜1:21、上の管 1:17〜1:25) と 1:44〜1:54 (低い管 1:46〜1:54、上の管 1:44〜1:52)
- **1:16〜1:24 の所** (4 秒窓 2 個): 歌が、ドローンの音の半音隣を歌う。1:16 からは E♭ (D の半音上)、1:20 からは C♯ (D の半音下) と F♯ (G の半音下)。澄んだ声は高さがはっきり出るので、tablet333 では出なかった濁りが、指数に出た (0.47 と 0.44)。ドローンをひそめて、0.44 と 0.40。歌の節そのものなので、残した
- トラック 18 もひそめると、1:16 の指数は 0.44 → 0.46 に上がった (ドローンの割合が増えるので)。トラック 18 は、ひそめていない
- **残した濁り** (8 秒窓で 0.34 を超える所): I の 0:40 (0.34) と 1:52 (0.34)、II の 2:44 (0.36)、2:52 (0.34)、3:16 (0.35)。II の値は、tablet333 と同じ
- **ひそめる窓の決まりを 1 つ直した** (`compose_tablet334.py` の中だけ): ひそめる窓の隣が、隣のつまみを写す窓の時、ひそめる前のつまみを写す。前の決まりでは、上の管が 1:25 から先も、頭に戻る 1:30 の入れ替わりまで、ひそめたままになった
- **ドローンの入り**: 0:08 に鳴り始めて、1.5 秒かけて出てくる。−45 dB を超えるのは 0:09
- いちばん大きい 1 秒は 2:14 の −14.4 dB (平均より 9.5 dB 上。歌の強い所)
- 和音の名前 (画面): テープのいる所は、テープから読んだものを移した高さで。キルトの曲の所は、鍵盤から。テープのいない所は、ドローンの 2 つの音 (Dsus4・Esus4・B♭sus4)
- 耳では確かめていない (測定だけ)

**2. 1 音の版 — 歌声の全部の音を、1 つの高さに** (届けたのは tablet334_A4.mp4 と tablet334_G3.mp4)

- **読み方** (こちらの判断。あとで、外れていたと分かった): 「4A」「3G」= 音の高さ。A4 = 440 Hz、G3 = 196 Hz。歌のあるこまの全部を、その 1 つの高さにする。節の上がり下がりも、高さの揺れも無くなって、1 つの音で唱える形になる
- 声の作り (澄んだ女声)・歌う所・言葉・強さは、初めの版と同じ。読んだ高さは、どのこまが歌かを決めることと、声の響きの形を読むことにだけ使う
- 下の音は、歌の段 (I) だけ量り直した。A4 の版: トラック 18 は 4 度下、ドローンは D と A。G3 の版: トラック 18 は 5 度下 (ト短調)、ドローンは D と G
- 歌のあるこまは 92.2 秒 (64%)。標本の飛びは 0 個

| | A4 の版 | G3 の版 |
|---|---|---|
| 歌の倍音の山 (曲の音で) | 440.05 Hz (+0.2 セント) | 195.95 Hz (−0.4 セント) |
| 作った声を読み直して、±20 セント以内 | 98.5% | 98.1% |
| 声の山と平均の差 | 17.8 dB | 21.4 dB |
| 平均 / 山 (mp4 の音) | −22.6 / −3.7 dB | −25.6 / −3.3 dB |
| 聞こえの大きさ (K 特性) | −23.8 dB | −26.8 dB |
| 段ごとの音量 (前奏、I、間、II、間、III、後奏) | −33.2、−21.0、−29.6、−23.2、−27.9、−21.1、−29.3 dB | −36.2、−24.1、−32.4、−26.3、−31.1、−24.1、−31.8 dB |
| 濁りの指数 (I / II / III) | 0.107 / 0.298 / 0.121 | 0.117 / 0.301 / 0.121 |
| I の下の音 (テープ、低い管、上の管、下の合計) | 表の 8.7、12.5、14.9、6.7 dB 下 | 9.2、12.8、13.7、6.8 dB 下 |
| 静かな穴 | 0 個 | 0 個 |

- G3 の版の平均が小さい: 低い声は、波の山の間が広いので、同じ大きさでも山が高い。山を −3 dB より下に収めると、平均が下がる
- 読み違いは、132.2〜132.5 秒だけ直した (歌にしない)。75.60〜76.54 秒と 96.45〜96.81 秒は、ギターの音を歌と読んだまま。そこでは、歌っていない所に、決めた高さの声が鳴る

**3. 音階の版 — 節は歌ったまま、歌の音を、音階の音に** (届けたのは tablet334_A4_scala.mp4 と tablet334_G3_scala.mp4)

**読み方** (こちらの判断):

- **「A4 の音階」= 主音が A の音階で、声は A4 のあたり。「3G の音階」= 主音が G の音階で、声は G3 のあたり**
- **節は残す**。歌の音の 1 つ 1 つを、音階の音に置き換える。歌う所・言葉・強さ・声の響きは、歌ったまま。声の作り (澄んだ女声) は、初めの版と同じ
- **音階は、量って決めた**。歌の節そのものは、どの 7 音の音階にも合っていない (いちばん近い音階の音までの距離の平均は、どの音階でも 41〜45 セント。でたらめな高さなら 46)。そこで、ギターにいちばん濁らない音階を選んだ
- **2 つの音階は、同じ 7 つの音**。A の版は A B C D E F♯ G、G の版は G A B C D E F♯。違いは、声の高さ (1 オクターヴ) と、下に鳴る音
- **音の変わり目は 80 ms でつなぐ**。音の中の高さの揺れ (ビブラート) は残さない。裏声へ 1 オクターヴ跳ぶ所 (13 個) は、歌ったとおりに跳ぶ
- **下の音は、歌の段 (I) だけ量り直した**。歌のいない段 (II・III) は、初めの版のまま

**音階を選ぶ** (歌 × ギターの濁りの指数。小さいほど濁らない):

| 主音 | 音階 | 指数 |
|---|---|---|
| A | A B C D E F G (自然短音階) | 0.358 |
| A | **A B C D E F♯ G** (ドリア旋法) | **0.318** |
| G | **G A B C D E F♯** (長音階) | **0.316** |
| G | G A B C D E F (ミクソリディア旋法) | 0.350 |
| — | 元の歌のまま | 0.399 |
| — | 初めの版 (1 オクターヴ上、節は歌ったまま) | 0.412 |

- 5 音の音階も、別の粗い物差しで見た (ト長調の 5 音 0.257、イ短調の 5 音 0.302、選んだ 7 音 0.307)。少し濁らないが、音が 5 つだと、歌の音を動かす量が大きくなる。7 音のままにした (こちらの判断)

**歌声を量った** (声だけの音で):

| | A4 の版 | G3 の版 |
|---|---|---|
| 声の高さ | F♯3〜G5 (中央 370 Hz) | F♯2〜G4 (中央 185 Hz) |
| 歌った高さからの移し | 1 オクターヴ上 | 歌ったまま |
| 決めた高さから ±20 セント以内 (音にとどまるこま。stonemask) | 91.3% | 93.7% |
| いちばん近い音階の音から ±20 セント以内 (pyin) | 95.9% | 97.8% |
| オクターヴ違い (pyin) | 1.5% | 0.3% |
| 標本の飛び (ぷつっという音) | 0 個 | 0 個 |
| 山と平均の差 | 20.3 dB | 20.6 dB |

- 歌のあるこまは 90.9 秒 (63%)。音は 258 個
- 歌った高さから動かした量: 平均 53 セント、中央 50、90% が 96 以内、いちばん大きい所 341
- 決めた高さは、こまの 86.9% が音階の音の上、13.1% が音から音へ移る途中。音階の外の音にとどまる所は 0
- 音の名前ごとの秒: E 17.0、C 13.6、B 12.9、A 11.7、F♯ 8.5、D 7.7、G 7.7
- できあがった曲の音で、長く伸ばした音 14 個は、音階の音の高さに乗っている (ずれの中央は 0.4 セントと 0.9 セント)

**高さの読みを直した所** (録音の秒。音階の版と、歌声なしの版だけ):

- ギターの音を歌と読んでいた 3 か所を、歌にしない: 75.60〜76.54、96.45〜96.81、132.17〜132.50
- 1 オクターヴ低く読んでいた 3 か所を、2 倍に: 119.94〜120.18、121.82〜122.04、136.60〜136.92 (合わせて 0.78 秒)
- **直していない所**:
  - 0.2 秒ほど、音階の隣の音を歌う所が 2 つ: 120.18〜120.40 と 121.56〜121.81 (曲の 2:04 と 2:06)
  - 読みが音の山から 60 セントより離れている短い所が 26 か所 (合わせて 1.9 秒。多くは、音の変わり目)
  - 歌が 0.13 秒 止まる間も、読みが続く所が 1 つ: 135.80〜135.92 (曲の 2:20)。作った歌は、前後と同じ C を、前後より 10〜20 dB 小さく続ける

**下の音** (歌の段だけ、新しい歌声で量り直した。歌とギター × トラック 18 の濁りの指数):

| トラック 18 の高さ | A4 の版 | G3 の版 |
|---|---|---|
| 4 度下 | **0.249** | 0.258 |
| 10 半音下 | 0.261 | **0.270** |
| 2 半音上 | 0.273 | 0.277 |
| 3 半音下 | 0.294 | 0.293 |
| ほかの 11 個の高さ | 0.319〜0.455 | 0.328〜0.438 |

- **A4 の版**: トラック 18 は 4 度下 (イ短調。音の力の 79% が、A の自然短音階の音)。ドローンは D と A (指数 0.185)。A と E の方が、歌の段では少し濁らない (0.180) が、ギターだけの前奏と濁る (0.40)
- **G3 の版**: トラック 18 は 10 半音下 (ホ短調 = 歌の音階と同じ 7 つの音。力の 80%)。濁りは 2 番目だが、歌の音階と同じ音になる方を選んだ。ドローンは G と D (低い管 0.21、上の管 0.188)。主音の G が下に鳴る方を選んだ。いちばん濁らないのは A と E (0.179)
- 歌の高さの基準が A4 = 440 Hz なので、歌の段のトラック 18 とドローンを、その調律に合わせた (`accorda.py` で量ったずれの分: トラック 18 は 10.5 セント下げ、ドローンは 1.8 セント上げ)

**形** (1 小節 = 4 秒。どの版も同じ長さ):

| 段 | 時刻 | 音階の版 | 歌声なしの版 |
|---|---|---|---|
| Bordone | 0:00 | 初めの 2 小節は無音。0:08 に、ドローン 2 本 (A4 の版は D と A、G3 の版は G と D) | 同じ |
| I. Lamento | 0:16 | 00088 のギター。0:26 から歌 (澄んだ女声、音階の音で)。0:40 から、トラック 18 が下に入る。歌は自分の終わり方で終わる (2:26) | 00088 のギターだけ。0:40 から、トラック 18。1:12 からは、ギターはところどころの音だけで、トラック 18 とドローンが続く |
| II. Senza voce | 2:36 | 2:35 に、ドローンが E と A へ。トラック 8 の頭。2:44 から、00087 のギターだけの演奏 (4:38 まで) | 同じ |
| III. In paradisum | 4:48 | 4:47 に、ドローンが B♭ と E♭ へ。トラック 14 の頭。4:56 から、キルトの曲 (5:57 まで) | 同じ |
| Explicit | 5:56 | トラック 14 とドローンが、ゆっくり消える (6:14) | 同じ |

**確かめる** (測った。長さ・平均・山・段ごとの音量・静かな穴は、できあがった mp4 の音で):

| | A4 の版 | G3 の版 |
|---|---|---|
| 長さ / 平均 / 山 | 6:23 / −24.8 / −3.5 dB | 6:23 / −24.0 / −3.4 dB |
| 聞こえの大きさ (K 特性。全体 / 歌の段) | −25.9 / −23.2 dB | −25.1 / −22.4 dB |
| 段ごとの音量 (前奏、I、間、II、間、III、後奏) | −35.3、−23.3、−31.8、−25.4、−30.0、−23.2、−31.4 dB | −34.6、−22.4、−29.8、−24.7、−29.5、−22.5、−30.3 dB |
| 静かな穴 (−45 dB 未満の 0.5 秒窓) | 初めの音から終わりの音まで 0 個 | 0 個 |
| いちばん大きい 1 秒 | 2:13 の −15.0 dB | 1:59 の −16.2 dB |
| I の濁りの指数 (表 × 下の合計) | 0.205 (8 秒窓の中央 0.206、いちばん大きい窓 0.28) | 0.233 (中央 0.232、いちばん大きい窓 0.31) |
| I の 表 × テープ / 表 × ドローン / テープ × ドローン | 0.257 / 0.188 / 0.214 | 0.271 / 0.212 / 0.231 |
| I の下の音 (テープ、低い管、上の管、ドローン 2 本、下の合計) | 表の 9.2、12.7、15.2、10.8、7.0 dB 下 | 9.3、12.7、14.0、10.5、6.7 dB 下 |
| II / III の濁りの指数 | 0.298 / 0.121 | 0.301 / 0.121 |
| 息をひそめる窓 | 無し | 無し |
| mp4 | 19.26 MiB | 19.27 MiB |

- **平均が、いつもの −22.5 dB より小さい**: 山を −3 dB より下に収めた。澄んだ声は、山と平均の差が 20 dB ある。歌の音を押さえる細工 (圧縮) はしていない
- I には、8 秒窓で 0.34 を超える所も、4 秒窓で 0.40 以上の所も無い。下の合計が表より大きい窓も無い
- II には、8 秒窓で 0.34 を超える所が 2 つ残る: 2:44 (0.35 と 0.37) と 3:16 (0.34 と 0.35)。初めの版と同じ所
- つまみが限りに当たった窓 (A4 の版): トラック 18 の 1:52〜2:00 (上の限り。目当てより 3.3 dB 小さい) と 2:16〜2:24 (下の限り。0.4 dB 大きい)、上の管の 2:10〜2:18 (上の限り。0.8 dB 小さい)
- つまみが限りに当たった窓 (G3 の版): トラック 18 の 1:20〜1:28 (下の限り。0.7 dB 大きい)、低い管の 1:21〜1:29 (下の限り。1.1 dB 大きい) と 1:54〜2:02 (上の限り。0.1 dB 小さい)

**4. 歌声なしの版 — 音階の版から、歌声だけを抜いて** (届けたのは tablet334_A4_scala_senza_voce.mp4 と tablet334_G3_scala_senza_voce.mp4)

**読み方** (こちらの判断):

- **音階の版 2 本から、歌声だけを抜く**。ギターは、音階の版の中で鳴っているのと同じ音 (歌声を取り出した残りと、ギターへ戻した漏れ。`make_voice334.py` に `SENZA=1`)。速さも高さも変えない
- **2 本の違いは、下の音の高さだけ**。歌の段のトラック 18 とドローンは、版ごとのまま (A4 の版は 4 度下と D・A、G3 の版は 10 半音下と G・D)。ギターは、2 本で同じ音
- **00088 のギターが弾き続けているのは、1:12 まで** (録音の 68 秒)。そのあとは、ところどころの音だけ (1 秒ごとの大きさが、−30 dB から −40 dB より下へ)。歌のあった後ろ半分は、もともと歌がほとんど 1 人で歌っている
- **1:12 までは、ギターを表にして、下の音を量り直した**。1:12 から先は「表のいない所」として、トラック 18 とドローンを、ほかの間と同じ決まりの大きさで続ける (表の平均の 6 dB 下と、13 dB 下)
- **歌に合わせて動いていた下の音のつまみは、使わない**。歌がいないのに、下の音だけが 8 秒ごとに大きくなったり小さくなったりするので
- **ギターを 3.1 dB 大きくした**。00087 のギターの段と同じ大きさ。全体は、山を −3 dB より下に収める所まで上げた

**確かめる** (測った。できあがった mp4 の音で):

| | A4 の音階の版から | G3 の音階の版から |
|---|---|---|
| 長さ / 平均 / 山 | 6:23 / −22.6 / −3.6 dB | 6:23 / −22.7 / −4.2 dB |
| 段ごとの音量 (前奏、I ギター 0:16〜1:12、I の後ろ 1:12〜2:26、間、II、間、III、後奏) | −32.6、−22.3、−25.9、−28.8、−21.6、−27.1、−19.4、−28.5 dB | −32.6、−22.3、−25.9、−29.7、−21.6、−27.3、−19.5、−28.1 dB |
| 静かな穴 (−45 dB 未満の 0.5 秒窓) | 初めの音から終わりの音まで 0 個 | 0 個 |
| いちばん大きい 1 秒 | 4:35 の −16.8 dB | 4:35 の −16.7 dB |
| I (0:16〜1:12) の濁りの指数 (表 × 下の合計) | 0.266 (8 秒窓の中央 0.271、いちばん大きい窓 0.31) | 0.234 (中央 0.209、いちばん大きい窓 0.30) |
| I の 表 × テープ / 表 × ドローン / テープ × ドローン | 0.305 / 0.255 / 0.192 | 0.280 / 0.215 / 0.192 |
| I の下の音 (テープ、低い管、上の管、ドローン 2 本、下の合計) | 表の 8.9、12.6、14.9、10.6、7.0 dB 下 | 9.6、13.2、15.0、11.1、7.5 dB 下 |
| 1:13〜2:44 の下の音 (テープ、ドローン 2 本、下の合計) | −28.6、−32.0、−26.2 dB | −28.7、−32.1、−26.3 dB |
| II / III の濁りの指数 | 0.298 / 0.121 | 0.302 / 0.121 |
| つまみが限りに当たった窓 | 無し | 1 個 (低い管の 3:08〜3:16。下の限り。目当てより 1.2 dB 大きい) |
| mp4 | 19.27 MiB | 19.27 MiB |

- 表の大きさは、I のギター −22.9、II のギター −22.7、III の鍵盤 −20.7 dB (層ごとに書き出して量った)
- **1:12〜2:26 は、ギターの所より 3.6 dB 小さい** (左右を足した音の K 特性では、−20.8 と −27.9 dB)。ギターがほとんど弾いていない所なので、下の音だけになる。そこのギターの層は、平均 −33.7 dB
- 聞こえの大きさ (K 特性。左右を足した音で、2 本とも同じ値): 全体 −24.2、II −23.4、III −23.0 dB
- I には、8 秒窓で 0.34 を超える所も、4 秒窓で 0.40 以上の所も無い。息をひそめる窓は無い
- I の終わりの音は 2:25 (録音の 141.16 秒)。ギターをはじいた音

**歌が残っていないかを量った** (耳ではなく、量って):

| できあがった曲の音で、歌の倍音のまわりにある力の割合 | A4 | G3 |
|---|---|---|
| 音階の版 (作った歌の高さで) | 86.5% (物差し 22.4%) | 88.7% (物差し 36.3%) |
| 歌声なしの版 (作った歌の高さで) | 19.8% (物差し 21.1%) | 41.2% (物差し 42.1%) |
| 歌声なしの版 (元の歌の高さで) | 38.2% (物差し 41.5%) | 38.2% (物差し 41.7%) |

- 物差しは、歌の高さを時間でずらして、同じように量った値。音階の版には、作った歌がはっきり出る。歌声なしの版は、物差しと変わらない
- 歌を抜いたギターの音だけで量ると、歌のあるこまで、歌の倍音のまわり (150 Hz〜3 kHz) の力は 40.2% (物差し 41〜50%)。歌の倍音の所に、力は集まっていない
- もう一度、歌声を取り出す道具に通すと、取れる音は全体で −53.4 dB。歌のこまでは、初めに取り出した歌声の 38.5 dB 下、ギターの 28.6 dB 下。取れたのは、歌の倍音ではなく、ギターの伸ばした音
- ギターの側の大きさは、歌の大きさと一緒に動かない (帯ごとの大きさの相関 0.05〜0.12)

**分かっている限り** (歌声なしの版):

- **歌の大きかった所で、ギターが少し薄い**。歌声を取り出す時に、歌の倍音の所のギターが 4 dB ほど削られている (歌の大きいこまで、歌の倍音のまわりの力が 24.2%。物差しより小さい)
- **2.5 kHz より上だけ、歌のあったこまで 4 dB ほど大きい**。子音や息の跡かもしれない。ギターの主な帯の 12 dB 下
- **2:18〜2:20 に、800 Hz と 1600 Hz の細い音がある** (録音の 133.9〜136.0 秒。録音の中で、この高さの音が続くのは、ここだけ)。歌が E♭ (318 Hz) を歌っている時に、0.08 秒より速く立ち上がる (800 は 318 の整数倍ではない)。歌が 0.13 秒 止まる間にも鳴っている。だから、歌の倍音ではなく、録音に入っている別の音と読んで、残した。そのあと歌が C (267 Hz) を歌うと、その 3 番と 6 番の倍音が、この音と同じ高さになる。そこに歌の倍音がどれだけ混ざっているかは、量り分けられない

**5. 歌声なしの A5 の版 — I の下の音を、1 オクターヴ上に** (届けたのは tablet334_A5_scala_senza_voce.mp4)

**読み方** (こちらの判断):

- **「5A」= A5。A4 の版の 1 オクターヴ上**。「4A」「3G」と同じ書き方と読んだ
- **「歌声は、省いて」= 歌声なしの版だけを作る**。初めは、声が A5 のあたりの版を作り始めていた。この言葉が届いたので、やめた。A5 の歌声は、この版には入っていない (そのあと「声があるのも」と届いて、6. で作り直して入れた)
- **歌声が無いと、A4 の歌声なしの版と違えられるのは、下の音の高さだけ**。ギターと鍵盤は、弾いた音のまま。そこで、I の下の音を、1 オクターヴ上に移した。トラック 18 は 4 度下から 5 度上へ (同じイ短調)。ドローンの 2 本は 12 半音上へ (同じ D と A)。A5 の版の低い管は、A4 の版の上の管と同じ高さになる
- **テープなので、速さも一緒に変わる**。トラック 18 は 0.74 倍から 1.49 倍へ (A4 の版の 2 倍の速さ)。テープの初めから終わりまでを使って、2:19 に自分の終わりに着く。そこで終わる (A4 の版は、テープの 84 秒までを使って、2:32 に消える)
- **高さは、濁りで選び直していない**。「A4 の版の 1 オクターヴ上」と読んだので。ギター (0:40〜1:12) × トラック 18 を、14 通りの高さで量ると、5 度上は 0.325。4 度下は 0.299。いちばん濁らないのは 10 半音下の 0.261
- **下の音を、表からさらに離した** (トラック 18 は 3 dB、低い管は 6.5 dB、上の管は 3 dB)。高い音は、同じ大きさでも耳に届きやすい。そのままだと、下の音が A4 の版より前に出る。下に書く物差しで量って、聞こえの大きさを A4 の版にそろえた
- **II と III は、A4 の歌声なしの版と同じ音**。ドローンは、1 本のテープを止めずに流している。I の速さが変わると、II と III で鳴る所がずれる。そうならないように、I の鳴り始めの位置を動かして、2:35 に A4 の版と同じ位置に着くようにした。II と III のつまみも、A4 の版と同じ値。全体の大きさも同じ (0.672)
- **1:04〜1:12 のドローン 2 本を、半分に下げた** (息をひそめる窓)。1:04 の 4 秒窓で、ギター × 下の合計の指数が 0.40 だった。ギターが E♭ と B を弾いている所で、ドローンの D と A にぶつかる。A4 の版でも、ここのギター × ドローンは 0.43。そこでは、よく合うトラック 18 (0.18) が上にあって、合計は 0.27 だった

**聞こえの大きさをそろえた** (量って決めた。耳ではない):

| 所 | 段 | そのままの大きさ (A4 の版 → A5 の版) | 聞こえの重みを掛けた大きさ (A4 の版 → A5 の版) |
|---|---|---|---|
| 0:40〜1:12 | トラック 18 | −31.0 → −34.1 dB | −36.3 → −35.3 dB |
| 0:16〜1:12 | 低い管 | −35.4 → −42.7 dB | −47.4 → −47.1 dB |
| 0:16〜1:12 | 上の管 | −38.0 → −41.5 dB | −42.7 → −43.3 dB |
| 1:12〜2:19 | トラック 18 | −28.2 → −31.2 dB | −31.9 → −32.8 dB |
| 1:12〜2:19 | 低い管 | −34.4 → −41.6 dB | −46.4 → −46.9 dB |
| 1:12〜2:19 | 上の管 | −35.6 → −38.1 dB | −40.4 → −39.6 dB |
| 前奏 0:08〜0:16 | 低い管 | −34.5 → −42.3 dB | −48.3 → −48.7 dB |
| 前奏 0:08〜0:16 | 上の管 | −35.7 → −38.7 dB | −40.4 → −39.9 dB |

- 物差しは、等ラウドネス曲線 (ISO 226:2003) の 50 phon の重み。小さい音の聞こえ方に合わせた重みで、低い音ほど小さく数える。層ごとに書き出した音に掛けて、左右の力を平均した
- 同じ大きさなら、A5 の版の方が大きく数えられる: トラック 18 は 2.1〜4.1 dB、低い管は 6.7〜7.6 dB、上の管は 2.9〜3.5 dB (60 phon の重みでは 1.7〜3.7、6.1〜6.6、2.6〜3.2 dB。A 特性では 1.8〜3.7、6.0〜6.6、2.9〜3.7 dB)。離す量は、その中ほどに決めた
- 離した後は、どの段も、A4 の版との差が 1.0 dB 以内
- **K 特性 (番組の大きさを量る重み) では、こうならない**。1 オクターヴ上げても、0.3〜0.8 dB しか変わらない。その物差しでは、A5 の版の下の音は、A4 の版より 2〜7 dB 小さい。どちらが耳に近いかは、鳴らす音量とスピーカーで変わる

**確かめる** (測った。できあがった mp4 の音で):

| | A5 の版 | A4 の歌声なしの版 (比べるため) |
|---|---|---|
| 長さ / 平均 / 山 | 6:23 / −22.9 / −3.9 dB | 6:23 / −22.6 / −3.6 dB |
| 段ごとの音量 (前奏、I ギター 0:16〜1:12、I の後ろ 1:12〜2:26、間、II、間、III、後奏) | −37.3、−22.7、−28.8、−29.9、−21.6、−27.1、−19.4、−28.5 dB | −32.6、−22.3、−25.9、−28.8、−21.6、−27.1、−19.4、−28.5 dB |
| 静かな穴 (−45 dB 未満の 0.5 秒窓) | 初めの音から終わりの音まで 0 個 | 0 個 |
| いちばん大きい 1 秒 | 4:35 の −16.8 dB | 4:35 の −16.8 dB |
| I (0:16〜1:12) の濁りの指数 (表 × 下の合計) | 0.286 (8 秒窓の中央 0.276、いちばん大きい窓 0.32) | 0.266 (中央 0.271、いちばん大きい窓 0.31) |
| I の 表 × テープ / 表 × ドローン / テープ × ドローン | 0.339 / 0.255 / 0.209 | 0.305 / 0.255 / 0.192 |
| I の下の音 (テープ、低い管、上の管、ドローン 2 本、下の合計) | 表の 12.0、19.5、18.3、15.8、11.5 dB 下 | 8.9、12.6、14.9、10.6、7.0 dB 下 |
| 1:13〜2:44 の下の音 (テープ、ドローン 2 本、下の合計) | −31.8、−35.8、−28.9 dB | −28.6、−32.0、−26.2 dB |
| II / III の濁りの指数 | 0.298 / 0.121 | 0.298 / 0.121 |
| 息をひそめる窓 | 1 か所 (1:04〜1:12 のドローン 2 本) | 無し |
| つまみが限りに当たった窓 | 無し | 無し |
| mp4 | 19.26 MiB | 19.27 MiB |

- 表の大きさは、A4 の歌声なしの版と同じ (I のギター −22.9、II のギター −22.7、III の鍵盤 −20.7 dB)
- **I は、A4 の版より小さく量られる** (前奏は 4.7 dB、1:12〜2:26 は 2.9 dB)。下の音を離した分。左右を足した音に A 特性を掛けると、1:12〜2:26 は −31.7 dB (A4 の版は −31.1 dB)。K 特性では −29.6 dB (A4 の版は −27.9 dB)
- **2:26〜2:34 は、ドローンだけ** (1 秒ごとの大きさは −34〜−38 dB)。トラック 18 が 2:19 に終わって、ギターの終わりの音が 2:25 に鳴った後。入りの 2 秒をのぞくと、曲の中で、いちばん静かな所 (2:26 の 0.5 秒窓で −39.0 dB)。穴 (−45 dB 未満) ではない
- 初めの音は 0:09 (A4 の版と同じ)。ドローンは 0:08 から 1.5 秒かけて入る。0:09 の 0.5 秒窓は −42.6 dB (A4 の版は −37.3 dB)
- II と III が同じ音かを量った: mp4 にする前の音で比べると、2:44 から終わりまで、A4 の版との差は −123 dB。mp4 の音どうしでは −43 dB。これは、mp4 にする時の符号化の雑音 (−42 dB) と同じ大きさ
- 歌が残っていないかを、4. と同じやり方で量った: できあがった曲の音で、元の歌の倍音のまわりにある力の割合は 39.7% (物差し 43.1%)。作りかけた A5 の歌の倍音のまわりは 10.8% (物差し 12.4%)。どちらも、物差しより大きくない。ギターのファイルは、4. と同じもの
- トラック 18 の音名: 力の 84% が、A の自然短音階の音 (同じ量り方で、A4 の版も 84%)。A4 の版で歌の音階だった 7 つの音 (A B C D E F♯ G) の上には 75% (A4 の版は 80%)。テープの後ろ半分まで使うので、F と A♭ が増える
- ドローンが頭に戻る所は、低い管 1:21、上の管 0:29 と 2:16 (6 秒で入れ替わる。前後の大きさに段差は無い)
- 画面の文字のはみ出しは 0。11,490 コマ

**分かっている限り** (A5 の版):

- 耳では確かめていない (測定だけ)。聞こえの重みは、1 つの高さの音を聞く時の曲線から作ったもの。重なった音や、小さいスピーカーでは、ずれる
- **トラック 18 が、A4 の版の 2 倍の速さになる**。忙しく聞こえるかもしれない (量っていない)
- ギター × トラック 18 だけで量ると、指数は 0.339 (A4 の版は 0.305)。8 秒窓では、0:48 と 0:56 が 0.36。ドローンを足した下の合計で量ると、0.34 を超える窓は無い
- ギターの限りは、4. と同じ (歌の大きかった所の薄さ、2:18〜2:20 の細い音)

**6. A5 の版 — 歌声を入れて。歌声も下の音も、A4 の版の 1 オクターヴ上** (届けたのは tablet334_A5_scala.mp4)

**読み方** (こちらの判断):

- **「声があるのも」= 5. の A5 の版に、歌声を入れたもの**。5. と同じ下の音の上に、00088 の歌とギターを置いた。歌声は A の音階 (A B C D E F♯ G) の音で、声は A5 のあたり。3. の A4 の版の、I の歌声と下の音を、どちらも 1 オクターヴ上にした形になる。ギターと鍵盤は、弾いた音のまま
- **声の高さ**: 節の中央が A5 にいちばん近くなるのは、歌った高さの 2 オクターヴ上 (A4 の版の 1 オクターヴ上)。F♯4〜G6、中央 741 Hz。C6 から上にいるのは 17.9 秒 (歌のあるこまの 20%)。音階と、音の選び方は、A4 の版と同じ (音 258 個)
- **2 オクターヴ上げた声は、そのまま作ると 3 つのことが起きた** (量った)。歌った高さで読んだ響きの形を、まばらな倍音で読むことになるため:
  - 強さが、歌った強さについて行かない。C6 から上の音は、基音が響きの谷に落ちて 6〜14 dB 小さい。F♯5 より下の音は 4 dB 大きい
  - 高い音ほど、2 kHz より上が目立つ。きつく聞こえるおそれがある
  - 基音より下に、響きの山が残る。そこには倍音が無いので、雑音だけが鳴る。強さを合わせるために持ち上げると、F♯6 と G6 では、声と同じくらいの大きさになる (こまの力の −8 dB)
- **そこで、こまごとに、歌ったオクターヴで作った声に合わせた** (`make_voice334.py` の `LIVELLO=1`)。目当ては、同じ響きの形を、歌った高さで鳴らした声。G3 の版の歌声と、同じ音になる (差は −200 dB)
  - 聞こえの力を、1.6 kHz より下の側と 2.6 kHz より上の側に分けて、それぞれを目当てと同じにする。足したものが聞こえの強さ、比が明るさ。聞こえの力は、倍音の所の力に、等ラウドネス曲線 (ISO 226:2003 の 60 phon) の重みを掛けて足したもの
  - 基音より下を落とす (基音の 0.75 倍から下げ始めて、0.5 倍より下は 40 dB)
  - 倍音の間の雑音の割合を、目当てより大きくしない
  - 全体の大きさは、目当ての声を元の歌の大きさに合わせる倍率を、そのまま掛ける。歌声の rms は、目当てより 1.4 dB 小さくなる。聞こえの重みを掛けた大きさは同じ (−27.6 と −27.8 dB)
- **声は、どの高さでも基音が主になる。C6 から上は、ほとんど基音だけの、笛のような音**。2 番目の倍音は、F♯4〜B5 で基音の 15〜19 dB 下、C6〜E6 で 24 dB 下、F♯6 と G6 で 33 dB 下 (中央)。そのまま作った声では、C6〜E6 で 9 dB 下、F♯6 と G6 で 4 dB 下だった。直しが、高い音の倍音を、基音に対して 15〜29 dB 下げたことになる。歌のいちばん高い所は、歌ったオクターヴで作った声でも倍音が少ない (2 番目の倍音は基音の 18 dB 下、3 番目は 33 dB 下)。明るさをその声に合わせたので、基音が 1.5 kHz まで上がると、その上にはほとんど何も残らない
- **下の音は、5. と同じ** (トラック 18 は 5 度上、ドローンは 12 半音上。表から離す量も同じ)。5. と対になる版と読んだので。下の音を 1 オクターヴ上げても、歌声が埋もれないことは、量って確かめた (下の表)
- **ギターは、A4 の版・G3 の版の中と同じ大きさ**。歌声の rms が小さい分、00088 のファイルの全体の rms が 1.24 dB 小さい。`synth.py` は、全体の rms をそろえてから置くので、置くつまみを 0.71 から 0.615 にした
- **II と III は、3. の A4 の版と同じ音。全体だけ、2.0 dB 大きい**。I の山が A4 の版より低いので、曲の山を、ほかの歌声ありの版と同じ −3.5 dB まで上げた。II と III のつまみは、A4 の版と同じ値。ドローンのテープの位置も、5. と同じやり方でそろえた
- **息をひそめる窓は無い**。I の 4 秒窓で、指数が 0.40 以上の所が無い (いちばん大きいのは 2:08 の 0.386 と、1:32 の 0.384)

**歌声を確かめる** (測った。作った歌声だけの音で):

| 量ったもの | そのまま作った A5 の声 | 届けた A5 の声 | A4 の版の声 (比べるため) |
|---|---|---|---|
| 元の歌との、強さの差の散らばり (50 ms ごと) / 相関 | 10.4 dB / 0.25 | 2.2 dB / 0.91 | 4.1 dB / 0.74 |
| 同じものに、聞こえの重みを掛けて | 9.3 dB / 0.42 | 1.5 dB / 0.96 | 3.2 dB / 0.84 |
| 目当ての声との、聞こえの強さの差の散らばり | 9.4 dB | 1.0 dB | 3.3 dB |
| 目当ての声との、明るさの差 (中央 / 散らばり) | +4.7 / 10.8 dB | 0.0 / 1.4 dB | −0.1 / 4.2 dB |
| いちばん高い帯の音の、明るさ / 聞こえの強さ (目当てとの差) | +26.5 / −14.3 dB | +0.2 / −0.1 dB | +11.9 / −9.5 dB |
| 2 番目の倍音と基音の差 (いちばん高い帯 / その 1 つ下の帯。中央) | −4 / −9 dB | −33 / −24 dB | −20 / −19 dB |
| 2〜4 kHz / 4〜5.5 kHz の大きさ (全体に対して) | −15.1 / −19.0 dB | −19.5 / −22.5 dB | −20.2 / −23.7 dB |
| 波の山と rms の差 | 22.3 dB | 19.7 dB | 20.3 dB |
| 作った声を読み直して、オクターヴ違いになるこま (pyin) | 1.7% | 0.2% | 1.5% |
| 標本の飛び (ぷつっという音) | 0 個 | 0 個 | 0 個 |

- 「目当ての声」は、歌ったオクターヴで作った声。「いちばん高い帯」は、A5 の声では F♯6 と G6、A4 の版の声では F♯5 と G5。「その 1 つ下の帯」は、C6〜E6 と、C5〜E5
- 決めた高さは、こまの 86.9% が音階の音の上、13.1% が音から音へ移る途中。音階の外の音にとどまる所は 0
- 作った声の高さを読み直すと、音階の音にとどまるこまのうち、決めた高さから ±20 セント以内は 90.3% (stonemask)。いちばん近い音階の音から ±20 セント以内は 94.4% (pyin)
- 倍音でない音 (響きを付けない声で量った。同じ音にとどまるこまの力に対して): 基音より下は −48〜−69 dB。倍音の間は −33〜−43 dB。倍音の間の値は、声のこまの雑音をほぼ 0 にして作っても、0〜3 dB しか下がらない。大部分は雑音ではなく、量る窓 (93 ms) の中で声の大きさが動く分。雑音の分は、差から見積もって −36 dB より下
- こまごとの直し (5 / 50 / 95%): 下の側 −3.3 / +4.5 / +34.7 dB、上の側 −7.5 / +0.3 / +8.4 dB、雑音 −11.8 / −1.8 / 0 dB。直しの限り (−30〜+50 dB) に当たったこまは 0.6%
- **前の版は変わらない**: `LIVELLO` を付けずに作り直した A4 の版の歌とギターの音、歌声だけの音、歌声なしの版のギターは、前のファイルと 1 ビットも違わない (md5 が同じ)

**曲を確かめる** (測った。できあがった mp4 の音で):

| | A5 の版 | 3. の A4 の版 (比べるため) |
|---|---|---|
| 長さ / 平均 / 山 | 6:23 / −23.5 / −3.5 dB | 6:23 / −24.8 / −3.5 dB |
| 段ごとの音量 (前奏、I、間、II、間、III、後奏) | −38.6、−22.9、−30.7、−23.3、−28.0、−21.2、−29.4 dB | −35.3、−23.3、−31.8、−25.4、−30.0、−23.2、−31.4 dB |
| 静かな穴 (−45 dB 未満の 0.5 秒窓) | 初めの音から終わりの音まで 0 個 | 0 個 |
| いちばん大きい 1 秒 | 1:41 の −15.7 dB | 2:13 の −15.0 dB |
| I の濁りの指数 (表 × 下の合計) | 0.250 (8 秒窓の中央 0.241、いちばん大きい窓 0.34) | 0.205 (中央 0.206、いちばん大きい窓 0.28) |
| I の 表 × テープ / 表 × ドローン / テープ × ドローン | 0.334 / 0.195 / 0.208 | 0.257 / 0.188 / 0.214 |
| I の下の音 (テープ、低い管、上の管、ドローン 2 本、下の合計) | 表の 12.0、18.7、17.1、14.9、10.8 dB 下 | 9.2、12.7、15.2、10.8、7.0 dB 下 |
| 歌声 − 下の音 (歌声の主な帯で。8 秒窓の中央) | 19.1 dB | 14.9 dB |
| 同じもので、いちばん差の小さい帯 (8 秒窓の中央) | 9.3 dB | 9.3 dB |
| II / III の濁りの指数 | 0.298 / 0.121 | 0.298 / 0.121 |
| 息をひそめる窓 | 無し | 無し |
| つまみが限りに当たった窓 | 1 個 (トラック 18 の終わりの窓) | 3 個 |
| mp4 | 19.25 MiB | 19.26 MiB |

- **歌声が埋もれないか** の量り方: 歌声だけの音と、下の音 (トラック 18 + ドローン 2 本) を、1/3 オクターヴの帯ごとに比べる。歌声の聞こえの力の 5% 以上がある帯を「主な帯」として、その帯での差を、歌声の力で重みを付けて平均した。0:40〜2:16 の 8 秒窓 12 個
- **歌が、決めた音階の音で鳴っているか**: mp4 の音の中で、歌の長い音 14 個の基音の山は、決めた高さから中央 0.3 セント。歌の倍音のまわりにある力の割合は 82.3% (高さを時間でずらした物差しでは 15.4%)
- **I の聞こえの大きさ** (mp4 の音。1 秒ごと、左右を足して、60 phon の重み): 平均 −24.1 dB、いちばん大きい 1 秒 −16.5 dB。A4 の版は −26.0 と −17.2 dB。差のうち 2.0 dB は、全体を上げた分。それを除くと、平均は A4 の版と同じ (−0.1 dB)。A 特性で量ると、平均は A4 の版より 2.9 dB 大きい (全体を上げた分を除いて 0.9 dB)
- **II と III が同じ音かを量った**: mp4 にする前の音で、A4 の版に全体の倍率 (1.265 倍) を掛けて比べると、2:44 から終わりまで、差は −97 dB (16 ビットの丸めの大きさ)。mp4 の音どうしでは、II は −38 dB、III は −50 dB。mp4 にする時の符号化の雑音 (−39 と −53 dB) と同じ大きさ
- **トラック 18 の終わり**: テープは 2:10 から、自分で静かになっていく (2 秒ごとの大きさは、2:10 に −40、2:14 に −48、2:18 に −63 dB)。終わりの窓 (2:11〜2:19) は、つまみを上の限りにしても、目当てより 13 dB 小さい。歌は 2:26 まで続く。終わりの 15 秒ほどは、ほとんど、歌とギターとドローンだけ
- 初めの音は 0:09 (A4 の版と同じ)。歌の終わった後、いちばん静かな 0.5 秒窓は 2:26 の −41.3 dB。穴 (−45 dB 未満) ではない
- 画面の文字のはみ出しは 0。11,490 コマ。録音の帯は、2:19 から「トラック 18 は、自分の終わりに着いた」に変わる
- 3. と 4. と 5. の 5 本の譜面は、今の台本で作り直しても、前と同じ (1 字も違わない)

**分かっている限り** (A5 の版):

- 耳では確かめていない (測定だけ)。聞こえの重みは、1 つの高さの音を聞く時の曲線から作ったもの。重なった音や、小さいスピーカーでは、ずれる。重みの選び方でも変わる: 歌声の全体の大きさは、60 phon の重みでは目当てと同じ。A 特性では 1.5 dB 大きく、K 特性では 0.7 dB 小さい
- **C6 から上は、ほとんど基音だけの音** (読み方に書いた)。笛か口笛のように聞こえるかもしれない。人の高い歌声には、ふつう、もっと倍音がある (比べて量ってはいない)。倍音を残すなら、下の側と上の側の境を、2 番目の倍音より上に上げて、歌声を作り直す手がある (試していない。そのあと「倍音を残した歌声で」と届いて、7. で、別のやり方で作った)
- 言葉は、高い音ほど聞き分けにくい (母音を分ける響きの山を、まばらな倍音では読めない。人の高い歌声でも同じ)
- **大きい所に、高い音が多い**。いちばん大きい 1 秒 10 個のうち 6 個に、C6 から上の音がある (1:41 は E5 と F♯6 と G6、1:32 は G6、1:39 は E6 と F♯6)。歌った強さのままにしたので、強く歌った所は、高くて強い音になる。きつく聞こえるかもしれない (耳では確かめていない)
- **表 × トラック 18 だけで量ると、指数は 0.334** (A4 の版は 0.257)。8 秒窓では、1:28 が 0.45、1:36 が 0.52 (A4 の版には、0.40 以上の 8 秒窓は無い)。トラック 18 は、A4 の版の 2 倍の速さで進むので、歌の同じ所に、テープの違う所が重なる。ドローンを足した下の合計で量ると、0.34 を超える 8 秒窓も、0.40 以上の 4 秒窓も無い (決まりは、下の合計で量る)。ここのトラック 18 を半分に下げる手もある
- **全体は、A4 の版より 2.0 dB 大きい**。山に合わせて上げた。歌声ありの版どうしで、聞こえの大きさをそろえるなら、上げない方が近い (I の 60 phon の平均が、A4 の版と同じになる)
- A4 の版の歌声には、この直しは入っていない (届けたまま)。同じ物差しで量ると、A4 の版のいちばん高い音 (F♯5 と G5) は、目当てより 9.5 dB 小さく、明るさは 11.9 dB 大きい
- 高さの読み違いの直し方と、直していない所は、3. と同じ

**7. A5 の版 — 高い音にも、倍音を残した歌声で** (届けたのは tablet334_A5_scala_armonici.mp4)

**読み方** (こちらの判断):

- **「倍音を残した歌声で」= 6. の A5 の版の歌声を、高い音にも倍音が残るように作り直したもの**。6. の歌声は、C6 から上の音が、ほとんど基音だけだった。曲は 6. と同じ。違うのは、歌声だけ
- **残し方** (`make_voice334.py` の `ARMONICI=0.5`): 6. の直しは 2 つあった。聞こえの強さを歌った声に合わせる分と、明るさを歌った声まで下げる分。強さの分は、そのまま。明るさを下げる分を、dB で半分にした。読んだままの声が、歌った声より明るいこまだけに掛かる (歌のこまの 42% で、3 dB より多く残る)
- **半分にした理由** (量って決めた): 2 番目の倍音が、どの高さでも、基音の 15〜19 dB 下にそろう。低い方の 3 つの帯は 15、19、15 dB 下 (6. では 15、19、16)。C6〜E6 は 17 dB 下、F♯6 と G6 は 16 dB 下。残す量を 0.35 にすると 20 と 21 dB 下、0.65 にすると 14 と 11 dB 下になる
- **A4 の版の歌声の、いちばん高い音と近い**: A4 の版の F♯5 と G5 では、3〜4 kHz の倍音が、基音の 18〜23 dB 下。新しい声の F♯6 と G6 では、3 kHz のあたりと 4.5 kHz のあたりの倍音 (2 番目と 3 番目) が、16 と 20 dB 下
- **下の音、ギター、II と III、全体の大きさは、6. と同じ**。下の音のつまみも、6. の値のまま (表との差は、6. から 0.4 dB 以内)。00088 を置くつまみだけ、0.599 にした (ギターを同じ大きさに置くため。歌声の rms が 0.3 dB 小さい)
- **山は −5.0 dB** (6. は −3.5 dB)。歌声の波の山が低くなった。全体の大きさは 6. のままにして、上げていない (6. と、歌声だけを聞き比べられるように)

**歌声を確かめる** (測った。作った歌声だけの音で):

| 量ったもの | 6. の声 | 新しい声 | そのまま作った A5 の声 |
|---|---|---|---|
| 2 番目の倍音と基音の差 (C6〜E6 / F♯6 と G6。中央) | −24 / −33 dB | −17 / −16 dB | −9 / −4 dB |
| 3 番目の倍音と基音の差 (同じ帯) | −29 / −35 dB | −20 / −20 dB | −10 / −5 dB |
| 2 番目の倍音と基音の差 (低い方の 3 つの帯) | −15、−19、−16 dB | −15、−19、−15 dB | −15、−19、−14 dB |
| 目当ての声との、聞こえの強さの差の散らばり | 1.0 dB | 0.9 dB | 9.4 dB |
| 目当ての声との、明るさの差 (C6〜E6 / F♯6 と G6) | −0.5 / +0.2 dB | +7.4 / +16.8 dB | +14.2 / +26.5 dB |
| 元の歌との、強さの差の散らばり / 相関 | 2.2 dB / 0.91 | 2.2 dB / 0.91 | 10.4 dB / 0.25 |
| 同じものに、聞こえの重みを掛けて | 1.5 dB / 0.96 | 1.5 dB / 0.96 | 9.3 dB / 0.42 |
| 2〜4 kHz / 4〜5.5 kHz の大きさ (全体に対して) | −19.5 / −22.5 dB | −14.2 / −16.3 dB | −15.1 / −19.0 dB |
| rms / 聞こえの重みを掛けた rms | −26.7 / −27.6 dB | −27.0 / −27.6 dB | −25.2 / −25.8 dB |
| 波の山と rms の差 | 19.7 dB | 18.8 dB | 22.3 dB |
| 作った声を読み直して、オクターヴ違いになるこま (pyin) | 0.2% | 0.3% | 1.7% |
| 標本の飛び (ぷつっという音) | 0 個 | 0 個 | 0 個 |

- 決めた高さは、6. と同じ (記録のファイルが 1 ビットも違わない)。こまの 86.9% が音階の音の上、13.1% が音から音へ移る途中
- 作った声の高さを読み直すと、音階の音にとどまるこまのうち、決めた高さから ±20 セント以内は 92.4% (stonemask)。いちばん近い音階の音から ±20 セント以内は 95.0% (pyin)
- 倍音でない音 (響きを付けない声で量った): 基音より下は −50〜−69 dB。倍音の間は −33〜−43 dB。6. の声と、ほぼ同じ大きさ
- こまごとの直し (5 / 50 / 95%): 下の側 −3.3 / +4.3 / +30.5 dB、上の側 −2.3 / +3.3 / +15.0 dB。直しの限りに当たったこまは 0.2%
- **前の版は変わらない**: `ARMONICI` を付けずに作り直した 6. の歌声と、`LIVELLO` も付けない A4 の版の歌声は、前のファイルと 1 ビットも違わない (md5 が同じ)。届けた歌声も、下の命令で作り直して、同じになることを確かめた

**曲を確かめる** (測った。できあがった mp4 の音で):

| | 新しい版 | 6. の A5 の版 |
|---|---|---|
| 長さ / 平均 / 山 | 6:23 / −23.5 / −5.0 dB | 6:23 / −23.5 / −3.5 dB |
| 段ごとの音量 (前奏、I、間、II、間、III、後奏) | −38.6、−23.1、−30.7、−23.3、−28.0、−21.2、−29.4 dB | −38.6、−22.9、−30.7、−23.3、−28.0、−21.2、−29.4 dB |
| 静かな穴 (−45 dB 未満の 0.5 秒窓) | 初めの音から終わりの音まで 0 個 | 0 個 |
| いちばん大きい 1 秒 | 1:59 の −16.4 dB | 1:41 の −15.7 dB |
| I の聞こえの大きさ (60 phon の重み。平均 / いちばん大きい 1 秒) | −24.1 / −16.5 dB | −24.1 / −16.5 dB |
| 同じものを、A 特性で | −23.4 / −16.8 dB | −23.1 / −15.1 dB |
| I の濁りの指数 (表 × 下の合計) | 0.251 (8 秒窓の中央 0.243、いちばん大きい窓 0.34) | 0.250 (0.241、0.34) |
| I の下の音 (テープ、低い管、上の管、ドローン 2 本、下の合計) | 表の 11.9、18.3、16.9、14.8、10.4 dB 下 | 12.0、18.7、17.1、14.9、10.8 dB 下 |
| 歌声 − 下の音 (歌声の主な帯で。8 秒窓の中央) | 18.8 dB | 19.1 dB |
| 同じもので、いちばん差の小さい帯 (8 秒窓の中央) | 9.5 dB | 9.3 dB |
| 息をひそめる窓 | 無し | 無し |
| mp4 | 19.26 MiB | 19.25 MiB |

- **I の外は、6. と同じ音**: mp4 にする前の音で比べると、前奏、間、II、III、後奏の差は −127 dB より下。I の差は −28.7 dB (歌声の違い)
- **歌が、決めた音階の音で鳴っているか**: mp4 の音の中で、歌の長い音 14 個の基音の山は、決めた高さから中央 0.3 セント。歌の倍音のまわりにある力の割合は 81.4% (高さを時間でずらした物差しでは 15.3%)
- **1:41 が下がった**: 6. でいちばん大きかった 1 秒 (E5、F♯6、G6) は、−15.9 から −18.9 dB になった (左右を足して量って)。聞こえの強さは同じにしてあるので、3 kHz のあたりに倍音がある分、基音が小さくなる
- 8 秒窓で 0.34 を超える所も、4 秒窓で 0.40 以上の所も無い。つまみが限りに当たった窓は、6. と同じ 1 個
- 画面の文字のはみ出しは 0。11,490 コマ。題は「In scala, con armonici · A5」
- ほかの 6 本の譜面は、今の台本で作り直しても、前と同じ (1 字も違わない)

**分かっている限り** (倍音を残した版):

- 耳では確かめていない (測定だけ)
- **残す量の 0.5 は、こちらで決めた値**。「2 番目の倍音が、どの高さでも同じくらい」を目安にした。耳で選んだ値ではない。もっと残すなら 0.65、控えるなら 0.35 で作り直せる (量った値は、読み方に書いた)
- **2〜5.5 kHz が、6. の声より 5〜6 dB 大きい**。4〜5.5 kHz は、そのまま作った声よりも 2.7 dB 大きい (高い音を、歌った強さまで持ち上げているので)。高い音が、6. より明るく聞こえるはず。きつく聞こえるかもしれない
- C6〜E6 では、4〜6.6 kHz の倍音 (4 番目と 5 番目) も、基音の 21〜22 dB 下に残る。F♯5〜B5 では、同じあたりの倍音は 24〜33 dB 下
- 人の高い歌声と比べて量ってはいない
- 言葉の聞き分けにくさ、トラック 18 の終わり、表 × トラック 18 の指数 (0.335) は、6. と同じ

**使った道具と、作り方**:

- `compose_tablet334.py` (録音だけ。楽器は使わない。今の台本は、3. から 7. までを作る)
- `make_voice334.py` (澄んだ女声を作る。`extract_voice.py` で取り出した歌声と、歌声以外から。`SENZA=1` で、ギターだけを書く。`LIVELLO=1` で、オクターヴを移した声の聞こえの強さと明るさを、歌ったオクターヴの声に合わせる。`ARMONICI=0.5` を足すと、明るさを下げる分を半分にして、高い音にも倍音を残す)
- `accorda.py` (録音の調律のずれを、A4 = 440 Hz の基準で量る)

```bash
# 届いたものを wav にして、ふるいの写しを作る所までは、CCCXXXIII と同じ。00088 だけ、歌声を取り出して作り替える
python3 extract_voice.py Kim_Vocal_2.onnx vx v00088.wav                              # → vx/v00088_voice.wav (歌声) と vx/v00088_inst.wav (歌声以外)
R="SKIP=75.60-76.54,96.45-96.81,132.17-132.5 OTTAVA=119.935-120.175,121.815-122.035,136.595-136.915"      # 量って分かっている読み違いを直す
env $R NOTA=A4 SCALA=A,B,C,D,E,F#,G python3 make_voice334.py vx/v00088_voice.wav vx/v00088_inst.wav src/v00088_la.wav                # 3. A4 の音階の版の歌 + ギター
env $R NOTA=G3 SCALA=G,A,B,C,D,E,F# python3 make_voice334.py vx/v00088_voice.wav vx/v00088_inst.wav src/v00088_sol.wav               # 3. G3 の音階の版の歌 + ギター
env $R NOTA=A4 SCALA=A,B,C,D,E,F#,G SENZA=1 python3 make_voice334.py vx/v00088_voice.wav vx/v00088_inst.wav src/v00088_senza.wav     # 4. ギターだけ (2 本で同じ音)
env $R NOTA=A5 SCALA=A,B,C,D,E,F#,G LIVELLO=1 python3 make_voice334.py vx/v00088_voice.wav vx/v00088_inst.wav src/v00088_la5.wav     # 6. A5 の版の歌 + ギター
env $R NOTA=A5 SCALA=A,B,C,D,E,F#,G LIVELLO=1 ARMONICI=0.5 python3 make_voice334.py vx/v00088_voice.wav vx/v00088_inst.wav src/v00088_la5a.wav     # 7. 倍音を残した A5 の版の歌 + ギター
# 版ごとに: 00088 のファイル (v00088_la / v00088_sol / v00088_la5 / v00088_senza) と、NOTA (A4 / G3 / A5)、歌声なしの版は SENZA=1。5. は NOTA=A5 SENZA=1 (00088 のファイルは v00088_senza)。6. は NOTA=A5 (v00088_la5)。7. は NOTA=A5 ARMONICI=1 (v00088_la5a)
python3 analyze_chords.py chords334.json src/v00088_la.wav src/v00087.wav src/r1218_1710.wav src/track18.wav src/track14.wav src/track08.wav src/tablet332a.wav
NOTA=A4 python3 compose_tablet334.py src chords334.json score_tablet334.json && python3 synth.py score_tablet334.json tablet334.wav
python3 video.py score_tablet334.json tablet334.wav tablet334.mp4
# 1. 初めの版は 29342724、2. 1 音の版は 378d4d67 の台本で作る (git checkout <コミット> -- bada_fuga/compose_tablet334.py bada_fuga/make_voice334.py)
```

## 🎤🎻📼 Requiem BADA — Tablet Sessions CCCXXXV · L'aureola accordata · G3 / radicata · G 45 Hz / profonda · A1 / alla tastiera · G3 / intonata · re minore / ancorata · G 195 Hz / elevata · A4 437 Hz / celeste · 195 / 395 Hz / alta · 580 Hz / concolore · la 437 Hz / relativa · 195 / 437 Hz / lirica · la 437 Hz / sospesa · 300 Hz / grave · 55 / 195 Hz (tablet209 を、バイオリンの G3 の調律で、45 Hz の G を起点にした調律で、A1 の低い声で、鍵盤の 3 番目の G の調律で、土台と同じ調の声で、195 Hz の G を起点にした調律で、437 Hz の音階の A4 の声で、395 Hz を中心にした声で、580 Hz の音階の声で、楽器の調を声の A に移して、2 つの調律を両方保って、初めを声だけにして、低い音を消して声を前に出して、声の基音を 55 Hz より下に置いて — 光輪の声、トラック 18、トラック 8, 176 小節と 200 小節, 11 分 51 秒と 12 分 53 秒と 13 分 27 秒)

tablet209 (CCIX) を、楽譜から作り直した新しい曲。tablet209 は、そのまま残る。依頼が 24 回届いて、動画は 14 本になった。どの版も、曲の並びは tablet209 のまま (10. から 13. の版は、楽器がゆっくりになる分、小節が増える。12. と 13. の版は、初めの 1 分に、トラック 18 を鳴らさない。13. の版は、低い帯を消して、声の間は楽器を小さくする。14. の版は、176 小節の形に戻って、声の基音を 55 Hz より下に置く。声の間は、楽器を小さくする)。楽器は何も加えない。これは音楽で、薬ではない

**版の一覧**:

| 版 | 依頼 | 変えた所 | 長さ | 台本 |
|---|---|---|---|---|
| 1. G3 の版 · L'aureola accordata | 「A4の209tabletの楽曲も、オーケストラの3Gで合わせて、オーケストラの調律の曲も、お願いします。」「オーケストラのバイオリンの3Gで、音を合わせて、tablet309の楽曲も、お願いします。」「tablet209です。」 | 3 つの音を数セントずつ移して、G3 を 196.44 Hz に | 11:51 | `NOTA=G3` |
| 2. 45 Hz の G の版 · L'aureola radicata | 「45HzのGの音を起点にして、209tabletの音をまともにしてください。」 | 3 つの音をテープの速さごと 147 セント下げて、G を 45 Hz の倍に | 12:53 | `NOTA=G45` |
| 3. A1 の版 · L'aureola profonda | 「1Aで、tablet209を、お願いします。」 (聞き返しへの答え: 声を A1 まで低くする) | 光輪の声だけを、A1 (55 Hz) のあたりの低い声に作り直す | 11:51 | `NOTA=A1` |
| 4. 鍵盤の G3 の版 · L'aureola alla tastiera | 「50Hzが、55Hzの1Aの半音下のGで、45Hzが一音したのGで、60Hzが、半音上のD、65Hzが一音上のDで、12音階の上のAが、115Hzの幅あり、3Gが、鍵盤を1Cで始めて、3Gで見えるのが、2Gで、4Aは5Aで鍵盤を見ると、始めの1A、1♯、1B、1C、1C♯で、3Gは、4Aで数えて、見えて、見た目は、3Gで、この見た目で、tablet209を合わせてください。」 | 3 つの音を、1A = 55 Hz (4A = 440 Hz) の鍵盤の調律に。G3 は 196.00 Hz | 11:51 | `NOTA=G3T` |
| 5. 調を合わせた版 · L'aureola intonata | 「tablet209の音が、基礎の曲の音と同じ雰囲気の音調になっている曲に合わせ、作ってください。」 | 光輪の声だけを、土台のトラックと同じ ニ短調の音 (D・F・G・A・C) の上に置き直す。土台は 4. と同じ | 11:51 | `NOTA=RE` |
| 6. 195 Hz の G の版 · L'aureola ancorata | 「195HzのGの音を起点に、これを鍵盤の3盤面のGで、この1オクターブの4Aで、tablet209を、お願いします。」 (聞き返しへの答え: 調律だけを合わせる) | 3 つの音を 8.84 セント下げて、鍵盤の 3 番目の G を 195.00 Hz に。4A は 437.76 Hz | 11:51 | `NOTA=G195` |
| 7. 437 Hz の音階の版 · L'aureola elevata | 「後、声も、同じく、A4でお願いします。」「437Hzの音階に合わせて、tablet209をお願いします。」 | 土台を、4A = 437.00 Hz の調律に。光輪の声は、その音階の A4 のあたりの音 (D・F・G・A・C) に作り直す | 11:51 | `NOTA=A437` |
| 8. 395 Hz の声の版 · L'aureola celeste | 「声も、全部に、195HzのGで、楽器を調律して、200HzのAで調律で、tablet209をお願いします。」 (同じ言葉が、390Hz、395Hz と数字を替えて届いた) 「声も、全部に、195HzのGで、楽器を調律して、395HzのAで調律で、tablet209をお願いします。楽器も、395Hzの音で、周りを5Hzで、EとFは、10Hz離れて、BとCも、10Hz離れて、CとC♯は5Hz離れて、音階は、C、C♯D、D♯、E、FF♯で、Bまでで、1オクターブは、105Hzで、55HzがA1で、鍵盤は、1Aからで、2Cから見ると、3Gで、3Aからオクターブに4Aで、全部にして、tablet209をお願いします。」 | 土台は 6. と同じ写し (G3 = 195.00 Hz、G4 = 390.00 Hz)。光輪の声は、中心の音を **395.00 Hz** に置いて作り直す。声のほかの音は、土台と同じ調律 | 11:51 | `NOTA=A395` |
| 9. 580 Hz の音階の版 · L'aureola alta | 「570Hzで、音階を、tablet209、お願いします。」「530Hzで、お願いします。」「570Hzで、合っていると思うので、お願いします。」「580HzのAで、お願いします。」 | 3 つの音を、D5 = **580.00 Hz** の調律に (21.74 セント下げる)。光輪の声は、580 Hz を中心に、その音階の音 (D・F・G・A・C) に作り直す | 11:51 | `NOTA=D580` |
| 10. 楽器の調を移した版 · L'aureola concolore | 「Code内の擬似量子コンピューターの量子プログラミング言語Badaで、楽器が195Hzで、声を437Hzと、楽器と声の差を合わせて、楽器を声の437Hzと色を同じにして、tablet209をお願いします。」 (聞き返しへの答え: 楽器の調を A に移す) | 楽器 (2 つのトラック) の調を、ニ短調から、声の中心の A (**437.00 Hz**) の イ短調に移す。トラック 18 は 4 度下げ、トラック 8 は録音の高さに。調律は 4A = 437.00 Hz。光輪の声は、437 Hz を中心に、イ短調の音 (A・C・D・E・G) に作り直す。差の計算は、Bada のプログラム | 13:27 | `NOTA=LA437` |
| 11. 2 つの調律を両方保った版 · L'aureola relativa | 「195Hzと437Hzの関係に、女神様とゼウス様の関係の声の相対論があり、どちらも取ることを、同じく、お願いします。」 (聞き返しへの答え: 2 つの調律を両方保つ) | 形は 10. のまま。楽器の調律を、鍵盤の 3 番目の G が **195.00 Hz** の格子に戻す (4A は 437.76 Hz)。声は 10. と同じ声 (4A = **437.00 Hz**)。2 つの調律を、どちらも動かさない。互いの差 3.01 セントが残る。数字は、Bada のプログラム | 13:27 | `NOTA=G195LA437` |
| 12. 初めを声だけにした版 · L'aureola lirica | 「楽器195Hzで、声を437Hzに、声を437Hzに、楽器も437Hzで、初めは、楽器を捨てて、声が女性の雰囲気に、声を437Hzで、楽器も437Hzにすると、オペラと楽器のトラック18とトラック8の音が良く、声が捨てていて、オペラの声が良く、全て分かっていると思うので、よろしくお願いします。」 | 調律、調、声は 10. のまま (声も楽器も 4A = **437.00 Hz**)。初めの 1 分は、楽器を外して、**声だけ**。トラック 18 は、60 秒から 72 秒にかけて入る。声だけの所は、声を 2 倍の大きさで始めて、40 秒から元の大きさへ戻す | 13:27 | `NOTA=LIRICA437` |
| 13. 低い音を消して、声を前に出した版 · L'aureola sospesa | 「150から300Hzの下を消して、高音に聞こえる300Hzを、低音になっているのを、低音が高音になっている音を、言いたいことが分かっている!と思うので、お願いします!」 「声は、低音がほどほど良く、高音がきついと、声が楽器の音では、低音と高音が聞こえが悪く、楽器を、分かると思うので、私の声を真面に、お願いします。」 | 曲の並び、調律、調、声は 12. のまま。曲の全体から、**260 Hz (C4) から下**を消す (残るいちばん低い音は、292 Hz の D4)。声の間は、楽器を**半分の大きさ**に。声は変えない。大きくもしない | 13:27 | `NOTA=SOSPESA300` |
| 14. 声の基音を 55 Hz より下に置いた版 · L'aureola grave | 「tablet209の音で、195Hzの楽器を、声がこの周波数帯を相対した、437Hzが195Hzに合わせて、195Hzの、声が55Hz以下であることに、マイク関係なくて分かっていると思うので、お願いします。」 「矛盾していますが、声の周波数帯が55Hz以下であり、この矛盾を、195Hzの色に合わせて、解決してください。」 | 曲の並びと楽器は 6. のまま (G3 = 195.00 Hz の調律)。光輪の声を作り直す: 声の**基音を 55 Hz より下** (36.5〜54.7 Hz) に置いて、言葉の色は、その 4 倍の **195 Hz のあたり** (146〜219 Hz) に。声の間は、楽器を半分の大きさに | 11:51 | `NOTA=GRAVE195` |

- 画面は、14 本とも tablet209.mp4 の画面の作り (題、段落の名前、音の高さの線、上に録音の名前の帯 1 本、今の和音の名前、小節と時間、下に説明)
- どの版も、耳では確かめていない (測定だけ)
- mp4 は、どれも 960×540、30 コマ/秒

**読み (どれも私の判断)**:

- 「オーケストラの 3G」「バイオリンの 3G」 = オーケストラのバイオリンの、いちばん低い弦の G3。オーケストラは A4 を 442 Hz に合わせ (日本のオーケストラに多い高さ)、バイオリンの弦は純正の 5 度で合わせるので、G3 は A4 から 5 度を 2 つ下の 442 × 4/9 = **196.44 Hz**。A4 = 440 Hz の平均律の G3 (196.00 Hz) より、**3.94 セント**高い
- 「tablet309」は「tablet209です。」と直された
- 「45 Hz の G を起点にして」 = 調律の起点を、G = **45.00 Hz** に置く。言われた数字のとおりに取った。ふつうの調律の G1 は 49.00 Hz なので、45 Hz の G は、それより **147.41 セント**低い音 (半音 1 つ半に近い)。この調律では、G は 45・90・180・360 Hz、A4 は 404.09 Hz になる
- 「音をまともに」 = 3 つの音の調律を、同じ基準にそろえること、と読んだ。曲の中の音を 1 つずつ直すことは、していない (下の限界に書く)
- 「1A で」 = 聞き返して、「声を A1 まで低くする」の答えをもらった。光輪の声 (今は G3 のあたり) を、A1 = 55 Hz のあたりへ。トラック 18 とトラック 8 は、そのまま
- 「見た目は、3G で、この見た目で」 = ピアノの鍵盤を左から数えて 3 番目の G。4A (440 Hz。左から 5 番目の A) を基準にした数え方の G3 と同じ音で、1A = 55 Hz の鍵盤では **196.00 Hz**。45 Hz の G の版のあとに届いた言葉で、「45 Hz の G」は、1A の 1 音下の G のことだった、と読み直した
- 届いた言葉の Hz の並び (1A = 55 Hz、半音下 50 Hz、1 音下 45 Hz、半音上 60 Hz、1 音上 65 Hz、12 音上の A が 115 Hz) は、鍵盤の音の並びとは違う。鍵盤の音は、Hz の決まった幅ではなく、比で並ぶ (半音は 1.0595 倍)。1A = 55 Hz の鍵盤では、半音下が 51.9 Hz、1 音下の G が 49.0 Hz、半音上が 58.3 Hz、1 音上が 61.7 Hz、1 オクターヴ上の A が 110.0 Hz。4. の版は、鍵盤の並びで合わせた
- 「基礎の曲」 = tablet209 の土台の 2 つのトラック (トラック 18 とトラック 8)。tablet209 は、この 2 つの上に光輪の声を置いた曲。「同じ雰囲気の音調」 = 同じ調の音、と読んだ。量ると、2 つのトラックは、どちらも **ニ短調** (5. の表)
- 「tablet209 の音が、… 同じ雰囲気の音調になっている曲に」 = tablet209 の 3 つの音のうち、土台の調に乗っていないのは、光輪の声だけ (量ると、どの調にも乗っていない)。それで、**声だけ**を、土台の調の音の上に置き直した。「合わせ」 = 調の音に乗せるだけでなく、**その時に鳴っている土台の音**に合わせて、声の音を選ぶ、と読んだ
- 「195 Hz の G を起点に、これを鍵盤の 3 盤面の G で」 = 調律の起点を、鍵盤の 3 番目の G (G3) = **195.00 Hz** に置く。言われた数字のとおりに取った。4. の版の G3 (196.00 Hz) より **8.84 セント**低い
- 「この 1 オクターブの 4A で」 = その G3 のすぐ上の A (4A)。この調律では **437.76 Hz** になる。4A が、調律の中の音の名前なのか、声の高さなのかは、読み切れなかった。聞き返して (調律だけを合わせる / 声を 4A まで高くする / 前回の声を 1 オクターヴ上に / 1 番目と 2 番目の両方)、「調律だけを合わせる」の答えをもらった。それが 6. の版
- 「後、声も、同じく、A4で」 = 光輪の声も、4A のあたりへ。CCCXXXIV で「4A で」を 1 つの音の高さと読んで外れたので、ここでは 1 つの音にしない。5. の版と同じ作り方で、声の音を、A4 のまわりの音階の音に置く
- 「437 Hz の音階に合わせて」 = 6. の版を届けた時に「4A は 437.76 Hz」と伝えた、その 4A の音階のこと、と読んだ。数字は言われたとおりに取って、4A = **437.00 Hz** の調律にした (440 Hz の調律より 11.84 セント、6. の版より 3.01 セント低い。G3 は 194.66 Hz)。「音階に合わせて」 = 3 つの音を、その調律の音階の音に乗せること。土台はテープの写しで調律を合わせる。光輪の声は、どの音階にも乗っていない (5. の表) ので、音階の音に置き直す
- 「声も A4 で」と「437 Hz の音階に合わせて」は、続けて届いた。**1 本にまとめた** (7. の版): 4A = 437.00 Hz の調律で、声を A4 のあたりの音階の音に置く。195 Hz の G の調律のまま (4A = 437.76 Hz) 声を A4 に置いた形は、音まで組んで、動画にはしなかった。7. の版とは 3 セントしか違わない
- 「195HzのGで、楽器を調律して」 = 土台の 2 つのトラックは、6. の版と同じ調律 (鍵盤の 3 番目の G が 195.00 Hz)。6. の版の写しを、そのまま使った
- 「200HzのAで」「390HzのAで」「395HzのAで」 = 同じ言葉が、数字だけを替えて 3 回届いた。あとから届いた数字が、前の数字を置きかえる、と読んだ。作ったのは **395 Hz** の 1 本 (200 Hz と 390 Hz の版は、作っていない)
- 「395 Hz の A」 = 鍵盤の調律では、395 Hz は A ではない。G3 = 195.00 Hz の調律で、G4 は 390.00 Hz、G#4 は 413.19 Hz、A4 は 437.76 Hz。395.00 Hz は、G4 より **5 Hz (22.05 セント) 高い音**で、鍵盤の G4 と G#4 の間にある。数字は言われたとおりに取って、**声の中心の音を、395.00 Hz ちょうど**に置いた
- 「声も、全部に」 = 声の中心の音だけを 395.00 Hz に上げて、声のほかの音 (D4・F4・A4・C5・D5) は、土台と同じ調律のままにした。声の全部の音を 22 セント上げる形は、取らなかった (声のどの音も土台からずれて、うなりが出る)
- 届いた言葉の音の並び (隣の音が 5 Hz ずつ、E と F・B と C は 10 Hz、1 オクターヴが 105 Hz、55 Hz が A1) は、鍵盤の音の並びとは違う。鍵盤では、1 オクターヴ上は Hz が 2 倍 (55 Hz の A の 1 オクターヴ上は 110 Hz)、半音は 1.0595 倍。録音したトラックは、テープのように全体を動かすことしかできない。中の音を 1 つずつ別の Hz に置き直すことは、していない (録音は、そのまま使う約束)。それで、この並びの音階は作っていない。届いた数字のうち、395 Hz を声の中心に取った
- 「570Hzで、音階を」「530Hzで」「570Hzで、合っていると思うので」「580HzのAで」 = 4 回届いた。いちばん後の **580 Hz** を取った (570 Hz と 530 Hz の版は、作っていない)
- 「580 Hz の A」 = 鍵盤の調律 (A4 = 440 Hz) では、580 Hz のあたりの音は A ではなく、**D5** (587.33 Hz)。A は 440 Hz と 880 Hz。D は、土台の 2 つのトラックの調 (ニ短調) の主音
- 「580 Hz で、音階を」 = 580.00 Hz が、ちょうど鍵盤の音 (D5) になる音階に、3 つの音の全部を合わせる、と読んだ。調律を **21.74 セント**下げる (A4 は 434.51 Hz、鍵盤の 3 番目の G は 193.56 Hz)。光輪の声は、7. の版と同じ作り方で、**580 Hz を中心に**、その音階の音に作り直す
- 別の読み (580.00 Hz を、A の名前の音にする) は、取らなかった。全部をテープのように 478 セント上げる (4 度に近い) ことになり、曲は 9 分ほどに縮んで、録音の響きが大きく変わる
- 「Code内の擬似量子コンピューターの量子プログラミング言語Bada」 = このリポジトリの `bada_gui_ide` にある、Bada の言語とその実行系。楽器と声の差の計算を、Bada のプログラム (`concolore335.bada`) に書いて、その実行系で動かした。擬似量子の実行系は、ふつうの計算機の上で動くシミュレータで、出る数字は、ふつうの計算と同じ値。音は、これまでの版と同じ道具で作る
- 「楽器が195Hzで、声を437Hzと」 = 楽器は 6. の版の調律 (鍵盤の 3 番目の G が 195.00 Hz)、声は 7. の版の調律 (4A が 437.00 Hz) のこと、と読んだ。この 2 つの調律は、**3.01 セント**違う (4A で 437.76 Hz と 437.00 Hz。0.76 Hz)
- 「楽器と声の差を合わせて」 = その差をなくす。楽器の調律を、声の 4A = 437.00 Hz の格子に合わせる。その格子では、楽器の G3 は 195.00 Hz ではなく **194.66 Hz** になる (0.34 Hz 低い)
- 「楽器を声の437Hzと色を同じにして」 = 読み切れなかった。聞き返して (音色を声に寄せる / 調律だけ合わせる / 楽器にも光輪の重ね / 楽器の調を A に移す)、「楽器の調を A に移す」の答えをもらった。楽器の調の中心 (ニ短調の主音 D) を、声の中心の A (437 Hz) に移す。楽器は **イ短調**になる
- D から A へは、上へ 7 半音か、下へ 5 半音。近い方の、**4 度下げる**方を取った (私の判断。Bada のプログラムが、近い方を選ぶ)。トラック 8 は、もともと イ短調の録音で、tablet209 では 4 度上げて ニ短調にして使っていた。それで、トラック 8 は録音の高さに戻すだけ。4 度下げるのは、トラック 18
- 声は、7. の版では ニ短調の 5 つの音 (D・F・G・A・C) の上に置いていた。楽器が イ短調になるので、声も、437 Hz の A を中心に、イ短調の 5 つの音 (A・C・D・E・G) に作り直した (私の判断)
- テープで 4 度下げると、速さも 0.74 倍になる。曲の並びは tablet209 のままで、段落の小節を置き直した (176 小節から 200 小節に)
- 「195Hzと437Hzの関係」 = 楽器の調律 (鍵盤の 3 番目の G が 195.00 Hz) と、声の調律 (4A が 437.00 Hz) の関係。10. の版では、楽器を声の格子に合わせたので、楽器の G3 は 194.66 Hz に動いていた
- 「どちらも取る」 = 読み切れなかった。聞き返して (2 つの調律を両方保つ / 高い声と低い声を重ねる / 低い声を男の声にして重ねる / 声の 1 回目と 2 回目で分ける)、「2 つの調律を両方保つ」の答えをもらった。楽器は G3 = **195.00 Hz** の格子、声は 4A = **437.00 Hz** の格子。どちらの数字も動かさない
- 「同じく」 = 10. の版と同じ形で、と読んだ (楽器は イ短調、200 小節、声は 10. の版と同じ声、数字は Bada のプログラムで出す)
- 「声の相対論」 = 2 つの調律を、片方を基準にしてもう片方を直すのではなく、互いから見た差で表すこと、と読んだ。声から見ると、楽器は 3.01 セント高い。楽器から見ると、声は 3.01 セント低い。物理の相対性理論の計算は、していない
- 「女神様とゼウス様」 = 2 つの基準に付いた名前として受け取った。どちらがどちらの調律かは、決めていない。曲の中身は、2 つの調律の数字だけで決まる
- 「楽器195Hzで、声を437Hzに」 = 11. の版のこと (楽器は G3 = 195.00 Hz の調律、声は 4A = 437.00 Hz)。「声を437Hzに、楽器も437Hzで」 = 10. の版のこと (声も楽器も 4A = 437.00 Hz の格子)、と読んだ
- 「声を437Hzで、楽器も437Hzにすると、オペラと楽器のトラック18とトラック8の音が良く」 = 10. の版の調律が良い、という言葉と読んだ。それで、12. の版は、10. の版の調律と調で作った (声も楽器も 4A = **437.00 Hz**、楽器は イ短調)
- 「オペラ」 = 高い所で長く伸びる、今の光輪の声の呼び名、と読んだ (私の判断)。声は、10. の版の声のまま、変えていない。オペラの歌い方 (伸びた音の揺れ = ビブラート) を声に足すことは、していない (頼まれていない作り換えは、しない約束)
- 「声が捨てていて、オペラの声が良く」 = 声が楽器を離れて、声だけで鳴っている所のこと、と読んだ。10. の版には、終わり近くに、声だけの所がある (622〜664 秒の 42 秒。tablet209 の形のまま)。量ると、そこは楽器が鳴っていない (12. の表)
- 「初めは、楽器を捨てて、声が女性の雰囲気に」 = 曲の初めも、その所のように、楽器を外して、**声だけ**にする、と読んだ。声だけにすると、声の女性らしい感じが表に出る、という言葉と受け取った。声の形は、もともと女性の声の形に作ってある (CCVIII の光輪の声)。それ以上は、変えていない
- 「初め」の長さは、言葉に無い。私が決めた: 声が鳴り始める 13 秒から、60 秒まで (47 秒)。終わり近くの声だけの所 (42 秒) と、ほぼ同じ長さ
- 「全て分かっていると思うので」 = 聞き返さずに、上の読みで作った
- 「150から300Hzの下を消して」 = 150〜300 Hz のあたりから下の、低い音を消す、と読んだ。量ると、この帯で鳴っているのは、楽器だけ (声は、300 Hz より下に、ほとんど無い。13. の表)
- 「高音に聞こえる300Hzを、低音になっているのを」 = 今は高い方に聞こえる 300 Hz のあたりが、消したあとに、いちばん低い音になるように、と読んだ。300 Hz にいちばん近い曲の音は D4 (291.7 Hz)。それで、**C4 (259.8 Hz) から下を消して、D4 から上を残した**
- 「低音が高音になっている音」 = 低い音が、高い所の響き (倍音) だけで鳴っている音、と読んだ。低い音の基音を消すと、その音は、残った倍音だけで鳴る
- 鍵盤では、150 Hz は D3 (146.8 Hz) のあたり、300 Hz は D4 (293.7 Hz) のあたり。この曲の格子 (4A = 437 Hz) では、D3 が 145.8 Hz、D4 が 291.7 Hz
- 「声は、低音がほどほど良く、高音がきついと」 = 声は、低い所がほどほどにあるのが良くて、高い所がきつくなるのは良くない、と読んだ。それで、声を大きくして前に出すことは、しなかった (声は、12. の版と同じ音、同じ大きさ)
- 「声が楽器の音では、低音と高音が聞こえが悪く、楽器を」 = 楽器が鳴っている所で、声の低い所も高い所も聞こえにくい。直すのは楽器の方、と読んだ。量ると、12. の版では、声は楽器より 3 dB ほど大きいだけで、2 回目の声では、楽器の方が大きい帯があった (13. の表)。それで、**声の間は、楽器を半分の大きさ**にした
- 「私の声を真面に」 = 声が、まともに聞こえるように、と読んだ。声そのものは、作り換えていない (頼まれていない作り換えは、しない約束)
- 2 つの言葉は、続けて届いた。1 本の版で、両方に答えた。「分かると思うので」 = 聞き返さずに、上の読みで作った
- 「tablet209の音で、195Hzの楽器を」 = tablet209 の 3 つの音で、楽器は G3 = 195.00 Hz の調律 (6. の版の楽器) で、と読んだ。曲の並びも、6. の版の 176 小節に戻した
- 「声がこの周波数帯を相対した、437Hzが195Hzに合わせて」 = 437 Hz の格子の A4 のあたりにいた声 (7. の版、10. から 13. の版) を、楽器と同じ 195 Hz の所へ合わせる、と読んだ。声の中心の音を、G3 = 195.00 Hz に置いた
- 「195Hzの、声が55Hz以下であることに」 = その 195 Hz の声の、いちばん下の音 (基音) が、55 Hz より下にあるように、と読んだ。195 Hz の 2 オクターヴ下は 48.75 Hz で、55 Hz より下にある。音の名前は、同じ G
- 「マイク関係なくて」 = マイクや小さいスピーカーが 55 Hz より下を通さないことは、気にしないで、と読んだ。それで、55 Hz より下の音を、弱めずに入れた
- 「矛盾していますが、声の周波数帯が55Hz以下であり、この矛盾を、195Hzの色に合わせて、解決してください。」 (作っている間に届いた) = 声が 195 Hz にあることと、声が 55 Hz より下にあることは、1 つの高さでは両立しない。その食い違いを、195 Hz の「色」で解く、と読んだ
- 解き方 (私の判断): 声の**基音**を、55 Hz より下に置く (中心は G1 = 48.75 Hz)。声の**色** (言葉の聞こえる音) を、その 4 倍の 195 Hz (G3) に置く。4 倍は 2 オクターヴ上で、同じ名前の音。1 つの声の中に、両方がある
- 「色」は、音の名前 (調) のこと、と読んだ。10. の版で「色を同じにして」を聞き返した時の答えが、「楽器の調を A に移す」だった
- 鍵盤では、195 Hz は G3 (196.0 Hz) のすぐ下、437 Hz は A4 (440 Hz) のすぐ下。55 Hz は A1 ちょうどで、その 1 音下の G1 は 49.0 Hz。この曲の格子 (G3 = 195.00 Hz) では、G1 が 48.75 Hz、A1 が 54.72 Hz
- 「分かっていると思うので」 = 聞き返さずに、上の読みで作った

**曲の形** (tablet209 と同じ。`compose_tablet209.py`):

- 3 つの音だけ: 光輪の声 (つまみ 0.55、198.5 秒) を 2 回 (2 小節目と 102 小節目)、トラック 18 を 3 回 (4 小節目に全部 0.5、60 小節目に全部 0.45、152 小節目に後半 0.45)、トラック 8 を 4 度上げて (52 小節目に全部 0.5、102 小節目に 100 秒からの続き 0.4)
- 176 小節。全体の残響も同じ (5 秒、0.4)。初めの 2 小節は無音で、声は 2 小節目から
- 光輪の声の元の音は、手元に無い。声は、tablet209 のできあがった音から拾い直した (`extract_voice209.py`。CCCXXVI の時と同じ手順)
- 10. から 13. の版は、200 小節。楽器が 4 度低く、ゆっくりになるので、同じ並びのまま、段落の小節を置き直した (10. に書く)
- 12. と 13. の版は、初めの 1 分に、トラック 18 を鳴らさない (声だけで始まる。12. に書く)
- 13. の版は、曲の全体から、260 Hz (C4) から下を消す。声の間は、楽器を半分の大きさにする (13. に書く)
- 14. の版は、6. の版と同じ 176 小節。声の間は、楽器を半分の大きさにする。声の低い所 (55 Hz より下の基音) は、弱めずに通す (14. に書く)

**tablet209 と違う所** (14 本に共通。どれも私の判断):

- **音の無い所を作らない早入り**。tablet209 の音には、初めの音から終わりの音までの間に、−45 dB より静かな所が 3 つある (207.5〜208.5 秒の 1.0 秒、388.5〜408.5 秒の 20.0 秒、607.5〜609.0 秒の 1.5 秒)。次のトラックを、同じ録音の少し前から早く入れて、つないだ (トラック 8 の続きは 36 拍前から、トラック 18 の後半は 8 拍前から。トラック 8 の 1 回目は頭から鳴らすので、全体を 4 拍早く)。tablet209 で鳴っていた時刻には、同じ所が鳴る
- **仕上げ**。歪ませない仕上げ (`linear_master`) で、平均を −22.5 dB のあたりに。tablet209 は柔らかい頭打ちを通して、平均 −16.6 dB、山 0.0 dB だった。13. の版だけ、平均 −24.3 dB (声を 12. の版と同じ大きさに保った。13. に書く)

**声を拾い直した記録** (`extract_voice209.py`。CCCXXVI の README の値と同じになった):

- 伴奏を引く倍率 β = 1.399 / 1.396 / 1.388 / 1.339 / 1.210 / 1.137 (帯ごと)、残りの伴奏 ρ = −10.8 / −10.3 / −9.6 / −7.1 / −2.2 / +1.3 dB、2 回の声の相関 0.859、1 回目の重み 0.46、話し始め 5.40 秒
- 拾った声: 199.0 秒、rms −24.1 dB、山 0.474
- 届いた mp3 を wav にすると、トラックの頭に 4096 標本が付く (tablet209 の時の音には無い)。そのままだと伴奏が合わず、引き算が外れる (相関 0.621)。トラック 18 は 4096 標本、トラック 8 は 3069 標本 (4 度上げた速さでの 4096 標本) 遅れていた。頭の 4096 標本を除いて、ずれが 0 標本になった
- **作り直しの確かめ**: 拾った声で tablet209 を同じ仕上げで組み直して、元の音と比べた。全体 −16.89 dB (元は −16.63 dB)、段落ごとの差 −0.14〜−0.30 dB、波形の相関 0.940〜0.965。帯ごとの差は、2.4 kHz までは 1 dB 以内、2.4〜4.8 kHz で −1.6 dB、4.8〜8 kHz で −4.0〜−4.8 dB (拾った声は、高い所が少し暗い)

**今の調律を量る** (`accorda.py`。A4 = 440 Hz の半音の格子からのずれ。「まとまり」は 0〜1 で、1 に近いほど 1 つの調律として読める):

| 音 | ずれ (山) | 重心 | まとまり | 読み |
|---|---|---|---|---|
| トラック 8 | +0.2 セント | −1.0 | 0.75 | 1 つの調律として読める。A4 = 440 Hz にほぼ合っている |
| トラック 18 | +9.5 セント | +6.9 | 0.26 | 読みが定まらない (下に書く) |
| 光輪の声 (拾った声) | 読めない | | 0.03 | 話す声で、高さの格子が無い |

- トラック 18 は、30 秒ごとに量ると、山が +7.2〜+10.8 セント (1 か所だけ −4.0)、まとまりは 0.20〜0.36。1 つの音の中でも、山が 20〜30 セントの幅で散っている (たとえば G2 は −5、+16、+34 セント、A2 は −16、−8、+14 セント)。高さが揺れている録音で、調律を 1 つの値では言えない。いちばん高い山の +9.5 セントを、今の調律として扱った
- トラック 18 の G の近くの山は、G2 で −5〜+34 セント、G3 で −12〜+4 セント、G4 で −10〜+18 セントに散っている (重心は +11.2、−1.5、+6.2)。どこへ動かしても、合う山と合わない山が残る
- 光輪の声は、G3 = 196.0 Hz を中心に作られた声 (CCVIII の作り方)。格子が無いので、ずれを 0 として扱った
- つまり tablet209 は、初めから、A4 = 440 Hz の鍵盤の調律にほぼ合っている。はっきり読めるトラック 8 のずれは、0.2 セント

**1. G3 の版 — L'aureola accordata · G3** (tablet335_G3.mp4)

- 3 つの音を、テープのように速さごと少しだけ移した写しを作った (`accorda.py copia`。標本の取り直しは soxr の VHQ)。狙いは +3.94 セント

| 音 | 移した量 | 長さ |
|---|---|---|
| 光輪の声 | +3.94 セント | 199.000 → 198.548 秒 |
| トラック 18 | −5.56 セント | 149.119 → 149.598 秒 |
| トラック 8 | +3.74 セント | 249.289 → 248.751 秒 |

- **曲の中で量り直した** (狙いの格子からのずれ。`accorda.py` の読みを、狙いに合わせて読み直した):

| 所 | tablet209 (A4 = 440 Hz から) | G3 の版 (狙いから) | まとまり |
|---|---|---|---|
| トラック 8 だけ (3:34〜3:58) | +1.0 セント | +0.2 セント | 0.76 |
| トラック 8 + トラック 18 (4:06〜6:16) | +1.0 | +0.2 (重心 −2.0) | 0.42 → 0.47 |
| トラック 18 だけ (10:14〜11:28) | +9.5 (重心 +7.1) | −15.5 (重心 −4.3) | 0.27 → 0.29 |

- トラック 8 だけの所で、G の近く (±30 セント) の山の重心は、G3 で狙いの 196.44 Hz から +1.7 セント、G4 で 392.89 Hz から +1.2 セント (山の頂は 196.86 Hz と 392.92 Hz)
- トラック 18 だけの所は、山の読みが −15.5 に飛ぶ。まとまりが低く、読みが定まらないためで、合ったとは言えない
- 仕上げ: `fixed_peak` 1.995。mp4 の音は、平均 **−22.6 dB**、山 **−5.0 dB**、いちばん大きい 1 秒 −18.0 dB (2:08)
- 初めの音 (13.5 秒) から終わりの音 (688.0 秒) までで、−45 dB より静かな 0.5 秒の窓は **0 個** (mp4 の音で量った)
- mp4: 11:51、28.05 MiB (映像 200k、音 128k)

**2. 45 Hz の G の版 — L'aureola radicata · G 45 Hz** (tablet335_G45Hz.mp4)

- 狙いは −147.41 セント。テープのように速さごと下げるので、音も 8.9% ゆっくりになる (速さ 0.918 倍)。曲の時間も同じだけ伸ばして、tablet209 の形を保った (♩=55.10、704 拍が 766.6 秒)

| 音 | 移した量 | 長さ |
|---|---|---|
| 光輪の声 | −147.41 セント | 199.000 → 216.687 秒 |
| トラック 18 | −156.91 セント | 149.119 → 163.265 秒 |
| トラック 8 (4 度上げてから) | −147.61 セント | 249.289 → 271.477 秒 |

| 所 | 45 Hz の G の版 (狙いから) | 重心 | まとまり |
|---|---|---|---|
| トラック 8 だけ (3:53〜4:19) | +0.2 セント | −0.7 | 0.77 |
| トラック 8 + トラック 18 (4:28〜6:49) | −0.8 | −4.0 | 0.50 |
| トラック 18 だけ (11:08〜12:29) | −3.2 | −5.9 | 0.28 |

- トラック 8 だけの所で、G の近く (±30 セント) の山の重心は、180 Hz から +1.0 セント、360 Hz から +1.6 セント (山の頂は 180.30 Hz と 359.91 Hz)。低い G (90 Hz の近く) は弱く、重心は −6.5 セント (元の録音でも、低い音は 10〜17 セント低い)
- 光輪の声は、中心が G3 = 196.0 Hz から 180.0 Hz (45 Hz の 4 倍) へ下がる。声の形 (フォルマント) も 8.9% 下がり、話す速さも 8.9% ゆっくりになる
- 45 Hz の音そのものは、曲に入っていない。録音は 60 Hz より下を落として置いている (tablet209 と同じ)。45 Hz の G は調律の起点で、鳴るのは、その倍の 90・180・360 Hz の G
- 仕上げ: `fixed_peak` 2.008。mp4 の音は、平均 **−22.6 dB**、山 **−4.5 dB**、いちばん大きい 1 秒 −17.8 dB (1:51)
- 初めの音 (14.5 秒) から終わりの音 (749.0 秒) までで、−45 dB より静かな 0.5 秒の窓は **0 個** (mp4 の音で量った)
- mp4: 12:53、27.82 MiB (映像 170k、音 128k)

**3. A1 の版 — L'aureola profonda · A1** (tablet335_A1.mp4)

- 元の声は、3 声 (G3・D4・G4) と残響が混ざった音で、1 本の声に分けられない。テープのように下げると、22 半音で 3.56 倍の長さになる。それで、声の「形」だけを写して、低い高さで鳴らし直した (`make_voice335.py`)。元の声を下げた音ではなく、**作り直した声**
  1. **言葉の形** (音色の動き) = 46 ms の窓、5 ms おきの強さの形を、周波数の向きに 600 Hz の幅でならして写す (元の高さの縞を消すため)。250 Hz より下は、平らに延ばす (元の声は、150 Hz より下がとても弱い)
  2. **抑揚** = 高さの読み (harvest。中央 200.5 Hz、有声 24%) を 0.25 秒の幅でならし、中央からのずれを半分にして、中心を A1 = 55.00 Hz に置く。読みは短い区間の中でも大きく動くので、細かい動きは信じず、ゆっくりした動きだけを写した
  3. **鳴らし直し** = WORLD の合成。いつも有声で鳴らし、高い所ほど息の音を混ぜる
  4. **3 声** = A1・A2・E3 (高さの比 1:2:3)。元の光輪は G3・D4・G4 (2:3:4) だが、そのまま下げた A1・E2・A2 は、27.5 Hz のうなりになる。5 度の声を 1 オクターヴ上に置いて、A1 の倍音の並び (55・110・165 Hz) にした。重さと遅れは、光輪の作り方と同じ (5 度 0.45・30 ms、オクターヴ 0.35・55 ms)
  5. **A1 の声の高い倍音を丸める** (300 Hz より上を 12 dB/オクターヴ)。減った分は、上の 2 声に足して、3 声を足した強さの形を元のままにした
- 言葉と速さは、元のまま。声の形 (フォルマント) も、元のまま
- **5. を入れた理由** (濁りの目安 = 400〜4300 Hz の帯ごとに、音の包絡が 25〜100 Hz で揺れる深さ。小さいほど、なめらか):

| 作り方 | 濁りの目安 | 山と平均の比 |
|---|---|---|
| 元の光輪の声 | 0.353 | 17.6 dB |
| A1 の 1 声だけ | 0.866 | 24.2 dB |
| 3 声を、そのまま重ねる | 0.585 | 23.6 dB |
| 3 声、A1 の声を 400 Hz から 9 dB/オクターヴで丸める (足し戻しなし) | 0.486 | 21.2 dB |
| **3 声、A1 の声を 300 Hz から 12 dB/オクターヴで丸めて、上の 2 声に足し戻す (使った形)** | **0.350** | 20.5 dB |

- **できた声を量った**:

| 量ったもの | 値 |
|---|---|
| 高さの読み (dio。声のある枠) | 中央 55.1 Hz、5〜95% は 49.1〜61.6 Hz、有声 100% |
| A1 から ±1 半音の中 / ±2 半音の中 | 67% / 90% |
| 高さが落ち着いた 2 秒の倍音 | 55.0・110.0・165.0・220.0・275.1 Hz (1.00・2.00・3.00・4.00・5.00 倍) |
| 元の声との、強さの動きの相関 (150 Hz〜4.8 kHz の 5 帯) | 0.83 / 0.95 / 0.84 / 0.98 / 0.99 |
| 帯の強さ (元の声 → 低い声。全体からの dB) | 60〜150 Hz: −23.6 → −10.7、150〜300 Hz: −5.8 → −6.8、300〜600 Hz: −2.4 → −3.6、600〜1200 Hz: −10.0 → −7.6、1.2〜2.4 kHz: −13.0 → −13.2、2.4〜4.8 kHz: −23.2 → −23.2 |
| 息の音 | 声の全体より 20.1 dB 下 |
| 大きさ | rms −24.1 dB (元の声と同じ)、山 0.658 |
| 作り直し | 2 回作って、同じ音 (md5 が同じ) |

- **曲の中で**: 声だけの所 (8:44〜10:00) の高さの読みは、中央 56.6 Hz、5〜95% は 49.3〜63.8 Hz。同じ所の 60〜150 Hz の帯は、G3 の版より 16.6 dB 強い (全体からの比で −27.3 → −10.7 dB)。300 Hz より上の帯は、3 dB 以内の違い
- 声のつまみは tablet209 と同じ 0.55。トラック 18 とトラック 8 は、届いた録音のまま (調律も動かしていない)
- 仕上げ: `fixed_peak` 1.978。mp4 の音は、平均 **−22.6 dB**、山 **−4.9 dB**、いちばん大きい 1 秒 −17.7 dB (1:42)
- 初めの音 (13.5 秒) から終わりの音 (687.5 秒) までで、−45 dB より静かな 0.5 秒の窓は **0 個** (mp4 の音で量った)
- mp4: 11:51、28.03 MiB (映像 200k、音 128k)

**4. 鍵盤の G3 の版 — L'aureola alla tastiera · G3** (tablet335_G3_tastiera.mp4)

- 狙いは 0.00 セント (A4 = 440 Hz の平均律の格子そのもの)。G は 49.0・98.0・196.0・392.0 Hz

| 音 | 移した量 | 長さ |
|---|---|---|
| 光輪の声 | 0.00 セント (そのまま) | 199.000 秒 |
| トラック 18 | −9.50 セント | 149.119 → 149.939 秒 |
| トラック 8 | −0.20 セント | 249.289 → 249.318 秒 |

| 所 | 鍵盤の G3 の版 (狙いから) | 重心 | まとまり |
|---|---|---|---|
| トラック 8 だけ (3:34〜3:58) | +0.8 セント | +0.1 | 0.71 |
| トラック 8 + トラック 18 (4:06〜6:16) | +0.2 | −2.3 | 0.44 |
| トラック 18 だけ (10:14〜11:28) | −1.0 | −3.6 | 0.29 |

- トラック 8 だけの所で、G の近く (±30 セント) の山の重心は、196.00 Hz から +1.6 セント、392.00 Hz から +2.2 セント (山の頂は 196.08 Hz と 392.91 Hz)。動かす前の tablet209 でも +1.3 と +2.3 セントで、初めから合っている
- 1. の G3 の版との違いは、全体で 3.94 セントだけ (バイオリンの G3 は A4 = 442 Hz、こちらは A4 = 440 Hz)。tablet209 との調律の違いは、トラック 18 を 9.5 セント下げたことだけ (トラック 8 は 0.2 セント、声は動かしていない)
- 仕上げ: `fixed_peak` 1.995。mp4 の音は、平均 **−22.6 dB**、山 **−4.9 dB**、いちばん大きい 1 秒 −17.8 dB (1:42)
- 初めの音 (13.5 秒) から終わりの音 (688.5 秒) までで、−45 dB より静かな 0.5 秒の窓は **0 個** (mp4 の音で量った)
- mp4: 11:51、28.04 MiB (映像 200k、音 128k)

**5. 調を合わせた版 — L'aureola intonata · re minore** (tablet335_re_minore.mp4)

- **まず量った** (4. の版の 3 つの音を、1 つずつ。0.25 秒おきの、音の名前ごとの強さから):

| 音 | ニ短調の 7 つの音 (D E F G A B♭ C) の上にある強さ | 5 つの音 (D F G A C) の上 | いちばん近い調 (型との相関) |
|---|---|---|---|
| トラック 18 (16〜166 秒) | 73% | 54% | D 短調 0.76、F 長調 0.76 |
| トラック 8、4 度上げて (204〜391 秒) | 79% | 61% | D 短調 0.75、F 長調 0.73 |
| 光輪の声 (拾った声) | 58% | 42% | 決まらない (A 短調 0.26、G# 短調 0.25) |

- 12 の音の名前に強さがでたらめに散っていても、7 つの音の上は 58%、5 つの音の上は 42% になる。光輪の声は、ちょうどその値で、**どの調にも乗っていない**。話す声の抑揚のまま動く声で、高さの読みは、半音の格子に集まらない (格子から ±10 セントの中にあるこまが 19%。でたらめなら 20%)
- 2 つのトラックは、同じ 7 つの音 (ニ短調 = ヘ長調の音階) の上にある。型との相関は、D 短調と F 長調が並ぶ。トラック 18 は D・A・F の和音で終わり (146〜166 秒)、tablet209 の画面の和音の並びも Dm で始まるので、**ニ短調**と呼ぶ
- 声と土台の濁りの指数 (CCCXXXIV の README の量り方。小さいほど、ぶつからない) は、1 回目の声 × トラック 18 で **0.374**、2 回目の声 × トラック 8 で **0.379**。土台どうし (トラック 18 × トラック 8、240〜390 秒) の 0.272 より高い
- **どの音に置くか**。声を 1 つの音に置いたまま (光輪の重ね方で) にした時の、濁りの指数:

| 土台 | 小さい順 |
|---|---|
| トラック 18 (16〜166 秒) | D 0.193、F 0.194、G 0.204、C 0.214、A 0.269、E 0.362、B♭ 0.370、ほかの 5 つは 0.44〜0.56 |
| トラック 8 (408〜520 秒) | D 0.108、F 0.143、C 0.160、G 0.206、A 0.268、B♭ 0.365、E 0.401、ほかの 5 つは 0.44〜0.69 |

- どちらの土台でも、ぶつからない方の 5 つは **D・F・G・A・C** (ニ短調の 5 音音階)。声は、この 5 つの音だけを使う。E と B♭ は、指数が高い (0.36〜0.40)。E の 5 度上は音階の外の B で、B♭ は土台に多い A と半音でぶつかる
- **声の作り直し** (`make_voice335b.py`。元の声を動かした音ではなく、**作り直した声**):
  1. **抑揚を読む**。元の声は 3 声 (主の声・5 度上・1 オクターヴ上) と残響が混ざっていて、ふつうの読み方では読めない (harvest の有声は 24%)。3 声の倍音の櫛で、主の声の高さを読んだ。読みの中央は F#3 の 20 セント下 (182.9 Hz)、5〜95% は C#3〜B3
  2. **節にする**。D3・F3・G3・A3・C4・D4 の中から、3 つを見て選ぶ: (a) 読んだ抑揚に近いこと、(b) その時に鳴っている土台の音とぶつからず、協和すること、(c) 落ち着いた節であること (音を替えるたびに罰、広く飛ぶほど大きい罰)。0.5 秒より短い音は、隣の音に入れる。音の変わり目は 80 ms でつなぐ。音の中の揺れ (ビブラート) は付けない
  3. **土台のいない所** (声だけの所) では、ニ短調の主和音 (D 1・F 0.7・A 0.7) を土台の代わりに置いて、同じ決め方で選ぶ。声だけになっても、調の中心から離れないように
  4. **言葉の形**と**鳴らし直し**は、3. の A1 の版と同じ道具 (46 ms の窓の強さの形、WORLD の合成)。光輪の重ね方のまま 3 声: 主の声、5 度上 (0.45、30 ms 遅れ)、1 オクターヴ上 (0.35、55 ms 遅れ)。主の声が 5 つの音のどれにいても、5 度上の声は ニ短調の音階の中にいる (D→A、F→C、G→D、A→E、C→G)
- 言葉と速さは、元のまま。声の形 (フォルマント) も、声の高さのあたり (D3〜D4) も、元のまま
- 声は **2 つ**作った。1 回目 (2 小節目から) は、トラック 18 に合わせた節。2 回目 (102 小節目から) は、トラック 8 の続きに合わせた節。同じ言葉で、節が違う
- **できた声の節**:

| | 1 回目 | 2 回目 |
|---|---|---|
| 音の数、長さの中央 | 65 個、2.33 秒 | 74 個、1.72 秒 |
| 音から音への幅: 隣の音 / 4〜5 半音 / 7 半音より広い | 52% / 44% / 5% | 55% / 42% / 3% |
| 音ごとの時間: D3 / F3 / G3 / A3 / C4 / D4 | 20% / 36% / 20% / 23% / 1% / 1% | 28% / 35% / 9% / 26% / 0% / 2% |
| 読んだ抑揚から動かした量 (平均) | 121 セント | 106 セント |
| ならした抑揚と節の相関 | 0.82 | 0.91 |
| 土台のいる時間 (声の大きさで重み) | 73% | 51% |

- **できた声を量った** (調を合わせた声の値は、1 回目 / 2 回目):

| 量ったもの | 元の声 | 調を合わせた声 |
|---|---|---|
| ニ短調の 7 つの音の上にある強さ | 58% | 81% / 80% |
| 5 つの音の上にある強さ | 42% | 68% / 66% |
| 音の並びの、土台との相関 (トラック 18、トラック 8) | 0.10、0.29 | 0.81、0.83 / 0.75、0.74 |
| 調律の格子 (`accorda.py`。ずれ、まとまり) | 読めない (まとまり 0.03) | 0.0 セント、0.89 / 0.0 セント、0.89 |
| 伸びた音の高さ (スペクトルの山。3 声とも) | | 決めた高さから 0.4 セント以内 (53 個 / 47 個の音) |
| 音にとどまるこま / 変わり目 / 音階の外にとどまるこま | | 97% / 3% / 0 |
| ざらつきの目安 (3. の表と同じ量り方) | 0.353 | 0.131 / 0.129 |
| 帯の強さ (150 Hz〜8 kHz の 6 帯) | | 元の声から 1.5 dB 以内 |
| 強さの動きの相関 (150 Hz〜4.8 kHz の 5 帯) | | 0.94・0.88・0.86・0.99・0.99 / 0.93・0.92・0.85・0.99・0.99 |
| 標本の飛び | | 0 個 |
| 大きさ | rms −24.1 dB、山 0.474 | rms −24.1 dB、山 0.689 / 0.606 |
| 作り直し | | 2 回作って、同じ音 (md5 が同じ) |

- **曲の中で量り直した** (声と土台を別々に鳴らした音で。残響も入っている):

| 量ったもの | 4. の版 (元の声) | 調を合わせた版 |
|---|---|---|
| 濁りの指数: 1 回目の声 × トラック 18 (16〜166 秒) | 0.374 | **0.171** |
| 濁りの指数: 2 回目の声 × トラック 8 (408〜520 秒) | 0.379 | **0.146** |
| 濁りの指数: 1 回目の終わり × トラック 8 の入り (204〜207 秒) | 0.341 | 0.116 |
| 濁りの指数: 2 回目の終わり × トラック 18 の入り (600〜607 秒) | 0.442 | 0.087 |
| 声だけの所 (170〜202 秒): 7 つの音の上、近い調 | 58%、決まらない | 82%、F 長調 0.88 (D 短調 0.62) |
| 声だけの所 (524〜598 秒): 7 つの音の上、近い調 | 59%、決まらない | 81%、D 短調 0.88 (F 長調 0.66) |
| 曲の全体 (3 つの音の合計): 7 つの音の上 / 5 つの音の上 | 68% / 50% | 78% / 62% |
| 曲の全体: いちばん近い調 | F 長調 0.71、A 短調 0.67 | **D 短調 0.88**、F 長調 0.82 |

- 30 秒ごとの濁りの指数は、1 回目が 0.15・0.18・0.19・0.18・0.14 (元の声は 0.35〜0.40)、2 回目が 0.14・0.13・0.15・0.18 (元の声は 0.35〜0.41)。声と土台のぶつかりは、土台どうし (0.272) より小さくなった
- **(b) の重さを比べた** (濁りの指数。(c) の罰を入れる前の作りで量った値。1 回目 / 2 回目): 抑揚だけで選ぶと 0.246 / 0.164、重さ 8 で 0.208 / 0.155、**32** で 0.162 / 0.140、128 で 0.143 / 0.119。重くするほどぶつからないが、節が抑揚から離れる。32 を使った
- **声だけの所の主和音の置き方を比べた** (声だけの所の D3 / F3 / A3 の時間と、節の全体で 7 半音より広く飛ぶ割合):

| 主和音の置き方 | 1 回目 | 2 回目 |
|---|---|---|
| 置かない | 9% / 38% / 20% (G3 が 32%)、飛び 1% | 19% / 39% / 28% (G3 が 14%)、飛び 0% |
| D 1・F 1・A 1、重さ 1 | 11% / 64% / 25%、飛び 2% | 24% / 47% / 29%、飛び 0% |
| **D 1・F 0.7・A 0.7、重さ 1.5 (使った形)** | 18% / 56% / 23%、飛び 5% | 36% / 34% / 26%、飛び 3% |
| D 1・A 0.7・F 0.5、重さ 2 | 47% / 20% / 29%、飛び 16% | 57% / 8% / 30%、飛び 26% |

- D を重くするほど、声だけの所が ニ短調の中心に寄るが、D3 と A3 の間を広く飛ぶ節になる。落ち着いた節のまま、D3 が増える所を選んだ
- 土台は、4. の版と同じ写し (トラック 18 を 9.5 セント下げ、トラック 8 を 0.2 セント下げた、A4 = 440 Hz の格子)。作り直した声の音も、同じ格子の上にある。声のつまみは tablet209 と同じ 0.55
- 仕上げ: `fixed_peak` 2.011。mp4 の音は、平均 **−22.6 dB**、山 **−4.9 dB**、いちばん大きい 1 秒 −17.2 dB (1:42)。4. の版の同じ所は −17.8 dB
- 初めの音 (13.5 秒) から終わりの音 (688.5 秒) までで、−45 dB より静かな 0.5 秒の窓は **0 個** (mp4 の音で量った)
- mp4: 11:51、28.00 MiB (映像 200k、音 128k)

**6. 195 Hz の G の版 — L'aureola ancorata · G 195 Hz** (tablet335_G195Hz.mp4)

- 狙いは **−8.84 セント** (A4 = 440 Hz の格子から)。鍵盤の 3 番目の G (G3) が **195.00 Hz**。G は 48.75・97.5・195.0・390.0 Hz、4A は **437.76 Hz**

| 音 | 移した量 | 長さ |
|---|---|---|
| 光輪の声 | −8.84 セント | 199.000 → 200.019 秒 |
| トラック 18 | −18.34 セント | 149.119 → 150.707 秒 |
| トラック 8 | −9.04 セント | 249.289 → 250.595 秒 |

| 所 | 195 Hz の G の版 (狙いから) | 重心 | まとまり |
|---|---|---|---|
| トラック 8 だけ (3:34〜3:58) | +0.2 セント | −0.3 | 0.77 |
| トラック 8 + トラック 18 (4:06〜6:16) | −0.8 | −2.4 | 0.47 |
| トラック 18 だけ (10:14〜11:28) | −3.8 | −4.7 | 0.27 |

- トラック 8 だけの所 (3:34〜3:58) で、G3 の近く (±30 セント) の山を量った。**残響を掛ける前の音**では、重心が 195.00 Hz から **+1.2 セント**、山の頂が **195.17 Hz**。4. の版を同じように量ると、196.00 Hz から +1.3 セント、196.18 Hz。8.84 セント、そのまま下がっている
- **残響を掛けた曲の音**では、重心が 195.00 Hz から −1.1 セント (山の頂 194.89 Hz)。G4 は 390.00 Hz から +4.0 セント (山の頂 390.02 Hz)。残響の中では、山の形が 1〜3 セント動く (下の「残響と調律」)。量る道具は作り直したので、4. の表の値とは少し違う (同じ道具で量ると、4. の版は +1.6 と +2.8 セント)
- 声の高さと節は、tablet209 のまま。声は、テープのように 8.84 セント下げただけ。曲の時間は変えない (♩=60)
- 4. の版との違いは、全体で 8.84 セントだけ
- **残響と調律**。4. の版と同じ `fixed_peak` 1.995 で組むと、平均が 0.22 dB 大きくなった。写しの大きさは同じ (帯を通した rms が 0.01 dB 以内)。違いは残響にあった。全体の残響は、決まった 1 つの響き (5 秒) で、音の高さごとに細かい山と谷がある (計算では、幅 0.2 Hz ほど)。伸びた音が数セント動くと、乗る山が替わる。声だけを鳴らして量ると、残響の強さは、乾いた音の 4.22 倍 (4. の版) から 4.59 倍 (+0.36 dB) になった。それで、`fixed_peak` を量って決め直した
- 仕上げ: `fixed_peak` 2.046。mp4 の音は、平均 **−22.6 dB**、山 **−5.0 dB**、いちばん大きい 1 秒 −17.9 dB (5:15)
- 初めの音 (13.5 秒) から終わりの音 (689.0 秒) までで、−45 dB より静かな 0.5 秒の窓は **0 個** (mp4 の音で量った)
- mp4: 11:51、28.02 MiB (映像 200k、音 128k)

**7. 437 Hz の音階の版 — L'aureola elevata · A4 437 Hz** (tablet335_A4_437Hz.mp4)

- 狙いは **−11.84 セント** (A4 = 440 Hz の格子から)。4A が **437.00 Hz**。鍵盤の 3 番目の G は 194.66 Hz
- **土台**は、テープの写しで調律を合わせる (6. までと同じやり方)。**声**は写しではなく、作り直す:

| 音 | 移した量 | 長さ |
|---|---|---|
| トラック 18 | −21.34 セント | 149.119 → 150.968 秒 |
| トラック 8 | −12.04 セント | 249.289 → 251.029 秒 |
| 光輪の声 | 写しではない (437.00 Hz の格子の上に作り直した声) | 199.0 秒 |

- **声の作り直し**は、5. の版と同じ道具 (`make_voice335b.py`)、同じ決め方。違うのは 3 つ:
  1. **調律**。音の高さの格子を、4A = 437.00 Hz に (`A4=437`)。土台の音の名前を読む時も、同じ格子で読む
  2. **高さ**。読んだ抑揚の全体を 15 半音上げて (`SPOSTA=15`。読みの中央は F#3 の 20 セント下なので、A4 のあたりに来る)、D4・F4・G4・A4・C5・D5 の中から選ぶ (`NOTE=62,65,67,69,72,74`。5. の版の 6 つの音の、ちょうど 1 オクターヴ上)
  3. **大きさ**。声のつまみを 0.55 から **0.45** に (−1.74 dB)。高い声は、同じ rms でも大きく聞こえる。曲の中 (残響込み) の声の、A 特性の重みを掛けた大きさを、6. の版の声にそろえた (同じ仕上げの大きさで比べて、−29.37 dB と −29.41 dB。重みなしでは −26.69 dB と −25.48 dB)
- 「音階」 = 437.00 Hz の格子の上の音。声が使うのは、その中で、土台にぶつからない 5 つ (D・F・G・A・C。5. の版で量って決めた音。土台は、調律を 12 セント動かしただけ)
- 言葉と速さは、元のまま。声の形 (フォルマント) も、元のまま。光輪の重ね方 (5 度上と 1 オクターヴ上) も、そのまま。主の声が A4 (437.00 Hz) の時、上の 2 つは E5 (654.76 Hz) と A5 (874.00 Hz)
- 声は **2 つ**作った (5. の版と同じ)。1 回目は、トラック 18 に合わせた節。2 回目は、トラック 8 の続きに合わせた節
- **できた声の節**:

| | 1 回目 | 2 回目 |
|---|---|---|
| 音の数、長さの中央 | 59 個、2.39 秒 | 65 個、2.02 秒 |
| 音から音への幅: 隣の音 / 4〜5 半音 / 7 半音より広い | 41% / 50% / 9% | 39% / 59% / 2% |
| 音ごとの時間: D4 / F4 / G4 / A4 / C5 / D5 | 1% / 16% / 12% / **45%** / 11% / 14% | 3% / 13% / 7% / **52%** / 8% / 17% |
| 初めの音、終わりの音 | D5、A4 | C5、A4 |
| いちばん長い音 | A4 の 17.0 秒 | A4 の 17.0 秒 |
| 読んだ抑揚 (15 半音上げたあと) から動かした量 (平均) | 112 セント | 125 セント |
| ならした抑揚と節の相関 | 0.87 | 0.86 |
| 土台のいる時間 (声の大きさで重み) | 74% | 51% |

- **できた声を量った** (作った声の値は、1 回目 / 2 回目。元の声の値は、5. の表と同じもの):

| 量ったもの | 元の声 | 437 Hz の音階の声 |
|---|---|---|
| ニ短調の 7 つの音の上にある強さ | 58% | 81% / 81% |
| 5 つの音の上にある強さ | 42% | 68% / 67% |
| いちばん近い調 (型との相関) | 決まらない | A 短調 0.89 / A 短調 0.83 |
| 音の並びの、土台との相関 (トラック 18、トラック 8) | 0.10、0.29 | 0.83、0.82 / 0.78、0.78 |
| 調律の格子 (437.00 Hz の格子からのずれ、まとまり) | 読めない (まとまり 0.03) | 0.0 セント、0.88 / 0.0 セント、0.88 |
| 伸びた音の高さ (スペクトルの山。3 声とも) | | 決めた高さから 0.4 セント以内 (45 個 / 50 個の音) |
| 音にとどまるこま / 変わり目 | | 97.7% / 2.3%、97.4% / 2.6% |
| 音階の外の高さにあるこま | | 1 個 (5 ms。D5 から F4 へ移る途中) |
| ざらつきの目安 (3. の表と同じ量り方) | 0.353 | 0.068 / 0.067 |
| 帯の強さ (300 Hz〜8 kHz の 5 帯) | | 4 つは元の声から 1 dB 以内。600〜1200 Hz だけ 3.7 dB 強い (5 度上と 1 オクターヴ上の声の基音が入る) |
| 150〜300 Hz の強さ | 全体から −5.8 dB | −28.8 dB / −21.4 dB (低い響きは、ほとんど無い) |
| 強さの動きの相関 (300 Hz〜4.8 kHz の 4 帯) | | 0.95・0.86・0.94・0.98 / 0.94・0.87・0.94・0.99 |
| 標本の飛び | | 0 個 |
| 大きさ | rms −24.1 dB、山 0.474 | rms −24.1 dB、山 0.512 / 0.492 |
| 作り直し | | 空のフォルダで作り直して、同じ音 (md5 が同じ) |

- **曲の中で量り直した** (声と土台を別々に鳴らした音で。残響も入っている。元の声の値は、6. の版で量った):

| 量ったもの | 6. の版 (元の声) | 437 Hz の音階の版 |
|---|---|---|
| 濁りの指数: 1 回目の声 × トラック 18 (16〜166 秒) | 0.374 | **0.168** |
| 濁りの指数: 2 回目の声 × トラック 8 (408〜520 秒) | 0.378 | **0.189** |
| 濁りの指数: 1 回目の終わり × トラック 8 の入り (204〜207 秒) | 0.349 | 0.056 |
| 濁りの指数: 2 回目の終わり × トラック 18 の入り (600〜607 秒) | 0.496 | 0.074 |
| 声だけの所 (170〜202 秒): 7 つの音の上、近い調 | 58%、決まらない | 85%、A 短調 0.75 |
| 声だけの所 (524〜598 秒): 7 つの音の上、近い調 | 58%、決まらない | 84%、A 短調 0.78 (D 短調 0.61) |
| 曲の全体 (3 つの音の合計): 7 つの音の上 / 5 つの音の上 | 68% / 51% | 79% / 63% |
| 曲の全体: いちばん近い調 | F 長調 0.71、D 短調 0.70 | **A 短調 0.83**、D 短調 0.63 |

- 30 秒ごとの濁りの指数は、1 回目が 0.19・0.15・0.23・0.15・0.10 (元の声は 0.35〜0.40)、2 回目が 0.09・0.22・0.20・0.23 (元の声は 0.33〜0.42)。声と土台のぶつかりは、土台どうし (0.275) より小さい
- 5. の版 (0.171 と 0.146) と比べると、2 回目が高い。声が A4 に長くいるため。声を A に置いたままの指数は 0.27 で、D や F (0.11〜0.19) より高い (5. の表)
- 声は A4 に半分ほどの時間いて、2 回とも A4 で終わる。それで、声だけの所と曲の全体は、**A の短調**にいちばん近く読める。土台は ニ短調のまま (D 短調 0.79 と 0.75)
- **調律を量り直した** (曲の音で。狙いは 437.00 Hz の格子):

| 所 | 437 Hz の音階の版 (狙いから) | 重心 | まとまり |
|---|---|---|---|
| トラック 8 だけ (3:34〜3:58) | +0.2 セント | −0.2 | 0.75 |
| トラック 8 + トラック 18 (4:06〜6:16) | −0.2 | −2.1 | 0.46 |
| トラック 18 だけ (10:14〜11:28) | −2.5 | −3.3 | 0.26 |
| 声だけ (2:50〜3:22) | +0.0 | −0.1 | 0.87 |
| 声だけ (8:44〜9:58) | +0.0 | −0.0 | 0.88 |

- 声だけの所で、A4 の近く (±30 セント) の山の頂は **436.97 Hz** と 436.87 Hz (重心は、どちらも 437.00 Hz から +0.1 セント)。1 オクターヴ上の山の頂は 874.01 Hz と 874.03 Hz
- トラック 8 だけの所で、G3 の近くの山の重心は、194.66 Hz から +0.1 セント (山の頂 194.56 Hz)
- 仕上げ: `fixed_peak` 1.927。mp4 の音は、平均 **−22.6 dB**、山 **−3.5 dB**、いちばん大きい 1 秒 −16.8 dB (1:04)
- 山は 5:15 の、土台だけの所。6. の版より 1.5 dB 高いのは、土台の残響の山の乗り方が、この調律で替わったため (土台だけを鳴らした音の山が 0.893 から 1.024 に。6. の「残響と調律」)
- 初めの音 (13.5 秒) から終わりの音 (689.5 秒) までで、−45 dB より静かな 0.5 秒の窓は **0 個** (mp4 の音で量った)。いちばん静かな窓は −41.8 dB (10:06。2 回目の声の終わり)
- mp4: 11:51、28.02 MiB (映像 200k、音 128k)

**8. 395 Hz の声の版 — L'aureola celeste · 195 / 395 Hz** (tablet335_395Hz.mp4)

- **土台**は、6. の版と同じ写し (トラック 18 を −18.34 セント、トラック 8 を −9.04 セント)。鍵盤の 3 番目の G が 195.00 Hz、G4 が 390.00 Hz、A4 が 437.76 Hz
- **声**は、7. の版と同じ道具 (`make_voice335b.py`)、同じ決め方で作り直す。違うのは 4 つ:
  1. **調律**。音の高さの格子を、土台と同じ A4 = 437.7602 Hz に (`A4=437.7602`)
  2. **高さ**。読んだ抑揚の全体を 13 半音上げて (`SPOSTA=13`)、D4・F4・G4・A4・C5・D5 の中から選ぶ (`NOTE=62,65,67,69,72,74`。7. の版と同じ 6 つの音)。7. の版より 2 半音低くて、抑揚の中心が G4 のあたりに来る
  3. **中心の音**。節を選ぶ時に、G4 にいる方へ引く (`CASA=67:12`。道具に足した新しいつまみ)。引かないと、G4 にいる時間は 21% と 13% だった。重さを 8・12・16・48 と替えて量ると、38% と 34%・51% と 47%・73% と 71%・100%。7. の版で A4 にいた時間 (45% と 52%) に近い、**12** を取った
  4. **395.00 Hz**。鳴らす時だけ、G4 を 22.05 セント上げる (`ALZA=67:22.0542`。これも新しいつまみ)。390.00 Hz が **395.00 Hz** になる。節の選び方は変えない。ほかの 5 つの音は、土台と同じ格子のまま
- 言葉と速さは、元のまま。光輪の重ね方 (5 度上と 1 オクターヴ上) も、そのまま。主の声が 395.00 Hz の時、上の 2 つは 591.83 Hz と 790.00 Hz
- 声のつまみは **0.47**。曲の中 (残響込み) の声の、A 特性の重みを掛けた大きさを、6. の版の声にそろえた (同じ仕上げの大きさで比べて、8〜607 秒で −31.9 dB と −31.9 dB。重みなしでは −29.8 dB と −28.1 dB)
- **できた声の節**:

| | 1 回目 | 2 回目 |
|---|---|---|
| 音の数、長さの中央 | 53 個、2.55 秒 | 53 個、2.25 秒 |
| 音から音への幅: 隣の音 / 4〜5 半音 / 7 半音より広い | 58% / 40% / 2% | 42% / 56% / 2% |
| 音ごとの時間: D4 / F4 / 395 Hz / A4 / C5 / D5 | 7% / 17% / **51%** / 20% / 1% / 3% | 13% / 14% / **47%** / 20% / 2% / 4% |
| 395 Hz に来た回数、長さの中央、10 秒より長い回数 | 16 回、4.8 秒、3 回 | 10 回、4.7 秒、3 回 |
| 初めの音、終わりの音 | A4、395 Hz | 395 Hz、A4 |
| いちばん長い音 | 395 Hz の 23.6 秒 (1:18〜1:41) | 395 Hz の 26.4 秒 (7:45〜8:11) |
| 読んだ抑揚 (13 半音上げたあと) から動かした量 (平均) | 128 セント | 116 セント |
| ならした抑揚と節の相関 | 0.75 | 0.84 |
| 土台のいる時間 (声の大きさで重み) | 73% | 51% |

- **できた声を量った** (作った声の値は、1 回目 / 2 回目):

| 量ったもの | 元の声 | 395 Hz の声 |
|---|---|---|
| 伸びた音の高さ (スペクトルの山。3 声とも) | | 鳴らした高さから 0.6 セント以内 (42 個 / 38 個の音) |
| 音ごとの山の頂 (主の声) | | D4 292.16 Hz、F4 347.45 Hz、中心の音 **395.00 Hz** (394.93〜395.10)、A4 437.76 Hz、C5 520.60 Hz、D5 584.38 Hz |
| 決めた高さにとどまるこま | | 97.9% |
| 調律の格子 (土台の格子からのずれ、まとまり) | 読めない (まとまり 0.03) | 山 +0.0 セント、重心 +9.1 / +6.6 セント、まとまり 0.70 / 0.72 (スペクトルの山の 39% / 31% が、+22 セントの所にある) |
| ざらつきの目安 (3. の表と同じ量り方) | 0.353 | 0.066 / 0.070 |
| 帯の強さ (300 Hz〜8 kHz の 5 帯) | −2.4・−10.0・−13.0・−23.2・−33.4 dB | −1.3・−7.5・−12.5・−22.6・−32.6 / −1.4・−7.9・−12.9・−22.8・−32.8 dB |
| 150〜300 Hz の強さ | 全体から −5.8 dB | −16.4 dB / −12.7 dB (270 Hz より下は、ほとんど無い) |
| 強さの動きの相関 (300 Hz〜4.8 kHz の 4 帯) | | 0.98・0.80・0.96・0.99 / 0.97・0.85・0.96・0.99 |
| 標本の飛び | | 0 個 |
| 大きさ | rms −24.1 dB、山 0.474 | rms −24.1 dB、山 0.477 / 0.517 |
| 作り直し | | 今の台本から土台の音を作り直して、空のフォルダで作って、同じ音 (md5 が同じ) |

- **うなりを量った**。395 Hz の声が伸びている所 (あわせて 181 秒) で、声と土台を別々に鳴らした音を足して、その高さの帯の強さが、差の Hz で揺れる深さを量った (0 は揺れない、1 は消えるまで揺れる):

| 組 | 差 | 揺れの深さ (中央) | 90% の時間は | 比べる値 |
|---|---|---|---|---|
| 主の声 395.00 Hz × 土台の G4 390 Hz | 5.0 Hz | 0.059 (1.0 dB) | 1.5 dB より浅い | 声だけで量ると 0.039 |
| 5 度上の声 591.83 Hz × 土台の D5 584.34 Hz | 7.5 Hz | 0.137 (2.4 dB) | 5.3 dB より浅い | 同じ節で、中心を 390 Hz に置くと 0.069 (1.2 dB) |
| 1 オクターヴ上の声 790.00 Hz × 土台の G5 780 Hz | 10.0 Hz | 0.092 (1.6 dB) | 2.7 dB より浅い | 同じ節で、中心を 390 Hz に置くと 0.029 |

- いちばん揺れるのは、5 度上の声と土台の D5 の間 (7.5 Hz)。そこでは土台が強い (その帯で、声から −3.0 dB)。揺れの深さが 0.1 より深い時間が 71%、0.3 より深い時間が 9%。主の声の所は、土台の G4 が弱い (−13.3 dB) ので、揺れは浅い
- **曲の中で量り直した** (声と土台を別々に鳴らした音で。残響も入っている。元の声の値は、6. の版で量った):

| 量ったもの | 6. の版 (元の声) | 395 Hz の声の版 | 同じ節で、中心を 390 Hz に置いた声 |
|---|---|---|---|
| 濁りの指数: 1 回目の声 × トラック 18 (16〜166 秒) | 0.374 | **0.170** | 0.159 |
| 濁りの指数: 2 回目の声 × トラック 8 (408〜520 秒) | 0.378 | **0.188** | 0.213 |
| 濁りの指数: 1 回目の終わり × トラック 8 の入り (204〜207 秒) | 0.349 | 0.199 | 0.224 |
| 濁りの指数: 2 回目の終わり × トラック 18 の入り (600〜607 秒) | 0.496 | 0.076 | |
| 声の全体: いちばん近い調 | 決まらない | D 短調 0.84 | G 長調 0.63、D 短調 0.62 |
| 曲の全体 (3 つの音の合計): 7 つの音の上 / 5 つの音の上 | 68% / 51% | 78% / 62% | |
| 曲の全体: いちばん近い調 | F 長調 0.71、D 短調 0.70 | D 短調 0.86 | D 短調 0.75 |

- 30 秒ごとの濁りの指数は、1 回目が 0.16・0.18・0.20・0.15・0.15、2 回目が 0.25・0.18・0.18・0.18。土台どうしは 0.271
- **濁りの指数の見えない所**。指数は、音の名前の重なりで量る。22 セント上がった 395 Hz は、G の名前の音として弱くしか数えられない (声の音の並びで、G が 9〜11% にしか見えない。390 Hz に置くと 23%)。それで、同じ節で、中心を 390.00 Hz に置いた声でも量った (右の列)。指数は、音の名前のぶつかりだけを見ていて、うなりは見ていない。うなりは、上の表
- 声だけの所は、どちらも ニ短調に読める (170〜202 秒 D 短調 0.86、524〜598 秒 D 短調 0.89)
- **調律を量り直した** (曲の音で。狙いは、土台の格子 = −8.84 セント):

| 所 | 395 Hz の声の版 (狙いから) | 重心 | まとまり |
|---|---|---|---|
| トラック 8 だけ (3:34〜3:58) | +0.2 セント | −0.3 | 0.77 |
| トラック 8 + トラック 18 (4:06〜6:16) | −0.8 | −2.4 | 0.47 |
| トラック 18 だけ (10:14〜11:28) | −3.8 | −4.7 | 0.27 |
| 声だけ (2:50〜3:22) | +0.0 | +3.3 | 0.70 |
| 声だけ (8:44〜9:58) | +0.0 | +1.1 | 0.81 |

- 土台だけの所は、6. の版と同じ値。395 Hz の近くの山の頂は **395.17 Hz** (20〜160 秒)、**395.08 Hz** (170〜202 秒)、**395.00 Hz** (410〜520 秒)。1 オクターヴ上は 790.02 Hz (声だけの所。410〜520 秒では、土台の 780.26 Hz の方が高い山)。土台の G3 の山の頂は 194.89 Hz、G4 は 390.02 Hz
- 残響の中の声: 伸びた音ごとの大きさのばらつきは 1.0 dB (−2.9〜+2.3 dB)。中心の音は −0.3 dB で、左へ 1.2 dB。左右の差のばらつきは 2.3〜2.6 dB (D4 は左へ 3.4〜4.0 dB、D5 は左へ 5 dB、F4 は右へ 2.4 dB、C5 は右へ 3 dB)
- 仕上げ: `fixed_peak` 1.966。mp4 の音は、平均 **−22.6 dB**、山 **−4.7 dB** (0:54)、いちばん大きい 1 秒 −16.4 dB (1:42)
- 声の 1 秒ごとの大きさは、中央 −24.8 dB と −25.1 dB。いちばん大きい 1 秒は −16.9 dB (1:42。F4 の上) と −17.0 dB (9:15。D4 の上)
- 初めの音 (13.5 秒) から終わりの音 (689.0 秒) までで、−45 dB より静かな 0.5 秒の窓は **0 個** (mp4 の音で量った)。いちばん静かな窓は −43.0 dB (10:06。2 回目の声の終わり)
- mp4: 11:51、28.00 MiB (映像 200k、音 128k)

**9. 580 Hz の音階の版 — L'aureola alta · 580 Hz** (tablet335_580Hz.mp4)

- 狙いは **−21.74 セント** (A4 = 440 Hz の格子から)。D5 が **580.00 Hz**。D は 72.5・145・290・580・1160 Hz、A4 は 434.51 Hz、鍵盤の 3 番目の G は 193.56 Hz
- **土台**は、テープの写しで調律を合わせる。**声**は写しではなく、作り直す:

| 音 | 移した量 | 長さ |
|---|---|---|
| トラック 18 | −31.24 セント | 149.119 → 151.834 秒 |
| トラック 8 | −21.94 セント | 249.289 → 252.469 秒 |
| 光輪の声 | 写しではない (580.00 Hz の音階の上に作り直した声) | 199.0 秒 |

- **声の作り直し**は、7. の版と同じ道具、同じ決め方。違うのは 3 つ:
  1. **調律**。音の高さの格子を、A4 = 434.5091 Hz に (`A4=434.5091`。D5 が 580.00 Hz になる)
  2. **高さ**。読んだ抑揚の全体を 20 半音上げて (`SPOSTA=20`)、A4・C5・D5・F5・G5・A5 の中から選ぶ (`NOTE=69,72,74,77,79,81`)。音の名前は、5. の版と同じ 5 つ (D・F・G・A・C)。中心の D5 を、下の A4・C5 と、上の F5・G5・A5 で囲む
  3. **中心の音**。引かなくても、580 Hz (D5) にいる時間は 53% と 60% になった。それで、8. の版の引き (`CASA`) は使わない。抑揚を上げる半音を 19・20・21 と替えて量ると、49% と 59%・53% と 60%・49% と 64%。**20** を取った
- 言葉と速さは、元のまま。光輪の重ね方 (5 度上と 1 オクターヴ上) も、そのまま。主の声が D5 (580.00 Hz) の時、上の 2 つは A5 (869.02 Hz) と D6 (1160.00 Hz)
- 声のつまみは **0.42**。曲の中 (残響込み) の声の、A 特性の重みを掛けた大きさを、6. の版の声にそろえた (同じ仕上げの大きさで比べて、8〜607 秒で −31.0 dB と −31.0 dB。重みなしでは −29.3 dB と −27.2 dB)
- **できた声の節**:

| | 1 回目 | 2 回目 |
|---|---|---|
| 音の数、長さの中央 | 47 個、2.69 秒 | 45 個、3.49 秒 |
| 音から音への幅: 隣の音 / 4〜5 半音 / 7 半音より広い | 65% / 35% / 0% | 80% / 20% / 0% |
| 音ごとの時間: A4 / C5 / D5 / F5 / G5 / A5 | 7% / 19% / **53%** / 18% / 2% / 1% | 8% / 14% / **60%** / 15% / 2% / 0% |
| D5 に来た回数、長さの中央、10 秒より長い回数 | 18 回、4.1 秒、4 回 | 21 回、4.4 秒、3 回 |
| 初めの音、終わりの音 | D5、D5 | F5、D5 |
| いちばん長い音 | D5 の 16.0 秒 (1:06〜1:22) | D5 の 18.5 秒 (9:13〜9:32) |
| 読んだ抑揚 (20 半音上げたあと) から動かした量 (平均) | 113 セント | 111 セント |
| ならした抑揚と節の相関 | 0.80 | 0.80 |
| 土台のいる時間 (声の大きさで重み) | 74% | 51% |

- **できた声を量った** (作った声の値は、1 回目 / 2 回目。元の声の値は、5. の表と同じもの):

| 量ったもの | 元の声 | 580 Hz の音階の声 |
|---|---|---|
| ニ短調の 7 つの音の上にある強さ | 58% | 78% / 77% |
| 5 つの音の上にある強さ | 42% | 69% / 70% |
| いちばん近い調 (型との相関) | 決まらない | D 短調 0.84 / D 短調 0.82 |
| 音の並びの、土台との相関 (トラック 18、トラック 8) | 0.10、0.29 | 0.66、0.45 / 0.54、0.37 |
| 調律の格子 (580 Hz の音階の格子からのずれ、まとまり) | 読めない (まとまり 0.03) | 0.0 セント、0.86 / 0.0 セント、0.87 |
| 伸びた音の高さ (スペクトルの山。3 声とも) | | 決めた高さから 0.3 セント以内 (34 個 / 39 個の音) |
| 音ごとの山の頂 (主の声) | | A4 434.51 Hz、C5 516.7 Hz、D5 **580.00 Hz** / **580.01 Hz** (579.91〜580.10)、F5 689.77 Hz、G5 774.2〜774.3 Hz、A5 869.08 Hz |
| 決めた高さにとどまるこま | | 98.2% / 98.2% |
| ざらつきの目安 (3. の表と同じ量り方) | 0.353 | 0.078 / 0.074 |
| 帯の強さ (300 Hz〜8 kHz の 5 帯) | −2.4・−10.0・−13.0・−23.2・−33.4 dB | −1.9・−5.7・−10.9・−21.5・−31.3 / −1.6・−6.4・−11.3・−21.6・−31.3 dB |
| 150〜300 Hz の強さ | 全体から −5.8 dB | −35.1 dB / −35.1 dB (300 Hz より下は、ほとんど無い) |
| 強さの動きの相関 (300 Hz〜4.8 kHz をまとめて) | | 0.93 / 0.93 (同じ量り方で、7. の版の声は 0.98、8. の版の声は 0.99) |
| 強さの動きの相関 (300 Hz〜4.8 kHz の 4 帯) | | 0.14・0.84・0.90・0.99 / 0.17・0.85・0.90・0.99 |
| 標本の飛び | | 0 個 |
| 大きさ | rms −24.1 dB、山 0.474 | rms −24.1 dB、山 0.523 / 0.505 |
| 作り直し | | 今の台本から土台の音を作り直して、空のフォルダで作って、同じ音 (md5 が同じ) |

- 300〜600 Hz の帯の相関が低い (0.14 と 0.17) のは、声の基音が、音によってこの帯を出入りするため。A4・C5・D5 (435〜580 Hz) では、基音がこの帯の中にある。F5・G5・A5 (690〜869 Hz) では、上の帯へ出る (量ると、この帯の強さは、D5 の時に声の全体から −2.8 dB、F5 の時に −26 dB)。元の声には、この帯にいつも倍音がある
- **曲の中で量り直した** (声と土台を別々に鳴らした音で。残響も入っている。元の声の値は、6. の版で量った):

| 量ったもの | 6. の版 (元の声) | 580 Hz の音階の版 |
|---|---|---|
| 濁りの指数: 1 回目の声 × トラック 18 (16〜166 秒) | 0.374 | **0.158** |
| 濁りの指数: 2 回目の声 × トラック 8 (408〜520 秒) | 0.378 | **0.121** |
| 濁りの指数: 1 回目の終わり × トラック 8 の入り (204〜207 秒) | 0.349 | 0.072 |
| 濁りの指数: 2 回目の終わり × トラック 18 の入り (600〜607 秒) | 0.496 | 0.167 |
| 声だけの所 (170〜202 秒): 7 つの音の上、近い調 | 58%、決まらない | 81%、D 短調 0.88 |
| 声だけの所 (524〜598 秒): 7 つの音の上、近い調 | 58%、決まらない | 80%、D 短調 0.86 |
| 曲の全体 (3 つの音の合計): 7 つの音の上 / 5 つの音の上 | 68% / 51% | 76% / 62% |
| 曲の全体: いちばん近い調 | F 長調 0.71、D 短調 0.70 | **D 短調 0.97**、F 長調 0.63 |

- 30 秒ごとの濁りの指数は、1 回目が 0.15・0.22・0.15・0.15・0.14、2 回目が 0.20・0.10・0.09・0.13。声と土台のぶつかりは、土台どうし (0.284) より小さい
- 声を調の音に置き直した 4 本 (5.・7.・8.・9.) の中で、濁りの指数がいちばん低い (5. の版は 0.171 と 0.146、7. の版は 0.168 と 0.189、8. の版は 0.170 と 0.188)。声が、土台の調の主音 D に、半分より長くいるため (5. の表: 声を D や F に置いたままの指数は 0.11〜0.19 で、A の 0.27 より低い)
- 声は D5 に半分より長くいて、2 回とも D5 で終わる。声だけの所も、曲の全体も、**ニ短調**に読める。土台と同じ調 (7. の版は、声が A4 に長くいて、A の短調に近く読めた)
- **調律を量り直した** (曲の音で。狙いは、D5 = 580.00 Hz の格子):

| 所 | 580 Hz の音階の版 (狙いから) | 重心 | まとまり |
|---|---|---|---|
| トラック 8 だけ (3:34〜3:58) | +0.8 セント | +0.1 | 0.75 |
| トラック 8 + トラック 18 (4:06〜6:16) | +0.0 | −2.4 | 0.46 |
| トラック 18 だけ (10:14〜11:28) | −1.5 | −5.2 | 0.28 |
| 声だけ (2:50〜3:22) | +0.0 | +0.1 | 0.79 |
| 声だけ (8:44〜9:58) | +0.0 | +0.2 | 0.84 |

- 580 Hz の近く (±30 セント) の山の頂は、声だけの所で **579.99 Hz** と **580.01 Hz**。声と土台の所で 580.03 Hz (20〜160 秒) と 579.99 Hz (410〜520 秒)
- トラック 8 だけの所 (土台の音だけ) で、D4 の近くの山の頂は 290.13 Hz (290.00 Hz から +0.8 セント)、D5 の近くは 579.42 Hz (−1.7 セント)、G3 の近くは 193.90 Hz (193.56 Hz から +3.1 セント)。残響の中では、山の形が 1〜3 セント動く (6. の「残響と調律」)
- 残響の中の声: 伸びた音ごとの大きさのばらつきは 1.6 dB と 1.5 dB。D5 は −1.6 dB と −1.5 dB、F5 は +1.1 dB と +1.6 dB。1 回だけ出る A5 (2:31 からの 1.7 秒) は +5.3 dB。その 1 秒の声の大きさは −23.9 dB で、声のいちばん大きい 1 秒より 5 dB 小さい。左右の差のばらつきは 1.3 dB と 1.4 dB (A4 は右へ 2.7 dB)
- 仕上げ: `fixed_peak` 1.787。土台だけを鳴らした音の山は 0.874 (6. の版は 0.893、7. の版は 1.024)。mp4 の音は、平均 **−22.6 dB**、山 **−4.3 dB** (4:48。土台だけの所)、いちばん大きい 1 秒 −16.7 dB (1:04)
- 声の 1 秒ごとの大きさは、中央 −26.8 dB と −27.0 dB。いちばん大きい 1 秒は −18.9 dB (1:42。C5 の上) と −18.6 dB (8:22。C5 の上)
- 初めの音 (13.5 秒) から終わりの音 (690.0 秒) までで、−45 dB より静かな 0.5 秒の窓は **0 個** (mp4 の音で量った)。いちばん静かな窓は −43.2 dB (10:06。2 回目の声の終わり)
- mp4: 11:51、28.03 MiB (映像 200k、音 128k)

**10. 楽器の調を移した版 — L'aureola concolore · la 437 Hz** (tablet335_concolore_437Hz.mp4)

- 調律は、7. の版と同じ **−11.84 セント** (4A = **437.00 Hz**。鍵盤の 3 番目の G は 194.66 Hz)。楽器 (2 つのトラック) の調を、ニ短調から、声の中心の A の **イ短調**に移す
- **楽器と声の差は、Bada のプログラムで出した** (`concolore335.bada`。`bada_gui_ide` の実行系で動かす)。出た数字:

| 出したもの | 値 |
|---|---|
| 楽器の調律 (G3 = 195.00 Hz) の 4A | 437.76020 Hz |
| 声の 4A | 437.00000 Hz |
| 調律の差 | −0.76020 Hz = −3.00901 セント |
| 声の調律の G3 | 194.66137 Hz (楽器の 195 Hz から −0.33863 Hz) |
| 調の差 (楽器の主音 D を、声の中心の A へ) | 上へ 7 半音、下へ 5 半音。近い方の **−5 半音** |
| トラック 18 のテープの量 | 半音 −5、調律 −21.34 セント (あわせて −521.34 セント) |
| トラック 8 のテープの量 | 半音 0、調律 −12.04 セント (tablet209 では半音 +5) |
| 鳴る長さ | トラック 18 は 201.49 秒、トラック 8 は 250.94 秒、トラック 18 の後半は 120.41 秒 |
| 段落の小節 | 52・63・116・166・200 (tablet209 の長さを入れると、52・60・100・150・176) |
| 合わせる前のうなり | 1.31545 秒に 1 回 (差 0.76020 Hz) |
| 擬似量子の回路の確率 (いちばん小さい時) | 合わせる前 0.00000、合わせた後 1.00000 |
| 調の色 (主音の位相) の確率 | 合わせる前 0.06699、合わせた後 1.00000 |
| 台帳に書いた記録 | 42 個 (測った確率 36 個、計算の結果 6 個) |

- 擬似量子の回路は、1 量子ビットに H、位相 (Rz)、H を掛けて測るもの。|0⟩ の確率は cos²(位相 ÷ 2)。位相に「2π × Hz の差 × 秒」を入れると、同じ大きさの 2 つの音を重ねた時の、うなりの強さと同じ式になる。合わせる前 (差 0.76 Hz) は、1.32 秒に 1 回、確率が 0 に落ちる (2 つの音が打ち消す時)。合わせた後 (差 0) は、1 のまま
- 「調の色」は、主音の差を、半音 1 つ = 円の 12 分の 1 の位相として、同じ回路に入れたもの。D と A (7 半音) で 0.067、同じ主音で 1
- **擬似量子の実行系は、ふつうの計算機の上で動くシミュレータ** (量子ビットの状態を、数の並びとして計算する)。出る数字は、ふつうの計算と同じ値。台本が、Python の計算と比べて確かめる (違えば止まる)。回路は、差が無くなったことの確かめに使っただけで、音には何もしない。音は、これまでの版と同じ道具で作った
- 台本 (`NOTA=LA437`) は、Bada のプログラムを動かして、出た数字を読む。段落の小節と、鳴らす時の半音は、Bada の数字を使う。node が要る
- **土台**は、7. の版と同じ写し (4A = 437.00 Hz の調律) を、鳴らす時の半音を替えて使う。テープなので、高さと一緒に速さも変わる:

| 音 | tablet209 の形から移した量 | 鳴る長さ |
|---|---|---|
| トラック 18 | 4 度 (5 半音) と 21.34 セント下げる (速さは 0.740 倍) | 149.1 → 201.49 秒 |
| トラック 8 | 4 度上げるのをやめて、12.04 セント下げる (録音の高さ。tablet209 で鳴っていた速さの 0.744 倍) | 186.7 → 250.94 秒 |
| 光輪の声 | 写しではない (437.00 Hz を中心に、イ短調の音に作り直した声) | 199.0 秒 |

- 量ると、移した楽器は、どの所も **イ短調**に読める (型との相関は、トラック 18 が 0.81 と 0.78、トラック 8 が 0.75 と 0.73)
- **曲の形**。並びは tablet209 のまま。楽器がゆっくりになった分、段落の小節を置き直した (Bada のプログラムが、鳴る長さから決める):

| | tablet209 の形 (176 小節。録音の長さのまま) | 10. の版 (200 小節) |
|---|---|---|
| 光輪の声 (1 回目) | 8〜206.5 秒 | 8〜206.5 秒 |
| トラック 18 (全部) | 16〜165 秒 | 16〜217 秒 |
| トラック 8 (全部) | 204〜391 秒 | 204〜455 秒 |
| トラック 18 (2 回目) | 240〜389 秒 (60 小節目) | 252〜453 秒 (63 小節目) |
| トラック 8 の続き | 372〜520 秒 | 436〜622 秒 |
| 光輪の声 (2 回目) | 408〜606.5 秒 (102 小節目) | 472〜670.5 秒 (118 小節目) |
| トラック 18 の後半 | 600〜697 秒 | 664〜792 秒 |
| 段落 II・III・IV の頭 | 52・100・150 小節 | 52・116・166 小節 |

- 小節の決め方 (tablet209 の小節から、私が読み取った決まり。tablet209 の長さを入れると、tablet209 の小節がそのまま出る):
  1. II の頭は 52 小節 (声の 1 回目が終わる所)。トラック 8 は、その 4 拍前から
  2. トラック 18 の 2 回目は、トラック 8 と一緒に終わるように入れる (トラック 8 の終わりからトラック 18 の長さを引いて、小節に切り下げる)
  3. III の頭は、トラック 8 が終わって 8 秒より後の、初めの小節。声の 2 回目は、その 2 小節あとから
  4. IV の頭は、III の頭の 50 小節あと (声の 2 回目が終わる所)
  5. 全体は、トラック 18 の後半が終わって 4 秒より後の、初めの小節
- 早入り (36 拍と 8 拍) と、つまみ (0.5・0.45・0.4) は、tablet209 の形のまま。トラック 18 が長くなって、声の 1 回目の全部に重なる (tablet209 の形では、声の終わりの 40 秒は声だけ)。長く声だけになるのは、2 回目の終わりの 42 秒 (10:22〜11:04)
- **声の作り直し**は、7. の版と同じ道具、同じ決め方。違うのは 4 つ:
  1. **音**。E4・G4・A4・C5・D5・E5 の中から選ぶ (`NOTE=64,67,69,72,74,76`)。音の名前は、7. の版の 5 つ (D・F・G・A・C) を、楽器と同じだけ移した 5 つ (A・C・D・E・G)。高さは、437 Hz のまわりのまま。中心の A4 を、下の E4・G4 と、上の C5・D5・E5 で囲む
  2. **主和音**。土台のいない所で、土台の代わりに置く和音を、イ短調の主和音 (A・C・E) に (`TONICA=9:1,0:0.7,4:0.7`)
  3. **中心の音**。引かずに作ると、437 Hz (A4) にいる時間は 38% と 54%。1 回目だけ、A4 へ軽く引いた (`CASA=69:3`。47% になる)。重さ 3・5・8 で量ると、1 回目は 47%・54%・62%、2 回目は 64%・72%・79%。2 回目は、引かない
  4. **土台**。節は、イ短調に移した楽器の音に合わせて選ぶ。2 回目は、曲の 472 秒から
- 抑揚を上げる半音は、7. の版と同じ **15** (`SPOSTA=15`)。14・15・16 と替えて量ると、A4 にいる時間は 37% と 46%・38% と 54%・38% と 56%
- 言葉と速さは、元のまま。光輪の重ね方 (5 度上と 1 オクターヴ上) も、そのまま。主の声が A4 (437.00 Hz) の時、上の 2 つは E5 (654.76 Hz) と A5 (874.00 Hz)
- 声のつまみは **0.45** (7. の版と同じ)。曲の中 (残響込み) の声の、A 特性の重みを掛けた大きさは、同じ仕上げの大きさで比べて、7. の版の声の −29.7 dB に対して、−30.0 dB と −29.6 dB。楽器は、4 度低くなった分、A 特性では 1.3 dB 小さく量れる (重みなしでは同じ)
- **できた声の節**:

| | 1 回目 | 2 回目 |
|---|---|---|
| 音の数、長さの中央 | 50 個、2.67 秒 | 45 個、2.97 秒 |
| 音から音への幅: 隣の音 / 4〜5 半音 / 7 半音より広い | 63% / 31% / 6% | 80% / 16% / 5% |
| 音ごとの時間: E4 / G4 / A4 / C5 / D5 / E5 | 9% / 21% / **47%** / 15% / 6% / 1% | 7% / 22% / **54%** / 15% / 2% / 0% |
| A4 に来た回数、長さの中央、10 秒より長い回数 | 18 回、4.4 秒、2 回 | 19 回、4.3 秒、2 回 |
| 初めの音、終わりの音 | A4、A4 | C5、A4 |
| いちばん長い音 | A4 の 12.9 秒 (0:13〜0:26) | A4 の 18.6 秒 (10:17〜10:35) |
| 読んだ抑揚 (15 半音上げたあと) から動かした量 (平均) | 123 セント | 117 セント |
| ならした抑揚と節の相関 | 0.79 | 0.78 |
| 土台のいる時間 (声の大きさで重み) | 98% | 67% |

- 7 半音より広い幅は、5 度か短 6 度。1 回目に 3 つ (1:30 の E4→C5、2:33 の D5→G4、3:00 の A4→E5)、2 回目に 2 つ (9:20 と 9:35 の D5→G4)
- **できた声を量った** (作った声の値は、1 回目 / 2 回目):

| 量ったもの | 元の声 | 437 Hz の イ短調の声 |
|---|---|---|
| イ短調の 7 つの音の上にある強さ | 58% | 80% / 81% |
| 5 つの音の上にある強さ | 41% | 72% / 73% |
| いちばん近い調 (型との相関) | 決まらない (いちばん高い調で 0.26) | A 短調 0.84 / A 短調 0.85 |
| 調律の格子 (437 Hz の音階の格子からのずれ、まとまり) | 読めない (まとまり 0.03) | 0.0 セント、0.89 / 0.0 セント、0.90 |
| 伸びた音の高さ (スペクトルの山。3 声とも) | | 決めた高さから 0.4 セント以内 (40 個 / 37 個の音) |
| 音ごとの山の頂 (主の声) | | E4 327.38 Hz、G4 389.33 Hz、A4 **437.00 Hz** / **437.00 Hz** (436.95〜437.06)、C5 519.67 Hz、D5 583.34 Hz、E5 654.88 Hz |
| 決めた高さにとどまるこま | | 98.0% / 98.2% |
| ざらつきの目安 (3. の表と同じ量り方) | 0.353 | 0.067 / 0.065 |
| 帯の強さ (300 Hz〜8 kHz の 5 帯) | −2.4・−10.0・−13.0・−23.2・−33.4 dB | −1.5・−6.4・−12.0・−22.6・−32.8 / −1.5・−6.6・−11.9・−22.7・−32.9 dB |
| 150〜300 Hz の強さ | 全体から −5.8 dB | −34.3 dB / −34.4 dB (300 Hz より下は、ほとんど無い) |
| 強さの動きの相関 (300 Hz〜4.8 kHz をまとめて) | | 0.99 / 0.99 (同じ道具で量り直すと、7. の版の声は 0.99、9. の版の声は 0.93。9. の表には、7. の版の声を 0.98 と書いた) |
| 強さの動きの相関 (300 Hz〜4.8 kHz の 4 帯) | | 0.88・0.88・0.94・0.98 / 0.98・0.88・0.93・0.98 |
| 標本の飛び | | 0 個 |
| 大きさ | rms −24.1 dB、山 0.474 | rms −24.1 dB、山 0.444 / 0.476 |
| 作り直し | | 今の台本から土台の音を作り直して、空のフォルダで作って、同じ音 (md5 が同じ) |

- **曲の中で量り直した** (声と楽器を別々に鳴らした音で。残響も入っている。前の版の声は、その版の曲の中の声の音を、この版の楽器の上に置いて量った。1 回目は同じ時刻、2 回目は 408 秒からのものを 472 秒からに移して):

| 量ったもの | 元の声 (6. の版) | 7. の版の声 (ニ短調の音) | 10. の版の声 (イ短調の音) |
|---|---|---|---|
| 濁りの指数: 1 回目の声 × トラック 18 (16〜204 秒) | 0.367 | 0.240 | **0.141** |
| 濁りの指数: 2 回目の声 × トラック 8 の続き (472〜620 秒) | 0.346 | 0.156 | **0.118** |
| 濁りの指数: 1 回目の終わり × トラック 8 の入り (204〜207 秒) | 0.342 | 0.153 | 0.102 |
| 濁りの指数: 2 回目の終わり × トラック 18 の入り (664〜670 秒) | 0.289 | 0.268 | 0.267 |
| 濁りの指数: 声 × 2 つのトラック (全体) | 0.359 | 0.207 | 0.132 |
| 音の並びの、楽器との相関 (トラック 18、トラック 8 の続き) | 0.29、−0.14 | 0.63、0.36 | 0.67、0.35 |

- 30 秒ごとの濁りの指数は、1 回目が 0.13・0.14・0.18・0.15・0.10・0.15・0.07、2 回目が 0.19・0.09・0.10・0.11・0.14。声と楽器のぶつかりは、楽器どうし (0.268) より小さい
- 声を調の音に置き直した 5 本 (5.・7.・8.・9.・10.) の中で、1 回目も 2 回目も、指数がいちばん低い (9. の版は 0.158 と 0.121。量る窓は、曲の形に合わせて違う)。7. の版の声のまま (ニ短調の音) を、移した楽器の上に置くと、0.240 と 0.156 になる
- 2 回目の終わりのつなぎ目 (664〜670 秒) の指数は 0.267 で、声を替えても変わらない。声が A4 を伸ばして消えていく間に、トラック 18 の後半が、E・G#・B の和音 (イ短調の属和音) で入ってくる。A と G# を、半音のぶつかりと数えている。その間、トラック 18 は入り始めで、声より 16〜32 dB 小さい (664.5〜669 秒)
- 声は A4 に半分ほどの時間いて、2 回とも A4 で終わる。声も、楽器も、曲の全体も、**イ短調**に読める:

| 量ったもの (曲の音で) | 値 |
|---|---|
| 声 (1 回目 / 2 回目): イ短調の 7 つの音の上、5 つの音の上、近い調 | 83%、76%、A 短調 0.81 / 84%、78%、A 短調 0.79 |
| トラック 18: 7 つの音の上、近い調 | 71%、A 短調 0.81 (後半は 0.78) |
| トラック 8: 7 つの音の上、近い調 | 78%、A 短調 0.75 (続きは 0.73) |
| 曲の全体 (3 つの音の合計): 7 つの音の上 / 5 つの音の上 | 77% / 62% |
| 曲の全体: いちばん近い調 | **A 短調 0.93**、A 長調 0.65 |
| 段落ごとのいちばん近い調 (I・II・III・IV) | A 短調 0.90・0.81・0.89・0.85 |

- **調律を量り直した** (曲の音で。狙いは、4A = 437.00 Hz の格子):

| 所 | 10. の版 (狙いから) | 重心 | まとまり |
|---|---|---|---|
| 声だけを鳴らした音 (1 回目) | +0.0 セント | −0.0 | 0.87 |
| 声だけを鳴らした音 (2 回目) | +0.0 | +0.0 | 0.90 |
| トラック 8 だけを鳴らした音 (全部) | −0.2 | −2.0 | 0.69 |
| トラック 18 だけを鳴らした音 (全部) | −3.0 | −3.2 | 0.27 |
| トラック 8 + トラック 18 (4:18〜7:10) | −0.5 | −2.4 | 0.46 |
| 声 + トラック 18 (0:22〜3:20) | −0.2 | −1.3 | 0.49 |
| 声 + トラック 8 の続き (7:58〜10:12) | +0.0 | −1.5 | 0.79 |

- 437 Hz の近く (±30 セント) の山の頂は、声だけで **436.97 Hz** (2 回とも。437.00 Hz から −0.1 セント)。声と楽器の所で 437.04 Hz (22〜200 秒) と 436.97 Hz (478〜612 秒)。トラック 8 だけの所 (218〜252 秒) でも 436.97 Hz。1 オクターヴ下は 218.61 Hz (218.50 Hz から +0.9 セント)
- トラック 18 だけの所では、A3 の近くの山の頂は 218.07 Hz (−3.4 セント)。A4 の近くは、山が定まらない (重心 +2.9 セント、頂は 443.0 Hz)。トラック 18 は、高さが揺れている録音 (まとまり 0.27)
- 残響の中の声: 伸びた音ごとの大きさのばらつきは 1.9 dB と 1.9 dB。A4 は +1.6 dB と +1.6 dB、G4 は −2.4 dB と −2.1 dB、C5 は −1.6 dB と −2.3 dB。左右の差のばらつきは 0.8 dB と 1.0 dB (A4 は右へ 2.4〜2.7 dB)
- 仕上げ: `fixed_peak` 2.008。土台だけを鳴らした音の山は 1.027 (7. の版は 1.024)。mp4 の音は、平均 **−22.6 dB**、山 **−4.0 dB** (5:52。楽器だけの所)、いちばん大きい 1 秒 −16.4 dB (1:42)
- 段落ごとの大きさは、I が −21.4 dB、II が −22.2 dB、III が −22.2 dB、IV (トラック 18 だけ) が −26.9 dB
- 声の 1 秒ごとの大きさは、中央 −24.8 dB と −24.6 dB。いちばん大きい 1 秒は −17.0 dB (1:42。A4 の上) と −18.0 dB (10:23。A4 の上)
- 初めの音 (13.5 秒) から終わりの音 (779.5 秒) までで、−45 dB より静かな 0.5 秒の窓は **0 個** (mp4 の音で量った)。いちばん静かな窓は −43.3 dB (12:19。トラック 18 の後半の中)。2 回目の声の終わり (11:09) は −42.9 dB
- 終わりの音のあと、動画の終わりまで 27.5 秒 (トラック 18 の消えていく終わりと、残響)。9. の版では 21 秒
- mp4: 13:27、28.52 MiB (映像 164k、音 128k)

**11. 2 つの調律を両方保った版 — L'aureola relativa · 195 / 437 Hz** (tablet335_relativa_195_437Hz.mp4)

- 形は 10. の版のまま (楽器は イ短調、200 小節、声は 10. の版と同じ声)。違うのは、楽器の調律だけ。10. の版は、楽器を声の格子 (4A = 437.00 Hz) に合わせたので、楽器の G3 は 194.66 Hz に動いていた。11. の版は、楽器を **G3 = 195.00 Hz** の格子に戻す (4A は 437.76 Hz)。声は **4A = 437.00 Hz** の格子のまま。2 つの数字を、どちらも動かさない
- **2 つの格子と、互いの差は、Bada のプログラムで出した** (`relativa335.bada`。`bada_gui_ide` の実行系で動かす)。出た数字:

| 出したもの | 値 |
|---|---|
| 楽器の格子 | G3 195.00000 Hz、4A 437.76020 Hz (440 Hz の調律から −8.83528 セント) |
| 声の格子 | G3 194.66137 Hz、4A 437.00000 Hz (440 Hz の調律から −11.84429 セント) |
| 声から見た楽器 | +3.00901 セント (比 1.00173959)。4A で +0.76020 Hz、G3 で +0.33863 Hz |
| 楽器から見た声 | −3.00901 セント (同じ大きさで、向きが逆) |
| 調の差 (楽器の主音 D を、声の中心の A へ) | −5 半音 (10. の版と同じ) |
| トラック 18 のテープの量 | 半音 −5、調律 −18.34 セント (あわせて −518.34 セント) |
| トラック 8 のテープの量 | 半音 0、調律 −9.04 セント |
| 鳴る長さ | トラック 18 は 201.14 秒、トラック 8 は 250.50 秒、トラック 18 の後半は 120.20 秒 |
| 段落の小節 | 52・63・116・166・200 (10. の版と同じ。tablet209 の長さを入れると、52・60・100・150・176) |
| 声の音と、楽器の同じ名前の音の差 | E4 0.57 Hz、G4 0.68 Hz、A4 **0.76 Hz**、C5 0.90 Hz、D5 1.01 Hz、E5 1.14 Hz |
| A4 のうなり (計算) | 1.31545 秒に 1 回 |
| 擬似量子の回路 (a): H だけ | 2 つの状態の確率は 0.50000 と 0.50000 |
| 擬似量子の回路 (b): H・位相・H | うなり 1 回を 16 に分けて測ると、確率は 1.000・0.962・0.854・0.691・0.500・0.309・0.146・0.038・0 と下がって、同じ道を 1.000 に戻る (平均 0.50000)。差が 0 なら、1.00000 のまま |
| 台帳に書いた記録 | 25 個 (測った確率 19 個、計算の結果 6 個) |

- 「声の相対論」は、互いから見た差として出した。Hz の差は、音の高さで変わる (G3 で 0.34 Hz、4A で 0.76 Hz)。比とセントは、どの音でも同じ (1.00174 倍、3.01 セント)。どちらを基準にしても、大きさは同じで、向きが逆になる
- 回路 (a) は、1 量子ビットに H を掛けて測るもの。2 つの状態を、同じ重さで持つ (0.5 と 0.5)。「どちらも取る」を、絵にしたもの。2 つの状態に、楽器の格子と声の格子の名前を付けただけで、音の計算には使っていない
- 回路 (b) は、10. の版と同じ回路。|0⟩ の確率は cos²(位相 ÷ 2) で、同じ強さの 2 つの音を重ねた時の、うなりの強さと同じ式。10. の版は、差をなくして、1 のままにした。11. の版は、差を残すので、1.32 秒に 1 回、1 から 0 へ下がって戻る
- **擬似量子の実行系は、ふつうの計算機の上で動くシミュレータ**。出る数字は、ふつうの計算と同じ値 (33 個の値を、Python の別の計算と比べて、同じ)。回路は、計算の確かめに使っただけで、音には何もしない。回路 (b) の「0 まで下がる」は、同じ強さの 2 つの音の場合の式。曲の中の揺れは、下に量ったとおり、もっと不規則
- 台本 (`NOTA=G195LA437`) は、Bada のプログラムを動かして、出た数字を読む。段落の小節と、鳴らす時の半音は、Bada の数字を使う。テープの量と 2 つの格子は、自分の計算と比べる (違えば止まる)。node が要る
- Bada のプログラムを書く時の決まり (2 つ、プログラムの中にも書いた): 行の頭が `[` の文は、前の行の式の添字として読まれるので、配列はいちど名前に結んでから使う。配列は `+` でつなげない (数の足し算になる) ので、先に長さを決めて置いて、添字に `=` で書き込む
- **土台**は、6. の版と同じ写し (G3 = 195.00 Hz の調律) を、10. の版と同じ半音で鳴らす:

| 音 | tablet209 の形から移した量 | 鳴る長さ | 10. の版との違い |
|---|---|---|---|
| トラック 18 | 4 度 (5 半音) と 18.34 セント下げる (速さは 0.741 倍) | 149.1 → 201.14 秒 | 3.00 セント高く、0.17% 速い |
| トラック 8 | 4 度上げるのをやめて、9.04 セント下げる (録音の高さ) | 186.7 → 250.50 秒 | 3.00 セント高く、0.17% 速い |
| 光輪の声 | 10. の版と同じ 2 つの声 (437.00 Hz を中心に、イ短調の音) | 199.0 秒 | 同じファイル (md5 が同じ) |

- 写しの長さの比から量ると、11. の版の楽器は、10. の版より **3.000 セント**高い (2 つのトラックとも。テープの量を 0.01 セントに丸めるので、計算の 3.009 セントとは 0.009 セント違う)
- **曲の形**は、10. の版と同じ小節。楽器が 0.17% 速い分、トラックの終わりが少し早い:

| | 10. の版 | 11. の版 |
|---|---|---|
| 光輪の声 (1 回目) | 8〜206.5 秒 | 8〜206.5 秒 |
| トラック 18 (全部) | 16〜217.5 秒 | 16〜217.1 秒 |
| トラック 8 (全部) | 204〜454.9 秒 | 204〜454.5 秒 |
| トラック 18 (2 回目。63 小節目) | 252〜453.5 秒 | 252〜453.1 秒 |
| トラック 8 の続き | 436〜622.2 秒 | 436〜622.0 秒 |
| 光輪の声 (2 回目。118 小節目) | 472〜670.5 秒 | 472〜670.5 秒 |
| トラック 18 の後半 | 664〜792.4 秒 | 664〜792.2 秒 |

- **声**は、作り直していない。10. の版の 2 つの声のファイルを、そのまま使った (md5 が同じ。声だけを鳴らした音は、10. の版と 16 ビットの 2 目盛り以内で同じ)。声の節、音ごとの時間、声を量った値は、10. の表のまま
- この声は、10. の版の楽器に合わせて節を選んだ声。11. の版の楽器は 0.17% 速いので、声の終わりの頃には、選んだ時の楽器と 0.3 秒ほどずれる。量ると、濁りの指数は変わらない (下の表)
- **調律を量った** (声と楽器を別々に鳴らした音で。残響も入っている):

| 所 | 楽器の格子 (G3 = 195.00 Hz) から | 声の格子 (4A = 437.00 Hz) から | まとまり |
|---|---|---|---|
| 声だけ (1 回目 / 2 回目) | | **+0.0** / **+0.0** セント | 0.87 / 0.90 |
| トラック 8 (全部) | **+0.0** セント (重心 −1.9) | +3.0 セント (重心 +1.1) | 0.69 |
| トラック 8 の続き (472〜620 秒) | +0.0 (重心 −1.8) | | 0.69 |
| トラック 18 (全部) | −5.5 (重心 −2.9) | −2.5 (重心 +0.1) | 0.27 |
| トラック 18 の後半 (676〜780 秒) | −6.5 (重心 −5.6) | | 0.32 |
| トラック 8 + トラック 18 (258〜430 秒) | −0.2 (重心 −2.4) | | 0.47 |
| 声 + トラック 18 (0:22〜3:20) | | +0.0 (重心 +0.1) | 0.49 |
| 声 + トラック 8 の続き (7:58〜10:12) | | +0.8 (重心 +0.5) | 0.79 |

- トラック 8 は、楽器の格子の上にある (+0.0 セント)。声の格子から量ると、3.0 セント高い。声は、声の格子の上にある。2 つの調律は、曲の中に、両方とも残っている
- トラック 18 は、高さが揺れている録音で、読みが定まらない (まとまり 0.27。10. の版でも、狙いから −3.0 セントと読めた)。3 セントの違いは、この読みの揺れより小さい
- **山の頂を量った** (狙いの ±30 セントの中。トラック 8 の写しは、写しの高さのまま鳴るので、写しそのものを量った。残響を掛ける前の音):

| 音 | 狙い | 11. の版の写し | 10. の版の写し | 2 つの比 |
|---|---|---|---|---|
| G4 | 390.00 Hz | **389.99 Hz** (−0.0 セント) | 389.30 Hz | 3.07 セント |
| G3 | 195.00 Hz | 195.23 Hz (+2.0 セント) | 194.89 Hz | 3.02 セント |
| A4 | 437.76 Hz | 437.46 Hz (−1.2 セント) | 436.70 Hz | 3.01 セント |

- トラック 8 の G4 の山の頂は 389.99 Hz (195.00 Hz の 2 倍から 0.01 Hz)。G3 の山の頂は 195.23 Hz で、狙いより 2.0 セント高い (10. の版の写しでも、G3 の山の頂は、その格子より 2.1 セント高い)。残響を掛けた音 (204〜455 秒) では、G4 が 390.04 Hz、G3 が 195.29 Hz
- 声だけを鳴らした音で、437 Hz の近くの山の頂は **436.97 Hz** (2 回とも)。声と楽器の重なった所では 437.04 Hz (22〜200 秒) と 437.06 Hz (478〜612 秒)。声の方が大きいので、山の頂は声の高さに出る
- トラック 8 の A4 の山の頂は、写しの全体で 437.46 Hz、続きの所 (472〜620 秒。残響込み) で 437.77 Hz。量る窓で 0.3 Hz ほど動く
- トラック 18 は、鳴らした音 (16〜217 秒) で、G3 の近くの山の頂が 194.05 Hz (−8.4 セント。重心は −2.2 セント)。山が定まらない
- **うなりを量った**。声の 3 秒より長く伸びた音のうち、楽器と重なっている 33 個ごとに、その音の高さの帯 (±60 セント) で、楽器の音が声の音より何 Hz 高く回っているかを量った (帯の中の楽器の音 × 声の音の共役が回る速さ。左右を別に量る)。10. の版と、同じ声の同じ音で比べる:

| 量ったもの | 10. の版 | 11. の版 |
|---|---|---|
| 2 回目の声 × トラック 8 の続き (17 個、97 秒): 楽器の音 − 声の音 (まとまりのある所の中央) | −0.12 Hz | **+0.51 Hz** |
| 同じ音どうしの差 (11. − 10.) | | +0.75 Hz = **+2.98 セント** (4 分位 +2.51〜+4.05。計算は 3.01 セント) |
| そのうち A4 の音 (8 個、41 秒) | −0.11 Hz | +0.47 Hz |
| 声の帯の強さが、楽器が加わって上下する幅 (中央) | 7.3 dB | 6.0 dB |
| その上下のうち、0.3 Hz より速い分 | 6.1 dB | 6.0 dB |
| 帯の中の楽器の大きさ (声から) | −10.4 dB | −10.8 dB |
| 1 回目の声 × トラック 18 (16 個、99 秒): 楽器の音 − 声の音 (時間の重みの中央) | +0.66 Hz | +1.22 Hz |
| まとまりのある所 | 時間の 3% だけ | 時間の 3% だけ |
| 声の帯の強さが上下する幅 (中央) | 13.1 dB | 14.1 dB |
| 帯の中の楽器の大きさ (声から) | −0.7 dB | −0.9 dB |

- トラック 8 の上では、楽器の音が、10. の版より 2.98 セント高く回っている。計算の 3.01 セントのとおり
- 声の伸びた音の下で、トラック 8 の音は、声より 0.5 Hz ほど高い (2 秒に 1 回の速さで、声とずれていく)。計算の 0.76 Hz (1.3 秒に 1 回) より遅い。トラック 8 の音が、自分の格子より少し低い所にあるため (10. の版でも、声より 0.12 Hz 低かった)
- **声の帯の強さの上下の幅は、10. の版と変わらない** (6.0 dB と 7.3 dB)。楽器の音は、立ち上がって消えていく音で、10. の版でも、声と重なる強さは同じだけ上下していた。11. の版で、揺れが増えたとは量れなかった。違うのは、回る向きと速さ
- トラック 18 の上では、どちらの版でも、楽器の音と声の音のずれ方が定まらない (まとまりのある所は、時間の 3%)。3 セントの違いは、読めなかった
- **濁りの指数** (10. の表と同じ量り方):

| 量ったもの | 10. の版 | 11. の版 |
|---|---|---|
| 1 回目の声 × トラック 18 (16〜204 秒) | 0.141 | **0.138** |
| 2 回目の声 × トラック 8 の続き (472〜620 秒) | 0.118 | **0.116** |
| 1 回目の終わり × トラック 8 の入り (204〜207 秒) | 0.102 | 0.078 |
| 2 回目の終わり × トラック 18 の入り (664〜670 秒) | 0.267 | 0.195 |
| 声 × 2 つのトラック (全体) | 0.132 | 0.129 |
| トラック 18 × トラック 8 (258〜430 秒) | 0.268 | 0.272 |
| 音の並びの、楽器との相関 (トラック 18、トラック 8 の続き) | 0.67、0.35 | 0.67、0.33 |

- 11. の版の値は、楽器の格子で量った。声の格子で量ると、0.136 と 0.115。指数は、音の名前の重なりを見る物差しで、3 セントの違いと、うなりは見ない
- 短い窓 (204〜207 秒、664〜670 秒) の値は、10. の版と違って出る。664〜670 秒のトラック 18 の音の並びを量ると、どちらの版もほぼ同じ (E が 3 割、G# が 1 割 5 分、B と D# が 1 割)。この窓のトラック 18 は、入り始めで −46 dB より小さい。短くて静かな窓では、指数の読みが安定しない
- 曲の全体のいちばん近い調は **A 短調 0.93** (7 つの音の上 77%、5 つの音の上 62%)。段落ごとは 0.91・0.80・0.90・0.84。トラック 18 は 0.84 (2 回目 0.83、後半 0.78)、トラック 8 は 0.74 (続きも 0.74)
- 仕上げ: `fixed_peak` 2.008、声のつまみ 0.45 (どちらも 10. の版と同じ)。土台だけを鳴らした音の山は 0.875 (10. の版は 1.027。楽器が 0.17% 速い分、2 つのトラックの重なり方が少しずれて、山の所が替わる)。mp4 の音は、平均 **−22.6 dB**、山 **−5.4 dB** (4:59。楽器だけの所)、いちばん大きい 1 秒 −16.6 dB (1:42)
- 段落ごとの大きさは、I が −21.4 dB、II が −22.2 dB、III が −22.2 dB、IV (トラック 18 だけ) が −26.7 dB
- 初めの音 (13.5 秒) から終わりの音 (779.5 秒) までで、−45 dB より静かな 0.5 秒の窓は **0 個** (mp4 の音で量った)。いちばん静かな窓は −42.8 dB (11:09 の 2 回目の声の終わりと、12:19 のトラック 18 の後半の中)
- 終わりの音のあと、動画の終わりまで 27.5 秒
- mp4: 13:27、28.48 MiB (映像 164k、音 128k)

**12. 初めを声だけにした版 — L'aureola lirica · la 437 Hz** (tablet335_lirica_437Hz.mp4)

- 調律、調、声、トラックの写しは、10. の版と同じ (声も楽器も 4A = 437.00 Hz の格子。楽器は イ短調、200 小節。声は、10. の版の 2 つの声を、そのまま使う)。段落の小節と、鳴らす時の半音は、10. の版と同じ Bada のプログラム (`concolore335.bada`) の数字。違うのは、曲の初めだけ
- **10. の版で、声だけで鳴っている所を量った** (声の段と、土台の段を、別に鳴らして):

| 所 | 声 | 楽器 (2 つのトラック) | 曲の音 |
|---|---|---|---|
| 13.5〜16 秒 (声の入り) | −32.2 dB | 無い | −32.2 dB |
| 16〜60 秒 | −28.5 dB | −24.0 dB | −22.7 dB |
| 622〜664 秒 (終わり近く) | **−21.7 dB** | **無い** (−93.7 dB) | −21.7 dB |

- 10. の版で、声が楽器なしで鳴るのは、初めの 2.5 秒と、終わり近くの 42 秒 (トラック 8 の続きが終わってから、トラック 18 の後半が入るまで。tablet209 の形のまま)。「声が捨てていて、オペラの声が良く」は、この 42 秒のこと、と読んだ
- 初めの 1 分の声は、終わり近くの声より 7 dB 小さい (話し始めの、静かな声)。10. の版では、声が鳴り始めて 2.5 秒で、トラック 18 が入り始めていた
- **12. の版の初めの作り** (`compose_tablet335.py` の `APRI_T`・`APRI_F`・`APRI_X`・`APRI_V`):
  - トラック 18 の 1 回目は、**60 秒**から入り始めて、**72 秒**で元の大きさになる (12 秒かけて、まっすぐに大きくなる)。入ってからは、10. の版と同じ時刻に、同じ所が鳴る。録音の頭の 32.6 秒 (曲の 16〜60 秒の分) は、1 回目だけ、鳴らさない (2 回目は、頭から全部鳴る)
  - 声だけの所は、声を **2 倍の大きさ** (+6.0 dB) で始める。同じ声を、同じ時刻にもう 1 本重ねて、**40 秒**から 72 秒にかけて、重ねた分を消す (声は、10. の版の大きさに戻る)
  - 2 倍のまま 60 秒まで行く形も、鳴らして量った。54 秒の 1 秒が −15.1 dB になって、曲の中でいちばん大きくなった (声は、48 秒のあたりから、自分で大きくなる)。それで、40 秒から戻す形にした
- **初めの大きさ** (mp4 の音):

| 所 | 鳴っている音 | 大きさ |
|---|---|---|
| 13.5〜26 秒 | 声だけ (長い A4) | −22.7 dB |
| 26〜37.5 秒 | 声だけ (長い G4) | −26.5 dB |
| 37.5〜48 秒 | 声だけ | −23.5 dB |
| 48〜60 秒 | 声だけ | −22.0 dB |
| 13.5〜60 秒 (声だけの全体) | 声だけ | **−23.4 dB** |
| 60〜72 秒 | 声と、入ってくるトラック 18 | −22.7 dB |
| 72〜110 秒 | 声とトラック 18 | −20.6 dB |
| 622〜664 秒 (終わり近く) | 声だけ | −21.6 dB |

- 声だけの初めの、いちばん大きい 1 秒は −17.2 dB (54 秒)。終わり近くの声だけの所は −18.0 dB、曲の全体は −16.3 dB (1:42)。声だけの初めの、いちばん静かな 0.5 秒の窓は −30.3 dB (31.5 秒)
- **確かめ** (段を別に鳴らして、10. の版の段と比べた。仕上げの倍の違い 0.08 dB は、割ってある):

| 段 | 10. の版と比べて |
|---|---|
| 声 (1 回目) | 39 秒まで 2.0000 倍。40 秒から下がって、54〜56 秒で 1.55 倍、62〜64 秒で 1.32 倍、70〜72 秒で 1.05 倍。76 秒から先は 1.0000 倍 (合わない分は −62 dB より下) |
| 声 (2 回目) | 1.0000 倍 (合わない分 −69 dB) |
| トラック 18 (1 回目) | 59.9 秒まで無音 (−93.7 dB)。60 秒から上がって、65〜67 秒で 0.43 倍、70〜72 秒で 0.84 倍。72 秒から先は、10. の版と同じ音が、0.63 標本 (14 マイクロ秒) 早く鳴る。ずれを戻して比べると、合わない分は −58.6 dB |
| トラック 18 (2 回目、後半) | 1.0000 倍 (合わない分は −72 dB より下) |
| トラック 8 (全部、続き) | 1.0000 倍 (合わない分は −73 dB より下) |

- 曲の音から 3 つの段の和を引いた残りは −66.3 dB
- 0.63 標本のずれは、録音を途中から読む位置を、標本の数に丸めるため。耳で分かる量ではない
- 声と楽器の合い方は、10. の版のまま。**濁りの指数**は、1 回目の声 × トラック 18 が 0.142 (両方が鳴っている 72〜204 秒。10. の版の同じ所も 0.142)、2 回目の声 × トラック 8 の続きが 0.118 (10. の版も 0.118)
- 声だけの初め (14〜60 秒) の音の名前は、A が 47%、G が 13%、E が 10%。いちばん近い調は A 短調 (型との相関 0.72。7 つの音の上 84%、5 つの音の上 79%)
- 声だけの初めの、伸びた音の山の頂は、A4 が **436.99 Hz** (14〜26 秒と 48〜56 秒)、G4 が 389.32 Hz (格子は 389.34 Hz)。光輪の重ねの 5 度上の声は 654.76 Hz、1 オクターヴ上の声は 874.01 Hz。どれも、声の格子から 0.1 セント以内
- 曲の全体のいちばん近い調は **A 短調 0.92** (7 つの音の上 77%、5 つの音の上 63%)。段落ごとは 0.85・0.81・0.89・0.85
- 仕上げ: `fixed_peak` 1.990 (10. の版は 2.008。初めが静かになった分、全体を 0.08 dB 上げて、平均を合わせた)、声のつまみ 0.45 (10. の版と同じ)。mp4 の音は、平均 **−22.6 dB**、山 **−3.9 dB** (5:52。楽器だけの所)、いちばん大きい 1 秒 −16.3 dB (1:42)
- 段落ごとの大きさは、I が −21.6 dB、II が −22.1 dB、III が −22.1 dB、IV (トラック 18 だけ) が −26.8 dB
- 初めの音 (13.5 秒) から終わりの音 (779.5 秒) までで、−45 dB より静かな 0.5 秒の窓は **0 個** (mp4 の音で量った)。いちばん静かな窓は −43.2 dB (12:19 のトラック 18 の後半の中) と −42.8 dB (11:09 の 2 回目の声の終わり)
- 終わりの音のあと、動画の終わりまで 27.5 秒
- mp4: 13:27、28.50 MiB (映像 164k、音 128k)

**13. 低い音を消して、声を前に出した版 — L'aureola sospesa · 300 Hz** (tablet335_sospesa_300Hz.mp4)

- 曲の並び、調律、調、声、トラックの写しは、12. の版と同じ (声も楽器も 4A = 437.00 Hz の格子。楽器は イ短調、200 小節。初めの 1 分は声だけ。Bada のプログラムも、同じ `concolore335.bada`)。変えたのは 2 つ。曲の全体から**低い帯を消した**ことと、**声の間は、楽器を半分の大きさにした**こと。声は、変えていない
- 2 つの言葉が、続けて届いた。1 つ目は、低い帯を消す言葉。2 つ目は、声が楽器の中で聞こえにくい、という言葉。1 本の版で、両方に答えた
- **12. の版で、低い帯に何が鳴っているかを量った** (段を別に鳴らして。それぞれの段の全体の強さを 100% として):

| 段 | 60〜150 Hz | 150〜300 Hz | 300〜600 Hz |
|---|---|---|---|
| 光輪の声 | 0.0% | **0.0%** | 80〜86% |
| トラック 18 | 11.3% | 27.0% | 45.5% |
| トラック 8 | 28.1% | 18.4% | 28.9% |
| 曲の音 | 12.3% | 14.0% | 53.8% |

- 150〜300 Hz で鳴っているのは、楽器だけ。声は、いちばん低い音が E4 (327 Hz) で、300 Hz より下には、ほとんど無い (150〜300 Hz は −61 dB より下)
- この帯の楽器の強い山は、トラック 18 が A3 (218 Hz)・B3 (244 Hz)・C3 (129 Hz)・D4 (291 Hz)・C4 (261 Hz)、トラック 8 が D4 (292 Hz)・C3 (129 Hz)・E3 (163 Hz)・B3 (245 Hz)・A3 (218 Hz)
- **消し方** (`synth.py` の `lowcut`。楽譜の `meta` に書く。台本では、`V` の `taglia`):
  - 300 Hz にいちばん近い曲の音は、D4 (291.7 Hz)。それで、**C4 (259.8 Hz) から下を消して、D4 から上を残す**。境い目は、C4 と D4 の間 (消す側の端 262 Hz、残す側の端 285 Hz)
  - 150 Hz より下も消した (私の判断)。残すと、消した帯の下に、低い音が残る
  - 消すのは、仕上げの前の、曲の全体 (残響も入れて)。声にも同じふるいが掛かるが、声は 0.05 dB しか変わらない
  - ふるいは、楕円の高域通過 (8 次)。262 Hz から下は、45 dB 以上小さくなる。285 Hz から上は、0.1 dB 以内で、そのまま
  - 音の前には、何も出ない形 (あとにだけ響く)。打った音のあとに残る響きは、65 ms で −40 dB

| 音 (4A = 437 Hz の格子) | 高さ | ふるいを通ると |
|---|---|---|
| C3 | 129.9 Hz | −45.6 dB |
| D3 | 145.8 Hz | −45.0 dB |
| A3 | 218.5 Hz | −45.8 dB |
| C4 | 259.8 Hz | −46.8 dB |
| C♯4 (境い目の中) | 275.3 Hz | −12.9 dB |
| **D4** | **291.7 Hz** | **−0.1 dB** |
| E4 (声のいちばん低い音) | 327.4 Hz | −0.1 dB |
| A4 | 437.0 Hz | 0.0 dB |

- 境い目のすぐ上の D4 は、15 ms 遅れて出る (E4 は 5 ms、A4 は 1.4 ms)
- **消えた量** (mp4 の音。13〜780 秒。仕上げの倍は、12. の版と同じ):

| 帯 | 12. の版 | 13. の版 |
|---|---|---|
| 150 Hz より下 | −34.3 dB | **−83.8 dB** |
| 150〜262 Hz | −35.0 dB | **−74.8 dB** |
| 262〜285 Hz (境い目) | −48.8 dB | −61.5 dB |
| 285〜300 Hz | −42.3 dB | −43.3 dB |
| 300〜600 Hz | −28.1 dB | −28.6 dB |
| 600〜1200 Hz | −34.1 dB | −34.8 dB |
| 1200〜2400 Hz | −38.4 dB | −39.0 dB |
| 2400 Hz より上 | −50.7 dB | −51.4 dB |

- 300 Hz より上が 0.5〜0.7 dB 小さいのは、声の間の楽器を半分にした分。楽器だけの所 (252〜436 秒) では、300 Hz より上は、0.1 dB 以内で同じ
- mp4 にする前の音では、消した帯は −84.9 dB と −84.0 dB。mp4 の音では、音を縮める時の雑音が乗って、150〜262 Hz が −74.8 dB になる
- 消したあとの、楽器のいちばん低い強い山は、どちらのトラックも **D4 (291 Hz)**。低い音 (たとえば A3 = 218.5 Hz) は、基音が消えて、2 倍・3 倍の高さの響き (437 Hz、656 Hz) だけで鳴る。「低音が高音になっている音」は、これのこと、と読んだ
- 段ごとに、消えて小さくなった分は、声が 0.05 dB、トラック 18 が 1.3〜1.8 dB (終わりの段の後ろの半分は 4.1 dB)、トラック 8 が 2.3〜2.5 dB
- **声と楽器の大きさを量った** (声の段 − 楽器の 2 つの段の和。帯ごと。12. の版 → 13. の版):

| 帯 | 1 回目の声 (72〜196 秒) | 2 回目の声 (482〜604 秒) |
|---|---|---|
| 300〜600 Hz | +3.4 → **+9.4 dB** | +3.9 → **+9.9 dB** |
| 600〜1200 Hz | +3.0 → +9.0 dB | **−2.4** → +3.6 dB |
| 1200〜2400 Hz | +2.5 → +8.5 dB | +1.1 → +7.1 dB |
| 2400〜4800 Hz | +2.6 → +8.6 dB | **−1.1** → +4.9 dB |

- 12. の版では、声は、楽器より 3 dB ほど大きいだけだった。2 回目の声では、楽器の方が大きい帯が 2 つあった (600〜1200 Hz と 2400〜4800 Hz)。「声が楽器の音では、低音と高音が聞こえが悪く」は、このこと、と読んだ
- **声の間は、楽器を半分の大きさに** (0.5 倍 = −6.0 dB。台本の `sotto`・`SOTTO_T`・`SOTTO_F`):
  - トラック 18 の 1 回目 (60〜217 秒) は、鳴っている間ずっと声の後ろなので、全体を半分に (つまみ 0.5 → 0.25)
  - トラック 8 の続き (436〜620 秒) は、声が入る前に、40 秒ほど 1 人で鳴る。初めは元の大きさで、**466 秒から 478 秒**にかけて、半分まで下げる (2 回目の声の初めの音は、476〜478 秒)。同じ録音を、同じ時刻に 2 本重ねて、片方を消す作り
  - 楽器だけの所 (トラック 8 の全部、トラック 18 の 2 回目、終わりの段) は、半分にしない
- 声が楽器より 3 dB 以上大きいこまの割合 (声が鳴っているこまで。280 Hz〜4.5 kHz を 12 の帯に分けて数えた):

| 所 | 12. の版 | 13. の版 |
|---|---|---|
| 1 回目の声、低い方 (280〜700 Hz) | 62% | **83%** |
| 1 回目の声、高い方 (700 Hz〜4.5 kHz) | 46% | **73%** |
| 2 回目の声、低い方 | 44% | **69%** |
| 2 回目の声、高い方 | 35% | **62%** |

- 声の下で鳴っていた、楽器の低い音 (285 Hz より下) は、声の 300〜600 Hz の帯と比べて、−4.5 dB と −1.9 dB だった。消して、−27.7 dB と −27.6 dB
- **声は、変えていない。大きくもしていない**。全体の大きさ (`fixed_peak` 1.990) は、12. の版と同じ。声だけの所の大きさも、12. の版と 0.1 dB 以内で同じ (初め −23.4 dB、終わり近く −21.7 dB。12. の版は −23.4 dB と −21.6 dB)。「高音がきつい」と届いたので、声を大きくして前に出すことは、しなかった
- 先に、低い帯を消すだけの形を鳴らして量った (声と楽器の大きさは 12. のまま。全体を 1.1 dB 上げて、平均 −22.5 dB)。2 つ目の言葉が届いたので、その形は、届けていない (全体を上げると、声の高い所も 1.1 dB 大きくなる)
- **終わりの段** (トラック 18 の後半。声のいない段。台本の `fine`・`FINE_T`・`FINE_F`):
  - 後ろの半分は、低い音が多い。低い帯を消すと、8 秒ごとに量って、2.7〜6.3 dB 小さくなる (前の半分は 0.7〜3.5 dB)
  - そのままだと、12:19 の節の切れ目が、0.5 秒だけ −47.8 dB になった (12. の版は −43.2 dB。穴の線は −45 dB)
  - 段をまるごと 3.2 dB 大きくする形も、鳴らして量った。前の半分 (11:31) が、曲でいちばん大きい所になった (山 −5.1 dB)。それで、やめた
  - 後ろの半分だけ、**12:00 から 10 秒かけて、3.2 dB** 大きくした (同じ録音を、同じ時刻にもう 1 本重ねて)。戻したあとは、12. の版の同じ所と比べて、+0.5 dB から −3.1 dB
- **確かめ** (段を別に鳴らして、12. の版の段に同じふるいを掛けたものと比べた):

| 段 | 12. の版 (ふるいを掛けたもの) と比べて |
|---|---|
| 声 (1 回目、2 回目) | 1.0000 倍 (合わない分 −70 dB) |
| トラック 18 (1 回目) | 0.5000 倍 (合わない分 −62 dB) |
| トラック 18 (2 回目) | 1.0000 倍 (合わない分 −67 dB) |
| トラック 8 (全部) | 1.0000 倍 (合わない分 −68 dB) |
| トラック 8 (続き) | 466 秒まで 1.0000 倍。468〜470 秒で 0.90 倍、472〜474 秒で 0.74 倍、476〜478 秒で 0.57 倍。482 秒から先は 0.5000 倍 (合わない分 −61 dB) |
| トラック 18 (後半) | 716 秒まで 1.0000 倍。720 秒から上がって、734 秒から先は 1.4437 倍 (+3.19 dB。合わない分 −32 dB) |

- 終わりの段の重ねた分は、録音を 4 度下げて鳴らすので、2 本の標本の位置が、1 標本より小さくずれる。帯ごとに量ると、足された量は +3.20 dB (285 Hz〜1 kHz) から +2.92 dB (4〜8 kHz)。高い所で 0.3 dB 足りないだけ
- 曲の音から 3 つの段の和を引いた残りは −64.3 dB
- **濁りの指数**は、1 回目の声 × トラック 18 が 0.152 (12. の版は 0.142)、2 回目の声 × トラック 8 の続きが 0.122 (12. の版は 0.118)。少し上がった (低い音が消えて、楽器の響きの形が変わった分)
- 曲の全体のいちばん近い調は **A 短調 0.82** (12. の版は 0.92。7 つの音の上 80%、5 つの音の上 70%)。段落ごとは 0.79・0.68・0.81・0.65 (12. の版は 0.85・0.81・0.89・0.85)。和音のいちばん下の音が消えて、調の読みが、あいまいになった。II (楽器だけ) は、D 長調 0.69・G 長調 0.69・A 短調 0.68 が並ぶ
- 仕上げ: `fixed_peak` 1.990 (12. の版と同じ)、声のつまみ 0.45 (同じ)。mp4 の音は、平均 **−24.3 dB**、山 **−6.6 dB** (5:52。楽器だけの所)、いちばん大きい 1 秒 −16.8 dB (1:42)。12. の版より、平均で 1.7 dB 小さい (消した低い帯と、声の間の楽器の分)
- 段落ごとの大きさは、I が −23.2 dB、II が −24.3 dB、III が −23.8 dB、IV (トラック 18 だけ) が −27.9 dB (12. の版は −21.6・−22.1・−22.1・−26.8)
- 初めの音 (13.5 秒) から終わりの音 (778.0 秒) までで、−45 dB より静かな 0.5 秒の窓は **0 個** (mp4 の音で量った)。いちばん静かな窓は −44.7 dB (12:19) と −44.2 dB (11:55)。どちらも、トラック 18 の後半の節の切れ目
- 終わりの音のあと、動画の終わりまで 29 秒
- mp4: 13:27、28.44 MiB (映像 164k、音 128k)

**14. 声の基音を 55 Hz より下に置いた版 — L'aureola grave · 55 / 195 Hz** (tablet335_grave_55_195Hz.mp4)

- 曲の並び、楽器の調律、トラックの写しは、6. の版と同じ (G3 = 195.00 Hz の格子。4A は 437.76 Hz。楽器は ニ短調、176 小節)。変えたのは 3 つ。**光輪の声を作り直した**こと、**声の間は、楽器を半分の大きさにした**こと、**声の低い所を、弱めずに通した**こと
- 言葉は 2 つ届いた。2 つ目は、1 つ目の形を作っている間に届いた。1 つ目の言葉だけで作った形は、届けていない (下の「先に作った形」)
- **声の作り方** (`make_voice335c.py`。言葉の形と抑揚を写して、鳴らし直す。音の決め方は、5. の版からの `make_voice335b.py` と同じ):
  - 声の音は、楽器と同じ格子の **D3・F3・G3・A3** から選ぶ。中心は G3 = 195.00 Hz (G3 にいる方へ引いて選ぶ。8. の版と同じ重さ)
  - 話す声の抑揚は、もともと F♯3 のあたり (中央)。G3 は、その半音上
  - 同じ言葉の声を、**1 オクターヴ下**と **2 オクターヴ下**に重ねる (高さの比 4 : 2 : 1。3 つの声は、同じ時刻に鳴らして、波の山をそろえる)
  - 2 オクターヴ下の声が、この声の**基音**。どの音でも、55 Hz より下にある

| 声の音 (色) | 高さ | 1 オクターヴ下 | 基音 (2 オクターヴ下) | いる時間 (1 回目 / 2 回目) |
|---|---|---|---|---|
| D3 | 146.08 Hz | 73.04 Hz | **36.52 Hz** (D1) | 5% / 8% |
| F3 | 173.73 Hz | 86.86 Hz | **43.43 Hz** (F1) | 21% / 19% |
| **G3** | **195.00 Hz** | 97.50 Hz | **48.75 Hz** (G1) | 43% / 40% |
| A3 | 218.88 Hz | 109.44 Hz | **54.72 Hz** (A1) | 31% / 33% |

- A3 より上の音は、使わない。使うと、基音が 55 Hz を超える (B♭3 の 2 オクターヴ下は 58.0 Hz、C4 の 2 オクターヴ下は 65.1 Hz)
- 重さは、主の声 1、1 オクターヴ下 1、基音 9
- 基音の声は、丸い音にした (その基音の 1.25 倍から上を、1 オクターヴごとに 48 dB ずつ小さく)。低い声の上の響きを残すと、声がざらつく (3. の版の声)
- 1 オクターヴ下の声は、300 Hz から上を、1 オクターヴごとに 18 dB ずつ小さく
- 節は、1 回目が音 43 個 (長さの中央 3.23 秒)、2 回目が音 40 個 (2.88 秒)。1 回目はトラック 18 に、2 回目はトラック 8 の続きに合わせて選ぶので、節の違う別の声
- **声を量った** (作った声の wav):
  - 伸びた音の間の高さ (位相の進みで読んだ): 基音は 36.52・43.43・48.75・54.72 Hz (格子から 0.1 セント以内)。色は 146.09・173.71・194.99・218.89 Hz
  - 伸びた音の間で、基音は、色 (主の声の基音) より 5.4〜9.1 dB 強い (G で +8.0 dB)。1 オクターヴ下の音は、0.9〜5.5 dB 弱い
  - 声の強さの 68% は、40〜60 Hz の帯にある (2 回目の声は 66%)。120〜250 Hz に 12%、250〜500 Hz に 7%、500〜1000 Hz に 6%
  - 山と平均の比は 16.4 dB と 16.2 dB。標本から標本への段は、いちばん大きい所で 0.133 (0.2 を超える段は 0 個。ぷつっという音の目安)
- **濁りの目安** (400〜4300 Hz の帯の強さが、25〜100 Hz の速さで揺れる深さ。大きいほど、ざらつく):

| 声 | 濁りの目安 |
|---|---|
| tablet209 の光輪の声 (6. の版の声) | 0.353 |
| A1 の低い声 (3. の版) | 0.350 |
| 10. の版の声 | 0.067 |
| **この版の声** (1 回目 / 2 回目) | **0.151 / 0.146** |
| この版の主の声だけ (下の 2 つを重ねない) | 0.063 |

- 3. の版は、声そのものを A1 まで下げた。声の上の響きが、55 Hz の速さで揺れて、ざらつく。この版は、澄んだ声を G3 に置いて、基音を、丸い音で 2 オクターヴ下に置いた
- **低い所の通し方** (`synth.py` に足した 2 つ。楽譜の録音の段の `lo` と `centro`。台本では、`V` の `vlo` と `vcentro`。声の段にだけ掛ける):
  - `synth.py` は、録音の段の 60 Hz より下を落とす。そのままだと、基音は 3.9〜9.2 dB 小さくなる (48.75 Hz で −5.2 dB)。声の段だけ、落とし始める端を **25 Hz** に下げた (`lo`。48.75 Hz で −0.3 dB、36.52 Hz で −0.9 dB)
  - `synth.py` は、録音を、右だけ 9 ms 遅らせて置く。48.75 Hz では、9 ms は 158 度で、左右がほぼ逆の向きになる。左右を足すと、消える
  - それで、声の段の **111 Hz より下**は、左右に同じ時刻で置いて、残響にも送らない (`centro`)。111 Hz より上は、いつもの通り (右を 9 ms 遅らせて、残響に送る)
  - 分け目の 111 Hz は、9 ms がちょうど 1 周になる高さ。左では、分けた 2 つの帯を足すと、元の強さに戻る (0.01 dB 以内)
- **曲の中での、基音と色の強さ** (1 回目の声の、伸びた G の間。あわせて 75 秒。mp4 の音):

| | 基音 48.75 Hz | 1 オクターヴ下 97.50 Hz | 色 195.00 Hz | 390.00 Hz |
|---|---|---|---|---|
| 左 | −27.8 dB | −34.5 dB | −27.7 dB | −37.3 dB |
| 右 | −30.4 dB | −38.0 dB | −28.2 dB | −32.3 dB |
| 左右を足した音 | **−29.0 dB** | −38.9 dB | **−30.1 dB** | −37.1 dB |

- 基音と色は、ほぼ同じ強さ (左で −0.1 dB、右で −2.2 dB、足した音で +1.1 dB)。2 回目の声でも同じ (足した音で、基音 −30.4 dB、色 −31.5 dB)
- ほかの音でも、足した音で、基音は色と同じか、色より強い (D で +2.5 dB、F で +0.3 dB、A で +4.5 dB)
- 基音は、左右で同じ向き (位相の差 2 度。足した音は、左右の平均より 0.1 dB 小さいだけ)。強さは、左が 2.6 dB 大きい (111 Hz より上の帯に少し残った基音が、右では遅れて、残響も通って足される分)
- 曲の音の、伸びた音の間の高さは、基音が 36.52・43.43・48.75・54.72 Hz (声の wav と同じ)
- **先に作った形** (届けていない。1 つ目の言葉だけで作った形): 基音の重さは 4。声の段は、ほかの段と同じ道 (60 Hz より下を落として、右を 9 ms 遅らせて、残響に送る)
  - 伸びた G の間で、基音は、左 −26.3 dB、右 −29.4 dB。左右の位相の差は 146 度で、足した音は **−37.1 dB** (左右の平均より 9.5 dB 小さい)。色は、足した音で −29.4 dB
  - 2 つ目の言葉 (「声の周波数帯が55Hz以下であり」) が届いたので、基音を、足した音でも、色と同じ強さにそろえた (−37.1 → −29.0 dB)
- **曲の音から、声の高さを読んだ** (声だけの所、8:44〜10:00。読む高さの下の端を 30 Hz にして、10 ms おきに):
  - 読みの中央は 53.8 Hz。5〜95% は 43.2〜55.3 Hz。**55 Hz より下と読まれたこまは 88%**、60 Hz より下は 100%
  - 55 Hz 以上と読まれた 12% は、全部、A1 (54.72 Hz) の音の間。こまごとの読みは 54.2〜55.7 Hz に散る。伸びた音を通して読むと 54.72 Hz
- **声と楽器の大きさ** (段を別に鳴らして量った。A 特性の重みを掛けた大きさ):

| 所 | 6. の版 | 14. の版 |
|---|---|---|
| 1 回目の声 (22〜200 秒)、声の大きさ | −30.1 dB | −29.7 dB |
| 1 回目の声、声 − 楽器 | +1.4 dB | **+7.5 dB** |
| 1 回目の声、声が楽器より 3 dB 以上大きいこま | 51% | **69%** |
| 2 回目の声 (420〜520 秒)、声の大きさ | −32.0 dB | −31.7 dB |
| 2 回目の声、声 − 楽器 | −0.7 dB | **+5.3 dB** |
| 2 回目の声、声が楽器より 3 dB 以上大きいこま | 39% | **59%** |

- 声の聞こえる帯の大きさは、6. の版の声にそろえた (声のつまみ 1.07。声の強さの多くが基音にあるので、つまみは大きい)
- 声の間は、楽器を半分の大きさに (0.5 倍 = −6.0 dB。13. の版と同じ作り。台本の `sotto`・`SOTTO_T`・`SOTTO_F`):
  - トラック 18 の 1 回目 (16〜167 秒) は、全体を半分に (つまみ 0.5 → 0.25)
  - トラック 8 の続き (372〜520 秒) は、初めは元の大きさで、**402 秒から 414 秒**にかけて、半分まで下げる (2 回目の声は 408 秒から)
  - 楽器だけの所 (トラック 8 の全部、トラック 18 の 2 回目、終わりの段) は、半分にしない
- 1 回目の声の間の、帯ごとの大きさ (22〜200 秒。声 / 楽器):

| 帯 | 声 | 楽器 |
|---|---|---|
| 30〜60 Hz | **−28.1 dB** | −62.3 dB |
| 60〜120 Hz | −37.7 dB | −46.3 dB |
| 120〜250 Hz | −30.0 dB | −43.7 dB |
| 250〜500 Hz | −31.2 dB | −39.3 dB |
| 500〜1000 Hz | −30.2 dB | −38.1 dB |
| 1000〜2000 Hz | −39.1 dB | −44.4 dB |
| 2000〜4000 Hz | −49.5 dB | −50.0 dB |

- 30〜60 Hz で鳴っているのは、声の基音だけ (楽器は −62 dB。6. の版では、この帯の声は −70.4 dB だった)
- **濁りの指数** (声と土台。曲の音で): 1 回目の声 × トラック 18 が **0.152**、2 回目の声 × トラック 8 の続きが **0.218** (6. の版は 0.374 と 0.378。8. の版は 0.169 と 0.188)
- **調** (曲の全体。ニ短調の 7 つの音の上にある強さ): **80%** (6. の版は 68%)。5 つの音の上は 66% (6. の版は 50%)。段落ごとは 81%・77%・82%・73% (6. の版は 63%・77%・64%・71%)
- 型との相関で読むと、いちばん近い調は、A 短調 0.60、D 短調 0.60、F 長調 0.59 が並ぶ (6. の版は F 長調 0.71、D 短調 0.70)。声が G と A に長くいるので、調の読みは、1 つに決まらない
- 仕上げ: `fixed_peak` 1.990。mp4 の音は、平均 **−22.6 dB**、山 **−4.7 dB** (8:48。声だけの所)、いちばん大きい 1 秒 −17.4 dB (1:42)
- 段落ごとの大きさは、I が −21.9 dB、II が −22.0 dB、III が −22.2 dB、IV (トラック 18 だけ) が −26.8 dB
- 初めの音 (13.0 秒) から終わりの音 (689.0 秒) までで、−45 dB より静かな 0.5 秒の窓は **0 個** (mp4 の音で量った)。いちばん静かな窓は −41.2 dB (10:06。2 回目の声の終わり)
- **確かめ** (楽器の段を別に鳴らして、6. の版の同じ段と比べた。仕上げの比 1.0281 で割った値):

| 段 | 6. の版の同じ段と比べて |
|---|---|
| トラック 18 (1 回目) | 0.5000 倍 (合わない分 −65 dB 以下) |
| トラック 18 (2 回目、後半) | 1.0000 倍 (合わない分 −70 dB 以下) |
| トラック 8 (全部) | 1.0000 倍 (合わない分 −73 dB 以下) |
| トラック 8 (続き) | 402 秒まで 1.0000 倍。404〜406 秒で 0.91 倍、408〜410 秒で 0.73 倍、412〜414 秒で 0.57 倍。420 秒から先は 0.5000 倍 (合わない分 −67 dB) |

- トラック 8 の続きが、414 秒を過ぎてから下がりきるのは、残響の分
- **作り直しの確かめ**:
  - 声は、土台だけの音から作り直して、2 つとも、同じ wav になった (md5 が同じ)。曲の音も、同じ wav になった
  - 前の 13 の版の楽譜は、直した台本でも、同じ楽譜が出る (13 の版の楽譜、移すセント、土台だけの楽譜)。違うのは 1 つだけ: 13. の版の土台だけの楽譜 (`SOLO=basi`) は、楽器を半分にしない形になった (声を作る時に使う楽譜で、13. の版では使っていない)
  - 直した `synth.py` で、13. の版と 6. の版の楽譜を鳴らし直して、届けた時と同じ wav になった (md5 が同じ)
  - 下の「再現」の 1. の手順は、`compose_tablet209.py` に渡すものが 1 つ足りなかった (空の音の集まり `bank_empty.json`)。直した手順を動かして、伴奏だけの音が、前に使ったものと同じ wav になった (md5 が同じ)
- mp4: 11:51、28.00 MiB (映像 200k、音 128k)

**限界** (14 本とも):

- **耳では確かめていない**。調律も、声も、測定だけ
- G3 の版は、動かした量が数セント。調律の違いは、耳ではほとんど分からないはず。tablet209 との違いとして聞こえるのは、主に、音量 (平均で 6 dB 小さい) と、音の切れ目がつながったこと
- 調律が合ったと言えるのは、トラック 8 だけ。トラック 18 は、高さが揺れている録音で、どこへ動かしても、合う音と合わない音が残る。光輪の声は話す声で、合わせる格子が無い (テープを動かしただけ)
- テープの速さで動かせるのは、録音の全体だけ。録音の中の音を 1 つずつ直すことは、していない (録音は、そのまま使う約束)
- 光輪の声の中の 5 度 (G3 と D4) は平均律のまま (純正より 2 セント狭い)。拾った声では、分けて直せない
- 45 Hz の G の版は、ふつうの調律の楽器とは合わない (全部の音が、半音と全音の間だけ低い)。言われた数字のとおりに作った版で、届けたまま残る。あとの依頼で、1A の 1 音下の G (鍵盤では 49.0 Hz) のことだったと読み直して、4. の版を作った
- 4. の鍵盤の G3 の版と 1. の G3 の版は、3.94 セントしか違わない。耳では、ほとんど同じに聞こえるはず
- A1 の版の声は、元の声そのものではない。言葉の形は写したが、言葉が聞き取れるかは、耳で確かめていない。声の形は女声に近いままなので、とても低い高さとの組み合わせは、ふつうの声には無い響きになる。55 Hz の基音は、小さいスピーカーでは鳴らない (高さは、110・165・220 Hz の倍音が運ぶ)
- 抑揚を半分にしたこと、3 声を A1・A2・E3 に置いたこと、A1 の声を丸めたことは、私の判断
- 調を合わせた版の声も、元の声そのものではない (作り直した声)。言葉の形は写したが、言葉が聞き取れるかは、耳で確かめていない
- 調を合わせた版の抑揚の読みは、元の声では確かめようが無い。答えの分かっている試しの音 (同じ 3 声と 3.5 秒の残響) では、こまの 90% を ±0.5 半音で読めた。元の声では、別の読み方 (harvest) の有声のこまと、±1 半音で 62% が合う。節は、抑揚にゆるく沿うだけ
- 調を合わせた版の声は、1 つの音に 2 秒ほどとどまり、音の中では揺れない。話す声の細かい上がり下がりは、なくなる。唱えるような声になるはず
- 1 回目の声だけの所 (170〜202 秒) は、F3 が長く、ヘ長調に近く読める (同じ 7 つの音の中)。2 回目の声だけの所は、ニ短調に読める
- トラック 18 には、音階の外の音が多く鳴る所がある (66〜96 秒。B・C#・F# などが 31〜39%)。5 つの音だけの声は、そこでは土台の和音を追い切れない
- 「濁りの指数」は、私の作った物差し。音の名前の重なりだけを見て、音のオクターヴや、倍音のうなりは見ない
- 画面の和音の名前 (Dm・B♭・F・C の繰り返し) は、tablet209 の画面のまま。量った和音ではない
- 調を合わせた版の 5 つの音、重さ、罰、主和音の置き方は、量った値を見て私が決めた
- 6. の版は、4. の版と 8.84 セント、7. の版の土台は、6. の版と 3.01 セントしか違わない。調律の違いは、耳ではほとんど分からないはず。7. の版で聞こえる違いは、声
- 「437 Hz の音階」を 4A = 437.00 Hz の調律と読んだこと、「声も A4 で」と 1 本にまとめたこと、声を 1 つの音にしなかったこと、声の音を土台の調の 5 つの音にしたことは、私の判断。別の読み (声は tablet209 のままで、調律だけを 437.00 Hz に) なら、6. の版を 3 セント下げただけの版になる
- 7. の版の声も、元の声そのものではない (作り直した声)。高さを 15 半音上げて、声の形 (フォルマント) は元のままなので、倍音の間が広くなって、母音の色は変わるはず。言葉が聞き取れるかは、耳で確かめていない。300 Hz より下の響きは、ほとんど無くなる
- 7. の版の声は、A4 に半分ほどの時間いる。いちばん長い A4 は 17.0 秒 (言葉は続く)。唱えるような声になるはず
- 揺れない伸びた音は、残響の細かい山と谷に、音ごとに乗る。量ると、7. の版の声は、残響の中で、音ごとに大きさが違う (A4 が +1.6 dB、F4 が −1.1 dB、G4・C5・D5 が −2 dB ほど。ばらつき 1.9 dB)。左右にも寄る (A4 は右へ 3 dB)。5. の版の声でも、同じことが起きている (ばらつき 1.6 dB、左右の差のばらつき 1.5 dB)。残響は tablet209 のまま、変えていない
- 7. の版の声のつまみ 0.45 は、量った大きさで決めた。A 特性の重みは、聞こえる大きさの粗い目安
- 8. の版の **395.00 Hz は、鍵盤の音ではない** (G4 と G#4 の間)。土台の G4 や D5 と、5〜10 Hz のうなりを作る。量ると浅い (中央 1.0〜2.4 dB) が、5 度上の声と土台の D5 の間は、深い所で 5 dB を超える。うなりが、揺らぎとして聞こえるか、濁りとして聞こえるかは、耳で確かめていない
- 8. の版で、声の中心の音だけを 395.00 Hz にして、ほかの音を土台の調律に残したこと、中心へ引く重さを 12 にしたことは、私の判断。「楽器も、395 Hz の音で」には、応えていない (土台は 6. の版のまま)。届いた 5 Hz おきの音の並びは、作っていない
- 「濁りの指数」は、22 セントずれた音を、近い名前の音として弱く数える。8. の版の値 (0.170 と 0.188) は、うなりを含まない
- 9. の版は、**580 Hz を D5 と読んだ**。届いた言葉は「580 Hz の A」。A の名前の音が 580 Hz になる調律には、していない (上の読み)
- 9. の版の調律 (−21.74 セント) は、半音の 5 分の 1 ほど低い。440 Hz の調律の楽器とは合わない
- 9. の版の声は、高い (435〜869 Hz。中心が 580 Hz)。倍音の間が広くて、言葉の母音の形を運ぶ倍音が少ない。高い歌声と同じで、母音は聞き分けにくくなるはず。言葉の強さの動きの相関も、7. の版の声より低い (0.93 と 0.98)。言葉が聞き取れるかは、耳で確かめていない
- 8. と 9. の版の声も、元の声そのものではない (作り直した声)。1 つの音に長くとどまる (いちばん長いのは、8. の版の 26.4 秒と、9. の版の 18.5 秒。言葉は続く)。唱えるような声になるはず
- 9. の版の声では、揺れない伸びた音が、残響の山に乗って、1 つだけ大きくなる所がある (A5 の 1.7 秒が +5.3 dB)。残響は tablet209 のまま、変えていない
- 10. の版の楽器は、テープで 4 度下げたので、速さも 0.74 倍になる。音の立ち上がりも、揺れも、ゆっくりになり、響きの色 (倍音の山の位置) も 4 度下がる。録音そのままの響きではない。速さを保って高さだけを下げる作り方は、録音を作り変えることになるので、取らなかった。トラック 8 は、録音の高さ (tablet209 で 4 度上げていたのを、やめた)
- 10. の版で「色を同じに」を、調を同じにすること、と取ったのは、聞き返しへの答え。楽器の音色 (倍音の形) を声に寄せることは、していない
- 10. の版で、D から A へ、下へ 5 半音を取ったのは、私の判断 (近い方)。上へ 7 半音なら、トラック 18 は 5 度上がって、速さは 1.5 倍になる
- 10. の版で、声を イ短調の音に作り直したのは、私の判断。届いた言葉は「楽器を声と同じに」で、声は 7. の版のまま、という読みもある。量ると、7. の版の声のままでは、濁りの指数が 0.240 と 0.156 (作り直して 0.141 と 0.118)
- 10. の版の小節の決め方は、tablet209 の小節から私が読み取ったもの。tablet209 の小節が出る決め方は、ほかにもある (全体が 199 小節になる決め方もある)
- 10. の版の Bada のプログラムの擬似量子の回路は、計算の確かめ。ふつうの計算機のシミュレータで、出る数字は、ふつうの計算と同じ。回路を通したことで、音が変わることは無い
- 10. の版の声も、元の声そのものではない (作り直した声)。1 つの音に長くとどまる (いちばん長いのは 18.6 秒。言葉は続く)。唱えるような声になるはず。言葉が聞き取れるかは、耳で確かめていない
- 10. の版の 2 回目の声の終わり (11:09) は、−42.9 dB まで静かになる (声が消えて、トラック 18 がまだ小さい 1 秒ほど)。穴の線 (−45 dB) より上だが、近い。終わりは、27.5 秒かけて消える
- 10. から 13. の版の画面の和音の名前 (Am・F・C・G の繰り返し) は、tablet209 の画面の繰り返しを、楽器と同じだけ移したもの。量った和音ではない
- 11. の版と 10. の版の違いは、楽器の調律の 3.01 セントだけ。耳では、ほとんど同じに聞こえるはず (聞き返しの時に、そう伝えた)。量っても、声の帯の強さの上下の幅は変わらなかった
- 3.01 セントは、録音の中の音ごとのばらつきより小さい (トラック 8 の山は、格子から ±10 セントの中に 65%。トラック 18 は 33%)。「楽器の G3 が 195.00 Hz」は、録音の全体の調律を、その格子に合わせた、という意味。録音の中の 1 つ 1 つの音が、195.00 Hz ちょうどで鳴るわけではない (トラック 8 の G3 の山の頂は 195.23 Hz、G4 は 389.99 Hz)
- 11. の版で「どちらも取る」を、2 つの調律を両方保つこと、と取ったのは、聞き返しへの答え。高い声と低い声を重ねる形、低い声を男の声にする形、声の 1 回目と 2 回目で分ける形は、作っていない
- 11. の版で「声の相対論」を、互いから見た差で表すこと、と読んだのは、私の判断。物理の相対性理論の計算は、していない。女神とゼウスは、名前として受け取った (どちらがどちらの調律かは、決めていない)
- 11. の版の声は、10. の版の楽器に合わせて節を選んだ声のまま。楽器が 0.17% 速いので、声の終わりの頃は、選んだ時の楽器と 0.3 秒ほどずれる
- 11. の版の Bada のプログラムの回路も、計算の確かめ。H・位相・H の確率が 0 まで下がるのは、同じ強さの 2 つの音の場合の式で、曲の中の揺れの深さではない
- 11. の版の 2 回目の声の終わり (11:09) も、−42.8 dB まで静かになる。終わりは、27.5 秒かけて消える
- 12. の版と 10. の版の違いは、初めの 72 秒だけ。76 秒から先は、同じ音 (全体が 0.08 dB 大きいだけ)
- 12. の版で「オペラ」を、今の声の呼び名と読んで、声を変えなかったのは、私の判断。オペラの歌い方 (伸びた音の揺れ = ビブラート、なめらかな音のつなぎ) を声に付ける形は、作っていない
- 12. の版の「初め」の長さ (60 秒まで)、トラック 18 の入り方 (12 秒かけて)、声だけの所の声の大きさ (2 倍で始めて、40 秒から戻す) は、量った値を見て私が決めた。届いた言葉には、長さも大きさも無い
- 12. の版の初めは、作り直した声が、楽器なしで 47 秒鳴る。声の作り (倍音の形、言葉の聞き取りやすさ) が、そのまま表に出る。耳では確かめていない
- 声の初めの 112 秒は、tablet209 の音から声を拾った時に、2 回とも伴奏が重なっていた所。拾い残した伴奏が、声の強さの形に混ざっているはず。12. の版の初めは、そこが楽器なしで鳴る
- 12. の版の声だけの初めの中で、26〜37 秒 (長い G4) は −26.5 dB で、ほかの所より 3〜4 dB 静か
- 12. の版の画面の和音の名前は、声だけの初めにも出る。量った和音ではない
- 12. の版の 2 回目の声の終わり (11:09) も、−42.8 dB まで静かになる。終わりは、27.5 秒かけて消える
- 13. の版で、2 つの言葉を上のように読んだのは、私の判断。聞き返していない。届いた言葉には、消す帯の端も、楽器を下げる量も無い
- 13. の版の境い目 (C4 と D4 の間) は、私が決めた。300 Hz ちょうどで切ると、D4 (291.7 Hz) も消えて、残るいちばん低い音は E4 (327 Hz) になる。その形は、作っていない
- 13. の版は、150 Hz より下も消した。150〜300 Hz だけを消して、150 Hz より下を残す形は、作っていない
- 13. の版の楽器は、低い音の土台が無い。軽く、薄い音になるはず。和音のいちばん下の音が消えるので、調の感じも、あいまいになる (調の読みは 0.92 → 0.82)。耳では確かめていない
- 13. の版の境い目の中の C♯4 (275 Hz) は、13 dB 小さくなって残る。境い目のすぐ上の D4 は、15 ms 遅れて出る
- 13. の版の声は、12. の版と同じ音。声の高い所を、やわらげてはいない。「高音がきつい」が、声そのものの高い所のことなら、この版では直っていない
- 13. の版で「私の声を真面に」を、声がまともに聞こえるように、と読んだ。声を、元の話す声に戻す形、声の高さを下げる形は、作っていない
- 13. の版で、楽器を半分にする量 (0.5 倍)、下げ始める時 (466 秒)、終わりの段を戻す量 (3.2 dB) と時 (12:00) は、量った値を見て私が決めた
- 13. の版は、平均が −24.3 dB で、ほかの版 (−22.6 dB) より 1.7 dB 小さい。声を、12. の版と同じ大きさに保ったため
- 13. の版の 12:19 と 11:55 は、−44.7 dB と −44.2 dB まで静かになる。穴の線 (−45 dB) より上だが、近い。2 回目の声の終わり (11:09) は −43.0 dB。終わりは、29 秒かけて消える
- 13. の版の画面の和音の名前は、12. の版と同じもの。低い音を消したあとの音から量った和音ではない
- 14. の版で、2 つの言葉を上のように読んだのは、私の判断。聞き返していない
- 14. の版の基音 (36.5〜54.7 Hz) は、小さいスピーカー (タブレット、電話、ノートパソコン) では鳴らない。そこで聞こえるのは、195 Hz のあたりの声と、その上の響き。基音が鳴るのは、低い音の出るヘッドホンやスピーカー
- 55 Hz より下の音は、同じ強さの 195 Hz の音より、小さく聞こえる。同じ大きさに聞こえるには、20〜25 dB 大きい音圧が要る (等ラウドネス曲線 ISO 226 の 40〜60 phon)。基音と色を同じ強さにそろえたのは、機械で量った強さのこと
- 14. の版は、「声の周波数帯が55Hz以下」を、声の基音が 55 Hz より下、と読んだ。声の全部を 55 Hz より下に収める形は、作っていない。その形では、言葉の聞こえる帯が無くなって、言葉は聞き取れない
- 14. の版の声は、D3 から A3 までの 4 つの音だけで動く (5 度の中)。A3 より上を使うと、基音が 55 Hz を超える。節の動きは、ほかの版より狭い
- 14. の版の基音の重さ (9)、丸め方、低い端 (25 Hz)、分け目 (111 Hz) は、量った値を見て私が決めた
- 14. の版の基音は、左右で同じ向きだが、強さは、左が 2.6 dB 大きい (伸びた G の間)。1 オクターヴ下の音 (73〜109 Hz) は、分け目の近くにあって、左右の向きがそろわない (97.5 Hz で 90 度。足した音は 3.0 dB 小さい)
- 14. の版の声の、右の乾いた音は、60〜200 Hz で、左より 3 dB まで小さい所がある (分け目の上の帯だけを遅らせるため。146 Hz で −3.2 dB、73 Hz で −2.3 dB)。残響が乗った音では、左右の差は、もともと音ごとに違う
- 14. の版で、声の間の楽器を半分にしたのは、13. の版の言葉 (「声が楽器の音では … 聞こえが悪く」) を受けた私の判断。この版の言葉には無い
- 14. の版の画面の和音の名前は、6. の版と同じもの。作り直した声から量った和音ではない

**再現**:

```bash
# 1. 声を拾い直す (tablet209 の音と、頭の 4096 標本を除いたトラック 18・トラック 8 から)
echo '{"recordings": {}, "samples": []}' > bank_empty.json             # 空の音の集まり。楽譜の隣に置く (synth.py が読む)
python compose_tablet209.py bank_empty.json w209 score_tablet209.json
python extract_voice209.py stem score_tablet209.json score209_M.json && python synth.py score209_M.json M_stem.wav
python extract_voice209.py tablet209.wav M_stem.wav voce209.wav
# 2. 調律を量る、合わせた写しを作る (移すセントは、台本が出す)
python accorda.py track18.wav track08.wav voce209.wav
NOTA=G3 CENTS=1 python compose_tablet335.py x                          # → 3.94 -5.56 3.74
python accorda.py copia voce209.wav src/voce209_g3.wav 3.94
python accorda.py copia track18.wav src/track18_g3.wav -5.56
python accorda.py copia track08.wav src/track08_g3.wav 3.74            # 45 Hz の G の版は、NOTA=G45 の値 (-147.41 -156.91 -147.61) で、_g45 の名前に
                                                                       # 鍵盤の G3 の版は、NOTA=G3T の値 (0.00 -9.50 -0.20) で、_g3t の名前に
                                                                       # 195 Hz の G の版は、NOTA=G195 の値 (-8.84 -18.34 -9.04) で、_g195 の名前に
                                                                       # 437 Hz の音階の版は、NOTA=A437 の値 (0.00 -21.34 -12.04)。トラックだけ、_a437 の名前に
                                                                       # 395 Hz の声の版は、195 Hz の G の版と同じ _g195 のトラックを使う (NOTA=A395 の値は 0.00 -18.34 -9.04)
                                                                       # 580 Hz の音階の版は、NOTA=D580 の値 (0.00 -31.24 -21.94)。トラックだけ、_d580 の名前に
# 3. 低い声を作る (A1 の版)
python make_voice335.py voce209.wav src/voce209_a1.wav
# 4. 調を合わせた声を作る (RE の版)。土台だけの音を作って、それに合わせて 2 つ (1 回目は曲の 8 秒から、2 回目は 408 秒から鳴る)
SOLO=basi NOTA=RE python compose_tablet335.py src score_basi.json && python synth.py score_basi.json basi.wav
python make_voice335b.py voce209.wav src/voce209_re1.wav nota_re1.npz basi.wav 8
python make_voice335b.py voce209.wav src/voce209_re2.wav nota_re2.npz basi.wav 408
# 5. 437 Hz の音階の声を作る (A437 の版)。4. と同じ道具に、調律 (A4)、音 (NOTE)、抑揚を上げる半音 (SPOSTA) を渡す
SOLO=basi NOTA=A437 python compose_tablet335.py src score_basi.json && python synth.py score_basi.json basi.wav
A4=437 NOTE=62,65,67,69,72,74 SPOSTA=15 python make_voice335b.py voce209.wav src/voce209_a437_1.wav nota_a437_1.npz basi.wav 8
A4=437 NOTE=62,65,67,69,72,74 SPOSTA=15 python make_voice335b.py voce209.wav src/voce209_a437_2.wav nota_a437_2.npz basi.wav 408
# 6. 395 Hz の声を作る (A395 の版)。土台と同じ調律 (A4)、中心の音へ引く重さ (CASA)、鳴らす時だけ上げるセント (ALZA) を渡す
SOLO=basi NOTA=A395 python compose_tablet335.py src score_basi.json && python synth.py score_basi.json basi.wav
A4=437.7602 NOTE=62,65,67,69,72,74 SPOSTA=13 CASA=67:12 ALZA=67:22.0542 python make_voice335b.py voce209.wav src/voce209_a395_1.wav nota_a395_1.npz basi.wav 8
A4=437.7602 NOTE=62,65,67,69,72,74 SPOSTA=13 CASA=67:12 ALZA=67:22.0542 python make_voice335b.py voce209.wav src/voce209_a395_2.wav nota_a395_2.npz basi.wav 408
# 7. 580 Hz の音階の声を作る (D580 の版)
SOLO=basi NOTA=D580 python compose_tablet335.py src score_basi.json && python synth.py score_basi.json basi.wav
A4=434.5091 NOTE=69,72,74,77,79,81 SPOSTA=20 python make_voice335b.py voce209.wav src/voce209_d580_1.wav nota_d580_1.npz basi.wav 8
A4=434.5091 NOTE=69,72,74,77,79,81 SPOSTA=20 python make_voice335b.py voce209.wav src/voce209_d580_2.wav nota_d580_2.npz basi.wav 408
# 8. 楽器の調を移した版 (LA437)。楽器と声の差は、Bada のプログラムが出す (node が要る)。トラックの写しは、437 Hz の音階の版と同じ _a437
node ../bada_gui_ide/cli/bada-cli.js run concolore335.bada              # → 半音 -5 と 0、小節 52・63・116・166・200 (台本も、同じプログラムを動かして読む)
SOLO=basi NOTA=LA437 python compose_tablet335.py src score_basi.json && python synth.py score_basi.json basi.wav
A4=437 NOTE=64,67,69,72,74,76 SPOSTA=15 TONICA=9:1,0:0.7,4:0.7 CASA=69:3 python make_voice335b.py voce209.wav src/voce209_la437_1.wav nota_la437_1.npz basi.wav 8
A4=437 NOTE=64,67,69,72,74,76 SPOSTA=15 TONICA=9:1,0:0.7,4:0.7 python make_voice335b.py voce209.wav src/voce209_la437_2.wav nota_la437_2.npz basi.wav 472
# 9. 2 つの調律を両方保った版 (G195LA437)。数字は、Bada のプログラムが出す (node が要る)。トラックの写しは 195 Hz の G の版と同じ _g195、声は 8. の 2 つをそのまま (作り直さない)
node ../bada_gui_ide/cli/bada-cli.js run relativa335.bada               # → 2 つの格子、互いの差 3.00901 セント、小節 52・63・116・166・200 (台本も、同じプログラムを動かして読む)
# 10. 初めを声だけにした版 (LIRICA437)。数字は 8. と同じ Bada のプログラム (node が要る)。トラックの写しは 8. と同じ _a437、声は 8. の 2 つをそのまま (作り直さない)。初めの作りは、台本の APRI_T・APRI_F・APRI_X・APRI_V
# 11. 低い音を消して、声を前に出した版 (SOSPESA300)。数字、トラックの写し、声は 10. と同じ (作り直さない)。低い帯は、synth.py が、楽譜の meta の lowcut を読んで消す (台本の V の taglia)。
#     声の間の楽器は、台本の sotto・SOTTO_T・SOTTO_F。終わりの段は、台本の fine・FINE_T・FINE_F
# 12. 声の基音を 55 Hz より下に置いた版 (GRAVE195)。トラックの写しは 195 Hz の G の版と同じ _g195。声は make_voice335c.py で作る (渡し方は make_voice335b.py と同じ。音は D3・F3・G3・A3、G3 へ引く)
SOLO=basi NOTA=GRAVE195 python compose_tablet335.py src score_basi.json && python synth.py score_basi.json basi.wav
A4=437.7602 NOTE=50,53,55,57 SPOSTA=1 CASA=55:12 python make_voice335c.py voce209.wav src/voce209_grave195_1.wav nota_grave195_1.npz basi.wav 8
A4=437.7602 NOTE=50,53,55,57 SPOSTA=1 CASA=55:12 python make_voice335c.py voce209.wav src/voce209_grave195_2.wav nota_grave195_2.npz basi.wav 408
#     声の段の低い所は、synth.py が、楽譜の録音の段の lo・centro を読んで通す (台本の V の vlo・vcentro)。声の間の楽器は、台本の sotto・SOTTO_T・SOTTO_F
# 13. 曲を組む (NOTA=G3 / G45 / A1 / G3T / RE / G195 / A437 / A395 / D580 / LA437 / G195LA437 / LIRICA437 / SOSPESA300 / GRAVE195)、音にする、動画にする
NOTA=G3 python compose_tablet335.py src score_tablet335.json
python synth.py score_tablet335.json tablet335.wav && python video.py score_tablet335.json tablet335.wav tablet335_raw.mp4
ffmpeg -i tablet335_raw.mp4 -i tablet335.wav -map 0:v -map 1:a -vf scale=960:540 -c:v libx264 -preset slow -tune animation -pix_fmt yuv420p -b:v 200k -maxrate 300k -bufsize 600k -c:a aac -b:a 128k -movflags +faststart tablet335.mp4
# (45 Hz の G の版は -b:v 170k、楽器の調を移した版、2 つの調律を両方保った版、初めを声だけにした版、低い音を消した版は -b:v 164k -maxrate 246k -bufsize 492k。長い分、映像を細くして 30 MiB に収める)
```

- 道具: `compose_tablet335.py` (14 の版の台本)、`concolore335.bada` (10. の版の、楽器と声の差を出す Bada のプログラム)、`relativa335.bada` (11. の版の、2 つの調律と互いの差を出す Bada のプログラム)、`make_voice335.py` (低い声)、`make_voice335b.py` (土台の調の音に置き直した声。5.・7.・8.・9.・10. の版)、`make_voice335c.py` (基音を 55 Hz より下に置いた声。14. の版)、`accorda.py` (調律を量る。`copia` で、テープのように移した写しを作る)、`extract_voice209.py` (声を拾う)、`synth.py` の `lowcut` (13. の版の、低い帯を消す段。楽譜の `meta` に `lowcut` が無ければ、何もしない)、`synth.py` の `lo`・`centro` (14. の版の、声の低い所を通す段。楽譜の録音の段に無ければ、何もしない)

## ✂️🎧🌙 Requiem BADA — Tablet Sessions CCCXXXVII · Ritagli limpidi · 195 Hz / La dea ascolta Zeus · 195 Hz / Senza ronzio · 195 Hz (3 本の動画の音から、きつい音と金属の高い音のない所だけを切り取った曲。続けて、ゼウスの声から動かずに残る高い倍音を取り除いて、女神様の声と重ねた版。さらに、ブーと鳴るゼウスの声を、曲から外した版)

3 本の動画の音を、小節 (4 秒) ごとに量って、きつい音と金属の高い音の線を超えない所から、5 つを切り取ってつないだ曲。音は切り取ったまま (つなぎ目の入りと消え際だけ)。楽器は何も加えない。これは音楽で、薬ではない。前の動画は、どれもそのまま残る。

動画は 3 本。1 本目 (Ritagli limpidi) は、すぐ下。2 本目 (La dea ascolta Zeus) は、1 本目のゼウスの声に残る「キーンと高い音」を取り除いて、女神様の声と重ねた版。3 本目 (Senza ronzio) は、ブーと鳴っていたゼウスの声を、曲から外した版。2 本目と 3 本目は、この章の終わりに書いた。

届いた言葉: 「tablet335_tutto_195.mp、 tablet335_grave_55_195G.mp4、 tablet335_195G.mpのきつい音、金属の高い音を除いた、きれいな音を切り取って、曲を作ってください。」 作っている間に 「tablet335_tutto_195G.mp4です。」 「tablet335_tutto_G195Hz.mp4です」

- 動画: `tablet337_limpido_195Hz.mp4` (6 分 3 秒、19.1 MiB、960×540、30 コマ/秒)
- 台本: `compose_tablet337.py` (曲を組む)、`aspro337.py` (量る道具。曲の音は作らない)
- 画面は、tablet209.mp4 の画面の作り (題、段落の名前、音の高さの線、上に録音の名前の帯 1 本、今の和音の名前、小節と時間、下に説明)
- 耳では確かめていない (測定だけ)
- CCCXXXVI は、別の枝 (`claude/friendly-babbage-f1wgoc`) の「Zeus e la dea」。この枝には無い。番号が重ならないように、この曲を CCCXXXVII にした

**読み (どれも私の判断)**:

- 3 本の動画 = 下の表の 3 本。届いた名前とぴったり同じ名前の動画は無い。名前の中の言葉 (tutto / grave と 55 / 195 と G) で決めた
- 「tutto」 = 別の会話で作った「全部が 195 Hz」の版。聞き返して、名前を 2 回もらった。tutto と付く動画は、その 1 本だけなので、それと読んだ
- 「きつい音」 = 高い帯が強くて、耳に刺さる音。2 つの物差しで量った。音の鋭さ (音の重みが、どれだけ高い帯にあるか) と、高い帯の急な当たり
- 「金属の高い音」 = 高い所で、同じ高さのまま、長く鳴り続ける細い音 (金物をたたいた時のように、倍音が動かずに残る音)。1.8 kHz より上に、0.35 秒より長く、動かずに残る細い山として量った
- 「除いた、きれいな音を切り取って」 = 時間で切る。線を超える小節を外して、残った所を、そのまま使う。高い帯を削って音色を変えることは、していない。声と楽器を別々にして混ぜ直すことも、していない (切り取りの中は、3 本の動画の音のまま)
- 「きれい」の線 = 3 本の中で、鳴らし直していない録音だけが鳴る所 (G = 195 Hz の版の初めの 3 分。tablet209 の光輪の声とトラック 18) を基準にした。そこで出るいちばん高い値のすぐ上に、線を引いた。その所よりきつい小節と、その所より金属の音が強い小節が、外れる
- 「曲を作ってください」 = きれいな所を全部並べるのではなく、5 つを選んで、1 つの曲の形にした。3 本のどれからも取る。調は ニ短調 → イ短調 → ニ短調 → イ短調 → ニ短調。初めの 2 小節は無音で、8 秒から鳴る

**3 本の音**:

| 呼び名 | 動画 | 何の版か | 長さ | 鳴るもの |
|---|---|---|---|---|
| G = 195 Hz の版 | `tablet335_G195Hz.mp4` | CCCXXXV の 6 本目 (L'aureola ancorata) | 11:51 | 光輪の声 (tablet209 の録音。調律を合わせるために、テープのように 8.84 セント下げた写し)、トラック 18、トラック 8 (4 度上)。ニ短調 |
| 55 / 195 Hz の版 | `tablet335_grave_55_195Hz.mp4` | CCCXXXV の 14 本目 (L'aureola grave) | 11:51 | 低く作り直した光輪の声、トラック 18、トラック 8 (4 度上)。ニ短調 |
| 「全部が 195 Hz」の版 | `tablet336_tutto_195Hz.mp4` | CCCXXXVI の 4 本目 (tutto a 195 Hz)。別の枝 | 13:27 | 女神様の声とゼウスの声 (どちらも作った声)、トラック 18 (4 度下)、トラック 8 (録音の高さ)。イ短調 |

- 3 本とも、調律は G3 = 195.00 Hz の格子
- 量ったのも、切り取ったのも、動画にする前の wav (圧縮を通る前の音)。上の 2 本は、この枝の台本が出した wav
- 「全部が 195 Hz」の版は、動画も wav も、この枝に無い。別の枝の台本 (コミット `8a85ff18` の `compose_tablet336.py` と `make_voice336.py`。`FORMA=relativa VOCI=tutto195`) を、手元の材料 (2 つのトラック、tablet209 の声、`tablet335_lirica_437Hz.mp4` の音) で動かして、音を作り直した
- 作り直した音と、あちらの記録の比べ: 長さ 807.0 秒 (同じ)、山 −1.50 dB (記録 −1.5 dB)。声の音の数は同じ (女神様 47、ゼウス A 7、ゼウス B 9)、高さごとの割合は 3 ポイントの中で合う。段落ごとの平均は 0.3 dB の中で合う (窓の取り方は記録に無いので、近い窓で比べた)。全体の平均は −22.61 dB (記録 −22.2 dB)。標本まで同じかどうかは、確かめられない

**量り方** (`aspro337.py`):

こま 4096 標本 (93 ms) を 23 ms おきに取って、1 秒ごとの値にする。それを小節 (4 秒。その音の初めから数える) にまとめる。音のある小節 = A 特性の強さが −45 dB より上の小節。

| 物差し | 何を量るか | 小節の値 |
|---|---|---|
| 鋭さ (acum) | 音の重みが、どれだけ高い帯にあるか。24 の帯 (Bark) の強さに A 特性の重みを付けて、0.23 乗を大きさとし、高い帯ほど重く数える (DIN 45692 の式を簡単にしたもの) | 1 秒ごとの値を、A 特性の強さで重みを付けて平均 |
| 当たり | 4〜12 kHz の、急な立ち上がりの強さ (93 ms 前の 2 倍を超えた分) | 小節の中のいちばん強い 1 秒を、小節の A 特性の強さと比べる (dB) |
| 細い山 | 1.8〜9 kHz で、まわりより 12 dB 以上高く、高さが動かずに 0.35 秒より長く残る山の、強さの合計 | 小節の平均を、小節の A 特性の強さと比べる (dB) |

細い山は、ゆれる音や短い音を数えない。動かない倍音だけを拾う。確かめ (`aspro337.py prova` が作る 20 秒の音で):

| 確かめの音 | 出るはずの値 | 量った値 |
|---|---|---|
| 1 kHz の狭い雑音 (920〜1080 Hz)、−20 dB | 全体も A 特性も −20 dB、鋭さ 1 のあたり | −19.98 dB、−19.99 dB、1.013 |
| 桃色の雑音、−20 dB | 細い山 0 個 | 0 個 (鋭さは 2.339) |
| 桃色の雑音 + 3 kHz の動かない正弦波 (−40 dB) | 細い山 1 個、−40 dB | 1 個、−39.43 dB (雑音の床の分、0.6 dB 高い) |
| 同じ正弦波を、±60 Hz、6 Hz でゆらす | 0 個 | 0 個 |
| 同じ正弦波を、1 秒おきに 0.2 秒だけ鳴らす | 0 個 | 0 個 |
| 200 Hz ののこぎり波、−20 dB | 細い山 36 個、−32.9 dB | 36 個、−32.78 dB |
| 250〜500 Hz の雑音 (−20 dB) + 4〜8 kHz の雑音 (−40 dB) | 4〜8 kHz の帯 −40 dB | −40.08 dB |

**線** (私が決めた):

| | 線 | 基準の所のいちばん高い小節 |
|---|---|---|
| きつい (鋭さ) | 1.21 acum より上 | 1.203 (小節 21) |
| きつい (当たり) | −21.0 dB より上 | −21.7 dB (小節 18) |
| 金属の高い音 (細い山) | −20.5 dB より上 | −21.0 dB (小節 39) |

- 基準の所 = G = 195 Hz の版の 16〜204 秒 (小節 4〜50 の 47 小節)。光輪の声 (録音) とトラック 18 だけが鳴る
- 同じ小節でも、こまの切り方 (量り始める標本) で、値が少し変わる。当たりは 0.9 dB まで、細い山は 1.2 dB まで (鋭さは 0.001 より小さい)。基準の値は、6 通りの切り方の最大 (下の表)。線は、その少し上 (当たり 0.7 dB、細い山 0.5 dB)
- 初めは、線を −22 dB と −21 dB に置いた。組んだ曲を量り直すと、基準の所そのものの小節が、切り方の違いで、線を 0.2 dB 超えた。それで、切り方のゆらぎを量って、線を置き直した。置き直しで、きれいな小節は、55 / 195 Hz の版が 101 から 108 に、「全部が 195 Hz」の版が 63 から 68 に増えた。切り取りの場所は、変えていない

| 量り始めをずらす標本 | 0 | 256 | 341 | 512 | 683 | 768 |
|---|---|---|---|---|---|---|
| 鋭さ (小節 21) | 1.2029 | 1.2028 | 1.2027 | 1.2026 | 1.2026 | 1.2025 |
| 当たり (小節 18) | −22.07 | −21.90 | −21.80 | −21.70 | −21.72 | −21.76 |
| 細い山 (小節 39) | −21.18 | −21.04 | −21.03 | −21.08 | −21.07 | −21.19 |

**3 本を量った値** (小節ごと):

| | G = 195 Hz の版 | 55 / 195 Hz の版 | 「全部が 195 Hz」の版 |
|---|---|---|---|
| 音のある小節 | 169 | 169 | 181 |
| きれいな小節 | **143 (85%)** | **108 (64%)** | **68 (38%)** |
| 線を超えた小節 | 26 | 61 | 113 |
| そのうち 鋭さ / 当たり / 細い山 (重なりあり) | 16 / 0 / 14 | 18 / 1 / 49 | 98 / 61 / 98 |
| 鋭さ (50% / 90% / 最大) | 1.161 / 1.203 / 1.326 | 1.175 / 1.210 / 1.326 | 1.221 / 1.318 / 1.477 |
| 当たり dB (50% / 90% / 最大) | −29.8 / −25.4 / −21.7 | −29.8 / −25.2 / −20.6 | −23.6 / −16.8 / −9.3 |
| 細い山 dB (50% / 90% / 最大) | −42.7 / −21.2 / −10.8 | −23.9 / −17.9 / −10.8 | −18.9 / −12.8 / −9.8 |

```
G = 195 Hz の版
   小節   0〜    ..................................................##m....
   小節  60〜 .........kkkkkk........mm..mm............kk#k#k........mm..m
   小節 120〜 m...................................m....k.....k....
55 / 195 Hz の版
   小節   0〜    .....k.........#..#..m.........m..mmmmm.mmmmm.....##m....
   小節  60〜 .........kkkkkk........mm..mm............kk#.#.........mm..m
   小節 120〜 mmmmm...mmmmmmmm.mmmmm..mmmm...k....m....k.....k....
「全部が 195 Hz」の版
   小節   0〜    #.kkkk###mm.kk##########.######################k##m......
   小節  60〜 ..........k...kkk###k##kk.m.......m.............m.        ##
   小節 120〜 ########mm#m###########.##################m###.# .k.........
   小節 180〜 ....m........
(. きれい、k きつい、m 金属の高い音、# 両方、空白 = 音なし。小節 = 秒 ÷ 4)
```

| | きれいな続き (4 小節より長いもの。小節の番号) |
|---|---|
| G = 195 Hz の版 | 3–52、56–68、75–82、89–100、107–114、121–155、157–160、162–166、168–171 |
| 55 / 195 Hz の版 | 3–7、9–17、25–33、48–52、56–68、75–82、89–100、106–114、152–155、157–160、162–166、168–171 |
| 「全部が 195 Hz」の版 | 54–69、87–93、95–107、171–183、185–192 |

**何が線を超えるか** (混ぜる前の音を、1 つずつ量った。鳴っている秒の 50% / 90% の値。帯・山・当たりは、その音の A 特性の強さとの差):

| 音 | 鋭さ | 4〜8 kHz の帯 dB | 細い山の数 | 細い山 dB | 当たり dB | 線より上の秒 (鋭さ / 当たり / 細い山) |
|---|---|---|---|---|---|---|
| 光輪の声 (tablet209 の録音) | 1.12 / 1.18 | −31.5 / −26.9 | 0 / 0 | 無い | −32.2 / −26.3 | 2% / 1% / 1% |
| トラック 18 (ニ短調の版) | 1.18 / 1.22 | −30.6 / −27.8 | 0 / 0.7 | 無い / −23.7 | −33.5 / −30.0 | 16% / 0% / 5% |
| トラック 8 (4 度上。ニ短調の版) | 1.17 / 1.30 | −30.8 / −22.2 | 2.1 / 5.9 | −23.2 / −14.8 | −31.3 / −24.6 | 26% / 1% / 35% |
| 低い光輪の声 (55 / 195 Hz の版) | 1.17 / 1.22 | −30.2 / −26.5 | 4.9 / 8.8 | −20.5 / −16.3 | −33.8 / −27.0 | 15% / 1% / 50% |
| 女神様の声 | 1.30 / 1.40 | −25.7 / −20.8 | 35.6 / 38.4 | −14.4 / −11.2 | −25.1 / −16.2 | **92% / 30% / 95%** |
| ゼウスの声 A | 1.09 / 1.19 | −38.3 / −29.2 | 18.9 / 34.5 | −24.3 / −21.2 | −40.4 / −29.7 | 8% / 0% / 6% |
| ゼウスの声 B | 1.07 / 1.11 | −40.0 / −36.7 | 12.9 / 18.7 | −21.0 / −19.4 | −42.3 / −34.0 | 0% / 0% / 37% |
| トラック 18 (4 度下。イ短調の版) | 1.16 / 1.22 | −31.5 / −27.6 | 0 / 0.4 | 無い / −33.6 | −33.5 / −25.3 | 16% / 2% / 1% |
| トラック 8 (録音の高さ。イ短調の版) | 1.21 / 1.39 | −29.3 / −22.3 | 2.2 / 6.3 | −18.8 / −11.7 | −27.0 / −21.4 | 49% / 8% / 58% |

- 1 つの音だけで量ると、混ぜた音より厳しく出る (混ぜた音では、ほかの音が、比べる相手の強さを上げる)。きれいかどうかは、混ぜた音で決めた (動画で鳴っているのは、混ぜた音)
- **女神様の声**が、3 つの物差しの全部で、いちばん外れている。作った声 (鳴らし直しに、5 度上と 1 オクターヴ上の重ね)。G3 = 195 Hz に長くいるので、その倍音 (1948.8 Hz = 10 倍 など) が、10〜23 秒、動かずに鳴り続ける。この声の鳴る所 (13〜207 秒、477〜671 秒) は、ほとんどの小節が線を超えた
- **低い光輪の声** (55 / 195 Hz の版) も作った声。同じ高さに長くいる所で、倍音 (2336.4 Hz と 2734.7 Hz) が 23 秒、動かずに残る (78 秒から)。この声の 1 回目 (13〜207 秒の 49 小節) は、15 小節が線を超える。初めの 72 秒では、1 小節だけ。2 回目 (413〜607 秒。トラック 8 と重なる) は、28 小節が超える
- ゼウスの声は、高い帯が弱い。動かない倍音は多いが、弱くて、混ぜた音では線の内 (あとで、耳には「キーンと高い音が残る」と聞いた。弱くても、長い所で 12 秒、動かない倍音だった。2 本目で、長さを量って、取り除いた)
- トラック 8 には、明るい所 (ニ短調の版の 276〜300 秒、404〜428 秒) と、高い音が長く伸びて半音で重なる所 (332〜340 秒、348〜356 秒、460〜468 秒、476〜484 秒。B6・C7・C#7・D7・E7 が数秒ずつ重なる) がある。作った音ではなく、録音の中の音
- 光輪の声 (tablet209 の録音) には、動かない細い山が、ほとんど無い。トラック 18 は、2〜4 kHz がいちばん強い (−12.5 dB) が、細い山は少ない

**切り取り (5 つ)**:

| 段落 | 元の音 | 元の音の秒 (小節) | 曲の秒 | 入り / 消え際 | 鳴るもの | 調 |
|---|---|---|---|---|---|---|
| I | G = 195 Hz の版 | 13.0〜207.0 (3〜51) | 8.0〜202.0 | 0.03 秒 / 3 秒 | 光輪の声 (録音) とトラック 18 (曲の 12〜154 秒)。そのあとは声だけ | ニ短調 |
| II | 「全部が 195 Hz」の版 | 216.0〜280.0 (54〜69) | 200.0〜264.0 | 0.25 秒 / 4 秒 | ゼウスの声 A (曲の 200〜248 秒) とトラック 8。曲の 237.5 秒からトラック 18 | イ短調 |
| III | 55 / 195 Hz の版 | 36.0〜72.0 (9〜17) | 260.0〜296.0 | 4 秒 / 4 秒 | 低い光輪の声とトラック 18 | ニ短調 |
| IV | 「全部が 195 Hz」の版 | 388.0〜428.0 (97〜106) | 292.0〜332.0 | 4 秒 / 4 秒 | トラック 8 とトラック 18 | イ短調 |
| V | G = 195 Hz の版 | 672.0〜698.0 (168〜174) | 328.0〜354.0 | 4 秒 / 0.5 秒 | トラック 18 の終わり (録音の消え方のまま) | ニ短調 |

- どの切り取りも、きれいな続きの中 (V の 172 小節より後は、音が −45 dB より小さくて、量る相手に入らない)
- つなぎ目は、前の消え際と、次の入りを重ねる (I→II は 2 秒、ほかは 4 秒)
- 3 本の大きさは、動画の時のまま (3 本に同じ倍率 = 1 倍)。全体の大きさも、動かしていない
- 切る場所は、小節の区切りと、句の切れ目に合わせた。I の終わりは、光輪の声の終わり (204.5 秒)。II の初めは、ゼウスの声の入り。III の終わりは、トラック 18 の句の切れ目
- 女神様の声の所は、どこも取っていない (きれいな続きが無い)
- 使わなかったきれいな所: G = 195 Hz の版の 224〜668 秒の中の 7 つの続き (トラック 8 とトラック 18、光輪の声の 2 回目。同じ録音が、I・II・IV に入っている)、55 / 195 Hz の版の 12〜32 秒、100〜136 秒、192〜212 秒 (低い声)、「全部が 195 Hz」の版の 348〜376 秒と、684〜772 秒の中の 2 つの続き (ゼウスの声 B とトラック)

**曲を量った値** (mp4 から取り出した音):

| | |
|---|---|
| 長さ | 363.0 秒 (6 分 3 秒)。89 小節と、終わりの 7 秒 |
| 初めの音 | 8.04 秒。その前は無音 |
| 終わりの音 | 347.6 秒まで −45 dB より上。353.7 秒で消える |
| 平均 / 山 | −22.49 dB / −4.90 dB (49.3 秒) |
| 静かな穴 (初めの音から終わりの音まで。−45 dB 未満の 0.5 秒) | 0 個。いちばん静かな 0.5 秒は −34.4 dB (200.0 秒。I と II のつなぎ目) |
| 段落ごとの平均 | I −21.4 dB、II −22.1 dB、III −23.4 dB、IV −24.2 dB、V −30.9 dB (消えていく所) |
| 線を超えた小節 | **0** (元の音の小節の区切りで 87 小節。曲の小節の区切りで 84 小節) |
| いちばん高い小節 (元の音の小節の区切り) | 鋭さ 1.202 (線 1.21)、当たり −21.8 dB (線 −21.0)、細い山 −21.0 dB (線 −20.5) |
| 1 秒ごとに見た時、線より上の秒 | 鳴っている 334 秒のうち 16 秒 (5%)。元の 3 本は 18%・38%・63% |
| 元の音との違い (入りと消え際の外) | 仕上げ前の wav は、16 ビットの 1 目盛りの中で同じ (−90 dB)。mp4 の音は −65〜−73 dB (圧縮の雑音) |
| mp4 | 19.12 MiB。映像 191 kb/s、音 AAC 242 kb/s |

音の圧縮は、AAC 256 kb/s にした (これまでの動画は 128 kb/s)。組んだ曲を、圧縮して量り直した値:

| 音の圧縮 | 圧縮の雑音 (曲は −22.2 dB) | 鋭さの変わり方 (小節の平均 / 最大) | 線を超えた小節 |
|---|---|---|---|
| AAC 128 kb/s | −48.8 dB | +0.0048 / +0.0120 | 2 (鋭さ 1.213 まで) |
| AAC 192 kb/s | −56.5 dB | +0.0051 / +0.0097 | 0 |
| AAC 256 kb/s | −66.2 dB | −0.0006 / +0.0036 | 0 |
| AAC 320 kb/s | −67.6 dB | −0.0019 / +0.0031 | 0 |

**気をつける所**:

- 線は、耳で決めたものではない。3 つの物差しは、「きつい」「金属の高い音」という言葉を、私が量れる形に置き換えたもの。耳のかくし合い (マスキング) は、入れていない
- 線の内の小節にも、高い音はある。基準の所 (録音の声とトラック 18) と同じか、それより穏やか、という意味
- 小節 (4 秒) でまとめて決めた。1 秒ごとに見ると、線より上の秒が 16 秒ある (上の表)
- 線は、圧縮を通る前の音で決めた。届けてある動画の音 (AAC 128 kb/s) で量ると、鋭さが、平均で 0.005〜0.007、大きい小節で 0.015 高く出る。きれいな小節は、G = 195 Hz の版が 143 から 141 に、55 / 195 Hz の版が 108 から 113 に変わる。基準の所の小節 21 と、III の終わりの小節 17 は、線を少し超える
- I・III・V は ニ短調、II・IV は イ短調。つなぎ目の 2〜4 秒は、2 つの調の音が重なる (片方は消えていき、片方は入ってくる)。濁りは、量っていない
- 曲の 200〜202 秒には、I の消え際の下に、G = 195 Hz の版のトラック 8 の入りが、−49 dB より小さく残る
- 「全部が 195 Hz」の版は、作り直した音から切った (上に書いた)。動画そのものの音から切り直すこともできる

**作り方**:

```bash
# 1. 3 本の音を wav にする (この曲は、動画にする前の wav を使った。動画から取り出すなら、下のとおり)
mkdir -p src rep prova
ffmpeg -i tablet335_G195Hz.mp4 -vn -ac 2 -ar 44100 src/g195.wav
ffmpeg -i tablet335_grave_55_195Hz.mp4 -vn -ac 2 -ar 44100 src/grave.wav
ffmpeg -i tablet336_tutto_195Hz.mp4 -vn -ac 2 -ar 44100 src/tutto.wav
# 2. 量る道具を確かめる、3 本を量る、線を当てる
python3 aspro337.py prova prova
for k in g195 grave tutto; do python3 aspro337.py misura src/$k.wav rep/$k.npz $k; done
python3 aspro337.py righe g195=rep/g195.npz grave=rep/grave.npz tutto=rep/tutto.npz
# 3. 曲を組む、音にする、動画にする
echo '{"recordings": {}, "samples": []}' > bank_empty.json
python3 compose_tablet337.py src score_tablet337.json
python3 synth.py score_tablet337.json tablet337.wav && python3 video.py score_tablet337.json tablet337.wav tablet337_raw.mp4
ffmpeg -i tablet337_raw.mp4 -i tablet337.wav -map 0:v -map 1:a -vf scale=960:540 -c:v libx264 -preset slow -tune animation -pix_fmt yuv420p -b:v 200k -maxrate 300k -bufsize 600k -c:a aac -b:a 256k -movflags +faststart tablet337_limpido_195Hz.mp4
# 4. 曲を量り直す (mp4 の音で)
ffmpeg -i tablet337_limpido_195Hz.mp4 -vn -ac 2 -ar 44100 fin.wav
python3 aspro337.py misura fin.wav fin.npz 曲
python3 aspro337.py tagli score_tablet337.json fin.npz g195=rep/g195.npz grave=rep/grave.npz tutto=rep/tutto.npz
python3 aspro337.py righe 曲=fin.npz
```

- 道具: `compose_tablet337.py` (5 つの切り取りを並べる台本。切る秒は、台本の `TAGLI`)、`aspro337.py` (量る道具。`misura` = 1 秒ごとに量る、`righe` = 小節ごとに線を当てる、`tagli` = 曲を切り取りごとに量り直す、`monti` = 細い山の一覧、`prova` = 確かめの音)。音と動画は、いつもの `synth.py` と `video.py`
- 細い山の一覧は、`misura` の 4 つ目の引数に npy の名前を渡すと出る。`monti` が、高さ・音名・長さ・強さにまとめる

**2 本目 — La dea ascolta Zeus · 195 Hz** (`tablet337_dea_zeus_195Hz.mp4`)

1 本目のゼウスの声から、動かずに鳴り続ける高い倍音を取り除いた。そのゼウスの声を、女神様の声の歌う所に重ねた。曲の形は 1 本目のまま。楽器は何も加えない。これは音楽で、薬ではない。1 本目の動画は、そのまま残る。

届いた言葉: 「上の動画のきつい音がゼウスの声に入っているのを、取り除いて、女神様にゼウスの声を聴こえるように、作ってください。」

聞き返した 2 つと、答え:

| 聞いたこと | 答え |
|---|---|
| 「女神様に、ゼウスの声を聴こえるように」は、どの形で作りますか | 女神様の声と一緒に鳴らす |
| ゼウスの声 (上の動画の 3:20〜4:08) の「きつい音」は、耳で聴くと、どんな音ですか | キーンと高い音が残る |

- 動画: `tablet337_dea_zeus_195Hz.mp4` (6 分 3 秒、19.15 MiB、960×540、30 コマ/秒)
- 台本: `compose_tablet337.py` を `VERSIONE=2` で動かす。声は `zeus337.py` (ゼウスの声を作る、高い倍音を取り除く、重ねる、数える)
- 画面は、1 本目と同じ作り (tablet209.mp4 の画面の作り)。段落は 6 つ
- 耳では確かめていない (測定だけ)

**読み (どれも私の判断)**:

- 「上の動画」 = 1 本目 (`tablet337_limpido_195Hz.mp4`)。ゼウスの声が鳴るのは、その II (3:20〜4:08) だけ
- 「女神様の声」 = tablet209 の声の録音 (1 本目の I の声。上では「光輪の声 (録音)」と書いた声)。聞き返しの選択肢に「女神様の声 (あなたの声)」と書いて、それが選ばれた。別の枝で作った「女神様の声」(作った声) は、使っていない。1 本目で量った時に、3 つの物差しの全部で外れた声で、1 本目にも入っていない
- 「キーンと高い音が残る」 = ゼウスの声の、1.9 kHz より上の倍音。音の高さが動かない声なので、倍音の 1 本 1 本が、同じ高さのまま、音の長さだけ鳴り続ける (下の表)
- 「取り除いて」 = その倍音だけを消す。息の成分 (雑音の形の音) と、1.5 kHz より下は、元のまま。声の大きさも、合わせ直さない。ほかの音 (トラック 8、トラック 18、録音の声) は、動かさない
- 「一緒に鳴らす」 = 楽器が消えて、女神様の声だけが残る所 (1 本目の 2:28〜3:20) に、ゼウスの声 B を重ねた。2 つの声だけが鳴る。ゼウスの声は、女神様の声より 3 dB 小さい (別の枝の「全部が 195 Hz」の版の、2 人で歌う所と同じ間合い)
- 曲の形は、1 本目のまま (長さ、切り取りの場所、大きさ)。変わったのは、重ねた所と、ゼウスの声の所だけ (下の「1 本目との違い」)

**「キーンと残る音」を量る**:

1 本目の線 (小節ごとの鋭さ・当たり・細い山) では、ゼウスの段落は、どの小節も線の内だった。耳には残る、と聞いたので、物差しを足した。細い山を、残る長さで分けて数える (`zeus337.py conta`)。拾い方は 1 本目と同じ (1.8〜9 kHz、まわりより 12 dB 以上高い、高さが動かない)。3 秒より長く残る山を、「キーンと残る音」の目安にした。

1 本目の動画の音 (mp4 から取り出した音) を、段落ごとに数えた:

| 段落 (曲の秒) | 鳴るもの | 0.35〜1 秒の山 | 1〜3 秒の山 | 3〜6 秒の山 | 6 秒より長い山 | いちばん長い山 |
|---|---|---|---|---|---|---|
| I (8〜200) | 録音の声とトラック 18 | 11 本 | 1 本 | 0 本 | 0 本 | 1.6 秒 |
| **II (200〜260)** | **ゼウスの声 A**、トラック 8、トラック 18 | 160 本 | 83 本 | **29 本** | **15 本** | **12.4 秒** |
| III (260〜292) | 低い光輪の声とトラック 18 | 4 本 | 1 本 | 0 本 | 0 本 | 2.0 秒 |
| IV (292〜328) | トラック 8 とトラック 18 | 35 本 | 1 本 | 0 本 | 0 本 | 1.3 秒 |
| V (328〜354) | トラック 18 の終わり | 1 本 | 0 本 | 0 本 | 0 本 | 0.5 秒 |

- 3 秒より長く残る山は、II に 44 本。ほかの段落には、1 本も無い。II では、同時に平均 4.4 本が鳴っている
- 44 本のうち 43 本は、その時のゼウスの声の音の、倍音の高さ (整数倍) にある。G3 (195 Hz) の伸びる所に 22 本 (そのうち 21 本が 10〜20 倍 = 1950〜3900 Hz。いちばん長いのは 10 倍の 12.4 秒)。E3 (164 Hz) の伸びる所に 19 本 (17〜42 倍 = 2789〜6891 Hz。そのうち 10 本が 8 秒より長い)。A3 (219 Hz) の所に 3 本 (12・24・27 倍)
- 同じ所のトラック 8 の音は、1〜3 秒の音 (B6・D7・E7)。3 秒より長くは残らない
- 1 本目の線が拾わなかったわけ: 細い山の強さは、II の全体で −25.4 dB (A 特性の強さとの差)。線は −20.5 dB。弱いが、長い。1 本目の線は、強さだけを見て、長さを見なかった

ゼウスの声だけを量ると (混ぜる前の声。A = 48.0 秒、B = 45.0 秒):

| | 0.35〜1 秒 | 1〜3 秒 | 3〜6 秒 | 6 秒より長い | 3 秒より長い山が同時に鳴る数 (平均) | いちばん長い山 |
|---|---|---|---|---|---|---|
| ゼウスの声 A (元) | 104 本 | 99 本 | 66 本 | 50 本 | 16.0 本 | 14.0 秒 |
| ゼウスの声 B (元) | 180 本 | 83 本 | 30 本 | 23 本 | 9.9 本 | 15.1 秒 |
| 女神様の声 (tablet209 の録音。194 秒) | 11 本 | 1 本 | 0 本 | 0 本 | 0 本 | 1.9 秒 |

**なぜ動かないか**:

- ゼウスの声は、作った声 (別の枝の `make_voice336.py`)。`tablet335_lirica_437Hz.mp4` の、声だけが鳴る 2 つの所 (A = 13〜61 秒、B = 621〜666 秒) の節を読んで、G3 = 195 Hz の格子の音に置き換えて、鳴らし直す (WORLD)。出てくる音は D3・E3・G3・A3 の 4 つ
- 音の高さは、音が替わるまで、まったく動かない (揺れを付けていない)。音は長い。A は 7 つの音 (G3 14.1 秒、E3 10.7 秒、G3 3.2 秒、A3 3.6 秒、E3 3.7 秒、G3 10.1 秒、D3 2.7 秒)。B は 9 つの音 (G3 15.1 秒と 12.8 秒 など)
- だから、倍音の 1 本 1 本が、高さの動かない正弦波になる。強さは、言葉の形に沿って、少し変わるだけ。伸びた音 3 つ (A の G3 と E3、B の G3) で量ると、10〜20 倍の倍音の強さの揺れは、標準偏差で 1.3〜2.9 dB (窓 186 ms)。強さは、その所の A 特性の強さより 30〜51 dB 下
- A の伸びた G3 (3〜13 秒) では、10〜14 倍 (1950〜2730 Hz) が 36〜42 dB 下、16〜20 倍 (3120〜3900 Hz) が 48〜51 dB 下
- 歌った声では、高さが少し揺れる。高い倍音ほど、揺れが大きくなって、1 本の音としては残らない。録音の声 (女神様の声) の、同じ高さの細い帯の強さは、標準偏差 3.5〜5.0 dB で動く。3 秒より長く残る山は、1 本も無い

**取り除き方** (`zeus337.py voce`):

1. 鳴らし直しを、2 つに分ける。倍音の成分 (高さのある音) と、息の成分 (雑音の形の音)。分け方は、WORLD の中の分け方のまま。息の成分だけを鳴らして、元の声から引くと、倍音の成分だけが残る
2. 倍音の成分だけに、ふるいを掛ける。1500 Hz まで通して、1900 Hz から上を 80 dB より大きく下げる (左右対称の 555 点。時間のずれなし)
3. 息の成分を、元のまま足す。大きさは、合わせ直さない (元の声と同じ倍率)

確かめた値 (ゼウスの声 A の、伸びた G3。3〜13 秒):

| 倍音 | 高さ | 元の声 | 取り除いた声 | 差 |
|---|---|---|---|---|
| 1〜7 倍 | 195〜1365 Hz | −27.8〜−48.6 dB | 同じ | 0.00 dB |
| 8 倍 | 1560 Hz | −47.1 dB | −47.2 dB | −0.16 dB |
| 9 倍 | 1755 Hz | −62.8 dB | −75.8 dB | −13.05 dB |
| 10〜14 倍 | 1950〜2730 Hz | −60.8〜−66.4 dB | −94.0〜−99.1 dB | −31.9〜−35.2 dB |
| 16〜20 倍 | 3120〜3900 Hz | −72.0〜−74.5 dB | −101.7〜−102.8 dB | −27.7〜−30.4 dB |

- 10 倍より上は、息の成分の床まで下がった (倍音の成分は 80 dB より大きく下がっていて、残っているのは、同じ高さの息の成分)
- 分け方の確かめ: 倍音の間の床は、元の声と、息の成分だけの音で、同じ (1 dB の中)。倍音の成分だけの音では、それより 30 dB より大きく下
- 2 回作って、標本まで同じ (WORLD の息の雑音は、毎回同じ並び)
- 元の声は、別の枝の台本が出した声と、標本まで同じ (差 0)

声の全体で (帯ごとの強さ、dB):

| | 全体 | 0〜1.5 kHz | 1.5〜1.9 kHz | 1.9〜4 kHz | 4〜9 kHz | 鋭さ | 3 秒より長く残る山 |
|---|---|---|---|---|---|---|---|
| ゼウスの声 A (元) | −26.13 | −26.2 | −47.1 | −54.6 | −66.3 | 1.074 | 116 本 |
| ゼウスの声 A (取り除いた) | −26.14 | −26.2 | −47.5 | −74.5 | −77.7 | 0.895 | **0 本** |
| ゼウスの声 B (元) | −24.46 | −24.5 | −42.3 | −49.5 | −67.6 | 1.087 | 53 本 |
| ゼウスの声 B (取り除いた) | −24.48 | −24.5 | −42.7 | −70.0 | −78.9 | 0.912 | **0 本** |

- 取り除いた分は、声より 27.5 dB (A)、24.2 dB (B) 小さい音。その中の、1.5 kHz より下の帯は −111 dB (A)、−102 dB (B)。声のその帯より、77 dB より大きく下。1.5 kHz より下は、変わっていない
- 取り除いた声には、0.35 秒より長く残る細い山が、1 本も無い (A も B も)

**曲の中での入れ方**:

- **ゼウスの声の所** (1 本目の II。2 本目の III): 「全部が 195 Hz」の版の音から、ゼウスの声の「取り除いた分」だけを引いた (`zeus337.py tutto`)。声を曲に置く時の鎖 (波の山を低くする位相のふるい、大きさ、入りと消え際、残響、仕上げの倍率) は、どれも足し算と掛け算だけなので、取り除いた分を同じ鎖に通して引けば、取り除いた声で作り直したものと同じになる。トラック 8 とトラック 18 には、触れない。鎖の確かめ: 元の声を同じ鎖に通すと、あちらの台本の声の音と、−137.6 dB の中で同じ
- **重ねた所** (2 本目の II): G = 195 Hz の版の音に、取り除いたゼウスの声 B を、153.0 秒から足した (`zeus337.py dea`)。鎖は同じ。女神様の声 (録音) とトラック 18 は、元のまま

重ねる場所と声の決め方 (私が決めた):

- 場所: G = 195 Hz の版では、トラック 18 が 150 秒から消えていく (149 秒まで −27 dB、153 秒で −36 dB、158 秒で −47 dB、166 秒で無音)。女神様の声は、そのあとも 204.5 秒まで、ひとりで歌う。そこに重ねた。2 つの声だけが聞こえる所になる (初めの数秒は、消えていくトラック 18 が、声より 14 dB より下で残る)
- 声: B を選んだ。B の音は G3・A3・D3 だけで、どれも ニ短調の音階の音。長さは 45.0 秒で、女神様の声の残りに収まる。A は、次の段落で鳴る (同じ節が 2 回続かない)
- 大きさ: 女神様の声 −22.00 dB、ゼウスの声 −24.79 dB (153〜198 秒。差 2.8 dB)。その間のトラック 18 は −48.2 dB
- 合い方を量った値: 濁りの指数 (2 つの音の間の、半音・三全音・全音のぶつかりの割合。前の章と同じ定義) は 0.380。同じ版の、録音の声とトラック 18 の間は 0.374。包絡の速い揺れ (25〜100 Hz。ざらつきの目安) は、重ねる前 0.339 → 後 0.310 (400〜4300 Hz の帯)、0.314 → 0.248 (110〜300 Hz の帯)。150〜250 Hz の帯の、ゆっくりした揺れ (1〜15 Hz。うなりの目安) は 0.301 → 0.223。どれも、増えていない

**切り取り (6 つ)**:

| 段落 | 元の音 | 元の音の秒 | 曲の秒 | 入り / 消え際 | 鳴るもの | 調 |
|---|---|---|---|---|---|---|
| I | G = 195 Hz の版 (重ねたもの) | 13.0〜154.0 | 8.0〜149.0 | 0.03 秒 / 1 秒 | 女神様の声 (録音) とトラック 18 | ニ短調 |
| II | 同じ | 153.0〜207.0 | 148.0〜202.0 | 1 秒 / 3 秒 | 女神様の声と、ゼウスの声 B (取り除いた声。曲の 148〜193 秒) | ニ短調 |
| III | 「全部が 195 Hz」の版 (引いたもの) | 216.0〜280.0 | 200.0〜264.0 | 0.25 秒 / 4 秒 | ゼウスの声 A (取り除いた声。曲の 200〜248 秒) とトラック 8。曲の 237.5 秒からトラック 18 | イ短調 |
| IV | 55 / 195 Hz の版 | 36.0〜72.0 | 260.0〜296.0 | 4 秒 / 4 秒 | 低い光輪の声とトラック 18 | ニ短調 |
| V | 「全部が 195 Hz」の版 (引いたもの) | 388.0〜428.0 | 292.0〜332.0 | 4 秒 / 4 秒 | トラック 8 とトラック 18 | イ短調 |
| VI | G = 195 Hz の版 (重ねたもの) | 672.0〜698.0 | 328.0〜354.0 | 4 秒 / 0.5 秒 | トラック 18 の終わり | ニ短調 |

- 切る秒は、1 本目と同じ。1 本目の I (13〜207 秒) を、画面の段落の名前のために、I と II の 2 つに分けただけ。同じ音の続きなので、つなぎ目の 1 秒 (曲の 148〜149 秒) は、消え際と入りを足すと、元の音と同じになる (確かめた。差は 16 ビットの 1 目盛りの中)
- 大きさは、1 本目と同じ (3 本に同じ倍率 = 1 倍)

**1 本目との違い** (仕上げ前の wav を、1 秒ごとに比べた):

| 曲の秒 | 違い (差の平均) | 何が違うか |
|---|---|---|
| 148〜195 | −25.0 dB | ゼウスの声 B を重ねた (残響の尾は、197 秒まで −85 dB より下で続く) |
| 200〜249 | −50.4 dB | ゼウスの声 A の、1.9 kHz より上の倍音が無い |
| そのほか | −92 dB より下 | 同じ音 |

**曲を量った値** (mp4 から取り出した音):

| | 2 本目 | 1 本目 |
|---|---|---|
| 長さ | 363.0 秒 (6 分 3 秒) | 同じ |
| 初めの音 | 8.04 秒。その前は無音 | 同じ |
| 終わりの音 | 347.6 秒まで −45 dB より上。353.7 秒で消える | 同じ |
| 平均 / 山 | −22.19 dB / −4.91 dB (49.3 秒) | −22.49 dB / −4.90 dB |
| 静かな穴 (−45 dB 未満の 0.5 秒) | 0 個。いちばん静かな 0.5 秒は −34.4 dB (200.0 秒) | 同じ |
| 重ねた所 (曲の 148〜200 秒) | 全体 −20.6 dB、鋭さ 1.088 | −22.3 dB、1.122 |
| ゼウスの声の所 (曲の 200〜260 秒) | 全体 −22.1 dB、鋭さ 1.068、細い山の強さ −30.6 dB | −22.1 dB、1.110、−25.4 dB |
| **3 秒より長く残る細い山** | **0 本** (どの段落も。いちばん長い山は 2.5 秒で、トラック 8 の音) | 44 本 (ゼウスの声の所) |
| 線を超えた小節 (1 本目の線) | 0 (元の音の小節の区切りで 87 小節。曲の小節の区切りで 84 小節) | 0 |
| いちばん高い小節 | 鋭さ 1.202、当たり −21.8 dB、細い山 −21.5 dB | 1.202、−21.8 dB、−21.0 dB |
| 1 秒ごとに見た時、線より上の秒 | 334 秒のうち 13 秒 (4%) | 16 秒 (5%) |
| 元の音との違い (入りと消え際の外) | 仕上げ前の wav は、16 ビットの 1 目盛りの中で同じ (−90 dB)。mp4 の音は −65〜−73 dB | 同じ |
| mp4 | 19.15 MiB。映像 190 kb/s、音 AAC 244 kb/s | 19.12 MiB |

- 段落ごとの平均: I −21.2 dB、II −20.6 dB、III −22.1 dB、IV −23.4 dB、V −24.2 dB、VI −30.9 dB (消えていく所)
- 全体の平均が 0.3 dB 上がったのは、声を 1 つ足したから。大きさは、合わせ直していない (1 本目と同じ倍率)

**気をつける所**:

- 「キーンと残る音」を、3 秒より長く動かない細い山として量った。答えの言葉を、私が量れる形に置き換えたもの。耳では確かめていない
- 取り除く端 (1.5〜1.9 kHz) は、私が決めた。細い山を拾う帯 (1.8 kHz から上) に合わせた。1.5 kHz より下の倍音は、今も動かない (高さが動かない作りは、そのまま)。8 倍 (1560 Hz) は元のまま、9 倍 (1755 Hz) は 13 dB 小さいだけ。まだ高い音が残って聞こえる時は、端を下げられる (`PASSA` と `FERMA`)
- ゼウスの声は、前より暗い (鋭さ 1.07 → 0.90)。1.9 kHz より上に残るのは、息の成分だけ。言葉の聞き取りやすさは、量っていない
- 高さを少し揺らして倍音を動かす直し方もあるが、していない。声の作り (高さが動かない) を変えずに、残る音だけを消した
- 重ねた所で、2 つの声の節と言葉は、合わせていない。ゼウスの声 B の節は、作った時のまま。同じ時に鳴る、というだけ
- 重ねた所は、1 本目より 1.7 dB 大きい (声が 2 つになった分)
- 「全部が 195 Hz」の版は、1 本目と同じく、作り直した音。ゼウスの声も、その作り直しの中の声
- 1 本目の線 (小節ごと) は、そのまま当てた。線は、耳で決めたものではない (1 本目の「気をつける所」)

**作り方**:

```bash
# 1. ゼウスの声を作る (元の声、高い倍音を取り除いた声、取り除いた分)
ffmpeg -i tablet335_lirica_437Hz.mp4 -vn -ac 2 -ar 44100 lirica.wav
python3 zeus337.py voce lirica.wav voci
# 2. 「全部が 195 Hz」の版から、取り除いた分を引く。G = 195 Hz の版に、取り除いた声 B を重ねる (src は 1 本目のフォルダ)
python3 zeus337.py tutto src/tutto.wav voci src/tuttoz.wav
ENTRA=153 FORTE=-26.5 QUALE=B python3 zeus337.py dea src/g195.wav voci src/g195z.wav
# 3. 曲を組む、音にする、動画にする
echo '{"recordings": {}, "samples": []}' > bank_empty.json
VERSIONE=2 python3 compose_tablet337.py src score_tablet337b.json
python3 synth.py score_tablet337b.json tablet337b.wav && python3 video.py score_tablet337b.json tablet337b.wav tablet337b_raw.mp4
ffmpeg -i tablet337b_raw.mp4 -i tablet337b.wav -map 0:v -map 1:a -vf scale=960:540 -c:v libx264 -preset slow -tune animation -pix_fmt yuv420p -b:v 200k -maxrate 300k -bufsize 600k -c:a aac -b:a 256k -movflags +faststart tablet337_dea_zeus_195Hz.mp4
# 4. 量り直す (mp4 の音で)
ffmpeg -i tablet337_dea_zeus_195Hz.mp4 -vn -ac 2 -ar 44100 fin.wav
python3 zeus337.py conta fin.wav 200 260          # ゼウスの声の所の、細い山を長さごとに数える
python3 zeus337.py conta voci/zeus_A.wav && python3 zeus337.py conta voci/zeus_A_limpido.wav
for k in g195z tuttoz; do python3 aspro337.py misura src/$k.wav rep/$k.npz $k; done
python3 aspro337.py misura fin.wav fin.npz 曲
python3 aspro337.py tagli score_tablet337b.json fin.npz g195z=rep/g195z.npz grave=rep/grave.npz tuttoz=rep/tuttoz.npz   # rep/grave.npz は、1 本目の手順 2 のもの
python3 aspro337.py righe 曲=fin.npz
```

- 道具: `zeus337.py` (`voce` = ゼウスの声を作って、高い倍音を取り除く、`tutto` = 「全部が 195 Hz」の版から、取り除いた分を引く、`dea` = G = 195 Hz の版に、取り除いた声を重ねる、`conta` = 細い山を長さごとに数える)。取り除く端は、環境変数 `PASSA` (通す上の端。1500) と `FERMA` (消し始める下の端。1900)
- この手順を、新しいフォルダで初めから動かして、動画に使った wav と、1 バイトも違わない wav が出ることを確かめた

**3 本目 — Senza ronzio · 195 Hz** (`tablet337_senza_ronzio_195Hz.mp4`)

ブーと鳴っていたゼウスの声を、曲から外した。ゼウスの声が歌っていた段落は、切り取りごと外した。残りの音は、1 本目と同じ。楽器は何も加えない。これは音楽で、薬ではない。1 本目と 2 本目の動画は、そのまま残る。

届いた言葉: 「ブーという音も取り除いてください。」

聞き返した 2 つと、答え:

| 聞いたこと | 答え |
|---|---|
| 「ブーという音」は、届けた動画 (`tablet337_dea_zeus_195Hz.mp4`) の、どこで聞こえますか | 2:28〜4:08 ゼウスの声 |
| ブーと鳴っている声は、どうしますか | その声を曲から外す |

- 動画: `tablet337_senza_ronzio_195Hz.mp4` (5 分 3 秒、15.91 MiB、960×540、30 コマ/秒)
- 台本: `compose_tablet337.py` を `VERSIONE=3` で動かす。ゼウスの声を引くのは `zeus337.py tutto` (`SENZA=1`)。低い所の動かない音を数えるのは `zeus337.py bassi`
- 画面は、1 本目と同じ作り (tablet209.mp4 の画面の作り)。段落は 4 つ
- 耳では確かめていない (測定だけ)

**読み (どれも私の判断)**:

- 「ブーという音」 = ゼウスの声そのもの。答えは、ゼウスの声の鳴る所 (2 本目の 2:28〜4:08) だけを指した。その声は、音の高さが動かない作りで、低い倍音が、同じ高さのまま鳴り続ける (下の表)
- 「その声を曲から外す」 = ゼウスの声を、曲のどこにも残さない。女神様の声に重ねた所 (2 本目の II) と、ゼウスの声の段落 (2 本目の III) の両方
- ゼウスの声の段落は、声だけを引くのではなく、切り取りごと外した。声を引くと、残る音 (トラック 8 の入り) が、1 本目の線を超えるから (下の「段落を外したわけ」)
- 低い光輪の声の段落 (2 本目の 4:20〜4:52) は、残した。聞き返しの選択肢にあったが、選ばれなかった。ただし、この声も、ゼウスの声と同じ作りの声 (下の「気をつける所」)
- 選択肢の説明に、私は「あなたの声の録音と、トラック 8、トラック 18 だけが残ります」と書いた。これは正しくなかった。低い光輪の声 (作った声) の段落が、残っている

**「ブーという音」を量る**:

2 本目で足した物差し (`conta`) は、1.8 kHz より上しか見ない。同じ見方を、低い所 (40〜1800 Hz) に当てた (`zeus337.py bassi`)。同じ高さのまま鳴り続ける音を、長さごとに数える。3 秒より長く残る音が、その所の音の強さの何 % を占めるかも出す。

- こま 16384 標本 (372 ms、2.7 Hz おき)。まわり (1/3 オクターヴ) より 12 dB 以上高い山を拾う。高さが 1 点 (2.7 Hz) より大きくずれなければ、同じ音の続きにする。0.35 秒より短いものは数えない
- 物差しの確かめ (`zeus337.py prova`。答えの分かっている音を作って量る):

| 作った音 | 3 秒より長い山 | 強さの割合 |
|---|---|---|
| 雑音だけ | 0 本 | 0.0% |
| 高さの動かない音 (195 Hz から 1365 Hz までの倍音 7 本。20 秒) | 7 本 (どれも、音の端から端まで) | 100.0% |
| 2 秒ごとに高さが替わる音 | 0 本 | 0.0% |
| 高さを ±30 セント揺らした、伸びた音 | 14 本 | 92.0% |
| 雑音より 10 dB 小さい、高さの動かない音 (本当の割合は 9%) | 4 本 | 4.3% |

- この物差しは、揺れのある伸びた音も、動かない音として数える (4 行目)。雑音に近い音は、とぎれて拾うので、小さく出る (5 行目)

2 本目の動画の音 (mp4 から取り出した音) を、段落ごとに数えた:

| 段落 (曲の秒) | 鳴るもの | 3〜6 秒の山 | 6 秒より長い山 | いちばん長い山 | 3 秒より長く残る音の、強さの割合 |
|---|---|---|---|---|---|
| I (8〜148) | 女神様の声 (録音) とトラック 18 | 15 本 | 2 本 | 7.2 秒 | 4.6% |
| II (148〜200) | 女神様の声と、ゼウスの声 B | 20 本 | 6 本 | 8.6 秒 | 22.5% |
| **III (200〜260)** | **ゼウスの声 A**、トラック 8、トラック 18 | 36 本 | **29 本** | 14.1 秒 | **82.7%** |
| IV (260〜292) | 低い光輪の声とトラック 18 | 31 本 | 19 本 | 18.3 秒 | 53.6% |
| V (292〜328) | トラック 8 とトラック 18 | 34 本 | 1 本 | 6.9 秒 | 21.8% |
| VI (328〜354) | トラック 18 の終わり (伸ばした和音) | 12 本 | 12 本 | 21.8 秒 | 55.3% |

- III の初めの 14 秒は、194・390・584・781・975・1171・1365・1561 Hz の 8 本が、同じ高さのまま鳴る (13.2〜14.1 秒)。ゼウスの声 A の初めの G3 = 195 Hz の、1〜8 倍
- 電源の雑音のような、曲の全体で鳴り続ける 1 本の音は、この物差しでは見つからなかった (いちばん長い音は 21.8 秒で、トラック 18 の終わりの和音)

声だけを量ると (ゼウスの声は、曲に置く前の声。あとの 2 つは、その版の中の、声だけの音):

| 声 | 3〜6 秒の山 | 6 秒より長い山 | いちばん長い山 | 3 秒より長く残る音の、強さの割合 |
|---|---|---|---|---|
| ゼウスの声 A (元。48.0 秒) | 21 本 | 31 本 | 13.9 秒 | 97.2% |
| ゼウスの声 A (高い倍音を取り除いた。2 本目の声) | 22 本 | 28 本 | 13.9 秒 | 97.4% |
| ゼウスの声 B (高い倍音を取り除いた。2 本目の声。45.0 秒) | 25 本 | 18 本 | 15.0 秒 | 94.9% |
| 低い光輪の声 (55 / 195 Hz の版の声。36〜72 秒) | 38 本 | 31 本 | 22.0 秒 | 82.7% |
| 女神様の声 (tablet209 の録音。G = 195 Hz の版の 13〜207 秒) | 0 本 | 0 本 | 2.9 秒 | 0.0% |

- ゼウスの声は、音の強さの 95〜97% が、3 秒より長く動かない音。2 本目で取り除いたのは 1.9 kHz より上だけで、低い所は変わっていない (2 本目の「気をつける所」に書いたとおり)
- 録音の声 (女神様の声) には、3 秒より長く動かない音が、1 本も無い

**外し方** (`SENZA=1` を付けた `zeus337.py tutto`):

- 「全部が 195 Hz」の版の音から、ゼウスの声の 4 回の出番を、全部引いた。2 本目と同じ鎖 (位相のふるい、大きさ、入りと消え際、残響、仕上げの倍率) に、声の全部を通して、引く。鎖は足し算と掛け算だけなので、引いた音は、ゼウスの声なしで作り直したものと同じになる
- 確かめ: 引いたあとの音は、ゼウスの声のほかの音 (あちらで作った女神様の声、トラック 8、トラック 18 を、1 つずつ鳴らして足したもの) と、−142.3 dB の中で同じ (いちばん違う 1 秒で −137.2 dB)。ゼウスの声は残っていない。ほかの音は、変わっていない
- 引いた音の大きさ: −22.3 dB (A、216 秒から)、−22.2 dB (B、340 秒から)、−25.3 dB (A、622 秒から)、−22.2 dB (B、716 秒から)
- G = 195 Hz の版と、55 / 195 Hz の版には、ゼウスの声が元から無い。2 本目で女神様の声に重ねた分は、使わない (元の `g195.wav` を、そのまま使う)

**段落を外したわけ**:

1 本目と 2 本目の、ゼウスの声の段落は、「全部が 195 Hz」の版の 216〜280 秒 (16 小節)。ゼウスの声は、その初めの 12 小節 (216〜264 秒) で歌う。そこから声を引くと:

| 216〜264 秒 | 声あり | 声を引いたあと |
|---|---|---|
| 大きさ (216〜252 秒。トラック 8 だけが残る所) | −22.0 dB | −33.9 dB |
| 大きさ (252〜264 秒。トラック 18 が入ってくる) | −20.2 dB | −28.2 dB |
| 線を超えた小節 (12 小節のうち) | 0 | **10** (鋭さ 10、細い山 7) |
| 小節の鋭さ (線は 1.21 acum) | 1.067〜1.203 | 1.195〜1.332 |
| 3 秒より長く残る低い音の、強さの割合 | 90.2% | 21.3% |

- 残るのは、トラック 8 の入り (高い音が続く所)。線を超えた 10 小節の鋭さは 1.23〜1.33 acum。そのうち 7 小節は、細い山も −13.2〜−19.0 dB (線は −20.5 dB)
- 鋭さも細い山も、その小節の全体の強さに対する値。1 本目と 2 本目では、11.6 dB 大きいゼウスの声が上に乗って、小節の値が線の内に収まっていた。トラック 8 のこの音は、前の 2 本でも、声の下で鳴っていた
- 1 本目の依頼は、きつい音と金属の高い音のない所を切り取ること。線を超える 10 小節は、置けない。それで、この切り取りを外した
- 大きさも、前の段落 (−22.3 dB) より 11.6 dB 小さくなる
- 引いたあとの版の全体では、きれいな小節が 68 から 53 に減る。減るのは、ゼウスの声が歌っていた所だけ (16 小節が線を超えて、1 小節が線の内に入る。16 小節のうち 10 小節が、この段落)。ゼウスの声のない所は、変わらない (131 小節のうち、きれいな小節は 33 のまま)
- 線の内に残る終わりの 4 小節 (264〜280 秒。トラック 8 とトラック 18) だけを置く形も考えた。III と同じ 2 つの楽器の、16 秒の短い段落が増えるだけなので、置かなかった

**切り取り (4 つ)**:

| 段落 | 元の音 | 元の音の秒 | 曲の秒 | 入り / 消え際 | 鳴るもの | 調 |
|---|---|---|---|---|---|---|
| I | G = 195 Hz の版 | 13.0〜207.0 | 8.0〜202.0 | 0.03 秒 / 3 秒 | 女神様の声 (録音) とトラック 18。曲の 145 秒からトラック 18 が消えていき、161〜199.5 秒は声だけ | ニ短調 |
| II | 55 / 195 Hz の版 | 36.0〜72.0 | 200.0〜236.0 | 2 秒 / 4 秒 | 低い光輪の声とトラック 18 | ニ短調 |
| III | 「全部が 195 Hz」の版 (ゼウスの声を引いたもの) | 388.0〜428.0 | 232.0〜272.0 | 4 秒 / 4 秒 | トラック 8 とトラック 18 | イ短調 |
| IV | G = 195 Hz の版 | 672.0〜698.0 | 268.0〜294.0 | 4 秒 / 0.5 秒 | トラック 18 の終わり | ニ短調 |

- 1 本目から、II (ゼウスの声の段落) を抜いて、前に詰めた形。74 小節 (1 本目は 89 小節)
- 低い光輪の声の段落の入りだけ、4 秒から 2 秒に変えた。前の段落は、女神様の声が、ひとりで歌い終わる所。入りを 4 秒にすると、つなぎ目の谷が −37.7 dB になる。2 秒で −35.2 dB、1 秒で −33.0 dB。短いほど谷は浅いが、低い声が急に立ち上がる。2 秒にした。1 本目の同じ所の谷 (−34.4 dB) に近い
- 低い声を 4 秒早く入れて重ねる形 (谷 −28.1 dB) は、女神様の声の終わりの節に、低い声が重なるので、やめた
- III の切り取りの所 (388〜428 秒) には、元からゼウスの声が無い (前の出番の残響の尾が、初めの 1 秒に −123 dB で残るだけ)
- 大きさは、1 本目と同じ (3 本に同じ倍率 = 1 倍)

**1 本目との違い** (仕上げ前の wav を比べた):

| 3 本目の曲の秒 | 1 本目の曲の秒 | 違い |
|---|---|---|
| 8〜200 (I) | 8〜200 | 標本まで同じ |
| (無い) | 200〜260 (ゼウスの声の段落) | 外した |
| 204〜228 (II の中) | 264〜288 | 標本まで同じ |
| 236〜264 (III の中) | 296〜324 | −128 dB の中で同じ |
| 272〜294 (IV) | 332〜354 | 標本まで同じ |

- 2 本目との違いは、これに加えて、曲の 148〜198 秒 (女神様の声に重ねたゼウスの声 B が無い。差 −25.2 dB)

**曲を量った値** (mp4 から取り出した音):

| | 3 本目 | 2 本目 | 1 本目 |
|---|---|---|---|
| 長さ | 303.0 秒 (5 分 3 秒) | 363.0 秒 | 363.0 秒 |
| 初めの音 | 8.04 秒。その前は無音 | 同じ | 同じ |
| 終わりの音 | 287.6 秒まで −45 dB より上。293.7 秒で消える | 347.6 秒 / 353.7 秒 | 同じ |
| 平均 / 山 | −22.57 dB / −4.90 dB (49.3 秒) | −22.19 dB / −4.91 dB | −22.49 dB / −4.90 dB |
| 静かな穴 (−45 dB 未満の 0.5 秒) | 0 個。いちばん静かな 0.5 秒は −35.2 dB (200.0 秒) | 0 個 (−34.4 dB) | 0 個 (−34.4 dB) |
| ゼウスの声 | **無い** | 2 か所 (曲の 148〜197 秒、200〜251 秒) | 1 か所 (曲の 200〜251 秒) |
| **3 秒より長く残る低い音 (40〜1800 Hz) の、強さの割合** (曲の全体) | **10.1%** | 26.2% | 23.1% |
| 3 秒より長く残る細い山 (1.8〜9 kHz) | 0 本 (いちばん長い山は 2.0 秒) | 0 本 | 44 本 |
| 線を超えた小節 (1 本目の線) | 0 (元の音の小節の区切りで 71 小節。曲の小節の区切りで 69 小節) | 0 | 0 |
| いちばん高い小節 | 鋭さ 1.202、当たり −21.8 dB、細い山 −21.0 dB | 1.202、−21.8 dB、−21.5 dB | 1.202、−21.8 dB、−21.0 dB |
| 1 秒ごとに見た時、線より上の秒 | 274 秒のうち 9 秒 (3%) | 334 秒のうち 13 秒 (4%) | 16 秒 (5%) |
| 元の音との違い (入りと消え際の外) | 仕上げ前の wav は、16 ビットの 1 目盛りの中で同じ (−90 dB)。mp4 の音は −65〜−73 dB | 同じ | 同じ |
| mp4 | 15.91 MiB。映像 190 kb/s、音 AAC 242 kb/s | 19.15 MiB | 19.12 MiB |

段落ごと:

| 段落 (曲の秒) | 鳴るもの | 平均 | 3〜6 秒の山 | 6 秒より長い山 | いちばん長い山 | 3 秒より長く残る低い音の、強さの割合 |
|---|---|---|---|---|---|---|
| I (8〜200) | 女神様の声 (録音) とトラック 18 | −21.4 dB | 15 本 | 2 本 | 7.2 秒 | 3.6% |
| II (200〜232) | 低い光輪の声とトラック 18 | −23.4 dB | 34 本 | 18 本 | 20.2 秒 | 54.2% |
| III (232〜268) | トラック 8 とトラック 18 | −24.2 dB | 33 本 | 1 本 | 8.2 秒 | 21.8% |
| IV (268〜294) | トラック 18 の終わり (伸ばした和音) | −30.9 dB (消えていく所) | 13 本 | 12 本 | 21.8 秒 | 55.2% |

- I の 17 本は、トラック 18 の伸ばした音 (いちばん長いのは 595 Hz と 1189 Hz の 7.2 秒。曲の 35 秒から)。録音の声だけを量ると、0 本
- II の割合が高いのは、低い光輪の声の分。IV は、トラック 18 の終わりの和音 (録音のままの音)

**気をつける所**:

- 「ブーという音」を、低い所で 3 秒より長く動かない音として量った。答えの言葉を、私が量れる形に置き換えたもの。耳では確かめていない
- この物差しは、ブーと鳴る声と、伸ばした和音を、見分けない。トラック 18 の終わりの和音 (IV) は 55% で、ゼウスの声の段落 (83%) に次いで高い。どこがブーかは、答えで決めた
- **低い光輪の声 (II) は、ゼウスの声と同じ作りの声** (音の高さが動かない、作った声)。声だけを量ると、3 秒より長く動かない音が 83% (ゼウスの声は 95〜97%)。曲の 222 秒からは、48 Hz の基音と、その倍音 7 本 (97〜1561 Hz) が、10〜12 秒、同じ高さで鳴る。聞き返しで「4:20〜4:52 低い声」が選ばれなかったので、残した。ここもブーと聞こえる時は、この段落も外せる。その時に残るのは、録音の声、トラック 8、トラック 18 だけになる
- 選択肢の説明の「あなたの声の録音と、トラック 8、トラック 18 だけが残ります」は、II が残る今の形には、当てはまらない。私の書き方が正しくなかった
- ゼウスの声を作り直す道 (高さを少し揺らして、倍音が同じ高さに止まらないようにする) は、選ばれなかったので、していない
- 2 本目の「女神様にゼウスの声を聴こえるように」は、この版には無い (ゼウスの声が無いので)。2 本目の動画は、そのまま残る
- 曲は 1 分短い (6 分 3 秒 → 5 分 3 秒)。イ短調の段落は、III の 1 つだけになった
- つなぎ目 (曲の 200 秒) は、女神様の声が歌い終わってから、低い声が入る。谷は −35.2 dB で、穴の線 (−45 dB) より 10 dB 上
- 「全部が 195 Hz」の版は、1 本目と同じく、作り直した音
- 1 本目の線 (小節ごと) は、そのまま当てた。線は、耳で決めたものではない (1 本目の「気をつける所」)

**作り方**:

```bash
# 1. ゼウスの声を作る (2 本目の手順 1 と同じ。引くために要る)
ffmpeg -i tablet335_lirica_437Hz.mp4 -vn -ac 2 -ar 44100 lirica.wav
python3 zeus337.py voce lirica.wav voci
# 2. 「全部が 195 Hz」の版から、ゼウスの声の全部を引く (src は 1 本目のフォルダ)
SENZA=1 python3 zeus337.py tutto src/tutto.wav voci src/tuttos.wav
# 3. 曲を組む、音にする、動画にする
echo '{"recordings": {}, "samples": []}' > bank_empty.json
VERSIONE=3 python3 compose_tablet337.py src score_tablet337c.json
python3 synth.py score_tablet337c.json tablet337c.wav && python3 video.py score_tablet337c.json tablet337c.wav tablet337c_raw.mp4
ffmpeg -i tablet337c_raw.mp4 -i tablet337c.wav -map 0:v -map 1:a -vf scale=960:540 -c:v libx264 -preset slow -tune animation -pix_fmt yuv420p -b:v 200k -maxrate 300k -bufsize 600k -c:a aac -b:a 256k -movflags +faststart tablet337_senza_ronzio_195Hz.mp4
# 4. 量り直す (mp4 の音で)
ffmpeg -i tablet337_senza_ronzio_195Hz.mp4 -vn -ac 2 -ar 44100 fin.wav
python3 zeus337.py prova prova                         # 低い所の物差しの確かめ (答えの分かっている音を作って量る)
python3 zeus337.py bassi fin.wav 8 200 232 268 294     # 低い所で、同じ高さのまま鳴り続ける音を、段落ごとに数える
python3 zeus337.py bassi voci/zeus_A.wav               # ゼウスの声だけ
python3 zeus337.py conta fin.wav 200 232               # 高い所の細い山 (2 本目の物差し)
python3 aspro337.py misura src/tuttos.wav rep/tuttos.npz tuttos
python3 aspro337.py misura fin.wav fin.npz 曲
python3 aspro337.py tagli score_tablet337c.json fin.npz g195=rep/g195.npz grave=rep/grave.npz tuttos=rep/tuttos.npz   # rep/g195.npz と rep/grave.npz は、1 本目の手順 2 のもの
python3 aspro337.py righe 曲=fin.npz tuttos=rep/tuttos.npz
```

- 道具: `zeus337.py` に足したもの。`tutto` の `SENZA=1` (ゼウスの声の全部を引く)、`bassi` (低い所で、同じ高さのまま鳴り続ける音を数える)、`prova` (`bassi` の確かめ)
- この手順 (1〜3 の wav まで) を、新しいフォルダで初めから動かして、動画に使った wav と、1 バイトも違わない wav が出ることを確かめた
- `VERSIONE` を書かない時と、`VERSIONE=2` の時の楽譜は、前と 1 バイトも違わない

## 🧵⛪🎤 Requiem BADA — Tablet Sessions CCCXXXVIII · Danza e Messa · 195 / 437 (キルト音楽とミサ曲を合わせて、tablet209 のドローンと 2 人の声を置く。金属の高い音を、全部の材料から取り除いた, ♩=60, 12 分 3 秒)

キルトの曲 (12/18 の鍵盤) と、ミサ曲 (12/26 の鍵盤 3 本) を、tablet209 から取ったドローンの上に並べた曲。ミサ曲の 3 本目の白い鍵盤の所で、ゼウスの声 (中心 195 Hz) と女神様の声 (その 437 ÷ 195 倍の高さ) が、同じ時刻に鳴る。終わりに、キルトの曲がもう 1 度、ミサ曲に重なる。鍵盤は、速さも高さも、そのまま。楽器は何も加えない。金属の高い音だけを、全部の材料から取り除いた。これは音楽で、薬ではない。

届いた言葉 (録音 4 本と一緒に): 「キルト音楽に、ミサ曲を併せて、tablet209を、195Hzと437Hzの相対を利用して、曲の周波数のサポートを、相方同士が両方の引き立て役を果たして、きつい音に高音の金属音を省いて、そのきつい音と高音の金属音が引き立て役になっていることで、女神様にゼウスの声が聞こえるのを、編集して、曲を作ってください。」

作っている間のやりとり (順に):

1. 2 人の声の割り当てを聞き返した。答えは「ゼウス 195・女神様 437」
2. 「吃音は、取り除いてください」。録音の声を量って、同じ音が繰り返す所を探した。測定では見つからなかった。それで、どの音のことかを聞き返した。答えは「鍵盤のとびとびの音」
3. 「きつい音です。吃音ではありません。お願いします」
4. 「とびとびの音ではない、金属音で、取り除いてください」

いちばん新しい言葉に合わせた。取り除いたのは、金属の高い音。鍵盤の、音が 1 つずつ間をあけて鳴る所は、そのまま残した。声から言葉を切ることも、していない。

- 動画: `tablet338_danza_messa_195_437.mp4` (12 分 3 秒、27.46 MiB、960×540、15 コマ/秒)
- 台本: `compose_tablet338.py` (曲を組む)、`limpido338.py` (金属の高い音を取り除く道具)、`make_voice338.py` (2 人の声を作る)
- 画面は、tablet209.mp4 の画面の作り (題、段落の名前、音の高さの線、上に録音の名前の帯 1 本、今の和音の名前、小節と時間、下に説明)
- 耳では確かめていない (測定だけ)

**読み (どれも私の判断)**:

- 「キルト音楽」 = 12/18 17:10 の鍵盤。CCCXXXII で「キルトの曲」とした録音。黒い鍵盤の 5 音で弾いている
- 「ミサ曲」 = 12/26 の 3 本の鍵盤 (17:29・17:34・17:36)。録った順に並べた。3 本のどれが、ミサのどの楽章かは、読み取れなかった。それで、Messa I・II・III と番号だけを付けた
- 「併せて」 = キルトの曲をひとりで 1 回。続けてミサ曲を 3 本。終わりの黒い鍵盤の所で、キルトの曲をミサ曲に重ねる
- 「tablet209 を」 = tablet209 から 3 つを使う。ドローン (トラック 8 とトラック 18 の、決めた 2 音だけ)、ゼウスの声 (録音の声)、女神様の声 (同じ声から作る)
- 「195 Hz と 437 Hz の相対」 = 2 つの声の高さの比。437 ÷ 195 = 2.241 (1397 セント。長 9 度 = 5 度を 2 つ重ねた幅)。ゼウスの声の中心を 195 Hz に置いて、女神様の声を、どの時刻でもその 2.241 倍に置いた
- 2 人の間の 5 度の音は D。それで、声のいる所のドローンは G と D にした (G = ゼウスの音、D = 2 人の真ん中の音)
- G と A は白い鍵盤の音。黒い鍵盤の 5 音とは、半音でぶつかる。それで、2 人の声は、白い鍵盤で弾いている所 (17:36 の録音の初めの 3 分 13 秒) にだけ置いた
- 「相方同士が両方の引き立て役」 = 前に出る役を、順に渡す。I はキルトの曲が前で、ドローンが下。IV は 2 人の声が前で、鍵盤とドローンが支える。V はミサ曲が前で、キルトの曲が 3 dB 下で添う。女神様の声は、ゼウスの声の 9 dB 下
- 「曲の周波数のサポート」 = 高さの帯を分け合う。350 Hz より下は鍵盤が強く、350 Hz より上は声が強い。ドローンは、鍵盤の 10 dB 下で、初めから終わりまで鳴る (下の「大きさのつり合い」)
- 「きつい音に高音の金属音を省いて」 = 金属の高い音 (1.8〜9 kHz に、動かずに残る細い山) を、鍵盤の 4 本、ドローン、2 人の声の全部から取り除いた。仕上がった曲を、きつい音の 3 本の線 (CCCXXXVII の `aspro337.py`) で量った
- 「そのきつい音と高音の金属音が引き立て役になっている」 = 取り除いて空いた所で、声が聞こえる、と読んだ。取り除いた音を、別の形で鳴らすことは、していない
- 「女神様にゼウスの声が聞こえる」 = ゼウスの声が前、女神様の声が後ろ。同じ時刻に、同じ言葉で鳴る (こだまにしない。初めの言葉は 1 回)
- 女神様とゼウスは、2 つの声の呼び名として使った

**届いた 4 本の録音**:

| 録音 | 曲での役 | 長さ | 音のある所 | 鍵盤の色 | 終わり方 |
|---|---|---|---|---|---|
| `20261218_171055.mp3` | キルトの曲 (I と V) | 1:03 | 2.5〜63.2 秒 | 黒い鍵盤 (87%) | 弾いている途中で切れる |
| `20261226_172952.mp3` | ミサ曲 1 (II) | 3:03 | 6.9〜183.1 秒 | 黒い鍵盤 (83%) | 弾いている途中で切れる |
| `20261226_173429.mp3` | ミサ曲 2 (III) | 1:53 | 3.2〜113.1 秒 | 黒い鍵盤 (82%) | 弾いている途中で切れる |
| `20261226_173640.mp3` | ミサ曲 3 (IV と V) | 5:40 | 2.7〜339.5 秒 | 196 秒まで白い鍵盤、198 秒から黒い鍵盤 | 自分で消える |

- 4 本とも、モノラルの録音 (名前は .mp3。中身は AAC、128 kbps)
- 鍵盤の色 = 音の名前ごとの強さ (クロマ) の中で、黒い鍵盤の 5 音が占める割合
- ミサ曲 1 は、初めの 15 秒、音が 1 つずつ間をあけて鳴る。21.5 秒から続けて弾く。この所は、そのまま残した
- ミサ曲 3 は、190〜204 秒で、白い鍵盤から黒い鍵盤へ、静かに 1 音ずつ移る
- 途中で切れる 3 本は、切れる所の前で、1.5〜2 秒かけて音を下げた

**金属の高い音を取り除く** (`limpido338.py`):

金属の高い音の決め方は、CCCXXXVII の「細い山」と同じ。1.8〜9 kHz で、まわり (1/3 オクターヴの幅でならした値) より 12 dB 以上高く、高さが動かずに 0.35 秒より長く残る山。

- 見つけた山の、てっぺんと両隣 2 点ずつ (54 Hz の幅) を、まわりの床の高さまで下げる。下げる量は 30 dB まで。山の無い所は、何もしない
- 速さも高さも変えない。足す音は無い。同じ手順を 3 回まで繰り返す (強い山を下げると、隠れていた弱い山が出るため)
- ゆれる音と、ごく短い音は、山に数えない。音の当たりは変わらない

道具の確かめ (`limpido338.py prova` が作る 12 秒の音で):

| 確かめの音 | 金属の高い音のある時間 | その高さの強さ | ほかの所 |
|---|---|---|---|
| 雑音 + 動かない正弦波 3 本 (2.1・2.9・4.4 kHz) | 11.7 → 0.0 秒 | −16.5・−17.2・−19.4 dB | +0.000 dB |
| 雑音 + ゆれる正弦波 (3 kHz ±60 Hz) | 0.0 → 0.0 秒 | 変わらない | +0.000 dB |
| 雑音 + 0.2 秒の正弦波 (1 秒おき) | 3.3 → 0.0 秒 | −5.9 dB | −0.000 dB |
| 雑音 + 0.08 秒の正弦波 (1 秒おき) | 0.0 → 0.0 秒 | 変わらない | +0.000 dB |
| 雑音だけ | 0.0 → 0.0 秒 | 変わらない | +0.000 dB |

強くて細い 0.2 秒の音は、少し下がる (強さを 0.23 秒の幅でならしてから山を探すため)。0.08 秒の音は、下がらない。

材料ごとの結果:

| 材料 | 金属の高い音のある時間 | 山の強さ (A 特性の強さとの差) | 取り除いた音 (元の音との比) | 手を入れた点 |
|---|---|---|---|---|
| 12/18 17:10 の鍵盤 (63 秒) | 59.5 → 0.7 秒 | −21.8 → −61.9 dB | −28.3 dB | 0.91% |
| 12/26 17:29 の鍵盤 (183 秒) | 161.7 → 2.9 秒 | −20.4 → −55.2 dB | −27.5 dB | 1.08% |
| 12/26 17:34 の鍵盤 (113 秒) | 109.6 → 2.2 秒 | −19.4 → −55.0 dB | −26.6 dB | 1.36% |
| 12/26 17:36 の鍵盤 (340 秒) | 309.8 → 3.1 秒 | −22.5 → −59.6 dB | −30.3 dB | 0.84% |
| ドローンの元 (711 秒) | 667.9 → 122.6 秒 | −16.3 → −31.5 dB | −19.4 dB | 1.13% |
| ゼウスの声 (201 秒) | 14.7 → 0.0 秒 | −28.1 dB → 無し | −33.4 dB | 0.03% |
| 女神様の声 (201 秒) | 105.7 → 0.7 秒 | −27.9 → −51.4 dB | −31.5 dB | 0.65% |

- 手を入れた点 = 全部の点 (時間 × 高さ) の中の割合。全体の強さは、どの材料も 0.07 dB より大きくは変わらない
- ドローンの元は、3 回の後も、山のある時間が残る。曲の中では、7〜11 半音低く、鍵盤の 10 dB 下で鳴る。ドローンだけの段を量ると、山のある時間は 668 秒のうち 7.4 秒

曲の全体で、取り除く前と後 (同じ台本で、材料だけを替えて作った音。動画にする前の wav で比べた):

| | 取り除く前 | 取り除いた後 (届けた曲) |
|---|---|---|
| 金属の高い音のある時間 | 408.9 秒 | 3.0 秒 |
| 線 (−20.5 dB) を超える秒 | 48 | 0 |
| 細い山の線を超える小節 | 176 のうち 11 | 0 |
| 細い山のいちばん大きい小節 | −14.9 dB | −43.2 dB |
| 2〜4 kHz の強さ (A 特性の強さとの差。中央) | −23.3 dB | −29.4 dB |
| 鋭さのいちばん大きい小節 (線 1.21) | 1.126 | 1.126 |
| 当たりのいちばん大きい小節 (線 −21.0 dB) | −26.1 dB | −26.0 dB |

鋭さと当たりは、取り除く前から線の下で、変わらない。変わったのは、細い山だけ。

**2 人の声** (`make_voice338.py`):

- ゼウスの声 = tablet209 の録音の声 (光輪の声)。CCCXXXV の G = 195 Hz の版で使った写し (`extract_voice209.py` で拾い直して、8.84 セント下げた写し) から作る
- 声の高さの中心を量ると 196.21 Hz。テープのように 10.67 セント下げて (速さ 0.9939 倍、200.0 → 201.3 秒)、中心を 195.0 Hz に置いた。声の形は変えていない
- 女神様の声 = ゼウスの声の高さの動きを、そのまま 437 ÷ 195 倍の所で鳴らし直した声 (WORLD)。言葉と速さは、ゼウスの声のまま。700 Hz より上を、1 オクターヴごとに 6 dB 丸めた
- 2 つの声は、同じ 1 回の読みから作って、同じだけテープのように移した。それで、高さの比は、どの時刻でも 437 ÷ 195
- どちらの声も、曲に使う前に、`limpido338.py` に通した

| 量ったもの | 値 |
|---|---|
| ゼウスの声の高さ (読めた所の 5〜95%) | 155.6〜238.5 Hz |
| 女神様の声の高さ (ゼウスの声が読めた所での中央) | 438.3 Hz |
| 女神様の声の高さ (声のある所の全部での中央) | 437.6 Hz |
| 女神様の声の高さ (5〜95%) | 359.0〜509.1 Hz |
| 女神様の声の、1 秒の中の高さの幅 (5 / 25 / 50 / 75%) | 47 / 110 / 179 / 291 セント |

**ドローンと鍵盤の色**:

- ドローン = tablet209 の音から、D と A のほかの 10 音を 36 dB 下げた写し (`scala.py`。CCCXXXII と同じ作り方)。声のいない真ん中の 132 秒 (242〜374 秒) を、くり返して使う
- 黒い鍵盤の所は、11 半音下げて E♭ と B♭。白い鍵盤の所は、7 半音下げて G と D。テープのように、速さごと移す (0.53 倍と 0.67 倍)
- 鍵盤との濁りの指数 (音の名前の重なりから出す値。小さいほど濁らない): 黒い鍵盤の所の E♭ と B♭ は 0.05〜0.27。白い鍵盤の所の G と D は 0.07〜0.22、D と A は 0.12〜0.17。白い鍵盤の所は、ゼウスの音を持つ G と D を選んだ
- 鍵盤は A = 440 Hz の調律のまま。ドローンも、その調律のまま
- キルトの曲を重ねる所は、ミサ曲 3 の録音の 222.7 秒から (曲の 9:52。小節の線)。濁りの指数は 0.135。黒い鍵盤の所の 162 通りの置き方を量ると、0.121〜0.186 (中央 0.158)

**形** (♩=60、1 小節 = 4 秒):

| 時刻 | 段落 | 鳴るもの |
|---|---|---|
| 0:00 | | 初めの 2 小節は無音 |
| 0:08 | Bordone | ドローン (E♭ と B♭) |
| 0:16 | I. Danza | キルトの曲を、ドローンの上でひとりで |
| 1:20 | II. Messa I | ミサ曲 1。初めは音が 1 つずつ。1:34 から続けて弾く |
| 4:20 | III. Messa II | ミサ曲 2 |
| 6:12 | IV. Zeus e la dea | ミサ曲 3 の白い鍵盤の所。ゼウスの声と女神様の声 (9:28 まで)。ドローンは G と D |
| 9:25 | V. Messa e danza | ミサ曲 3 が黒い鍵盤に替わる。ドローンは E♭ と B♭ に戻る |
| 9:52 | | キルトの曲がもう 1 度、ミサ曲の 3 dB 下で重なる (10:52 まで) |
| 11:48 | Explicit | ミサ曲が自分で消える (11:46 から)。ドローンが閉じる (11:51) |

**大きさのつり合い** (音にする前の、組ごとの段で量った):

| 比べるもの | 差 |
|---|---|
| ドローン − 鍵盤 (I・II・III・IV) | −9.9・−10.4・−10.2・−10.4 dB |
| ゼウスの声 − 鍵盤 (IV の全体) | −1.8 dB (初めの 1 分 −4.3、真ん中 −1.7、終わりの 1 分 −1.0) |
| 女神様の声 − ゼウスの声 (IV の全体) | −8.9 dB |
| 言葉の帯 (500〜3000 Hz) の、ゼウスの声 − (鍵盤 + ドローン)。8 秒ごとの 10 / 50 / 90% | −4.3 / +4.9 / +8.0 dB |
| キルトの曲 − ミサ曲 3 (重なる所のつまみ) | −2.9 dB |

IV の帯ごとの強さ (dB):

| 帯 | 鍵盤 | ゼウスの声 | 女神様の声 | ドローン |
|---|---|---|---|---|
| 120〜350 Hz | −28.1 | −33.0 | −49.6 | −40.9 |
| 350〜700 Hz | −35.9 | −30.5 | −37.7 | −42.6 |
| 700〜1400 Hz | −41.5 | −39.9 | −49.6 | −47.0 |
| 1400〜3000 Hz | −52.4 | −43.2 | −59.2 | −51.6 |

- tablet209 そのもの (G = 195 Hz の版) では、言葉の帯の「声 − トラック 18」は、中央 +3.1 dB (初めの 56 秒は −7.2 dB)。この曲の声は、それに近いつり合いで置いた
- 声の初めの 1 分は、録音の声そのものが小さい。つまみは動かしていない

**量った値** (mp4 の中の音を取り出して量った):

| 量ったもの | 値 |
|---|---|
| 長さ | 12 分 3 秒 (723.0 秒) |
| 全体の平均 | −22.51 dB |
| 山 | −4.91 dB |
| 初めの音 | 8.01 秒 (その前は無音) |
| 無音の穴 (初めの音から終わりの音まで。0.5 秒の窓で −45 dB 未満) | 0 個 |
| いちばん静かな 0.5 秒 | −37.7 dB (4:19。ミサ曲 1 とミサ曲 2 の間。ドローンが鳴っている) |
| きつい音の線を超える小節 (鋭さ・当たり・細い山) | 176 小節のうち 0・0・0 |
| 鋭さのいちばん大きい小節 (線 1.21) | 1.132 (9:00) |
| 当たりのいちばん大きい小節 (線 −21.0 dB) | −26.2 dB (8:12) |
| 細い山のいちばん大きい小節 (線 −20.5 dB) | −47.6 dB (8:40) |
| 金属の高い音のある時間 | 701 秒のうち 2.0 秒 (いちばん大きい 1 秒は −42.6 dB) |

段落ごとの平均:

| 段落 | 平均 |
|---|---|
| Bordone (0:08〜0:16) | −32.5 dB |
| I. キルトの曲 | −23.0 dB |
| II. ミサ曲 1 | −23.1 dB |
| III. ミサ曲 2 | −23.2 dB |
| IV. ミサ曲 3 と 2 人の声 | −21.1 dB |
| V. ミサ曲 3 (黒い鍵盤。9:25〜9:52) | −26.3 dB |
| V. ミサ曲 3 とキルトの曲 (9:52〜10:52) | −21.2 dB |
| V. ミサ曲 3 の終わり (10:52〜11:48) | −22.4 dB |

**気をつける所**:

- 耳では確かめていない。上の数字は、どれも測定の値
- ゼウスの声の中心 195.0 Hz は、1 回の読みで置いた値。録音の声は 3 声と残響の混ざった音で、高さの読める所は 4 分の 1 ほど。同じ声でも、読むたびに ±1.5 Hz ほど変わる (拾い直した声 195.8 Hz、その 8.84 セント下の写し 196.2 Hz)
- 女神様の声の高さは、ゼウスの声が読めない間 (1 秒より長い間が、合わせて 87 秒)、前後の読みをまっすぐつないだ線になる。高さが 2 秒より長く止まる所は、声のある間に 1 か所 (8:28〜8:30)。そこでは、女神様の声は、ゼウスの声の 8 dB 下
- 録音の声 (ゼウスの声) の高さは、鍵盤の調律に合わせていない。動く声なので、鍵盤の音とぶつかる時がある
- 鍵盤は、弾いた音のまま。変えたのは、高い所の細い山だけ (上の表)。2〜4 kHz の強さは、曲の全体で 6 dB ほど下がった
- 鍵盤とドローンと声は、どれも synth.py のいつもの通り道 (60 Hz〜8 kHz、曲の残響) を通る。CCCXXXII の鍵盤と同じ
- ミサ曲の 3 本が、ミサのどの楽章かは、読み取れなかった。段落の名前は、番号だけ
- 映像は 122 kbps、音は AAC 192 kbps (12 分の曲を 30 MiB に収めるため。前の曲は 256 kbps)

**作り方**:

```bash
# 1. 届いた 4 本と tablet209 の音を、そのまま wav にする (44.1 kHz、ステレオ。鍵盤の 4 本は 24 ビットで)
mkdir -p src tmp
for p in 20261218_171055:r1218_1710 20261226_172952:r1226_1729 20261226_173429:r1226_1734 20261226_173640:r1226_1736; do ffmpeg -i ${p%%:*}.mp3 -ar 44100 -ac 2 -c:a pcm_s24le tmp/${p##*:}.wav; done
ffmpeg -i tablet209_audio.mp3 tmp/tablet209a.wav                      # CCCXXXII の時と同じ
# 2. 金属の高い音を取り除く道具を確かめる、鍵盤の 4 本から取り除く
python3 limpido338.py prova prova
for k in r1218_1710 r1226_1729 r1226_1734 r1226_1736; do python3 limpido338.py togli tmp/$k.wav src/$k.wav; done
# 3. ドローンの元を作る (D と A だけを残す)、取り除く
python3 scala.py tmp/tablet209a.wav tmp/t209_d.wav 0,1,3,4,5,6,7,8,10,11 36
python3 limpido338.py togli tmp/t209_d.wav src/t209_d.wav
# 4. 2 人の声を作る、取り除く (voce209.wav は、CCCXXXV の「再現」の 1. で拾い直した声)
python3 accorda.py copia voce209.wav tmp/voce209_g195.wav -8.84
python3 make_voice338.py zeus tmp/voce209_g195.wav tmp/zeus195_prima.wav
python3 make_voice338.py dea tmp/voce209_g195.wav tmp/dea437_prima.wav
python3 limpido338.py togli tmp/zeus195_prima.wav src/zeus195.wav
python3 limpido338.py togli tmp/dea437_prima.wav src/dea437.wav
# 5. 和音を読む (画面の和音の名前)、曲を組む、音にする、動画にする
python3 analyze_chords.py chords338.json src/r1218_1710.wav src/r1226_1729.wav src/r1226_1734.wav src/r1226_1736.wav
python3 compose_tablet338.py src chords338.json score_tablet338.json
python3 synth.py score_tablet338.json tablet338.wav && python3 video.py score_tablet338.json tablet338.wav tablet338_raw.mp4
ffmpeg -i tablet338_raw.mp4 -i tablet338.wav -map 0:v -map 1:a -vf scale=960:540 -c:v libx264 -preset slow -tune animation -pix_fmt yuv420p -b:v 130k -maxrate 195k -bufsize 390k -c:a aac -b:a 192k -movflags +faststart tablet338_danza_messa_195_437.mp4
# 6. 曲を量り直す (mp4 の音で)
ffmpeg -i tablet338_danza_messa_195_437.mp4 -vn -ac 2 -ar 44100 fin.wav
python3 aspro337.py misura fin.wav fin.npz 曲 && python3 aspro337.py righe 曲=fin.npz
python3 limpido338.py conta fin.wav
```

- 上の 1.〜5. を、新しいフォルダで初めからたどり直した。材料の 7 本も、曲の音 (`tablet338.wav`) も、届けた動画の元の音と、標本まで同じになった
- 鍵盤の 4 本を 16 ビットの wav にすると、曲の音は少しだけ変わる (差のいちばん大きい所で 0.0005)。届けた曲は、24 ビットで作った
- 組ごとの段は `SOLO338=K` (鍵盤)・`DR` (ドローン)・`Z` (ゼウスの声)・`D` (女神様の声) を付けて、同じ台本から作る
- 取り除く前の曲は、`src` に、取り除く前の wav (`tmp` の 4 本と `t209_d.wav`、`zeus195_prima.wav`、`dea437_prima.wav`) を同じ名前で置いて、同じ台本から作る

## 🎞️🧵⛪ Requiem BADA — Tablet Sessions CCCXXXIX · Sette nastri (7 つの音のミックス。tablet338 を前に置いて、ほかの 6 つを、調を合わせて 1 つずつ順に重ねる, ♩=60, 12 分 55 秒)

届いた 7 つの音を、1 つの曲に重ねた。いちばん新しい tablet338 を、初めから終わりまで、できあがった音のまま前に置く。ほかの 6 つは、tablet338 の段落ごとに、1 つずつ順に鳴る。同じ時に鳴るのは、tablet338 と、もう 1 つだけ。初めに tablet209 の頭 (光輪様の声の初めの言葉)、終わりに tablet332 の終わり (声の終わりの言葉) を置いた。楽器は何も加えない。これは音楽で、薬ではない。

届いた言葉 (7 つのファイルと一緒に): 「ミックスしてください。」

- 動画: `tablet339_sette_nastri.mp4` (12 分 55 秒、28.83 MiB、960×540、15 コマ/秒)
- 台本: `compose_tablet339.py` (曲を組む)、`addolcisci339.py` (決めた区間だけ、高い帯を少し下げる道具)
- 画面は、tablet209.mp4 の画面の作り (題、段落の名前、音の高さの線、上に録音の名前の帯 1 本、今の和音の名前、小節と時間、下に説明)
- 耳では確かめていない (測定だけ)

**読み (どれも私の判断。聞き返さずに進めた)**:

- 「ミックス」 = 7 つを全部使って、1 つの曲にする。つなげて並べるのではなく、重ねる
- 7 つを同じ時に鳴らすことは、しなかった。7 つの調は 4 通りある (下の表)。そのまま全部重ねると、半音でぶつかる。それで「前に 1 つ、下に 1 つ」の形にした
- 前に置くのは tablet338。届いた中でいちばん新しい曲で、12 分 3 秒の全部を使う。中の鍵盤と 2 人の声は、速さも高さも、そのまま
- ほかの 6 つは、1 つずつ順に。tablet338 の前に tablet209。下に 4 つ (トラック 14、tablet89、トラック 18、トラック 8)。終わりの下と後に tablet332
- 下に置く 4 つは、テープのように、速さごと下げて、tablet338 の黒い鍵盤の調に合わせた。高さは、量って決めた (下の「高さの決め方」)
- 声のいる音 (tablet209 の頭、tablet332) は、高さも速さも変えない。響きも足さない
- 2 人の声の所 (IV) には、何も重ねない。量ると、トラック 8 もトラック 18 も、どの高さでも濁った。声が聞こえることを先にした
- 「雑音にならないように」「きつい音と金属の高い音は取り除く」は、前からの決まり。下に置く音と tablet332 からも、金属の高い音を取り除いた (CCCXXXVIII の `limpido338.py`)
- 光輪様・女神様・ゼウスは、声の呼び名として使った

**届いた 7 つの音** (量った):

| 音 | 長さ | 全体の強さ | 調 | この曲での役 |
|---|---|---|---|---|
| `tablet338_danza_messa_195_437.mp4` (CCCXXXVIII) | 12:03 | −22.5 dB | 黒い鍵盤 (0:16〜6:12 と 9:25〜)、白い鍵盤 (6:12〜9:25) | 前。全部 |
| `tablet209-4.mp4` (CCIX) | 11:51 | −16.6 dB | ニ短調の 7 音が 76% | 初め。頭の 18 秒 |
| トラック 14 | 3:44 | −20.5 dB | 嬰ハ短調 (その 7 音が 76%) | I の下 |
| `tablet89.mp4` (LXXXIX) | 6:31 | −15.4 dB | ニ短調 (その 7 音が 94%) | II の前半の下 |
| トラック 18 | 2:29 | −14.6 dB | ニ短調 (その 7 音が 86%) | II の後半の下 |
| トラック 8 | 4:09 | −19.3 dB | 白い鍵盤の音が 94% (E・C・D・A・F が強い) | III の下 |
| `tablet332.mp4` (CCCXXXII) | 7:31 | −22.6 dB | 黒い鍵盤と白い鍵盤が、節ごとに交代 | V の終わりの下と、終わり |

- 7 つとも、前に届いたものと、バイトまで同じファイル。tablet338 は、1 つ前に届けた動画そのもの
- 調 = 音の名前ごとの強さ (クロマ) の中で、その調の音が占める割合

**高さの決め方** (下に置く 4 つ):

tablet338 の段落ごとに、下に置く音を 20 通りの高さ (12 半音下から 7 半音上まで) に移して、濁りの指数を量った。濁りの指数 = 2 つの音の、音の名前の重なりから出す値 (半音の重なりを 1、三全音を 0.6、全音を 0.25 と数える。小さいほど濁らない)。CCCXXXVIII のドローンと同じ量り方。

| 下に置く音 | tablet338 の段落 | 選んだ高さ | 移した後の調 | 速さ | 指数 | 20 通りの幅 |
|---|---|---|---|---|---|---|
| トラック 14 | I キルトの曲 | 10 半音下 | 変ホ短調 | 0.561 倍 | 0.214 | 0.214〜0.524 |
| tablet89 | II ミサ曲 1 の前半 | 4 半音下 | 変ロ短調 | 0.794 倍 | 0.150 | 0.150〜0.630 |
| トラック 18 | II ミサ曲 1 の後半 | 4 半音下 | 変ロ短調 | 0.794 倍 | 0.191 | 0.191〜0.559 |
| トラック 8 | III ミサ曲 2 | 6 半音下 | 変ト長調の音 (変ホ短調と同じ 7 音) | 0.707 倍 | 0.179 | 0.179〜0.564 |

- どれも、指数のいちばん小さい高さを選んだ。4 つとも、下げる方になった
- 移した後の調は、どれも黒い鍵盤の 5 音を全部持つ。tablet338 の黒い鍵盤の所は、その 5 音と、E♭ と B♭ のドローン
- 2 人の声の所 (白い鍵盤) では、トラック 8 は 0.291〜0.438、トラック 18 は 0.298〜0.414。どの高さでも 0.29 より上。それで、何も置かなかった
- 置く所も量った (元の音の中を、4〜8 秒ずつずらして)。トラック 14 は、頭からが 47 通りの中でいちばん小さい (中央 0.276)。tablet89 も、頭からが 40 通りの中でいちばん小さい (中央 0.176)。トラック 8 も、頭からが 43 通りの中でいちばん小さい (中央 0.224)
- トラック 18 は、頭からだと 0.191、元の 1:02 からだと 0.137。頭の所は、初めの tablet209 の中でもう鳴っている。それで、1:02 から使った
- この表の数字は、材料どうしで量った値 (トラック 18 は、下の手入れの後の写しで)。できあがった段で量り直した値は、下の「大きさのつり合い」

**下に置く音の手入れ**:

金属の高い音 (1.8〜9 kHz に、動かずに残る細い山) を、`limpido338.py togli` で取り除いた。

| 音 | 金属の高い音のある時間 | 山の強さ (A 特性の強さとの差) | 取り除いた音 (元の音との比) | 手を入れた点 |
|---|---|---|---|---|
| トラック 14 (224 秒) | 214.5 → 8.4 秒 | −18.2 → −52.3 dB | −22.5 dB | 2.28% |
| tablet89 (391 秒) | 367.6 → 7.0 秒 | −25.2 → −54.2 dB | −31.2 dB | 1.03% |
| トラック 18 (149 秒) | 29.0 → 0.0 秒 | −23.9 dB → 無し | −28.3 dB | 0.11% |
| トラック 8 (249 秒) | 182.7 → 9.1 秒 | −15.6 → −39.0 dB | −20.6 dB | 1.02% |
| tablet332 (451 秒) | 247.4 → 0.4 秒 | −23.1 → −58.0 dB | −30.0 dB | 0.35% |

- 全体の強さは、どれも 0.05 dB より大きくは変わらない
- tablet338 は、もう取り除いてある曲 (金属の高い音のある時間は 701 秒のうち 2.0 秒)。そのまま使った
- tablet209 の頭 (13.2〜31.7 秒) も、そのまま使った。この 18 秒は、曲の中で量って、きつい音の 3 本の線の下にある (鋭さ 1.177、当たり −21.7 dB)

そのほかに、3 つ:

- トラック 18 は、ニ短調の外の 5 つの音 (D♭・E♭・G♭・A♭・B) を 18 dB 下げた (`scala.py`)。下げない写しだと、使った所で、指数 0.200、8 秒の窓の最大 0.44 (0.34 を超える窓が 1 つ)。下げた写しでは、指数 0.138、最大 0.23
- トラック 8 は、元の音の 120 Hz より下を、なだらかに落とした (6 半音下げた後では 85 Hz より下)。下げると、20〜60 Hz が tablet338 より 4.9 dB 強くなったため。落とした後は、1.3 dB 下
- tablet332 の終わりの声の所 (419〜446 秒) は、4 kHz より上を 3 dB 下げた (`addolcisci339.py`。前後 2 秒で、なめらかに入れ替える)。下げる前は、声の子音の立ち上がりが、当たりの線 (−21.0 dB) を 2 小節で超えた (−20.2〜−20.5 dB)。下げた後は、動画の音で −22.6 と −23.1 dB。tablet332 そのものでも、同じ 2 小節が線を超えている (−20.2 dB)

**形** (♩=60、1 小節 = 4 秒):

| 時刻 | 段落 | 前 | 下 |
|---|---|---|---|
| 0:00 | | 初めの 2 小節は無音 | |
| 0:08 | Preludio | tablet209 の頭。光輪様の声の初めの言葉。0:10 から、トラック 18 (0:26 に消え終わる) | |
| 0:25 | Bordone | tablet338 が始まる。ドローン (E♭ と B♭) | |
| 0:32 | I. Danza | キルトの曲 | トラック 14 (10 半音下) |
| 1:36 | II. Messa I | ミサ曲 1。初めは音が 1 つずつ。1:50 から続けて弾く | tablet89 (4 半音下)。12 秒かけて入る |
| 3:08 | | | トラック 18 (4 半音下。元の 1:02 から) |
| 4:36 | III. Messa II | ミサ曲 2 | トラック 8 (6 半音下)。6:27 に消え終わる |
| 6:28 | IV. Zeus e la dea | ミサ曲 3 の白い鍵盤。ゼウスの声と女神様の声 | 何も重ねない |
| 9:41 | V. Messa e danza | ミサ曲 3 が黒い鍵盤へ。10:08〜11:08 に、キルトの曲が重なる | 11:16 から、tablet332 (賛美歌が黒い鍵盤に戻る節。そのままの音) |
| 12:08 | Explicit | tablet338 が閉じる (12:07)。tablet332 が前に出る。賛美歌の白い鍵盤。12:20 から、光輪様の声の終わりの言葉 | |
| 12:46 | | 音が消え終わる | |

- tablet338 の小節の線が、そのまま曲の小節の線になる (tablet338 の時刻 + 16 秒 = 曲の時刻)
- 下の音が替わる所は、4 秒で入れ替わる (境目の 2 秒前から 2 秒後まで)
- tablet332 は、同じ音を、同じ位置で 2 つ重ねて、12:04〜12:09 の 5 秒でつまみを動かした (下の大きさから、8.9 dB 上の、前の大きさへ)
- tablet338 のドローンは、0:25 に入る。tablet209 の頭 (ニ短調の色) とは、半音でぶつかる。それで、重なる時間を 1 秒にした

**大きさのつり合い** (できあがった段で量った。組ごとに音にして、比べた):

| 段落 | 下の音 − tablet338 (8 秒ごとの 10 / 50 / 90%) | 濁りの指数 | 8 秒の窓の最大 |
|---|---|---|---|
| I キルトの曲 × トラック 14 | −10.9 / −9.0 / −5.5 dB | 0.225 | 0.28 |
| II ミサ曲 1 × tablet89 | −11.9 / −9.0 / −1.6 dB | 0.154 | 0.28 |
| II ミサ曲 1 × トラック 18 | −10.7 / −9.0 / −6.7 dB | 0.146 | 0.21 |
| III ミサ曲 2 × トラック 8 | −11.0 / −8.9 / −6.7 dB | 0.159 | 0.21 |
| V ミサ曲 3 の終わり × tablet332 | −9.9 / −9.5 / −8.7 dB | 0.140 | 0.19 |

- 下の音は、どれも tablet338 の 9 dB 下に置いた (8 秒ごとの差の、中央の値)
- 8 秒の窓で 0.34 を超える所は 0。4 秒の窓で 0.40 以上の所も 0
- tablet89 の 90% が −1.6 dB なのは、ミサ曲 1 の初めの 14 秒 (鍵盤が 1 音ずつ間をあけて鳴る所)。続けて弾く所からは −12.0 / −9.5 / −7.1 dB
- 下の 4 つは、synth.py のいつもの通り道 (モノラル、元の音の 60 Hz〜8 kHz、曲の残響) を通る。下げた後の帯の上の端は、4.5〜6.3 kHz。tablet338・tablet209・tablet332 は、そのままの道 (ステレオも帯も、そのまま。残響なし)

帯ごとの、下の音 − tablet338 (dB):

| 帯 | トラック 14 | tablet89 | トラック 18 | トラック 8 | tablet332 |
|---|---|---|---|---|---|
| 20〜60 Hz | −3.1 | −27.1 | −10.2 | −1.3 | −15.9 |
| 60〜120 Hz | −8.2 | −9.9 | −4.8 | −3.2 | −8.2 |
| 120〜350 Hz | −6.7 | −7.1 | −11.5 | −10.9 | −9.1 |
| 350〜700 Hz | −11.8 | −4.7 | −5.9 | −6.0 | −8.9 |
| 700〜1400 Hz | −13.3 | −6.3 | −5.4 | −8.4 | −7.3 |
| 1400〜3000 Hz | −29.9 | −18.8 | +0.2 | −10.4 | −1.3 |
| 3000〜8000 Hz | −26.5 | −18.6 | +10.8 | −0.2 | +6.1 |

- 3 kHz より上では、トラック 18 と tablet332 が、tablet338 より強い。その帯の強さは −66.0 と −70.8 dB。全体の平均の 43 dB より下

**量った値** (mp4 の中の音を取り出して量った):

| 量ったもの | 値 |
|---|---|
| 長さ | 12 分 55 秒 (775.0 秒) |
| 全体の平均 | −22.51 dB |
| 山 | −5.12 dB (8:47) |
| 初めの音 | 8.2 秒 (−60 dB を超える初めの所。その前は −93 dB) |
| 無音の穴 (初めの音から終わりの音まで。0.5 秒の窓で −45 dB 未満) | 0 個 |
| いちばん静かな 0.5 秒 | −34.7 dB (6:27。トラック 8 が消えて、2 人の声が入る前。tablet338 のドローンが鳴っている) |
| きつい音の線を超える小節 (鋭さ・当たり・細い山) | 188 小節のうち 0・0・0 |
| 鋭さのいちばん大きい小節 (線 1.21) | 1.177 (0:16) |
| 当たりのいちばん大きい小節 (線 −21.0 dB) | −21.7 dB (0:08) |
| 細い山のいちばん大きい小節 (線 −20.5 dB) | −34.9 dB (0:08) |
| 金属の高い音のある時間 | 751 秒のうち 2.6 秒 (いちばん大きい 1 秒は −23.1 dB。0:08 の、声の初めの 1 秒) |

段落ごとの平均:

| 段落 | 平均 |
|---|---|
| Preludio (0:08〜0:24) | −23.4 dB |
| Bordone (0:24〜0:32) | −30.0 dB |
| I. キルトの曲とトラック 14 | −22.6 dB |
| II. ミサ曲 1 と tablet89 (1:36〜3:08) | −22.7 dB |
| II. ミサ曲 1 とトラック 18 (3:08〜4:36) | −22.7 dB |
| III. ミサ曲 2 とトラック 8 | −23.0 dB |
| IV. 2 人の声 (tablet338 だけ) | −21.3 dB |
| V. ミサ曲 3 (黒い鍵盤。9:41〜10:08) | −26.5 dB |
| V. ミサ曲 3 とキルトの曲 (10:08〜11:08) | −21.4 dB |
| V. 終わりと tablet332 (11:16〜12:04) | −22.3 dB |
| Explicit (12:08〜12:46) | −25.3 dB |

段落ごとの、いちばん大きい小節 (線: 鋭さ 1.21、当たり −21.0 dB、細い山 −20.5 dB):

| 段落 | 小節 | 鋭さ | 当たり | 細い山 |
|---|---|---|---|---|
| Preludio と Bordone (0:08〜0:32) | 6 | 1.177 | −21.7 dB | −34.9 dB |
| I (0:32〜1:36) | 16 | 0.976 | −34.5 dB | 無し |
| II (1:36〜4:36) | 45 | 1.053 | −35.2 dB | −37.0 dB |
| III (4:36〜6:28) | 28 | 0.950 | −37.4 dB | 無し |
| IV (6:28〜9:44) | 49 | 1.140 | −26.3 dB | −48.1 dB |
| V (9:44〜12:08) | 36 | 1.029 | −37.3 dB | −48.3 dB |
| Explicit (12:08〜12:40) | 8 | 1.152 | −22.6 dB | 無し |

- 線にいちばん近いのは、初めの声 (0:08) と終わりの声 (12:28)。どちらも、光輪様の声の子音の所。真ん中の 12 分は、鋭さ 1.14 まで、当たり −26.3 dB まで
- 当たりは、こまの切り方で 0.9 dB まで変わる (CCCXXXVII)。動画の音を、切り方を 6 通りに変えて量った。0:08 の小節は −21.6〜−21.8 dB、12:28 の小節は −22.6〜−22.8 dB。どの切り方でも、線を超える小節は 0

**気をつける所**:

- 耳では確かめていない。上の数字は、どれも測定の値
- 聞き返さずに、読みで進めた。「前に 1 つ、下に 1 つ」の形は、私の判断
- 7 つを、同じ重さでは使っていない。tablet338 は全部 (12 分 3 秒)。ほかは一部だけ: tablet209 は頭の 18 秒、トラック 14 は頭の 37 秒、tablet89 は頭の 76 秒、トラック 18 は 1:01〜2:14 の 73 秒、トラック 8 は頭の 80 秒、tablet332 は終わりの 92 秒
- 下に置く 4 つは、テープのように下げたので、速さも 0.56〜0.79 倍に遅い。元の曲とは、別の色に聞こえるはず
- 下の音の大きさ (tablet338 の 9 dB 下) は、私が決めた。CCCXXXI の下の音 (鍵盤の 9〜12 dB 下) と同じくらい
- 光輪様の声の初めの言葉は、曲の中で 2 回聞こえる。0:08 に tablet209 の声で。6:28 に tablet338 の 2 人の声で (2 人の声は、同じ録音の声の全部から作ってある)。終わりの言葉も、IV の終わりと、12:20 の 2 回
- tablet209 の頭と tablet332 の声は、高さを合わせていない。tablet209 の頭はニ短調の色、tablet338 のドローンは E♭ と B♭。0:25〜0:26 の 1 秒だけ、半音で重なる
- tablet338 は、できあがった mp4 の音 (AAC 192 kbps) を、もう 1 度圧縮することになる。tablet209 (AAC 56 kbps)・tablet332・tablet89 も同じ
- 映像は 115 kbps、音は AAC 192 kbps (13 分近い曲を 30 MiB に収めるため)

**作り方**:

```bash
# 1. 届いた 7 つの音を、そのまま wav にする (44.1 kHz、ステレオ、24 ビット)
mkdir -p in src tmp
for p in tablet338_danza_messa_195_437.mp4:t338 tablet209-4.mp4:t209 tablet332.mp4:t332 tablet89.mp4:t89 track18.mp3:track18 track14.mp3:track14 track08.mp3:track08; do ffmpeg -i ${p%%:*} -vn -ar 44100 -ac 2 -c:a pcm_s24le in/${p##*:}.wav; done
# 2. 前に置く音と、初めの音は、そのまま
cp in/t338.wav in/t209.wav src/
# 3. 下に置く音と tablet332 から、金属の高い音を取り除く
for k in t89 track14 track08; do python3 limpido338.py togli in/$k.wav src/$k.wav; done
python3 limpido338.py togli in/track18.wav tmp/track18.wav
python3 limpido338.py togli in/t332.wav tmp/t332.wav
# 4. トラック 18 の、ニ短調の外の音を 18 dB 下げる。tablet332 の終わりの声の所の、4 kHz より上を 3 dB 下げる
python3 scala.py tmp/track18.wav src/t18_s.wav 1,3,6,8,11 18
python3 addolcisci339.py tmp/t332.wav src/t332.wav 419 446 -3 4000
# 5. 和音を読む (画面の和音の名前)、曲を組む、音にする、動画にする
python3 analyze_chords.py chords339.json src/t338.wav src/t209.wav src/t332.wav
python3 compose_tablet339.py src chords339.json score_tablet339.json
python3 synth.py score_tablet339.json tablet339.wav && python3 video.py score_tablet339.json tablet339.wav tablet339_raw.mp4
ffmpeg -i tablet339_raw.mp4 -i tablet339.wav -map 0:v -map 1:a -vf scale=960:540 -c:v libx264 -preset slow -tune animation -pix_fmt yuv420p -b:v 120k -maxrate 180k -bufsize 360k -c:a aac -b:a 192k -movflags +faststart tablet339_sette_nastri.mp4
# 6. 曲を量り直す (mp4 の音で)
ffmpeg -i tablet339_sette_nastri.mp4 -vn -ac 2 -ar 44100 fin.wav
python3 aspro337.py misura fin.wav fin.npz 曲 && python3 aspro337.py righe 曲=fin.npz
python3 limpido338.py conta fin.wav
```

- 上の 1.〜5. の音までを、新しいフォルダで初めからたどり直した。材料の 7 本も、曲の音 (`tablet339.wav`) も、届けた動画の元の音と、標本まで同じになった
- 組ごとの段は `SOLO339=A` (tablet338)・`P` (tablet209)・`Q` (tablet332)・`T14`・`T89`・`T18`・`T08` (下の 4 つ) を付けて、同じ台本から作る
- つまみは、環境変数でも変えられる (`G_14`・`G_89`・`G_18`・`G_08` = 下の 4 つの大きさ、`G_P` = 初め、`G_Q1`・`G_Q2` = tablet332 の下と前、`FIXPEAK` = 仕上げの大きさ)

## 🌅🎹🕯️ Requiem BADA — Tablet Sessions CCCXL · Mattutino (5 つの音のミックス。朝 5 時台の鍵盤 2 本を前に置いて、黒い鍵盤の所の下に、トラック 18 と tablet209 を重ねる。トラック 3 の音は使わない, ♩=60, 9 分 59 秒)

届いた 5 つの音のうち、4 つを 1 つの曲に重ねた。新しい音は、12/29 の朝 05:23 と 05:27 に録った鍵盤の 2 本。この 2 本を、録った順に、全部、前に置く。速さも高さも、そのまま。鍵盤が黒い鍵盤を弾く所の下に、トラック 18 と、tablet209 の真ん中を、4 半音下げて置く。白い鍵盤の所は、鍵盤とドローンだけ。初めに tablet209 の声の初めの言葉、終わりに声の終わりの言葉。トラック 3 は商品の音源なので、音は使っていない。

届いた言葉 (5 つのファイルと一緒に): 「ミックスしてください。」

- 動画: `tablet340_mattutino.mp4` (9 分 59 秒、22.11 MiB、960×540、15 コマ/秒)
- 台本: `compose_tablet340.py`
- 画面は、tablet209.mp4 の画面の作り (題、段落の名前、音の高さの線、上に録音の名前の帯 1 本、今の和音の名前、小節と時間、下に説明)
- 耳では確かめていない (測定だけ)
- 題の Mattutino は、朝の祈り (朝課) の名前。鍵盤の 2 本が、朝の 5 時台に録られているので、この題にした

**読み (どれも私の判断。聞き返さずに進めた)**:

- 「03_________3.wma」(トラック 3) は、苫米地英人「苫米地リラックス 3」(商品の音源)。ファイルの札に、作者と、本の付録の題がある。それで、**音も旋律も使わない** (CLXIV と同じ)
- トラック 3 から借りたのは、量って読んだ性格だけ。主音と 5 度の 2 つの音が、静かに、長く伸びる (下の「トラック 3 の役」)。同じ役を、tablet209 から作ったドローンに持たせた (CCCXXXII・CCCXXXVIII と同じ作り方)
- 「ミックス」 = 残りの 4 つを全部使って、1 つの曲に重ねる
- 前に置くのは、鍵盤の 2 本。届いた中で、新しい音はこの 2 本だけ。録った順に (05:23、05:27)、頭の録り始めの音を除いて、全部を使う
- 鍵盤の 2 本は、黒い鍵盤の所と白い鍵盤の所が交代する。黒い鍵盤の所は、変ロ短調の 7 音 (黒い鍵盤の 5 音と、F と C) が 97〜98%
- 黒い鍵盤の所の下に、もう 1 つの音を置く。1 本目の下にトラック 18。2 本目の下に tablet209 の真ん中 (声のいない所。トラック 8 とトラック 18)。どちらも、テープのように 4 半音下げる (ニ短調 → 変ロ短調。速さは 0.794 倍)
- 白い鍵盤の所は、鍵盤とドローンだけ。量ると、下に何を置いても、濁る窓が残った。鍵盤どうしを重ねる形も、声を重ねる形も、選ばなかった (下の「選ばなかった形」)
- tablet209 の声 (光輪様の声) は、高さも速さも変えない。初めの言葉を曲の初めに、終わりの言葉を曲の終わりに、1 回ずつ。声の所には、ほかの音を重ねない
- 「雑音にならないように」「きつい音と金属の高い音は取り除く」は、前からの決まり。鍵盤の 2 本と、下に置く音と、ドローンから、金属の高い音を取り除いた (`limpido338.py`)
- 光輪様は、声の呼び名として使った

**届いた 5 つの音** (量った):

| 音 | 長さ | 全体の強さ | 調 | この曲での役 |
|---|---|---|---|---|
| `20261229_052346.mp3` (鍵盤 1 本目。12/29 05:23) | 3:34 | −15.7 dB | 黒い鍵盤 (0:16〜2:28)、白い鍵盤 (2:30〜3:21)、黒い鍵盤 (3:21〜) | 前。0:04 から全部 |
| `20261229_052731.mp3` (鍵盤 2 本目。12/29 05:27) | 5:27 | −17.5 dB | 白い鍵盤 (〜2:00)、黒い鍵盤 (2:09〜4:31)、白い鍵盤 (4:32〜5:21)、終わりに B♭ | 前。0:02 から全部 |
| トラック 18 (`18______18.mp3`) | 2:29 | −14.6 dB | ニ短調 (その 7 音が 86%) | 1 本目の黒い鍵盤の下 |
| `tablet209-4.mp4` (CCIX) | 11:51 | −16.6 dB | ニ短調の 7 音が 76% | 初めと終わりの声。真ん中を、2 本目の黒い鍵盤の下。ドローンの元 |
| トラック 3 (`03_________3.wma`) | 6:24 | −21.3 dB | C が 28%、G が 14% (ハ短調の色) | **使わない** (商品の音源)。性格だけを借りる |

- 鍵盤の 2 本は、どちらもモノラルの録音 (拡張子は mp3。中身は AAC 128 kbps)。どちらも、頭の 0.35 秒に、録り始めの小さな音がある。そこは使わない
- 1 本目は、4.1 秒に初めの音。16 秒までは、音が 1 つずつ、間をあけて鳴る。終わりは、弾いている途中で録音が切れている
- 2 本目は、1.9 秒に初めの静かな音。2:09〜4:31 の黒い鍵盤の所は、大きく弾く所 (2:28〜2:52)、静かに 1 つずつ弾く所 (2:53〜3:45)、また続けて弾く所 (3:45〜) に分かれる。終わりは、B♭ が自分で消えていく
- トラック 18 と tablet209-4.mp4 は、前に届いたものと、バイトまで同じファイル

**トラック 3 の役** (量ったのは、性格だけ):

| 量ったもの | トラック 3 |
|---|---|
| 強い音 | C 28%、G 14%、A♭ 13%、D 12%、E♭ 11%。終わりは C と G |
| 音の立ち上がり | 1 秒に 1.25 個 (ゆっくり) |
| 明るさ (音の重心) | 795 Hz。強さの大部分は 120〜700 Hz |
| 大きさ | 初めの 2 分は −24.5 dB、その後は −20 dB |

- 読んだ性格: 主音 (C) と 5 度 (G) が、静かに、長く伸びる。その上を、ゆっくりした音が動く
- この役を、ドローン (長く伸びる 2 つの音) に持たせた。ドローンの材料は、tablet209 の真ん中 (4:02〜6:14。トラック 8 とトラック 18 が両方鳴っている 132 秒)。D と A のほかの 10 音を 36 dB 下げた写しを作って (`scala.py`)、テープのように下げる
- ドローンは、0:25 から 9:29 まで、鍵盤の初めから終わりまで鳴る。つまみは 1 つの値のまま

**ドローンの 2 つの音** (鍵盤の色に合わせて替わる):

鍵盤の区間ごとに、ドローンを 12 通りの高さに移して、濁りの指数を量った。濁りの指数 = 2 つの音の、音の名前の重なりから出す値 (半音の重なりを 1、三全音を 0.6、全音を 0.25 と数える。小さいほど濁らない。CCCXXXVIII と同じ量り方)。

| 曲の時刻 | 鍵盤 | ドローンの 2 つの音 | 下げる量 | 速さ | 選ぶ時に量った指数 (材料どうし) | できあがった段の指数 |
|---|---|---|---|---|---|---|
| 0:25〜2:53 | 1 本目。初めの音と、黒い鍵盤 | E♭ と B♭ | 11 半音 | 0.530 倍 | 0.107 (初めの音の所は 0.217) | 0.098 (初めの音の所は 0.180) |
| 2:53〜3:44 | 1 本目。白い鍵盤 | G と D | 7 半音 | 0.667 倍 | 0.115 (D と A だと 0.146) | 0.122 |
| 3:44〜4:01 | 1 本目。黒い鍵盤へ戻る | B♭ と F | 4 半音 | 0.794 倍 | 0.131 (E♭ と B♭ だと 0.263) | 0.135 |
| 4:01〜4:24 | 2 本目。白い鍵盤の弾き出し | G と D | 7 半音 | 0.667 倍 | 0.133 (D と A だと 0.245) | 0.123 (4:01〜6:07 を通して) |
| 4:24〜6:09 | 2 本目。白い鍵盤 | D と A | 12 半音 | 0.500 倍 | 0.131 (G と D だと 0.190) | 上と同じ |
| 6:09〜8:31 | 2 本目。黒い鍵盤 | E♭ と B♭ | 11 半音 | 0.530 倍 | 0.126 | 0.103 (入りの所は 0.154) |
| 8:31〜9:22 | 2 本目。白い鍵盤 (2 回目) | G と D | 7 半音 | 0.667 倍 | 0.131 (D と A だと 0.149) | 0.130 |
| 9:22〜9:29 | 2 本目。終わりの B♭ | E♭ と B♭ | 11 半音 | 0.530 倍 | 0.234 | 0.083 |

- 色を逆にすると (黒い鍵盤の所に白い鍵盤の組、など)、指数は 0.46〜0.68 になる
- 「選ぶ時に量った指数」は、鍵盤の録音とドローンの写しを、そのまま重ねて量った値 (ドローンの位置は、仮の所)。「できあがった段の指数」は、曲の中の段で量り直した値
- 1 本目の終わり (黒い鍵盤へ戻る所) は、鍵盤が A♭・D♭・B♭・C・F を弾く。黒い鍵盤の所の組 (E♭ と B♭) より、B♭ と F の方が濁らなかった
- 2 本目の白い鍵盤は、弾き出しの 22 秒 (G・B・C の音) と、その後 (F と D の音が中心) で、合う組が違った。それで、4:24 に替える (表の値は、録音の 0:00〜0:24 と、0:32〜2:07 で量ったもの)
- 色が替わる所は、2 秒で入れ替わる (境目の 1 秒前から 1 秒後まで)
- 替わる時刻は、鍵盤の音が実際に替わる所に合わせた (0.25 秒ごとに量った)。段落の境目より 1〜2 秒遅い所が 3 つある。2 本目の入り (1 本目の響きが消えてから)。2 本目の黒い鍵盤 (その前の白い鍵盤の B の音が消えてから)。終わりの B♭ (その前の A の音が消えてから)。初めは境目と同じ時刻に替えていて、そこで濁りの窓が出た (4 秒の窓で 0.42〜0.44)

鳴り始めの位置も、量って決めた。ドローンの材料は、D が強い所と A が強い所が入れ替わる。それで、同じ 2 つの音でも、材料のどこを使うかで、鍵盤との合い方が変わる。

| 量ったもの | 値 |
|---|---|
| 比べた位置 | 33 通り (材料の 132 秒を、4 秒おきに) |
| 鍵盤 × ドローンの、4 秒の窓の最大 | 0.32〜0.63 (位置による) |
| 4 秒の窓で 0.40 以上になる所 | 0〜4 個 (位置による) |
| 選んだ位置 (材料の 5:50 から) | 4 秒の窓の最大 0.34。8 秒の窓の最大 0.26 |
| 選んだ位置で、材料の頭に戻る所 | 1:11、4:54、9:00 (どれも、色が替わる所から 22 秒以上はなれている) |

- 選んだのは、頭に戻る所が色の替わり目から 20 秒より遠い 6 通りの中で、窓の最大がいちばん低い位置。4 秒隣の位置だと、4 秒の窓の最大は 0.35 と 0.43。位置で変わりやすい値
- 窓の最大がもっと低い位置も 1 つある (0.32)。そこは、頭に戻る所が色の替わり目から 9 秒で、2 つのつなぎ目が近い。それで選ばなかった
- 材料の頭に戻る所は、6 秒で入れ替わる。そこで、ドローンは 3〜6 秒の間、−38〜−39 dB まで静かになる (その前の 10 秒は −32〜−36 dB)。3 か所とも、鍵盤が続けて弾いている所
- ドローンの強さは、4 秒ごとに量ると −39〜−29 dB の間を動く (中央 −34 dB)。材料の中の音の動きが、そのまま出る。いちばん静かなのは、2:52 の色の替わり目 (−39 dB)

**下に置く 2 つの、高さと置く所**:

鍵盤の黒い鍵盤の所ごとに、下に置く音を 20 通りの高さ (12 半音下から 7 半音上まで) に移して、濁りの指数を量った。続けて、置く所も量った (元の音の中を、少しずつずらして)。

| 下に置く音 | 鍵盤の所 | 選んだ高さ | 移した後の調 | 速さ | 置く所 | 指数 | 置く所の幅 |
|---|---|---|---|---|---|---|---|
| トラック 18 | 1 本目の黒い鍵盤 (0:40〜2:52) | 4 半音下 | 変ロ短調 | 0.794 倍 | 元の 0:36 から | 0.173 | 29 通りの中央 0.202 |
| tablet209 の真ん中 | 2 本目の黒い鍵盤 (6:22〜8:31) | 4 半音下 | 変ロ短調 | 0.794 倍 | 元の 4:42 から | 0.196 | 37 通りの中央 0.208 |

- どちらも、ニ短調の外の 5 つの音 (D♭・E♭・G♭・A♭・B) を 18 dB 下げた写しで量った (`scala.py`)。下げない写しだと、20 通りのどの高さでも 0.22〜0.32
- tablet209 の真ん中は、頭の位置で量ると、11 半音下が 0.213、4 半音下が 0.226。差が小さいので、トラック 18 と同じ 4 半音下にそろえた。置く所を選んだ後は 0.196
- 選んだ置く所では、8 秒の窓の最大は、どちらも 0.29。0.34 を超える窓は 0
- tablet209 の真ん中は、2 本目の黒い鍵盤の初め (録音の 2:08) に、元の 4:30.5 が来る置き方。下の音が入るのは、その 14 秒後 (元の 4:42) から
- この表の数字は、材料どうしで量った値。できあがった段で量り直した値は、下の「大きさのつり合い」

**選ばなかった形** (量って、やめた):

| 形 | 量った値 | やめた理由 |
|---|---|---|
| 白い鍵盤の所の下にも、トラック 18 か tablet209 を置く | 指数 0.25〜0.29 | 0.34 を超える窓が残る |
| 鍵盤の 2 本を、同じ時に重ねる (白い鍵盤どうし) | いちばん良い置き方で 0.249。中央 0.30 | 濁る |
| 鍵盤の 2 本を、同じ時に重ねる (黒い鍵盤どうし) | 0.20。4 秒の窓は 0.42〜0.53 まで上がる | 濁る窓が残る |
| 白い鍵盤の所に、tablet209 の声を重ねる | 0.28〜0.33 | 濁る。声の言葉も聞き取りにくくなる |

**材料の手入れ**:

金属の高い音 (1.8〜9 kHz に、動かずに残る細い山) を、`limpido338.py togli` で取り除いた。

| 音 | 金属の高い音のある時間 | 山の強さ (A 特性の強さとの差) | 取り除いた音 (元の音との比) | 手を入れた点 |
|---|---|---|---|---|
| 鍵盤 1 本目 (214 秒) | 171.4 → 0.0 秒 | −24.1 dB → 無し | −30.9 dB | 0.62% |
| 鍵盤 2 本目 (327 秒) | 278.0 → 0.3 秒 | −21.9 → −69.4 dB | −28.5 dB | 0.55% |
| トラック 18 (149 秒) | 29.0 → 0.0 秒 | −23.9 dB → 無し | −28.3 dB | 0.11% |
| tablet209 (711 秒。下に置く写し) | 243.1 → 29.7 秒 | −22.4 → −48.8 dB | −26.6 dB | 0.52% |
| tablet209 (711 秒。ドローンの写し) | 668.0 → 132.2 秒 | −16.3 → −31.2 dB | −19.4 dB | 1.19% |

- 全体の強さは、どれも 0.07 dB より大きくは変わらない
- 鍵盤の 2 本に入れた手は、これだけ。速さも高さも、つまみも、そのまま
- ドローンの写しには、金属の高い音のある時間が 132 秒残る。曲の中では、ドローンは鍵盤の 10〜13 dB 下。曲全体で量ると、金属の高い音のある時間は 579 秒のうち 5.8 秒

そのほかに、1 つ:

- tablet209 の声の終わりの言葉の所 (元の 187.5〜208.25 秒) は、4 kHz より上を 5 dB 下げた (`addolcisci339.py`。前後 2 秒で、なめらかに入れ替える)。下げる前は、声の高い帯の立ち上がりが、当たりの線 (−21.0 dB) を 2 小節で超えた (−19.4 と −19.5 dB)。3 dB・4 dB・5 dB を比べて (−21.3・−21.9・−22.4 dB)、こまの切り方で変わる幅 (0.9 dB) より余裕のある 5 dB を選んだ。声の高さと速さは変えていない。4〜12 kHz の強さは −53.4 → −57.0 dB。区間の外は、元の音と同じ
- 声の初めの言葉 (元の 13.2〜31.7 秒) は、そのまま使った。この 18 秒は、きつい音の 3 本の線の下にある (CCCXXXIX と同じ所)

**形** (♩=60、1 小節 = 4 秒。148 小節):

| 時刻 | 段落 | 前 | 下 | ドローン |
|---|---|---|---|---|
| 0:00 | | 初めの 2 小節は無音 | | |
| 0:08 | Invitatorio | tablet209 の頭。光輪様の声の初めの言葉。0:10 から、トラック 18 (0:26 に消え終わる) | | 0:25 から、E♭ と B♭ |
| 0:28 | I. Primo notturno | 鍵盤 1 本目。初めは音が 1 つずつ | | E♭ と B♭ |
| 0:40 | | 黒い鍵盤で続けて弾く | トラック 18 (4 半音下)。20 秒かけて入る。2:52 に消え終わる | |
| 2:54 | | 白い鍵盤 | 何も置かない | G と D |
| 3:45 | | 黒い鍵盤へ戻る。3:58 に、録音が終わる (2 秒で消す) | | B♭ と F |
| 4:01 | II. Secondo notturno | 鍵盤 2 本目。白い鍵盤。初めは静かに、音が 1 つずつ | 何も置かない | G と D。4:24 から D と A |
| 6:09 | | 黒い鍵盤。初めは音が 1 つずつ | 6:22 から、tablet209 の真ん中 (4 半音下)。6 秒で入る。8:31 に消え終わる | E♭ と B♭ |
| 8:31 | | 白い鍵盤 | 何も置かない | G と D |
| 9:21 | | 終わりの B♭。9:26 に、鍵盤が終わる | | E♭ と B♭。9:29 に消え終わる |
| 9:28 | Explicit | tablet209 の、光輪様の声の終わりの言葉。9:48 に、自分で消える | | |
| 9:59 | | 終わり | | |

- 画面の段落の名前は、小節の線で替わる (0:28、2:56、3:44、4:00、6:08、8:32、9:28)
- 1 本目と 2 本目の間は、3.8 秒。ドローンだけが鳴る
- トラック 18 は、20 秒かけて入る。1 本目の鍵盤は、弾き始めがまだ静かなため
- tablet209 の真ん中は、鍵盤が静かに 1 つずつ弾く所 (6:53〜7:45) で、6 dB 下げる。同じ音を、同じ位置で 2 つ重ねて、4 秒でつまみを動かした
- ドローンが声と重なるのは、0:25〜0:26 と 9:28〜9:29 の 1 秒ずつ。声の所はニ短調の色、ドローンは E♭ と B♭ で、半音でぶつかる。それで、重なる時間を 1 秒にした

**大きさのつり合い** (できあがった段で量った。組ごとに音にして、比べた):

| 所 | 下の音 − 鍵盤 (8 秒ごとの 10 / 50 / 90%) | 濁りの指数 | 8 秒の窓の最大 |
|---|---|---|---|
| 1 本目の黒い鍵盤 × トラック 18 (0:40〜2:52) | −13.7 / −10.5 / −6.4 dB | 0.173 | 0.27 |
| 2 本目の黒い鍵盤 × tablet209 の真ん中 (6:22〜8:31) | −14.8 / −8.8 / −5.9 dB | 0.174 | 0.25 |
| 　大きく弾く所 (6:28〜6:52) | −15.6 / −13.1 / −9.9 dB | 0.129 | 0.14 |
| 　静かに弾く所 (6:52〜7:44) | −9.7 / −7.1 / −5.0 dB | 0.198 | 0.26 |
| 　その後 (7:44〜8:31) | −10.4 / −8.8 / −8.8 dB | 0.181 | 0.22 |

| 所 | ドローン − 鍵盤 (8 秒ごとの 10 / 50 / 90%) | 濁りの指数 | 8 秒の窓の最大 |
|---|---|---|---|
| 1 本目。初めの音 (0:28〜0:40) | +3.0 dB (区間の平均どうしでは +1.0 dB) | 0.180 | 0.15 |
| 1 本目。黒い鍵盤 (0:40〜2:53) | −13.3 / −10.6 / −7.2 dB | 0.098 | 0.19 |
| 1 本目。白い鍵盤 (2:53〜3:44) | −14.1 / −10.5 / −7.5 dB | 0.122 | 0.17 |
| 1 本目。黒い鍵盤へ戻る (3:44〜3:58) | −12.8 dB | 0.135 | 0.17 |
| 2 本目。白い鍵盤 (4:01〜6:07) | −17.7 / −12.7 / −0.7 dB | 0.123 | 0.23 |
| 2 本目。黒い鍵盤の入り (6:07〜6:22) | +4.5 dB (区間の平均どうしでは +0.6 dB) | 0.154 | 0.17 |
| 2 本目。黒い鍵盤 (6:22〜8:31) | −15.3 / −9.8 / −2.4 dB | 0.103 | 0.22 |
| 2 本目。白い鍵盤 (8:31〜9:20) | −14.9 / −12.5 / −10.7 dB | 0.130 | 0.19 |
| 2 本目。終わりの B♭ (9:20〜9:26) | −12.6 dB | 0.083 | 0.08 |

曲全体 (鍵盤の鳴っている 0:28〜9:26):

| 量ったもの | 鍵盤 × ドローン | 鍵盤 × 下の音の全部 (ドローンと、下に置く 2 つ) |
|---|---|---|
| 濁りの指数 | 0.113 | 0.131 |
| 8 秒の窓 (133 個) の 10 / 50 / 90% | 0.06 / 0.12 / 0.18 | 0.08 / 0.13 / 0.18 |
| 8 秒の窓の最大 | 0.26 (4:56) | 0.26 (4:56) |
| 4 秒の窓 (1 秒ずつ動かして 535 個) の最大 | 0.34 (4:56) | 0.34 (4:56) |
| 8 秒の窓で 0.34 を超える所 | 0 | 0 |
| 4 秒の窓で 0.40 以上の所 | 0 | 0 |

- 下に置く 2 つは、鍵盤の 9〜11 dB 下 (8 秒ごとの差の、中央の値)。ドローンは、10〜13 dB 下
- 鍵盤が静かに 1 つずつ弾く所では、ドローンが鍵盤と同じか、少し上になる。1 秒ごとに量ると、0:28〜0:38 は、鍵盤 −33〜−44 dB、ドローン −32〜−34 dB。6:07〜6:15 は、鍵盤 −35〜−41 dB、ドローン −32〜−36 dB
- 2 本目の初めの 20 秒 (4:02〜4:22) も、鍵盤 −30〜−38 dB (初めの 1 秒は −45 dB)、ドローン −32〜−37 dB で、ほぼ同じ大きさ
- 声とドローンが重なる 1 秒は、どちらも静か (0:25 は、声 −37 dB とドローン −41 dB。9:28 は、声 −29 dB とドローン −40 dB)
- 鍵盤と、下に置く 2 つと、ドローンは、synth.py のいつもの通り道 (モノラル、元の音の 60 Hz〜8 kHz、曲の残響) を通る。下げた後の帯の上の端は、下に置く 2 つが 6.3 kHz、ドローンが 4.0〜6.3 kHz。tablet209 の声の所は、そのままの道 (ステレオも帯も、そのまま。残響なし)

帯ごとの強さ (dB):

| 帯 | 鍵盤 (0:40〜2:52) | トラック 18 | ドローン | 鍵盤 (6:22〜8:31) | tablet209 の真ん中 | ドローン |
|---|---|---|---|---|---|---|
| 20〜60 Hz | −72.3 | −58.4 | −49.6 | −72.9 | −57.3 | −47.7 |
| 60〜120 Hz | −44.0 | −46.6 | −45.2 | −43.0 | −45.7 | −45.7 |
| 120〜350 Hz | −29.4 | −41.9 | −41.0 | −32.3 | −43.7 | −42.4 |
| 350〜700 Hz | −32.0 | −39.2 | −43.5 | −30.4 | −41.6 | −42.8 |
| 700〜1400 Hz | −46.4 | −47.3 | −51.3 | −43.1 | −46.1 | −51.6 |
| 1400〜3000 Hz | −52.6 | −50.3 | −53.4 | −50.7 | −54.9 | −55.6 |
| 3000〜8000 Hz | −76.4 | −67.0 | −75.9 | −79.4 | −71.2 | −77.1 |

- 鍵盤の強さは、120〜700 Hz にある。その帯では、下の音は鍵盤の 7〜13 dB 下
- 60 Hz より下では、下の音が鍵盤より強い (−48〜−58 dB)。3 kHz より上では、下に置く 2 つが鍵盤より強い (−67 と −71 dB)。鍵盤が、その帯にほとんど音を持たないため。どちらも、全体の平均の 25 dB より下

**量った値** (mp4 の中の音を取り出して量った):

| 量ったもの | 値 |
|---|---|
| 長さ | 9 分 59 秒 (599.0 秒) |
| 全体の平均 | −22.50 dB |
| 山 | −6.06 dB (5:40) |
| 初めの音 | 8.2 秒 (−60 dB を超える初めの所。その前は −93 dB) |
| 終わりの音 | 9:48 (588.6 秒。声が自分で消える) |
| 無音の穴 (初めの音から終わりの音まで。0.5 秒の窓で −45 dB 未満) | 0 個 |
| いちばん静かな 0.5 秒 | −37.7 dB (0:26。声の初めの言葉が消え終わって、ドローンが入る所)。次は −35.9 dB (4:02。1 本目と 2 本目の間) |
| きつい音の線を超える小節 (鋭さ・当たり・細い山) | 145 小節のうち 0・0・0 |
| 鋭さのいちばん大きい小節 (線 1.21) | 1.177 (0:16) |
| 当たりのいちばん大きい小節 (線 −21.0 dB) | −21.8 dB (0:08) |
| 細い山のいちばん大きい小節 (線 −20.5 dB) | −28.7 dB (1:24) |
| 金属の高い音のある時間 | 579 秒のうち 5.8 秒 (16 個の秒に散らばる。いちばん大きい 1 秒は −23.0 dB。0:08 の、声の初めの 1 秒。線を超える秒は 0) |

段落ごとの平均:

| 段落 | 平均 |
|---|---|
| Invitatorio。声の初めの言葉 (0:08〜0:25) | −23.7 dB |
| I. 初めの、1 つずつの音 (0:28〜0:40) | −30.7 dB |
| I. 黒い鍵盤とトラック 18 (0:40〜2:53) | −21.9 dB |
| I. 白い鍵盤 (2:53〜3:44) | −23.4 dB |
| I. 黒い鍵盤へ戻る (3:44〜3:58) | −21.8 dB |
| II. 白い鍵盤 (4:01〜6:07) | −21.2 dB |
| II. 黒い鍵盤の入り (6:07〜6:22) | −31.1 dB |
| II. 黒い鍵盤と tablet209 の真ん中 (6:22〜8:31) | −23.0 dB |
| II. 白い鍵盤 (8:31〜9:20) | −21.4 dB |
| II. 終わりの B♭ (9:20〜9:26) | −22.2 dB |
| Explicit。声の終わりの言葉 (9:28〜9:48) | −23.4 dB |

- いちばん大きい 1 秒は −15.1 dB (5:06。2 本目の白い鍵盤を強く弾く所)。初めの音から終わりの音までの平均の 7.2 dB 上
- 静かな所は 3 つ (−30〜−31 dB)。1 本目の初め (0:28〜0:40)、2 本目の初め (4:00〜4:20)、2 本目の黒い鍵盤の入り (6:07〜6:22)。どれも、鍵盤が、音を 1 つずつ間をあけて弾く所。録音のままの弾き方
- そのほかに、7:00〜7:40 が −28 dB (2 本目が、静かに 1 つずつ弾く所)
- 20 秒ごとの平均は、−18〜−31 dB の間を動く。鍵盤の弾き方の強弱が、そのまま出る

段落ごとの、いちばん大きい小節 (線: 鋭さ 1.21、当たり −21.0 dB、細い山 −20.5 dB):

| 段落 | 小節 | 鋭さ | 当たり | 細い山 |
|---|---|---|---|---|
| Invitatorio (0:08〜0:28) | 5 | 1.177 | −21.8 dB | −34.4 dB |
| I. 黒い鍵盤とトラック 18 (0:28〜2:56) | 37 | 1.089 | −28.4 dB | −28.7 dB |
| I. 白い鍵盤 (2:56〜3:44) | 12 | 1.018 | −30.3 dB | 無し |
| I. 黒い鍵盤へ戻る (3:44〜4:00) | 4 | 0.970 | −38.9 dB | 無し |
| II. 白い鍵盤 (4:00〜6:08) | 32 | 1.062 | −23.2 dB | −30.1 dB |
| II. 黒い鍵盤と tablet209 の真ん中 (6:08〜8:32) | 36 | 1.052 | −30.0 dB | −55.9 dB |
| II. 白い鍵盤と、終わりの B♭ (8:32〜9:28) | 14 | 1.036 | −32.2 dB | 無し |
| Explicit (9:28〜9:52) | 5 | 1.150 | −22.5 dB | 無し |

- 線にいちばん近いのは、初めの声 (0:08) と終わりの声 (9:36)。どちらも、光輪様の声の所で、高い帯の音が急に立ち上がる小節 (子音にあたる帯。耳では確かめていない)。真ん中の 9 分は、鋭さ 1.09 まで、当たり −23.2 dB まで (4:24 の小節。2 本目の静かな弾き出しの中の、鍵盤の打鍵。鍵盤の段だけで量ると −21.1 dB)
- 当たりは、こまの切り方で 0.9 dB まで変わる (CCCXXXVII)。動画の音を、切り方を 6 通りに変えて量った。0:08 の小節は −21.6〜−21.8 dB、9:36 の小節は −22.3〜−22.5 dB。どの切り方でも、線を超える小節は 0
- 細い山 (金属の高い音) のいちばん大きい小節は 1:24 (−28.7 dB。線の 8 dB 下)。1860 Hz の細い山 (B♭ の高さ) で、トラック 18 の段にある (その高さの強さは、トラック 18 の段 −55 dB、ドローンの段 −75 dB、鍵盤の段 −82 dB)。秒ごとに量ると、1:26 の 1 秒が −23.5 dB (線の 3 dB 下)
- 4:00 の小節の細い山 (−30.1 dB) は、2 本目の弾き出しの所 (4:02〜4:08)。鍵盤がまだ静かで (小節の強さ −38 dB)、ドローンの段にある 1930 Hz の細い山が、まわりより目立つ

**気をつける所**:

- 耳では確かめていない。上の数字は、どれも測定の値
- 聞き返さずに、読みで進めた。「鍵盤を前に、黒い鍵盤の所だけ下に 1 つ」の形は、私の判断
- 届いた 5 つのうち、音として使ったのは 4 つ。トラック 3 は商品の音源なので、音も旋律も使っていない。その役 (静かに長く伸びる 2 つの音) は、tablet209 から作ったドローンが持つ。ドローンの音は、トラック 3 の音とは別のもの
- 4 つを、同じ重さでは使っていない。鍵盤の 2 本は全部 (3 分 30 秒と 5 分 25 秒)。トラック 18 は 0:36〜2:21 の 105 秒。tablet209 は、頭の 18 秒、3:07〜3:28 の 21 秒、真ん中の 4:42〜6:24 の 102 秒と、ドローンの材料 (4:02〜6:14)
- 下に置く 2 つは、テープのように下げたので、速さも 0.794 倍に遅い。元の曲とは、別の色に聞こえるはず。ニ短調の外の 5 音も、18 dB 下げてある
- 鍵盤が静かに 1 つずつ弾く所 (0:28〜0:38、4:02〜4:22、6:07〜6:15) では、ドローンが鍵盤と同じか、少し大きい。鍵盤の音が、ドローンに包まれて聞こえるはず
- ドローンの鳴り始めの位置は、4 秒ずれると、濁りの窓の最大が 0.34 から 0.43 まで変わる。選んだ位置での値は上の表の通りだが、量り方 (音の名前の重なり) の細かさに近い差
- 1 本目の鍵盤は、弾いている途中で録音が切れている。曲では、終わりの 2 秒で消して、3.8 秒あけて 2 本目に入る
- 光輪様の声の言葉は、初めと終わりの 1 回ずつ。真ん中の 9 分は、声がない
- tablet209 の声の所は、高さを合わせていない。声の所はニ短調の色、ドローンは E♭ と B♭。0:25〜0:26 と 9:28〜9:29 の 1 秒ずつ、半音で重なる
- 鍵盤の 2 本は AAC 128 kbps の録音、tablet209 は AAC 56 kbps の動画の音。それを、もう 1 度圧縮することになる
- 金属の高い音の秒は、16 個残る (579 秒のうち)。線を超える秒は 0 だが、1:26 の 1 秒 (トラック 18 の倍音。1860 Hz) は、線の 3 dB 下まで来ている
- 映像は 113 kbps、音は AAC 192 kbps

**作り方**:

```bash
# 1. 届いた音を、そのまま wav にする (44.1 kHz、ステレオ、24 ビット)。トラック 3 は使わない
mkdir -p in src tmp
for p in 20261229_052346.mp3:k0523 20261229_052731.mp3:k0527 track18.mp3:track18 tablet209-4.mp4:t209; do ffmpeg -i ${p%%:*} -vn -ar 44100 -ac 2 -c:a pcm_s24le in/${p##*:}.wav; done
# 2. 鍵盤の 2 本から、金属の高い音を取り除く
python3 limpido338.py togli in/k0523.wav src/r1229_0523.wav
python3 limpido338.py togli in/k0527.wav src/r1229_0527.wav
# 3. 下に置く 2 つ: 金属の高い音を取り除いて、ニ短調の外の 5 音を 18 dB 下げる
python3 limpido338.py togli in/track18.wav tmp/track18.wav && python3 scala.py tmp/track18.wav src/t18_s.wav 1,3,6,8,11 18
python3 limpido338.py togli in/t209.wav tmp/t209_l.wav && python3 scala.py tmp/t209_l.wav src/t209_s.wav 1,3,6,8,11 18
# 4. ドローンの写し: tablet209 から、D と A のほかの 10 音を 36 dB 下げて、金属の高い音を取り除く
python3 scala.py in/t209.wav tmp/t209_d.wav 0,1,3,4,5,6,7,8,10,11 36 && python3 limpido338.py togli tmp/t209_d.wav src/t209_d.wav
# 5. 声の所: tablet209 の音の、終わりの言葉の所だけ、4 kHz より上を 5 dB 下げる
python3 addolcisci339.py in/t209.wav src/t209.wav 187.5 208.25 -5 4000
# 6. 和音を読む (画面の和音の名前)、曲を組む、音にする、動画にする
python3 analyze_chords.py chords340.json src/r1229_0523.wav src/r1229_0527.wav in/t209.wav
python3 compose_tablet340.py src chords340.json score_tablet340.json
python3 synth.py score_tablet340.json tablet340.wav && python3 video.py score_tablet340.json tablet340.wav tablet340_raw.mp4
ffmpeg -i tablet340_raw.mp4 -i tablet340.wav -map 0:v -map 1:a -vf scale=960:540 -c:v libx264 -preset slow -tune animation -pix_fmt yuv420p -b:v 120k -maxrate 180k -bufsize 360k -c:a aac -b:a 192k -movflags +faststart tablet340_mattutino.mp4
# 7. 曲を量り直す (mp4 の音で)
ffmpeg -i tablet340_mattutino.mp4 -vn -ac 2 -ar 44100 fin.wav
python3 aspro337.py misura fin.wav fin.npz 曲 && python3 aspro337.py righe 曲=fin.npz
python3 limpido338.py conta fin.wav
```

- 上の 1.〜6. の音までを、新しいフォルダで初めからたどり直した。材料の 6 本も、曲の音 (`tablet340.wav`) も、届けた動画の元の音と、標本まで同じになった
- 和音は、手を入れる前の tablet209 の音 (`in/t209.wav`) から読む。`src/t209.wav` から読んでも、画面の和音の名前は同じだった (592 拍のうち、違う拍は 0)
- たどり直しでは、初め、3. と 4. の tablet209 の段を同時に走らせて、4. がメモリの上限で止められた (711 秒の音を `limpido338.py` に通すと、1 つで 7.4 GB を使う)。4. を 1 つだけで走らせ直して、上の通り、同じ音になった。上に書いた順に 1 つずつ走らせれば、止まらない
- 組ごとの段は `SOLO340=K` (鍵盤)・`DR` (ドローン)・`T18` (トラック 18)・`T209` (tablet209 の真ん中)・`V` (声の所) を付けて、同じ台本から作る
- つまみは、環境変数でも変えられる (`GKEY` = 鍵盤、`G_DR` = ドローン、`G_18`・`G_209` = 下の 2 つ、`DUCK_DB` = 静かに弾く所で下げる量、`G_V` = 声の所、`D_START` = ドローンの鳴り始めの位置、`FIXPEAK` = 仕上げの大きさ)

## 🎸🧪🎼 Requiem BADA — Tablet Sessions CCCXLI · Sei studi (ギターの 6 つの録音を、現代音楽の 6 つの手法で、1 つずつ組む。下に、トラック 8・18・14 と tablet340 を、遅いテープにして敷く, ホ短調, ♩=60, 7 分 31 秒)

ギターの録音 6 本を、1 本ずつ、別々の手法の習作にした (Sei studi = 6 つの習作)。手法は、戦後の現代音楽の静かな側から選んだ。新しい音は作らず、録音そのものを、切る、重ねる、遅くする、逆に回す、順番を替える。わざと濁らせることはしない。ギターでない 4 つ (トラック 8・18・14 と tablet340) は、テープのように遅くして、ギターの下に小さく敷いた。

届いた言葉 (10 個のファイルと一緒に): 「ギターの曲を現代音楽風にアレンジして、全曲を現代音楽にして、曲を作ってください。」 続けて 「tablet209と同じ画面にしてください。」

- 動画: `tablet341_sei_studi.mp4` (7 分 31 秒、16.77 MiB、960×540、15 コマ/秒)
- 台本: `compose_tablet341.py`、材料の手入れ: `svela341.py`
- 画面は、tablet209.mp4 の画面の作り (題、段落の名前、音の高さの線、上に録音の名前の帯 1 本、今の和音の名前、小節と時間、下に説明)
- 耳では確かめていない (測定だけ)
- 題の Sei studi は、6 つの習作。1 本の録音に 1 つの手法を当てた

**読み (どれも私の判断。聞き返さずに進めた)**:

- 「現代音楽風にアレンジ」 = 6 本の録音を、1 本ずつ、別々の手法の習作にする。手法は、戦後の現代音楽の静かな側 (テープを使う手法、わざとした強い濁りは無し)。新しい音 (別の楽器、作った旋律) は加えない。録音を、切る・重ねる・遅くする・逆に回す・順番を替える、だけ
- 6 つの手法:
  - **I 拡大のカノン** (Canone per augmentazione): 同じ曲を、そのままの速さ、半分の速さ (1 オクターヴ下)、4 分の 1 の速さ (2 オクターヴ下) で、同時に鳴らす
  - **II 同じ高さのカノン** (Canone all'unisono): 同じ曲を、5 秒ずつ遅らせて 3 本 (輪唱)
  - **III 逆行のカノン** (Canone cancrizzante): 前からの音と、逆回しの音を、同時に
  - **IV 点描** (Punti): 音を 1 つずつ切り離して、間を空けて置く。高さ (そのまま・1 オクターヴ下・2 オクターヴ下) と、左右の場所を、音ごとに替える
  - **V 収束** (Convergenza): 上は録音をそのまま。下に、終わりの 14.5 秒を、4 分の 1 と半分の速さで。3 つが、同じ時に終わる
  - **VI くじの順番** (Mobile): 録音を 14 個の断片に切って、初めの 13 個の順番を、くじ (種 341) で決める
- 「全曲を現代音楽にして」 = 届いた 10 個の全部を、同じ考えで 1 つの曲にする。ギターでない 4 つは、テープのように遅くして (速さ 0.36〜0.61 倍。高さも一緒に下がる)、ギターの下に小さく敷く (ミュジック・コンクレートのテープの使い方)
- どの録音にどの手法を当てるか、どのテープをどの段に置くか、テープの高さと元の位置は、量って決めた (重ねた時の濁りの指数が小さい組)
- tablet340 の声の所 (8〜26.5 秒と 568〜589 秒) は、使わない。テープの材料は、器楽の所 (元の 46〜86 秒) から採った
- トラック 8・18・14 と tablet340 は、前に届いたものと、バイトまで同じファイル。tablet340 は CCCXL で届けた動画
- 「雑音にならないように」は前からの決まり。録音の雑音と、約 1.6 kHz より上の音は、取り除いた (下の「ギターの手入れ」)

**届いた 10 個の音** (量った):

| 音 | 長さ | 全体の強さ | この曲での役 |
|---|---|---|---|
| `20261229_214141.mp3` (ギター 1 本目。12/29 21:41) | 1:04 | −41.2 dB | I 拡大のカノン |
| `20261229_214305.mp3` (ギター 2 本目。21:43) | 1:51 | −32.3 dB | III 逆行のカノン |
| `20261229_214550.mp3` (ギター 3 本目。21:45) | 1:31 | −42.7 dB | II 同じ高さのカノン |
| `20261229_214824.mp3` (ギター 4 本目。21:48) | 1:02 | −36.6 dB | IV 点描 |
| `20261229_214952.mp3` (ギター 5 本目。21:49) | 1:18 | −42.1 dB | V 収束 |
| `20261229_215126.mp3` (ギター 6 本目。21:51) | 1:00 | −42.7 dB | VI くじの順番 |
| `08______8.mp3` (トラック 8) | 4:09 | −19.3 dB | II の下。遅いテープ |
| `18______18.mp3` (トラック 18) | 2:29 | −14.6 dB | III の下。遅いテープ、逆回し |
| `14______14.mp3` (トラック 14) | 3:44 | −20.5 dB | VI の下。遅いテープ |
| `tablet340_mattutino.mp4` (CCCXL) | 9:59 | −22.5 dB | IV の下と V の初め。遅いテープ |

- ギターの 6 本は、どれもモノラルの録音 (拡張子は mp3。中身は AAC)。12/29 の 21:41〜21:51 に、10 分の間に録られている
- とても小さい録音 (−32〜−43 dB)。電話の雑音消しが掛かっていて、低い所 (200 Hz より下) がほとんど無く、1.3〜1.6 kHz に山がある。明るさ (音の重心) は 1.8〜3.5 kHz
- 調律は、A = 440 Hz より 30〜34 セント高い (6 本の平均。輪の平均で +30〜+34 セント、そろい方 0.21〜0.27)。弾いている音は、ホ短調・ト長調の音が多い (下の「和音」)

**ギターの録音の性格** (`chit343.py` で量った):

| 録音 | 初めの音 | 立ち上がり | 拍の見積もり | 調律 | 7 音の音階にいちばん入る |
|---|---|---|---|---|---|
| 1 本目 (21:41) | 0.3 秒 | 1 秒に 2.3 個 | 136/分 | +34 セント | ニ長調に 86% |
| 2 本目 (21:43) | 0.3 秒 | 1 秒に 3.2 個 | 144/分 | +33 セント | ニ長調に 82% |
| 3 本目 (21:45) | 0.3 秒 | 1 秒に 3.4 個 | 117/分 | +30 セント | ニ長調に 94% |
| 4 本目 (21:48) | 0.3 秒 | 1 秒に 2.8 個 | 133/分 | +34 セント | ニ長調に 85% |
| 5 本目 (21:49) | 0.3 秒 | 1 秒に 4.1 個 | 112/分 | +30 セント | ニ長調に 89% |
| 6 本目 (21:51) | 0.3 秒 | 1 秒に 3.3 個 | 152/分 | +30 セント | ホ長調に 87% |

- 「ニ長調に入る」は、音の名前の格子を調律のずれ (約 +32 セント) に合わせて読んだ時の、7 音の音階への入り方。ニ長調 = ロ短調・ト長調と同じ 7 音。実際に強い音は、ロ・ソ・ミ・レ (下の「和音」ではホ短調・ト長調と読んだ)
- どの録音も、低い所 (200 Hz より下) が弱く、700 Hz〜3 kHz に音の大部分がある。8 kHz より上は、電話の雑音消しで、ほとんど落ちている

**和音** (画面に出す名前。`analyze_chords.py` を `--tuning 0.35` で読んだ。格子を 35 セント高くして読む):

| 録音 | 和音の並び (画面の名前) |
|---|---|
| 3 本目 (II) | A G Em×3 A×2 Em G×2 Em×5 G×8 A G×3 E G×15 Em×3 |
| 4 本目 (IV) | Gm B♭×2 Bm×4 G Em×2 Bm×2 B G×3 Em G×2 A G×12 |
| 5 本目 (V) | A×7 E G×2 Bm×3 G×14 A G×6 Em×4 B×2 |
| 6 本目 (VI) | A Bm×6 Em×21 G×2 D |

- ホ短調・ト長調の和音 (G・Em・A・Bm) が多い。曲の調は、ホ短調と読んだ

**ギターの手入れ** (`svela341.py`。とても小さく、雑音の乗った録音を、いつもの大きさに上げても荒れないように):

まず `togli` で、185 Hz より下 (録音に弦の音がほとんど無く、動かない細い線だけがある帯) を、零位相で取り除き、音の山のまわりの「もや」を 16 dB 下げた。

| 録音 | 全体 | 取り除いた音 | 200〜8000 Hz のもや | 185 Hz より下 |
|---|---|---|---|---|
| 1 本目 | −41.2 → −43.2 dB | −47.6 dB | −42.8 → −53.4 dB | −50.9 → −92.7 dB |
| 2 本目 | −32.3 → −34.6 dB | −38.3 dB | −31.6 → −44.3 dB | −51.6 → −95.5 dB |
| 3 本目 | −42.7 → −44.9 dB | −48.9 dB | −43.7 → −54.5 dB | −54.1 → −92.6 dB |
| 4 本目 | −36.6 → −38.5 dB | −43.2 dB | −36.2 → −48.7 dB | −52.0 → −96.7 dB |
| 5 本目 | −42.1 → −44.4 dB | −47.9 dB | −42.0 → −54.2 dB | −54.4 → −104.1 dB |
| 6 本目 | −42.7 → −44.5 dB | −49.2 dB | −43.0 → −54.7 dB | −54.9 → −105.7 dB |

- 音の山 (200〜8000 Hz) は、ほとんど下げていない (0.3〜0.5 dB)。山とまわりの差が +2 → +13〜+15 dB になる。音の形は残して、まわりの雑音だけを下げた

続けて `nastro` で、音の色を整えた。400 Hz から上を、1 オクターヴごとに 12 dB まで傾けて下げ (tilt)、約 1.6 kHz より上を零位相の低域通過で落とす (lp)。遅い写しは、同じ処理のあとで速さを変える (テープのように、速さと高さが一緒に下がる)。

| 写し | 速さ | lp | 傾き | 使う所 |
|---|---|---|---|---|
| `_a` (そのまま) | 1.0 | 1600 Hz | 400 Hz から | 全部の段の、上の声 |
| `_b` (半分) | 0.5 (1 オクターヴ下) | 1600 Hz | 400 Hz から | I・V の半分の速さ |
| `_c` (4 分の 1) | 0.25 (2 オクターヴ下) | 1100 Hz | 400 Hz から | I・V の 4 分の 1 の速さ |

- 時間を伸ばす処理 (高さを保って遅くする処理) は使わない。半分の速さ = きっかり 1 オクターヴ下。音は、柔らかく、こもった色になる

**6 つの手法** (声部どうしの濁りを量って決めた。濁りの指数 = 2 つの音の、音の名前の重なりから出す値。小さいほど濁らない。クロマは A = 440 より 0.35 半音上の格子で読む):

| 段 | 録音 | 使う秒 | 手法 | 声部どうしの指数 (4 秒窓の最大 / 8 秒窓の最大) |
|---|---|---|---|---|
| I | 1 本目 | 14.0〜51.0 | そのまま 2 回 (左寄り)、半分 1 回 (右寄り)、4 分の 1 で 22〜40.5 秒を 1 回 (中央) | そのまま × 半分 0.401 / 0.342、そのまま × 4 分の 1 0.385 / 0.324、半分 × 4 分の 1 0.365 / 0.291 |
| II | 3 本目 | 13.0〜91.0 | 5 秒ずつ遅らせて 3 本 (中央・左・右) | 1×2 本目 0.322 / 0.313、1×3 本目 0.300 / 0.266、2×3 本目 0.323 / 0.313 |
| III | 2 本目 | 2.0〜72.0 | 前から (左) と、逆回し (右) | 前 × 逆 0.372 / 0.317 |
| IV | 4 本目 | 点を 23 個 | 高さと左右を音ごとに替えて置く | (点なので、重なりは下のテープとだけ) |
| V | 5 本目 | 4.0〜76.5 | そのまま。終わりの 14.5 秒を、4 分の 1 と半分で | そのまま × 4 分の 1 0.381 / 0.333、そのまま × 半分 0.385 / 0.285、半分 × 4 分の 1 0.323 / 0.310 |
| VI | 6 本目 | 14 個の断片 | くじの順番 (11 6 12 4 9 5 10 3 13 1 2 7 8 14) | (断片を続けて鳴らすので、声部どうしの重なりは無い) |

- どの録音にどの手法を当てるかは、録音の長さと、その手法での濁りを見て決めた。II の 3 本のカノンには、逆回しとの濁りがいちばん小さい 3 本目 (A × 逆回し 0.255)。I の拡大のカノンには、短くて音の動く 1 本目。VI のくじには、ホ短調で長く伸びる所の多い 6 本目
- I の「そのまま × 半分」は、0:53 の 4 秒窓が 1 つだけ 0.401 (私の線 0.40 のすぐ上)。頭をそろえる形・2 秒ずつずらす形・4 秒ずつずらす形を量って、頭をそろえる形がいちばん低かった (下の「気をつける所」)
- IV の 23 個の点は、4 本目の立ち上がり (音の鳴り始め) から採った。高さは、そのまま 15 個、1 オクターヴ下 6 個、2 オクターヴ下 2 個。左右は、−0.2 と +0.2 を交代、低い写しは −0.5 と +0.5
- VI の断片は、6 本目を、音の少ない所で 14 個に切り、初めの 13 個をくじ (種 341) で並べ替え、最後の 1 個 (14) だけ元の場所に置いた

**テープ** (ギターでない 4 つ。`svela341.py nastro` で遅くした。高さと元の位置は、音にしたギターの段と比べて、濁りの 4 秒窓の最大が小さい所を選んだ):

| テープ | 元の音 | 下げる量 | 速さ | 逆回し | 元の秒 | 段 | 段との指数 (4 秒 / 8 秒窓の最大) |
|---|---|---|---|---|---|---|---|
| トラック 8 | `08______8.mp3` | 16.65 半音 | 0.382 倍 | | 約 160〜196 秒 | II の下 (1:18〜2:52) | 0.351 / 0.303 |
| トラック 18 | `18______18.mp3` | 9.65 半音 | 0.573 倍 | 逆 | 約 92〜133 秒 | III の下 (2:50〜4:02) | 0.338 / 0.299 |
| tablet340 | 器楽の所 | 17.65 半音 | 0.361 倍 | | 約 48〜80 秒 | IV の下と V の初め (3:58〜5:26) | IV 0.336 / 0.303、V 0.295 / 0.281 |
| トラック 14 | `14______14.mp3` | 8.65 半音 | 0.607 倍 | | 約 2〜48 秒 | VI の下 (6:10〜7:22) | 0.369 / 0.334 |

- 下げる量は、半音の数に 0.35 半音を足してある (ギターの調律が +30〜+34 セント高いので、テープもそこに合わせた)
- テープの置き場所は、遅くしたテープを曲の全長に通して、ギターの段と 1 秒おきに重ね、4 秒窓の最大がいちばん小さい所を選んだ。位置を変えると、4 秒窓の最大は 0.29〜0.79 まで動く (位置による)。選んだ所は、どれも私の線 (4 秒窓 0.40 未満、8 秒窓 0.34 以下) の内側
- tablet340 は、CCCXL で届けた動画の音。声の所 (8〜26.5 秒と 568〜589 秒) は外し、器楽の所 (黒い鍵盤・トラック 18・ドローン) だけを使った
- どのテープも、ギターの 8〜11 dB 下に置いた (下の「大きさ」)

**響きと大きさ**:

- 響きは、いつもより短くした (長さ 3.6 秒、時定数 0.6 秒。60 dB 下がるまで約 4.1 秒)。ギターから響きに送る量も、いつもの半分 (WET 0.5)
- いつもの長い響き (長さ 8 秒、時定数 2.0 秒。約 13.8 秒) で組むと、ギターの高い倍音 (254 Hz の整数倍。開放の弦の高さに合う。1.0〜1.8 kHz) が、十数秒も線になって残った。長い響きの版と、届けた版を比べた:

| | 900 Hz より上で 6 秒より長い線 | いちばん長い線 | 3 秒より長い線の強さの割合 (II・VI) |
|---|---|---|---|
| 長い響き (13.8 秒、WET 0.7) | 84 本 (合わせて 829 秒) | 1780 Hz で 35 秒 | 51% ・ 53% |
| 届けた版 (4.1 秒、WET 0.5) | 35 本 (合わせて 306 秒) | 993 Hz で 19 秒 | 39% ・ 34% |

- 大きさは、山を −3 dB に保ち、リミッターは掛けていない。ギターの弾いた音の山が立っているので、山と平均の差 (クレストファクター) が大きく、全体の平均は −23.8 dB になった。いつもの曲 (−22.5 dB あたり) より 1.3 dB ほど低い。リミッターで山を潰して平均を上げることもできるが、弾いた音の形を残すため、しなかった

**形** (♩=60、1 小節 = 4 秒。111 小節と、消えの 7 秒で、7 分 31 秒):

| 時刻 | 段落 | 上のギター | 下のテープ |
|---|---|---|---|
| 0:00 | | 初めの 2 小節は無音 | |
| 0:08 | I. Canone per augmentazione | 1 本目 (21:41) の 14〜51 秒。そのまま 2 回、半分 1 回、4 分の 1 で 22〜40.5 秒を 1 回 | |
| 1:24 | II. Canone all'unisono | 3 本目 (21:45) の 13〜91 秒を、1:24・1:29・1:34 から 3 本 | 1:18 から、トラック 8 |
| 2:52 | III. Canone cancrizzante | 2 本目 (21:43) の 2〜72 秒を、前から (左) と逆回し (右) | 2:50 から、トラック 18 (逆回し) |
| 4:04 | IV. Punti | 4 本目 (21:48) から切った 23 個の音 | 3:58 から、tablet340 |
| 5:04 | V. Convergenza | 5 本目 (21:49) の 4〜76.5 秒。5:18 から 4 分の 1 の速さ、5:47 から半分の速さ。6:16 にそろって終わる | 5:04〜5:26、tablet340 の続き |
| 6:20 | VI. Mobile | 6 本目 (21:51) の 14 個の断片。順番は 11 6 12 4 9 5 10 3 13 1 2 7 8 14 | 6:10 から、トラック 14 |
| 7:19 | | 6 本目の最後の断片が終わる。響きの消えで 7:31 | |

- 段落の名前は、小節の線で替わる。I と II の間、II と III の間などに、2〜4 秒の、テープだけが鳴る所がある
- V の入りは、とても静かな所 (5 本目の 4〜16.5 秒) なので、2.5 秒かけて入れ、少し持ち上げた。その後、4 分の 1 の速さ、半分の速さが順に重なって、3 つが 6:16 にそろって終わる (収束)
- IV と V の間は詰めた (IV の点が 5:03 に終わり、V が 5:04 から)。V と VI の間は、トラック 14 のテープが 6:10 から入り、つなぐ

**量った値** (mp4 の中の音を取り出して量った):

| 量ったもの | 値 |
|---|---|
| 長さ | 7 分 31 秒 (451.0 秒) |
| 全体の平均 | −23.78 dB |
| 山 | −3.01 dB (6:07。V の 5 本目の打鍵) |
| 初めの音 | 8.03 秒 (−45 dB を超える初めの所。その前は −93.6 dB) |
| 終わりの音 | 7:21 (441.7 秒。響きが消えていく) |
| 無音の穴 (初めの音から終わりの音まで。0.5 秒の窓で −45 dB 未満) | 0 個 |
| いちばん静かな 0.5 秒 | −39.2 dB (2:51。I と II の、段落の変わり目) |
| きつい音の線を超える小節 (鋭さ・当たり・細い山) | 108 小節のうち 0・0・0 |
| 鋭さのいちばん大きい小節 (線 1.21) | 0.919 (3:32) |
| 当たりのいちばん大きい小節 (線 −21.0 dB) | −57.0 dB (4:12) |
| 細い山のいちばん大きい小節 (線 −20.5 dB) | −25.9 dB (6:40) |
| 金属の高い音のある時間 | 428 秒のうち 319 秒 (いちばん大きい 1 秒は −22.7 dB。6:25。線を超える秒は 0) |

- 「金属の高い音のある時間」が長いのは、ギターの倍音 (1.8〜2.5 kHz に 98%。254 Hz の整数倍) が、この道具に「動かない細い山」として数えられるため。いちばん大きい 1 秒 (6:25) でも、線 (−20.5 dB) の 2.2 dB 下。耳に刺さる金属音ではなく、弦の倍音
- 山 (−3.01 dB) はリミッターで止めていない。弾いた音の山が、そのまま出ている

段落ごとの平均と、いちばん大きい小節:

| 段落 | 平均 | 鋭さ | 当たり | 細い山 |
|---|---|---|---|---|
| I 拡大のカノン (0:08〜1:22) | −22.8 dB | 0.813 (0:12) | −63.0 (1:12) | −30.7 (0:44) |
| II 同じ高さのカノン (1:24〜2:52) | −22.8 dB | 0.837 (1:32) | −60.4 (2:32) | −33.8 (1:32) |
| III 逆行のカノン (2:52〜4:02) | −23.0 dB | 0.919 (3:32) | −64.4 (3:40) | −28.5 (3:08) |
| IV 点描 (4:04〜5:03) | −25.7 dB | 0.907 (4:28) | −57.0 (4:12) | −28.5 (4:04) |
| V 収束 (5:04〜6:16) | −23.7 dB | 0.873 (6:16) | −60.6 (5:36) | −29.8 (6:16) |
| VI くじの順番 (6:20〜7:19) | −24.4 dB | 0.904 (6:24) | −61.0 (6:36) | −25.9 (6:40) |

- IV の点描がいちばん静か (−25.7 dB)。音を 1 つずつ離して置くので、間に小さい音の所ができる。それでも、0.5 秒の穴 (−45 dB 未満) は 0
- 20 秒ごとの平均は、−27〜−21 dB の間を動く。ギターの弾き方の強弱が、そのまま出る
- V の入り (5:04〜5:18) は −28.2 dB と静か。5 本目の静かな弾き出しの所。2.5 秒かけて入れ、下に tablet340 を敷いて、穴にならないようにした

**大きさ** (組ごとに音にして量った。ギターの段と、下のテープの差):

| 段 | ギター | テープ | 差 (8 秒ごとの 10 / 50 / 90%) |
|---|---|---|---|
| II | G2A+G2B+G2C −23.5 dB | トラック 8 −31.7 dB | −12.0 / −8.3 / −5.1 dB |
| III | G3A+G3R −23.6 dB | トラック 18 −31.9 dB | −10.8 / −9.2 / −5.4 dB |
| IV | G4 −26.4 dB | tablet340 −34.3 dB | −9.9 / −7.3 / −6.1 dB |
| VI | G6 −25.0 dB | トラック 14 −33.2 dB | −10.9 / −7.9 / −4.2 dB |

- テープは、ギターの中央の値で 8〜9 dB 下。小さく敷いた

**使わなかった所**:

- 1 本目: 0〜14 秒 (音のない所) と 51〜65 秒 (短いひと節)
- 2 本目: 72〜112 秒 (静かに弾く所)
- 3 本目: 0〜13 秒 (短いひと節) と 91 秒から後
- 4 本目: 切り取った 23 個の音の間
- 5 本目: 0〜4 秒
- 6 本目: 初めの 1 秒
- tablet340 の声の所 (8〜26.5 秒と 568〜589 秒)

**気をつける所**:

- 耳では確かめていない。上の数字は、どれも測定の値
- 聞き返さずに、読みで進めた。「6 本を 1 本ずつ別々の手法に」「ギターでない 4 つを遅いテープにして下に」の形は、私の判断
- 「アレンジ」として、速さと高さを変えた (半分・4 分の 1・テープ)。演奏の録音は、ふだんは速さと高さを変えないが、この依頼は「現代音楽風にアレンジ」なので、拡大・逆行・テープを、現代音楽の手法として使った
- I の「そのまま × 半分」は、0:53 の 4 秒窓が 1 つだけ 0.401 (線 0.40 のすぐ上)。頭をそろえる形 (この形) がいちばん低く、2 秒ずつずらすと 0.366、4 秒ずつずらすと 0.452 まで上がる。8 秒窓では 0.342 で、線 (0.34) のすぐ上。量り方 (音の名前の重なり) の細かさに近い差なので、直さなかった
- 響きは、いつもより短い (約 4.1 秒)。長い響きだと、ギターの高い倍音が線になって残る (上の表)。別の色が良ければ、長い響きの版も作れる
- 全体の平均は −23.8 dB で、いつもより 1.3 dB ほど低い。弾いた音の山を −3 dB に保ち、リミッターを掛けていないため。山を潰して平均を上げることもできる
- テープは、速さと高さが一緒に下がる (半分の速さ = 1 オクターヴ下)。元の曲とは、別の色に聞こえるはず
- トラック 8・18・14 は商品の音源ではない (前の曲でも使った、届いた録音)。tablet340 は、こちらで作った動画

**作り方**:

```bash
# 1. 届いた音を、そのまま wav にする (44.1 kHz、ステレオ、24 ビット)
mkdir -p in sv v
for p in 20261229_214141.mp3:g2141 20261229_214305.mp3:g2143 20261229_214550.mp3:g2145 \
         20261229_214824.mp3:g2148 20261229_214952.mp3:g2149 20261229_215126.mp3:g2151 \
         tablet340_mattutino.mp4:t340 08______8.mp3:track08 18______18.mp3:track18 14______14.mp3:track14; do
  ffmpeg -i ${p%%:*} -vn -ar 44100 -ac 2 -c:a pcm_s24le in/${p##*:}.wav; done
# 2. ギターの 6 本から、185 Hz より下と、山のまわりのもやを取り除く
for g in g2141 g2143 g2145 g2148 g2149 g2151; do python3 svela341.py togli in/$g.wav sv/$g.wav; done
# 3. ギターの写しを作る (_a そのまま、_b 半分、_c 4 分の 1)
for g in g2141 g2143 g2145 g2148 g2149 g2151; do python3 svela341.py nastro sv/$g.wav v/${g}_a.wav semis=0 tilt=400 lp=1600 ord=3; done
for g in g2141 g2148 g2149; do
  python3 svela341.py nastro sv/$g.wav v/${g}_b.wav semis=-12 tilt=400 lp=1600 ord=3
  python3 svela341.py nastro sv/$g.wav v/${g}_c.wav semis=-24 tilt=400 lp=1100; done
# 4. テープを作る (遅くする。速さと高さが一緒に下がる)
python3 svela341.py nastro in/track08.wav v/n08.wav  semis=-16.65 lp=1500 hp=45 a0=160 a1=200
python3 svela341.py nastro in/track18.wav v/n18.wav  semis=-9.65  lp=1500 hp=45 a0=88  a1=136
python3 svela341.py nastro in/t340.wav    v/n340.wav semis=-17.65 lp=1500 hp=45 a0=46  a1=86
python3 svela341.py nastro in/track14.wav v/n14.wav  semis=-8.65  lp=1500 hp=45 a0=2   a1=50
# 5. 和音を読む (画面の和音の名前)、曲を組む、音にする、動画にする
python3 analyze_chords.py chords341.json v/g2141_a.wav v/g2143_a.wav v/g2145_a.wav v/g2148_a.wav v/g2149_a.wav v/g2151_a.wav --tuning 0.35
python3 compose_tablet341.py v chords341.json score_tablet341.json
python3 synth.py score_tablet341.json tablet341.wav && python3 video.py score_tablet341.json tablet341.wav tablet341_raw.mp4
ffmpeg -i tablet341_raw.mp4 -i tablet341.wav -map 0:v -map 1:a -vf scale=960:540 -c:v libx264 -preset slow -tune animation -pix_fmt yuv420p -b:v 120k -maxrate 180k -bufsize 360k -c:a aac -b:a 192k -movflags +faststart tablet341_sei_studi.mp4
```

- 上の 1.〜5. を、新しいフォルダで初めからたどり直した。材料 (ギターの写し 12 個、テープ 4 個) も、和音も、曲の音 (`tablet341.wav`) も、届けた動画の元の音と、標本まで同じになった
- 組ごとの段は `SOLO341=G1,N2` のように付けて、同じ台本から作る (G1A・G1B・G1C・G2A… = ギターの声部、N2・N3・N4・N6 = テープ)
- つまみは、環境変数でも変えられる (`WET` = 響きに送る量、`RVL`・`RVD`・`RVW` = 響き、`FIXPEAK` = 仕上げの大きさ)


**長い響きの版** (`tablet341_sei_studi_eco_lunga.mp4`。上の版を見て、「長い響きで」と言われたので作った):

同じ曲を、いつもの長い響き (長さ 8 秒、時定数 2.0 秒。60 dB 下がるまで約 13.8 秒) で作り直した。ギターから響きに送る量も、いつもに戻した (WET 0.7)。台本は同じ。響きのつまみだけを変えた。

| 量ったもの | 短い響き (届けた最初の版) | 長い響き (この版) |
|---|---|---|
| 響き (60 dB 下がるまで) | 約 4.1 秒 | 約 13.8 秒 |
| 響きに送る量 (WET) | 0.5 | 0.7 |
| 全体の平均 | −23.78 dB | −22.51 dB |
| 山 | −3.01 dB | −3.53 dB |
| 無音の穴 (0.5 秒の窓で −45 dB 未満) | 0 個 | 0 個 |
| いちばん静かな 0.5 秒 | −39.2 dB | −35.8 dB |
| きつい音の線を超える小節 (鋭さ・当たり・細い山) | 0・0・0 | 0・0・0 |
| 900 Hz より上で 6 秒より長い線 | 35 本 (合わせて 306 秒) | 84 本 (合わせて 829 秒) |
| いちばん長い線 | 993 Hz で 19 秒 | 1780 Hz で 35 秒 |

- 長い響きは、音の energy を埋めるので、全体の平均がいつもの −22.5 dB まで上がり、山は −3 dB より下に収まった (短い版は、山を −3 dB に保つと平均が −23.8 dB まで下がった)。静かな所も浅くなった (いちばん静かな 0.5 秒が −39 → −36 dB)
- 長い響きの狙いは、ギターの高い倍音 (254 Hz の整数倍。1.0〜1.8 kHz) を、十数秒の線として残すこと。6 秒より長い線が、35 本から 84 本に増え、いちばん長い線は 1780 Hz で 35 秒 (短い版は 19 秒)
- 濁りは、むしろ下がった。響きが音の高さを均すため。短い版で 1 つだけ線を超えていた I の「そのまま × 半分」(4 秒窓 0.401) は、この版では 0.372 に下がり、全部の組が私の線 (4 秒窓 0.40 未満、8 秒窓 0.34 以下) の内側に入った
- FIXPEAK は 3.19 にした (山を −3 dB より下にするため)。画面の副題に、響きの長さ (約 14 秒) が出る
- 作り方: 上の 5. の `compose_tablet341.py` を、環境変数を付けて走らせる (響きのつまみと、仕上げの大きさ):

```bash
RVL=8.0 RVD=2.0 RVW=0.4 WET=0.7 FIXPEAK=3.19 python3 compose_tablet341.py v chords341.json score_tablet341.json
# あとは同じ (synth → video → ffmpeg)
```


**速い版** (`tablet341_sei_studi_veloce.mp4`。長い響きの版を見て、「速くして」と言われたので作った):

長い響きの版を、テープのように 1.25 倍速くした。速さを上げると、テープのように高さも上がる (約 4 半音上。♩=60 → ♩=75)。長さは 7 分 31 秒から 6 分 1 秒になった。

| 量ったもの | 長い響き (元) | 速い版 (この版) |
|---|---|---|
| 速さ | ♩=60 | ♩=75 (1.25 倍) |
| 高さ | そのまま | 約 4 半音 上 |
| 長さ | 7 分 31 秒 | 6 分 1 秒 |
| 響き | 約 14 秒 | 約 11 秒 (テープと一緒に縮む) |
| 全体の平均 | −22.51 dB | −22.48 dB |
| 山 | −3.53 dB | −3.49 dB |
| 無音の穴 | 0 個 | 0 個 |
| きつい音の線を超える小節 (鋭さ・当たり・細い山) | 0・0・0 | 0・0・0 |
| 金属の高い音の、いちばん大きい 1 秒 (線 −20.5 dB) | −24.0 dB | −24.2 dB |

- 速くすると、ギターの倍音が上にずれて、金属の高い音の線を超えた (速くしただけの音は、線を超える秒が 125 秒。いちばん大きい 1 秒 −9.9 dB)。それで、速くした後に、元の暗さ (約 1.6 kHz より上を落とす) をもう一度かけ直した (低域通過 1550 Hz を 4 回)。線を超える秒は 0 に戻った
- 作り方:
  1. 音: 長い響きの音を、テープ速度で速くする (高さも上がる)。その後、暗さをかけ直して、山を −3.5 dB にそろえる

```bash
ffmpeg -i tablet341_longrev.wav -af "asetrate=44100*1.25,aresample=44100:resampler=soxr:precision=28,lowpass=f=1550:poles=2,lowpass=f=1550:poles=2,lowpass=f=1550:poles=2,lowpass=f=1550:poles=2" veloce.wav
```

  2. 画面: 台本の時間を 1.25 で割って縮める (`veloce.py`。拍番号は変えない。和音は拍で引くので、そのまま)。縮めた台本と、速くした音で、動画を作る

```bash
python3 veloce.py score_tablet341.json score_veloce.json 1.25
python3 video.py score_veloce.json veloce.wav veloce_raw.mp4
```

- 画面の時間 (6 分) と小節と和音は、音と合う。速くした音と、時間を縮めた台本は、どちらも同じ 1.25 倍なので、ずれない
- 速さは 1.25 倍のほか、好きな倍率にできる

**速い版 (録音の高さのまま)** (`tablet341_sei_studi_veloce_altezza.mp4`。テープの版を見て、「録音時の速さで」と言われたので作った):

テープの版は高さが約 4 半音上がる。そうではなく、録音の高さのまま、時間だけ 1.25 倍速くした版。ギターは録音のままの高さで鳴る。高さを上げないので、倍音も上にずれず、金属の高い音の線は超えない (暗さのかけ直しは要らない)。

| 量ったもの | テープの版 | 録音の高さのまま (この版) |
|---|---|---|
| 速さ | ♩=75 (1.25 倍) | ♩=75 (1.25 倍) |
| 高さ | 約 4 半音 上 | 録音のまま |
| 長さ | 6 分 1 秒 | 6 分 1 秒 |
| 全体の平均 | −22.48 dB | −22.72 dB |
| 山 | −3.49 dB | −3.50 dB |
| 無音の穴 | 0 個 | 0 個 |
| きつい音の線を超える小節 | 0・0・0 | 0・0・0 |
| 金属の高い音の、いちばん大きい 1 秒 (線 −20.5 dB) | −24.2 dB | −24.2 dB |

- 音は、高さを変えずに時間だけ縮める (`ffmpeg -af "atempo=1.25"`)。画面は同じ `veloce.py` で台本の時間を 1.25 で割って縮める。音も画面も同じ 1.25 倍なので、ずれない

```bash
ffmpeg -i tablet341_longrev.wav -af "atempo=1.25" veloce_altezza.wav
python3 veloce.py score_tablet341.json score_veloce.json 1.25
python3 video.py score_veloce.json veloce_altezza.wav veloce_altezza_raw.mp4
```


## 🎸🎻🎹 Requiem BADA — Tablet Sessions CCCXLII · Chitarra e orchestra (ギターの録音を旋律に、トラック 8 を下に、tablet332 を生演奏ふうのオーケストラにして、G = 195 Hz の調律で重ねる, ホ短調 / ト長調, ♩=60, 6 分 11 秒)

依頼は「上の guitar の音をトラック 8 のメロディにして、tablet332 を、このメロディにオーケストラの演奏されたライブ調にして、曲を G195 の周波数領域で曲を作ってください。」。CCCXLI (ギターの 6 つの録音) の続き。

**読み方** (どれも、こちらの判断。聞き返さずに進めた):

- **「上の guitar の音をトラック 8 のメロディにして」= CCCXLI のギターの 6 つの録音を、この曲の旋律にする。トラック 8 を、その旋律の下に敷く。** トラック 8 は、もともと イ短調。ギターのホ短調に合わせて、5 半音下げる (テープなので 0.742 倍)
- **「tablet332 を、このメロディにオーケストラの演奏されたライブ調にして」= tablet332 (賛美歌とキルト音楽のミックス、CCCXXXII) を、生演奏のオーケストラの色にして、旋律の下の土台にする。** 作り方は、録音そのものを変えただけ: 3 半音下げて (変ロ短調 → ト短調。G を芯にする)、約 3.5 kHz より上を落として暖かくし、左右を広げ (M/S で広がりを 1.35 倍)、コンサートホールの響きを足した。楽器は何も加えない
- **「曲を G195 の周波数領域で」= 全部を、鍵盤の 3 番目の G (G3) = 195.00 Hz の調律に置く。** A440 の格子より 8.84 セント低い (A4 = 437.76 Hz)。CCCXXXV の G195 と同じ。ギターは +40 セント高いので約 −0.48 半音、トラック 8 は −5.1284 半音 (4 度下 + 格子)、tablet332 は −3 半音 + 格子。ト短調のオーケストラが、G = 195 Hz を芯にする

**材料** (量って決めた):

| 材料 | 長さ | 調 | 調律 | この曲での扱い |
|---|---|---|---|---|
| ギター 6 本 (CCCXLI) | 各 1 分前後 | ホ短調 / ト長調 | +40 cent | 旋律。−0.48 半音で G195 へ。暗い _a の声を使う |
| トラック 8 | 4:09 | イ短調 | +4 cent | 旋律の下。−5.1284 半音でホ短調・G195 へ (4 度下) |
| tablet332 | 7:31 | 変ロ短調 | +3 cent | オーケストラの土台。−3 半音でト短調・G195 へ |

**重なりの濁り**: tablet332 をどの高さ (0・−1・−3・−6 半音) にしても、ギターとの濁りの指数は 0.036 前後で変わらなかった (ギター単体 0.040 より低い)。オーケストラは広い帯のうねりなので、調がずれても濁らない。G を芯にするため −3 半音 (ト短調) を選んだ。

**形** (♩=60、1 小節 = 4 秒。91 小節、消えの 7 秒で 6 分 11 秒):

| 段落 | 時刻 | 中身 |
|---|---|---|
| Preludio — l'orchestra sul G | 0:08 | tablet332 を生演奏ふうのオーケストラにして、G の上に広げる |
| La chitarra canta — canto I | 0:32 | ギターの 6 つの録音 (12/29 21:41〜) を旋律にして、順に歌う |
| Con la traccia 8 | 2:30 | トラック 8 を 4 度下げて、旋律の下に低く重ねる |
| Canto II | 3:44 | ギターの旋律が続く。オーケストラがふくらむ |
| Coda — l'orchestra | 5:24 | ギターが終わり、オーケストラ (tablet332) が残って閉じる |

**量った値** (動画の音):

| 量ったもの | 値 |
|---|---|
| 全体の平均 | −22.32 dB |
| 山 | −3.78 dB |
| 初めの音 | 8.1 秒 (2 小節の無音のあと) |
| 無音の穴 (本体) | 0 個 (−45 dB 未満の 0.5 秒窓は、入りと終わりの淡い出入りだけ) |
| きつい音 (鋭さ・当たり・細い山) | きれい 87/87 小節 (100%)。線を超えた小節 0・0・0 |
| 金属の高い音 | 線 (−20.5 dB) を超える秒 5 (max −17.3 dB)。細い山の 4 秒小節は 0 |
| 濁りの指数 (自前) | 4 秒窓 最大 0.013、本体の平均 0.003 (層の重なりで増えない) |

- ギターの金属を抑えるために、CCCXLI で使った暗い声 (_a。約 1.6 kHz より上を落としたもの) を使った。明るい清書 (sv) のままだと、20 dB 上げた時に 1.3〜1.8 kHz の山が金属の線を超えた
- ギターの当たりは、rms の 4.5 倍で柔らかく頭打ちして、山と平均の差を縮めた。響きは CCCXLI と同じ短いもの (長さ 3.6 秒、時定数 0.6 秒)。長い響きだと、ギターの高い倍音が金属になる
- 耳では確かめていない。上の数字は測定だけ

作り方:

```bash
# ギター 6 本: CCCXLI の暗い声 (_a) を G195 へ (-0.48 半音) テープ移調 -> 4.5 倍で頭打ち -> rms -20 dB
for g in 2141 2143 2145 2148 2149 2151; do
  ffmpeg -i g${g}_a.wav -af "asetrate=44100*(2^(-0.48/12)),aresample=44100:resampler=soxr,aformat=channel_layouts=stereo" g${g}_tmp.wav
done
#   (python) 各 g に thr=4.5*rms で y=thr*tanh(x/thr)、rms -20 dB にそろえて g${g}_g.wav

# トラック 8: 4 度下 + 格子 (-5.1284 半音)、約 2.5 kHz より上を落とす -> t8_g.wav
ffmpeg -i track08.wav -af "asetrate=44100*(2^(-5.1284/12)),aresample=44100:resampler=soxr" t8_g.wav

# tablet332: 3 半音下げ + 格子 (-311.84 cent) -> オーケストラの色に
ffmpeg -i t332.wav -af "asetrate=44100*(2^(-311.84/1200)),aresample=44100:resampler=soxr" t332_tr.wav
python3 orch342.py t332_tr.wav t332_orch.wav     # 約 3.5 kHz より上を落とす + 左右を広げる + ホールの響き

# 和音を読んで、組んで、合成して、動画に
python3 analyze_chords.py chords342.json g2141_g.wav g2143_g.wav g2145_g.wav g2148_g.wav g2149_g.wav g2151_g.wav
GG=0.55 BEDG=0.52 T8=0.28 WET=0.32 RVL=3.6 RVD=0.6 RVW=0.35 FIXPEAK=0.84 \
  python3 compose_tablet342.py <wav のフォルダ> chords342.json score_tablet342.json
python3 synth.py score_tablet342.json tablet342.wav
python3 video.py score_tablet342.json tablet342.wav tablet342.mp4
```

### 飾りの版 — Traccia e fioriture (トラック 8 を旋律に、ギターを飾りに, ホ短調, ♩=60, 6 分 11 秒)

はじめの版を届けたあと、別の作り方として「track 8 を旋律そのものにして、ギターをその飾りにする」ことを挙げた。依頼は「飾りにしてください」。この版は、役を入れ替えた。

**読み方** (役を入れ替えた。tablet332 のオーケストラと G = 195 Hz はそのまま):

- **トラック 8 を旋律にして、前に出す。** 4 度下げて (ホ短調・G195)、はじめの版では下に敷いていたものを、いちばん前の声にした
- **ギターを飾り (フィオリトゥーラ) にする。** CCCXLI の録音から短い断片 (4〜5 秒) を 10 個とって、旋律の上にちらした。旋律より小さく、ときどき光る
- **tablet332 のオーケストラは土台のまま。** 旋律の下に置いた

**金属のための暗さ**: トラック 8 は full track なので、前に出すと高い音 (シンバルなど) が金属の線を超えた (−21 dB で 53 秒超過)。約 1.4 kHz より上を落として暗くしたら、0 秒になった。旋律にするための代償として、暗い音にした。

**段 (効き目、gain こみ)**: 旋律をいちばん上に、飾りをその下に、土台をいちばん下に置いた。

| 層 | 効き目 |
|---|---|
| 旋律 (トラック 8) | −25.2 dB |
| 飾り (ギターの断片) | −30.5 dB |
| 土台 (オーケストラ) | −33.0 dB |

**量った値** (動画の音):

| 量ったもの | 値 |
|---|---|
| 全体の平均 | −22.54 dB |
| 山 | −3.45 dB |
| きつい音 (鋭さ・当たり・細い山) | きれい 87/87 小節 (100%)。線を超えた小節 0・0・0 |
| 金属の高い音 | 線 (−20.5 dB) を超える秒 **0** (max −21.1 dB)。暗いトラック 8 で消えた |
| 無音の穴 (本体) | 0 個 (入りと終わりの淡い出入りだけ) |

- 和音の名前は、旋律になったトラック 8 から読んだ (chords342t8.json)。ホ短調の進行 (Em・Bm・C・Am・G・D ほか)
- はじめの版より金属が少ない (5 秒 → 0 秒)。トラック 8 を暗くしたぶん、やわらかい
- 耳では確かめていない。上の数字は測定だけ

作り方 (はじめの版との違いだけ):

```bash
# トラック 8 を旋律用に: 4 度下 + 格子 (-5.1284 半音) -> 約 1.4 kHz より上を落として暗く -> peak -6 dB、ステレオのまま
ffmpeg -i track08.wav -af "asetrate=44100*(2^(-5.1284/12)),aresample=44100:resampler=soxr" t8_tr.wav
#   (python) butter(2,1400,'low') を 2 回 -> peak -6 dB にして src/t8_mel.wav
python3 analyze_chords.py chords342t8.json src/t8_mel.wav   # 旋律の和音 (画面用)

# MODE=decor で組む (ギターの飾りの断片は台本の中)
MODE=decor T8MEL=1.0 GDEC=0.30 BEDG=0.46 WET=0.32 DECWET=0.5 RVL=3.6 RVD=0.6 RVW=0.35 FIXPEAK=1.12 \
  python3 compose_tablet342.py <wav のフォルダ> chords342.json score_tablet342d.json
python3 synth.py score_tablet342d.json tablet342d.wav
python3 video.py score_tablet342d.json tablet342d.wav tablet342d.mp4
```


## 🎻🎼 Requiem BADA — Tablet Sessions CCCXLIII · Orchestra in Sol (6 つの録音をオーケストラの演奏ふうにして、G 短調の 3 つの楽章に。全部を G = 195 Hz の調律で, ト短調, ♩=60, 6 分 11 秒)

依頼は「G195Hz で、オーケストラの演奏された曲に作ってください。」。6 つの録音を添えて。

**材料** (量って、2 組に分かれた):

| 録音 | 長さ | 調 | 中心 | 音の芯 | これは |
|---|---|---|---|---|---|
| m08 | 249s | イ短調 | 1047 Hz | 12.7 | 暖かい音楽 |
| m14 | 224s | 嬰ハ短調 | 700 Hz | 37.3 | 暖かい音楽 (いちばん芯がある) |
| m18 | 149s | ニ短調 | 1438 Hz | 18.5 | 音楽 (少し明るい) |
| t0532 | 98s | — | 3472 Hz | 4.9 | 明るいノイズ (空気・気配) |
| t0541 | 206s | — | 2945 Hz | 6.9 | 明るいノイズ |
| t0548 | 147s | — | 4656 Hz | 0.9 | ほぼノイズ |

大きい 3 つは音の芯のある暖かい音楽。静かな 3 つは中心が 3〜4.7 kHz で音の芯がなく (harm 0.9〜6.9)、音楽ではなく空気・気配の録音。

**読み方** (どれも、こちらの判断。聞き返さずに進めた):

- **大きい 3 つ = オーケストラの演奏。G 短調の i・iv・v に移調して、3 つの楽章にする** (順番に鳴る)。m08 イ短調 → Gm (i, −2 半音)、m14 嬰ハ短調 → Cm (iv, −1 半音)、m18 ニ短調 → Dm (v, 0 半音)。どれも小さい移調で、性格を保った。和音を読むと、ちょうど Gm・Cm・Dm の進行になっていた
- **静かな 3 つ = コンサートホールの空気。暗くして、とても小さく、ずっと下に敷く。** 明るいノイズなので、そのままだと金属になる。約 1.1 kHz より上を落として暗くし、鋭い突発音 (クリック) を柔らかく頭打ちして、床を埋める空気にした
- **「オーケストラの演奏された」= 録音を生演奏のオーケストラの色にする** = 高い所を落として暖かく、左右を広げ、コンサートホールの響きを足す (orch343.py)。楽器は何も加えない。録音の色を変えただけ
- **「G195」= 全部を、鍵盤の 3 番目の G (G3) = 195.00 Hz の調律に置く** (A440 の格子より 8.84 セント低い。A4 = 437.76 Hz。CCCXXXV・CCCXLII の G195 と同じ)。ト短調のオーケストラが、G = 195 Hz を芯にする

**形** (♩=60、1 小節 = 4 秒。91 小節、消えの 7 秒で 6 分 11 秒):

| 楽章 | 時刻 | 中身 |
|---|---|---|
| Movimento I — Sol minore (i) | 0:08 | m08 を Gm に。ホールの空気から立ち上がる |
| Movimento II — Do minore (iv) | 2:30 | m14 を Cm に |
| Movimento III — Re minore (v) | 4:26 | m18 を Dm に。終わりにホールの空気が残る |

3 つの楽章は順番に鳴り、短い重なり (3〜4 秒) でつなぐ。つなぎの濁りは低い (0.001〜0.003)。i → iv → v の自然な流れ。

**量った値** (動画の音):

| 量ったもの | 値 |
|---|---|
| 全体の平均 | −22.49 dB |
| 山 | −8.25 dB |
| 初めの音 | 8.1 秒 (2 小節の無音のあと) |
| 無音の穴 (本体) | 0 個 (入りの立ち上がりだけ) |
| きつい音 (鋭さ・当たり・細い山) | きれい 88/88 小節 (100%)。線を超えた小節 0・0・0 |
| 金属の高い音 | 線 (−20.5 dB) を超える秒 **0** (max −21.8 dB) |

- 大きい 3 つは、前に出すと high track の高い音が金属になった (m08 で 113 秒超過)。楽章ごとに約 1.4〜1.7 kHz より上を落として暗くし、0 にした
- 静かな 3 つは、鋭い突発音で山が 1.5 まで跳ねた。柔らかく頭打ちして消した。full track の打ち音があるので、仕上げは柔らかい頭打ちの master
- 耳では確かめていない。上の数字は測定だけ

作り方:

```bash
# 大きい 3 つ: G 短調 (i/iv/v) へ G195 格子で移調 -> orch343.py で楽章ごとに暗く・広く・ホール響き (柔らかい頭打ち)
ffmpeg -i m08.wav -af "asetrate=44100*(2^(-212.84/1200)),aresample=44100:resampler=soxr" m08_tr.wav   # Am -> Gm
ffmpeg -i m14.wav -af "asetrate=44100*(2^(-120.84/1200)),aresample=44100:resampler=soxr" m14_tr.wav   # C#m -> Cm
ffmpeg -i m18.wav -af "asetrate=44100*(2^(-13.84/1200)),aresample=44100:resampler=soxr"  m18_tr.wav   # Dm -> Dm (格子だけ)
SOFTCLIP=5 python3 orch343.py m08_tr.wav mov1.wav 1400   # 第 1 楽章
SOFTCLIP=5 python3 orch343.py m14_tr.wav mov2.wav 1500   # 第 2 楽章
SOFTCLIP=5 python3 orch343.py m18_tr.wav mov3.wav 1700   # 第 3 楽章
# 静かな 3 つ: 暗く (lp1100) + 突発音を柔らかく頭打ち (SOFTCLIP=2.5) -> ホールの空気
SOFTCLIP=2.5 python3 orch343.py t0532.wav air1.wav 1100 0.15
SOFTCLIP=2.5 python3 orch343.py t0541.wav air2.wav 1100 0.15
SOFTCLIP=2.5 python3 orch343.py t0548.wav air3.wav 1100 0.15

# 楽章の和音を読んで、組んで、合成して、動画に
python3 analyze_chords.py chords343.json m08_tr.wav m14_tr.wav m18_tr.wav
M1=1.0 M2=1.0 M3=1.0 AIRG=0.14 WET=0.0 LINM=1 FIXPEAK=0.84 \
  python3 compose_tablet343.py <wav のフォルダ> chords343.json score_tablet343.json
python3 synth.py score_tablet343.json tablet343.wav
python3 video.py score_tablet343.json tablet343.wav tablet343.mp4
```


## ⚗️🎼 Requiem BADA — Tablet Sessions CCCXLIV · Reazione chimica (9 つの録音を化学反応させて、融合した音にする。録音どうしをたたみ込む。変ロ短調, ♩=60, 6 分 11 秒)

依頼は「化学反応してください。」。9 つの録音を添えて。6 つは CCCXLIII と同じ材料 (m08・m14・m18・空気 3 つ)、3 つ (n1639・n1640・n1641) は新しい短い音楽。

**新しい 3 つ** (量った):

| 録音 | 長さ | 調 | 中心 | 音の芯 | これは |
|---|---|---|---|---|---|
| n1639 | 65s | ハ長調 | 1058 Hz | 29.6 | 暖かい音楽 |
| n1640 | 68s | 変ロ短調 | 806 Hz | 50.5 | 暖かい音楽 |
| n1641 | 82s | 変ロ短調 | 764 Hz | 68.4 | 暖かい音楽 (いちばん芯がある) |

**読み方** (どれも、こちらの判断。聞き返さずに進めた):

- **「化学反応」= 録音どうしを掛け合わせて、新しい音に融合させる。やり方はたたみ込み (convolution)。** 音 A を、音 B の短い切れはし (1.5 秒の響き = IR) でたたみ込む = A の出来事が B の響きで鳴る = 2 つが融合した 1 つの音 (reagire.py)。楽器は何も足さない。録音どうしの掛け算
- **反応は音楽どうしにする。** 量ってわかった: 音楽 × 音楽 は暗く融合して金属が出ない。音楽 × 空気 は明るく、金属が 85 秒出る。だから空気は反応に使わず、別にした
- **6 つの音楽を、変ロ短調の仲間にそろえる** (A440 の格子)。m08 イ短調 → +1 半音、m14 嬰ハ短調 → −3、m18 ニ短調 → −4、n1640・n1641 変ロ短調 → そのまま。n1639 ハ長調は、変ロ短調の平行調 **変ニ長調** へ (+1。同じ音の仲間なので濁らない)
- **静かな 3 つ = ホールの空気。** CCCXLIII と同じく暗くして (lp1100)、突発音を柔らかく頭打ちして、ごく小さい床に

**5 つの反応** (A を B の響きでたたみ込む。どれも暗い融合、金属 0):

| 反応 | 掛け合わせ | 長さ |
|---|---|---|
| R1 | m08 × n1640 | 237s |
| R2 | n1641 × m18 | 84s |
| R3 | m14 × n1641 | 270s |
| R4 | n1640 × m08 | 69s |
| R5 | m18 × n1641 | 190s |

**形** (♩=60、1 小節 = 4 秒。91 小節、消えの 7 秒で 6 分 11 秒) — 反応物が出会い、反応し、融合し、残る:

| 段 | 時刻 | 中身 | 平均 |
|---|---|---|---|
| Reagenti — l'incontro | 0:08 | R1 (m08×n1640) が立ち上がる | −24.0 dB |
| Reazione — la fusione cresce | 1:28 | R5・R2 が重なる | −21.1 dB |
| Fusione — il composto | 3:18 | R4 の明るめの反応と、長い R3 | −22.3 dB |
| Residuo — ciò che resta | 4:36 | R3 が残って閉じる。下にホールの空気 | −24.2 dB |

たいてい 2 つの反応が重なる。山は「重なり」(−20.0 dB)、初めと終わりは静か。全部が変ロ短調の仲間なので、重なっても濁らない。

**量った値** (動画の音):

| 量ったもの | 値 |
|---|---|
| 長さ・大きさ | 6 分 11 秒・13.63 MiB |
| 全体の平均 | −22.51 dB |
| 山 | −6.84 dB |
| 初めの音 | 8.5 秒 (2 小節の無音のあと) |
| 無音の穴 (本体) | 0 個 (終わりの消えだけ) |
| きつい音 (鋭さ・当たり・細い山) | きれい 87/87 小節 (100%)。線を超えた小節 0・0・0 |
| 金属の高い音 | 線 (−20.5 dB) を超える秒 **0** (max −21.5 dB) |

- たたみ込みは、2 つの音のスペクトルの掛け算。重なる所 (低〜中域) だけが残るので、反応は自然に暗く・柔らかくなる。中心は約 385〜530 Hz。これが金属を 0 にしている
- 明るい n1639 を相手にした反応だけ金属が 15 秒出たので、相手を暗い n1641 に変えて 0 にした
- 耳では確かめていない。上の数字は測定だけ

作り方:

```bash
# 6 つの音楽を変ロ短調の仲間へ (A440 格子)。cent = 半音*100 - 各録音の調律ずれ
ffmpeg -i m08.mp3   -af "asetrate=44100*(2^(96/1200)),aresample=44100:resampler=soxr"   m08_bb.wav    # Am -> Bbm
ffmpeg -i m14.mp3   -af "asetrate=44100*(2^(-312/1200)),aresample=44100:resampler=soxr" m14_bb.wav    # C#m -> Bbm
ffmpeg -i m18.mp3   -af "asetrate=44100*(2^(-405/1200)),aresample=44100:resampler=soxr" m18_bb.wav    # Dm -> Bbm
ffmpeg -i n1639.mp3 -af "asetrate=44100*(2^(94/1200)),aresample=44100:resampler=soxr"   n1639_bb.wav  # C -> Db (平行調)
ffmpeg -i n1640.mp3 -af "asetrate=44100*(2^(2/1200)),aresample=44100:resampler=soxr"    n1640_bb.wav  # Bbm (格子だけ)
ffmpeg -i n1641.mp3 -af "asetrate=44100*(2^(-4/1200)),aresample=44100:resampler=soxr"   n1641_bb.wav  # Bbm (格子だけ)

# 5 つの反応: A を B の短い切れはし (IR) でたたみ込む -> 融合テクスチャ (暗く・左右広げ)
python3 reagire.py m08_bb.wav   n1640_bb.wav R1.wav 20 1.5 3200 0.12   # 引数: B切出し秒 IR長さ 低域通過Hz 乾いたA
python3 reagire.py n1641_bb.wav m18_bb.wav   R2.wav 40 1.5 3200 0.12
python3 reagire.py m14_bb.wav   n1641_bb.wav R3.wav 25 1.5 2800 0.12
python3 reagire.py n1640_bb.wav m08_bb.wav   R4.wav 60 1.5 3200 0.12
python3 reagire.py m18_bb.wav   n1641_bb.wav R5.wav 30 1.5 3200 0.12
# 静かな 3 つ: 暗く + 突発音頭打ち -> ホールの空気
SOFTCLIP=2.5 python3 orch343.py t0532.wav air1.wav 1100 0.15
SOFTCLIP=2.5 python3 orch343.py t0541.wav air2.wav 1100 0.15
SOFTCLIP=2.5 python3 orch343.py t0548.wav air3.wav 1100 0.15

# 画面の和音 (変ロ短調) を読んで、層にして、合成して、動画に
python3 analyze_chords.py chords344.json n1641_bb.wav n1640_bb.wav
G1=1.0 G2=0.85 G3=1.0 G4=0.8 G5=0.95 AIRG=0.14 LINM=1 FIXPEAK=1.02 \
  python3 compose_tablet344.py <wav のフォルダ> chords344.json score_tablet344.json
python3 synth.py score_tablet344.json tablet344.wav
python3 video.py score_tablet344.json tablet344.wav tablet344.mp4
```


## 🌀🎹 Requiem BADA — Tablet Sessions CCCXLV · Ipnosi (洗脳) (7 つの演奏動画から、洗脳的な＝くり返しで引き込む部分を自動で認識して、ピックアップして、つないだ映像, 2 分 41 秒)

依頼は「洗脳的な曲の部分を自動に認識して、ピックアップして、編集してください。」。7 つの mp4 を添えて。

**材料**: 7 本とも、BADA さんが譜面を見ながら鍵盤を弾いている演奏動画 (同じ部屋・同じ鍵盤、ほぼ 1920×1080・30fps、計 6 分 40 秒)。

| 動画 | 長さ | 動画 | 長さ |
|---|---|---|---|
| v99 | 75.6s | v103 | 64.6s |
| v100 | 66.1s | v104 | 37.6s |
| v101 | 30.1s | v105 | 72.6s |
| v102 | 53.1s | | |

**読み方** (どれも、こちらの判断。聞き返さずに進めた):

- **「洗脳的」= くり返しで引き込む (催眠的な) 所。** 同じ型が何度も戻ってきて、脈が規則正しく、音があまり変わらない所。音楽で催眠・トランスを生むのは、この「くり返し・規則的な拍・変わらなさ」
- **「自動に認識」= 洗脳度を機械的に量る (sennou.py)。** 音の特徴を時間ごとに量り、3 つを全体でそろえて (z 化) 足す:
  - **くり返しの強さ** (和音の色の自己相似。窓の中で、ある周期ずれの型がどれだけ戻るか) × 0.42
  - **拍の強さ** (打ちの自己相関のピーク。脈が規則正しいほど高い) × 0.33
  - **変わらなさ** (和音が動かない＝とどまる。変化の逆) × 0.25
- **「ピックアップ」= 洗脳度が高い区間を自動で切り出す。** 窓 8 秒・0.5 秒おきに量り、全体の平均＋0.2σ を超える連続を区間に。動画ごとにまとめ、長い所は 1 つ 24〜42 秒に。v102・v103 が飛び抜けて高く、v105 はいちばん低かった
- **「編集」= 映像は演奏のまま残して、洗脳度の高い順に近い流れでつなぐ。** つなぎは 0.5 秒のクロスフェード。音は元が大きく打鍵が強いので、少しだけ高域をやわらげ (2.8 kHz 上を −4 dB)、山を −3 dB に。これは音楽で、薬ではない
  - はじめは各場面に洗脳度を焼き込んで自動検出を見えるようにし、頭に題字もつけたが、BADA さんの希望で、洗脳度の文字と数値も題字も消した。映像は演奏だけ (頭は黒から 0.5 秒のフェードで始まる)

**ピックアップした所** (洗脳度の高い順。この順でつないだ):

| 順 | 動画 | 区間 | 長さ | 洗脳度 |
|---|---|---|---|---|
| 1 | v104 | 9.8〜16.8s | 7.0s | +0.23 |
| 2 | v101 | 8.8〜26.5s | 17.7s | +0.50 |
| 3 | v104 | 19.0〜36.8s | 17.7s | +0.33 |
| 4 | v99 | 25.4〜34.3s | 8.9s | +0.24 |
| 5 | v99 | 39.0〜58.7s | 19.7s | +0.54 |
| 6 | v103 | 6.0〜46.0s | 40.0s | +0.66 |
| 7 | v102 | 4.4〜46.5s | 42.1s | +0.70 |
| 8 | v100 | 54.6〜65.5s | 10.9s | +0.37 |

本体は弱い所から入り、v103・v102 の核で深まり、v100 で閉じる。題字はなし (演奏だけ)。

**量った値** (動画の音):

| 量ったもの | 値 |
|---|---|
| 長さ・大きさ | 2 分 41 秒・26.0 MiB |
| 全体の平均 | −22.44 dB |
| 山 | −4.09 dB |
| 無音の穴 (本体) | 0 個 (頭は黒から 0.5 秒のフェード) |
| きつい音 (鋭さ・当たり・細い山) | きれい 36/40 小節 (90%)。線を超えた小節: 鋭さ 1・当たり 4・細い山 0 |
| 金属の高い音 | 線 (−20.5 dB) を超える秒 **0** (max −21.7 dB) |

- 元の演奏は大きく (山が 0 dB を超えていた)、打鍵が強い。そのままだと当たり 10 小節・金属 2 秒。2.8 kHz より上を −4 dB やわらげ、やわらかい頭打ちで、当たり 4 小節・金属 0 にした。これ以上やわらげると演奏がこもるので、残りの当たり 4 小節は打鍵そのものとして残した
- 耳では確かめていない。上の数字は測定だけ

作り方:

```bash
# 7 本の音を取り出す
for v in v99 v100 v101 v102 v103 v104 v105; do ffmpeg -i $v.mp4 -vn -ac 1 -ar 22050 $v.wav; done
# 洗脳度を自動で量り、高い区間を出す (くり返し・拍・変わらなさ)
python3 sennou.py sennou.json v99.wav v100.wav v101.wav v102.wav v103.wav v104.wav v105.wav
#   -> 区間を動画ごとにまとめ、全体しきい z+0.2 で選び、長い所を分けて picks (上の表)
# 映像は演奏のまま、各区間を切り出して 0.5 秒クロスフェードでつなぐ (ffmpeg xfade + acrossfade)
#   各 clip: scale=960:540, volume でレベルそろえ (洗脳度の文字は BADA さんの希望で消した)
# 音を仕上げる (題字はなし、演奏だけ。頭は黒からフェード):
#   highshelf=f=2800:g=-4 (高域やわらげ), alimiter=limit=0.708 (山 -3 dB), 頭 0.5s フェード・終わり afade/fade
ffmpeg ... -c:v libx264 -b:v 1150k -maxrate 1700k -c:a aac -b:a 192k -movflags +faststart tablet345_ipnosi.mp4
```


## 作り方 (再現)

```bash
pip install numpy scipy soundfile librosa pillow imageio-ffmpeg
python3 compose.py score.json          # 作曲 (対位法チェック付き) → score.json
python3 synth.py score.json fuga.wav   # 合成 → fuga.wav
python3 video.py score.json fuga.wav fuga.mp4   # ピアノロール動画
```

- `compose.py` — 主題・和声進行・形式を定義し、自由声部を規則ベースで生成
  (和音構成音の選択、平行 5 度/8 度・声部交差・半音衝突の回避、経過音/隣接音の装飾)。
  強拍の不協和と平行進行を数えて報告する簡易チェッカー付き。
- `synth.py` — 声部ごとに倍音構成の違う加算合成音 (フルート系 / リード系 / 弦系 / プリンシパル+16')。
- `video.py` — 主題の入りを声部名付きで表示するピアノロール。和音名、小節番号、音量を表示。
