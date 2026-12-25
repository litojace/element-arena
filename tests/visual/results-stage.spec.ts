// In a group, the winner's victory scene plays first with nobody in its way;
// then the others come in (results/stage/stage.ts). A tap skips to that.
import { expect, test, type Page } from "@playwright/test";
import { ENDS, PHONE, SIZE, playOut } from "../../scripts/results-2-0/ends";

test.use({ viewport: SIZE, isMobile: true, hasTouch: true });

const OWNER = { ...PHONE, victory: "twin-spark" };
const end = (name: string) => ENDS.find((e) => e.name === name)!;
const scene = (page: Page) => page.locator(".rx-scene");
/** How much of each other fighter (and the podium) shows. */
const others = (page: Page) =>
  page
    .locator(".rx-scene > :is(.rx-actor:not(.is-you), .rx-podium)")
    .evaluateAll((all) =>
      all
        .filter((el) => (el as HTMLElement).offsetHeight)
        .map((el) => Number(getComputedStyle(el).opacity)),
    );

for (const name of ["raid-four", "teams-win"])
  test(`${name}: you celebrate alone, then your side comes in`, async ({
    page,
  }) => {
    await playOut(page, end(name), OWNER);
    await expect(scene(page)).toHaveClass(/is-solo/);
    expect(Math.max(...(await others(page)))).toBe(0);
    await expect(scene(page)).not.toHaveClass(/is-solo/, { timeout: 20_000 });
    await expect.poll(async () => Math.min(...(await others(page)))).toBe(1);
  });

test("a tap brings the others in at once", async ({ page }) => {
  await playOut(page, end("raid-four"), OWNER);
  await expect(scene(page)).toHaveClass(/is-solo/);
  // Timed in the page, from the touch itself: the tap waits for the boss to
  // have fallen, as the words do.
  const waited = page.evaluate(
    () =>
      new Promise<number>((done) => {
        const stage = document.querySelector(".rx-scene")!;
        addEventListener(
          "pointerdown",
          () => {
            const touched = performance.now();
            new MutationObserver((_, watch) => {
              if (stage.classList.contains("is-solo")) return;
              watch.disconnect();
              done(performance.now() - touched);
            }).observe(stage, { attributeFilter: ["class"] });
          },
          { capture: true, once: true },
        );
      }),
  );
  await page.locator(".rx-words").tap();
  // Half its fade of 500 ms; the scene itself lasts seconds more.
  expect(await waited).toBeLessThan(1500);
  await expect.poll(async () => Math.min(...(await others(page)))).toBe(1);
});

test("without a scene of your own, everyone is there from the start", async ({
  page,
}) => {
  await playOut(page, end("raid-four"), PHONE);
  await expect(scene(page)).not.toHaveClass(/is-solo/);
  expect(Math.min(...(await others(page)))).toBe(1);
});
