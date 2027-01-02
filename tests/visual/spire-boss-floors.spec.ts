/**
 * Climbing to a boss floor of the Spire (2 Jan 2027: the floor was painted
 * while the stairs below were open, before its arena's pictures had come, and
 * stayed one plain color for the whole fight). Each climb here is a real one,
 * from the floor below, and the floor it ends on is held to the same floor
 * painted from whole pictures.
 */
import { expect, test, type Page } from "@playwright/test";
import { openHub, snap } from "./helpers";
import { climb, courtContext, hookGame } from "./spire-climb";

/** The pictures the modeled arenas and zones are painted from. */
const MODEL_PICTURES = /\/courts\/painted\/[^/]+\.webp/;
const PHONE = {
  viewport: { width: 844, height: 390 },
  isMobile: true,
  hasTouch: true,
};
/** How far apart two paintings of one floor may be, a channel (0 – 255). */
const SAME = 1.5;

const step = (page: Page, seconds: number) =>
  page.evaluate((s) => (window as any).__spireStep(s), seconds);
const climbState = (page: Page) =>
  page.evaluate(() => {
    const { phase, raid } = (window as any).__snap;
    return { phase, floor: raid.spire.floor, cleared: !!raid.spire.clearedAt };
  });
const ground = (page: Page) =>
  page.evaluate(() => {
    const s = (window as any).__spireGame.scene.getScene("arena");
    return {
      floor: s.floor.texture.key as string,
      floors: (s.textures.getTextureKeys() as string[]).filter((key) =>
        key.startsWith("arena-floor-"),
      ),
      waits: [...s.floorPending] as string[],
    };
  });

/** Beat the floor: its stairs open. */
async function beatFloor(page: Page) {
  for (let i = 0; i < 20 && !(await climbState(page)).cleared; i++) {
    await page.evaluate(() => {
      for (const p of (window as any).__spireArena.players)
        if (p.echo) p.hp = 0;
    });
    await step(page, 1.2);
  }
  expect((await climbState(page)).cleared).toBe(true);
}
async function climbTo(page: Page, floor: number) {
  for (let i = 0; i < 12 && (await climbState(page)).floor !== floor; i++)
    await step(page, 1);
  expect((await climbState(page)).floor).toBe(floor);
}
/** Everyone is ready and takes a blessing: the count-in, then the fight. */
async function startFight(page: Page) {
  await page.evaluate(() => {
    const a = (window as any).__spireArena;
    for (const p of a.heroes()) a.acknowledgeInstructions(p.id);
  });
  for (let i = 0; i < 20; i++) {
    if ((await climbState(page)).phase === "playing") return;
    await page.evaluate(() => {
      const a = (window as any).__spireArena,
        { offers } = a.raid.spire;
      for (const id of Object.keys(offers)) a.pickRite(id, offers[id][0]);
    });
    await step(page, 0.5);
  }
  throw new Error("the fight never started after the briefing");
}
/** How far the floor on show is from the same floor painted whole. */
const offItsPictures = (page: Page) =>
  page.evaluate(async () => {
    const w = window as any,
      { texture } = w.__spireGame.scene.getScene("arena").floor;
    const size = { width: 800, height: 450 };
    const whole = Object.assign(document.createElement("canvas"), {
      width: 1600,
      height: 900,
    });
    await w.__paintSummit(
      whole.getContext("2d"),
      texture.key.replace("arena-floor-", ""),
    );
    const pixels = (image: CanvasImageSource) => {
      const c = Object.assign(document.createElement("canvas"), size),
        ctx = c.getContext("2d")!;
      ctx.drawImage(image, 0, 0, size.width, size.height);
      return ctx.getImageData(0, 0, size.width, size.height).data;
    };
    const [a, b] = [pixels(texture.getSourceImage()), pixels(whole)];
    let off = 0;
    for (let i = 0; i < a.length; i++) off += Math.abs(a[i] - b[i]);
    return off / ((a.length * 3) / 4);
  });

for (const boss of [10, 20, 30, 40, 50, 60])
  test(`floor ${boss - 1} to ${boss}: the boss floor is its arena's whole painting, and nothing changes it in the fight`, async ({
    browser,
  }, info) => {
    test.setTimeout(240_000);
    const context = await courtContext(browser, PHONE);
    try {
      const page = await context.newPage();
      await hookGame(page);
      const errors = await openHub(page);
      await climb(page, boss - 1, boss);
      await beatFloor(page);
      await expect
        .poll(async () => (await ground(page)).floors.join(), {
          timeout: 60_000,
        })
        .toContain("arena-floor-spire-summit");
      await climbTo(page, boss);
      await expect
        .poll(async () => (await ground(page)).floor, { timeout: 60_000 })
        .toContain("arena-floor-spire-summit");
      await expect
        .poll(async () => (await ground(page)).waits, { timeout: 60_000 })
        .toEqual([]);
      await startFight(page);
      const before = await ground(page),
        fetched: string[] = [];
      page.on("request", (r) => {
        if (MODEL_PICTURES.test(r.url())) fetched.push(r.url());
      });
      await step(page, 1.5);
      await page.waitForTimeout(1500);
      await snap(page, info, `spire-boss-floor-${boss}-844x390`);
      expect(fetched, "fetched in the fight").toEqual([]);
      expect(await ground(page), "painted in the fight").toEqual(before);
      expect(await offItsPictures(page)).toBeLessThan(SAME);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

test("on a slow connection the boss's briefing waits for the floor's pictures: it never pops in during the fight", async ({
  browser,
}, info) => {
  test.setTimeout(240_000);
  const context = await courtContext(browser, PHONE);
  try {
    const page = await context.newPage();
    await hookGame(page);
    const errors = await openHub(page);
    await climb(page, 29, 30);
    let arrive = () => {};
    const arrived = new Promise<void>((resolve) => (arrive = resolve));
    await page.route(MODEL_PICTURES, async (route) => {
      await arrived;
      await route.continue();
    });
    await beatFloor(page);
    await climbTo(page, 30);
    expect((await climbState(page)).phase).not.toBe("playing");
    const ready = page.locator("#raid-instructions");
    await expect(ready).toHaveAttribute("data-ready-state", "loading");
    await page.waitForTimeout(1500);
    // Still coming: nothing was painted in its place, and nobody can start.
    await expect(ready).toHaveAttribute("data-ready-state", "loading");
    expect((await ground(page)).floors.join()).not.toContain("spire-summit");
    await snap(page, info, "spire-boss-floor-30-pictures-late-844x390");
    arrive();
    await expect(ready).not.toHaveAttribute("data-ready-state", "loading", {
      timeout: 60_000,
    });
    const { floor, waits } = await ground(page);
    expect(floor).toContain("arena-floor-spire-summit");
    expect(waits).toEqual([]);
    await startFight(page);
    expect(await offItsPictures(page)).toBeLessThan(SAME);
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});
