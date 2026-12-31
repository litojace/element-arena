import { expect, test } from "@playwright/test";
import { pauseClock } from "./paused-clock";

// A paused clock stays where it was paused (paused-clock.ts). A step the
// clock had begun beside real time can end after the pause and set it back;
// here some of the page's real timers come late, so many of those steps do.

/** How late every third real timer comes (ms). */
const LATE = 40;

test("a paused clock is not set back by a step begun before it", async ({
  page,
}) => {
  await page.goto("about:blank");
  await page.evaluate((late) => {
    const wait = window.setTimeout.bind(window);
    let asked = 0;
    (window as { setTimeout: unknown }).setTimeout = (
      run: () => void,
      ms = 0,
    ) => wait(run, asked++ % 3 ? ms : ms + late);
  }, LATE);
  await page.clock.install();
  await page.evaluate(() => {
    const w = window as unknown as { __frames: number };
    w.__frames = 0;
    // A page always drawing, as the game is.
    const tick = () => {
      w.__frames++;
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
  const now = () => page.evaluate(() => Date.now()),
    frames = () =>
      page.evaluate(() => (window as unknown as { __frames: number }).__frames);
  for (let i = 0; i < 20; i++) {
    const at = new Date((await now()) + 1_000);
    await pauseClock(page, at);
    await new Promise((done) => setTimeout(done, LATE * 3));
    expect(await now(), `pause ${i}: the clock's time`).toBe(at.getTime());
    const drawn = await frames();
    await page.clock.runFor(100);
    expect(await frames(), `pause ${i}: frames after it`).toBeGreaterThan(
      drawn,
    );
    await page.clock.resume();
    await new Promise((done) => setTimeout(done, 30 + i));
  }
});

test("a page that answers after the moment has gone by is still paused", async ({
  page,
}) => {
  await page.goto("about:blank");
  await page.clock.install();
  const pauseAt = page.clock.pauseAt.bind(page.clock);
  let asked = 0;
  page.clock.pauseAt = async (moment) => {
    // The first answer comes a second too late.
    if (!asked++) await page.waitForTimeout(6_000);
    return pauseAt(moment);
  };
  await pauseClock(page);
  const now = () => page.evaluate(() => Date.now()),
    paused = await now();
  await page.waitForTimeout(300);
  expect(await now()).toBe(paused);
  expect(asked).toBeGreaterThan(1);
});
