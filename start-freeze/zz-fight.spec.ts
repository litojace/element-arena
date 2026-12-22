import { test } from "@playwright/test";
import { createRoom, exposeBattleGame, openHub, openPlayPanel, pushUntilBattle } from "./helpers";
import { writeFileSync } from "node:fs";
const GFX = process.env.GFX ?? "low", OUT = process.env.OUTF!;
if (process.env.VK) test.use({ launchOptions: { executablePath: process.env.PW_CHROMIUM, args: ["--headless=new", "--use-angle=vulkan", "--use-vulkan=swiftshader", "--enable-features=Vulkan", "--ignore-gpu-blocklist", "--disable-vulkan-surface", "--enable-gpu-rasterization", "--disable-gpu-shader-disk-cache"] } });
test("start", async ({ browser }) => {
  test.setTimeout(400_000);
  const ctx = await browser.newContext({ viewport: { width: 965, height: 434 }, deviceScaleFactor: 2.8125, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  await page.addInitScript((gfx) => {
    if (gfx) localStorage.setItem("ea-graphics", gfx);
    const w = window as any; w.__gl = []; w.__phase = "load";
    const log = (k: string, d: string) => w.__gl.push([Math.round(performance.now()), w.__phase, k, d]);
    const P = window.WebGLRenderingContext.prototype as any, st = new WeakMap(), seenP = new Set(), tid = new WeakMap(), pid = new WeakMap(); let tn = 0, pn = 0;
    const s = (g: any) => { let x = st.get(g); if (!x) st.set(g, (x = { p: null, b: "", unit: 0, tex: {}, drawn: new WeakSet(), fb: null })); return x; };
    const wrap = (n: string, f: (g: any, a: any[]) => void) => { const o = P[n]; P[n] = function (...a: any[]) { f(this, a); return o.apply(this, a); }; };
    wrap("linkProgram", (g, a) => { pid.set(a[0], ++pn); log("link", `p${pn}`); });
    wrap("useProgram", (g, a) => { s(g).p = a[0]; });
    wrap("blendFunc", (g, a) => { s(g).b = a.join(","); }); wrap("blendFuncSeparate", (g, a) => { s(g).b = a.join(","); }); wrap("blendEquation", (g, a) => { s(g).e = a[0]; });
    wrap("activeTexture", (g, a) => { s(g).unit = a[0] - 33984; });
    wrap("bindTexture", (g, a) => { const x = s(g); x.tex[x.unit] = a[1]; if (a[1] && !tid.has(a[1])) tid.set(a[1], ++tn); });
    wrap("bindFramebuffer", (g, a) => { s(g).fb = a[1]; });
    wrap("texImage2D", (g, a) => { const src = a[a.length - 1], x = s(g); const wd = a.length > 6 ? a[3] : (src?.width ?? 0), h = a.length > 6 ? a[4] : (src?.height ?? 0); const t = x.tex[x.unit]; if (t) { t.__sz = `${wd}x${h}`; } if (wd * h > 4096) log("tex", `t${tid.get(t)} ${wd}x${h} ${src?.constructor?.name ?? "null"}`); });
    wrap("generateMipmap", () => log("mip", ""));
    for (const n of ["drawArrays", "drawElements"]) wrap(n, (g) => { w.__draws = (w.__draws ?? 0) + 1; const x = s(g); const k = `p${pid.get(x.p)}|${x.b}|${x.fb ? "fb" : "screen"}`; if (!seenP.has(k)) { seenP.add(k); log("pipeline", k); } for (const u in x.tex) { const t = x.tex[u]; if (t && !x.drawn.has(t)) { x.drawn.add(t); log("firstbound", `t${tid.get(t)} ${t.__sz ?? "?"}`); } } });
    for (const n of ["getError", "readPixels", "getProgramParameter", "getShaderParameter", "getParameter", "finish", "flush", "createFramebuffer", "checkFramebufferStatus"]) wrap(n, () => log("sync", n));
    const d = Object.getOwnPropertyDescriptor(HTMLCanvasElement.prototype, "width")!; Object.defineProperty(HTMLCanvasElement.prototype, "width", { get: d.get, set(v) { if ((this as any).__isgl) log("resize", `${d.get!.call(this)}->${v}`); d.set!.call(this, v); } });
    const gc = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (this: any, t: string, ...r: any[]) { if (String(t).startsWith("webgl")) this.__isgl = true; return (gc as any).call(this, t, ...r); } as any;
    const cx = CanvasRenderingContext2D.prototype.getImageData; CanvasRenderingContext2D.prototype.getImageData = function (...a: any) { if (a[2] * a[3] > 4) log("readback2d", `${a[2]}x${a[3]}`); return (cx as any).apply(this, a); };
  }, GFX);
  await exposeBattleGame(page, "__g"); await openHub(page);
  await page.evaluate(async () => {
    const w = window as any, m = await import("/rooms.ts" as string);
    w.__room("pvp", { mode: "duel", phase: "briefing" });
    const a = new m.Arena("PVP123", "duel"); a.add("me", "Me", "voltkit"); a.add("them", "Bot", "glacelle"); a.start();
    w.__arena = a; w.__pack = () => m.packSnapshot(a.snapshot()); w.__snap = w.__pack(); w.__phase = "briefing"; w.__m = m;
  });
  await openPlayPanel(page); await createRoom(page); await pushUntilBattle(page);
  await page.evaluate(() => { const w = window as any; w.__brief = setInterval(() => { w.__snap = w.__pack(); w.__push(); }, 33); });
  await page.waitForFunction(() => !document.querySelector(".rv-load.is-loading") && !(document.querySelector("#instructions-ready") as any)?.disabled, null, { timeout: 90000 });
  await page.evaluate(() => { const w = window as any, a = w.__arena, m = w.__m; clearInterval(w.__brief); for (const p of a.players) a.acknowledgeInstructions(p.id); let n = 0; const s = w.__g.scene.getScene("arena");
    w.__emit = (ev: string, d: unknown) => { if (ev === "input") a.enqueue(a.players[0], JSON.parse(JSON.stringify(d))); };
    w.__fr = []; w.__ev = []; w.__mut = []; const f = () => { w.__fr.push([performance.now(), w.__draws, w.__phase]); w.__draws = 0; requestAnimationFrame(f); }; requestAnimationFrame(f);
    const ef = s.effect.bind(s); s.effect = (e: any) => { if (e.kind === "hit" && e.target === "me" && w.__phase === "playing") { w.__ev.push([performance.now(), "hit"]); performance.mark("ev:hit"); } ef(e); };
    let k = 0;
    w.__go = setInterval(() => { const [me, them] = a.players; if (a.phase !== w.__phase) { w.__phase = a.phase; performance.mark("phase:" + a.phase); }
      if (a.phase === "playing") { n++; me.hp = Math.max(me.hp, 200); them.hp = 500; me.cooldowns = me.cooldowns.map((c: number) => c); them.cooldowns = them.cooldowns.map(() => 0);
        const beat = n % 120; if (beat === 20) { const c = k++ % 3; performance.mark("ev:skill"); w.__ev.push([performance.now(), "skill"]); s.actions.skill = c; }
        if (beat === 70) { me.x = 700; me.y = 370; them.x = 800; them.y = 370; me.statuses = []; }
        a.submit(them, { ...m.blankInput(), seq: them.ack + 1, aimX: me.x, aimY: me.y, skill: beat === 75 ? (k % 2 ? 0 : 1) : -1 }); }
      a.tick(); w.__snap = w.__pack(); w.__push(); }, 1000 / 30); });
  await page.waitForFunction(() => (window as any).__phase === "playing", null, { timeout: 60000 }); await page.waitForTimeout(3500);
  await browser.startTracing(page, { path: OUT + ".trace.json", categories: ["cc", "blink", "devtools.timeline", "blink.user_timing", "disabled-by-default-devtools.timeline", "disabled-by-default-devtools.timeline.invalidationTracking", "v8.gc"] });
  await page.waitForTimeout(26000); await browser.stopTracing();
  writeFileSync(OUT, JSON.stringify(await page.evaluate(() => { const w = window as any; clearInterval(w.__go); return { gl: w.__gl, fr: w.__fr, mut: w.__mut, ev: w.__ev }; })));
  await ctx.close();
});
