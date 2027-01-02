import { expect, test } from "vitest";
import {
  ACHIEVEMENT_MILESTONES,
  ACHIEVEMENTS,
  TITLES_NOT_COUNTED,
} from "../../packages/shared/src/achievements/catalogue";
import {
  MEDALS_IN_ALL,
  medalsDone,
  milestoneReached,
  risesInOrder,
} from "../../packages/shared/src/achievements/tally";
import { tierRank } from "../../packages/shared/src/cosmetic-tier";
import {
  TITLE_TIER_ROWS,
  titleKnown,
  titleTier,
} from "../../packages/shared/src/title-tier";

const steps = ACHIEVEMENTS.flatMap((card) =>
  card.steps.map((step) => ({ card: card.id, ...step })),
);
const shown = steps.flatMap((s) => s.today?.titles ?? []);

test("46 cards, 100 medals, each card's steps harder as they go", () => {
  expect(ACHIEVEMENTS).toHaveLength(46);
  expect(MEDALS_IN_ALL).toBe(100);
  expect(new Set(ACHIEVEMENTS.map((c) => c.id)).size).toBe(46);
  expect(ACHIEVEMENTS.filter((c) => !risesInOrder(c))).toEqual([]);
});

test("a title shown is one the game grants, once, at its own tier", () => {
  expect(shown.filter((name) => !titleKnown(name))).toEqual([]);
  expect(new Set(shown).size).toBe(shown.length);
  // A step with one title is as hard as that title says; one that shows a
  // title a boss is never easier than the rarest it names.
  const wrong = steps.filter((s) => {
    const names = s.today?.titles ?? [];
    const top = Math.max(...names.map((n) => tierRank(titleTier(n))));
    return names.length > 0 && top !== tierRank(s.tier);
  });
  expect(wrong.map((s) => `${s.card} ${s.at}`)).toEqual([]);
});

test("every title players earn is in the catalogue or left out on purpose", () => {
  const elsewhere = new Set(["legacy", "journey", "mastery"]);
  const missing = TITLE_TIER_ROWS.filter(
    (r) =>
      !elsewhere.has(r.source) &&
      !ACHIEVEMENT_MILESTONES.some((m) => m.title === r.name) &&
      !shown.includes(r.name) &&
      !(r.name in TITLES_NOT_COUNTED),
  );
  expect(missing.map((r) => r.name)).toEqual([]);
});

test("coins are never paid twice for one deed", () => {
  expect(steps.filter((s) => s.today?.coins && s.coins)).toEqual([]);
  expect(steps.filter((s) => !s.today?.coins && !s.coins)).toEqual([]);
});

test("the last milestone asks for the hardest fights, not only the count", () => {
  const last = ACHIEVEMENT_MILESTONES.at(-1)!;
  const all = Object.fromEntries(ACHIEVEMENTS.map((c) => [c.metric, 1e6]));
  expect(milestoneReached(last, all)).toBe(true);
  const noSummit = { ...all, spireFloor: 69 };
  expect(medalsDone(noSummit)).toBeGreaterThanOrEqual(last.medals);
  expect(milestoneReached(last, noSummit)).toBe(false);
});

test("a milestone's title has the milestone's tier, and no other goal", () => {
  for (const m of ACHIEVEMENT_MILESTONES) {
    expect(titleTier(m.title), m.title).toBe(m.tier);
    expect(shown, m.title).not.toContain(m.title);
  }
});
