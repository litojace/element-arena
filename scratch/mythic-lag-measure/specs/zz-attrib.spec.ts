import { expect, test } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { openLobby, openPlaza } from "./helpers";
import { shopServer } from "./shop-server";

/**
 * Per-layer attribution inside ONE page: the `__off` switches are read live
 * each frame, so the variants are measured interleaved (A, B, C, A, B, C…),
 * which takes page-to-page and machine drift out of the comparison.
 * Env: SCENE=lobby|plaza, VP=phone3|phone1|pc, GPU=1, SKIN, VARIANTS (;-separated
 * comma lists, "" = all on), FRAMES per segment, CYCLES, DENHIDE/DENSTILL.
 */
const E = process.env;
const VP =
  E.VP === "pc"
    ? { viewport: { width: 3440, height: 1440 }, deviceScaleFactor: 1 }
    : E.VP === "phone1"
      ? { viewport: { width: 844, height: 390 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true }
      : { viewport: { width: 844, height: 390 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true };
const GPU = ["--use-vulkan=swiftshader", "--enable-features=Vulkan", "--use-angle=vulkan", "--ignore-gpu-blocklist", "--enable-gpu-rasterization", "--disable-vulkan-fallback-to-gl-for-testing"];
test.use({ ...VP, ...(E.GPU ? { launchOptions: { args: GPU, executablePath: E.PW_CHROMIUM } } : {}) });
const NAMES = ["FireAnimationFrame", "Commit", "Paint", "PrePaint", "UpdateLayoutTree", "Layout", "Layerize", "MajorGC", "MinorGC"];
const DEFAULT = ";halo;haloRings;haloOrn;haloLight;gring;motes;lume;particles;skinfx;fighter;pet;petGlow;petMythic;petParticles;fighter,skinfx,particles,lume,pet";
test("attribution", async ({ page, browser }) => {
  test.setTimeout(1_800_000);
  await page.addInitScript(() => ((globalThis as any).__off = {}));
  const skin = E.SKIN ?? "voltkit-goldmend";
  const champ = skin.split("-")[0];
  const pet = E.NOPET ? {} : { pets: { pets: { quillpup: { adopted: true, trialUsed: true, powerUntil: null } }, skins: [E.PETSKIN ?? "pet-quillpup-voidhowler"], active: "quillpup", wearing: { quillpup: E.PETSKIN ?? "pet-quillpup-voidhowler" } } };
  await shopServer(page, { looks: E.NOSKIN || E.PLAIN ? {} : { [champ]: { skin, stage: Number(E.STAGE ?? 3) } }, ...(E.PLAIN ? { cleared: [champ] } : {}), ...pet } as any);
  if (E.SCENE === "plaza") await openPlaza(page);
  else {
    await openLobby(page);
    await expect(page.locator("#lobby-fighter-art")).toHaveClass(/is-ready/, { timeout: 120_000 });
  }
  await page.waitForTimeout(Number(E.SETTLE ?? 4000));
  if (E.DENSTILL) await page.evaluate(() => document.getElementById("lobby-den")?.classList.add("is-still"));
  if (E.DENHIDE) await page.evaluate(() => { const d = document.getElementById("lobby-den") as HTMLElement | null; if (d) d.style.display = "none"; });
  if (E.SHOT) await page.screenshot({ path: E.SHOT });
  const info = await page.evaluate(() => ({
    champion: document.querySelector("#lobby-fighter-art")?.getAttribute("data-preview-champion"),
    canvases: [...document.querySelectorAll("canvas")].filter((c) => (c as HTMLElement).offsetParent !== null).map((c) => `${c.id || c.className.split(" ")[0]}:${c.width}x${c.height}`),
  }));
  (info as any).plaza = await page.evaluate(() => { const P = (window as any).__plaza?.P; return P ? { me: [Math.round(P.x), Math.round(P.y)], pet: P.pet ? [Math.round(P.pet.x), Math.round(P.pet.y)] : null, petBehind: P.pet ? P.pet.y < P.y : null } : null; });
  const bcdp = await browser.newBrowserCDPSession();
  const cpu = async () => {
    const { processInfo } = await bcdp.send("SystemInfo.getProcessInfo");
    const out: Record<string, number> = {};
    for (const p of processInfo) out[p.type] = (out[p.type] ?? 0) + p.cpuTime;
    return out;
  };
  const variants = (E.VARIANTS ?? DEFAULT).split(";");
  const frames = Number(E.FRAMES ?? 90), cycles = Number(E.CYCLES ?? 4);
  type Seg = { v: string; wall: number; cpu0: Record<string, number>; cpu1: Record<string, number> };
  const segs: Seg[] = [];
  await browser.startTracing(page, { categories: ["devtools.timeline", "blink.user_timing"] });
  for (let c = 0; c < cycles; c++)
    // Alternate the order each cycle, so a drift doesn't favour one end.
    for (const v of c % 2 ? [...variants].reverse() : variants) {
      const off = Object.fromEntries(v.split(",").filter(Boolean).map((k) => [k, true]));
      const run = (n: number, mark: string | null) =>
        page.evaluate(async ([n, mark, off]) => {
          (globalThis as any).__off = off;
          for (const r of (globalThis as any).__rasters ?? []) r.source.image = (off as any).svg ? r.svg : r.canvas;
          const t0 = performance.now();
          if (mark) performance.mark(mark + ":a");
          let i = 0;
          await new Promise<void>((r) => { const tick = () => (++i < (n as number) ? requestAnimationFrame(tick) : r()); requestAnimationFrame(tick); });
          if (mark) performance.mark(mark + ":b");
          return performance.now() - t0;
        }, [n, mark, off] as const);
      await run(12, null);
      const cpu0 = await cpu();
      const wall = await run(frames, `seg${segs.length}`);
      segs.push({ v, wall, cpu0, cpu1: await cpu() });
    }
  const tr = JSON.parse((await browser.stopTracing()).toString()).traceEvents as any[];
  if (E.TRACE) writeFileSync(E.TRACE, JSON.stringify(tr));
  const count: Record<string, number> = {};
  for (const e of tr) if (e.name === "FireAnimationFrame") count[`${e.pid}:${e.tid}`] = (count[`${e.pid}:${e.tid}`] ?? 0) + 1;
  const main = Object.entries(count).sort((a, b) => b[1] - a[1])[0]?.[0];
  const marks: Record<string, number> = {};
  for (const e of tr) if (typeof e.name === "string" && /^seg\d+:[ab]$/.test(e.name)) marks[e.name] = e.ts;
  const xs = tr.filter((e) => e.ph === "X" && `${e.pid}:${e.tid}` === main && NAMES.includes(e.name));
  const rows: Record<string, Record<string, number[]>> = {};
  segs.forEach((s, i) => {
    const a = marks[`seg${i}:a`], b = marks[`seg${i}:b`];
    const sum: Record<string, number> = {};
    for (const e of xs) if (e.ts >= a && e.ts < b) sum[e.name] = (sum[e.name] ?? 0) + e.dur / 1000;
    const r = (rows[s.v] ??= {});
    const push = (k: string, val: number) => (r[k] ??= []).push(val / frames);
    push("wall", s.wall);
    push("script", sum.FireAnimationFrame ?? 0);
    push("commit", sum.Commit ?? 0);
    push("paint", (sum.Paint ?? 0) + (sum.PrePaint ?? 0) + (sum.Layerize ?? 0));
    push("style", (sum.UpdateLayoutTree ?? 0) + (sum.Layout ?? 0));
    push("rendererCpu", ((s.cpu1.renderer ?? 0) - (s.cpu0.renderer ?? 0)) * 1000);
    push("gpuCpu", ((s.cpu1.GPU ?? 0) - (s.cpu0.GPU ?? 0)) * 1000);
  });
  const med = (a: number[]) => { const s = [...a].sort((x, y) => x - y); return s.length % 2 ? s[s.length >> 1] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2; };
  const table = Object.fromEntries(Object.entries(rows).map(([v, r]) => [v || "(all on)", Object.fromEntries(Object.entries(r).map(([k, a]) => [k, +med(a).toFixed(2)]))]));
  (info as any).cut = await page.evaluate(() => (globalThis as any).__cutStats ?? null);
  const out = { scene: E.SCENE ?? "lobby", vp: E.VP ?? "phone3", gpu: !!E.GPU, skin: E.PLAIN ? "plain (no skin)" : E.NOSKIN ? "the fake server's default (voltkit-stormcrown II)" : skin, stage: Number(E.STAGE ?? 3), pet: !E.NOPET, den: E.DENHIDE ? "hidden" : E.DENSTILL ? "still" : "moving", frames, cycles, info, msPerFrame: table };
  console.log("ATTRIB " + JSON.stringify(out));
  if (E.OUT) writeFileSync(E.OUT, JSON.stringify(out, null, 1));
});
