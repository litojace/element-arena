import { test } from "@playwright/test";
import { openPlaza } from "./helpers";
const D = process.env.OUT!, V = process.env.V!;
test("reeds", async ({ browser }) => {
  test.setTimeout(400000);
  const vw = Number(process.env.VW ?? 667), vh = Number(process.env.VH ?? 375);
  const page = await browser.newPage({ viewport: { width: vw, height: vh }, deviceScaleFactor: 3, hasTouch: true });
  await page.addInitScript((v) => { (window as any).__REEDS = v; }, V);
  await page.route(/plaza-reeds-.*\.webp/, (r) => r.request().resourceType() === "image" || r.request().resourceType() === "fetch" ? r.abort() : r.continue());
  await openPlaza(page);
  // The painter's own finish on the new drawing, as the shipped picture gets it.
  console.log(await page.evaluate(async (src) => {
    const { GFX } = await import(/* @vite-ignore */ `/@fs${src}hub-art/gfx.ts`);
    const { repaintProp } = await import(/* @vite-ignore */ `/@fs${src}plaza/paint/props.ts`);
    let n = ""; for (const s of [1, 2, 3]) GFX.reeds(s);
    for (const [k, s] of GFX.cached()) if (k.startsWith("reeds:")) { s.c = repaintProp(s, GFX.R); n += k + " " + s.w + ";"; }
    return n;
  }, process.cwd() + "/apps/client/src/"));
  for (const [n, x, y] of [["dock", 1945, 1400], ["south", 1960, 1590]] as const) {
    await page.evaluate(([x, y]) => { const w = window as any; w.__plazaPosition(x, y); w.__plaza.place({ x, y, vx: 0, vy: 0 }); }, [x, y]);
    await page.waitForTimeout(3500);
    if (process.env.NIGHT) await page.evaluate(() => (window as any).__plaza.setTod(0.02)), await page.waitForTimeout(1500);
    await page.screenshot({ path: `${D}-${n}.png` });
  }
});
