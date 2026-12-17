import { expect, test, type Page } from "@playwright/test";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  createRoom,
  exposeBattleGame,
  openHub,
  openPlayPanel,
  pushUntilBattle,
} from "./helpers";

/**
 * The court painted across frames is the court painted before
 * (docs/match-preload.md, "The court is painted across frames"): every
 * ground picture a battle shows (each court's floor, stands, apron, beyond,
 * surround and blocks; a raid's floor and world) is read back from its
 * texture and compared with the same picture painted straight onto a new
 * canvas by the court's own painter, as the scene painted it in one frame
 * before. They must be the same to the bit.
 */
const ROOT = resolve(fileURLToPath(new URL("../..", import.meta.url)));
const COURTS = [
  "classic",
  "tide-pools",
  "ember-forge",
  "shifting-ruins",
  "crystal-hollow",
  "neon-rooftop",
  "frostbite-lake",
  "sandstorm-canyon",
];

/** Each ground texture the scene has, against its picture painted afresh: differing bytes. */
const compare = (page: Page) =>
  page.evaluate(async (root) => {
    const src = `/@fs${root}/apps/client/src`;
    const jobs = await import(`${src}/court-paint/jobs.ts`);
    const courts = await import(`${src}/arena-courts.ts`);
    const { ARENAS } = await import(`/@fs${root}/packages/shared/src/index.ts`);
    const scene = (window as any).__pixelGame.scene.getScene("arena");
    const out: Record<string, number> = {};
    for (const key of scene.textures.getTextureKeys() as string[]) {
      const density = scene.floorScale.get(key) ?? 1;
      let job: unknown;
      let m: RegExpMatchArray | null;
      if ((m = key.match(/^arena-floor-(.+)$/))) {
        const court = jobs.courtOfFloor(m[1]);
        job = {
          kind: "floor",
          id: m[1],
          layout: court ? ARENAS[court] : undefined,
          bake: density,
        };
      } else if ((m = key.match(/^court-(stands|apron)-(.+)$/)))
        job = { kind: m[1], court: m[2], bake: density };
      else if ((m = key.match(/^court-(beyond|surround)-(.+)$/)))
        job = { kind: m[1], court: m[2] };
      else if ((m = key.match(/^raid-world-(.+)$/)))
        job = { kind: "raid-world", world: m[1] };
      else if ((m = key.match(/^court-block-(.+)-(\d+)$/))) {
        const court = m[1];
        const index = Number(m[2]);
        const piece = courts.courtBlocks(ARENAS[court])[index];
        job = {
          kind: "block",
          court,
          layoutKey: court,
          index,
          foot: piece.o,
          shifting: piece.shifting,
          bake: density,
        };
      } else continue;
      const { width, height } = jobs.paintJobSize(job);
      const read = (image: CanvasImageSource) => {
        const c = document.createElement("canvas");
        c.width = width;
        c.height = height;
        const x = c.getContext("2d")!;
        x.drawImage(image, 0, 0);
        return x.getImageData(0, 0, width, height).data;
      };
      const painted = (options?: CanvasRenderingContext2DSettings) => {
        const fresh = document.createElement("canvas");
        fresh.width = width;
        fresh.height = height;
        jobs.paintJob(fresh.getContext("2d", options), job);
        return read(fresh);
      };
      const differing = (a: Uint8ClampedArray, b: Uint8ClampedArray) => {
        let n = 0;
        for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) n++;
        return n;
      };
      const shown = read(scene.textures.get(key).getSourceImage());
      // Chromium draws a canvas on the GPU or in memory as it sees fit (GPU
      // memory in use, its size), and an image smoothed up comes out a
      // little different in each: the picture matches its painter in one
      // of the two, as the court painted in one frame did.
      let differ = differing(shown, painted());
      if (differ)
        differ = differing(shown, painted({ willReadFrequently: true }));
      out[key] = differ;
    }
    return out;
  }, ROOT);

const groundShows = (page: Page, prefix: string) =>
  expect
    .poll(
      () =>
        page.evaluate((prefix) => {
          (window as any).__push();
          const s = (window as any).__pixelGame.scene.getScene("arena");
          return s.floorArena.startsWith(prefix) && s.floorPending.size === 0;
        }, prefix),
      { timeout: 60_000 },
    )
    .toBe(true);

/**
 * Paint these courts in a duel, one after another, and compare every
 * picture. `slow`: the CPU that much slower while they paint (not while
 * they are compared).
 */
async function courtsMatch(page: Page, courts: readonly string[], slow = 1) {
  await page.setViewportSize({ width: 844, height: 390 });
  await exposeBattleGame(page, "__pixelGame");
  await openHub(page);
  await page.evaluate(() =>
    (window as any).__room("pvp", { mode: "duel", phase: "playing" }),
  );
  await openPlayPanel(page);
  await createRoom(page);
  await pushUntilBattle(page);
  const cdp = await page.context().newCDPSession(page);
  const all: Record<string, number> = {};
  for (const arena of courts) {
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: slow });
    await page.evaluate((arena) => {
      (window as any).__snap.arena = arena;
      (window as any).__push();
    }, arena);
    await groundShows(page, `court-${arena}`);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
    Object.assign(all, await compare(page));
  }
  return all;
}

const allZero = (all: Record<string, number>) =>
  Object.fromEntries(Object.keys(all).map((k) => [k, 0]));

test("every court's pictures are the same to the bit as painted in one frame", async ({
  page,
}) => {
  test.setTimeout(300_000);
  const all = await courtsMatch(page, COURTS);
  // Floor, stands, apron, beyond and surround of each, and their blocks.
  expect(Object.keys(all).length).toBeGreaterThanOrEqual(8 * 6);
  expect(all).toEqual(allZero(all));
});

test("with the smallest budget on a slow CPU, each picture is still whole", async ({
  page,
}) => {
  // The frame budget only decides how many whole pictures, or stages of a
  // staged one (StagedPaint), a frame paints or adds (GroundTextures.step):
  // a picture is added only once all its stages are painted. Here the
  // budget is 1 ms, so every picture, and every stage of a staged one, is
  // painted in a frame of its own and added in the next, on a CPU six times
  // slower: the most a court is ever split. Tide Pools first (its surround
  // differed on CI on 17 Dec), then the Coliseum (its floor and surround
  // staged), the court with the most blocks, and Sandstorm Canyon (its
  // floor in five stages).
  test.setTimeout(480_000);
  await page.route("**/court-paint/ground-textures.ts*", async (route) => {
    const response = await route.fetch(),
      body = await response.text();
    for (const set of ["GROUND_MS_MIN = 50", "GROUND_SHARE = 0.5"])
      expect(body, `${set} not in ${route.request().url()}`).toContain(set);
    await route.fulfill({
      response,
      body:
        body
          .replace("GROUND_MS_MIN = 50", "GROUND_MS_MIN = 1")
          .replace("GROUND_SHARE = 0.5", "GROUND_SHARE = 0") +
        "\nwindow.__groundBudget = groundBudget;" +
        // Count the frames each picture's last painting took.
        "\n{ const stage = GroundTextures.prototype.paintStage, last = {}; window.__stages = {};" +
        " GroundTextures.prototype.paintStage = function (p) { const key = paintJobKey(p.job);" +
        " window.__stages[key] = last[key] === p ? window.__stages[key] + 1 : 1; last[key] = p;" +
        " return stage.call(this, p); }; }",
    });
  });
  const all = await courtsMatch(
    page,
    ["tide-pools", "classic", "frostbite-lake", "sandstorm-canyon"],
    6,
  );
  // The game ran on the 1 ms budget, and painted the staged pictures a
  // stage a frame.
  expect(await page.evaluate(() => (window as any).__groundBudget(1000))).toBe(
    1,
  );
  expect(await page.evaluate(() => (window as any).__stages)).toMatchObject({
    "arena-floor-court-sandstorm-canyon": 5,
    "arena-floor-court-classic": 3,
    "court-surround-classic": 4,
    "arena-floor-court-tide-pools": 1,
  });
  expect(Object.keys(all)).toEqual(
    expect.arrayContaining([
      "court-surround-tide-pools",
      "arena-floor-court-tide-pools",
      "arena-floor-court-sandstorm-canyon",
      "court-surround-classic",
    ]),
  );
  expect(all).toEqual(allZero(all));
});

/** Count the stages each picture's last painting took (window.__stages). */
async function countStages(page: Page) {
  await page.route("**/court-paint/ground-textures.ts*", async (route) => {
    const response = await route.fetch(),
      body = await response.text();
    expect(body, "GroundTextures.paintStage").toContain("paintStage(painting)");
    await route.fulfill({
      response,
      body:
        body +
        "\n{ const stage = GroundTextures.prototype.paintStage, last = {}; window.__stages = {};" +
        " GroundTextures.prototype.paintStage = function (p) { const key = paintJobKey(p.job);" +
        " window.__stages[key] = last[key] === p ? window.__stages[key] + 1 : 1; last[key] = p;" +
        " return stage.call(this, p); }; }",
    });
  });
}

// Raids paint their floor, and most their world, in stages (StagedPaint):
// the Lagoon (textures and its reef in parts), the Sun Atrium (a clipped
// court in stages), the Lantern Yard (its own stone loop in parts) and the
// Cloud Deck (its cloud banks in parts). The Sun Atrium's and the Lantern
// Yard's worlds stay one stage: drawn in parts, a few of their pixels came
// out different (docs/match-preload.md, "A big picture in stages").
for (const [boss, ground, floorStages, worldStages] of [
  ["tidewyrm", "lagoon", 7, 5],
  ["prismatail", "sun-atrium", 5, 1],
  ["gloomshade", "lantern-yard", 5, 1],
  ["somnara", "cloud-deck", 5, 6],
] as const)
  test(`a raid's floor and world are the same to the bit as painted in one frame (${ground})`, async ({
    page,
  }) => {
    test.setTimeout(180_000);
    await countStages(page);
    await page.setViewportSize({ width: 844, height: 390 });
    await exposeBattleGame(page, "__pixelGame");
    await openHub(page);
    await page.evaluate(
      (boss) => (window as any).__room("raid", { boss }),
      boss,
    );
    await openPlayPanel(page);
    await createRoom(page);
    await pushUntilBattle(page);
    await groundShows(page, ground);
    const all = await compare(page);
    expect(Object.keys(all)).toEqual(
      expect.arrayContaining([`arena-floor-${ground}`, `raid-world-${ground}`]),
    );
    expect(await page.evaluate(() => (window as any).__stages)).toMatchObject({
      [`arena-floor-${ground}`]: floorStages,
      [`raid-world-${ground}`]: worldStages,
    });
    expect(all).toEqual(allZero(all));
  });
