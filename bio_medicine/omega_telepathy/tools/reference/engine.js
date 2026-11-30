// 検査用の照合元 (1.3.0 の JavaScript 実装)。アプリには入らない。純 Bada 版の結果をこれと比べる。
"use strict";
/* ===== 未知事前エンジン ===== */
var CFG={inbits:6,layers:3,width:8,outbits:3},CB=6;
var GENOME="a3b77311438a66c00cbbae927e1ca5ea6061348e00fe47f075f2e1bdd444c082000a5287d5b76843d76f21afcfb2af3b6d7c5e325c8600ad63b36df86724dc9f950461b3cd15bf114b60be96a3f7704aa105b5d3e85ba2c72d74c845e3c01e47d0a79a8659a44375b56919af8b4d545bf54243c677820cbce313b79716de80e68ddb055c7804e4294017664276afb05e";
function h2b(h){var n=h.length>>1,b=new Uint8Array(n);for(var i=0;i<n;i++)b[i]=parseInt(h.substr(i*2,2),16);return b;}
var G=h2b(GENOME);
function infer(x){var prev=x&((1<<CFG.inbits)-1),src=CFG.inbits,cur=0;for(var L=0;L<CFG.layers;L++){cur=0;for(var w=0;w<CFG.width;w++){var cl=L*CFG.width+w,p=cl*CB,a=0;for(var k=0;k<4;k++){var se=G[p+k]%Math.max(1,(L===0?CFG.inbits:CFG.width));if(se>=src)se=src?se%src:0;a|=((prev>>se)&1)<<k;}cur|=(((G[p+4]|(G[p+5]<<8))>>a)&1)<<w;}prev=cur;src=CFG.width;}return cur&((1<<CFG.outbits)-1);}
function fnv(s){var h=2166136261>>>0;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}

/* ===== 語彙 (予測用) ===== */
var VOCAB=["the","think","thought","telepathy","brain","signal","intent","hello","help","idea","mind","message","yes","no","please","water","gamma","manifold","omega","apriori","engine","word","world","work","write","read","move","cursor","select","link","neural","future","light","time","open","close","start","stop"];
function predictWords(prefix){prefix=prefix.toLowerCase();if(!prefix)return [];
 var im=(1<<CFG.inbits)-1,om=(1<<CFG.outbits)-1,c=[];
 for(var i=0;i<VOCAB.length;i++){var w=VOCAB[i];if(w.indexOf(prefix)!==0||w===prefix)continue;
  var bias=(infer(fnv(w)&im)&om)/(om||1),score=prefix.length/w.length*2+bias*0.8;c.push({w:w,s:score});}
 c.sort(function(a,b){return b.s-a.s;});return c.slice(0,4);}
function predictLetters(prefix){ // 次に来やすい文字集合(語彙から)
 prefix=prefix.toLowerCase();var set={};for(var i=0;i<VOCAB.length;i++){var w=VOCAB[i];if(w.indexOf(prefix)===0&&w.length>prefix.length)set[w[prefix.length].toUpperCase()]=1;}return set;}

function spikeTrain(word){var x=fnv(word)&63,ch=8,steps=64,grid=[];
 for(var c=0;c<ch;c++){grid.push([]);for(var s=0;s<steps;s++){var y=infer(x);grid[c].push((y>>(c%3))&1?1:((x+s+c)%5===0?1:0));x=((x<<1)^y^(s*7+c))&63;}}return grid;}
function decode(word){var tx=spikeTrain(word),cands=VOCAB.concat([word]),best=null,bs=-1;function corr(a,b){var m=0,t=0;for(var c=0;c<a.length;c++)for(var s=0;s<a[0].length;s++){t++;if(a[c][s]===b[c][s])m++;}return m/t;}for(var i=0;i<cands.length;i++){var sc=corr(tx,spikeTrain(cands[i]));if(sc>bs){bs=sc;best=cands[i];}}return {best:best,score:bs};}
module.exports={infer:infer,fnv:fnv,VOCAB:VOCAB,predictWords:predictWords,predictLetters:predictLetters,spikeTrain:spikeTrain,decode:decode,GENOME:GENOME};
