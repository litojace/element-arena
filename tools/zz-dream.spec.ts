import { expect, test } from "@playwright/test";
import { createRoom, exposeBattleGame, openHub, openPlayPanel, pushUntilBattle } from "./helpers";
const OUT = process.env.OUT!;
const [W, H] = (process.env.SIZE ?? "844x390").split("x").map(Number);
const lang = process.env.LANG_ID ?? "en";
test("its dream", async ({ browser }) => {
  test.setTimeout(240_000);
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, isMobile: W < 1000, hasTouch: W < 1000, reducedMotion: process.env.RM ? "reduce" : "no-preference" });
  const page = await ctx.newPage();
  await page.addInitScript((id) => localStorage.setItem("ea-locale", id), lang);
  await page.addInitScript(() => { localStorage.setItem("ea-perf", "1"); localStorage.setItem("ea-graphics", "high"); });
  await exposeBattleGame(page, "__g");
  const errors = await openHub(page);
  await page.evaluate(() => { const w = window as any; w.__room("raid", { boss: "somnara" }); const reply = w.__reply; w.__reply = (ev: string, d: unknown) => ev === "browse" ? { ok: true } : reply(ev, d); });
  await openPlayPanel(page); await createRoom(page); await pushUntilBattle(page);
  await page.evaluate(async () => { const w = window as any; const { createStoryKeeperDemo } = await import("/story-keeper-demo.ts"); w.__k = createStoryKeeperDemo((w.__raidArena?.serial ?? 0) + 1000, "c4-t8"); w.__k.snapshot(); });
  await page.waitForTimeout(1200);
  const run = (sec: number, at?: any) => page.evaluate(async ([sec, at]: any) => { const k = (window as any).__k; for (let t = 0; t < sec; t += 0.05) { k.step(0.05, at); await new Promise((r) => setTimeout(r, 50)); } }, [sec, at]);
  await page.evaluate(() => { const w = window as any; w.__p = {}; const step = w.__g.loop.callback; w.__g.loop.callback = (t: number, d: number) => { step(t, d); const f = w.__arenaPerf?.fx(); if (f) for (const k of ["glowCover", "softCover", "particles"]) w.__p[k] = Math.max(w.__p[k] ?? 0, f[k]); }; });
  await page.evaluate(async () => { const w = window as any; const m: any = await import("/@fs/home/user/element-arena/apps/client/src/fx-engine.ts"); w.__src = {}; for (const C of Object.values(m) as any[]) if (C?.prototype?.burst) { const b = C.prototype.burst; C.prototype.burst = function (o: any) { const n = this.particles.length; b.call(this, o); const at = new Error().stack!.split("\n").slice(2, 5).map((l) => l.match(/at (\S+).*\/([\w-]+\.ts)[^:]*:(\d+)/)?.slice(1).join(" ")).join(" < "); w.__src[at] = (w.__src[at] ?? 0) + this.particles.length - n; }; } });
  const peak = async (name: string) => console.log("PEAK", name, await page.evaluate(() => { const w = window as any; const s = JSON.stringify(w.__p); const src = Object.entries(w.__src).sort((a: any, b: any) => b[1] - a[1]).slice(0, 6); w.__src = {}; w.__p = {}; return s + " " + JSON.stringify(src); }));
  let n = 0; const shot = async (name: string) => { await peak(name); await page.screenshot({ path: `${OUT}/${String(n++).padStart(2, "0")}-${name}.png` }); };
  await shot("before");
  await page.evaluate(() => (window as any).__k.hold());
  await run(0.5, { x: 800, y: 620 }); await shot("sinking");
  await run(2, { x: 800, y: 620 }); await shot("dream");
  const pads: any = { circle: { x: 500, y: 270 }, star: { x: 1100, y: 270 }, moon: { x: 1100, y: 630 }, wave: { x: 500, y: 630 } };
  const st = () => page.evaluate(() => { const a = (window as any).__k.arena; const v = a.dreamFor("me"); return { runes: v?.runes, step: a.raid.dream?.step, stood: a.raid.dream?.stood?.length, msg: a.raid.message, done: a.raid.story?.done, tries: a.raid.story?.tries }; });
  let s = await st();
  if (process.env.FOLD) {
    const wrong = Object.keys(pads).find((r) => r !== s.runes[0])!;
    await run(0.6, pads[wrong]); await shot("folding"); await run(1.1, { x: 800, y: 620 }); await shot("marble"); await run(1.6, { x: 800, y: 620 }); await shot("again");
    console.log(JSON.stringify(await st())); s = await st();
  }
  for (let i = 0; i < 3; i++) {
    await run(0.3, pads[s.runes[i]]); if (i === 1) await shot("stood");
    for (let j = 0; j < 60 && (await st()).step === i; j++) await run(0.2, pads[s.runes[i]]);
    if (i < 2) await run(0.3, pads[s.runes[i]]);
    await shot(`lit-${i}`); console.log(JSON.stringify(await st()));
  }
  if (process.env.WANE) { for (let i = 0; i < 3; i++) { await run(5, { x: 800, y: 660 }); await shot(`wane-${i}`); } }
  await run(0.25, { x: 800, y: 480 }); await shot("squish");
  await run(0.9, { x: 800, y: 480 }); await shot("waking");
  await run(0.9, { x: 800, y: 560 }); await shot("yawn");
  await run(1.2); await shot("end"); console.log(JSON.stringify(await st()), errors);
  await page.waitForTimeout(1500); await shot("results");
});
