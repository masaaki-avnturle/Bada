/*
 * sartre_bank.js — サルトル『存在と無』のウィスパード問題銀行
 * Ω-Whispered — Masaaki Yamaguchi / Bada (bio_medicine/omega_whispered)
 *
 * Jean-Paul Sartre, L'Être et le Néant (1943) の概念と命題を扱う。
 * 用語は原語(フランス語)と日本語訳の両方を収め、命題はフランス語の原文で置く
 * (瞬読では語ごとにバラバラに散らして提示するため)。
 *
 * symbol_bank.js などと同じ形をしているので、既存の四つの検査
 * (概念の把握 → 命題の意味・連想 → 瞬読 → 適性主題の診断) がそのまま動作する。
 *
 * ⚠ 学習用の教材であり、原典の読解に代わるものではない。訳語は代表的なものを採った。
 * 依存ゼロ。Node からも require できる。
 */
(function (root) {
  "use strict";

  var FIELDS = ["現象学的存在論", "即自と対自", "無と無化", "自由と投企",
                "不安と自己欺瞞", "対他存在とまなざし", "時間性と事実性", "実存的精神分析と価値"];

  /* ===================== 概念(原語 → 日本語訳と意味) ===================== */
  var SYMBOLS = [
    /* --- 現象学的存在論 --- */
    { ch: "phénomène", ja: "現象", mean: "現れそのもの。背後に隠れた「物自体」を立てず、現れの系列が存在を汲み尽くすと考える", field: "現象学的存在論", lv: 2 },
    { ch: "intentionnalité", ja: "志向性", mean: "意識はつねに「何ものかについての意識」であること。フッサールから受け継いだ出発点", field: "現象学的存在論", lv: 3 },
    { ch: "cogito préréflexif", ja: "前反省的コギト", mean: "反省する前から意識が自分自身に（非措定的に）気づいていること", field: "現象学的存在論", lv: 5 },
    { ch: "conscience (de) soi", ja: "自己（の）意識", mean: "括弧は「対象として立てていない」ことを示す表記。自己を対象化しない自覚", field: "現象学的存在論", lv: 5 },
    { ch: "contingence", ja: "偶然性", mean: "存在に根拠がないこと。「あってもなくてもよかった」というあり方", field: "現象学的存在論", lv: 3 },
    { ch: "être-dans-le-monde", ja: "世界内存在", mean: "主観が外から世界を眺めるのではなく、すでに世界のうちで関わっているあり方", field: "現象学的存在論", lv: 4 },

    /* --- 即自と対自 --- */
    { ch: "en-soi", ja: "即自存在", mean: "それがあるところのものであり、充実して自己との隔たりを持たない存在。物のあり方", field: "即自と対自", lv: 2 },
    { ch: "pour-soi", ja: "対自存在", mean: "自己との隔たりを持ち、自らをつねに問いに付す存在。意識のあり方", field: "即自と対自", lv: 2 },
    { ch: "décompression d'être", ja: "存在の減圧", mean: "対自が即自の充実に裂け目を入れ、自己からの距離を開くこと", field: "即自と対自", lv: 5 },
    { ch: "manque", ja: "欠如", mean: "対自は自らに欠けているものへ向かう構造をもつ。欲望の根", field: "即自と対自", lv: 4 },
    { ch: "possible", ja: "可能", mean: "対自に欠けているものが、その対自自身の可能性として現れたもの", field: "即自と対自", lv: 4 },
    { ch: "totalité détotalisée", ja: "脱全体化された全体", mean: "対自は全体であろうとして決して全体になりきれない、という構造", field: "即自と対自", lv: 5 },

    /* --- 無と無化 --- */
    { ch: "néant", ja: "無", mean: "存在の外にある何かではなく、存在のただ中に対自が開く裂け目", field: "無と無化", lv: 2 },
    { ch: "néantisation", ja: "無化", mean: "意識が与えられたものから身を引き、それを「〜ではない」と立てる働き", field: "無と無化", lv: 4 },
    { ch: "négatité", ja: "否定態", mean: "不在・欠如・破壊など、否定を含んだしかたで世界に現れる事象", field: "無と無化", lv: 5 },
    { ch: "absence", ja: "不在", mean: "「ピエールがここにいない」のように、期待の地平の上で現れる無", field: "無と無化", lv: 3 },
    { ch: "question", ja: "問い", mean: "問うことは「否でありうる」を世界に導き入れる。無が世界に入る入口", field: "無と無化", lv: 4 },
    { ch: "distance à soi", ja: "自己への距離", mean: "対自が自分自身と一致しないこと。無が内側から対自を支える", field: "無と無化", lv: 4 },

    /* --- 自由と投企 --- */
    { ch: "liberté", ja: "自由", mean: "選ばないことも選択であるような、逃れられない選択の構造", field: "自由と投企", lv: 1 },
    { ch: "projet", ja: "投企", mean: "自らを可能性へ向けて投げ出すこと。人間はその投企の総体である", field: "自由と投企", lv: 3 },
    { ch: "choix originel", ja: "根源的選択", mean: "個々の行為を貫いて、自己のあり方全体を決めている根本の選択", field: "自由と投企", lv: 5 },
    { ch: "situation", ja: "状況", mean: "自由はつねに与えられた条件のただ中で行使される。自由と事実性の総合", field: "自由と投企", lv: 3 },
    { ch: "coefficient d'adversité", ja: "逆行率（抵抗係数）", mean: "物が計画に対して示す抵抗。目的を立てて初めて抵抗として現れる", field: "自由と投企", lv: 5 },
    { ch: "responsabilité", ja: "責任", mean: "選択の帰結を引き受けること。言い訳(excuse)は存在しない", field: "自由と投企", lv: 3 },
    { ch: "délaissement", ja: "見捨てられ", mean: "選択の根拠を外に求められないこと。価値を定める神なき状態", field: "自由と投企", lv: 4 },

    /* --- 不安と自己欺瞞 --- */
    { ch: "angoisse", ja: "不安", mean: "対象への恐れ(peur)ではなく、自分の自由そのものを前にした眩暈", field: "不安と自己欺瞞", lv: 3 },
    { ch: "peur / angoisse", ja: "恐れ / 不安", mean: "恐れは外の対象へ、不安は自分自身へ向かう。区別が議論の要", field: "不安と自己欺瞞", lv: 4 },
    { ch: "vertige", ja: "眩暈", mean: "崖際の例。落ちることへの恐れと、飛び降りうる自分への不安の違い", field: "不安と自己欺瞞", lv: 4 },
    { ch: "mauvaise foi", ja: "自己欺瞞（悪意）", mean: "自分に対して嘘をつくこと。事実性と超越を都合よく取り違える", field: "不安と自己欺瞞", lv: 3 },
    { ch: "sincérité", ja: "誠実", mean: "「ありのままの自分であれ」という要求。サルトルはこれも自己欺瞞の一形態とみる", field: "不安と自己欺瞞", lv: 5 },
    { ch: "garçon de café", ja: "カフェのボーイ", mean: "ボーイを「演じすぎる」例。役割と一致しようとして自己欺瞞に陥る", field: "不安と自己欺瞞", lv: 3 },

    /* --- 対他存在とまなざし --- */
    { ch: "autrui", ja: "他者", mean: "私を対象として見る主体。推論ではなく経験のうちで出会われる", field: "対他存在とまなざし", lv: 2 },
    { ch: "le regard", ja: "まなざし", mean: "見られることで私が対象になる経験。他者の存在が与えられる場面", field: "対他存在とまなざし", lv: 3 },
    { ch: "être-pour-autrui", ja: "対他存在", mean: "他者にとってのものとしての私のあり方。即自でも対自でもない第三の次元", field: "対他存在とまなざし", lv: 4 },
    { ch: "honte", ja: "恥", mean: "鍵穴の例。足音を聞いて「見られた私」を引き受ける感情", field: "対他存在とまなざし", lv: 3 },
    { ch: "corps", ja: "身体", mean: "生きられる身体（対自としての身体）と、他者に見られる身体の二重性", field: "対他存在とまなざし", lv: 4 },
    { ch: "conflit", ja: "葛藤", mean: "対他関係の原初的な意味。相手を対象にするか、自分が対象になるかの往復", field: "対他存在とまなざし", lv: 5 },

    /* --- 時間性と事実性 --- */
    { ch: "facticité", ja: "事実性", mean: "選んでいないのに引き受けるほかない所与。生まれ・過去・身体・場所", field: "時間性と事実性", lv: 3 },
    { ch: "transcendance", ja: "超越", mean: "与えられたものを乗り越えて可能性へ向かう働き。事実性と対をなす", field: "時間性と事実性", lv: 3 },
    { ch: "temporalité", ja: "時間性", mean: "過去・現在・未来は並ぶ瞬間ではなく、対自の一つの構造として現れる", field: "時間性と事実性", lv: 4 },
    { ch: "ek-stases", ja: "脱自（三つの時間の相）", mean: "対自が自らの外へ出るしかた。過去・現在・未来の三つの脱自", field: "時間性と事実性", lv: 5 },
    { ch: "passé", ja: "過去", mean: "変えられないがゆえに即自化したもの。しかし意味は今の投企が決める", field: "時間性と事実性", lv: 3 },

    /* --- 実存的精神分析と価値 --- */
    { ch: "psychanalyse existentielle", ja: "実存的精神分析", mean: "行為の背後に無意識ではなく、翻訳可能な根源的選択を読み取る方法", field: "実存的精神分析と価値", lv: 4 },
    { ch: "inconscient (refus)", ja: "無意識の拒否", mean: "自己欺瞞が成り立つには意識が一つでなければならない。ゆえに無意識を認めない", field: "実存的精神分析と価値", lv: 5 },
    { ch: "valeur", ja: "価値", mean: "対自が欠けているものとして追い求める、到達されない存在", field: "実存的精神分析と価値", lv: 4 },
    { ch: "en-soi-pour-soi", ja: "即自かつ対自", mean: "充実していながら自覚もある存在＝神。原理的に成り立たない総合", field: "実存的精神分析と価値", lv: 5 },
    { ch: "passion inutile", ja: "無用の受難", mean: "人間は神であろうとして挫折する、という『存在と無』結論部の規定", field: "実存的精神分析と価値", lv: 4 }
  ];

  /* ============ 文脈で読み方が変わる語 ============ */
  var CTX = [
    { ch: "néant", items: [
      { field: "無と無化", mean: "存在の中心に対自が開く裂け目。独立した実体ではない" },
      { field: "即自と対自", mean: "対自を対自たらしめる、自己との隔たりそのもの" },
      { field: "自由と投企", mean: "動機と行為のあいだに滑り込み、決定論を断ち切るもの" },
      { field: "時間性と事実性", mean: "過去と現在を隔て、同一化を妨げるもの" }
    ]},
    { ch: "liberté", items: [
      { field: "自由と投企", mean: "選択からは逃れられない、という存在論的な構造（能力や権利ではない）" },
      { field: "不安と自己欺瞞", mean: "不安のうちで自覚される、重荷としての自由" },
      { field: "対他存在とまなざし", mean: "他者の自由によって私の意味が外から決められるという経験" },
      { field: "実存的精神分析と価値", mean: "根源的選択として読み解かれるべきもの" }
    ]},
    { ch: "conscience", items: [
      { field: "現象学的存在論", mean: "何ものかについての意識（志向性）。内容を内に蓄えた容器ではない" },
      { field: "即自と対自", mean: "対自そのもの。自己と一致しないあり方" },
      { field: "不安と自己欺瞞", mean: "自己欺瞞が成立する場。嘘をつく者と嘘をつかれる者が同一" },
      { field: "実存的精神分析と価値", mean: "無意識を立てずに全体を説明する単位" }
    ]},
    { ch: "corps", items: [
      { field: "対他存在とまなざし", mean: "他者に見られる対象としての身体" },
      { field: "時間性と事実性", mean: "選べなかった所与としての身体（事実性）" },
      { field: "現象学的存在論", mean: "生きられる身体。道具へ向かう視点そのもの" },
      { field: "自由と投企", mean: "投企が行使される場。状況の一部" }
    ]},
    { ch: "projet", items: [
      { field: "自由と投企", mean: "可能性へ向けて自らを投げ出すこと" },
      { field: "実存的精神分析と価値", mean: "根源的投企。個々の行為が解読される基準" },
      { field: "時間性と事実性", mean: "未来の相において自己を先取りする働き" },
      { field: "即自と対自", mean: "欠如を埋めようとする運動そのもの" }
    ]},
    { ch: "passé", items: [
      { field: "時間性と事実性", mean: "即自化した自分。変えられないという意味で事実性に属する" },
      { field: "自由と投企", mean: "意味は現在の投企から与え直される。決定論の根拠にはならない" },
      { field: "不安と自己欺瞞", mean: "「自分は昔からこうだ」と言って逃げるときの材料" },
      { field: "対他存在とまなざし", mean: "他者が私を固定するときに用いる、対象としての私の履歴" }
    ]}
  ];

  /* =================== 命題（原語。瞬読では語ごとに散らす） =================== */
  var EQUATIONS = [
    /* ---------- Lv1〜2 ---------- */
    { eq: "toute conscience est conscience de quelque chose", name: "志向性", field: "現象学的存在論", lv: 2,
      mean: "意識はつねに何ものかについての意識であり、それ自体で閉じた内面ではない",
      why: "フッサールから受け継いだ出発点。意識を「中身の詰まった容器」ではなく「〜へ向かう働き」と見る。" },
    { eq: "l'en-soi est ce qu'il est", name: "即自の規定", field: "即自と対自", lv: 2,
      mean: "即自は自己と完全に一致し、隔たりも可能性も持たない",
      why: "物のあり方。ここには「〜でありうる」も「〜でない」も入り込まない。" },
    { eq: "le pour-soi est ce qu'il n'est pas et n'est pas ce qu'il est", name: "対自の規定", field: "即自と対自", lv: 3,
      mean: "意識は自分がそうであるものと一致せず、まだそうでないものへ向かっている",
      why: "『存在と無』で最も引かれる定式。即自の規定と対にして読むと構造が見える。" },
    { eq: "le néant hante l'être", name: "無はつきまとう", field: "無と無化", lv: 3,
      mean: "無は存在の外にあるのではなく、存在に取り憑くしかたで現れる",
      why: "無を独立の実体とせず、存在に寄生するものとして位置づける。" },

    /* ---------- Lv3 ---------- */
    { eq: "l'homme est l'être par qui le néant vient au monde", name: "無の到来", field: "無と無化", lv: 4,
      mean: "世界に否定や不在をもたらすのは人間（対自）である",
      why: "「カフェにピエールがいない」という不在は、探す者がいて初めて世界に現れる。" },
    { eq: "la conscience est un être pour lequel il est dans son être question de son être",
      name: "自己への問い", field: "現象学的存在論", lv: 5,
      mean: "意識とは、自らの存在においてその存在が問いとなるような存在である",
      why: "対自は自分のあり方をつねに問いに付している。この「問い」が無の入口になる。" },
    { eq: "l'angoisse est la conscience de ma liberté", name: "不安と自由", field: "不安と自己欺瞞", lv: 3,
      mean: "不安とは、自分の自由そのものを前にしたときに生じる自覚である",
      why: "崖際では、落ちることが怖い(peur)のではなく、飛び降りうる自分が怖い(angoisse)。" },
    { eq: "la mauvaise foi est un mensonge à soi-même", name: "自己欺瞞の定義", field: "不安と自己欺瞞", lv: 3,
      mean: "自己欺瞞とは、嘘をつく者と嘘をつかれる者が同一人物である嘘である",
      why: "だからこそ無意識を立てる必要がない。意識が一つであることが自己欺瞞の条件になる。" },
    { eq: "le garçon de café joue à être garçon de café", name: "カフェのボーイ", field: "不安と自己欺瞞", lv: 3,
      mean: "役割を「演じる」ことで、自分がその役割そのものであるかのように振る舞う",
      why: "人は職業や属性と一致できない（対自だから）。一致しているふりが自己欺瞞になる。" },
    { eq: "autrui est le médiateur indispensable entre moi et moi-même",
      name: "他者という媒介", field: "対他存在とまなざし", lv: 4,
      mean: "自分についてのある種の真理には、他者を経由しなければ到達できない",
      why: "恥の経験がその例。私は他者のまなざしを通してしか「見られている私」に達しない。" },
    { eq: "la honte est honte de soi devant autrui", name: "恥の構造", field: "対他存在とまなざし", lv: 3,
      mean: "恥とは、他者の前で自分を対象として引き受けることである",
      why: "鍵穴を覗く例。足音を聞いた瞬間、覗く主体から「覗いている者」という対象へ転じる。" },

    /* ---------- Lv4〜5 ---------- */
    { eq: "nous sommes condamnés à être libres", name: "自由の刑", field: "自由と投企", lv: 3,
      mean: "自由を選んだわけではないのに、選ばないという選択すらできない",
      why: "「刑に処されている」という強い語が、自由を能力ではなく負荷として描いている。" },
    { eq: "l'existence précède l'essence", name: "実存は本質に先立つ", field: "自由と投企", lv: 3,
      mean: "人間はまず存在し、あとから自分が何であるかを作る",
      why: "この定式自体は翌 1945 年の講演『実存主義とは何か』で前面に出るが、内容は『存在と無』の対自論に由来する。" },
    { eq: "nous sommes des libertés en situation", name: "状況のうちの自由", field: "自由と投企", lv: 4,
      mean: "自由は条件のない無制約ではなく、つねに与えられた状況のただ中で行使される",
      why: "事実性なしの自由は空虚。状況は自由を制限するのではなく、自由が働く場を与える。" },
    { eq: "il n'y a pas d'accident dans une vie", name: "偶発事はない", field: "自由と投企", lv: 5,
      mean: "降りかかる出来事も、私がそれをどう引き受けるかを通して私のものになる",
      why: "責任論の極北。出来事を選べなくても、その意味づけは投企が担う、という主張。" },
    { eq: "le pour-soi est un manque d'être", name: "対自は欠如である", field: "即自と対自", lv: 4,
      mean: "対自は自らに欠けているものへ向かう構造そのものである",
      why: "欲望はこの欠如の現れ。満たされれば対自ではなくなる、という点に逆説がある。" },
    { eq: "la valeur est l'en-soi-pour-soi manqué", name: "価値の正体", field: "実存的精神分析と価値", lv: 5,
      mean: "価値とは、対自が目指しながら決して到達しない存在のことである",
      why: "即自の充実と対自の自覚を兼ね備えた存在＝神。この総合は原理的に成り立たない。" },
    { eq: "l'homme est une passion inutile", name: "無用の受難", field: "実存的精神分析と価値", lv: 4,
      mean: "人間は神であろうとして必ず挫折する",
      why: "『存在と無』結論部の規定。悲観というより、挫折を引き受けたうえでの自由の肯定として読まれる。" },
    { eq: "la psychanalyse existentielle rejette l'hypothèse de l'inconscient",
      name: "無意識の拒否", field: "実存的精神分析と価値", lv: 5,
      mean: "行為の鍵は無意識ではなく、本人の根源的選択にある",
      why: "フロイトの検閲は「何を隠すか知っている」必要があり、結局は意識を前提にしてしまう、という批判。" },
    { eq: "le pour-soi est son passé sur le mode de ne pas l'être",
      name: "過去とのかかわり", field: "時間性と事実性", lv: 5,
      mean: "私は自分の過去であるが、それと一致しないしかたで過去である",
      why: "過去は変えられない（事実性）が、その意味は現在の投企が与え直す。決定論にも免罪にもならない。" },
    { eq: "la facticité et la transcendance sont les deux faces du pour-soi",
      name: "事実性と超越", field: "時間性と事実性", lv: 4,
      mean: "与えられた条件と、それを乗り越える働きは、対自の二つの相である",
      why: "自己欺瞞は、この二面のうち都合のよい方だけを取り出すことで成り立つ。" },
    { eq: "la liberté n'a pas d'essence", name: "自由に本質はない", field: "自由と投企", lv: 5,
      mean: "自由はあらかじめ定義された性質ではなく、そのつどの選択として現れる",
      why: "「人間の本性(nature humaine)」を否定する立場と一続きになっている。" },
    { eq: "le regard d'autrui me fige en objet", name: "まなざしによる固定", field: "対他存在とまなざし", lv: 4,
      mean: "見られることで、主体であった私が対象へと転じる",
      why: "対他関係の原初的な経験。ここから相手を見返す／見られるの往復（葛藤）が始まる。" },
    { eq: "je suis responsable de tout sauf de ma responsabilité",
      name: "責任の範囲", field: "自由と投企", lv: 5,
      mean: "あらゆることに責任があるが、責任を負うという事実そのものは選べない",
      why: "責任から降りる自由だけがない。自由と責任が同じものの両面であることを示す。" }
  ];

  /* ============ 日常の経験 → 『存在と無』の概念 ============ */
  var ASSOC = [
    { simple: "待ち合わせのカフェに相手がいない", simpleMean: "そこに「いない」ことが見える",
      adv: "l'homme est l'être par qui le néant vient au monde", advName: "不在としての無", field: "無と無化", lv: 3,
      why: "ピエールを探す視線があって初めて「不在」が世界に現れる。無は世界の側にあるのではなく、期待の地平の上に立ち上がる。",
      wrong: ["le néant hante l'être", "le pour-soi est un manque d'être", "la valeur est l'en-soi-pour-soi manqué"] },
    { simple: "崖のふちで足がすくむ", simpleMean: "落ちるのが怖い、だけではない",
      adv: "l'angoisse est la conscience de ma liberté", advName: "不安（恐れとの区別）", field: "不安と自己欺瞞", lv: 3,
      why: "落下への怖さは外の対象へ向かう恐れ(peur)。自分が飛び降りうると気づくときの眩暈が不安(angoisse)で、向かう先は自分の自由そのもの。",
      wrong: ["la honte est honte de soi devant autrui", "le néant hante l'être", "nous sommes condamnés à être libres"] },
    { simple: "店員が「店員らしく」振る舞いすぎている", simpleMean: "役になりきろうとしている",
      adv: "le garçon de café joue à être garçon de café", advName: "自己欺瞞（役割との一致）", field: "不安と自己欺瞞", lv: 3,
      why: "人は職業や属性と一致できない。一致しているかのように振る舞うことで、選択の負荷から降りようとする。",
      wrong: ["la mauvaise foi est un mensonge à soi-même", "le regard d'autrui me fige en objet", "l'existence précède l'essence"] },
    { simple: "鍵穴を覗いていたら、背後で足音がした", simpleMean: "見られた、と感じて赤面する",
      adv: "la honte est honte de soi devant autrui", advName: "まなざしと恥", field: "対他存在とまなざし", lv: 3,
      why: "覗く主体だった私が、その瞬間「覗いている者」という対象になる。恥は他者を経由してしか得られない自己認識。",
      wrong: ["autrui est le médiateur indispensable entre moi et moi-même", "le regard d'autrui me fige en objet", "l'angoisse est la conscience de ma liberté"] },
    { simple: "生まれや育ちは自分で選べなかった", simpleMean: "選んでいないのに背負っている",
      adv: "la facticité et la transcendance sont les deux faces du pour-soi", advName: "事実性と超越", field: "時間性と事実性", lv: 4,
      why: "所与は確かに選べない（事実性）。しかしそれをどう引き受け、どこへ向かうかは投企が決める（超越）。",
      wrong: ["le pour-soi est son passé sur le mode de ne pas l'être", "nous sommes des libertés en situation", "il n'y a pas d'accident dans une vie"] },
    { simple: "決めないでおく、という態度をとる", simpleMean: "保留しているつもりでいる",
      adv: "nous sommes condamnés à être libres", advName: "選ばないことも選択である", field: "自由と投企", lv: 3,
      why: "選択を避ける選択もまた選択として帰結を生む。自由から降りる自由だけが与えられていない。",
      wrong: ["l'existence précède l'essence", "la liberté n'a pas d'essence", "je suis responsable de tout sauf de ma responsabilité"] },
    { simple: "「自分は昔からこういう性格だから」と言う", simpleMean: "過去を理由にする",
      adv: "le pour-soi est son passé sur le mode de ne pas l'être", advName: "過去とのかかわり", field: "時間性と事実性", lv: 5,
      why: "過去は変えられないが、その意味は現在の投企が与え直す。過去を固定した本質として持ち出すのは自己欺瞞の典型。",
      wrong: ["la facticité et la transcendance sont les deux faces du pour-soi", "nous sommes condamnés à être libres", "le néant hante l'être"] },
    { simple: "ほしいものを手に入れても、すぐ次がほしくなる", simpleMean: "満たされきらない",
      adv: "le pour-soi est un manque d'être", advName: "欠如としての対自", field: "即自と対自", lv: 4,
      why: "欲望は対象の不足ではなく、対自の構造そのもの。満たされて一致してしまえば、それは対自ではなく即自になる。",
      wrong: ["l'en-soi est ce qu'il est", "la valeur est l'en-soi-pour-soi manqué", "toute conscience est conscience de quelque chose"] },
    { simple: "石は石でしかない", simpleMean: "それ以外のものになりようがない",
      adv: "l'en-soi est ce qu'il est", advName: "即自の規定", field: "即自と対自", lv: 2,
      why: "即自には可能性も欠如もない。これと対比することで、対自が「自己と一致しない存在」であることが際立つ。",
      wrong: ["le pour-soi est ce qu'il n'est pas et n'est pas ce qu'il est", "le néant hante l'être", "l'homme est une passion inutile"] },
    { simple: "何かを考えるとき、必ず「何かについて」考えている", simpleMean: "意識だけを取り出せない",
      adv: "toute conscience est conscience de quelque chose", advName: "志向性", field: "現象学的存在論", lv: 2,
      why: "意識は中身を蓄えた容器ではなく、つねに外へ向かう働き。この前提の上に即自／対自の区別が立てられる。",
      wrong: ["la conscience est un être pour lequel il est dans son être question de son être", "le pour-soi est un manque d'être", "l'en-soi est ce qu'il est"] },
    { simple: "完璧で、しかもそれを自覚している存在を思い描く", simpleMean: "満ち足りていて、かつ意識がある",
      adv: "la valeur est l'en-soi-pour-soi manqué", advName: "価値と神", field: "実存的精神分析と価値", lv: 5,
      why: "即自の充実と対自の自覚を同時に持つ存在＝神。両立しない総合を目指し続けることが「無用の受難」になる。",
      wrong: ["l'homme est une passion inutile", "le pour-soi est un manque d'être", "il n'y a pas d'accident dans une vie"] },
    { simple: "どうしても言い訳をしたくなる", simpleMean: "自分のせいではない、と言いたい",
      adv: "je suis responsable de tout sauf de ma responsabilité", advName: "責任と言い訳", field: "自由と投企", lv: 5,
      why: "言い訳(excuse)は、自由を事実性へすり替える操作。サルトルはこれを自己欺瞞の一種として退ける。",
      wrong: ["nous sommes condamnés à être libres", "il n'y a pas d'accident dans une vie", "la liberté n'a pas d'essence"] },
    { simple: "無意識のせいだ、と説明したくなる", simpleMean: "自分でも気づかない力に動かされている",
      adv: "la psychanalyse existentielle rejette l'hypothèse de l'inconscient", advName: "無意識の拒否", field: "実存的精神分析と価値", lv: 5,
      why: "検閲は「何を隠すべきか」を知っていなければならず、結局は意識を前提にしてしまう。自己欺瞞は一つの意識の内部で起こる。",
      wrong: ["la mauvaise foi est un mensonge à soi-même", "la valeur est l'en-soi-pour-soi manqué", "le choix originel"] },
    { simple: "重い荷物が「じゃまだ」と感じられる", simpleMean: "物が抵抗してくる",
      adv: "nous sommes des libertés en situation", advName: "状況と逆行率", field: "自由と投企", lv: 4,
      why: "岩が「登りにくい」のは、登ろうとする投企があってこそ。抵抗(coefficient d'adversité)は目的を立てて初めて現れる。",
      wrong: ["la facticité et la transcendance sont les deux faces du pour-soi", "il n'y a pas d'accident dans une vie", "nous sommes condamnés à être libres"] }
  ];

  /* ============ 専門用語（t = 日本語訳 / en = 原語） ============ */
  var TERMS = [
    { t: "即自存在", en: "l'être-en-soi", field: "即自と対自", lv: 2, def: "それがあるところのものであり、自己との隔たりを持たない存在" },
    { t: "対自存在", en: "l'être-pour-soi", field: "即自と対自", lv: 2, def: "自己と一致せず、つねに自らを問いに付す存在（意識）" },
    { t: "対他存在", en: "l'être-pour-autrui", field: "対他存在とまなざし", lv: 4, def: "他者にとっての対象としての私のあり方" },
    { t: "無", en: "le néant", field: "無と無化", lv: 2, def: "存在のただ中に対自が開く裂け目" },
    { t: "無化", en: "la néantisation", field: "無と無化", lv: 4, def: "与えられたものから身を引き、否定として立てる意識の働き" },
    { t: "否定態", en: "les négatités", field: "無と無化", lv: 5, def: "不在・欠如・破壊など、否定を含んで現れる事象" },
    { t: "志向性", en: "l'intentionnalité", field: "現象学的存在論", lv: 3, def: "意識はつねに何ものかについての意識であること" },
    { t: "前反省的コギト", en: "le cogito préréflexif", field: "現象学的存在論", lv: 5, def: "反省に先立つ、非措定的な自己意識" },
    { t: "偶然性", en: "la contingence", field: "現象学的存在論", lv: 3, def: "存在に根拠がないこと" },
    { t: "現象", en: "le phénomène", field: "現象学的存在論", lv: 2, def: "現れそのもの。背後の物自体を立てない" },
    { t: "自由", en: "la liberté", field: "自由と投企", lv: 1, def: "選ばないことも選択であるような、逃れられない構造" },
    { t: "投企", en: "le projet", field: "自由と投企", lv: 3, def: "自らを可能性へ向けて投げ出すこと" },
    { t: "根源的選択", en: "le choix originel", field: "自由と投企", lv: 5, def: "個々の行為を貫く、自己のあり方全体の選択" },
    { t: "状況", en: "la situation", field: "自由と投企", lv: 3, def: "自由が行使される、与えられた条件のただ中" },
    { t: "逆行率", en: "le coefficient d'adversité", field: "自由と投企", lv: 5, def: "物が計画に示す抵抗。目的を立てて初めて現れる" },
    { t: "責任", en: "la responsabilité", field: "自由と投企", lv: 3, def: "選択の帰結を引き受けること。言い訳は認められない" },
    { t: "見捨てられ", en: "le délaissement", field: "自由と投企", lv: 4, def: "選択の根拠を外に求められないこと" },
    { t: "不安", en: "l'angoisse", field: "不安と自己欺瞞", lv: 3, def: "自分の自由そのものを前にした眩暈" },
    { t: "恐れ", en: "la peur", field: "不安と自己欺瞞", lv: 2, def: "外の対象へ向かう感情。不安と区別される" },
    { t: "眩暈", en: "le vertige", field: "不安と自己欺瞞", lv: 4, def: "崖際の例で不安を説明するための経験" },
    { t: "自己欺瞞", en: "la mauvaise foi", field: "不安と自己欺瞞", lv: 3, def: "嘘をつく者と嘘をつかれる者が同一である嘘" },
    { t: "誠実", en: "la sincérité", field: "不安と自己欺瞞", lv: 5, def: "ありのままであれという要求。これも自己欺瞞の一形態とされる" },
    { t: "他者", en: "autrui", field: "対他存在とまなざし", lv: 2, def: "私を対象として見る主体" },
    { t: "まなざし", en: "le regard", field: "対他存在とまなざし", lv: 3, def: "見られることで私が対象になる経験" },
    { t: "恥", en: "la honte", field: "対他存在とまなざし", lv: 3, def: "他者の前で自分を対象として引き受ける感情" },
    { t: "身体", en: "le corps", field: "対他存在とまなざし", lv: 4, def: "生きられる身体と、見られる身体の二重性" },
    { t: "葛藤", en: "le conflit", field: "対他存在とまなざし", lv: 5, def: "対他関係の原初的な意味。見る／見られるの往復" },
    { t: "事実性", en: "la facticité", field: "時間性と事実性", lv: 3, def: "選んでいないのに引き受けるほかない所与" },
    { t: "超越", en: "la transcendance", field: "時間性と事実性", lv: 3, def: "与えられたものを乗り越えて可能性へ向かう働き" },
    { t: "時間性", en: "la temporalité", field: "時間性と事実性", lv: 4, def: "過去・現在・未来を対自の一つの構造として捉えること" },
    { t: "脱自", en: "les ek-stases", field: "時間性と事実性", lv: 5, def: "対自が自らの外へ出るしかた。三つの時間の相" },
    { t: "実存的精神分析", en: "la psychanalyse existentielle", field: "実存的精神分析と価値", lv: 4, def: "行為から根源的選択を読み取る方法" },
    { t: "価値", en: "la valeur", field: "実存的精神分析と価値", lv: 4, def: "対自が追い求めながら到達しない存在" },
    { t: "即自かつ対自", en: "l'en-soi-pour-soi", field: "実存的精神分析と価値", lv: 5, def: "充実と自覚を兼ねた存在＝神。成り立たない総合" },
    { t: "無用の受難", en: "une passion inutile", field: "実存的精神分析と価値", lv: 4, def: "神であろうとして挫折する人間の規定" },
    { t: "欠如", en: "le manque", field: "即自と対自", lv: 4, def: "対自が自らに欠けているものへ向かう構造" },
    { t: "可能", en: "le possible", field: "即自と対自", lv: 4, def: "欠けているものが対自自身の可能性として現れたもの" },
    { t: "世界内存在", en: "l'être-dans-le-monde", field: "現象学的存在論", lv: 4, def: "すでに世界のうちで関わっているあり方" },
    { t: "実存は本質に先立つ", en: "l'existence précède l'essence", field: "自由と投企", lv: 3, def: "まず存在し、あとから自分が何であるかを作る" },
    { t: "人間の本性の否定", en: "il n'y a pas de nature humaine", field: "自由と投企", lv: 4, def: "あらかじめ定まった人間の本質はないという主張" }
  ];

  /* ============================== 適性設問 ============================== */
  var APTITUDE = [
    { q: "「自由」と聞いて、まず思い浮かぶのはどれですか。", opts: [
      { t: "選ばないこともまた選択だ、という重さ", w: { "自由と投企": 3 } },
      { t: "それを自覚したときの落ち着かなさ", w: { "不安と自己欺瞞": 3 } },
      { t: "他人の目があると自由に動けないこと", w: { "対他存在とまなざし": 2.5 } },
      { t: "条件に縛られながらの自由という逆説", w: { "時間性と事実性": 2.5 } }
    ]},
    { q: "「無」をどう捉えたくなりますか。", opts: [
      { t: "存在の裂け目として、構造の内側から捉える", w: { "無と無化": 3 } },
      { t: "意識が自己と一致しないことの別名として", w: { "即自と対自": 2.5 } },
      { t: "期待が裏切られる経験から出発して", w: { "無と無化": 2, "現象学的存在論": 1.5 } },
      { t: "価値や神の不在として", w: { "実存的精神分析と価値": 2.5 } }
    ]},
    { q: "人が言い訳をするのを見たとき、どう考えますか。", opts: [
      { t: "自由を事実性にすり替えている", w: { "不安と自己欺瞞": 3 } },
      { t: "責任の構造から目をそらしている", w: { "自由と投企": 2.5 } },
      { t: "他人の目を気にしている", w: { "対他存在とまなざし": 2 } },
      { t: "過去を固定した本質として持ち出している", w: { "時間性と事実性": 2.5 } }
    ]},
    { q: "他者との関係で、最初に気になるのは？", opts: [
      { t: "見られることで自分が対象になる感じ", w: { "対他存在とまなざし": 3 } },
      { t: "他者を通してしか知れない自分があること", w: { "対他存在とまなざし": 2, "現象学的存在論": 1 } },
      { t: "相手もまた自由であること", w: { "自由と投企": 2.5 } },
      { t: "関係がどうしても往復運動になること", w: { "対他存在とまなざし": 2, "実存的精神分析と価値": 1 } }
    ]},
    { q: "意識について考えるとき、どこから入りますか。", opts: [
      { t: "つねに何かについての意識である、という点から", w: { "現象学的存在論": 3 } },
      { t: "自分と一致しない、という点から", w: { "即自と対自": 3 } },
      { t: "反省する前から自覚がある、という点から", w: { "現象学的存在論": 2.5 } },
      { t: "無意識を立てずに済むか、という点から", w: { "実存的精神分析と価値": 2.5 } }
    ]},
    { q: "過去との付き合い方について、近いのは？", opts: [
      { t: "変えられないが、意味は今が決める", w: { "時間性と事実性": 3 } },
      { t: "過去を理由にするのは逃げだと思う", w: { "不安と自己欺瞞": 2.5 } },
      { t: "過去も含めて自分を選び直したい", w: { "自由と投企": 2.5 } },
      { t: "過去は他人が私を固定する材料になる", w: { "対他存在とまなざし": 2 } }
    ]},
    { q: "欲望についてどう感じますか。", opts: [
      { t: "満たされないこと自体が構造だと思う", w: { "即自と対自": 3 } },
      { t: "何を求めているかに本人の根本の選択が出る", w: { "実存的精神分析と価値": 3 } },
      { t: "他人がほしがるからほしくなる面がある", w: { "対他存在とまなざし": 2 } },
      { t: "求める先が到達不能だから苦しい", w: { "実存的精神分析と価値": 2, "無と無化": 1 } }
    ]},
    { q: "行為の説明として、納得しやすいのは？", opts: [
      { t: "本人の根源的な選択から読み解く", w: { "実存的精神分析と価値": 3 } },
      { t: "置かれた状況の構造から説明する", w: { "自由と投企": 2.5 } },
      { t: "他者との関係の力学から説明する", w: { "対他存在とまなざし": 2.5 } },
      { t: "自分に対する嘘という観点から説明する", w: { "不安と自己欺瞞": 2.5 } }
    ]},
    { q: "「物」と「意識」の違いをどう言いたいですか。", opts: [
      { t: "物はそれがあるところのものだが、意識はそうではない", w: { "即自と対自": 3 } },
      { t: "意識だけが世界に否定をもたらす", w: { "無と無化": 3 } },
      { t: "意識は時間の三つの相として自分の外へ出る", w: { "時間性と事実性": 2.5 } },
      { t: "意識は根拠なく、ただ現にある", w: { "現象学的存在論": 2.5 } }
    ]},
    { q: "読むとき、どこに惹かれますか。", opts: [
      { t: "厳密な存在論の組み立て", w: { "現象学的存在論": 2.5, "即自と対自": 1.5 } },
      { t: "カフェのボーイや鍵穴のような具体例", w: { "不安と自己欺瞞": 2, "対他存在とまなざし": 2 } },
      { t: "倫理と責任につながる帰結", w: { "自由と投企": 3 } },
      { t: "結論部の挫折の規定", w: { "実存的精神分析と価値": 2.5 } }
    ]}
  ];

  /* ============================== 主題プロファイル ============================== */
  var FIELD_PROFILE = {
    "現象学的存在論": {
      tag: "現れから出発して存在を問う、議論の土台",
      think: "意識を「何かへ向かう働き」として捉え、背後の物自体を立てずに現れの側から記述する。",
      eqs: "toute conscience est conscience de quelque chose · la conscience est un être pour lequel il est dans son être question de son être",
      syms: "phénomène intentionnalité cogito préréflexif contingence",
      near: ["即自と対自", "無と無化"],
      next: "志向性 → 現象の存在 → 前反省的コギトと偶然性"
    },
    "即自と対自": {
      tag: "物のあり方と意識のあり方を分ける、中心の対",
      think: "自己と一致するか否かで存在を二つに分け、その差から欠如・可能・欲望を導く。",
      eqs: "l'en-soi est ce qu'il est · le pour-soi est ce qu'il n'est pas et n'est pas ce qu'il est · le pour-soi est un manque d'être",
      syms: "en-soi pour-soi manque possible décompression d'être",
      near: ["無と無化", "時間性と事実性"],
      next: "二つの存在の規定 → 欠如と可能 → 欲望と価値"
    },
    "無と無化": {
      tag: "否定がどこから世界に入るのかを扱う主題",
      think: "無を実体としてではなく、対自が開く裂け目として位置づける。",
      eqs: "le néant hante l'être · l'homme est l'être par qui le néant vient au monde",
      syms: "néant néantisation négatité absence question",
      near: ["即自と対自", "自由と投企"],
      next: "問いと否定 → 不在の経験 → 無化と自由のつながり"
    },
    "自由と投企": {
      tag: "選択と責任を存在論から導く主題",
      think: "自由を能力ではなく構造として捉え、状況のうちでの行使として描く。",
      eqs: "nous sommes condamnés à être libres · nous sommes des libertés en situation · la liberté n'a pas d'essence",
      syms: "liberté projet choix originel situation coefficient d'adversité responsabilité",
      near: ["不安と自己欺瞞", "時間性と事実性"],
      next: "自由と無化 → 状況と逆行率 → 責任と言い訳の否定"
    },
    "不安と自己欺瞞": {
      tag: "自由から目をそらす仕組みを扱う主題",
      think: "恐れと不安を区別し、自分に対する嘘がどう成り立つかを一つの意識の内部で説明する。",
      eqs: "l'angoisse est la conscience de ma liberté · la mauvaise foi est un mensonge à soi-même · le garçon de café joue à être garçon de café",
      syms: "angoisse vertige mauvaise foi sincérité garçon de café",
      near: ["自由と投企", "実存的精神分析と価値"],
      next: "恐れと不安の区別 → 自己欺瞞の構造 → 誠実もまた自己欺瞞"
    },
    "対他存在とまなざし": {
      tag: "他者の存在が与えられる場面を扱う主題",
      think: "他者を推論ではなく、見られる経験のうちで与えられるものとして記述する。",
      eqs: "la honte est honte de soi devant autrui · autrui est le médiateur indispensable entre moi et moi-même · le regard d'autrui me fige en objet",
      syms: "autrui le regard être-pour-autrui honte corps conflit",
      near: ["不安と自己欺瞞", "即自と対自"],
      next: "まなざしと恥 → 対他存在 → 身体の二重性と葛藤"
    },
    "時間性と事実性": {
      tag: "与えられた条件と、時間のうちでのあり方を扱う主題",
      think: "過去・現在・未来を並ぶ瞬間ではなく、対自の一つの構造として捉える。",
      eqs: "le pour-soi est son passé sur le mode de ne pas l'être · la facticité et la transcendance sont les deux faces du pour-soi",
      syms: "facticité transcendance temporalité ek-stases passé",
      near: ["自由と投企", "即自と対自"],
      next: "事実性と超越 → 三つの脱自 → 過去の意味づけ"
    },
    "実存的精神分析と価値": {
      tag: "行為の読解と、人間が目指すものを扱う主題",
      think: "無意識を立てずに根源的選択から行為を解読し、価値を到達不能な総合として位置づける。",
      eqs: "la valeur est l'en-soi-pour-soi manqué · l'homme est une passion inutile · la psychanalyse existentielle rejette l'hypothèse de l'inconscient",
      syms: "psychanalyse existentielle valeur en-soi-pour-soi passion inutile",
      near: ["自由と投企", "即自と対自"],
      next: "無意識の批判 → 根源的選択の解読 → 価値と挫折"
    }
  };

  var API = { FIELDS: FIELDS, SYMBOLS: SYMBOLS, CTX: CTX, EQUATIONS: EQUATIONS,
              ASSOC: ASSOC, TERMS: TERMS, APTITUDE: APTITUDE, FIELD_PROFILE: FIELD_PROFILE,
              /* TERMS の en はフランス語の原語。設問文で言語名に使う */
              termLang: "フランス語",
              LABELS: {
                p1: "第一次検査 — 概念の把握",
                p2: "第二次検査 — 命題の意味",
                symMean: "『存在と無』のこの語は何を指しますか。",
                symField: "この語(%ja%)が中心的に論じられるのは、どの主題ですか。",
                ctx: "<b>%field%</b> の文脈でこの語が現れたとき、最も適切な読み方はどれですか。",
                eqMean: "この命題は何を主張していますか。",
                eqName: "この命題の呼び名はどれですか。",
                assoc: "この日常の経験に対応する『存在と無』の命題はどれですか。",
                assocRev: "この命題のもとになっている、日常の経験はどれですか。",
                flashSym: "いま一瞬だけ表示された語は、次のどれですか。",
                flashTerm: "いま一瞬だけ表示された『存在と無』の用語は、次のどれですか。",
                flashTermMean: "いま表示された用語のうち 1 つの説明が下にあります。正しいものはどれですか。",
                flashEq: "いま<b>バラバラに散らして</b>表示されたのは、どの命題の断片ですか。",
                kindSym: "概念の意味", kindSymField: "概念の主題", kindCtx: "多義的な語",
                kindEqMean: "命題の意味", kindEqName: "命題の同定",
                kindAssoc: "連想(日常の経験→命題)", kindAssocRev: "連想(命題→日常の経験)",
                kindFlashSym: "瞬読(原語の概念)", kindFlashEq: "瞬読(命題バラバラ)"
              } };
  if (typeof module !== "undefined" && module.exports) module.exports = API;
  root.SartreBank = API;
})(typeof globalThis !== "undefined" ? globalThis : this);
