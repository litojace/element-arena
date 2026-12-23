import { expect, test, type Page } from "@playwright/test";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { snap } from "./helpers";
import { canvasesInMemory } from "./memory-canvases";
import type { Cell, StageOptions } from "./fawnfare-stage";

/**
 * Fawnfare's rig (story mode, step F b; apps/client/src/story/fawnfare/):
 * its pieces painted once into an atlas, then placed by Phaser each frame.
 * - At rest it is the owner's approved drawing (claude/story-fawnfare,
 *   92fa758), put back together from its pieces: nothing cut, nothing
 *   moved.
 * - Its four poses show in each view, with nothing painted while it moves.
 * VISUAL_SHOTS=<folder> saves the pictures.
 */
const ROOT = resolve(fileURLToPath(new URL("../..", import.meta.url)));
const STAGE = `/@fs${ROOT}/tests/visual/fawnfare-stage.ts`;

async function blank(page: Page) {
  await page.route("**/fawnfare-page", (r) =>
    r.fulfill({
      contentType: "text/html",
      body: "<!doctype html><body style='margin:0;background:#fff'></body>",
    }),
  );
  await page.goto("/fawnfare-page");
  // tsx names inner functions with a helper the page lacks.
  await page.evaluate("window.__name = (f) => f");
}

const show = (page: Page, o: StageOptions) =>
  page.evaluate(
    async ([url, o]) => {
      const m = await import(/* @vite-ignore */ url);
      return m.showFawnStage(o);
    },
    [STAGE, o] as const,
  );

const FACINGS = ["down", "left", "right", "up"] as const;

test.describe("Fawnfare's rig", () => {
  test.setTimeout(120_000);

  test("at rest it is the approved drawing, put back from its pieces", async ({
    page,
  }) => {
    await canvasesInMemory(page);
    await blank(page);
    const found: { case: string; share: number }[] = [];
    for (const stage of ["newborn", "tuned"] as const)
      for (const facing of ["down", "left", "up"] as const) {
        await page.evaluate(() =>
          document.querySelector("#fawn-stage")?.remove(),
        );
        const zoom = 3;
        await show(page, {
          cells: [{ stage, facing, move: "stand", t: 0, reduced: true }],
          zoom,
          q: zoom,
          background: "#dfe9d6",
        });
        const r = await page.evaluate(
          async ([url, stage, facing, zoom]) => {
            const m = await import(/* @vite-ignore */ url);
            return m.compareWithPicture(stage, facing, zoom, 48, "#dfe9d6");
          },
          [STAGE, stage, facing, zoom] as const,
        );
        found.push({ case: `${stage} ${facing}`, share: r.differ / r.drawn });
      }
    // Measured: 0 here (the cloud container), 0.2% of the creature's
    // pixels on CI's emulated GPU (edge pixels its WebGL blends a level
    // differently). A part out of place is far more: the body moved 1.5
    // art units is 3.3%. So up to 0.5% is edges, never a part.
    const off = found.filter((f) => f.share >= 0.005);
    expect(
      off,
      found.map((f) => `${f.case}: ${(f.share * 100).toFixed(2)}%`).join(", "),
    ).toEqual([]);
  });

  test("its four poses, in every view, painted once", async ({
    page,
  }, info) => {
    await blank(page);
    // Count every SVG picture made and every canvas drawn from while it moves.
    await page.evaluate(() => {
      const w = window as any;
      w.__made = 0;
      w.__drawn = 0;
      const decode = HTMLImageElement.prototype.decode;
      HTMLImageElement.prototype.decode = function () {
        w.__made++;
        return decode.call(this);
      };
      const draw = CanvasRenderingContext2D.prototype.drawImage;
      CanvasRenderingContext2D.prototype.drawImage = function (
        ...a: unknown[]
      ) {
        w.__drawn++;
        return (draw as any).apply(this, a);
      };
    });
    const moves = [
      ["stand", 0],
      ["walk", 0.16],
      ["walk", 0.48],
      ["hum", 0.2],
      ["headbutt", 0.2],
      ["headbutt", 0.46],
      ["sit", 0],
    ] as const;
    for (const stage of ["newborn", "tuned"] as const) {
      const cells: Cell[] = FACINGS.flatMap((facing) =>
        moves.map(([move, t]) => ({ stage, facing, move, t, time: 1 })),
      );
      await page.evaluate(() =>
        document.querySelector("#fawn-stage")?.remove(),
      );
      const before = await page.evaluate(() => (window as any).__made);
      const { anchors } = await show(page, {
        cells,
        zoom: 0.9,
        q: 1,
        cell: [200, 220],
        background: "#dfe9d6",
      });
      expect(anchors.every(Boolean), "every cell drew").toBe(true);
      // One picture painted for the whole stage, then none per frame.
      const painted = await page.evaluate(() => (window as any).__made);
      expect(painted - before).toBe(1);
      const drawn = await page.evaluate(async () => {
        const w = window as any;
        const start = w.__drawn,
          made = w.__made;
        for (let i = 0; i < 30; i++)
          w.__fawnGame.step(performance.now() + i * 16, 16);
        return { draws: w.__drawn - start, made: w.__made - made };
      });
      expect(drawn).toEqual({ draws: 0, made: 0 });
      await page.setViewportSize({
        width: Math.round(cells.length * 200 * 0.9),
        height: 198,
      });
      await snap(page, info, `fawnfare-poses-${stage}`);
    }
  });
});
