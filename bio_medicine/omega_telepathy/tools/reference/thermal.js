// 検査用の照合元 (1.3.0 の JavaScript 実装)。アプリには入らない。純 Bada 版の結果をこれと比べる。

"use strict";
/* ===== 熱ブロック分析器の中核 (画面に依存しない) =====
 * fMRI のブロックデザイン解析と同じ手順を、温度の時系列に当てはめる。
 *   1. 選択肢 k を示している時間帯を 1、それ以外を 0 とする箱形の系列を作る
 *   2. それに、遅れて立ち上がりゆっくり戻る応答の形 (ガンマ関数で表した核) を畳み込む
 *        h(t) = (t/τ)^(a−1) · e^(−t/τ) / (τ · Γ(a))        … fMRI の血行動態応答関数と同じ形の式
 *   3. 温度 = Σ β_k · (選択肢 k の系列) + 基線 + 直線的なずれ + 残差  を最小二乗で解く (一般線形モデル)
 *   4. 応答の遅れ τ は機器によって違うので、いくつか試して残差が最も小さいものを使う
 *   5. 各 β_k の t 値を求め、最大のものが十分大きく、2 番目との差もあるときだけ「選ばれた」と判定する (温度が上がる向きの変化だけ)
 * 判定しているのは「温度の変化が、どの選択肢の時間帯に合っているか」であり、思考の内容ではない。 */
var Thermal=(function(){
 var LG=7,LC=[0.99999999999980993,676.5203681218851,-1259.1392167224028,771.32342877765313,-176.61502916214059,12.507343278686905,-0.13857109526572012,9.9843695780195716e-6,1.5056327351493116e-7];
 function gamma(x){if(x<0.5)return Math.PI/(Math.sin(Math.PI*x)*gamma(1-x));x-=1;var a=LC[0],t=x+LG+0.5;for(var i=1;i<LG+2;i++)a+=LC[i]/(x+i);return Math.sqrt(2*Math.PI)*Math.pow(t,x+0.5)*Math.exp(-t)*a;}
 // 応答の形 (ガンマ核)。頂点は t = (a−1)·τ
 function kernel(dt,a,tau){var n=Math.ceil(8*a*tau/dt),h=[],g=gamma(a);for(var i=0;i<n;i++){var t=i*dt;h.push(Math.pow(t/tau,a-1)*Math.exp(-t/tau)/(tau*g)*dt);}return h;}
 // 提示の予定: [選択肢の番号 (休みは −1), …] を 1 サンプルごとに
 function schedule(nOpt,cycles,blockSec,restSec,dt){var s=[],per=Math.round(blockSec/dt),rest=Math.round(restSec/dt),i,c,k;
  for(i=0;i<rest;i++)s.push(-1);
  for(c=0;c<cycles;c++)for(k=0;k<nOpt;k++){for(i=0;i<per;i++)s.push(k);for(i=0;i<rest;i++)s.push(-1);}
  return s;}
 function regressors(sched,nOpt,h){var out=[],k,i,j;for(k=0;k<nOpt;k++){var r=new Array(sched.length).fill(0);
   for(i=0;i<sched.length;i++)if(sched[i]===k)for(j=0;j<h.length&&i+j<sched.length;j++)r[i+j]+=h[j];out.push(r);}return out;}
 function solve(A,b){var n=b.length,i,j,k,M=A.map(function(r,i){return r.concat([b[i]]);});
  for(i=0;i<n;i++){var p=i;for(j=i+1;j<n;j++)if(Math.abs(M[j][i])>Math.abs(M[p][i]))p=j;if(Math.abs(M[p][i])<1e-12)return null;var t=M[i];M[i]=M[p];M[p]=t;
   for(j=i+1;j<n;j++){var f=M[j][i]/M[i][i];for(k=i;k<=n;k++)M[j][k]-=f*M[i][k];}}
  var x=new Array(n);for(i=n-1;i>=0;i--){var s=M[i][n];for(j=i+1;j<n;j++)s-=M[i][j]*x[j];x[i]=s/M[i][i];}return x;}
 // 一般線形モデルを解く (応答の遅れ τ が決まっているとき)
 function fit(signal,sched,nOpt,dt,a,tau){var h=kernel(dt,a,tau),R=regressors(sched,nOpt,h),n=Math.min(signal.length,sched.length),p=nOpt+2,i,j,k;
  var X=[];for(i=0;i<n;i++){var row=[];for(k=0;k<nOpt;k++)row.push(R[k][i]);row.push(1);row.push(i/n-0.5);X.push(row);}
  var XtX=[],Xty=[];for(j=0;j<p;j++){XtX.push(new Array(p).fill(0));Xty.push(0);}
  for(i=0;i<n;i++)for(j=0;j<p;j++){Xty[j]+=X[i][j]*signal[i];for(k=0;k<p;k++)XtX[j][k]+=X[i][j]*X[i][k];}
  var beta=solve(XtX,Xty);if(!beta)return null;
  var rss=0;for(i=0;i<n;i++){var f=0;for(j=0;j<p;j++)f+=X[i][j]*beta[j];rss+=(signal[i]-f)*(signal[i]-f);}
  var s2=rss/(n-p),t=[];
  for(k=0;k<nOpt;k++){var e=new Array(p).fill(0);e[k]=1;var col=solve(XtX,e);t.push(beta[k]/Math.sqrt(Math.max(1e-18,s2*col[k])));}
  return {beta:beta.slice(0,nOpt),t:t,rss:rss,sigma:Math.sqrt(s2),tau:tau};}
 // 判定する。温度計やカメラによって応答の遅れが違うので、遅れ τ をいくつか試して、残差が最も小さいものを使う。
 // → {beta, t, chosen (−1 = 判定できない), best, second, tau}
 var TAUS=[0.15,0.5,1,1.5,2.5];
 function analyze(signal,sched,nOpt,opt){opt=opt||{};var dt=opt.dt||0.25,n=Math.min(signal.length,sched.length),best=null;
  if(n<nOpt+6)return {chosen:-1,t:[],beta:[],reason:"データが足りません"};
  (opt.tau?[opt.tau]:TAUS).forEach(function(tau){var f=fit(signal,sched,nOpt,dt,opt.a||3,tau);if(f&&(!best||f.rss<best.rss))best=f;});
  if(!best)return {chosen:-1,t:[],beta:[],reason:"解けません (選択肢の時間帯が区別できない)"};
  var t=best.t,order=t.map(function(v,i){return [v,i];}).sort(function(x,y){return y[0]-x[0];});      // 温度が上がる向きの変化だけを数える
  var thr=opt.threshold||6,margin=opt.margin||2.5,ok=order[0][0]>=thr&&(nOpt<2||order[0][0]-order[1][0]>=margin);
  return {beta:best.beta,t:t,tau:best.tau,best:order[0][1],second:nOpt>1?order[1][1]:-1,chosen:ok?order[0][1]:-1,sigma:best.sigma,
          reason:ok?"":(order[0][0]<thr?"どの選択肢にも、はっきりした対応がありません":"上位 2 つの差が小さく、決められません")};}
 // 合成した温度: 基線 + ゆっくりしたずれ + 意図した選択肢の時間帯での応答 + 雑音 (隣どうしが似る)
 function simulate(sched,nOpt,intend,opt){opt=opt||{};var dt=opt.dt||0.25,h=kernel(dt,opt.a||3,opt.tau||1.5),amp=opt.amp===undefined?0.3:opt.amp,noise=opt.noise===undefined?0.05:opt.noise,seed=opt.seed||1,prev=0,out=[];
  var rnd=function(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;},gauss=function(){return Math.sqrt(-2*Math.log(rnd()+1e-12))*Math.cos(2*Math.PI*rnd());};
  var R=intend>=0?regressors(sched,nOpt,h)[intend]:null;
  for(var i=0;i<sched.length;i++){prev=0.6*prev+0.8*noise*gauss();out.push(34+0.2*(i/sched.length)+(R?amp*R[i]:0)+prev);}
  return out;}
 // 選んだ語から文を作る (決まった型)
 var SENTENCES={yes:"Yes, I agree.",no:"No, I do not agree.",help:"Please help me.",water:"I would like some water.",stop:"Please stop.",start:"Please start.",hello:"Hello.",please:"Please."};
 function sentence(word){var w=String(word).toLowerCase();return (SENTENCES[w]||("I want to say: "+w+".")).toUpperCase();}
 return {gamma:gamma,kernel:kernel,schedule:schedule,regressors:regressors,analyze:analyze,simulate:simulate,sentence:sentence};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=Thermal;
