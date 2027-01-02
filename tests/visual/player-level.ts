import type { Page } from "@playwright/test";
import { skipTour } from "./helpers";

export const ACCOUNT = "11111111-1111-4111-8111-111111111111";
/** Total XP at the start of each level (packages/shared/src/journey.ts). */
export const XP = {
  1: 0,
  2: 100,
  3: 225,
  4: 375,
  5: 550,
  6: 750,
  7: 975,
} as const;
/** The harness's player at the start of `level`; `seen`: the level this
 *  browser last showed them the unlocks for. Call it before the page opens. */
export async function playerAt(
  page: Page,
  level: keyof typeof XP,
  o: { matches?: number; seen?: number } = {},
) {
  await skipTour(page);
  await page.addInitScript(
    ({ xp, level, matches, seen, account }) => {
      const w = window as any;
      // No boss open yet but by the level (packages/shared/src/raid-doors.ts).
      w.__raids = {
        clears: 0,
        highestPeril: 0,
        bestSeconds: 0,
        titles: [],
        cosmetics: [],
        loadout: {},
        bosses: {},
        doors: { level, clears: {}, story: [], kept: [] },
      };
      w.__economyPatch = {
        journey: {
          xp,
          recent: [],
          season: {
            id: "2026-10",
            xp: 0,
            week: "2026-W43",
            goals: {},
            completed: [],
          },
          unlocked: [],
        },
      };
      w.__accountPatch = { title: null, titleColor: null };
      w.__progress = {
        matches,
        wins: 0,
        fighters: {},
        achievements: [],
        season: { id: "2026-10", matches: 0, wins: 0 },
      };
      try {
        if (seen && localStorage.getItem(`arena-unlocks:${account}`) === null)
          localStorage.setItem(`arena-unlocks:${account}`, String(seen));
      } catch {
        /* No storage. */
      }
    },
    {
      xp: XP[level],
      level,
      matches: o.matches ?? 0,
      seen: o.seen,
      account: ACCOUNT,
    },
  );
}
/** They reach `level` with the page open, as by XP the server just gave. */
export const gainLevel = (page: Page, level: keyof typeof XP) =>
  page.evaluate(
    ({ xp, level }) => {
      const w = window as any;
      w.__economyPatch.journey.xp = xp;
      w.__raids.doors.level = level;
      w.__sock.fire("economy-changed");
    },
    { xp: XP[level], level },
  );
