import { expect, test, type Browser, type Page } from "@playwright/test";
import { openLobby } from "./helpers";

// The Lobby holds still behind what covers it (lobby.css): under a full hub
// panel the parts it covers (data-ui-covered) pause whatever moves in them,
// and behind a dialog the Lobby's own animations pause by name. It moves
// again once they close. The den alone keeps moving there (owner, 10 Dec
// 2026: it stopped and looked stuck after every panel; it pauses only under
// a full-screen layer, lobby-dens.spec.ts). The pause must not cost a
// restyle of its own: a rule on
// `.lobby-layer.is-covered > :not(.ui-panel-host) *` restyled every Lobby
// element a second time on every open and close (900-1,500 of them) and
// missed pseudo-elements, so PLAY's glow and sweep ran on under a screen
// (Nov 2026).

/** Every CSS animation in the Lobby outside the open screen, and its state. */
const lobbyMotion = (page: Page) =>
  page.evaluate(() => {
    const layer = document.querySelector(".lobby-layer")!;
    return document
      .getAnimations()
      .filter((a): a is CSSAnimation => {
        const target = (a.effect as KeyframeEffect | null)?.target;
        return (
          a instanceof CSSAnimation &&
          !!target &&
          layer.contains(target) &&
          !target.closest(".ui-panel-host")
        );
      })
      .map((a) => {
        const effect = a.effect as KeyframeEffect;
        const t = effect.target!;
        return {
          what: `${a.animationName} on ${t.id ? `#${t.id}` : `.${t.classList[0]}`}${effect.pseudoElement ?? ""}`,
          state: a.playState,
        };
      });
  });
const moving = async (page: Page) =>
  (await lobbyMotion(page))
    .filter((m) => m.state === "running")
    .map((m) => m.what);
/**
 * The den's pieces: the one thing that keeps moving under a panel. A
 * swaying piece's gust and stir run on boxes inside it (docs/lobby-dens.md,
 * "Moving pieces, composited").
 */
const ofDen = (what: string) => / on \.den-(m|gust|stir)$/.test(what);

/** Every CSS animation in the Lobby that runs for ever. */
const lobbyLoops = (page: Page) =>
  page.evaluate(() => {
    const layer = document.querySelector(".lobby-layer")!;
    return document
      .getAnimations()
      .filter((a): a is CSSAnimation => {
        const target = (a.effect as KeyframeEffect | null)?.target;
        return (
          a instanceof CSSAnimation &&
          !!target &&
          layer.contains(target) &&
          a.effect?.getTiming().iterations === Infinity
        );
      })
      .map((a) => {
        const t = (a.effect as KeyframeEffect).target!;
        return `${a.animationName} on ${t.id ? `#${t.id}` : `.${t.classList[0]}`}`;
      });
  });
/** `what` never runs while `ms` pass (sampled every 100 ms). */
async function neverRuns(page: Page, what: string, ms = 6000) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    expect(await moving(page)).not.toContain(what);
    await page.waitForTimeout(100);
  }
}

test("nothing in the Lobby but the den moves under a screen or behind a dialog, and it moves again after", async ({
  page,
}) => {
  test.setTimeout(90_000);
  await page.setViewportSize({ width: 844, height: 390 });
  // Poster runs no loop for ever in the Lobby but the den's
  // (docs/ui-themes.md): PLAY's glint is one 0.7 s sweep about every 5 s,
  // on a pseudo-element, put on by glint.ts. A spinning badge stands for whatever a cosmetic might
  // animate in the Lobby's stage.
  const glint = "poster-glint on #lobby-play::after";
  const spin = "lobby-idle on .test-spin";
  const errors = await openLobby(page);
  await page.evaluate(() => {
    const spin = document.createElement("i");
    spin.className = "test-spin";
    spin.style.cssText =
      "position:absolute;width:4px;height:4px;animation:lobby-idle 1s infinite";
    document.querySelector(".lobby-layer .lobby-stage")!.append(spin);
  });
  const glints = () =>
    expect
      .poll(() => moving(page), { timeout: 12_000, intervals: [100] })
      .toContain(glint);
  await expect.poll(() => moving(page)).toContain(spin);
  await glints();
  // The den behind the stage is Poster's one loop in the Lobby, by the
  // owner's leave (4 Dec 2026, docs/lobby-dens.md): its pieces are .den-m.
  // Under a panel or a dialog it alone moves on (the checks below).
  const loops = await lobbyLoops(page);
  expect(loops.some(ofDen)).toBe(true);
  expect(loops.filter((l) => !ofDen(l))).toEqual([spin]);

  // A full panel covers the Lobby: everything under it but the den is
  // paused, and PLAY does not glint.
  await page.click('.lobby-rail [data-lobby-action="fighters"]');
  await expect(
    page.locator(".ui-panel-host:not([data-ui-parked]) .roster-room"),
  ).toBeVisible();
  await expect
    .poll(async () => (await moving(page)).filter((m) => !ofDen(m)))
    .toEqual([]);
  expect((await lobbyMotion(page)).map((m) => m.what)).toContain(spin);
  expect((await moving(page)).some(ofDen)).toBe(true);
  await neverRuns(page, glint);
  // Closed: it moves again.
  await page
    .locator(".ui-panel-host:not([data-ui-parked]) [data-ui-close]")
    .click();
  await expect(page.locator(".lobby-layer")).not.toHaveClass(/is-covered/);
  await expect.poll(() => moving(page)).toContain(spin);
  await glints();

  // The game's dialog (Settings and the others draw in it): the Lobby's
  // own animations pause, PLAY's glint with them.
  await page.evaluate(() =>
    document.querySelector<HTMLDialogElement>("dialog")!.showModal(),
  );
  await expect(page.locator(".lobby-layer")).toHaveClass(/is-covered/);
  expect((await moving(page)).some(ofDen)).toBe(true);
  await neverRuns(page, glint);
  await page.evaluate(() =>
    document.querySelector<HTMLDialogElement>("dialog")!.close(),
  );
  await expect(page.locator(".lobby-layer")).not.toHaveClass(/is-covered/);
  await expect.poll(() => moving(page)).toContain(spin);
  await glints();
  expect(errors).toEqual([]);
});

/** How many recalculations restyled 500 elements or more while `act` ran
 * (Chromium's trace counts them: the same on a fast or a slow machine). */
async function bigRestyles(
  browser: Browser,
  page: Page,
  act: () => Promise<void>,
) {
  await browser.startTracing(page, { categories: ["devtools.timeline"] });
  await act();
  await page.waitForTimeout(1000);
  const events = JSON.parse((await browser.stopTracing()).toString())
    .traceEvents as {
    name: string;
    ph: string;
    args?: { elementCount?: number };
  }[];
  return (
    events
      .filter((e) => e.name === "UpdateLayoutTree" && e.ph === "X")
      .map((e) => e.args?.elementCount ?? 0)
      // 500: the Lobby has fewer elements since PLAY's mode screen took the
      // mode menu's place (5 Dec 2026): a Fighters open restyles 599, once.
      .filter((n) => n >= 500)
  );
}

test("a full screen's repeat open and its close restyle the Lobby once", async ({
  page,
  browser,
}) => {
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 844, height: 390 });
  const errors = await openLobby(page);
  const shown = (sel: string) =>
    page.locator(`.ui-panel-host:not([data-ui-parked]) ${sel}`).first();
  const close = () =>
    page
      .locator(
        ".ui-panel-host:not([data-ui-parked]):not([data-ui-leaving]) [data-ui-close]",
      )
      .first()
      .click();
  const report: Record<string, number[]> = {};
  for (const [action, sel] of [
    ["fighters", ".roster-room"],
    ["shop", ".fit-room"],
  ] as const) {
    // The first open builds the screen (and loads its pictures): judged on
    // the repeat open, kept or not.
    await page.click(`.lobby-rail [data-lobby-action="${action}"]`);
    await expect(shown(sel)).toBeVisible();
    await page.waitForTimeout(1500);
    await close();
    await page.waitForTimeout(1500);
    report[`${action} open`] = await bigRestyles(browser, page, async () => {
      await page.click(`.lobby-rail [data-lobby-action="${action}"]`);
      await expect(shown(sel)).toBeVisible();
    });
    await page.waitForTimeout(1200);
    report[`${action} close`] = await bigRestyles(browser, page, close);
    await page.waitForTimeout(1200);
  }
  for (const [what, counts] of Object.entries(report))
    expect(counts.length, `${what}: ${counts.join(" + ")} elements`).toBe(1);
  expect(errors).toEqual([]);
});
