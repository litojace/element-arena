import { expect, test } from "@playwright/test";
import { openEmptyPage } from "./empty-page";

/*
 * The clock of a comic's playing panel (comic-rig-game.ts). Waking the game
 * draws a frame at once, and the browser stamps the frame after it with a
 * moment earlier: a move played from before its start had no pose, and a
 * figure lost its head for the rest of the page (chapter 5, 22 Dec 2026).
 */
const SRC = new URL("../../apps/client/src/story/comic/", import.meta.url)
  .pathname;

/** What is drawn: a figure's parts lie in containers. */
interface Drawn {
  x: number;
  y: number;
  rotation: number;
  texture?: { key: string };
  list?: Drawn[];
}
/** The rig game while it plays a panel, its clock in the test's hands. */
interface LiveGame {
  playing: { start: number };
  /** One frame, past the game's own frame cap, which may skip one. */
  frame(now: number): void;
  scene: { children: { list: Drawn[] } };
}

test("a frame stamped before the last one leaves every figure whole", async ({
  page,
}) => {
  await openEmptyPage(page);
  const lost = await page.evaluate(async (src) => {
    const [{ CHAPTER_1_OPENING }, { ComicStage }] = await Promise.all([
      import(/* @vite-ignore */ `/@fs${src}chapters/chapter-1-opening.ts`),
      import(/* @vite-ignore */ `/@fs${src}comic-stage.ts`),
    ]);
    // Halcyra cheers from the panel's first frame: her head looks about.
    const panel = {
      ...CHAPTER_1_OPENING.pages[0].panels[0],
      actors: [
        {
          who: "halcyra",
          pose: "victory",
          spot: { x: 50, bottom: 20, height: 40 },
        },
      ],
    };
    const comic = {
      ...CHAPTER_1_OPENING,
      pages: [{ id: "x", panels: [panel] }],
    };
    const stage = await ComicStage.open(comic, {
      champion: "halcyra",
      skin: null,
    });
    const { rigs } = stage as unknown as { rigs?: LiveGame };
    if (!rigs) throw new Error("the comic's cast didn't paint");
    const node = document.createElement("div");
    node.innerHTML = `<div class="sc-shot" style="position:fixed;inset:0;width:690px;height:245px"></div>`;
    document.body.append(node);
    stage.play(panel, node, false);
    const { start } = rigs.playing;
    const now = performance.now();
    for (const at of [now, start - 60, now + 20, now + 40]) rigs.frame(at);
    const found: string[] = [];
    const drawn = [...rigs.scene.children.list];
    for (const thing of drawn) {
      drawn.push(...(thing.list ?? []));
      if (![thing.x, thing.y, thing.rotation].every(Number.isFinite))
        found.push(thing.texture?.key ?? "a drawing");
    }
    stage.close();
    return found;
  }, SRC);
  expect(lost).toEqual([]);
});
