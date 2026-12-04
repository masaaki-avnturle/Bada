Bada w9 — 画面は w9wm、端末は mlterm 風、シェルは bash 互換

  bada-mostik                 文字を介さない機械間交信 (Bada 橋) の対話
  bada-mostik --demo mostik   見本を実行
  bada-mostik bada/mostik.bada
  vim bada/mostik.bada        書き換える (:w で保存、:q で終了)
  bash bada/demo.sh           bash から動かす見本
  bada-gpt                    BadaGPT と話す

企画から製品まで (BadaGPT / BadaClaude) — 要望に書いたものが、そのまま画面になる:
  bada-gpt make 体重を記録してグラフで見たい。BMIも計算したい。3分のタイマーも
  bada-gpt make 「漢字ドリル」クイズ。山の読みは? | やま | かわ ; 川の読みは? | かわ | やま
  bada-gpt make 式: 面積 = 縦 * 横。カウンター: 来客, 電話。メモ帳も
  bada-gpt make 家計簿アプリ。項目: 日付:date, 品目, 金額:number
  bada-claude make 「モスティク」テキストを介さずにコンピューター同士で交信するアプリ。機械 Alice と機械 Bob は3量子ビットで種は 5 と 9。橋は6層。較正は24個、300歩訓練する。考え 110 を Alice から Bob へ渡す
      → 仕組みの説明を読んで、Mostik 型の交信アプリを作る (橋の訓練・橋と文字の比較・
        波束のファイルで別の端末へ・別の窓へ)。文章は「思念波」で渡す: 文字のままでも 0/1 の
        符号のままでもなく、機械の隠れ状態を載せた連続の波形 (音として聞け、WAV で別の端末へ)。
        空中でも渡せる: 受け手が「マイクで聞く」→ 送り手が「スピーカーで流す」(静かな場所で、近くで)。
        説明に 伝言「…」 や 5回ずつ と書けば、その文章と回数になる。書いていない数は標準の値を置いて、そう記録する
  toukou   → 投稿の窓で PDF・論文・ソースコードを選ぶ → 参考文献の棚 (~/bunken、一覧は bunken) に保存
  bada-gpt kaigi BMIを計算して体重を記録したい
      → 棚の資料を読んで「会議」し (読み上げ → 要望との突き合わせ → 検査 → 決定)、資料の式・表の見出し・
        用語の定義・問いと答え・手順・時間・交信の仕組み・ソースコードの式を手がかりにして要望のアプリを作る。
        資料は参考文献になり (plan.md と論文の「参考文献」)、要望の欄には入らない。要望を書かなければ、
        参考文献にあるものだけで組む。会議録は kikaku/<英名>/kaigi.md。
        要望に「探す・調べる」と書くと、資料の全文を言葉で探せる「資料」の部品が入る。PDF の表も読む。
  apikey set KEY → bada-claude aikaigi 要望
        外部の AI が プランナー・企画・予見・エンジニア の役で会議し、エンジニアがアプリを書く。
        書いたあと、実際に読み込んで誤りを拾い、検査の役が読み、エンジニアが直す (2 回まで)。
        発言と経過は kikaku/<英名>/kaigi.md に残る。送信と利用料は 6〜8 回ぶん。
        役は人ではなく AI。予見は推測で、予知ではない。作れないものは作れないと書く。
  apikey set KEY → bada-claude ai 要望
        自分で選んだときだけ、要望と参考文献を外部の AI (api.anthropic.com) に送り、返ってきたアプリを
        一式にする。利用料はキーの持ち主にかかる。動作が要望どおりかは確かめていない。
        PDF は文字が埋め込まれたものだけ読める (スキャンの PDF・Word は読めない)。
  bada-gpt make --parts       使える部品の一覧 (記録 集計 グラフ カレンダー 計算 電卓 タイマー
                              ストップウォッチ カウンター チェックリスト メモ クイズ カード 抽選 説明 橋)
      画面や部品を変える: vim kikaku/<英名>/plan.md の「## 画面: 題」「- 部品: 引数」を
      足す・直す → bada-gpt make kikaku/<英名>
  bada-claude make 「橋の実験」機械どうしが文字なしで交信する
      → ~/kikaku/<英名>/ に アプリ・APK/EXE/Ubuntu のビルド一式・論文
  bada-gpt plan 企画文        企画書だけ作る → vim で直す → bada-gpt make DIR
  open kikaku/kakeibo         作ったアプリを窓で動かす
  open kikaku/kakeibo/paper.html   論文を見る
  zip kikaku/kakeibo          一式を zip で保存する
  bada bada/lang/hello.bada   量子プログラミング言語 Bada
  studio                      Bada 橋工房 (アプリを作るアプリ) を窓で開く
  help                        コマンドの一覧

窓の操作 (w9wm):
  背景を長押し / 右クリック / 右下の ≡ → New, Reshape, Move, Delete, Hide, 仮想画面 一〜四

ここに作ったファイルはこの端末 (アプリ) の中に保存されます。
