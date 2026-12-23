import { expect, test, type Page } from "@playwright/test";
import { openPlaza, snap } from "./helpers";

/*
 * Fighters in the Plaza turn with how they walk (plaza-view.ts, owner,
 * 1 Dec): the back walking up the screen, the side walking across, the
 * face walking down, and the face again a moment after they stop.
 */
const me = (page: Page) =>
  page.evaluate(() => {
    const P = (window as any).__plaza.P;
    return { view: P.view as string, face: P.face as number };
  });
/**
 * Every view (and the way it faced) your fighter showed since the last
 * call, and whether a view's own picture got painted. Recorded each frame
 * in the page: on CI's slow renderer a walk can end at a wall before a
 * poll looks, and the fighter then faces the camera again.
 */
const watchViews = (page: Page) =>
  page.evaluate(() => {
    const w = window as any;
    w.__views = new Set();
    if (w.__viewWatch) return;
    w.__viewWatch = true;
    const look = () => {
      const P = w.__plaza.P;
      w.__views.add(`${P.view}:${P.face}`);
      requestAnimationFrame(look);
    };
    look();
  });
const seen = (page: Page, view: string) =>
  page.evaluate((view) => {
    const w = window as any,
      P = w.__plaza.P;
    return {
      views: [...w.__views] as string[],
      // The view's own picture, not the front's (kept once painted).
      painted:
        view === "down" ? !!P.img?.sprite : !!P.img?.views?.get(view)?.sprite,
    };
  }, view);

async function walk(page: Page, key: string, view: string, face?: number) {
  await watchViews(page);
  await page.keyboard.down(key);
  await expect
    .poll(
      async () => {
        const s = await seen(page, view);
        return (
          s.painted &&
          s.views.some((v) =>
            face == null ? v.startsWith(`${view}:`) : v === `${view}:${face}`,
          )
        );
      },
      { timeout: 30_000 },
    )
    .toBe(true);
}

for (const size of [
  { width: 667, height: 375 },
  { width: 844, height: 390 },
  { width: 1440, height: 900 },
]) {
  test(`walking turns your fighter: back, side, face (${size.width}x${size.height})`, async ({
    page,
  }, info) => {
    await page.setViewportSize(size);
    const errors = await openPlaza(page);
    const layer = page.locator(".plaza-layer");
    await layer.focus();
    // Standing: the front, as before.
    expect((await me(page)).view).toBe("down");

    // Up the open path south of the fountain (walking into it stops you).
    await page.evaluate(() => (window as any).__plazaPosition(1350, 1560));
    await expect
      .poll(() => page.evaluate(() => Math.round((window as any).__plaza.P.y)))
      .toBeGreaterThan(1500);
    await walk(page, "w", "up");
    await snap(page, info, `plaza-turn-up-${size.width}`);
    await page.keyboard.up("w");

    // Across to the right: the side view, mirrored by face (> 0 right).
    await walk(page, "d", "left", 1);
    await snap(page, info, `plaza-turn-right-${size.width}`);
    await page.keyboard.up("d");

    await walk(page, "a", "left", -1);
    await snap(page, info, `plaza-turn-left-${size.width}`);
    await page.keyboard.up("a");

    // Stopped: back to the camera within a moment.
    await expect.poll(async () => (await me(page)).view).toBe("down");
    await snap(page, info, `plaza-turn-still-${size.width}`);
    expect(errors).toEqual([]);
  });
}

test("others turn as they walk too", async ({ page }, info) => {
  await page.setViewportSize({ width: 844, height: 390 });
  const errors = await openPlaza(page);
  await page.evaluate(() => {
    const w = window as any;
    // You stand by the path south of the fountain; Rin walks up it, over
    // and over (the open path: walking into the fountain stops them, and
    // CI's slow renderer can take a while to paint their back).
    w.__plazaPosition(1270, 1330);
    w.__plazaWorld.join("other", "acct-other", {
      name: "Rin",
      level: 7,
      character: "tidefin",
      skin: null,
    });
    const rin = w.__plazaWorld.bodyOf("other");
    Object.assign(rin, { x: 1350, y: 1520 });
    w.__walk = setInterval(() => {
      rin.y -= 3;
      if (rin.y < 1180) rin.y = 1520;
    }, 16);
  });
  const rin = () =>
    page.evaluate(() => {
      const b = [...(window as any).__plaza.others.values()].find(
        (o: any) => o.name === "Rin",
      );
      return b
        ? { view: b.view, painted: !!b.img?.views?.get("up")?.sprite }
        : null;
    });
  // Their back gets painted (only a body shown from behind asks for it),
  // and shows while they walk up.
  await expect
    .poll(async () => (await rin())?.painted, { timeout: 30_000 })
    .toBe(true);
  await expect
    .poll(async () => (await rin())?.view, { timeout: 15_000 })
    .toBe("up");
  await snap(page, info, "plaza-turn-other-up");
  // Stopped: their face again.
  await page.evaluate(() => clearInterval((window as any).__walk));
  await expect.poll(async () => (await rin())?.view).toBe("down");
  expect(errors).toEqual([]);
});
