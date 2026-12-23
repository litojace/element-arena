import { expect, test, type Page } from "@playwright/test";
import { openLobby, settle } from "./helpers";

// When a friend joins or leaves, your fighter glides from where it stood to
// its new place and size (lobby-screen.ts, glide). It scales about its
// middle, so the glide starts from its middle too: measured from its feet, it
// snapped 11 px up on the first frame of a join and 7 px down on a leave.
const ME = "11111111-1111-4111-8111-111111111111";
const PAL = {
  id: "33333333-3333-4333-8333-333333333333",
  name: "Pal",
  character: "tidefin",
};

/** How far an edge may start from where it stood, in px: the row gives up
 *  about 1% as the party's bar shows, after the glide is measured. */
const SLACK = 3;

/** Your fighter's box before the party changes, and on its glide's first
 *  frame. */
const glideStart = (page: Page, pal: typeof PAL | null) =>
  page.evaluate(
    async ([me, pal]) => {
      const fighter = document.querySelector<HTMLElement>("#lobby-fighter")!;
      const box = () => {
        const { left, top, right, bottom } = fighter.getBoundingClientRect();
        return [left, top, right, bottom];
      };
      const before = box();
      (window as any).__sock.fire(
        "party",
        pal && {
          code: "PARTYE",
          leader: me,
          members: [{ id: me, name: "tester", character: "voltkit" }, pal],
        },
      );
      let glide: Animation | undefined;
      while (!(glide = fighter.getAnimations()[0]))
        await new Promise(requestAnimationFrame);
      glide.pause();
      glide.currentTime = 0;
      const start = box();
      glide.finish();
      return { before, start };
    },
    [ME, pal] as const,
  );

test("your fighter's glide starts where it stood", async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 852, height: 393 },
    isMobile: true,
    hasTouch: true,
  });
  try {
    const page = await context.newPage();
    const errors = await openLobby(page);
    await expect(page.locator("#lobby-fighter-art")).toHaveClass(/is-ready/);
    for (const pal of [PAL, null]) {
      await settle(page);
      const { before, start } = await glideStart(page, pal);
      const where = JSON.stringify({ joins: !!pal, before, start });
      for (const [i, edge] of before.entries())
        expect(Math.abs(start[i] - edge), where).toBeLessThanOrEqual(SLACK);
    }
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});
