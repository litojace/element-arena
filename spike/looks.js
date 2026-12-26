// Throwaway: three directions for the ultimate's name. window.__ultLook(kind,text,champ,color)
(() => {
const INK="#14110f", CREAM="#f4ead5";
const mix=(a,b,t)=>{const p=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));const A=p(a),B=p(b);return "#"+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,"0")).join("")};
// The same hue, deeper (HSL), so a shaded side stays its colour instead of going grey.
const deep=(h,k,hue=0)=>{let [r,g,b]=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);const M=Math.max(r,g,b),m=Math.min(r,g,b),d=M-m;let L=(M+m)/2,S=d?d/(1-Math.abs(2*L-1)):0,H=!d?0:M===r?((g-b)/d+6)%6:M===g?(b-r)/d+2:(r-g)/d+4;H=(H*60+hue+360)%360;L*=k;S=Math.min(S,.72);const f=n=>{const q=(n+H/30)%12;return Math.round(255*(L-S*Math.min(L,1-L)*Math.max(-1,Math.min(q-3,9-q,1)))).toString(16).padStart(2,"0")};return"#"+f(0)+f(8)+f(4)};
const KIND={voltkit:"bolt",coilemur:"bolt",cindrake:"flame",pyranda:"flame",tidefin:"wave",glacelle:"frost",auralynx:"crystal",halcyra:"crystal",lumoth:"ray",sunbara:"ray",mystowl:"swirl",astrabun:"swirl",terradon:"rock",wombolder:"rock",duskveil:"wisp",shadopus:"wisp",pangrove:"leaf",mossloth:"leaf"};
// The line where the lit face turns into its shaded, coloured foot: [period, points as dx/dy or curves]
const EDGE={
 flame:[17,(x,y)=>`C${x+3} ${y-1} ${x+3} ${y-9} ${x+7} ${y-13}C${x+7} ${y-7} ${x+11} ${y-8} ${x+11} ${y-3}C${x+13} ${y-4} ${x+13} ${y-7} ${x+14} ${y-8}C${x+15} ${y-4} ${x+17} ${y-3} ${x+17} ${y}`],
 frost:[15,(x,y)=>`L${x+3} ${y-7}L${x+5} ${y-3}L${x+9} ${y-12}L${x+12} ${y-2}L${x+15} ${y}`],
 wisp:[19,(x,y)=>`C${x+5} ${y+1} ${x+8} ${y-3} ${x+6} ${y-8}C${x+12} ${y-7} ${x+13} ${y-1} ${x+19} ${y}`],
 rock:[21,(x,y)=>`L${x+4} ${y-6}L${x+10} ${y-7}L${x+12} ${y-2}L${x+17} ${y-4}L${x+21} ${y}`],
 bolt:[16,(x,y)=>`L${x+7} ${y-9}L${x+7} ${y-3}L${x+16} ${y}`],
 wave:[20,(x,y)=>`C${x+6} ${y} ${x+8} ${y-9} ${x+15} ${y-8}C${x+12} ${y-5} ${x+14} ${y} ${x+20} ${y}`],
};
EDGE.crystal=EDGE.frost;EDGE.ray=EDGE.bolt;EDGE.swirl=EDGE.wave;EDGE.leaf=EDGE.wisp;
const edgePath=(k,w,y,h)=>{const [p,f]=EDGE[k];let d=`M-12 ${y}`;for(let x=-12;x<w+12;x+=p)d+=f(x,y);return d+`L${w+30} ${h}L-12 ${h}Z`};
// Touches: drawn on a 40x44 field, foot at (20,40). o: ink, d: dark, c: colour, l: light
const T={
 flame:(c)=>[["M20 41C8 41 5 31 9 23C10 28 12 29 14 28C10 18 17 11 18 2C26 8 25 15 27 20C29 18 29 15 28 12C35 20 36 41 20 41Z",c.d],["M20 41C11 41 8 34 10 28C12 32 15 32 16 29C14 21 19 16 20 9C25 15 23 20 26 26C28 25 29 23 29 21C32 30 31 41 20 41Z",c.c],["M20 41C14 41 13 36 16 31C17 34 19 33 19 28C24 31 27 41 20 41Z",c.l]],
 frost:(c)=>[["M20 42L11 33L13 12L19 1L26 11L29 33Z",c.d],["M20 42L11 33L13 12L19 1L20 14Z",c.l],["M19 1L26 11L20 14Z",c.c],["M6 42L1 35L4 23L9 20L12 30L11 38Z",c.c],["M6 42L1 35L4 23L6 27Z",c.l],["M33 42L28 36L31 25L36 22L39 32Z",c.d],["M33 42L28 36L31 25L33 29Z",c.c]],
 wisp:(c)=>[["M12 42C3 35 3 22 13 17C20 13 24 9 20 1C31 4 34 14 28 21C34 20 37 16 37 12C42 24 36 32 29 34C32 35 35 35 37 34C32 42 20 45 12 42Z",c.d],["M14 39C7 32 9 23 17 19C24 15 27 11 25 6C30 12 28 18 22 23C28 25 34 22 36 18C36 27 29 31 23 31C20 34 17 38 14 39Z",c.c],["M14 35C11 29 14 24 19 21C22 19 24 17 25 14C26 18 21 22 18 26C16 29 15 32 14 35Z",c.l]],
 rock:(c)=>[["M4 41L2 30L9 18L20 13L32 19L38 32L35 41Z",c.d],["M2 30L9 18L20 13L24 22L14 27L11 36Z",c.l],["M24 22L20 13L32 19L34 27Z",c.c],["M24 22L34 27L38 32L35 41L22 41L14 27Z",c.d],["M14 27L24 22L26 33L18 41L11 36Z",c.c]],
};
const OUT={flame:0,frost:1,wisp:0,rock:1};
const touch=(k,c,s,x,y,rot=0,flip=1,cls="")=>{const ps=(T[k]||T.flame)(c);return `<svg class="tc ${cls}" viewBox="-6 -6 52 56" style="left:${x}px;top:${y}px;width:${52*s}px;height:${56*s}px;margin:${-46*s}px 0 0 ${-26*s}px"><g transform="rotate(${rot} 20 41) translate(${flip<0?40:0} 0) scale(${flip} 1)">${ps.map(p=>`<path d="${p[0]}" fill="${INK}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>`).join("")}${ps.map(p=>`<path d="${p[0]}" fill="${p[1]}"/>`).join("")}</g></svg>`};
const cv=document.createElement("canvas").getContext("2d");
const fam=n=>getComputedStyle(document.documentElement).getPropertyValue(n)||(n.includes("disp")?"Anton":"Archivo");
const width=(t,f,wt,px,ls=0)=>{cv.font=`${wt} ${px}px ${f}`;return cv.measureText(t).width+ls*[...t].length};
const layers=(t,F,k,cls,W,foot=.66)=>{const H=F*1.3;return `<span class="ln ${cls}" style="font-size:${F}px;height:${H}px;line-height:${H}px"><b class="ink">${t}</b><b class="side">${t}</b><b class="face">${t}</b><b class="low" style="clip-path:path('${edgePath(k,W,H*foot,H+4)}')">${t}</b></span>`};
const split=t=>{const w=t.split(" ");if(w.length<2)return[t];if(w.length===2)return w;let b=1,m=1e9;for(let i=1;i<w.length;i++){const d=Math.abs(w.slice(0,i).join(" ").length-w.slice(i).join(" ").length);if(d<=m){m=d;b=i}}return[w.slice(0,b).join(" "),w.slice(b).join(" ")]};
window.__ultLook=(look,name,champ,color)=>{
 const k=KIND[champ]||"flame",c={c:color,d:deep(color,.6,k==="flame"?-8:0),l:k==="flame"?"#ffe08a":mix(color,"#fffbe8",.62)};
 const t=name.toUpperCase(),D=fam("--font-display"),B=fam("--font-body");
 const e=document.createElement("div");e.className=`uc uc-${look}`;
 e.style.cssText=`--c:${c.c};--d:${c.d};--l:${c.l};--low:${mix(color,CREAM,.12)}`;
 let W,h="",reach=26;
 if(look==="A"){const F=46;W=width(t,D,400,F,1)-(t.split(" ").length-1)*5;const H=F*1.3;
  h=touch(k,c,1.0,W-4,H*.42,16,1,"t2")+touch(k,c,.8,5,H*.5,-20,-1,"t1")+layers(t,F,k,"",W)+touch(k,c,.52,W+5,H*.93,14,1,"t3");}
 else if(look==="B"){const [a,b]=split(t);const F2=b?54:50,F1=30;const main=b||a;const W2=width(main,D,400,F2,1),W1=b?width(a,D,400,F1,2):0;W=Math.max(W2,W1+26);
  const H=F2*1.3,y=H*.98+(b?20:-3);
  const blade=`<svg class="bl" style="left:-20px;top:${y-15}px;width:${W+52}px;height:30px" viewBox="0 0 ${W+52} 30"><path d="M4 17L${W*.6} 9L${W+46} 5L${W*.72} 17L16 25Z" fill="${INK}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/><path d="M4 17L${W*.6} 9L${W+46} 5L${W*.72} 17L16 25Z" fill="${c.c}"/><path d="M4 17L${W*.6} 9L${W+46} 5L${W*.66} 12Z" fill="${c.l}"/></svg>`;
  h=blade+touch(k,c,1.05,W+2,b?H*.62:H*.5,18,1,"t2")+(b?layers(a,F1,k,"up",W1,.7):"")+layers(main,F2,k,"big",W2);reach=34;}
 else {const F=33,cs=[...t];let x=0;const ws=cs.map(ch=>width(ch,B,900,F)+(ch===" "?-1:1.5));W=ws.reduce((a,b)=>a+b,0);
  h=touch(k,c,1.0,W/2,8,0,1,"t2")+touch(k,c,.62,-7,F*1.05,-24,-1,"t1")+touch(k,c,.62,W+7,F*1.05,24,1,"t3");
  let back="",front="";cs.forEach((ch,i)=>{const m=x+ws[i]/2,u=(m-W/2)/(W/2);const y=u*u*9-2+(i%2?-1.5:1.5),r=u*7+(i%2?2.5:-2.5);if(ch!==" "){const st=`left:${x}px;top:${y}px;--r:${r}deg;animation-delay:${i*14}ms`;back+=`<i style="${st}" class="bk">${ch}</i>`;front+=`<i style="${st}" class="ft"><u>${ch}</u></i>`}x+=ws[i]});
  h+=back+front;}
 e.innerHTML=`<div class="uc-out"><div class="uc-hit" style="width:${W}px">${h}</div></div>`;
 e.__half=W/2;e.__reach=reach;return e;};
const css=`
.uc{position:absolute;left:0;top:0;z-index:19;pointer-events:none;white-space:nowrap;will-change:transform}
.uc *{box-sizing:border-box}
.uc-out{animation:uc-out 260ms cubic-bezier(.4,0,1,1) 920ms both}
.uc-hit{position:relative;animation:uc-hit 260ms both}
.uc .ln{position:relative;display:block;font-family:var(--font-display);font-weight:400;letter-spacing:1px;word-spacing:-5px;transform:skewX(-9deg)}
.uc .ln b{position:absolute;left:0;top:0;font-weight:400}
.uc .ink{color:#14110f;-webkit-text-stroke:9px #14110f;paint-order:stroke fill;text-shadow:1px 2px 0 #14110f,2px 4px 0 #14110f}
.uc .side{color:var(--d);text-shadow:.5px 1px 0 var(--d),1px 2px 0 var(--d),1.5px 3px 0 var(--d),2px 4px 0 var(--d)}
.uc .face{color:#fbf3e0}.uc .low{color:var(--low)}
.uc .tc,.uc .bl{position:absolute;overflow:visible}
.uc .tc{animation:uc-tc 240ms cubic-bezier(.2,1.5,.5,1) 110ms both;transform-origin:50% 82%}
.uc .t3{animation-delay:170ms}
.uc-A .uc-hit{top:-13px}.uc-B .uc-hit{top:-30px}.uc-C .uc-hit{top:-8px}
.uc-A .uc-out{rotate:-3deg}.uc-B .uc-out{rotate:-4deg}
.uc-B .up{letter-spacing:2px;margin:0 0 -17px -6px;z-index:1}
.uc-B .up .ink{-webkit-text-stroke-width:8px}
.uc .bl{animation:uc-bl 200ms cubic-bezier(.2,.9,.3,1) 60ms both;transform-origin:0 50%}
.uc-C .uc-hit{height:44px;animation:none}
.uc-C i{position:absolute;font:900 33px/40px var(--font-body);font-style:normal;transform:rotate(var(--r));animation:uc-let 280ms cubic-bezier(.3,1.6,.5,1) both}
.uc-C .bk{color:#14110f;-webkit-text-stroke:12px #14110f;paint-order:stroke fill;text-shadow:1px 4px 0 #14110f}
.uc-C .ft{color:var(--c);-webkit-text-stroke:5px var(--c);paint-order:stroke fill;text-shadow:0 3px 0 var(--d)}
.uc-C .ft u{text-decoration:none;color:#fbf3e0}
@keyframes uc-hit{0%{opacity:0;transform:translate(-14px,-10px) scale(1.75)}38%{opacity:1;transform:translate(1px,1px) scale(.93)}68%{transform:scale(1.03)}100%{opacity:1;transform:none}}
@keyframes uc-tc{0%{opacity:0;transform:scale(.2)}100%{opacity:1;transform:none}}
@keyframes uc-bl{0%{opacity:0;transform:scaleX(0)}100%{opacity:1;transform:none}}
@keyframes uc-let{0%{opacity:0;transform:translateY(-22px) rotate(calc(var(--r)*3)) scale(1.5)}100%{opacity:1;transform:rotate(var(--r))}}
@keyframes uc-out{0%{opacity:1;transform:none}100%{opacity:0;transform:translate(14px,-8px)}}`;
const add=()=>{const s=document.createElement("style");s.textContent=css;document.documentElement.append(s)};
document.documentElement?add():addEventListener("DOMContentLoaded",add);
})();
