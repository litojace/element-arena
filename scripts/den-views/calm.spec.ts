// A den on Low graphics and with Reduce motion: a picture of each, alone and
// with four, and a check that nothing in it moves for 2.5 s.
//
//   CALM=<folder> DENS=locker npx playwright test \
//     --config scripts/den-views/playwright.config.ts calm --trace off
import { expect, test } from "@playwright/test";
import type { DenId } from "../../packages/shared/src/lobby-dens";
import {
  openLobbyAt,
  partyOf,
  showDenNow,
  standsStill,
} from "../../tests/visual/den-stage";

const out = process.env.CALM;
const SIZES = [
  { width: 844, height: 390, touch: true },
  { width: 1440, height: 900, touch: false },
];

test.describe("a calm den", () => {
  test.skip(!out, "CALM=<folder> takes them");
  for (const den of (process.env.DENS ?? "club").split(",") as DenId[])
    for (const mode of ["low", "reduced"] as const)
      for (const size of SIZES)
        test(`${den}, ${mode}, ${size.width}`, async ({ browser }) => {
          const { context, page } = await openLobbyAt(browser, size, den, {
            before: async (p) => {
              if (mode === "low")
                await p.addInitScript(() =>
                  localStorage.setItem("ea-graphics", "low"),
                );
              else await p.emulateMedia({ reducedMotion: "reduce" });
            },
          });
          for (const count of [1, 4]) {
            await partyOf(page, count, den);
            await showDenNow(page, den);
            await standsStill(page);
            await page.screenshot({
              path: `${out}/${den}-${mode}-${size.width}-p${count}.png`,
            });
            const running = await page.evaluate(() =>
              document
                .querySelector("#lobby-den")!
                .getAnimations({ subtree: true })
                .filter((loop) => loop.playState === "running")
                .map((loop) => (loop as CSSAnimation).animationName),
            );
            expect(running, `${den}, ${mode}: still moving`).toEqual([]);
            // The den alone, twice, without the fighters, who breathe, and a
            // clock's hands, which keep the player's time in every mode.
            const hidden = await page.addStyleTag({
              content:
                ".lobby-party, .den-hand { visibility: hidden !important }",
            });
            const before = await page.locator("#lobby-den").screenshot();
            await page.waitForTimeout(2500);
            const after = await page.locator("#lobby-den").screenshot();
            expect(
              await differs(page, before, after),
              `${den}, ${mode}: its picture changed`,
            ).toBe(0);
            await hidden.evaluate((style) => (style as Element).remove());
          }
          await context.close();
        });
});

/** How many pixels of two pictures differ by more than a trace. */
const differs = (page: import("@playwright/test").Page, a: Buffer, b: Buffer) =>
  page.evaluate(
    async (pictures) => {
      const [one, two] = await Promise.all(
        pictures.map(async (png) => {
          const bitmap = await createImageBitmap(
            await (await fetch(`data:image/png;base64,${png}`)).blob(),
          );
          const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
          const pen = canvas.getContext("2d")!;
          pen.drawImage(bitmap, 0, 0);
          return pen.getImageData(0, 0, bitmap.width, bitmap.height).data;
        }),
      );
      let count = 0;
      for (let i = 0; i < one!.length; i++)
        if (Math.abs(one![i]! - two![i]!) > 8) count++;
      return count;
    },
    [a.toString("base64"), b.toString("base64")],
  );
