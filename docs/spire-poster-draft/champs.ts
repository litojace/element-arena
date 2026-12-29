import { writeFileSync } from "node:fs";
import { chromium } from "playwright";
import { creatureSvg } from "./apps/client/src/creature-design";
(async()=>{
const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'}); const p=await b.newPage({deviceScaleFactor:2});
const out=process.argv[2];
for (const [id,v] of [["voltkit","up"],["terradon","right"],["pyranda","right"],["coilemur","right"],["voltkit","right"],["sunbara","right"],["wombolder","up"],["glacelle","right"],["tidefin","up"],["pyranda","up"]] as const){
  const s=creatureSvg(id as any,v as any,undefined,"-60 -80 320 330","normal",null as any);
  await p.setContent(`<body style="margin:0;background:transparent"><div id=x style="width:320px;height:330px">${s.replace("<svg",'<svg style="width:320px;height:330px"')}</div>`);
  await p.locator("#x").screenshot({path:`${out}/${id}-${v}.png`,omitBackground:true});
}
await b.close();})();
