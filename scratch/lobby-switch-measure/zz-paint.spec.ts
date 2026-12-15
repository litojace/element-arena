import { expect, test } from "@playwright/test";
import { openLobby } from "./helpers";
test.use({ viewport: { width: 3440, height: 1440 } });
test("paint area per frame", async ({ page, browser }) => {
  test.setTimeout(300_000);
  await openLobby(page);
  await expect(page.locator("#lobby-fighter-art")).toHaveClass(/is-ready/, { timeout: 60_000 });
  if (process.env.DENSTILL) await page.evaluate(() => document.getElementById("lobby-den")!.classList.add("is-still"));
  if (process.env.CSS) await page.addStyleTag({ content: process.env.CSS });
  if (process.env.RIGOFF) await page.evaluate(() => document.querySelectorAll("canvas").forEach((c) => ((c as HTMLElement).style.visibility = "hidden")));
  await page.waitForTimeout(2000);
  await browser.startTracing(page, { categories: ["devtools.timeline", "disabled-by-default-devtools.timeline"] });
  await page.waitForTimeout(3000);
  const ev = JSON.parse((await browser.stopTracing()).toString()).traceEvents;
  const frames = ev.filter((e: any) => e.name === "BeginMainThreadFrame" || e.name === "BeginFrame").length;
  const paints = ev.filter((e: any) => e.name === "Paint" && e.ph === "X");
  const area = paints.reduce((a: number, e: any) => { const q = e.args?.data?.clip; if (!q) return a; const xs = [q[0], q[2], q[4], q[6]], ys = [q[1], q[3], q[5], q[7]]; return a + (Math.max(...xs) - Math.min(...xs)) * (Math.max(...ys) - Math.min(...ys)); }, 0);
  const byLayer: Record<string, number> = {}; for (const e of paints) { const n = String(e.args?.data?.nodeName ?? e.args?.data?.layerId ?? "?").slice(0, 40); byLayer[n] = (byLayer[n] ?? 0) + 1; }
  const commits = ev.filter((e: any) => e.name === "Commit" && e.ph === "X");
  console.log("PAINT " + JSON.stringify({ den: process.env.DENSTILL ? "still" : "moving", css: process.env.CSS ?? "", rig: !process.env.RIGOFF, paintsPerSec: Math.round(paints.length / 3), mpxPerSec: +(area / 3 / 1e6).toFixed(1), paintMsPerSec: Math.round(paints.reduce((a: number, e: any) => a + e.dur, 0) / 3000), commitMsPerSec: Math.round(commits.reduce((a: number, e: any) => a + e.dur, 0) / 3000), commitsPerSec: Math.round(commits.length / 3), topNodes: Object.entries(byLayer).sort((a, b) => b[1] - a[1]).slice(0, 4) }));
});
