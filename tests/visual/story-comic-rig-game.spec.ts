import { expect, test, type Page } from "@playwright/test";
import type { ComicRigGame as RigGame } from "../../apps/client/src/story/comic/comic-rig-game";
import type {
  Comic,
  ComicPanel,
} from "../../apps/client/src/story/comic/comic-types";
import type { ComicYou } from "../../apps/client/src/story/comic/comic-stage";
import { COMICS } from "../../apps/client/src/story/comic/comics";

// The comic's rig game (comic-rig-game.ts) on its own, with no comic open.
const SRC = new URL("../../apps/client/src/story/comic/", import.meta.url)
  .pathname;

/** The player's champion: the one whose art reaches furthest. */
const YOU: ComicYou = { champion: "halcyra", skin: null };

/** What is drawn: a figure's parts lie in containers. */
interface Drawn {
  texture?: { key: string };
  list?: Drawn[];
}
/** The rig game while it plays a panel, its clock in the test's hands. */
interface LiveGame {
  playing: { start: number };
  game: {
    canvas: HTMLCanvasElement;
    step(time: number, delta: number): void;
  };
  scene: { children: { list: Drawn[] } };
}

/** Load comic `id`'s cast into a rig game, left at `window.rigGame`. */
async function bootRigs(page: Page, id: string) {
  await page.goto("/");
  await page.evaluate(
    async ({ src, id, you }) => {
      const [{ COMICS }, { ordersOf }, { ComicRigGame }] = await Promise.all([
        import(/* @vite-ignore */ `/@fs${src}comics.ts`),
        import(/* @vite-ignore */ `/@fs${src}comic-stage.ts`),
        import(/* @vite-ignore */ `/@fs${src}comic-rig-game.ts`),
      ]);
      const comic = COMICS.find((c: { id: string }) => c.id === id);
      (window as unknown as { rigGame: RigGame }).rigGame =
        await ComicRigGame.boot(ordersOf(comic, you), 3);
    },
    { src: SRC, id, you: YOU },
  );
}

// Every pose of a comic is painted once, side by side, a cell each
// (paintStills), and a figure's size in its panel comes from what its cell
// holds. Art that spills over its cell lands in the next one, and that
// figure is drawn small (chapter 7: the Twins' feet halved Coilemur). So no
// picture may reach its cell's edge: neither the one that spills nor the one
// it lands on.
for (const { id } of COMICS)
  test(`every figure of ${id} fits its cell`, async ({ page }) => {
    await bootRigs(page, id);
    const reaching = await page.evaluate(async (src) => {
      const { roomOf } = await import(
        /* @vite-ignore */ `/@fs${src}cast/index.ts`
      );
      const { rigGame } = window as unknown as { rigGame: RigGame };
      return [...rigGame.paintStills()]
        .filter(([key, { picture: box }]) => {
          // (A pose's key starts with who it is: comic-actors.ts, poseKey.)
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
  });

// A figure whose art was never asked for is drawn in Phaser's placeholder,
// black with green lines, and nothing else says so (chapter 6: Pyranda's
// back, on the page before one she faces us in). So each comic is opened
// cold, and every panel played from its first moment to its last.
for (const { id } of COMICS)
  test(`every figure of ${id} is drawn in its own art, all through`, async ({
    page,
  }) => {
    // (Why a cast didn't paint is only said in the console: comic-stage.ts.)
    page.on("console", (m) => {
      if (m.type() === "error") console.error(`${id}: ${m.text()}`);
    });
    await page.goto("/");
    const missing = await page.evaluate(
      async ({ src, id, you }) => {
        const [{ COMICS }, { ComicStage }, { motionEnds }] = await Promise.all([
          import(/* @vite-ignore */ `/@fs${src}comics.ts`),
          import(/* @vite-ignore */ `/@fs${src}comic-stage.ts`),
          import(/* @vite-ignore */ `/@fs${src}comic-timing.ts`),
        ]);
        const comic = COMICS.find((c: { id: string }) => c.id === id) as Comic;
        const stage = await ComicStage.open(comic, you);
        const { rigs } = stage as unknown as { rigs?: LiveGame };
        if (!rigs) throw new Error(`${id}: its cast didn't paint`);
        const node = document.createElement("div");
        node.innerHTML = `<div class="sc-shot" style="position:fixed;inset:0;width:690px;height:245px"></div>`;
        document.body.append(node);
        const found = new Set<string>();
        for (const page of comic.pages)
          for (const [i, panel] of page.panels.entries()) {
            if (!stage.play(panel, node, false)) continue;
            for (let ms = 0; ms <= motionEnds(panel) + 100; ms += 100) {
              rigs.playing.start = performance.now() - ms;
              rigs.game.step(performance.now(), 16);
              const drawn = [...rigs.scene.children.list];
              for (const thing of drawn) {
                drawn.push(...(thing.list ?? []));
                if (/^__(MISSING|DEFAULT)$/.test(thing.texture?.key ?? ""))
                  found.add(`${page.id}, panel ${i + 1}`);
              }
            }
          }
        stage.close();
        return [...found];
      },
      { src: SRC, id, you: YOU },
    );
    expect(missing).toEqual([]);
  });

// Each part of a figure is drawn from a copy near the size it stands at
// (animation/shrunk-texture.ts), made as its panel first plays. A panel that
// plays again, after Back, starts from those copies: same figures, same place.
// Both plays run on one clock, frame by frame: a flame or a tail hangs on a
// spring and sways by when its panel began, so two plays begun a moment apart
// and jumped to their end differ by the sway alone.
for (const { id } of COMICS)
  test(`the figures of ${id} stand where they stood when a panel plays again`, async ({
    page,
  }) => {
    await page.goto("/");
    const moved = await page.evaluate(
      async ({ src, id, you }) => {
        const [{ COMICS }, { ComicStage }, { motionEnds }] = await Promise.all([
          import(/* @vite-ignore */ `/@fs${src}comics.ts`),
          import(/* @vite-ignore */ `/@fs${src}comic-stage.ts`),
          import(/* @vite-ignore */ `/@fs${src}comic-timing.ts`),
        ]);
        const comic = COMICS.find((c: { id: string }) => c.id === id) as Comic;
        const stage = await ComicStage.open(comic, you);
        const { rigs } = stage as unknown as { rigs?: LiveGame };
        if (!rigs) throw new Error(`${id}: its cast didn't paint`);
        const node = document.createElement("div");
        node.innerHTML = `<div class="sc-shot" style="position:fixed;inset:0;width:690px;height:245px"></div>`;
        document.body.append(node);
        const BEGINS = 60_000,
          FRAME = 40;
        let clock = BEGINS;
        performance.now = () => clock;
        /** Whether the panel has a live cast, now at its first moment. */
        const plays = (panel: ComicPanel) => {
          clock = BEGINS;
          return stage.play(panel, node, false);
        };
        /** The panel's columns and rows with something drawn, at its end. */
        const drawn = (ms: number) => {
          while (clock < BEGINS + ms) {
            clock += FRAME;
            rigs.game.step(clock, FRAME);
          }
          const { width, height } = rigs.game.canvas;
          const d = rigs.game.canvas
            .getContext("2d")!
            .getImageData(0, 0, width, height).data;
          const seen = new Uint8Array(width * height);
          for (let i = 0; i < seen.length; i++)
            seen[i] = d[i * 4 + 3] > 200 ? 1 : 0;
          return seen;
        };
        const found: string[] = [];
        for (const page of comic.pages)
          for (const [i, panel] of page.panels.entries()) {
            const ms = motionEnds(panel) + 1000;
            if (!plays(panel)) continue;
            const first = drawn(ms);
            plays(panel);
            const again = drawn(ms);
            let all = 0,
              off = 0;
            for (let k = 0; k < first.length; k++) {
              if (first[k]) all++;
              if (first[k] !== again[k]) off++;
            }
            if (off > all * 0.01)
              found.push(
                `${page.id}, panel ${i + 1}: ${((off / all) * 100).toFixed(1)}%`,
              );
          }
        stage.close();
        return found;
      },
      { src: SRC, id, you: YOU },
    );
    expect(moved).toEqual([]);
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
