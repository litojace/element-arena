import { expect, test, type Page } from "@playwright/test";
import type { ComicRigGame as RigGame } from "../../apps/client/src/story/comic/comic-rig-game";
import type { PoseOrder } from "../../apps/client/src/story/comic/comic-actors";
import type { ComicYou } from "../../apps/client/src/story/comic/comic-stage";
import type { Comic } from "../../apps/client/src/story/comic/comic-types";
import { COMICS } from "../../apps/client/src/story/comic/comics";

// The comic's rig game (comic-rig-game.ts) on its own, with no comic open.
const SRC = new URL("../../apps/client/src/story/comic/", import.meta.url)
  .pathname;

/** The player's champion: the one whose art reaches furthest. */
const YOU: ComicYou = { champion: "halcyra", skin: null };

/** Most px a rig unit the figures are painted at here. */
const FULL = 3;

/** Load the comic's cast into a rig game, left at `window.rigGame`. */
async function bootRigs(page: Page, comic: Comic) {
  await page.goto("/");
  await page.evaluate(
    async ({ src, comic, you, full }) => {
      const [{ ordersOf }, { ComicRigGame }] = await Promise.all([
        import(/* @vite-ignore */ `/@fs${src}comic-stage.ts`),
        import(/* @vite-ignore */ `/@fs${src}comic-rig-game.ts`),
      ]);
      (window as unknown as { rigGame: RigGame }).rigGame =
        await ComicRigGame.boot(ordersOf(comic, you), full);
    },
    { src: SRC, comic, you: YOU, full: FULL },
  );
}

// Every pose of a comic is painted once, side by side, a cell each
// (paintStills), and a figure's size in its panel comes from what its cell
// holds. Art that spills over its cell lands in the next one, and that
// figure is drawn small (chapter 7: the Twins' feet halved Coilemur). So no
// picture may reach its cell's edge: neither the one that spills nor the one
// it lands on. And each is painted from as many pixels as it fills where it
// stands biggest (painted-size.ts), or it is blurred there.
for (const comic of COMICS)
  test(`every figure of ${comic.id} fits its cell, sharp`, async ({ page }) => {
    await bootRigs(page, comic);
    const reaching = await page.evaluate(async (src) => {
      const { roomOf } = await import(
        /* @vite-ignore */ `/@fs${src}cast/index.ts`
      );
      const { rigGame } = window as unknown as { rigGame: RigGame };
      return [...rigGame.paintStills()]
        .filter(([key, { picture: box }]) => {
          // (A pose's key starts with who it is.)
          const room = roomOf({ who: key.split("|")[0] });
          return (
            box.left <= -room.left ||
            box.right >= room.right ||
            box.top <= -room.top ||
            box.bottom >= room.bottom
          );
        })
        .map(([key, { picture: box }]) => `${key} ${JSON.stringify(box)}`);
    }, SRC);
    expect(reaching).toEqual([]);
    const blurred = await page.evaluate(
      async ({ src, comic, you, full }) => {
        const [{ ordersOf }, { poseKey }, { paintedSizes }] = await Promise.all(
          ["comic-stage", "comic-actors", "painted-size"].map(
            (file) => import(/* @vite-ignore */ `/@fs${src}${file}.ts`),
          ),
        );
        const { rigGame } = window as unknown as { rigGame: RigGame };
        const orders: PoseOrder[] = ordersOf(comic, you);
        const sizes = paintedSizes(orders, full);
        const stills = rigGame.paintStills();
        return orders.flatMap((o) => {
          const { figure } = stills.get(poseKey(o))!;
          const fills = (o.tall! * full * 100) / (figure.bottom - figure.top);
          const size = sizes.get(o.who);
          return size >= Math.min(full, fills) - 1e-6
            ? []
            : [`${poseKey(o)}: painted at ${size}, fills ${fills}`];
        });
      },
      { src: SRC, comic, you: YOU, full: FULL },
    );
    expect(blurred).toEqual([]);
  });

// Waking the game draws a frame at once, and the browser stamps the frame
// after it with a moment earlier: a panel's clock ran back as it opened, and
// Halcyra's head, looking about from before its cheer began, stayed in the
// panel's corner to the end (chapter 5's photo spot, 22 Dec).
test("a frame stamped before the last one leaves every figure whole", async ({
  page,
}) => {
  /** What is drawn: a figure's parts lie in containers. */
  interface Drawn {
    x: number;
    y: number;
    rotation: number;
    texture?: { key: string };
    list?: Drawn[];
  }
  /** The live game inside the stage, which hands it to nobody. */
  interface Live {
    playing: { start: number };
    game: { step(now: number, delta: number): void };
    scene: { children: { list: Drawn[] } };
  }
  await page.goto("/");
  const lost = await page.evaluate(
    async ({ src, you }) => {
      const [{ CHAPTER_1_OPENING }, { ComicStage }] = await Promise.all([
        import(/* @vite-ignore */ `/@fs${src}chapters/chapter-1-opening.ts`),
        import(/* @vite-ignore */ `/@fs${src}comic-stage.ts`),
      ]);
      const cheer = {
        ...CHAPTER_1_OPENING.pages[0].panels[0],
        actors: [
          {
            who: "halcyra",
            pose: "victory",
            spot: { x: 50, bottom: 10, height: 40 },
          },
        ],
      };
      const stage = await ComicStage.open(
        { ...CHAPTER_1_OPENING, pages: [{ id: "cheer", panels: [cheer] }] },
        you,
      );
      const { rigs } = stage as unknown as { rigs?: Live };
      if (!rigs) throw new Error("the cheer: its cast didn't paint");
      const node = document.createElement("div");
      node.innerHTML = `<div class="sc-shot" style="position:fixed;inset:0;width:690px;height:245px"></div>`;
      document.body.append(node);
      stage.play(cheer, node, false);
      const { start } = rigs.playing;
      for (const ms of [10, -60, 20, 40]) rigs.game.step(start + ms, 16);
      const drawn = [...rigs.scene.children.list];
      const found: string[] = [];
      for (const thing of drawn) {
        drawn.push(...(thing.list ?? []));
        if (![thing.x, thing.y, thing.rotation].every(Number.isFinite))
          found.push(thing.texture?.key ?? "a drawing");
      }
      stage.close();
      return found;
    },
    { src: SRC, you: YOU },
  );
  expect(lost).toEqual([]);
});

// Mystowl tilts its head now and then, and a rig plans the first time as it
// is made. A still is drawn at second 5 of its clock: once a cast loaded in
// under a second, some of its stills were caught mid-tilt (23 Dec).
test("no still is caught in a head tilt", async ({ page }) => {
  await page.goto("/");
  const [soon, late] = await page.evaluate(async () => {
    const path = "/comic-figures.ts";
    const { comicFigures } = (await import(
      /* @vite-ignore */ path
    )) as typeof import("./harness/comic-figures");
    const { random } = Math;
    const seen = [];
    try {
      // (The first loads the game's code: only then is a cast quick.)
      for (const luck of [0.999, 0, 0.999]) {
        Math.random = () => luck;
        seen.push(
          await comicFigures([{ who: "mystowl", skin: null, pose: "idle" }]),
        );
      }
    } finally {
      Math.random = random;
    }
    return seen.slice(1);
  });
  expect(soon).toEqual(late);
});

// The cap on a fast screen's frames (frame-cap.ts) goes by the page's clock,
// and a sheet of stills is drawn at its poses' own time, some 5.5 s in. On a
// 120 Hz screen the cap took a sheet for one frame too many: nothing was
// painted, and the comic opened with nobody in it (24 Dec).
test("a 120 Hz screen paints the cast, then plays it", async ({ page }) => {
  await bootRigs(page, COMICS[0]);
  const seen = await page.evaluate(() => {
    const { rigGame } = window as unknown as { rigGame: RigGame };
    const { game } = rigGame as unknown as {
      game: { step(now: number, delta: number): void };
    };
    const refresh = 1000 / 120;
    // The loop has drawn its frames, the page open a minute: the poses' time
    // is long past.
    for (let i = 0; i < 10; i++) game.step(60_000 + i * refresh, refresh);
    const painted = rigGame.paintStills().size;
    // On a page just opened, the poses' time is still to come.
    const host = document.createElement("div");
    host.style.cssText = "width:400px;height:200px";
    document.body.append(host);
    const { performance } = window;
    const real = performance.now;
    performance.now = () => 1000;
    let shown = false;
    try {
      rigGame.play(host, [], 1, () => (shown = true));
      game.step(1000 + 3 * refresh, refresh);
    } finally {
      performance.now = real;
    }
    rigGame.destroy();
    return { painted: painted > 0, shown };
  });
  expect(seen).toEqual({ painted: true, shown: true });
});

// One pose that didn't come out used to cost a comic its whole cast, with a
// line in the log that didn't say on which page (24 Dec).
test("a cast that comes out empty is painted once more", async ({ page }) => {
  const said: string[] = [];
  page.on("console", (m) => {
    if (m.text().startsWith("comic ")) said.push(`${m.type()} ${m.text()}`);
  });
  await page.goto("/");
  /** Open the comic, its first `empty` paintings coming out blank. */
  const open = (empty: number) =>
    page.evaluate(
      async ({ src, comic, you, empty }) => {
        const [{ ComicStage }, { ComicRigGame }] = await Promise.all([
          import(/* @vite-ignore */ `/@fs${src}comic-stage.ts`),
          import(/* @vite-ignore */ `/@fs${src}comic-rig-game.ts`),
        ]);
        const { paintStills } = ComicRigGame.prototype;
        const read = CanvasRenderingContext2D.prototype.getImageData;
        let paintings = 0,
          leftOver = 0;
        ComicRigGame.prototype.paintStills = function () {
          leftOver += this.scene.children.list.length;
          if (++paintings <= empty)
            CanvasRenderingContext2D.prototype.getImageData = (_x, _y, w, h) =>
              new ImageData(w, h);
          try {
            return paintStills.call(this);
          } finally {
            CanvasRenderingContext2D.prototype.getImageData = read;
          }
        };
        try {
          const stage = await ComicStage.open(comic, you);
          const cast = comic.pages
            .flatMap(({ panels }) => panels.flatMap(({ actors }) => actors))
            .every((a) => stage.still(a)?.canvas.width);
          stage.close();
          return { paintings, leftOver, cast };
        } finally {
          ComicRigGame.prototype.paintStills = paintStills;
        }
      },
      { src: SRC, comic: COMICS[0], you: YOU, empty },
    );
  const first = COMICS[0].pages[0].id;
  const again = new RegExp(
    `^warning comic ${COMICS[0].id}: page ${first} didn't paint.*halcyra`,
  );
  expect(await open(1)).toEqual({ paintings: 2, leftOver: 0, cast: true });
  expect(said).toEqual([expect.stringMatching(again)]);
  // Twice empty: the words stay to be read, and the log has an error.
  said.length = 0;
  expect(await open(2)).toEqual({ paintings: 2, leftOver: 0, cast: false });
  expect(said).toEqual([
    expect.stringMatching(again),
    expect.stringMatching(/^error comic .*the cast didn't paint/),
  ]);
});
