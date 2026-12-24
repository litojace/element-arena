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
async function intoAFight(page: Page) {
  await page.evaluate(async () => {
    const w = window as any,
      m = await import("/rooms.ts" as string);
    w.__room("pvp", { mode: "duel", phase: "briefing" });
    const a = new m.Arena("PVP123", "duel");
    a.add("me", "Player 1", "mossloth");
    a.add("p2", "Player 2", "voltkit");
    a.start();
    a.phase = "playing";
    a.deadline = a.time + 1e6;
    w.__snap = m.packSnapshot(a.snapshot());
  });
  await openPlayPanel(page);
  await createRoom(page);
  await pushUntilBattle(page);
  await page.waitForFunction(
    (sheet) => (window as any).__battle?.textures?.exists(sheet),
    SHEET,
  );
}

/** A clump of the hedge put on the court, as it comes out on the screen. */
const clump = (page: Page) =>
  page.evaluate(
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

test("a garden's pictures are there from the start, in the next match, and after the graphics card has lost them", async ({
  page,
}) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await exposeBattleGame(page, "__battle");
  const errors = await openHub(page);
  await intoAFight(page);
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
