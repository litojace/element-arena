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
import { canvasesInMemory } from "./memory-canvases";

/**
 * The court painted across frames is the court painted before
 * (docs/match-preload.md, "The court is painted across frames"): every
 * ground picture a battle shows (each court's floor, stands, apron, beyond,
 * surround and blocks; a raid's floor and world) is read back from its
 * texture and compared with the same picture painted straight onto a new
 * canvas by the court's own painter, as the scene painted it in one frame
 * before. They must be the same to the bit.
 *
 * Every 2D canvas of these pages is drawn in memory (canvasesInMemory): on
 * a GPU the same calls don't give the same pixels twice, in memory they do.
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

/**
 * Each ground texture the scene has, against its picture painted afresh:
 * differing bytes. A picture that differs is attached to the test (shown,
 * expected, and the expected dimmed with every differing pixel in magenta),
 * so a failure on CI can be looked at. Fails on a picture whose canvas isn't
 * one drawn in memory: on a GPU the comparison would hold only by luck.
 */
async function compare(page: Page) {
  const { out, pictures, notInMemory } = await page.evaluate(async (root) => {
    const src = `/@fs${root}/apps/client/src`;
    const jobs = await import(`${src}/court-paint/jobs.ts`);
    const courts = await import(`${src}/arena-courts.ts`);
    const raids = await import(`${src}/courts/modeled-raid.ts`);
    const { ARENAS } = await import(`/@fs${root}/packages/shared/src/index.ts`);
    const scene = (window as any).__pixelGame.scene.getScene("arena");
    // A court or arena painted from pictures: fetched for the fresh one too.
    for (const key of scene.textures.getTextureKeys() as string[]) {
      const id = key.replace(/^arena-floor-/, "");
      const court = jobs.courtOfFloor(id);
      if (court) await courts.whenCourtPicturesReady(court, "compared");
      const parts = { world: true, pillars: false };
      await raids.raidPaintedFrom(id, parts, "compared")?.whenHere();
    }
    const out: Record<string, number> = {};
    const pictures: Record<string, string> = {};
    const notInMemory: string[] = [];
    const inMemory = (canvas: HTMLCanvasElement) =>
      canvas.getContext("2d")?.getContextAttributes().willReadFrequently ===
      true;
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
      const painted = () => {
        const fresh = document.createElement("canvas");
        fresh.width = width;
        fresh.height = height;
        jobs.paintJob(fresh.getContext("2d"), job);
        return read(fresh);
      };
      const differing = (a: Uint8ClampedArray, b: Uint8ClampedArray) => {
        let n = 0;
        for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) n++;
        return n;
      };
      const source = scene.textures.get(key).getSourceImage();
      if (!inMemory(source)) notInMemory.push(key);
      const shown = read(source);
      const expected = painted();
      const differ = differing(shown, expected);
      out[key] = differ;
      if (!differ) continue;
      const png = (data: Uint8ClampedArray) => {
        const c = document.createElement("canvas");
        c.width = width;
        c.height = height;
        c.getContext("2d")!.putImageData(
          new ImageData(new Uint8ClampedArray(data), width, height),
          0,
          0,
        );
        return c.toDataURL("image/png").split(",")[1];
      };
      const marked = new Uint8ClampedArray(expected);
      for (let i = 0; i < marked.length; i += 4) {
        const same =
          shown[i] === expected[i] &&
          shown[i + 1] === expected[i + 1] &&
          shown[i + 2] === expected[i + 2] &&
          shown[i + 3] === expected[i + 3];
        if (same) for (let k = 0; k < 3; k++) marked[i + k] *= 0.35;
        else marked.set([255, 0, 255, 255], i);
      }
      pictures[`${key}-shown`] = png(shown);
      pictures[`${key}-expected`] = png(expected);
      pictures[`${key}-diff`] = png(marked);
    }
    return { out, pictures, notInMemory };
  }, ROOT);
  expect(
    notInMemory,
    "pictures not drawn in memory (canvasesInMemory before the page opens)",
  ).toEqual([]);
  for (const [name, base64] of Object.entries(pictures))
    await test.info().attach(`${name}.png`, {
      body: Buffer.from(base64, "base64"),
      contentType: "image/png",
    });
  return out;
}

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
  await canvasesInMemory(page);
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
  // The frame budget only decides how many pictures a frame paints or adds
  // (GroundTextures.step). Here it is 1 ms, so a big picture ends its frame
  // and is added in the next, on a CPU six times slower: the most a court is
  // ever split. Four courts, one after another.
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
        // Count the pictures each frame painted.
        "\n{ const { paint, step } = GroundTextures.prototype; window.__paintedIn = [];" +
        " GroundTextures.prototype.step = function (...a) { window.__paintedIn.push([]); return step.apply(this, a); };" +
        " GroundTextures.prototype.paint = function (p) { window.__paintedIn.at(-1).push(paintJobKey(p.job)); return paint.call(this, p); }; }",
    });
  });
  const all = await courtsMatch(
    page,
    ["tide-pools", "classic", "frostbite-lake", "sandstorm-canyon"],
    6,
  );
  // The game ran on the 1 ms budget: nothing was painted after a floor in
  // the same frame (a few small blocks can share one).
  expect(await page.evaluate(() => (window as any).__groundBudget(1000))).toBe(
    1,
  );
  const paintedIn: string[][] = await page.evaluate(
    () => (window as any).__paintedIn,
  );
  const isFloor = (key: string) => key.startsWith("arena-floor-");
  expect(paintedIn.flat().filter(isFloor)).toContain(
    "arena-floor-court-sandstorm-canyon",
  );
  expect(
    paintedIn.filter((keys) => keys.slice(0, -1).some(isFloor)),
    "frames that went on past a floor",
  ).toEqual([]);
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

test("a raid's floor and world are the same to the bit as painted in one frame", async ({
  page,
}) => {
  test.setTimeout(180_000);
  await canvasesInMemory(page);
  await page.setViewportSize({ width: 844, height: 390 });
  await exposeBattleGame(page, "__pixelGame");
  await openHub(page);
  await page.evaluate(() =>
    (window as any).__room("raid", { boss: "tidewyrm" }),
  );
  await openPlayPanel(page);
  await createRoom(page);
  await pushUntilBattle(page);
  await groundShows(page, "lagoon");
  const all = await compare(page);
  expect(Object.keys(all)).toEqual(
    expect.arrayContaining(["arena-floor-lagoon", "raid-world-lagoon"]),
  );
  expect(all).toEqual(allZero(all));
});
