// A try, not the film: a close photo of the catch, each fighter named by a word.
import { chromium } from "/home/user/council/node_modules/playwright/index.mjs";
import { mkdirSync, writeFileSync } from "node:fs";
import { FONT_FACES } from "/home/user/council/scripts/app-store/fonts";
import { showChecked } from "/home/user/council/scripts/instagram/reel-page";
import { photoAt } from "/home/user/council/scripts/instagram/moment-reels/photo";
const D = "/tmp/claude-0/s/201210275515/scratchpad/try2/";
const word = (s: number) => `font:400 ${s}px/1.18 Anton;text-transform:uppercase;color:#fff8e6;-webkit-text-stroke:${Math.round(s*.16)}px #1b1530;paint-order:stroke fill;text-shadow:0 5px 0 #1b1530;white-space:nowrap;position:absolute`;
const W = 960, H = 1000, Z = 1.17, X = 60, Y = 640; // the photo, and the corner of the frame it shows
const arrow = (d: string) => `<path d="${d}" fill="none" stroke="#1b1530" stroke-width="26" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#fff8e6" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>`;
const html = `<!doctype html><style>${FONT_FACES} :root{font-synthesis:none} body{margin:0;width:1080px;height:1920px;overflow:hidden;position:relative;background:#000}</style>
<img id="play" style="position:absolute;inset:0;width:1080px;height:1920px">
<div id="stop" style="position:absolute;inset:0;display:none"><img src="file://${D}../chk/catch.png" style="position:absolute;inset:0;filter:blur(14px) brightness(.38) saturate(.6);transform:scale(1.05)">
<div id="card" style="position:absolute;left:${(1080-W)/2}px;top:500px;width:${W}px;height:${H}px;box-shadow:0 0 0 24px #fff8e6,0 40px 90px 20px #000a"><div style="position:absolute;inset:0;overflow:hidden"><img src="file://${D}../chk/catch.png" style="position:absolute;transform-origin:0 0;transform:scale(${Z}) translate(${-X}px,${-Y}px)"></div>
<svg id="a1" style="position:absolute;inset:0;overflow:visible" width="${W}" height="${H}">${arrow("M330 905 C 280 925 235 915 200 885 M205 925 L198 883 L240 878")}</svg>
<svg id="a2" style="position:absolute;inset:0;overflow:visible" width="${W}" height="${H}">${arrow("M615 130 C 665 135 705 175 728 238 M682 212 L730 242 L752 190")}</svg>
<div id="w1" style="${word(110)};left:350px;top:830px">Bye!</div><div id="w2" style="${word(110)};left:350px;top:50px">Nope.</div></div></div>
<div id="flash" style="position:absolute;inset:0;background:#fff;opacity:0"></div>`;
const STOP = 60; // frames, 2 s
const seq: { play?: number; stop?: number }[] = [];
for (let n = 27; n < 72; n++) seq.push({ play: n });
for (let n = 0; n < STOP; n++) seq.push({ stop: n });
for (let n = 75; n < 120; n++) seq.push({ play: n });
const from = 45;
const b = await chromium.launch({ executablePath: process.env.PW_CHROMIUM });
const page = await b.newPage({ viewport: { width: 1080, height: 1920 } });
await showChecked(page, D + "try2.html", html, {top:0,bottom:0,left:0,right:0} as never).catch((e: Error) => { console.log("check:", e.message); });
await page.evaluate("globalThis.__name = (f) => f");
const only = process.env.ONLY?.split(",").map(Number);
for (const [f, s] of seq.entries()) {
  if (only && !only.includes(f)) continue;
  const photo = photoAt({ from, to: from + STOP }, f);
  await page.evaluate(async ([s, p, D]) => {
    const el = (i: string) => document.getElementById(i)!;
    el("stop").style.display = s.stop === undefined ? "none" : "";
    el("flash").style.opacity = String(p.flash);
    if (s.play !== undefined) { const i = el("play") as HTMLImageElement; i.src = `file://${D}p${String(s.play).padStart(4, "0")}.jpg`; await i.decode(); }
    else {
      el("card").style.transform = `rotate(${-3 * Math.min(1.3, p.print)}deg) scale(${1 + 0.12 * (p.print - 1)})`;
      el("stop").style.opacity = String(Math.min(1, p.print * 2));
      const k = (at: number) => Math.max(0, Math.min(1, (s.stop! - at) / 4));
      for (const [i, at] of [["w1", 8], ["a1", 8], ["w2", 24], ["a2", 24]] as const) { el(i).style.opacity = String(k(at)); }
    }
  }, [s, photo, D] as const);
  await page.screenshot({ path: `${D}o${String(f).padStart(4, "0")}.png` });
}
await b.close(); console.log(seq.length);
