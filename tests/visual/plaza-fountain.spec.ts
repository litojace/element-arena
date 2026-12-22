import { expect, test } from "@playwright/test";
import { openPlaza } from "./helpers";

/*
 * The wishing fountain (owner, 6 Dec): water that flows and sprays, a cut
 * gem that turns in 3D. Shots at the small phones and a desktop, and a strip
 * of frames of the water and the gem (FOUNTAIN_OUT=<folder> saves them).
 */
const OUT = process.env.FOUNTAIN_OUT;
const F = { x: 1350, y: 892 };
const SIZES = [
  { name: "667", width: 667, height: 375 },
  { name: "844", width: 844, height: 390 },
  { name: "1280", width: 1280, height: 720 },
  // Low graphics: the water still flows, with fewer streams and no spray.
  { name: "844-low", width: 844, height: 390, low: true },
  // Reduce motion: one calm, still moment.
  { name: "844-reduced", width: 844, height: 390, reduced: true },
] as const;

for (const size of SIZES)
  test(`the fountain at ${size.name}`, async ({ browser }) => {
    test.setTimeout(120_000);
    const ctx = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      deviceScaleFactor: size.name === "667" ? 2 : 1,
      hasTouch: size.name !== "1280",
      reducedMotion: "reduced" in size ? "reduce" : "no-preference",
    });
    const page = await ctx.newPage();
    if ("low" in size)
      await page.addInitScript(() =>
        localStorage.setItem("ea-graphics", "low"),
      );
    const errors = await openPlaza(page);
    await page.evaluate(() => (window as any).__plazaPosition(1525, 860));
    // The townsfolk wander: park them in a far corner.
    await page.evaluate(() => {
      const c = (window as any).__plazaWorld.copies.get(1);
      for (const f of c.folk) Object.assign(f.body, { x: 2650, y: 150 });
    });
    await page.waitForTimeout(2500);
    if (OUT)
      await page.screenshot({ path: `${OUT}/fountain-${size.name}.png` });
    // The fountain from the gem down to the basin's foot, on the screen.
    const box = await page.evaluate(({ x, y }) => {
      const p = (window as any).__plaza,
        a = p.worldClient(x - 150, y - 235),
        b = p.worldClient(x + 150, y + 110);
      return {
        x: a.x,
        y: Math.max(0, a.y),
        width: b.x - a.x,
        height: b.y - Math.max(0, a.y),
      };
    }, F);
    expect(box.width).toBeGreaterThan(100);
    if (OUT && size.name !== "1280" && !("low" in size))
      for (let i = 0; i < 6; i++) {
        await page.evaluate(() => {
          const c = (window as any).__plazaWorld.copies.get(1);
          for (const f of c.folk) Object.assign(f.body, { x: 2650, y: 150 });
        });
        await page.screenshot({
          path: `${OUT}/strip-${size.name}-${i}.png`,
          clip: box,
        });
        await page.waitForTimeout(140);
      }
    expect(errors).toEqual([]);
    await ctx.close();
  });
