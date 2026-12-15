import { expect, test } from "@playwright/test";
import { openPlaza } from "./helpers";
import { shopServer } from "./shop-server";

/**
 * Scratch check (not committed): in the real Plaza, a pet that stands behind
 * a Goldmend III wearer is not covered by the halo, with the halo's bands
 * drawn live and placed as a picture (ring-bake.ts through halo-mask.ts).
 * OUT=<folder> gets the two crops.
 */
const OUT = process.env.OUT ?? ".";
test.use({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 3 });
test("halo pictures stay off a pet behind its person", async ({ page }) => {
  test.setTimeout(240_000);
  await shopServer(page, {
    looks: { voltkit: { skin: "voltkit-goldmend", stage: 3 } },
  } as never);
  await openPlaza(page);
  await page.evaluate(() => {
    const w = window as any;
    w.__plazaPosition(1260, 1000);
    w.__plazaWorld.updateProfile("local", {
      pet: { species: "quillpup", skin: "pet-quillpup-cometking" },
    });
  });
  await expect
    .poll(() => page.evaluate(() => !!(window as any).__plaza.P.pet?.ready), {
      timeout: 30_000,
    })
    .toBe(true);
  // Hold the pet just behind its person (smaller y: drawn first), up where
  // the halo is.
  await page.evaluate(() => {
    const w = window as any;
    const hold = () => {
      const P = w.__plaza.P;
      if (P.pet) {
        P.pet.x = P.x + (w.__petDx ?? 26);
        P.pet.y = P.y - 6;
      }
      requestAnimationFrame(hold);
    };
    hold();
  });
  const url = await page.evaluate(() =>
    performance
      .getEntriesByType("resource")
      .map((e) => e.name)
      .find((n) => /skins\/ring-bake\.ts/.test(n)),
  );
  expect(url, "the app's ring module").toBeTruthy();
  const info = await page.evaluate(() => {
    const w = window as any;
    const P = w.__plaza.P;
    return {
      order: w.__plaza.drawOrder?.(),
      me: { x: P.x, y: P.y, skin: P.skin ?? P.look },
      pet: { x: P.pet.x, y: P.pet.y },
    };
  });
  console.log("INFO " + JSON.stringify(info));
  const canvas = page.locator("canvas").first();
  for (const pictures of [false, true]) {
    await page.evaluate(
      async ([url, on]) => {
        const m = await import(/* @vite-ignore */ url as string);
        m.setRingPictures(on);
      },
      [url, pictures] as const,
    );
    await page.waitForTimeout(900);
    await page.screenshot({
      path: `${OUT}/plaza-halo-pet-${pictures ? "pictures" : "live"}.png`,
    });
  }
  expect(await canvas.count()).toBeGreaterThan(0);
});
