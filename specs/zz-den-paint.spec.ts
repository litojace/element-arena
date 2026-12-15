// Scratch (not committed): Lobby repaints and frame rate per den, 3440x1440.
import { expect, test } from "@playwright/test";
import { openLobby, skipTour } from "./helpers";
import { writeFileSync } from "node:fs";
const DENS = (process.env.DENS ?? "club,locker,tree,dojo,beach,cabin,roof,space").split(",");
test.use({ viewport: { width: Number(process.env.VW ?? 3440), height: Number(process.env.VH ?? 1440) }, deviceScaleFactor: Number(process.env.DPR ?? 1) });
for (const den of DENS)
  test(`den paint ${den}`, async ({ page, browser }) => {
    test.setTimeout(240_000);
    await skipTour(page);
    await page.addInitScript((d) => { (window as any).__dens = d; }, { den, owned: ["cabin", "roof", "space"] });
    await openLobby(page);
    await expect.poll(() => page.evaluate(() => {
      const b = document.getElementById("lobby-den")!;
      return b.dataset.den + ":" + !!b.querySelector('image[href*="webp"], image[href^="/"], image[href^="data:image/webp"]');
    }), { timeout: 60_000 }).toBe(`${den}:true`);
    await page.waitForTimeout(2500);
    if (process.env.CPU) { const c = await page.context().newCDPSession(page); await c.send("Emulation.setCPUThrottlingRate", { rate: Number(process.env.CPU) }); await page.waitForTimeout(1000); }
    const fpsP = page.evaluate(() => new Promise<number>((done) => { let n = 0; const t0 = performance.now(); const f = () => { n++; if (performance.now() - t0 < 3000) requestAnimationFrame(f); else done(n / ((performance.now() - t0) / 1000)); }; requestAnimationFrame(f); }));
    await browser.startTracing(page, { categories: (process.env.CATS ?? "devtools.timeline,disabled-by-default-devtools.timeline,cc,viz").split(",") });
    if (process.env.RESTART) { await page.evaluate(() => { const b = document.getElementById("lobby-den")!; b.classList.add("is-still"); b.getBoundingClientRect(); b.classList.remove("is-still"); }); }
    const fps = await fpsP;
    const raw = (await browser.stopTracing()).toString(); if (process.env.TRACEOUT) writeFileSync(`${process.env.TRACEOUT}-${den}.json`, raw); const ev = JSON.parse(raw).traceEvents;
    const span = 3;
    const paints = ev.filter((e: any) => e.name === "Paint" && e.ph === "X");
    const raster = ev.filter((e: any) => /RasterTask|TileManager::RunRasterTask/.test(e.name) && e.ph === "X");
    const main = ev.filter((e: any) => e.ph === "X" && e.name === "RunTask" && e.tid === ev.find((m: any) => m.name === "thread_name" && m.args?.name === "CrRendererMain")?.tid); const threads: Record<string,string> = {}; for (const m of ev) if (m.name === "thread_name") threads[`${m.pid}:${m.tid}`] = m.args?.name; const busy = (t: string) => Math.round(ev.filter((e: any) => e.ph === "X" && e.name === "RunTask" && threads[`${e.pid}:${e.tid}`] === t).reduce((a: number, e: any) => a + e.dur, 0) / 1000 / span); const commits = ev.filter((e: any) => e.name === "Commit" && e.ph === "X");
    const draws = ev.filter((e: any) => e.name === "DrawFrame" || e.name === "Graphics.Pipeline.DrawAndSwap" ).length;
    const layers = await page.evaluate(() => document.getElementById("lobby-den")!.querySelectorAll(".den-m").length);
    console.log("DENPAINT " + JSON.stringify({ den, rafFps: +fps.toFixed(1), paintsPerSec: Math.round(paints.length / span), paintMsPerSec: Math.round(paints.reduce((a: number, e: any) => a + e.dur, 0) / 1000 / span), rasterTasksPerSec: Math.round(raster.length / span), rasterMsPerSec: Math.round(raster.reduce((a: number, e: any) => a + (e.dur ?? 0), 0) / 1000 / span), commitsPerSec: Math.round(commits.length / span), drawsPerSec: Math.round(draws / span), moving: layers, vizBusyMsPerSec: busy("VizCompositorThread"), gpuBusyMsPerSec: busy("CrGpuMain"), rasterBusyMsPerSec: busy("CompositorTileWorker1") + busy("CompositorTileWorker2"), mainBusyMsPerSec: Math.round(main.reduce((a: number, e: any) => a + e.dur, 0) / 1000 / span) }));
  });
