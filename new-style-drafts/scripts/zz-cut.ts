// Scratch: champions alone on nothing, 2,000 px tall.
import { chromium } from "playwright";
import { ACTS, actor, mirrored, startShot } from "./figures";
import type { Ctx } from "./compose";
const N=2400;
const c={shot:"",width:N,height:N,u:N/100,ipad:false,index:3,count:10} as Ctx;
const W:[string,string,any][]=[
["wombolder-cheer","wombolder",{pose:ACTS.cheer}],["wombolder-stomp","wombolder",{pose:ACTS.stomp,mood:"focus"}],
["tidefin-point","tidefin",{pose:ACTS.point,mood:"focus"}],["lumoth-wave","lumoth",{pose:ACTS.wave}],["mystowl-salute","mystowl",{pose:ACTS.salute}],
["cindrake-reach","cindrake",{pose:ACTS.reach,mood:"focus"}],["glacelle-guard","glacelle",{pose:ACTS.guard,mood:"focus"}],
["terradon-chill","terradon",{pose:ACTS.chill}],["pyranda-listen","pyranda",{pose:mirrored(ACTS.wave),mood:"listening"}],["pyranda-charge","pyranda",{pose:ACTS.charge,mood:"determined"}],
["voltkit-leap","voltkit",{pose:ACTS.leap,mood:"focus"}],["astrabun-hop","astrabun",{pose:ACTS.hop}],["sunbara-cheer","sunbara",{pose:ACTS.cheer}],
["wombolder-back","wombolder",{dir:"up"}],["tidefin-back","tidefin",{dir:"up"}],["pyranda-back","pyranda",{dir:"up"}],["terradon-back","terradon",{dir:"up"}],["voltkit-back","voltkit",{dir:"up"}],["lumoth-back","lumoth",{dir:"up"}],
];
const only=process.argv.slice(3);
const b=await chromium.launch({executablePath:process.env.PW_CHROMIUM}); const p=await b.newPage({viewport:{width:N,height:N}});
for(const [name,id,o] of W){ if(only.length&&!only.includes(name))continue;
 try{ startShot(c); const h=actor(c,id as any,{x:.5,y:.9,h:68,floor:2,...o});
 await p.setContent(`<body style="margin:0;background:transparent"><div style="position:relative;width:${N}px;height:${N}px;overflow:hidden">${h}</div>`);
 await p.screenshot({path:`${process.argv[2]}/${name}.png`,omitBackground:true}); console.log(name);}catch(e){console.log("FAIL",name,String(e).slice(0,200))} }
await b.close();
