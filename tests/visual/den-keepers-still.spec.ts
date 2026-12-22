import { expect, test, type Page } from "@playwright/test";
import { DEN_KEEPER_IDS } from "../../packages/shared/src/den-keepers";
import { BODIES, inDen, openAt, party, SIZES } from "./den-keepers-stage";

// No small Keeper stands like a stuffed toy (LEAD, 22 Dec: Inkpurr on the
// wall, six seconds without a blink): whoever is at rest does something, or
// blinks, at least every five seconds (story/den-keepers/blinks.ts).
const FROZEN_MS = 5000;

/** The longest each went without a move of its own or a blink, ms. Its loop
 * (a breath, a hover) doesn't count: only a part that is played. */
const longestStill = (page: Page, ms: number) =>
  page.evaluate(
    (ms) =>
      new Promise<Record<string, number>>((done) => {
        const start = performance.now(),
          moved = new Map<string, number>(),
          longest: Record<string, number> = {};
        const look = () => {
          const now = performance.now(),
            alive = new Set(
              document
                .getAnimations()
                .filter((a) => !(a instanceof CSSAnimation))
                .map((a) =>
                  (a.effect as KeyframeEffect).target!.closest(".dk"),
                ),
            );
          for (const k of document.querySelectorAll<HTMLElement>(
            "#lobby-keepers .dk",
          )) {
            const id = k.dataset.keeper!;
            if (alive.has(k)) moved.set(id, now);
            longest[id] = Math.max(
              longest[id] ?? 0,
              now - (moved.get(id) ?? start),
            );
          }
          if (now - start < ms) requestAnimationFrame(look);
          else done(longest);
        };
        look();
      }),
    ms,
  );

for (const seats of [1, 4])
  test(`nobody stands without a move or a blink for five seconds (${seats} on the stage)`, async ({
    browser,
  }) => {
    test.setTimeout(150_000);
    const { context, page, errors } = await openAt(browser, SIZES[0], {
      friends: DEN_KEEPER_IDS,
      home: DEN_KEEPER_IDS,
    });
    try {
      if (seats > 1) await party(page, seats, DEN_KEEPER_IDS, "club");
      await expect.poll(() => inDen(page)).toEqual([...BODIES]);
      const still = await longestStill(page, 40_000);
      // Asleep, it only breathes.
      delete still.somnara;
      for (const [id, ms] of Object.entries(still))
        expect.soft(ms, `${id} stood still`).toBeLessThan(FROZEN_MS);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
