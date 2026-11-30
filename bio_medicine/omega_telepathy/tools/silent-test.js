// Ω-Silent Talk の中核 (silent-core) の検査。画面なしで動く。
// 使い方: node tools/silent-test.js
const fs=require("fs"),path=require("path"),cp=require("child_process");
const html=fs.readFileSync(path.join(__dirname,"../www/index.html"),"utf8");
const src=html.match(/<script id="silent-core">([\s\S]*?)<\/script>/)[1];
const m={exports:{}};new Function("module",src)(m);const S=m.exports;
let pass=0,fail=0;const ok=(c,n)=>{c?pass++:(fail++,console.log("✗ "+n));if(c)console.log("✓ "+n);};

// 1) 合成した口の画像が、それぞれ自分の形に分類される
S.VISEMES.forEach(v=>ok(S.classify(S.features(S.draw(v)))===v,"口の形 "+v+" を合成 → "+v+" と分類"));
// 2) 真っ白な画像 (口が見えない) は「閉じ」
ok(S.classify(S.features({w:32,h:32,px:new Uint8Array(1024).fill(255)}))==="C","暗い部分が無ければ「閉じ」");
// 3) 辞書のすべての語が、合成した画像の列から復号できる
const all=Object.assign({},S.LEX.commands,S.LEX.text,S.LEX.words);let bad=[];
Object.keys(all).forEach(w=>{const t=S.decodeFrames(S.synth(w,2));if(t.length!==1||t[0].visemes!==w||(t[0].command||t[0].text)!==all[w])bad.push(w);});
ok(bad.length===0,"辞書の全 "+Object.keys(all).length+" 語が画像の列から復号できる"+(bad.length?" (失敗: "+bad+")":""));
// 4) 辞書の並びに重なりが無い / 同じ形の連続を含まない (連続は 1 つにまとめられるため)
const keys=[].concat(Object.keys(S.LEX.commands),Object.keys(S.LEX.text),Object.keys(S.LEX.words));
ok(new Set(keys).size===keys.length,"辞書の並びに重なりが無い");
ok(keys.every(k=>!/(.)\1/.test(k)&&!/C/.test(k)),"辞書の並びに同じ形の連続や「閉じ」が無い");
// 5) 複数の語・保持の長さ・辞書に無い並び
const fr=[].concat(S.synth("OE",3),S.synth("AO",1),S.synth("AIU",4));
const t=S.decodeFrames(fr);ok(t.length===3&&t[0].text==="hello"&&t[1].command==="NEWLINE"&&t[2].text==="yes ","3 語の列 (hello・改行・yes) を順に復号");
const u=S.decodeFrames(S.synth("AEI",2));ok(u.length===1&&!u[0].text&&!u[0].command,"辞書に無い並びは語にしない");
// 6) 元の Python 実装と結果が一致する (特徴・分類・帯)
const py=`
import sys,json
sys.path.insert(0,${JSON.stringify(path.join(__dirname,"../../../bada_silent_vim"))})
from silenttalk.synth import draw_viseme
from silenttalk.lipfeatures import lip_features,classify_viseme
from silenttalk.scale import dominant_band
out={}
for v in "CAIUOE":
    f=lip_features(draw_viseme(v));out[v]=[list(f) if not hasattr(f,"aperture") else [f.aperture,f.spread,f.energy],classify_viseme(f),dominant_band(f)]
print(json.dumps(out))`;
try{const r=JSON.parse(cp.execFileSync("python3",["-c",py],{encoding:"utf8"}));let same=true,why="";
 S.VISEMES.forEach(v=>{const f=S.features(S.draw(v)),a=r[v];const band=typeof a[2]==="number"?a[2]:S.BANDS.indexOf(a[2]);
  if(Math.abs(f.aperture-a[0][0])>1e-9||Math.abs(f.spread-a[0][1])>1e-9||Math.abs(f.energy-a[0][2])>1e-9||S.classify(f)!==a[1]||S.band(f)!==band){same=false;why+=v+":"+JSON.stringify([f,S.band(f)])+" vs "+JSON.stringify(a)+" ";}});
 ok(same,"Python の silenttalk と特徴・分類・帯が一致"+(why?" ("+why+")":""));
}catch(e){ok(false,"Python との照合を実行できない: "+String(e.message).slice(0,300));}
console.log(pass+" passed, "+fail+" failed");process.exit(fail?1:0);
