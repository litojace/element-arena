import { expect, test, type Page } from "@playwright/test";
import type { ComicRigGame as RigGame } from "../../apps/client/src/story/comic/comic-rig-game";
import type { ComicYou } from "../../apps/client/src/story/comic/comic-stage";
import { COMICS } from "../../apps/client/src/story/comic/comics";

// The comic's rig game (comic-rig-game.ts) on its own, with no comic open.
const SRC = new URL("../../apps/client/src/story/comic/", import.meta.url)
  .pathname;

/** The player's champion: the one whose art reaches furthest. */
const YOU: ComicYou = { champion: "halcyra", skin: null };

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
      const { ROOM } = await import(
        /* @vite-ignore */ `/@fs${src}still-sheet.ts`
      );
      const { rigGame } = window as unknown as { rigGame: RigGame };
      return [...rigGame.paintStills()]
        .filter(
          ([, { picture: box }]) =>
            box.left <= -ROOM.left ||
            box.right >= ROOM.right ||
            box.top <= -ROOM.top ||
            box.bottom >= ROOM.bottom,
        )
        .map(([key, { picture: box }]) => `${key} ${JSON.stringify(box)}`);
    }, SRC);
    expect(reaching).toEqual([]);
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
