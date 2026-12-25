#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""濁りのない、澄んで透き通った女性の歌声 (CCCXXXIV の声)。動画 00088 の歌 (取り出した歌声) を作り換えて、ギターはそのまま戻す。
  依頼: 「tablet333の歌声をダミ声ではなく、きれいに透き通っている声の女性の声にしてください」 (初めの版: 節は歌ったまま、1 オクターヴ上)
        「歌声を4Aで合わせて、全部4Aで、tablet334をお願いします」「3Gでも、お願いします」 (1 音の版: 歌声の全部の音を、1 つの高さに)
        「A4の摂る音階、3Gの摂る音階でお願いします」 (音階の版: 節は歌ったまま、歌の音を、音階の音に)
        「歌声無しの、4Aと3Gの摂る音階もお願いします」 (歌声なしの版: 音階の版から、歌声だけを抜く)
        「5Aで、お願いします。」「歌声は、省いてください。」「声があるのも、お願いします。」 (A5 の版: 音階の版と同じ作りで、声は A5 のあたり)
        「倍音を残した歌声で、お願いします。」 (倍音を残した A5 の版: 高い音にも、倍音を残す)
  元: 動画 00088 の音 (歌とギター、2 分 23 秒) から extract_voice.py で取り出した歌声 (基音の中央値 188 Hz) と、歌声以外 (ギター)
  読み方 (こちらの判断):
    「ダミ声ではなく」= 声を濁らせるものを使わない。CCCXXXIII の初めの版の声 (make_voice333.py) にあった、息の多い発声・囁きの層・倍音の声の層・柔らかい圧縮・長い響き・低い所の持ち上げは、どれも使わない。
        声は 1 人だけ。倍音の間の雑音を減らす。高さの細かい震えをならす
    「透き通っている」= こもりを取る。元の歌声は、2 kHz より上がとても小さい録音 (全体の 30 dB 下)。そこにある本物の倍音 (7 kHz あたりまで見える) を、普通の歌声の明るさまで戻す。
        8 kHz より上は、声ではなく雑音なので落とす
    「女性の声」= 声の響き (フォルマント) を 1.16 倍。初めの版では、高さを 1 オクターヴ上げる (基音の中央値は 188 Hz → 376 Hz。歌の節の音名は、歌ったまま)
    「歌声を 4A で合わせて、全部 4A で」「3G でも」= 初めは、歌声の全部の音を、A4 (440 Hz)・G3 (196 Hz) の 1 つの高さにそろえる、と読んだ (NOTA=A4、NOTA=G3 だけを書く)。
        節の上がり下がりも、高さの揺れも無くなって、1 つの音で唱える形になる。そのあと「A4 の摂る音階、3G の摂る音階で」と届いたので、音階の版を作った
    「A4 の音階」「3G の音階」= 主音が A の音階で、声は A4 のあたりの高さ。主音が G の音階で、声は G3 のあたりの高さ (NOTA=A4 SCALA=A,B,C,D,E,F#,G と、NOTA=G3 SCALA=G,A,B,C,D,E,F#)。
        歌の節 (上がり下がり) は残して、歌の音の 1 つ 1 つを、音階の音に置き換える。歌う所・言葉・強さ・声の響きは、歌ったまま。声の作り方 (澄んだ女声) は、初めの版と同じ。
        どの音階にするか: 歌の節そのものは、どの 7 音の音階にも合っていない (いちばん近い音階の音までの距離の平均は、どの音階でも 41〜45 セント。でたらめな高さなら 46)。
        そこで、ギターにいちばん濁らない音階を量って選んだ。主音 A では A B C D E F♯ G (ドリア旋法 = 自然短音階の 6 番目の音が半音高い形。歌 × ギターの濁りの指数 0.318、自然短音階は 0.358)、
        主音 G では G A B C D E F♯ (長音階 = ト長調。0.316、ミクソリディアは 0.350)。2 つは同じ 7 つの音。違いは、声の高さ (1 オクターヴ) と、曲の中で下に鳴る主音
    「歌声無しの、4A と 3G の摂る音階も」= 音階の版 2 本から、歌声だけを抜く。SENZA=1 を付けると、作った歌声を足さずに、歌声以外 (ギター) と、ギターへ戻した漏れだけを書く。
        音階の版の中で鳴っているギターと、同じ音 (音階の版の音から、作った歌声を引いたものとの差は −96.5 dB)。NOTA と SCALA は、この音に関わらない (A4 の版と G3 の版で、同じギター)。
        元の歌声も、作った歌声も、入れない
    「5A で」「声があるのも」= 主音が A の音階で、声は A5 のあたり (NOTA=A5 SCALA=A,B,C,D,E,F#,G LIVELLO=1)。音階は A4 の版と同じ。節の中央が A5 にいちばん近くなるのは、歌った高さの 2 オクターヴ上 (F♯4〜G6、中央 741 Hz)。
        2 オクターヴ上げると、歌った高さで読んだ響きの形を、まばらな倍音で読むことになる。そのまま作ると、次の 3 つが起きた (量った):
          強さが、歌った強さについて行かない: 50 ms ごとの大きさの、元の歌との差の散らばりが 10.4 dB (A4 の版は 4.1、G3 の版は 1.4)。C6 から上の音は、基音が響きの谷に落ちて 6〜14 dB 小さく、F♯5 より下の音は 4 dB 大きい
          高い音ほど、2 kHz より上が目立つ: 聞こえの重みを掛けた「上の側 ÷ 下の側」が、歌ったオクターヴの声より、F♯5〜B5 で 8 dB、C6 から上で 14〜27 dB 大きい (きつく聞こえるおそれがある)
          基音より下に、響きの山が残る: そこには倍音が無いので、雑音だけが鳴る。強さを合わせるために持ち上げると、F♯6・G6 では、こまの力の −8 dB (中央)。声と同じくらいの大きさになる
        そこで LIVELLO=1 では、こまごとに、同じ響きの形を歌ったオクターヴで鳴らした声 (目当て。G3 の版の歌声と、同じ音になる) に合わせる:
          聞こえの力 (倍音の所の力に、ISO 226:2003 の 60 phon の等ラウドネス曲線の重みを掛けて足したもの) を、1.6 kHz より下の側と 2.6 kHz より上の側に分けて (間は、なだらかに)、それぞれを目当てと同じにする。
            足したものが聞こえの強さ、比が明るさ。直しは、25 ms でならす
          基音より下を落とす (基音の 0.75 倍から下げ始めて、0.5 倍より下は 40 dB)
          倍音の間の雑音 (非周期成分) の割合を、目当てより大きくしない
          全体の大きさは、目当ての声を元の歌の大きさに合わせる倍率を、そのまま掛ける (歌声の rms は、目当てより 1.4 dB 小さくなる。聞こえの重みを掛けた大きさは同じ)
        声は、どの高さでも基音が主になる。C6 から上は、ほとんど基音だけの、笛のような音 (2 番目の倍音は、F♯4〜B5 で基音の 15〜19 dB 下、C6〜E6 で 24 dB 下、F♯6・G6 で 33 dB 下。LIVELLO なしでは、C6〜E6 で 9 dB 下、F♯6・G6 で 4 dB 下)。
        歌のいちばん高い所は、歌ったオクターヴで作った声でも倍音が少なく (2 番目の倍音は基音の 18 dB 下、3 番目は 33 dB 下)、明るさをその声に合わせるので、基音が 1.5 kHz まで上がると、その上にはほとんど何も残らない。
        人の高い歌声には、ふつう、もっと倍音がある (比べて量ってはいない)。倍音を残すなら、下の側と上の側の境 (X_LO・X_HI) を、2 番目の倍音より上に上げる手がある (試していない)。
    「倍音を残した歌声で」= A5 の版の歌声を、高い音にも倍音が残るように作り直す (上の A5 の版の命令に、ARMONICI=0.5 を足す)。
        LIVELLO の直しのうち、聞こえの強さを合わせる分は、そのまま。明るさを目当てまで下げる分を、dB で ARMONICI 倍だけ控える (読んだままの声が、目当てより明るいこまだけ。暗いこまは、前と同じに目当てまで上げる)。
        0.5 にしたのは、量って決めた: 2 番目の倍音が、どの高さでも、基音の 15〜19 dB 下にそろう (F♯4〜B5 の 3 つの帯は 15・19・15 dB 下、C6〜E6 は 17、F♯6・G6 は 16。0.35 では 20 と 21、0.65 では 14 と 11)。
        3 番目の倍音は、C6〜E6 と F♯6・G6 で 20 dB 下。A4 の版の歌声のいちばん高い音 (F♯5・G5) の、3〜4 kHz の倍音 (18〜23 dB 下) と近い。
        量ったもの (作った歌声だけの音で): 目当ての声との聞こえの強さの差の散らばり 0.9 dB (A5 の版は 1.0)。明るさは、目当てより C6〜E6 で 7.4 dB、F♯6・G6 で 16.8 dB 上 (LIVELLO なしでは 14.2 と 26.5)。
          元の歌との強さの差は、散らばり 2.2 dB、相関 0.91 (重みを掛けて 1.5 dB と 0.96。A5 の版と同じ)。2〜4 kHz は −14.2 dB、4〜5.5 kHz は −16.3 dB (A5 の版は −19.5 と −22.5。LIVELLO なしは −15.1 と −19.0)。
          rms −27.0 dB、聞こえの重みを掛けて −27.6 dB (A5 の版は −26.7 と −27.6)。波の山と rms の差 18.8 dB。標本の飛び 0 個。決めた高さは、A5 の版と同じ。読み直して ±20 セント以内 92.4% (stonemask)、オクターヴ違い 0.3% (pyin)。
          倍音でない音は、基音より下が −50〜−69 dB、倍音の間が −33〜−43 dB (A5 の版と、ほぼ同じ)。
        2〜5.5 kHz は、A5 の版の声より 5〜6 dB 大きい。高い音が明るく聞こえるはずで、きつく聞こえるかもしれない (耳では確かめていない)。0.5 は、耳で選んだ値ではない。
        ARMONICI を付けない時は、何も変わらない (A5 の版の歌声と、A4 の版の歌声が、前と 1 ビットも違わないことを確かめた)
        言葉は、高い音ほど聞き分けにくい (母音を分ける響きの山を、まばらな倍音では読めない。人の高い歌声でも同じ)
        LIVELLO を付けない時と、オクターヴを移さない時 (G3 の版) は、何も変わらない (A4 の版の歌とギターの音、歌声だけの音、歌声なしの版のギターが、前と 1 ビットも違わないことを確かめた)
  取り出した歌声には、ギターの伸ばした高い音 (G4・C5・D5・D#5・F5・G5 あたりの、倍音の少ない音) が漏れている。高さを 1 本だけ読む読み方 (pyin など) は、歌よりその音を追うことがある
    (女声にすると、歌っていない C6 の音が鳴る)。そこで、次の 2 つをする:
    高さの読み  倍音の櫛で読む (85〜420 Hz、10 セント刻み)。候補の高さごとに、その倍音の所の山を足し、倍音の間の山を引く。
                基音の山が高いか、3 番か 5 番の倍音の山が高くて初めの 5 つの倍音のうち 2 つ以上に山がある候補だけを使う (ギターの音の 1 オクターヴ下や 3 分の 1 を、歌と読まないため)。
                5 ms ごとの候補を、動きの少ない道でつなぐ。つないだ道を、音 (高さの続き) に切って、櫛の点数の山が決まった高さに届く音だけを歌とする (漏れたギターの音は、倍音が少なくて点数が低い)。
                歌の音の間の短い読み落としと、音の前後の声の鳴っているこまは、歌につなぐ。音の変わり目で声が割れて、下や上の倍音を読んだ短い区間は、2 倍・半分・3 倍・3 分の 1 に直す。stonemask で細かく合わせる
    分ける      歌っているこま: 歌の倍音のまわりだけを、声の側に入れる。倍音の間の音 (雑音と、歌と一緒に鳴っているギターの漏れ) は捨てる (ギターそのものは、歌声以外の側に残っている)。
                歌っていないこま: 子音や息のこま (低い所に力の集まっていないこま) の、続かない音だけを声の側に残す。
                続いて鳴る細い音のうち、450 Hz より上で、歌から 60 ms より離れたもの (ギターの漏れ) は、作り換えずにギターの側へ戻す
  作り方 (WORLD ボコーダー = pyworld。5 ms ごとのこま):
    高さ        音階の版 (SCALA と NOTA): 高さの曲線から 12 Hz より速い揺れを除く。節の中央が NOTA にいちばん近くなるように、オクターヴだけ移す (A4 では 1 オクターヴ上、G3 では歌ったまま)。
                声の続く区間ごとに、曲線にいちばん近い「音階の音の列」を選ぶ (こまごとの損 = 歌った高さと音階の音との差、音を乗り換える損 = SWITCH。細かい揺れで隣の音と行き来しない)。
                音の変わり目は GLIDE = 80 ms でなめらかにつなぐ。音の中の高さの揺れ (ビブラート) は残さない
                1 音の版 (NOTA だけ): 歌のあるこまの全部を、NOTA の高さ (A4 = 440 Hz の基準) にする。読んだ高さは、どのこまが歌かを決めることと、声の響きの形を読むことにだけ使う
                初めの版 (NOTA を空に): 高さの曲線から 12 Hz より速い揺れを除き (ビブラートや節の動きは残る)、伸ばした音だけ、いちばん近い半音へ 60% 寄せて (feminize_voice.py と同じ決まり。音階は決めない)、1 オクターヴ上げる
    響きの形    声の響きの形 (sp) は時間の方向に 25 ms でならす (1.5 kHz より上は 45 ms)
    雑音        声のあるこまでは、非周期成分 (ap) に上の限りを置く (2.5 kHz まで 0.03、5 kHz で 0.10、7 kHz で 0.25)。倍音の間が雑音で埋まらない
    明るさ      声の響きの形に、周波数ごとの持ち上げを掛ける (1.5 kHz +4 dB、2.3〜4.2 kHz +10〜11 dB、6 kHz +7 dB、その上は下げる)。後から雑音や倍音を足すのではない。
                声の無いこま (子音や息) では、持ち上げを半分にする (子音が刺さらない)
    仕上げ      歌っていない所を柔らかく閉じる。100 Hz より下と 9 kHz より上を落とす。圧縮はしない。響きは短く、小さく (1.4 秒・0.13。左右で別の響き)
  戻し方: 作った歌声の大きさを、元の歌 (声の側に分けた音。ファイル全体の rms) に合わせて、歌声以外 (ギター。60 Hz〜8 kHz だけ) と、ギターの漏れを、そのままの大きさで足す。時間はずらさない。
          元の歌声は入れない
  分かっている読み違い (量ったもの。SKIP と OTTAVA は、それを直すためのもの):
    ギターの音を歌と読む所 3 か所 (00088 の秒): 132.18〜132.50 (D5 と A5 の 2 つの音。0.28 秒)、75.60〜76.54 (伸ばした D4。0.94 秒。小さい)、96.45〜96.81 (歌の音が終わった後に残る F5 と C6。0.36 秒)。
        初めの 1 か所は、21 か所の点検 (歌 11、歌の無い所 10) で見つけたもの。あとの 2 か所は、音階の版を作る時に、高い音の読みを全部点検して見つけた (初めの版と 1 音の版には、入ったまま)
    1 オクターヴ低く読む所 3 か所: 119.94〜120.18、121.82〜122.04、136.60〜136.92 (合わせて 0.78 秒。初めの 2 つと、3 つ目の前半は、音の山が読みの 2 倍の高さの倍音にしか無い。3 つ目の後半 0.12 秒は、声の割れ)。
        歌のこまを全部、音の山と突き合わせて見つけた (読みの 1 番と 3 番の倍音の山が、2 番と 4 番の山より 18 dB より小さい所が、50 ms より長く続く所。5 か所のうち、絵でも確かめた長い 3 か所)
    SKIP (歌にしない所) と OTTAVA (読みを 2 倍にする所) の使い分け: 1 音の版は SKIP=132.2-132.5 だけ。音階の版は SKIP=75.60-76.54,96.45-96.81,132.17-132.5 と OTTAVA=119.935-120.175,121.815-122.035,136.595-136.915。初めの版は、どちらも付けない
    直していないもの: 読みが音の山から 60 セントより離れている所 (大きい所で、50 ms より長いもの) が 26 か所、合わせて 1.9 秒。多くは、音の変わり目 (0.05〜0.11 秒)。
        ギターの音に引かれて、0.2 秒ほど 1〜2 半音ずれている所が 2 か所ある (120.18〜120.40 秒と 121.56〜121.81 秒)。音階の版では、そこで音階の隣の音を歌う。
        135.80〜135.92 秒は、歌が 0.13 秒 止まる間も、読みが続く (歌以外の側で鳴っている 800 Hz と 1600 Hz の細い音を、C の 3 番と 6 番の倍音と読む)。
        作った歌は、そこで前後と同じ C を、前後より 10〜20 dB 小さく続ける (歌声なしの版を確かめる時に見つけた)
  1 音の版で量ったもの (作った歌声だけの音で): 歌のあるこまは 92.2 秒 (64%)。決めた高さは、どのこまも 440.00 Hz (A4) か 196.00 Hz (G3)。
          作った声の高さを読み直すと、ずれの中央は −0.1 セント。±20 セント以内は A4 で 98.5%、G3 で 98.1% (stonemask)。±10 セント以内は A4 で 98.1%、G3 で 99.1%、オクターヴ違いは 0% (pyin)。
          標本の飛び (ぷつっという音) は 0 個。波の山と rms の差は、A4 で 17.8 dB、G3 で 21.4 dB (低い声は、波の山の間が広いので、同じ大きさでも山が高い)
  音階の版で量ったもの (作った歌声だけの音で): 歌のあるこまは 90.9 秒 (63%)。音は 258 個 (長さの中央 0.27 秒)。歌った高さから動かした量は、平均 53 セント、いちばん大きい所 341 セント。
          決めた高さは、こまの 86.9% が音階の音の上 (±2 セント以内)、13.1% が音から音へ移る途中。音階の外の音にとどまる所は 0。A4 の版は F♯3〜G5 (中央 370 Hz)、G3 の版は F♯2〜G4 (中央 185 Hz)。
          作った声の高さを読み直すと、音階の音にとどまるこまのうち、決めた高さから ±20 セント以内は A4 で 91.3%、G3 で 93.7% (stonemask)。いちばん近い音階の音から ±20 セント以内は A4 で 95.9%、G3 で 97.8%、
          オクターヴ違いは A4 で 1.5%、G3 で 0.3% (pyin)。標本の飛びは 0 個。波の山と rms の差は、A4 で 20.3 dB、G3 で 20.6 dB。
          元の歌には、裏声へ 1 オクターヴ跳ぶ所がある (G4 あたりの、倍音のとても少ない音。7 半音より大きい跳びが 13 個)。そこは、歌ったとおりに跳ぶ (80 ms で移る)
  A5 の版で量ったもの (作った歌声だけの音で。LIVELLO=1):
          決めた高さは、こまの 86.9% が音階の音の上、13.1% が音から音へ移る途中。音階の外の音にとどまる所は 0。F♯4〜G6 (中央 741 Hz)。C6 から上にいるのは 17.9 秒 (歌のあるこまの 20%)。
          作った声の高さを読み直すと、音階の音にとどまるこまのうち、決めた高さから ±20 セント以内は 90.3% (stonemask)。いちばん近い音階の音から ±20 セント以内は 94.4%、オクターヴ違いは 0.2% (pyin)。
          標本の飛びは 0 個。波の山と rms の差は 19.7 dB
          目当ての声との差 (50 ms ごと、歌のこま 1494 個): 聞こえの強さは、散らばり 1.0 dB (±3 dB の外は 1%)。明るさ (上の側 ÷ 下の側) は、散らばり 1.4 dB。高さの帯 (半オクターヴ) ごとの中央は、どれも ±0.6 dB 以内
          元の歌との差: そのままの大きさで、散らばり 2.2 dB、相関 0.91。聞こえの重みを掛けると、散らばり 1.5 dB、相関 0.96 (LIVELLO なしでは、10.4 dB と 0.25)
          帯ごとの大きさ (全体に対して): 2〜4 kHz は −19.5 dB、4〜5.5 kHz は −22.5 dB (A4 の版は −20.2 と −23.7。LIVELLO なしの A5 は −15.1 と −19.0)
          倍音でない音 (響きを付けない声で、同じ音にとどまるこまの力に対して。半オクターヴの帯ごとの中央): 基音より下は −48〜−69 dB。倍音の間は −33〜−43 dB。
            倍音の間の値は、声のこまの非周期成分をほぼ 0 にして作っても、0〜3 dB しか下がらない。大部分は雑音ではなく、量る窓 (93 ms) の中で声の大きさが動く分。雑音の分は、差から見積もって −36 dB より下
          こまごとの直し (5 / 50 / 95%): 下の側 −3.3 / +4.5 / +34.7 dB、上の側 −7.5 / +0.3 / +8.4 dB、雑音 −11.8 / −1.8 / 0 dB。直しの限り (−30〜+50 dB) に当たったこまは 0.6%
          聞こえの重みの選び方で、全体の大きさの見え方は変わる: ISO 226 の 60 phon では目当てと同じ (−27.6 と −27.8 dB)。A 特性では目当てより 1.5 dB 大きく、K 特性では 0.7 dB 小さい
  歌声なしの版で量ったもの (SENZA=1 で書いた音に、歌が残っていないか。耳ではなく、量って):
          歌のあるこまで、歌の倍音のまわり (150 Hz〜3 kHz) にある力の割合は 40.2%。歌の高さを時間でずらした物差しでは 41〜50% (平均 43.8%)。歌の倍音の所に、力は集まっていない。
          歌の大きい所 (歌のこまの上 3 分の 1) では 24.2% で、物差しより小さい: 歌声を取り出す時に、歌の倍音の所のギターが、4 dB ほど削られている。
          もう一度、歌声を取り出す道具に通すと、取れる音は全体で −53.4 dB。歌のこまでは、初めに取り出した歌声の 38.5 dB 下、ギターの 28.6 dB 下。取れたのは、歌の倍音ではなく、ギターの伸ばした音。
          ギターの側の大きさは、歌の大きさと一緒に動かない (帯ごとの大きさの相関 0.05〜0.12)。2.5 kHz より上だけ、歌のこまで 4 dB ほど大きい (子音や息の跡かもしれない。ギターの主な帯の 12 dB 下)。
          歌の倍音に重なる細い音の割合は、録音の 133.8〜136.4 秒だけ高い (39%。その前は 20%、後ろは 6%)。そこには 800 Hz と 1600 Hz の細い音がある。
          歌が E♭ (318 Hz) を歌っている 133.92 秒に、0.08 秒より速く立ち上がる音で (800 は 318 の整数倍ではない)、歌が止まる 135.80〜135.92 秒にも鳴っているので、歌以外の側の音と読んだ。
          そのあと歌が C (267 Hz) を歌うと、その 3 番と 6 番の倍音が、この音と同じ高さになる。そこに歌の倍音がどれだけ混ざっているかは、量り分けられない
  これは音楽で、薬ではない
  使い方: [NOTA=…] [SCALA=…] [SKIP=…] [OTTAVA=…] [LIVELLO=1] [ARMONICI=0.5] [SENZA=1] python make_voice334.py <取り出した歌声.wav> <歌声以外.wav> <出力.wav (歌声 + ギター、ステレオ)> [歌声だけの出力.wav] [高さの記録.npy] [ギターへ戻した漏れ.wav]
          音階の版: NOTA=A4 SCALA=A,B,C,D,E,F#,G (または NOTA=G3 SCALA=G,A,B,C,D,E,F#) と、上の SKIP と OTTAVA
          A5 の版: NOTA=A5 SCALA=A,B,C,D,E,F#,G LIVELLO=1 と、上の SKIP と OTTAVA (歌声だけの出力の隣に、目当ての声 …_rif.wav も書く)。倍音を残した A5 の版は、それに ARMONICI=0.5
          歌声なしの版: 音階の版と同じものに、SENZA=1 を足す (出力は、ギターだけ)
          1 音の版: NOTA=A4 (または NOTA=G3) SKIP=132.2-132.5。初めの版: NOTA= (空。SKIP も OTTAVA も付けない)
"""
import sys, os
import numpy as np, soundfile as sf, pyworld as pw, librosa
from scipy.signal import butter, sosfiltfilt, fftconvolve, medfilt
from scipy.ndimage import uniform_filter1d, maximum_filter1d, median_filter

E = lambda k, v: float(os.environ.get(k, v))
NOTA = os.environ.get('NOTA', 'A4')                         # 歌声の全部の音を、この 1 つの高さにそろえる (A4 = 440 Hz の基準の音の名前。A4 = 440 Hz、G3 = 196 Hz)。空にすると、初めの版 (節は歌ったまま)
SKIP = [tuple(float(u) for u in q.split('-')) for q in os.environ.get('SKIP', '').split(',') if q]      # 歌にしない所 (録音の秒、「始まり-終わり」をコンマで並べる): 量って分かっている読み違い
OTTAVA = [tuple(float(u) for u in q.split('-')) for q in os.environ.get('OTTAVA', '').split(',') if q]    # 1 オクターヴ低く読んだ所 (録音の秒、「始まり-終わり」をコンマで並べる): 読みを 2 倍にする。量って分かっている読み違い
SENZA = os.environ.get('SENZA', '') not in ('', '0')        # 歌声なしの版: 作った歌声を入れずに、ギター (歌声以外) と、ギターへ戻した漏れだけを書く。音階の版の中で鳴っているギターと、同じ音
SCALA = [q for q in os.environ.get('SCALA', '').split(',') if q]      # 音階の音の名前 (例: A,B,C,D,E,F,G)。書くと、歌の節を残して、歌の音をこの音階の音に合わせる (NOTA は、主音と、声の高さの目当て)
LIVELLO = os.environ.get('LIVELLO', '') not in ('', '0')    # 音階の版で、オクターヴを移す時だけ: 聞こえの強さ・明るさ・雑音の割合を、こまごとに、歌ったオクターヴで作った声と同じにする (A5 の版)
SWITCH = E('SWITCH', '8.0')                                 # 音階の版だけ: 音階の音を乗り換える損 (こま × 半音)。半音となりの音は 80 ms、全音となりの音は 40 ms より長く続く時にだけ、乗り換える
GLIDE = E('GLIDE', '0.08')                                  # 音階の版だけ: 音から音へ移る時間 (秒)
SEMIS = E('SEMIS', '12.0')                                  # 初めの版だけ: 1 オクターヴ上
FORMANT = E('FORMANT', '1.16')                              # 声の響きを 1.16 倍 (大人の女性)
CORRECT = E('CORRECT', '0.6')                               # 初めの版だけ: 伸ばした音を、いちばん近い半音へ寄せる割合
F0_LP = E('F0_LP', '12.0')                                  # 高さの曲線に残す揺れの上の限り (Hz)
GATE = E('GATE', '0.04')                                    # 歌っていない所を閉じる高さ (強い所の 4%)
REV, REV_TAU, REV_LEN = E('REV', '0.13'), E('REV_TAU', '0.35'), 1.4      # 響き: 大きさ (乾いた声に対して)、減る速さ (秒)、長さ (秒)
TILT_G = E('TILT_G', '1.0')                                 # 明るさの持ち上げの倍率 (1.0 = 下の表のまま)
TILT_U = E('TILT_U', '0.5')                                 # 声の無いこま (子音や息) での、持ち上げの割合
TILT = [(0, 0.0), (900, 0.0), (1500, 4.0), (2300, 10.0), (4200, 11.0), (6000, 7.0), (7500, 3.0), (9000, -6.0), (11000, -30.0), (22050, -30.0)]      # 明るさ: (Hz, dB)。声を移した後の周波数で
APMAX = [(0, 0.03), (2500, 0.03), (5000, 0.10), (7000, 0.25), (9000, 0.60), (22050, 1.0)]                                                         # 非周期成分の上の限り: (Hz, 割合)
ISO_F = [20, 25, 31.5, 40, 50, 63, 80, 100, 125, 160, 200, 250, 315, 400, 500, 630, 800, 1000, 1250, 1600, 2000, 2500, 3150, 4000, 5000, 6300, 8000, 10000, 12500]      # LIVELLO だけ: 聞こえの重みの元。ISO 226:2003 の
ISO_60 = [109.51, 104.23, 99.08, 94.18, 89.96, 85.94, 82.05, 78.65, 75.56, 72.47, 69.86, 67.53, 65.39, 63.45, 62.05, 60.81, 59.89, 60.01, 62.15, 63.19, 59.96, 57.26, 56.42, 57.57, 60.89, 66.36, 71.66, 73.16, 68.63]      # 60 phon の等ラウドネス曲線 (Hz、dB。規格の式から計算した値)
X_LO, X_HI = E('X_LO', '1600'), E('X_HI', '2600')           # LIVELLO だけ: 下の側と上の側の境 (Hz)。間は、なだらかに分ける。A5 の版のいちばん高い基音 (G6 = 1568 Hz) は、下の側
G_MIN, G_MAX = E('G_MIN', '-30'), E('G_MAX', '50')          # LIVELLO だけ: こまごとの直しの限り (dB)
ARMONICI = E('ARMONICI', '0')                               # LIVELLO だけ: 倍音を残す量 (0〜1)。明るさを目当てより下げる直しを、この割合だけ控える (dB で)。0 = 明るさを目当てと同じに。1 = 明るさは読んだまま、強さだけ合わせる
SOTTO = E('SOTTO', '40')                                    # LIVELLO だけ: 基音より下を落とす深さ (dB)。基音の 0.75 倍から下げ始めて、0.5 倍より下は、この深さ
FMIN, FMAX = 85.0, 420.0                                    # 元の歌の高さを探す範囲 (Hz)
S_LO, S_HI = E('S_LO', '0.05'), E('S_HI', '0.30')           # 櫛の点数 (強いこまを 1 として): 0.05 より上のこまを音の候補にし、山が 0.30 に届く音だけを歌とする
LOWH = E('LOWH', '0.3')                                     # 基音 (または 3 番か 5 番の倍音) の山に要る高さ (いちばん高い倍音の山に対して。平方根の目盛り)
PASS_LO = 450.0                                             # ギターの漏れとして戻すのは、これより上の続く音だけ
PCN = {'C': 0, 'C#': 1, 'Db': 1, 'D': 2, 'D#': 3, 'Eb': 3, 'E': 4, 'F': 5, 'F#': 6, 'Gb': 6, 'G': 7, 'G#': 8, 'Ab': 8, 'A': 9, 'A#': 10, 'Bb': 10, 'B': 11}
A = {}                                                      # 量った値 (終わりに書き出す)

def note_hz(name):
    """音の名前 (A4、G3 など) → Hz (A4 = 440 Hz の基準)"""
    return 440.0 * 2 ** ((12 * (int(name[-1]) + 1) + PCN[name[:-1]] - 69) / 12.0)

def runs(mask):
    """True の続く区間 [(始まり, 終わり), ...]"""
    d = np.diff(np.concatenate([[0], mask.astype(np.int8), [0]])); return list(zip(np.where(d == 1)[0], np.where(d == -1)[0]))

def comb_f0(x, sr):
    """歌の高さを、倍音の櫛で読む (5 ms ごと; 歌の無いこまは 0)。8 kHz に落とし、50 ms の窓で見る"""
    y = librosa.resample(x.astype(np.float32), orig_sr=sr, target_sr=8000); df = 8000.0 / 2048
    Mc = np.sqrt(np.abs(librosa.stft(y, n_fft=2048, win_length=400, hop_length=40))); Mp = np.maximum(Mc - uniform_filter1d(Mc, 103, axis=0), 0.0)    # まわり ±200 Hz の平均より上に出た山だけ
    Pm = maximum_filter1d(Mp, 7, axis=0); T = Mp.shape[1]                                                                                              # ±12 Hz の中の山の高さ
    fc = FMIN * 2 ** (np.arange(int(120 * np.log2(FMAX / FMIN)) + 1) / 120.0); K = len(fc); S = np.zeros((K, T), np.float32)                           # 候補: 10 セント刻み
    for c, f in enumerate(fc):
        hs = np.arange(1, int(min(2600 // f, 24)) + 1); a = Pm[np.round(hs * f / df).astype(int)]; w = 0.85 ** np.maximum(hs - 3.0, 0.0); top = a.max(0) + 1e-9
        big = a[:5] >= LOWH * top; ok = big[0] | ((big[2] | big[4]) & ((a[:5] >= 0.22 * top).sum(0) >= 2))                                             # 基音の山が高い。または、3 番か 5 番の山が高くて、初めの 5 つのうち 2 つ以上に山がある
        S[c] = np.where(ok, np.maximum(w @ a - 0.5 * (w @ Mp[np.round((hs - 0.5) * f / df).astype(int)]), 0.0), 0.0)
    S /= np.percentile(S.max(0), 95) + 1e-9
    kk = np.arange(K); C = (0.004 * np.minimum(np.abs(kk[:, None] - kk[None, :]), 25)).astype(np.float32); D = S[:, 0].copy(); B = np.zeros((T, K), np.int16)
    for t in range(1, T):                                                                                                                              # 動きの少ない道 (2.5 半音より先の飛びは、同じ損)
        Mx = D[:, None] - C; B[t] = Mx.argmax(0); D = Mx[B[t], kk] + S[:, t]
    p = np.zeros(T, np.int64); p[-1] = D.argmax()
    for t in range(T - 1, 0, -1): p[t - 1] = B[t, p[t]]
    return fc[p], S[p, np.arange(T)]

def levels(x, sr, n):
    """5 ms ごとの大きさ (dB、20 ms の窓): 全体、1 kHz より下、2.5 kHz より上"""
    w = int(0.02 * sr); st = np.round(np.arange(n) * 0.005 * sr).astype(int); xp = np.pad(x, (w // 2, w + max(0, st[-1] - len(x)) + 1)); idx = st[:, None] + np.arange(w)[None, :]
    lv = lambda y: 10 * np.log10((y[idx] ** 2).mean(1) + 1e-14)
    return lv(xp), lv(sosfiltfilt(butter(4, 1000, 'low', fs=sr, output='sos'), xp)), lv(sosfiltfilt(butter(4, 2500, 'high', fs=sr, output='sos'), xp))

def sung(path, score, x, sr):
    """櫛の読み (全部のこま) から、歌の音だけを採る (歌の無いこまは 0)。
    音 = 点数が S_LO より上で、隣のこまとの高さの差が 1.5 半音より小さい続き。点数の山が S_HI に届く音だけを歌とする (漏れたギターの音は、倍音が少なくて点数が低い)。
    そのあと、歌の音の間や前後にある、大きくて低い所に力のあるこま (声の鳴っているこま) を、歌につなぐ (読み落としが、息の音にならないため)"""
    n = len(path); st = 12 * np.log2(path / 440.0); c = score >= S_LO; f = np.zeros(n); a = None; cut = np.concatenate([[False], np.abs(np.diff(st)) > 1.5]); nn = na = 0
    for i in range(n + 1):
        if i < n and c[i] and a is None: a = i
        elif a is not None and (i == n or not c[i] or cut[i]):
            nn += 1
            if i - a >= 6 and score[a:i].max() >= S_HI: f[a:i] = path[a:i]; na += 1
            a = i if (i < n and c[i]) else None
    A['notes'], A['kept'] = nn, na
    tot, lo, hi = levels(x, sr, n); v = f > 0; med = np.median(tot[v]); vl = (tot > med - 12.0) & (lo - tot > -3.0) & (hi - tot < -12.0)                      # 声の鳴っているこま: 大きくて、1 kHz より下に力がある
    nfill = next_ = 0
    for a, b in runs(~v):
        if a == 0 or b == n: continue
        d = abs(12 * np.log2(f[b] / f[a - 1]))
        if (b - a <= 8 and d < 3.0) or (b - a <= 30 and d <= 12.5 and vl[a:b].mean() >= 0.8):                                                              # 40 ms より短い読み落とし。150 ms より短く、声の鳴っている切れ目
            f[a:b] = np.exp(np.interp(np.arange(a, b), [a - 1, b], np.log([f[a - 1], f[b]]))); nfill += b - a
    for a, b in runs(f > 0):                                                                                                                              # 音の前後へ 80 ms まで延ばす
        i = a
        while i > 0 and a - i < 16 and f[i - 1] <= 0 and vl[i - 1]: i -= 1; f[i] = f[a]; next_ += 1
        j = b
        while j < n and j - b < 16 and f[j] <= 0 and vl[j]: f[j] = f[b - 1]; j += 1; next_ += 1
    A['fill'], A['ext'] = nfill * 0.005, next_ * 0.005
    A['cons'] = (f <= 0) & ((lo - tot <= -3.0) | (hi - tot >= -12.0))                                                                                    # 歌の無いこまのうち、低い所に力の集まっていないもの = 子音や息
    return f

def repair(f0):
    """30 ms より短い読みは消す。前後の音から 5 半音より離れた短い区間 (150 ms より短い) は、2 倍・半分・3 倍・3 分の 1 にして前か後の音の 3.5 半音以内に入るなら、そう直す
    (音の変わり目で声が割れて、下や上の倍音を読んだ所)。そのあと、こまごとに、前後 150 ms の中央のちょうど 2 倍か半分のものも戻す"""
    f = f0.copy(); ndrop = nseg = noct = 0
    for a, b in runs(f > 0):
        if b - a < 6: f[a:b] = 0.0; ndrop += b - a
    for a, b in runs(f > 0):
        cut = [a] + [i for i in range(a + 1, b) if abs(12 * np.log2(f[i] / f[i - 1])) > 1.5] + [b]
        for k in range(len(cut) - 1):
            c, d = cut[k], cut[k + 1]
            if d - c > 30: continue
            fs = np.median(f[c:d]); nb = [np.median(f[max(a, c - 10):c])] * int(c > a) + [np.median(f[d:min(b, d + 10)])] * int(d < b)                         # 前の音の終わり 50 ms、後の音の初め 50 ms
            if not nb or min(abs(12 * np.log2(fs / v)) for v in nb) < 5.0: continue
            for m in (2.0, 0.5, 3.0, 1.0 / 3.0):
                if FMIN <= fs * m <= FMAX and min(abs(12 * np.log2(fs * m / v)) for v in nb) < 3.5: f[c:d] *= m; nseg += d - c; break
            else:
                if d - c <= 12: f[c:d] = np.exp(np.interp(np.arange(c, d), [c - 1, d], np.log([nb[0], nb[-1]]))); nseg += d - c                          # どれにも合わない 60 ms より短い飛びは、前後をつなぐ
    g = f.copy()
    for i in np.where(f > 0)[0]:
        w = f[max(0, i - 30):i + 31]; w = w[w > 0]; r = 12 * np.log2(f[i] / np.median(w))
        if abs(r - 12) < 1.0 and f[i] / 2 >= FMIN: g[i] = f[i] / 2; noct += 1
        elif abs(r + 12) < 1.0 and f[i] * 2 <= FMAX: g[i] = f[i] * 2; noct += 1
    A['drop'], A['oct'] = ndrop * 0.005, (nseg + noct) * 0.005
    return g

def split_stem(x, sr, f0, cons):
    """取り出した歌声の音を、声の側と、ギターの漏れに分ける。
    歌のこま: 歌の倍音のまわり (±30 Hz か ±2.5% の広い方。その外 15 Hz でなだらかに閉じる) だけを声の側に。倍音の間の音 (ギターの漏れや雑音) は捨てる
    歌の無いこま: 子音や息のこま (cons。低い所に力の集まっていないこま) だけ、続かない音を声の側に。ほかのこまの音は、声の側に入れない (歌でない低い音を、息の音に作り換えないため)。
                  続いて鳴る細い音のうち、450 Hz より上で、歌から 60 ms より離れたものを、ギターの漏れとして戻す"""
    NF, HOP = 4096, 512; X = librosa.stft(x.astype(np.float32), n_fft=NF, hop_length=HOP); nb, T = X.shape; fr = np.arange(nb) * sr / NF
    k5 = np.clip(np.round(np.arange(T) * HOP / sr / 0.005).astype(int), 0, len(f0) - 1); f = f0[k5]; cn = cons[k5]; Mv = np.zeros((nb, T), np.float32)
    for j in np.where(f > 0)[0]:
        h = np.maximum(np.round(fr / f[j]), 1.0); W = np.maximum(30.0, 0.025 * h * f[j]); m = np.clip(1.0 - (np.abs(fr - h * f[j]) - W) / 15.0, 0.0, 1.0)
        m[2 * (W + 15.0) >= f[j]] = 1.0; m[fr < 0.6 * f[j]] = 0.0; Mv[:, j] = m                                                                          # 倍音どうしが重なる高さから上は、全部が声。基音より下は声ではない
    As = median_filter(np.abs(X), size=(1, 15)); fl = np.exp(uniform_filter1d(np.log(As + 1e-9), 41, axis=0))                                          # 時間に ±80 ms の中央値 → 続く音だけが残る。まわり ±215 Hz の平均と比べる
    Mt = maximum_filter1d((As > 4.0 * fl).astype(np.float32), 5, axis=0); sg = f > 0; far = maximum_filter1d(sg.astype(np.float32), 11) < 0.5          # 続いて鳴る細い音 (まわりより 12 dB 上)。far = 歌から 60 ms より離れたこま
    Mvoice = np.where(sg[None, :], Mv, (1.0 - Mt) * cn[None, :]); Mpass = Mt * (fr >= PASS_LO)[:, None] * far[None, :]
    voice = librosa.istft(X * Mvoice, n_fft=NF, hop_length=HOP, length=len(x)); leak = librosa.istft(X * Mpass, n_fft=NF, hop_length=HOP, length=len(x))
    return voice.astype(np.float64), leak.astype(np.float64)

def smooth_f0(f0):
    """声の続く区間ごとに、高さの曲線から速い揺れを除く (5 こまの中央値 → 12 Hz より下だけ残す)"""
    f = f0.copy(); sos = butter(2, F0_LP, 'low', fs=200.0, output='sos')
    for a, b in runs(f0 > 0):
        m = np.log(f0[a:b])
        if b - a >= 5: m = medfilt(m, 5); m[:2] = np.log(f0[a:a + 2]); m[-2:] = np.log(f0[b - 2:b])
        if b - a >= 24: m = sosfiltfilt(sos, m, padlen=min(18, b - a - 1))
        f[a:b] = np.exp(m)
    return f

def tune(f0):
    """伸ばした音 (前後 40 ms で 0.4 半音以内) だけ、いちばん近い半音へ CORRECT だけ寄せる (75 ms でなめらかに)"""
    v = f0 > 0; m = np.where(v, 69 + 12 * np.log2(np.maximum(f0, 1.0) / 440.0), 0.0); steady = np.zeros(len(m), bool)
    for i in np.where(v)[0]:
        a, b = max(0, i - 8), min(len(m), i + 9); w = m[a:b][v[a:b]]; steady[i] = len(w) >= 12 and np.ptp(w) < 0.4
    corr = np.where(v & steady, (np.round(m) - m) * CORRECT, 0.0); corr = np.convolve(corr, np.ones(15) / 15, mode='same')
    A['steady'] = steady.sum() * 0.005; A['dev0'] = float(np.median(np.abs(np.round(m) - m)[steady]) * 100) if steady.any() else 0.0
    A['dev1'] = float(np.median(np.abs(np.round(m + corr) - (m + corr))[steady]) * 100) if steady.any() else 0.0
    return np.where(v, 440.0 * 2 ** ((m + corr - 69) / 12.0), 0.0)

def scala(f0):
    """歌の節を残して、歌の音を音階 SCALA の音に置き換える (5 ms ごとの高さ → 音階の音の高さ)。
    節の中央が NOTA にいちばん近くなるように、オクターヴだけ移す (音の名前は、歌ったまま)。声の続く区間ごとに、高さの曲線にいちばん近い「音階の音の列」を選ぶ:
    こまごとの損 = 歌った高さと音階の音との差 (半音)、音を乗り換えるたびの損 = SWITCH。細かい揺れで隣の音と行き来しない。音の変わり目は、GLIDE 秒でなめらかにつなぐ"""
    v = f0 > 0; m = 69 + 12 * np.log2(np.maximum(f0, 1e-6) / 440.0); ton = 12 * (int(NOTA[-1]) + 1) + PCN[NOTA[:-1]]; okt = 12.0 * np.round((ton - np.median(m[v])) / 12.0)
    grid = np.array(sorted(12 * o + PCN[q] for o in range(11) for q in SCALA), float); out = np.zeros(len(f0)); deg = np.zeros(len(f0)); K = int(round(GLIDE / 0.005)) | 1; kern = np.hanning(K + 2)[1:-1]; kern /= kern.sum(); nn = 0
    for a, b in runs(v):
        x = m[a:b] + okt; g = grid[(grid >= x.min() - 2.5) & (grid <= x.max() + 2.5)]; n = b - a; D = np.abs(x[0] - g); B = np.zeros((n, len(g)), np.int32); kk = np.arange(len(g))
        for i in range(1, n):
            j = int(D.argmin()); B[i] = np.where(D <= D[j] + SWITCH, kk, j); D = np.minimum(D, D[j] + SWITCH) + np.abs(x[i] - g)
        q = np.zeros(n, np.int64); q[-1] = int(D.argmin())
        for i in range(n - 1, 0, -1): q[i - 1] = B[i, q[i]]
        st = g[q]; nn += 1 + int((np.diff(st) != 0).sum()); deg[a:b] = st
        out[a:b] = 440.0 * 2 ** ((np.convolve(np.pad(st, (K // 2, K // 2), mode='edge'), kern, mode='valid') - 69) / 12.0)
    A['okt'], A['nscala'], A['move'], A['deg'] = okt, nn, np.abs(m[v] + okt - deg[v]), deg
    return out

def smooth_sp(sp, v, sr):
    """声の響きの形を、時間の方向にならす (声の続く区間の中だけ。1.5 kHz より下は 25 ms、3 kHz より上は 45 ms)"""
    L = np.log(np.maximum(sp, 1e-16)); out = L.copy(); nb = sp.shape[1]; fhz = np.arange(nb) * (sr / 2.0) / (nb - 1); w = np.clip((fhz - 1500.0) / 1500.0, 0.0, 1.0)[None, :]
    k5 = np.array([1, 2, 3, 2, 1], float) / 9.0; k9 = np.array([1, 2, 3, 4, 5, 4, 3, 2, 1], float) / 25.0
    for a, b in runs(v):
        if b - a < 9: continue
        seg = L[a:b]; pad = np.pad(seg, ((4, 4), (0, 0)), mode='edge')
        s5 = sum(k5[j] * pad[2 + j:2 + j + (b - a)] for j in range(5)); s9 = sum(k9[j] * pad[j:j + (b - a)] for j in range(9))
        out[a:b] = s5 * (1 - w) + s9 * w
    return np.exp(out)

def curve(points, fhz):
    return np.interp(fhz, [p[0] for p in points], [p[1] for p in points])

def peso(f):
    """聞こえの重み (力の倍率。1 kHz で 1): 60 phon の等ラウドネス曲線の逆さ"""
    return 10 ** ((60.0 - np.interp(np.log10(np.clip(f, ISO_F[0], ISO_F[-1])), np.log10(ISO_F), ISO_60)) / 10.0)

def alto(f):
    """上の側に入れる割合 (X_LO より下は 0、X_HI より上は 1。間は、周波数の対数でまっすぐ)"""
    return np.clip(np.log2(np.maximum(f, 1.0) / X_LO) / np.log2(X_HI / X_LO), 0.0, 1.0)

def forza(S, fhz, f0, fmax=9000.0):
    """こまごとの聞こえの力: 高さ f0 で鳴らした時の、倍音の所の力 (響きの形 S を、倍音の所で読む) に、聞こえの重みを掛けて足す。下の側と上の側 (声の無いこまは 0)"""
    n, nb = S.shape; df = fhz[1] - fhz[0]; lo = np.zeros(n); hi = np.zeros(n); idx = np.where(f0 > 0)[0]
    if not len(idx): return lo, hi
    H = np.arange(1, int(fmax // f0[idx].min()) + 1)[None, :] * f0[idx][:, None]; x = np.minimum(H / df, nb - 1.001); i0 = np.floor(x).astype(int); a = x - i0
    s = (S[idx[:, None], i0] * (1 - a) + S[idx[:, None], i0 + 1] * a) * (H <= fmax) * peso(H); c = alto(H)
    lo[idx] = f0[idx] * (s * (1 - c)).sum(1); hi[idx] = f0[idx] * (s * c).sum(1)
    return lo, hi

def liscia(g, v, k=5):
    """声の続く区間の中だけ、k こま (25 ms) の平均でならす"""
    out = g.copy()
    for a, b in runs(v):
        if b - a >= k: out[a:b] = np.convolve(np.pad(g[a:b], (k // 2, k // 2), mode='edge'), np.ones(k) / k, mode='valid')
    return out

def livello(spn, apn, f0n, v, fhz, okt):
    """オクターヴを移した声 (高さ f0n) の響きの形と非周期成分を、こまごとに直す。目当ては、同じ響きの形を、歌ったオクターヴ (f0n を okt だけ戻した高さ) で鳴らした時:
    下の側と上の側の聞こえの力を、目当てと同じに (上の側 ÷ 下の側 = 明るさ、足したもの = 強さ)。基音より下 (倍音の無い所) を落とす。倍音の間の雑音の割合を、目当てより大きくしない"""
    fref = np.where(v, f0n / 2 ** (okt / 12.0), 0.0); per = 1.0 - apn ** 2; lr, hr = forza(spn * per, fhz, fref); cf = alto(fhz)[None, :]; glo = np.zeros(len(f0n)); ghi = np.zeros(len(f0n)); sp1 = spn
    d10 = lambda a, b: 10 * np.log10(np.maximum(a, 1e-30) / np.maximum(b, 1e-30)); res = np.zeros(len(f0n))
    if ARMONICI > 0:                                                                                                                         # 倍音を残す: 読んだままの声が目当てより明るいこまで、明るさの目当てを、その差の ARMONICI 倍だけ上げる。強さ (下の側 + 上の側) の目当ては変えない
        l0, h0 = forza(spn * per, fhz, f0n); bt = d10(hr, lr); res = np.where(v, ARMONICI * np.maximum(d10(h0, l0) - bt, 0.0), 0.0); tot = lr + hr; lr = tot / (1.0 + 10 ** ((bt + res) / 10.0)); hr = tot - lr
    for _ in range(4):                                                                                                                       # 下の側の直しは、境の所で上の側にも少し掛かるので、4 回くり返して合わせる
        ln, hn = forza(sp1 * per, fhz, f0n); glo = np.clip(glo + np.where(v, d10(lr, ln), 0.0), G_MIN, G_MAX); ghi = np.clip(ghi + np.where(v, d10(hr, hn), 0.0), G_MIN, G_MAX)
        gl, gh = liscia(glo, v), liscia(ghi, v); sp1 = spn * 10 ** ((gl[:, None] * (1 - cf) + gh[:, None] * cf) / 10.0)
    r = np.log2(np.maximum(fhz[None, :], 1.0) / np.maximum(f0n[:, None], 1.0)); t = np.clip((r + 1.0) / (1.0 + np.log2(0.75)), 0.0, 1.0)                # 基音より下: 0.75 倍で 0 dB、0.5 倍より下で −SOTTO dB
    sp1 = sp1 * np.where(v[:, None], 10 ** (-SOTTO * (1 - t) / 10.0), 1.0)
    ln, hn = forza(sp1 * per, fhz, f0n); w = peso(fhz)[None, :]; nr = (spn * apn ** 2 * w).sum(1) * (fhz[1] - fhz[0]); nn = (sp1 * apn ** 2 * w).sum(1) * (fhz[1] - fhz[0])      # 雑音の力 (聞こえの重みを掛けて): 目当てと、直した後
    kn = liscia(np.where(v, np.minimum(0.0, d10(nr * (ln + hn), nn * (lr + hr))), 0.0), v); ap1 = np.where(v[:, None], np.maximum(apn * 10 ** (kn[:, None] / 20.0), 0.001), apn)
    A['liv'] = dict(glo=gl[v], ghi=gh[v], kn=kn[v], res=res[v], top=float(np.mean((glo[v] >= G_MAX - 0.01) | (ghi[v] >= G_MAX - 0.01))), bot=float(np.mean((glo[v] <= G_MIN + 0.01) | (ghi[v] <= G_MIN + 0.01))))
    return fref, sp1, ap1

def limpida(x, sr, f0r):
    """声の側の音 x (モノラル) と、読んだ高さ f0r (5 ms ごと) → 澄んだ女性の歌声 (モノラル、乾いた音)"""
    x = sosfiltfilt(butter(4, 70, 'high', fs=sr, output='sos'), x); x = sosfiltfilt(butter(6, 7500, 'low', fs=sr, output='sos'), x)      # 8 kHz より上は雑音なので、読む前に落とす
    x = np.ascontiguousarray(x / (np.sqrt((x ** 2).mean()) + 1e-12) * 10 ** (-26.0 / 20), dtype=np.float64)
    t = np.arange(len(f0r)) * 0.005; f0r = np.ascontiguousarray(f0r, dtype=np.float64)
    sp = pw.cheaptrick(x, f0r, t, sr); ap = pw.d4c(x, f0r, t, sr)                                                                       # 響きの形と非周期成分は、ならす前の高さで読む
    v = f0r > 0
    if SCALA: f0n = np.where(v, scala(smooth_f0(f0r)), 0.0)                                                                                 # 音階の版: 節を残して、歌の音を音階の音に
    elif NOTA: f0n = np.where(v, note_hz(NOTA), 0.0)                                                                                        # 1 音の版: 全部の音を、1 つの高さに (節の上がり下がりも、揺れも、残さない)
    else: f0n = np.where(v, tune(smooth_f0(f0r)) * 2 ** (SEMIS / 12.0), 0.0)                                                                # 初めの版: 節は歌ったまま
    fast = lambda f: float(np.median(np.abs(np.diff(1200 * np.log2(f[v]), 2)))) if v.sum() > 3 else 0.0; A['jit0'], A['jit1'] = fast(f0r), fast(f0n)       # 隣のこまとの高さの揺れ: 読んだ高さと、作る高さ
    nb = sp.shape[1]; fhz = np.arange(nb) * (sr / 2.0) / (nb - 1)
    sp = smooth_sp(sp, v, sr)
    src = np.clip(np.arange(nb) / FORMANT, 0, nb - 1); lo = np.floor(src).astype(int); hi = np.minimum(lo + 1, nb - 1); w = src - lo           # フォルマント: 周波数軸を FORMANT 倍に伸ばす
    tilt = TILT_G * curve(TILT, fhz); gain = np.where(v[:, None], (10 ** (tilt / 10.0))[None, :], (10 ** (np.where(tilt > 0, TILT_U * tilt, tilt) / 10.0))[None, :])
    spn = (sp[:, lo] * (1 - w) + sp[:, hi] * w) * gain
    apn = ap[:, lo] * (1 - w) + ap[:, hi] * w; apn = np.where(v[:, None], np.minimum(apn, curve(APMAX, fhz)[None, :]), apn)
    def suona(f0x, spx, apx):
        y = pw.synthesize(np.ascontiguousarray(f0x), np.ascontiguousarray(spx), np.ascontiguousarray(apx), sr, frame_period=5.0)
        hop = int(0.05 * sr); n = len(y) // hop; rms = np.array([np.sqrt((y[i * hop:(i + 1) * hop] ** 2).mean()) for i in range(n)])           # ゲート: 歌っていない所を柔らかく閉じる
        g = np.convolve((rms > GATE * np.percentile(rms, 97)).astype(float), np.ones(5) / 5, mode='same'); y = y * np.interp(np.arange(len(y)), (np.arange(n) + 0.5) * hop, g)
        y = sosfiltfilt(butter(2, 100, 'high', fs=sr, output='sos'), y); return sosfiltfilt(butter(2, 9000, 'low', fs=sr, output='sos'), y)
    A['f0n'] = f0n
    if LIVELLO and SCALA and A['okt'] != 0:                                                                                                  # オクターヴを移す時: 歌ったオクターヴで作った声 (目当て) も作って、こまごとに、それに合わせる
        fref, sp1, ap1 = livello(spn, apn, f0n, v, fhz, A['okt']); A['yref'] = suona(fref, spn, apn)
        return suona(f0n, sp1, ap1)
    return suona(f0n, spn, apn)

def reverb(y, sr, seed):
    """短く、小さい響き (左右で別のもの)。乾いた声は真ん中に"""
    out = []
    for k in (0, 1):
        rng = np.random.default_rng(seed + k); K = int(sr * REV_LEN); tt = np.arange(K) / sr; ir = rng.standard_normal(K) * np.exp(-tt / REV_TAU)
        ir = sosfiltfilt(butter(2, [300, 7000], 'band', fs=sr, output='sos'), ir); ir[:int(0.02 * sr)] = 0.0; ir /= np.sqrt((ir ** 2).sum())      # 初めの 20 ms は空ける (乾いた声がはっきり残る)
        out.append(y + fftconvolve(y, ir)[:len(y)] * REV)
    return np.stack(out, axis=1)

def main(voice, inst, out, out_voice=None, out_f0=None, out_leak=None):
    v0, sr = sf.read(voice); v0 = (v0.mean(axis=1) if v0.ndim > 1 else v0).astype(np.float64); n5 = int(1000.0 * len(v0) / sr / 5.0) + 1
    path, score = comb_f0(v0, sr); k = max(0, n5 - len(path)); path, score = np.pad(path, (0, k), mode='edge')[:n5], np.pad(score, (0, k))[:n5]; fc = repair(sung(path, score, v0, sr))
    for a, b in SKIP: fc[int(round(a / 0.005)):int(round(b / 0.005)) + 1] = 0.0                                                              # 歌にしない所
    for a, b in OTTAVA: i0, i1 = int(round(a / 0.005)), int(round(b / 0.005)) + 1; fc[i0:i1] = np.where(fc[i0:i1] > 0, fc[i0:i1] * 2.0, 0.0)      # 1 オクターヴ低く読んだ所を、2 倍に
    f1 = pw.stonemask(np.ascontiguousarray(v0), np.ascontiguousarray(fc), np.arange(n5) * 0.005, sr)                                         # 細かく合わせる (櫛の読みから 0.7 半音より離れたら、櫛の値のまま)
    f0r = np.where((fc > 0) & (f1 > 0) & (np.abs(12 * np.log2(np.maximum(f1, 1e-6) / np.maximum(fc, 1e-6))) < 0.7), f1, fc)
    vpart, leak = split_stem(v0, sr, f0r, A['cons'] & (f0r <= 0)); r0 = np.sqrt((vpart ** 2).mean())
    y = reverb(limpida(vpart, sr, f0r), sr, 334)
    if 'yref' in A: yr = reverb(A['yref'], sr, 334); k = r0 / np.sqrt((yr ** 2).mean()); y = y * k; A['yref'] = yr * k                          # LIVELLO: 目当ての声を元の歌の大きさに合わせる倍率を、作った歌声にも掛ける (聞こえの強さが、目当てと同じになる)
    else: y = y * (r0 / np.sqrt((y ** 2).mean()))                                                                                            # 歌声の大きさを、元の歌 (声の側) に合わせる
    if out_voice: sf.write(out_voice, y.astype(np.float32), sr)
    if out_voice and 'yref' in A: sf.write(out_voice.replace('.wav', '_rif.wav'), A['yref'].astype(np.float32), sr)                          # 確かめるための音: 目当ての声 (歌ったオクターヴで作った声)
    g, sr3 = sf.read(inst); assert sr3 == sr; g = (g.mean(axis=1) if g.ndim > 1 else g).astype(np.float64)
    bp = butter(4, [60, 8000], 'band', fs=sr, output='sos'); g = sosfiltfilt(bp, g); leak = sosfiltfilt(bp, leak)
    if out_leak: sf.write(out_leak, leak.astype(np.float32), sr)
    n = min(len(y), len(g), len(leak)); z = (0.0 if SENZA else y[:n]) + np.repeat((g[:n] + leak[:n])[:, None], 2, axis=1); pk = np.abs(z).max()      # 歌声なしの版は、歌声を足さない
    if pk > 0.98: z = z * (0.98 / pk)
    sf.write(out, z.astype(np.float32), sr)
    f0n, v = A['f0n'], f0r > 0
    if out_f0: np.save(out_f0, np.stack([np.arange(n5) * 0.005, f0r, f0n])); np.save(out_f0.replace('.npy', '_cons.npy'), A['cons'] & (f0r <= 0))   # 確かめるための記録: 時刻、読んだ高さ、作った高さ。子音や息のこま
    db = lambda a: 20 * np.log10(np.sqrt((np.asarray(a) ** 2).mean()) + 1e-12)
    if SCALA:
        N12 = 'C C# D Eb E F F# G G# A Bb B'.split(); mvv = A['move']; dg = A['deg'][v]; nm = lambda k: '%s%d' % (N12[int(k) % 12], int(k) // 12 - 1)
        print('歌声: 歌のあるこま %.1f 秒 (%.0f%%)、元の基音の中央値 %.0f Hz (5〜95%% %.0f〜%.0f Hz) → 音階 %s (主音 %s) の音に。オクターヴの移し %+d 半音、作った高さの中央値 %.0f Hz (5〜95%% %.0f〜%.0f Hz)、いちばん低い %s、高い %s' % (
              v.sum() * 0.005, 100 * v.mean(), np.median(f0r[v]), np.percentile(f0r[v], 5), np.percentile(f0r[v], 95), ' '.join(SCALA), NOTA, A['okt'], np.median(f0n[v]), np.percentile(f0n[v], 5), np.percentile(f0n[v], 95), nm(dg.min()), nm(dg.max())))
        print('音階に合わせる: 音 %d 個 | 歌った高さから動かした量: 平均 %.0f セント、中央 %.0f、90%% %.0f、いちばん大きい %.0f | 音ごとの秒: %s' % (
              A['nscala'], 100 * mvv.mean(), 100 * np.median(mvv), 100 * np.percentile(mvv, 90), 100 * mvv.max(), ' '.join('%s:%.1f' % (nm(k), (dg == k).sum() * 0.005) for k in sorted(set(dg.tolist())))))
    elif NOTA: print('歌声: 歌のあるこま %.1f 秒 (%.0f%%)、元の基音の中央値 %.0f Hz (5〜95%% %.0f〜%.0f Hz) → 全部のこまを %s = %.2f Hz に' % (v.sum() * 0.005, 100 * v.mean(), np.median(f0r[v]), np.percentile(f0r[v], 5), np.percentile(f0r[v], 95), NOTA, note_hz(NOTA)))
    else: print('歌声: 歌のあるこま %.1f 秒 (%.0f%%)、基音の中央値 %.0f Hz → %.0f Hz (%g 半音上)、5〜95%% %.0f〜%.0f Hz → %.0f〜%.0f Hz、いちばん高い %.0f Hz' % (v.sum() * 0.005, 100 * v.mean(), np.median(f0r[v]), np.median(f0n[v]), SEMIS,
          np.percentile(f0r[v], 5), np.percentile(f0r[v], 95), np.percentile(f0n[v], 5), np.percentile(f0n[v], 95), f0n.max()))
    print('高さの読み: 音の候補 %d 個のうち %d 個を歌とした | つないだ切れ目 %.2f 秒、前後へ延ばした %.2f 秒、消した短い読み %.2f 秒、戻した倍音の読み違い %.2f 秒 | 隣のこまとの高さの揺れ (中央) %.1f セント → %.1f セント' % (
          A['notes'], A['kept'], A['fill'], A['ext'], A['drop'], A['oct'], A['jit0'], A['jit1']))
    if not NOTA and not SCALA: print('音程: 伸ばした音 %.1f 秒: 半音の真ん中からのずれの中央 %.0f セント → %.0f セント' % (A['steady'], A['dev0'], A['dev1']))
    print('大きさ: 取り出した歌声 %.1f dB = 声の側 %.1f dB + ギターの漏れ %.1f dB + 捨てた音 | 作った歌声 %.1f dB、ギター %.1f dB、合わせて %.1f dB、peak %.2f' % (db(v0), db(vpart), db(leak), db(y), db(g), db(z), np.abs(z).max()))
    if 'liv' in A:
        q = A['liv']; pc = lambda x: tuple(np.percentile(x, [5, 50, 95]))
        print('歌ったオクターヴの声に合わせる (こまごとの直し、5/50/95%%): 下の側 %+.1f / %+.1f / %+.1f dB、上の側 %+.1f / %+.1f / %+.1f dB、雑音 %+.1f / %+.1f / %+.1f dB | 限りに当たったこま: 上 %.1f%%、下 %.1f%% | 目当ての声 %.1f dB → 作った歌声 %.1f dB' % (
              *pc(q['glo']), *pc(q['ghi']), *pc(q['kn']), 100 * q['top'], 100 * q['bot'], db(A['yref']), db(y)))
        if ARMONICI > 0: print('倍音を残す (ARMONICI=%g): 明るさを、目当てより上に残した量 (こまごと、5/50/95%%) %+.1f / %+.1f / %+.1f dB | 3 dB より多く残したこま %.0f%%' % (ARMONICI, *pc(q['res']), 100 * np.mean(q['res'] > 3.0)))
    if SENZA: print('歌声なし: 書き出したのは、ギター (歌声以外) と、ギターへ戻した漏れだけ (%.1f dB)。作った歌声は入れていない' % db(z))

if __name__ == '__main__':
    a = sys.argv[1:] + [None] * 4; main(a[0], a[1], a[2], a[3], a[4], a[5])
