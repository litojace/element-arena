import { expect, test, type Page } from "@playwright/test";
import {
  createRoom,
  exposeBattleGame,
  openHub,
  openPlayPanel,
  pushUntilBattle,
} from "./helpers";

/*
 * The pictures Mossloth's garden is put as (graphics-list/picture-sheet.ts)
 * are one texture, painted once a page: it has to be there before the first
 * cast however a battle begins, and to outlive all that takes a phone's
 * textures away.
 */
const SHEET = "fx-garden";

/** Into a fight that is under way: no briefing, and nothing rehearsed. */
async function intoAFight(page: Page, mine = "mossloth") {
  await page.evaluate(async (mine) => {
    const w = window as any,
      m = await import("/rooms.ts" as string);
    w.__room("pvp", { mode: "duel", phase: "briefing" });
    const a = new m.Arena("PVP123", "duel");
    a.add("me", "Player 1", mine);
    a.add("p2", "Player 2", "voltkit");
    a.start();
    a.phase = "playing";
    a.deadline = a.time + 1e6;
    w.__arena = a;
    w.__snap = m.packSnapshot(a.snapshot());
  }, mine);
  await openPlayPanel(page);
  await createRoom(page);
  await pushUntilBattle(page);
}
/** Whether this battle has the garden's pictures. */
const hasSheet = (page: Page) =>
  page.evaluate(
    (sheet) => (window as any).__battle.textures.exists(sheet),
    SHEET,
  );
const sheetIsIn = (page: Page) => expect.poll(() => hasSheet(page)).toBe(true);
/** Sends the match on: the next phase, with this champion in this seat. */
const goOn = (
  page: Page,
  next: { phase: string; seat?: string; champion?: string },
) =>
  page.evaluate(async ({ phase, seat, champion }) => {
    const w = window as any,
      m = await import("/rooms.ts" as string),
      a = w.__arena;
    if (champion)
      a.wear(
        a.players.find((p: any) => p.id === seat),
        champion,
      );
    if (phase === "briefing") a.start();
    a.phase = phase;
    a.deadline = a.time + 1e6;
    w.__snap = m.packSnapshot(a.snapshot());
    w.__push();
  }, next);

/** The camera has come to rest: it moves in as a fight opens, and the same
 * picture has another share of the screen's pixels at each zoom on the way. */
const cameraRests = async (page: Page) => {
  const zoom = () =>
    page.evaluate(
      () => (window as any).__battle.scene.getScene("arena").cameras.main.zoom,
    );
  await expect
    .poll(async () => {
      const before = await zoom();
      await page.waitForTimeout(250);
      return Math.abs((await zoom()) - before);
    }, "the camera still moves")
    .toBeLessThan(0.0005);
};
/** A clump of the hedge put on the court, as it comes out on the screen. */
const clump = async (page: Page) => {
  await cameraRests(page);
  return page.evaluate(
    async ({ root }) => {
      const { gardenPictures } = await import(
          `/@fs${root}/apps/client/src/ultimate-fx/garden-pictures.ts`
        ),
        game = (window as any).__battle,
        scene = game.scene.getScene("arena"),
        { renderer } = game,
        { gl } = renderer,
        { midPoint, zoom } = scene.cameras.main,
        made: string[] = [],
        note = (key: string) => made.push(key);
      game.textures.on("addtexture", note);
      const g = scene.add.graphics().setDepth(1000);
      // Nothing of the court behind it, which may have moved on.
      g.fillStyle(0xffffff, 1).fillRect(
        midPoint.x - 60,
        midPoint.y - 60,
        120,
        120,
      );
      gardenPictures.put(g, "clump 3", midPoint.x, midPoint.y + 10);
      renderer.preRender();
      game.scene.render(renderer);
      renderer.postRender();
      const side = Math.round(80 * zoom),
        pixels = new Uint8Array(side * side * 4);
      gl.readPixels(
        (gl.drawingBufferWidth - side) >> 1,
        (gl.drawingBufferHeight - side) >> 1,
        side,
        side,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        pixels,
      );
      g.destroy();
      game.textures.off("addtexture", note);
      let green = 0;
      for (let i = 0; i < pixels.length; i += 4)
        if (
          pixels[i + 1] > pixels[i] + 30 &&
          pixels[i + 1] > pixels[i + 2] + 30
        )
          green++;
      return { green: green / (side * side), made };
    },
    { root: process.cwd() },
  );
};

test("a garden's pictures are there from the start, in the next match, and after the graphics card has lost them", async ({
  page,
}) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await exposeBattleGame(page, "__battle");
  const errors = await openHub(page);
  await intoAFight(page);
  await sheetIsIn(page);
  const first = await clump(page);
  expect(first.made, "made at the first cast").toEqual([]);
  expect(first.green).toBeGreaterThan(0.15);

  // A phone takes the page's graphics away and gives them back.
  await page.evaluate(async () => {
    const { canvas, renderer } = (window as any).__battle,
      ext = renderer.gl.getExtension("WEBGL_lose_context"),
      on = (what: string) =>
        new Promise((done) =>
          canvas.addEventListener(what, done, { once: true }),
        );
    const lost = on("webglcontextlost");
    ext.loseContext();
    await lost;
    // It may be given back only once the page has heard that it is gone.
    await new Promise((heard) => setTimeout(heard, 50));
    const back = on("webglcontextrestored");
    ext.restoreContext();
    await back;
  });
  expect((await clump(page)).green, "after a lost context").toBeCloseTo(
    first.green,
    2,
  );

  // Out, and into another match: another renderer, other textures.
  await page.evaluate(() => {
    const w = window as any;
    w.__before = w.__battle;
    w.__sock.fire("room-kicked");
  });
  await expect(page.locator("#battle")).toBeHidden();
  await intoAFight(page);
  await sheetIsIn(page);
  expect(
    await page.evaluate(() => {
      const w = window as any;
      return w.__battle !== w.__before;
    }),
    "a new renderer",
  ).toBe(true);
  const next = await clump(page);
  expect(next.made, "made in the next match's fight").toEqual([]);
  expect(next.green, "in the next match").toBeCloseTo(first.green, 2);
  expect(errors).toEqual([]);
});

test("a garden's pictures come with a Mossloth who takes a seat in mid-fight, and with a rematch on the same renderer", async ({
  page,
}) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await exposeBattleGame(page, "__battle");
  const errors = await openHub(page);
  await intoAFight(page, "tidefin");
  expect(await hasSheet(page), "a fight without Mossloth").toBe(false);
  await page.evaluate(() => {
    const w = window as any;
    w.__before = w.__battle;
  });

  // Another fighter in a seat while everyone fights on.
  await goOn(page, { phase: "playing", seat: "p2", champion: "mossloth" });
  await sheetIsIn(page);
  const joined = await clump(page);
  expect(joined.made, "made at the newcomer's first cast").toEqual([]);
  expect(joined.green).toBeGreaterThan(0.15);

  // The result, then Rematch: the same renderer from one match to the next.
  await goOn(page, { phase: "finished" });
  await goOn(page, { phase: "briefing" });
  await goOn(page, { phase: "playing" });
  await pushUntilBattle(page);
  const again = await clump(page);
  expect(again.made, "made in the rematch's fight").toEqual([]);
  expect(again.green, "in the rematch").toBeCloseTo(joined.green, 2);
  expect(
    await page.evaluate(() => {
      const w = window as any;
      return w.__battle === w.__before;
    }),
    "the same renderer throughout",
  ).toBe(true);
  expect(errors).toEqual([]);
});

/** Every drift and flower of Whiteout (storm-pictures.ts), drawn and as its
 * picture: how far apart the two are on the screen. */
const stormBothWays = (page: Page, colors: number[]) =>
  page.evaluate(
    async ({ root, colors }) => {
      const at = `/@fs${root}/apps/client/src/ultimate-fx`,
        { DRIFT_SIZES, FLOWERS, putDrift, putFlower, stormPictures } =
          await import(`${at}/storm-pictures.ts`),
        { drift, iceFlower } = await import(`${at}/storm-shapes.ts`),
        game = (window as any).__battle,
        scene = game.scene.getScene("arena"),
        { renderer } = game,
        { gl } = renderer,
        { midPoint, zoom } = scene.cameras.main,
        foot = { x: midPoint.x, y: midPoint.y + 24 },
        side = Math.round(110 * zoom);
      const shown = (draw: (g: any) => void) => {
        const g = scene.add.graphics().setDepth(1000),
          pixels = new Uint8Array(side * side * 4);
        g.fillStyle(0x6b8f5a, 1).fillRect(foot.x - 90, foot.y - 90, 180, 180);
        draw(g);
        renderer.preRender();
        game.scene.render(renderer);
        renderer.postRender();
        gl.readPixels(
          (gl.drawingBufferWidth - side) >> 1,
          (gl.drawingBufferHeight - side) >> 1,
          side,
          side,
          gl.RGBA,
          gl.UNSIGNED_BYTE,
          pixels,
        );
        g.destroy();
        return pixels;
      };
      const probe = scene.add.graphics(),
        fits = stormPictures.fits(probe),
        bare = shown(() => {}),
        apart = (pixels: Uint8Array, from: Uint8Array, i: number) =>
          Math.max(
            ...[0, 1, 2].map((c) => Math.abs(pixels[i + c] - from[i + c])),
          );
      probe.destroy();
      const compare = (
        name: string,
        live: (g: any) => void,
        put: (g: any) => void,
      ) => {
        const [a, b] = [shown(live), shown(put)];
        let [covered, off, sum] = [0, 0, 0];
        for (let i = 0; i < a.length; i += 4) {
          if (Math.max(apart(a, bare, i), apart(b, bare, i)) < 8) continue;
          covered++;
          const d = apart(a, b, i);
          sum += d;
          if (d > 24) off++;
        }
        return { name, covered, off: off / covered, mean: sum / covered };
      };
      const found = [];
      for (const rich of ["lush", "sparse"])
        DRIFT_SIZES[rich].forEach(({ w, h, steps }: any, n: number) =>
          found.push(
            compare(
              `drift ${rich} ${n}`,
              (g) => drift(g, foot, w, h, 1, steps),
              (g) => putDrift(g, foot, rich, n, 180, 1),
            ),
          ),
        );
      for (const color of colors)
        for (const place of ["edge", "middle"])
          FLOWERS[place].forEach(({ size, seed }: any, n: number) =>
            found.push(
              compare(
                `flower ${place} ${n} ${color.toString(16)}`,
                (g) => iceFlower(g, foot, size, seed, color),
                (g) => putFlower(g, foot, place, n, 1, color),
              ),
            ),
          );
      return { fits, zoom, found };
    },
    { root: process.cwd(), colors },
  );

test("a blizzard's drifts and flowers look as pictures the way they are drawn, in any caster's colour", async ({
  page,
}) => {
  // As close, in canvas pixels, as a phone's camera is.
  await page.setViewportSize({ width: 1688, height: 780 });
  await exposeBattleGame(page, "__battle");
  const errors = await openHub(page);
  await intoAFight(page, "glacelle");
  const { fits, zoom, found } = await stormBothWays(page, [0x8fd8ff, 0xff3b6b]);
  expect(fits, `pictures as sharp as a camera at ${zoom}`).toBe(true);
  expect(found).toHaveLength(26 + 19 + 2 * (11 + 6));
  if (process.env.STORM_MEASURE)
    console.log(JSON.stringify({ zoom, found }, null, 1));
  for (const { name, covered, off, mean } of found) {
    expect(covered, `${name}: drawn at all`).toBeGreaterThan(60);
    // Only its edges, which each way smooths its own way: at most 15 and 0.2,
    // on the smallest flowers.
    expect(mean, `${name}: colours apart, on average`).toBeLessThan(20);
    expect(off, `${name}: share of it another colour`).toBeLessThan(0.28);
  }
  expect(errors).toEqual([]);
});
