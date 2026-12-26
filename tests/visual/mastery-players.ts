import type { Locator, Page } from "@playwright/test";
import { FIGHTER_IDS } from "../../packages/shared/src/index";
import { openLobby } from "./helpers";
import { ISLAND, setInsets } from "./ui-measure";

/** Three players' records for the Mastery tab: new, middling, veteran. */
type Counts = [matches: number, wins: number, mastery?: number];
const fighters = (counts: Counts[]) =>
  Object.fromEntries(
    counts.flatMap(([matches, wins, mastery], i) =>
      matches
        ? [[FIGHTER_IDS[i], { matches, wins, mastery: mastery ?? matches }]]
        : [],
    ),
  );
const FIGHTERS = {
  new: fighters([]),
  // Voltkit: 71 played, 22 of them against Easy bots (MASTERY_RULE).
  middling: fighters([
    [71, 40, 49],
    [28, 12],
    [64, 39],
    [6, 2],
    [14, 8],
    [0, 0],
    [3, 1],
    [31, 17],
    [0, 0],
    [17, 9],
    [1, 0],
    [0, 0],
    [9, 4],
    [0, 0],
    [0, 0],
    [22, 13],
  ]),
  veteran: fighters(
    FIGHTER_IDS.map((_, i): Counts =>
      i === 6 ? [57, 30] : i === 13 ? [34, 15] : [60 + i * 17, 31 + i * 9],
    ),
  ),
};
export type MasteryPlayer = keyof typeof FIGHTERS;
export const MASTERY_PLAYERS = Object.keys(FIGHTERS) as MasteryPlayer[];

export function masteryProgress(who: MasteryPlayer) {
  const list = Object.values(FIGHTERS[who]) as {
    matches: number;
    wins: number;
  }[];
  const sum = (k: "matches" | "wins") => list.reduce((n, f) => n + f[k], 0);
  return {
    matches: sum("matches"),
    wins: sum("wins"),
    fighters: FIGHTERS[who],
    achievements: [],
    season: { id: "2026-12", matches: 0, wins: 0 },
  };
}

/** The profile's Mastery tab, open, for one of the three players. */
export async function openMasteryTab(
  page: Page,
  who: MasteryPlayer,
  o: { island?: boolean } = {},
) {
  await page.addInitScript((progress) => {
    (window as any).__progress = progress;
    // Every fighter in its own look (the harness's player wears a skin).
    (window as any).__economyPatch = { looks: {} };
  }, masteryProgress(who));
  const errors = await openLobby(page);
  if (o.island) await setInsets(page, ISLAND);
  await page.click("#account-profile");
  await page.locator('[data-ui-profile-tab="mastery"]').click();
  return { errors, panel: page.locator(".profile-panel") };
}

/** What the open road covers of the row above it, or cuts of its title. */
export const roadProblems = (panel: Locator) =>
  panel.evaluate((p) => {
    const box = p.querySelector(".ms-detail")!.getBoundingClientRect();
    const title = p.querySelector(".ms-step-title")!.getBoundingClientRect();
    const covered = [...p.querySelectorAll(".ms-tile .ui-bar")].filter((b) => {
      const r = b.getBoundingClientRect();
      return r.bottom > box.top && r.top < box.bottom;
    });
    return [
      ...covered.map((b) => `covers ${b.closest("button")!.ariaLabel}`),
      ...(title.right > box.right - 4
        ? ["the title runs out of the road"]
        : []),
    ];
  });
