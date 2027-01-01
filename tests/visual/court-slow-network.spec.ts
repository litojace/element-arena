import { expect, test, type Page } from "@playwright/test";
import { ARENAS } from "../../packages/shared/src/index";
import {
  exposeBattleGame,
  openHub,
  openPlayPanel,
  snap,
  startPractice,
} from "./helpers";

/**
 * A court modeled in Blender is downloaded (docs/match-preload.md, "A court
 * modeled in Blender waits for its pictures first"): on a slow connection
 * the loading screen holds until it is in, and where a picture can't be had
 * the fight still has a floor and every stone in sight.
 */
const COURT = "sandstorm-canyon";
const PICTURES = /\/courts\/painted\/[^?]+\.webp/;
const loading = (page: Page) =>
  page.locator("#arena-overlay.is-practice-loading");

/** The Lobby, about to practice on the court, nothing of it fetched ahead. */
async function lobby(page: Page) {
  await page.setViewportSize({ width: 844, height: 390 });
  await page.addInitScript(() =>
    Object.defineProperty(navigator, "connection", {
      value: { saveData: true },
    }),
  );
  await exposeBattleGame(page, "__slowGame");
  await openHub(page);
  await page.evaluate(
    (arena) =>
      (window as any).__room("practice", { arena, character: "cindrake" }),
    COURT,
  );
  await openPlayPanel(page);
}
/** Practice begins, its snapshots coming as from the server. */
async function practice(page: Page) {
  await startPractice(page);
  await page.evaluate(() => {
    setInterval(() => (window as any).__push(), 250);
  });
}
/** The court on show: its textures, by kind, and its stones. */
const shown = (page: Page) =>
  page.evaluate((court) => {
    const scene = (window as any).__slowGame.scene.getScene("arena");
    return {
      ground: document.getElementById("game")!.dataset.ground,
      floor: scene.floor.texture.key as string,
      stones: scene.courtBlocks
        .get(scene.activeBlocks)
        .filter(
          ({ img }: any) => img.visible && img.texture.key !== "__MISSING",
        )
        .map(({ o }: any) => ({ x: o.x, y: o.y, w: o.w, h: o.h })),
      waiting: scene.floorPending.size as number,
      court,
    };
  }, COURT);

test("a slow connection: the loading screen holds until the court is in", async ({
  page,
}, info) => {
  test.setTimeout(240_000);
  const failed: string[] = [];
  page.on("console", (m) => {
    if (/didn't load|made no progress/.test(m.text())) failed.push(m.text());
  });
  await lobby(page);
  // The rest of the battle comes at full speed (the harness serves it as
  // hundreds of files); from the court's first picture on, 32 KB a second:
  // about 26 s for all six.
  const network = await page.context().newCDPSession(page);
  await network.send("Network.enable");
  let since = 0;
  await page.route(PICTURES, async (route) => {
    if (!since) {
      since = Date.now();
      await network.send("Network.emulateNetworkConditions", {
        offline: false,
        latency: 300,
        downloadThroughput: 32 * 1024,
        uploadThroughput: 32 * 1024,
      });
    }
    await route.continue();
  });
  await practice(page);
  await expect.poll(() => since, { timeout: 60_000 }).toBeGreaterThan(0);
  // Past the 15 s a picture once had, and the 4 s a ground has to move.
  await page.waitForTimeout(17_000);
  await expect(loading(page)).toHaveCount(1);
  await snap(page, info, "court-slow-loading");
  await expect(loading(page)).toHaveCount(0, { timeout: 120_000 });
  const court = await shown(page);
  expect(court.floor).toContain(COURT);
  expect(court.waiting).toBe(0);
  expect(court.stones).toHaveLength(ARENAS[COURT].obstacles.length);
  expect(failed).toEqual([]);
  await snap(page, info, "court-slow-in");
});

test("no picture to be had: a plain floor, and every stone in sight", async ({
  page,
}, info) => {
  test.setTimeout(180_000);
  await lobby(page);
  await page.route(PICTURES, (route) => route.abort("internetdisconnected"));
  await practice(page);
  await expect(loading(page)).toHaveCount(1, { timeout: 60_000 });
  await expect(loading(page)).toHaveCount(0, { timeout: 90_000 });
  const court = await shown(page);
  expect(court.floor).toContain(COURT);
  expect(court.waiting).toBe(0);
  const stones = ARENAS[COURT].obstacles;
  expect(court.stones).toHaveLength(stones.length);
  for (const { x, y, w, h } of stones)
    expect(court.stones).toContainEqual({ x, y, w, h });
  // Drawn, not only there: the stone's own plain color fills its footprint,
  // and another lies round it.
  const colors = await page.evaluate(() => {
    const scene = (window as any).__slowGame.scene.getScene("arena");
    const at = (source: CanvasImageSource, x: number, y: number) => {
      const c = document.createElement("canvas");
      c.width = c.height = 1;
      const pen = c.getContext("2d")!;
      pen.drawImage(source, -Math.round(x), -Math.round(y));
      return [...pen.getImageData(0, 0, 1, 1).data].join();
    };
    const { img, o } = scene.courtBlocks.get(scene.activeBlocks)[0];
    const stone = img.texture.getSourceImage(),
      floor = scene.floor.texture.getSourceImage(),
      k = floor.width / 1600;
    return {
      stone: at(stone, stone.width / 2, stone.height / 2),
      floor: at(floor, (o.x - 30) * k, (o.y + 10) * k),
    };
  });
  expect(colors.stone).toMatch(/,255$/);
  expect(colors.floor).toMatch(/,255$/);
  expect(colors.stone).not.toBe(colors.floor);
  await snap(page, info, "court-plain");

  // The network is back in the middle of the fight: the court stays as it
  // is. Nothing is asked for again, and no picture pops in under the fighters.
  const asked: string[] = [];
  await page.unroute(PICTURES);
  page.on("request", (request) => {
    if (PICTURES.test(request.url())) asked.push(request.url());
  });
  const painted = () =>
    page.evaluate(() => {
      const scene = (window as any).__slowGame.scene.getScene("arena");
      const { textures } = scene.sys.game;
      return textures
        .getTextureKeys()
        .filter((key: string) => key.includes("sandstorm-canyon"))
        .map((key: string) => {
          const source = textures.get(key).getSourceImage();
          const c = document.createElement("canvas");
          c.width = c.height = 24;
          c.getContext("2d")!.drawImage(source, 0, 0, 24, 24);
          return `${key} ${c.toDataURL()}`;
        });
    });
  const before = await painted();
  expect(before.length).toBeGreaterThan(1);
  await page.waitForTimeout(8_000);
  expect(await painted()).toEqual(before);
  expect(asked).toEqual([]);
});
