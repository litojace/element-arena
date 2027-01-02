import { expect, test, type Page } from "@playwright/test";
import type { ComicStage as Stage } from "../../apps/client/src/story/comic/comic-stage";
import { strolled } from "../../apps/client/src/story/comic/comic-timing";
import type { ComicPanel } from "../../apps/client/src/story/comic/comic-types";

// Sunglasses on a playing figure (cast/sunglasses.ts), and the shadow that
// goes with one who walks in (comic-rig-game.ts), from the live scene itself.
const SRC = new URL("../../apps/client/src/story/comic/", import.meta.url)
  .pathname;

const WALK_MS = 2000;
const panel: ComicPanel = {
  backdrop: "promenade-arch",
  width: 1,
  ms: WALK_MS,
  actors: [
    {
      who: "tidefin",
      pose: "idle",
      facing: "right",
      glasses: { pair: "gold" },
      walkIn: { from: -30, ms: WALK_MS },
      spot: { x: 60, bottom: 14, height: 40 },
    },
    {
      who: "flash",
      pose: "idle",
      facing: "right",
      glasses: { pair: "gold" },
      spot: { x: 30, bottom: 14, height: 30 },
    },
  ],
};

/** The panel's stage opened, and its element, left on the window. */
async function openStage(page: Page) {
  await page.goto("/");
  await page.evaluate(
    async ({ src, panel }) => {
      const [{ ComicStage }, { buildPanel }] = await Promise.all([
        import(/* @vite-ignore */ `/@fs${src}comic-stage.ts`),
        import(/* @vite-ignore */ `/@fs${src}comic-panel.ts`),
      ]);
      const stage: Stage = await ComicStage.open(
        {
          id: "test",
          place: { before: "c5-t1" },
          element: "light",
          kicker: "story.ch5.kicker",
          title: "story.ch5.title",
          pages: [{ id: "one", panels: [panel] }],
        },
        { champion: "voltkit", skin: null },
      );
      const node: HTMLElement = buildPanel(
        panel,
        {
          pose: (a: never) => stage.still(a),
          figure: (_: never, { canvas }: { canvas: unknown }) => canvas,
        },
        0,
      );
      node.querySelector<HTMLElement>(".sc-shot")!.style.cssText =
        "position:fixed;inset:0;width:690px;height:245px";
      document.body.append(node);
      Object.assign(window, { glassesTest: { stage, node, panel } });
    },
    { src: SRC, panel },
  );
}

/** Each pair and the eyes it is on, `ms` into the panel, played afresh. */
const played = (page: Page, ms: number) =>
  page.evaluate((ms) => {
    const { stage, node, panel } = (
      window as unknown as {
        glassesTest: { stage: any; node: any; panel: any };
      }
    ).glassesTest;
    stage.play(panel, node, false);
    const { rigs } = stage;
    // Once for its parts to be fitted, then at the moment asked for.
    rigs.game.step(performance.now(), 16);
    rigs.playing.start = performance.now() - ms;
    // (Two frames so close look like a fast screen's: the cap skips one.)
    rigs.cap.reset();
    rigs.game.step(performance.now(), 16);
    const pairs = rigs.scene.children.list.flatMap((figure: any) => {
      const list = figure.list ?? [];
      const at = list.findIndex((o: any) =>
        o.texture?.key.startsWith("comic-worn-glasses-"),
      );
      if (at < 0) return [];
      const pair = list[at];
      return [
        {
          over: list[at - 1].texture.key as string,
          turned: pair.scaleX < 0,
          origin: pair.displayOriginX / pair.width,
          across: Math.abs(pair.scaleX) * pair.width,
        },
      ];
    });
    const [shade] = node.querySelectorAll(".sc-shade");
    return { pairs, shade: new DOMMatrix(getComputedStyle(shade).transform).e };
  }, ms);

test("a pair stays on its eyes, however often its panel plays", async ({
  page,
}) => {
  await openStage(page);
  const first = await played(page, WALK_MS + 100);
  expect(first.pairs).toHaveLength(2);
  for (const pair of first.pairs) {
    expect(pair.over).toContain("eyes");
    expect(pair.turned).toBe(true);
  }
  // Its picture was shrunk for the first play: the second must not take its
  // size, and so its place, from what is left of it.
  const again = await played(page, WALK_MS + 100);
  expect(again.pairs).toEqual(first.pairs);
});

test("a figure's shadow walks in with it", async ({ page }) => {
  await openStage(page);
  expect((await played(page, 10)).shade).toBeLessThan(-190);
  // As far as the figure has come by half its time, of the 207 px it walks.
  const gone = strolled(WALK_MS / 2, WALK_MS, { starts: false, stops: true });
  expect((await played(page, WALK_MS / 2)).shade).toBeCloseTo(
    -207 * (1 - gone),
    -1,
  );
  expect((await played(page, WALK_MS + 100)).shade).toBe(0);
  // Stepped on halfway: its still stands at the end, so its shadow does.
  await played(page, WALK_MS / 2);
  const left = await page.evaluate(() => {
    const { stage, node } = (
      window as unknown as { glassesTest: { stage: any; node: any } }
    ).glassesTest;
    stage.stop();
    return getComputedStyle(node.querySelector(".sc-shade")).transform;
  });
  expect(left).toBe("none");
});
