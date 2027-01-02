import { test, type Page } from "@playwright/test";
import { openLobby, skipTour } from "../../tests/visual/helpers";
import { titlesPlayer } from "../../tests/visual/titles-player";

/**
 * The real screen on a phone SLOWER times slower than this machine: opening
 * the tab, listing every title, a fling right after that, one once settled,
 * the same two seconds with nothing moving, and a tap on a row. Alone on the
 * machine, or the numbers mean nothing.
 */
const SLOWER = Number(process.env.SLOWER ?? 6);
const ROUNDS = Number(process.env.ROUNDS ?? 3);
const middle = (v: number[]) => [...v].sort((a, b) => a - b)[v.length >> 1]!;

/** Milliseconds from a tap to the frame that shows its answer. */
const tap = (page: Page, selector: string) =>
  page.evaluate(
    (s) =>
      new Promise<number>((done) => {
        const from = performance.now();
        document.querySelector<HTMLElement>(s)!.click();
        requestAnimationFrame(() =>
          setTimeout(() => done(performance.now() - from)),
        );
      }),
    selector,
  );
/** Two seconds of frames, the list flung top to bottom or left alone. */
const frames = (page: Page, moves: boolean) =>
  page.evaluate(
    (moves) =>
      new Promise<{ fps: number; worst: number }>((done) => {
        const list = document.querySelector<HTMLElement>(".tl-list")!,
          far = list.scrollHeight - list.clientHeight,
          start = performance.now();
        let last = start,
          n = 0,
          worst = 0;
        list.scrollTop = 0;
        const step = (now: number) => {
          worst = Math.max(worst, now - last);
          last = now;
          n++;
          const t = (now - start) / 2000;
          if (moves) list.scrollTop = far * Math.min(1, t);
          if (t < 1) requestAnimationFrame(step);
          else done({ fps: n / 2, worst });
        };
        requestAnimationFrame(step);
      }),
    moves,
  );

test("what the list costs", async ({ browser }) => {
  test.setTimeout(300_000);
  const page = await browser.newPage({
    viewport: { width: 667, height: 375 },
    // A phone's: at 1, Chrome repaints the whole list for every frame.
    deviceScaleFactor: 2,
    hasTouch: true,
  });
  await titlesPlayer(page);
  await skipTour(page);
  await page.addInitScript(() => localStorage.setItem("ea-locale", "vi"));
  await openLobby(page);
  await page.click("#account-profile");
  const client = await page.context().newCDPSession(page);
  await client.send("Emulation.setCPUThrottlingRate", { rate: SLOWER });
  const got: Record<string, number[]> = {};
  const note = (name: string, value: number) =>
    (got[name] ??= []).push(Math.round(value));
  for (let round = 0; round < ROUNDS; round++) {
    await page.click('[data-ui-profile-tab="overview"]');
    await page.waitForTimeout(1500);
    note("open the tab, ms", await tap(page, '[data-ui-profile-tab="titles"]'));
    await page.waitForTimeout(1500);
    note("list every title, ms", await tap(page, '[data-title-kind="all"]'));
    const first = await frames(page, true);
    note("fling at once, fps", first.fps);
    note("fling at once, longest ms", first.worst);
    await page.waitForFunction(
      () => !document.querySelector(".tl-block:not(.is-drawn)"),
    );
    const settled = await frames(page, true);
    note("fling settled, fps", settled.fps);
    note("fling settled, longest ms", settled.worst);
    const still = await frames(page, false);
    note("still, fps", still.fps);
    note("still, longest ms", still.worst);
    note("tap a row, ms", await tap(page, ".tl-row:nth-child(3)"));
    await page.click('[data-title-kind="mine"]');
  }
  for (const [name, values] of Object.entries(got))
    console.log(`${name}: ${middle(values)} (${values.join(", ")})`);
  await page.close();
});
