import { expect, test } from "@playwright/test";
import { box, openLobby, settle } from "./helpers";
import { ISLAND, layoutProblems, setInsets } from "./ui-measure";

// A fighter's page on a wide phone held sideways (owner, 21 Dec 2026, a
// Moto G Stylus at 965 × 434: the fighter stood small in a fixed 210 px
// stage while the skills ran on across 643 px). The page beside the stage
// stops at 480 px and the stage takes the rest, the fighter growing with
// it (themes/poster/roster-stage.css). Small phones keep their layout.
const SIZES = [
  { width: 965, height: 434, stage: 360, rig: 260 },
  { width: 932, height: 430, stage: 330, rig: 260 },
  { width: 844, height: 390, stage: 250, rig: 225 },
  { width: 852, height: 393, stage: 210, rig: 190, island: true },
  { width: 667, height: 375, stage: 210, rig: 190 },
];
const SHOWN = ".ui-panel-host:not([data-ui-parked]) .roster-room";

for (const size of SIZES)
  test(`a fighter's page shares its width at ${size.width}x${size.height}`, async ({
    browser,
  }) => {
    test.setTimeout(150_000);
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      isMobile: true,
      hasTouch: true,
    });
    try {
      const page = await context.newPage();
      const errors = await openLobby(page);
      if (size.island) await setInsets(page, ISLAND);
      await page.click('.lobby-rail [data-lobby-action="fighters"]');
      await page.click('[data-roster-card="tidefin"]');
      await page.click('[data-roster-card="cindrake"]');
      await page.click("[data-roster-details]");
      await expect(page.locator(SHOWN)).toHaveAttribute(
        "data-roster-mode",
        "detail",
      );
      const rig = page.locator(".roster-stage .fighter-rig-stage");
      await expect(rig).toHaveClass(/is-ready/, { timeout: 60_000 });
      await page.click('[data-ui-rtab="skills"]');
      await settle(page);

      const stage = await box(page, ".roster-stage");
      const main = await box(page, `${SHOWN} .ui-split-main`);
      const frame = await box(page, ".roster-stage .roster-rig");
      expect(Math.round(stage.width), "the stage").toBeGreaterThanOrEqual(
        size.stage,
      );
      expect(Math.round(main.width), "the page beside it").toBeLessThanOrEqual(
        480,
      );
      expect(
        Math.round(frame.width),
        "the fighter's frame",
      ).toBeGreaterThanOrEqual(size.rig);
      // The name and the cooldown read as one row: no wide empty band.
      const row = await box(page, ".roster-skill");
      expect(row.width).toBeLessThanOrEqual(470);
      expect(
        await layoutProblems(page, {
          inset: size.island ? ISLAND : undefined,
          phone: true,
        }),
      ).toEqual([]);

      // The live fighter's canvas is sized once for its stage, not again
      // each frame (shop-preview.ts resizes it only on a resize).
      const sizes = await page
        .locator(".roster-stage .roster-rig > canvas")
        .evaluate(
          (c: HTMLCanvasElement) =>
            new Promise<string[]>((done) => {
              const seen = new Set<string>();
              let frames = 0;
              const step = () => {
                seen.add(`${c.width}x${c.height}`);
                if (++frames < 30) requestAnimationFrame(step);
                else done([...seen]);
              };
              requestAnimationFrame(step);
            }),
        );
      expect(sizes, "one canvas size across 30 frames").toHaveLength(1);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
