import { resolve } from "node:path";
import { expect, test, type Page } from "@playwright/test";
import { framePicture, watchFrameCost } from "./frame-cost";
import { openHub, skipTour, snap } from "./helpers";
import {
  REPLAY_HEROES,
  replayPage,
  settleFight,
  startFight,
  stepFight,
} from "./replayed-fight";

/**
 * `?perf=1&try=1` (client perf/trial): a bot match that switches parts of its
 * drawing off in turn, for a slow phone to say what it is slow at.
 */
const TICKS_A_SECOND = 30;

async function botMatch(page: Page, address: string) {
  await page.clock.install();
  await skipTour(page);
  await openHub(page);
  await page.evaluate(() => {
    const w = window as any,
      emit = w.__sock.emit;
    w.__emitted = [];
    w.__sock.emit = function (...args: unknown[]) {
      w.__emitted.push(args);
      return emit.apply(this, args);
    };
  });
  await page.evaluate((to) => history.replaceState(null, "", to), address);
  await startFight(page, {
    mode: "teams",
    court: "ember-forge",
    heroes: REPLAY_HEROES.teams,
    level: "low",
    vsBot: "hard",
  });
  await settleFight(page);
}
const finish = async (page: Page) => {
  await page.evaluate(() => {
    const arena = (window as any).__arena;
    arena.phase = "finished";
    arena.winnerTeam = 0;
  });
  await stepFight(page, 2);
};
/** How the marks this fight's skills left on the floor are drawn now. */
const floorMarks = (page: Page) =>
  page.evaluate(() => {
    const marks = (
      (window as any).__battle.scene.scenes[0].children.list as any[]
    ).filter((o) => o.depth === -5);
    return {
      lines: marks.some((o) => o.commandBuffer?.length),
      pictures: marks.some(
        (o) => o.texture?.key === "fx-floor-marks" && o.visible,
      ),
    };
  });
const reports = (page: Page) =>
  page.evaluate(
    () =>
      (window as any).__emitted.filter(
        ([event]: [string]) => event === "battle-perf",
      ).length,
  );

test("a trial switches things off, gives them back, and ends in a table", async ({
  browser,
}, info) => {
  test.setTimeout(300_000);
  const page = await replayPage(browser, "low", { perf: true });
  await botMatch(page, "/?perf=1&try=1");
  const names = page.locator(".battle-nameplate").first(),
    hud = page.locator("#hud"),
    label = page.getByText(/^test: /);
  // Turns of three seconds: normal, then the page.
  for (let s = 0; s < 14 && !(await label.textContent())!.includes("page"); s++)
    await stepFight(page, TICKS_A_SECOND);
  await expect(label).toHaveText("test: no page over canvas");
  await expect(hud).toHaveCSS("opacity", "0");
  // The read-outs would be page over the canvas too, in every stretch.
  const readOuts = page.locator(".perf-overlay, .perf-hud");
  await expect(readOuts).toHaveCount(2);
  for (const readOut of await readOuts.all())
    await expect(readOut).toBeHidden();
  // Unseen, but still under the thumb.
  const joystick = (await page.locator(".joystick").boundingBox())!;
  expect(
    await page.evaluate(
      ([x, y]) =>
        !!document.elementFromPoint(x!, y!)?.closest("#mobile-controls"),
      [joystick.x + joystick.width / 2, joystick.y + joystick.height / 2],
    ),
  ).toBe(true);
  await stepFight(page, 3.5 * TICKS_A_SECOND);
  await expect(label).toHaveText("test: normal");
  await expect(hud).toHaveCSS("opacity", "1");
  await expect(names).toBeVisible();
  const words = names.locator(".player-name"),
    glow = await words.evaluate((e) => getComputedStyle(e).filter);
  expect(glow).toContain("drop-shadow");
  await expect(names).toHaveCSS("filter", "none");
  expect(await floorMarks(page)).toEqual({ lines: true, pictures: false });
  // Next, the canvas's mends: the marks on the floor are pictures.
  await stepFight(page, 3 * TICKS_A_SECOND);
  await expect(label).toHaveText("test: fresh buffers + marks");
  expect(await floorMarks(page)).toEqual({ lines: false, pictures: true });
  // Then the plates as they were: the glow on the plate that moves.
  await stepFight(page, 6 * TICKS_A_SECOND);
  await expect(label).toHaveText("test: plates blurred as before");
  await expect(names).toHaveCSS("filter", glow);
  await expect(words).toHaveCSS("filter", "none");
  expect(await floorMarks(page)).toEqual({ lines: true, pictures: false });

  await finish(page);
  const table = page.locator(".trial-table");
  await expect(table).toContainText("plates blurred as before");
  await expect(table).toContainText("not reached");
  await snap(page, info, "battle-trial-table");
  const box = (await table.boundingBox())!;
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.y).toBeGreaterThanOrEqual(0);
  // Still there once the match is left, and nothing cut off on a small phone.
  await expect(table).toContainText("Take a screenshot of this table");
  await page.setViewportSize({ width: 667, height: 375 });
  await page.getByRole("button", { name: "Back to menu" }).click();
  await page.clock.runFor(2000);
  await expect(page.locator("#battle")).toBeHidden();
  await expect(table).toBeVisible();
  await snap(page, info, "battle-trial-table-after");
  expect(
    await table.evaluate(
      (el) =>
        el.scrollHeight <= el.clientHeight && el.scrollWidth <= el.clientWidth,
    ),
  ).toBe(true);
  await table.getByRole("button", { name: "Close" }).click();
  await expect(table).toHaveCount(0);
  // Its pace was of a battle with parts missing: not one for the reports.
  expect(await reports(page)).toBe(0);
});

test("fresh vertex buffers paint the same picture", async ({ browser }) => {
  test.setTimeout(240_000);
  const page = await replayPage(browser, "low", { perf: true });
  await botMatch(page, "/?perf=1");
  await expect(page.getByText(/^test: /)).toHaveCount(0);
  await watchFrameCost(page);
  await page.evaluate(
    async (path) => {
      const w = window as any,
        { freshBuffers } = await import(path);
      w.__fresh = freshBuffers(w.__battle.renderer.gl);
    },
    `/@fs${resolve("apps/client/src/perf/trial/fresh-buffers.ts")}`,
  );
  const picture = async (fresh: boolean) => {
    await page.evaluate((on) => (window as any).__fresh(on), fresh);
    return framePicture(page);
  };
  const before = await picture(false),
    during = await picture(true),
    after = await picture(false);
  expect(during.equals(before), "with fresh buffers").toBe(true);
  expect(after.equals(before), "and back again").toBe(true);
  expect(
    await page.evaluate(() => (window as any).__battle.renderer.gl.getError()),
  ).toBe(0);
});
