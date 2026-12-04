import { expect, test } from "@playwright/test";
import { openPlaza, snap } from "./helpers";

/*
 * The play of the day on the Plaza's LED wall (migration 20261202160000):
 * the game server sends the best showing in a match against people over the
 * last day (or, on a quiet day, the week: the play of the week), and the
 * wall takes turns between it and its own screen while no one is on the
 * runway (PLAY_OF_DAY.showMs each).
 */
const BEST = {
  name: "Maximiliano Ferreira",
  character: "voltkit",
  kos: 5,
  dealt: 1500,
  mode: "teams",
  at: "2026-12-02T01:00:00Z",
};
const led = (page: import("@playwright/test").Page) =>
  page.evaluate(() => (window as any).__plaza.led as string);

// The wall gives way to someone on the runway too, and the townsfolk's two
// Runway Models walk it in turns: on CI's slow renderer the wall's turn
// came while one of them was on it, for 40 s (4 Dec). Park them beside the
// stage, off the catwalk, for these tests.
const parkRunwayModels = (page: import("@playwright/test").Page) =>
  page.evaluate(() => {
    const world = (window as any).__plazaWorld;
    const park = () => {
      for (const copy of world.copies.values())
        for (const f of copy.folk)
          if (f.ai === "runway") {
            f.body.x = 1520;
            f.body.y = 690;
            f.wait = 1e9;
          }
    };
    park();
    setInterval(park, 100);
  });

// The wall gives way to an Orb Shower, which runs one minute in every
// fifteen on the real clock (ORB_SHOWER: :00, :15, :30, :45 UTC). A run that
// starts in one waited for the play of the day in vain (CI, 4 Dec, 19:00
// UTC), so every test here starts at a time with no shower near.
test.beforeEach(async ({ page }) => {
  await page.clock.install({ time: new Date("2026-12-04T19:07:00Z") });
});

for (const size of [
  { width: 667, height: 375 },
  { width: 844, height: 390 },
  { width: 1440, height: 900 },
]) {
  test(`the LED wall shows the play of the day (${size.width}x${size.height})`, async ({
    page,
  }, info) => {
    test.setTimeout(90_000);
    await page.setViewportSize(size);
    const errors = await openPlaza(page);
    await parkRunwayModels(page);
    await parkRunwayModels(page);
    // Beside the stage (off the runway), the wall in view.
    await page.evaluate(() => (window as any).__plazaPosition(1100, 400));
    // Nothing sent yet: the wall's own screen only.
    expect(await led(page)).toBe("idle");
    await page.evaluate(
      (best) => (window as any).__sock.fire("plaza-potd", best),
      BEST,
    );
    await expect
      .poll(() => page.evaluate(() => (window as any).__plaza.potd?.name))
      .toBe(BEST.name);
    // Its turn comes within one showing of the wall's own screen.
    await expect.poll(() => led(page), { timeout: 40_000 }).toBe("best");
    await page.waitForTimeout(400);
    await snap(page, info, `plaza-potd-${size.width}`);
    // And the wall's own screen comes back after it.
    await expect.poll(() => led(page), { timeout: 20_000 }).toBe("idle");
    // A null takes it down.
    await page.evaluate(() => (window as any).__sock.fire("plaza-potd", null));
    await expect
      .poll(() => page.evaluate(() => (window as any).__plaza.potd))
      .toBeNull();
    expect(errors).toEqual([]);
  });
}

test("a quiet day shows the play of the week", async ({ page }, info) => {
  test.setTimeout(90_000);
  await page.setViewportSize({ width: 844, height: 390 });
  const errors = await openPlaza(page);
  await parkRunwayModels(page);
  await page.evaluate(() => (window as any).__plazaPosition(1100, 400));
  await page.evaluate(
    (best) => (window as any).__sock.fire("plaza-potd", best),
    { ...BEST, name: "Kai", kos: 3, mode: "duel", span: "week" },
  );
  await expect
    .poll(() => page.evaluate(() => (window as any).__plaza.potd?.span))
    .toBe("week");
  await expect.poll(() => led(page), { timeout: 40_000 }).toBe("best");
  await page.waitForTimeout(400);
  await snap(page, info, "plaza-potd-week-844");
  expect(errors).toEqual([]);
});
