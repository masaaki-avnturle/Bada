// 検査用の照合元 (1.3.0 の JavaScript 実装)。アプリには入らない。純 Bada 版の結果をこれと比べる。

"use strict";
/* ===== Ω-Silent Talk の中核 (bada_silent_vim/silenttalk の移植。画面に依存しない) =====
 * 口の画像 (明るい顔の中の暗い部分 = 開いた口) から、縦の開き・横の開き・力を測り、口の形 (viseme) に分ける。
 * 同じ形が続いたら 1 つにまとめ、「閉じ」で区切った並びを辞書で引く。
 * 画像は 1 画素 0〜255 の明るさを行ごとに並べたもの (幅 w・高さ h)。 */
var Silent=(function(){
 var VISEMES=["C","A","I","U","O","E"],SHAPE={C:[0.04,0.15],A:[0.46,0.62],I:[0.18,0.62],O:[0.46,0.30],U:[0.15,0.24],E:[0.28,0.40]},BANDS=["do","re","mi","fa","sol","la","si"];
 var r3=function(x){return Math.round(x*1000)/1000;};
 // 口の形の画像を合成する (暗い楕円。高さ = 縦の開き、幅 = 横の開き)
 function draw(v,w,h){w=w||32;h=h||32;var a=SHAPE[v][0],sp=SHAPE[v][1],cy=h/2,cx=w/2,ry=Math.max(0.5,a*h/2),rx=Math.max(0.5,sp*w/2),px=new Uint8Array(w*h).fill(255);
  for(var r=0;r<h;r++)for(var c=0;c<w;c++){var dy=(r-cy)/ry,dx=(c-cx)/rx;if(dx*dx+dy*dy<=1)px[r*w+c]=40;}return {w:w,h:h,px:px};}
 function features(img,thresh){thresh=thresh===undefined?110:thresh;var w=img.w,h=img.h,minR=h,maxR=-1,minC=w,maxC=-1,dark=0;
  for(var r=0;r<h;r++)for(var c=0;c<w;c++)if(img.px[r*w+c]<thresh){dark++;if(r<minR)minR=r;if(r>maxR)maxR=r;if(c<minC)minC=c;if(c>maxC)maxC=c;}
  if(maxR<0)return {aperture:0,spread:0,energy:0};
  return {aperture:r3((maxR-minR+1)/h),spread:r3((maxC-minC+1)/w),energy:r3(dark/(w*h))};}
 function classify(f){var a=f.aperture,s=f.spread;
  if(f.energy<0.02||(a<0.12&&s<0.20))return "C";
  var tall=a>=0.34,wide=s>=0.45;
  if(tall&&wide)return "A";if(!tall&&wide)return "I";if(tall&&!wide)return "O";if(a<0.22&&!wide)return "U";return "E";}
 // 7 段の共鳴スケール (do〜si)。口の形から決まる表示用の値
 function band(f){var centre=Math.max(0,Math.min(6,f.spread*4+(1-f.aperture)*2)),best=0,bv=-1;
  for(var b=0;b<7;b++){var act=Math.round(Math.max(0,1-Math.abs(b-centre))*(0.2+f.energy)*1e4)/1e4;if(act>bv){bv=act;best=b;}}return best;}
 // 辞書。commands と text は元の silenttalk_lexicon.json と同じ。words は Ω-Telepathy 用に足した 3 つの形の語
 var LEX={commands:{AI:"INSERT",UO:"ESCAPE",AE:"SAVE",UI:"QUIT",OA:"RUN",IO:"UP",UA:"DOWN",OI:"LEFT",EU:"RIGHT",AO:"NEWLINE",IU:"DELETE"},
  text:{EA:"say ",EI:"print ",OE:"hello",IA:"[",IE:"]",AU:"x",OU:"42",EO:" <- ",UE:"\""},
  words:{AIU:"yes ",AIO:"no ",AEO:"help ",UAE:"water ",OIA:"please ",EIA:"thank you "}};
 // 流しながら復号する。push(口の形, 特徴) → 区切りで確定した語 (無ければ null)
 function Decoder(){this.cur=[];this.last=null;}
 Decoder.prototype.push=function(v,f){
  if(v===this.last)return null;this.last=v;
  if(v!=="C"){this.cur.push({v:v,f:f});return null;}
  if(!this.cur.length)return null;
  var word=this.cur.map(function(x){return x.v;}).join(""),n=this.cur.length,avg={aperture:0,spread:0,energy:0};
  this.cur.forEach(function(x){avg.aperture+=x.f.aperture/n;avg.spread+=x.f.spread/n;avg.energy+=x.f.energy/n;});this.cur=[];
  return {visemes:word,command:LEX.commands[word]||null,text:LEX.text[word]||LEX.words[word]||null,band:BANDS[band(avg)]};};
 Decoder.prototype.pending=function(){return this.cur.map(function(x){return x.v;}).join("");};
 function decodeFrames(frames,thresh){var d=new Decoder(),out=[];frames.forEach(function(fr){var f=features(fr,thresh),t=d.push(classify(f),f);if(t)out.push(t);});var t=d.push("C",{aperture:0,spread:0,energy:0});if(t)out.push(t);return out;}
 function synth(word,hold){hold=hold||2;var fr=[draw("C")];word.split("").forEach(function(v){for(var i=0;i<hold;i++)fr.push(draw(v));});fr.push(draw("C"));return fr;}
 return {VISEMES:VISEMES,SHAPE:SHAPE,BANDS:BANDS,LEX:LEX,draw:draw,features:features,classify:classify,band:band,Decoder:Decoder,decodeFrames:decodeFrames,synth:synth};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=Silent;
