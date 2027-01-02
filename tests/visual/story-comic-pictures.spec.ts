import { expect, test } from "@playwright/test";
import { closeContexts } from "./close-context";
import { pictureProblems } from "./comic-pictures";
import { openOver } from "./comic-reading";
import { BEFORE, lobby } from "./story-lobby";

// The check every page of every comic is read with (comic-reading.ts) must
// itself see one figure missing: the live cast covers its still.
test.use({ viewport: { width: 667, height: 375 }, hasTouch: true });
test.afterEach(({ browser }) => closeContexts(browser));

test("one figure without its picture is told of, emptied or never painted", async ({
  page,
}) => {
  await lobby(page, BEFORE);
  await openOver(page, "c8.reveal");
  expect(await pictureProblems(page)).toEqual([]);
  const who = await page
    .locator(".story-comic .sc-page.is-current canvas.sc-actor")
    .evaluateAll((stills: HTMLCanvasElement[]) => {
      const [first, second] = stills;
      first.width = 0;
      second.remove();
      return [first, second].map(({ dataset }) => dataset.who);
    });
  const problems = await pictureProblems(page);
  expect(problems).toHaveLength(2);
  expect(problems[0]).toContain(`nothing on ${who[0]}`);
  expect(problems[1]).toContain(`no picture of`);
});
