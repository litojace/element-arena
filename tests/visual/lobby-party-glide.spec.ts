import { expect, test, type Page } from "@playwright/test";
import { openLobby, settle } from "./helpers";

// Your fighter glides from where it stood to its new place, never a snap
// (lobby-screen.ts, glide): when a friend joins or leaves, and when its aura
// comes or goes in sight, which lifts the stage (themes/poster/lobby.css,
// .has-aura). It scales about its middle, so the glide starts from its middle
// too: measured from its feet, it snapped 11 px up on the first frame of a
// join and 7 px down on a leave.
const ME = "11111111-1111-4111-8111-111111111111";
const PAL = {
  id: "33333333-3333-4333-8333-333333333333",
  name: "Pal",
  character: "tidefin",
};
/** How far an edge may start from where it stood, in px: the row gives up
 *  about 1% as the party's bar shows, after the glide is measured. */
const SLACK = 3;

type Change =
  { party: typeof PAL | null; aura?: never } | { aura: string | null };

/** Your fighter's box before the change, on its glide's first frame and once
 *  it stands still. */
const glideOn = (page: Page, change: Change) =>
  page.evaluate(
    async ([me, change]) => {
      const fighter = document.querySelector<HTMLElement>("#lobby-fighter")!;
      const box = () => {
        const { left, top, right, bottom } = fighter.getBoundingClientRect();
        return [left, top, right, bottom];
      };
      /** The page's own copy of a client module. */
      const own = (path: string) =>
        import(
          performance
            .getEntriesByType("resource")
            .map((entry) => entry.name)
            .find((name) => name.includes(`/apps/client/src/${path}`))!
        );
      const [state, hub] = await Promise.all([
        own("app/app-state.ts"),
        own("lobby/hub.ts"),
      ]);
      const before = box();
      if ("party" in change) {
        const you = { id: me, name: "tester", character: "voltkit" };
        (window as any).__sock.fire(
          "party",
          change.party && {
            code: "PARTYE",
            leader: me,
            members: [you, change.party],
          },
        );
      } else {
        state.accountsUI.raidLook = { aura: change.aura };
        hub.syncLobby(true);
      }
      let glide: Animation | undefined;
      const until = performance.now() + 5000;
      while (!(glide = fighter.getAnimations()[0])) {
        if (performance.now() > until)
          throw new Error(
            `no glide: ${JSON.stringify({ before, now: box() })}`,
          );
        await new Promise(requestAnimationFrame);
      }
      glide.pause();
      glide.currentTime = 0;
      const start = box();
      glide.finish();
      return { before, start, after: box() };
    },
    [ME, change] as const,
  );

for (const [what, changes] of [
  ["a friend joins and leaves", [{ party: PAL }, { party: null }]],
  ["its aura comes and goes", [{ aura: "spark-aura" }, { aura: null }]],
] as [string, Change[]][])
  test(`your fighter glides from where it stood: ${what}`, async ({
    browser,
  }) => {
    const context = await browser.newContext({
      viewport: { width: 852, height: 393 },
      isMobile: true,
      hasTouch: true,
    });
    try {
      const page = await context.newPage();
      const errors = await openLobby(page);
      await expect(page.locator("#lobby-fighter-art")).toHaveClass(/is-ready/);
      for (const change of changes) {
        await settle(page);
        const { before, start, after } = await glideOn(page, change);
        const where = JSON.stringify({ change, before, start, after });
        for (const [i, edge] of before.entries())
          expect(Math.abs(start[i] - edge), where).toBeLessThanOrEqual(SLACK);
        // It did move: there was a glide to check.
        expect(Math.abs(after[3] - before[3]), where).toBeGreaterThan(SLACK);
      }
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
