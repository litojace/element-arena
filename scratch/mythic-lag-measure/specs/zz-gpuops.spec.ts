import { expect, test } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { openLobby, openPlaza } from "./helpers";
import { shopServer } from "./shop-server";

const E = process.env;
const VP =
  E.VP === "pc"
    ? { viewport: { width: 3440, height: 1440 }, deviceScaleFactor: 1 }
    : E.VP === "phone1"
      ? { viewport: { width: 844, height: 390 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true }
      : { viewport: { width: 844, height: 390 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true };
test.use({
  ...VP,
  launchOptions: {
    args: ["--use-vulkan=swiftshader", "--enable-features=Vulkan", "--use-angle=vulkan", "--ignore-gpu-blocklist", "--enable-gpu-rasterization", "--disable-vulkan-fallback-to-gl-for-testing"],
    executablePath: E.PW_CHROMIUM,
  },
});
test("gpu ops", async ({ page, browser }) => {
  test.setTimeout(600_000);
  const off = Object.fromEntries((E.OFF ?? "").split(",").filter(Boolean).map((k) => [k, true]));
  await page.addInitScript((o) => ((globalThis as any).__off = o), off);
  const skin = E.SKIN ?? "voltkit-goldmend";
  const champ = skin.split("-")[0];
  const pet = E.NOPET ? {} : { pets: { pets: { quillpup: { adopted: true, trialUsed: true, powerUntil: null } }, skins: ["pet-quillpup-voidhowler"], active: "quillpup", wearing: { quillpup: "pet-quillpup-voidhowler" } } };
  await shopServer(page, { looks: E.NOSKIN ? {} : { [champ]: { skin, stage: 3 } }, ...pet } as any);
  if (E.SCENE === "plaza") await openPlaza(page);
  else {
    await openLobby(page);
    await expect(page.locator("#lobby-fighter-art")).toHaveClass(/is-ready/, { timeout: 120_000 });
  }
  await page.waitForTimeout(4000);
  if (E.DENHIDE) await page.evaluate(() => { const d = document.getElementById("lobby-den") as HTMLElement | null; if (d) d.style.display = "none"; });
  await browser.startTracing(page, { categories: ["gpu", "viz", "cc", "skia", "skia.gpu", "disabled-by-default-skia.gpu", "disabled-by-default-skia", "disabled-by-default-gpu.service", "toplevel"] });
  const frames = Number(E.FRAMES ?? 40);
  await page.evaluate(async (n) => { let i = 0; await new Promise<void>((r) => { const tick = () => (++i < n ? requestAnimationFrame(tick) : r()); requestAnimationFrame(tick); }); }, frames);
  const tr = JSON.parse((await browser.stopTracing()).toString()).traceEvents as any[];
  if (E.TRACE) writeFileSync(E.TRACE, JSON.stringify(tr));
  const by: Record<string, { n: number; ms: number }> = {};
  for (const e of tr) {
    if (e.ph !== "X" && e.ph !== "B" && e.ph !== "I" && e.ph !== "i") continue;
    const k = `${e.cat}|${e.name}`;
    by[k] ??= { n: 0, ms: 0 };
    by[k].n++;
    by[k].ms += (e.dur ?? 0) / 1000;
  }
  const top = Object.entries(by).filter(([k]) => /skia|gpu/i.test(k)).sort((a, b) => b[1].ms - a[1].ms || b[1].n - a[1].n).slice(0, 60);
  console.log("GPUOPS " + JSON.stringify({ off: E.OFF ?? "", frames, top: top.map(([k, v]) => `${k} n/f=${(v.n / frames).toFixed(1)} ms/f=${(v.ms / frames).toFixed(2)}`) }, null, 1));
});
