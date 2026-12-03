# vendor/ — ほかのブランチから、そのまま置いたもの

| ファイル | 元 | 版 |
|:--|:--|:--|
| `unknown_prior_engine.js` | ブランチ `ccr-83ad3405-q0v6wr` (コミット `ef2e87f2`) の `bada_claude/engine.js` | 1.2.0 |

未知事前エンジン (命題を想像し、厳密な計算で 証明 / 反証 / 不明 を決める検証器) の最新版です。元の Ruby 版は `bada_ruby/lib/bada/prover/` にあります。

- 中身は 1 バイトも変えていません (git の blob は `bfcc641c`)。元のテスト (`bada_claude/tools/engine-test.js`、138 件) がこのファイルで通ることを確かめました。
- 元のブランチではこのファイルが `bada_claude/` にありますが、このブランチの `bada_claude/` は別のアプリ (Bada で書いた対話パイプライン) なので、ここに置いています。
- ファイルは自分を `BadaClaude` という名前で登録します。BadaMostik では `tools/build.js` が関数で包み、`BadaUnknownPrior` という名前で使います。
- 更新するときは、元のブランチの新しい `bada_claude/engine.js` で置き換えて、`node bada_mostik/tools/build.js` と `node bada_mostik/tools/test.js` を実行します。
