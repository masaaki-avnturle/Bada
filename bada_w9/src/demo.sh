#!/bin/bash
# demo.sh — bash から BadaMostik を動かす見本。  bash ~/bada/demo.sh
echo "== 見本の一覧 =="
bada-mostik --list
echo
echo "== 橋を架けて、考えかけの思考を文字なしで渡す =="
bada-mostik ~/bada/mostik.bada > /tmp/mostik.log && echo "成功 ($(wc -l < /tmp/mostik.log) 行を /tmp/mostik.log に保存)"
grep -n "task bv" /tmp/mostik.log
tail -n 1 /tmp/mostik.log
