/** Temporary: another player arrives in each Mythical, then scores. */
import { test } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { openPlaza } from "../../tests/visual/helpers";

const OUT = resolve(process.env.OUT ?? "mythic-plaza");
test.use({
  viewport: { width: 844, height: 390 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
});
for (const skin of ["voltkit-stormcrown", "voltkit-goldmend"])
  test(`plaza ${skin}`, async ({ page }) => {
    mkdirSync(OUT, { recursive: true });
    await openPlaza(page);
    await page.evaluate(() => (window as any).__plazaPosition(1350, 1800));
    await page.waitForTimeout(2500);
    const shots = async (what: string) => {
      const from = Date.now();
      for (let i = 0; i < 9; i++)
        await page.screenshot({
          path: join(
            OUT,
            `${skin}-${what}-${i}-${((Date.now() - from) / 1000).toFixed(1)}.jpg`,
          ),
          type: "jpeg",
          quality: 90,
          animations: "allow",
        });
    };
    const id = await page.evaluate((skin) => {
      const world = (window as any).__plazaWorld,
        me = world.bodyOf("local"),
        { profile } = world.join("worn-0", "acct-worn-0", {
          name: "Mochi",
          title: null,
          titleColor: null,
          level: 3,
          character: "voltkit",
          skin: { skin, stage: 3 },
          look: {},
        });
      Object.assign(world.bodyOf("worn-0"), { x: me.x + 75, y: me.y });
      return profile.id;
    }, skin);
    await shots("entrance");
    await page.waitForTimeout(3000);
    await page.evaluate(
      (id) =>
        (window as any).__sock.fire("plaza-news", {
          kind: "lap",
          id,
          name: "Mochi",
          seconds: 20,
          ms: 20000,
        }),
      id,
    );
    await shots("victory");
  });
