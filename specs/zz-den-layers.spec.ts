// Scratch (not committed): the compositor's layers over the Lobby den.
import { expect, test } from "@playwright/test";
import { openLobby, skipTour } from "./helpers";
const den = process.env.DEN ?? "club";
test.use({ viewport: { width: 3440, height: 1440 } });
test(`layers ${den}`, async ({ page }) => {
  test.setTimeout(180_000);
  await skipTour(page);
  await page.addInitScript((d) => { (window as any).__dens = d; }, { den, owned: ["cabin", "roof", "space"] });
  await openLobby(page);
  await expect.poll(() => page.evaluate(() => { const b = document.getElementById("lobby-den")!; return b.dataset.den + ":" + !!b.querySelector('image[href*="webp"]'); }), { timeout: 60_000 }).toBe(`${den}:true`);
  await page.waitForTimeout(2000);
  const cdp = await page.context().newCDPSession(page);
  let layers: any[] = [];
  cdp.on("LayerTree.layerTreeDidChange", (e: any) => { if (e.layers) layers = e.layers; });
  await cdp.send("DOM.enable"); await cdp.send("LayerTree.enable");
  await page.waitForTimeout(1500);
  const rows = layers.filter((l) => l.drawsContent).map((l) => ({ w: Math.round(l.width), h: Math.round(l.height), px: Math.round(l.width * l.height), node: l.backendNodeId }));
  rows.sort((a, b) => b.px - a.px);
  const tot = rows.reduce((a, r) => a + r.px, 0);
  const desc: string[] = [];
  for (const r of rows.slice(0, 15)) {
    let d = "";
    if (r.node) { try { const { node } = await cdp.send("DOM.describeNode", { backendNodeId: r.node }); d = `${node.localName}.${(node.attributes ?? []).join(" ").match(/class (\S+(?: \S+)?)/)?.[1] ?? ""}`; } catch { d = "?"; } }
    desc.push(`${r.w}x${r.h} (${(r.px / 1e6).toFixed(2)} Mpx) ${d}`);
  }
  console.log(`LAYERS ${den}: ${rows.length} drawing layers, ${(tot / 1e6).toFixed(1)} Mpx total\n` + desc.join("\n"));
});
