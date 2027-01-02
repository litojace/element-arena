import { expect, test } from "vitest";
import {
  ACHIEVEMENT_MILESTONES,
  ACHIEVEMENT_SECTION_GIFTS,
  ACHIEVEMENTS,
  TITLES_NOT_COUNTED,
} from "../../packages/shared/src/achievements/catalogue";
import {
  MEDALS_IN_ALL,
  medalsDone,
  milestoneReached,
  NEW_COINS_IN_ALL,
  risesInOrder,
} from "../../packages/shared/src/achievements/tally";
import { ACHIEVEMENT_ITEMS } from "../../packages/shared/src/achievements/items";
import { SMALL_COINS } from "../../packages/shared/src/achievements/steps";
import { ACHIEVEMENT_TITLES } from "../../packages/shared/src/achievements/titles";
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

test("126 cards, 225 medals, each card's steps harder as they go", () => {
  expect(ACHIEVEMENTS).toHaveLength(126);
  expect(MEDALS_IN_ALL).toBe(225);
  expect(new Set(ACHIEVEMENTS.map((c) => c.id)).size).toBe(126);
  expect(ACHIEVEMENTS.filter((c) => !risesInOrder(c))).toEqual([]);
});

test("the whole catalogue leaves room for the secrets under 35,000 coins", () => {
  // Owner, 2 Jan 2027: the Shop's prices stay, so the gifts carry it.
  const all = NEW_COINS_IN_ALL.steps + NEW_COINS_IN_ALL.milestones;
  expect(all).toBe(32_970);
  // 46 cards were approved with their coins; the rest pay a small sum.
  const big = steps.filter((s) => s.coins === SMALL_COINS[s.tier]);
  expect(big).toHaveLength(125);
});

test("a step gives today's reward or a new gift, never both", () => {
  expect(steps.filter((s) => s.today && s.gift)).toEqual([]);
});

test("each new title is given once, in every language, at its step's tier", () => {
  const names = ACHIEVEMENT_TITLES.map((t) => t.name);
  expect(new Set(names).size).toBe(names.length);
  expect(names.filter((n) => shown.includes(n))).toEqual([]);
  for (const t of ACHIEVEMENT_TITLES) expect(titleTier(t.name)).toBe(t.tier);
});

test("each section has one gift, as hard as its hardest medal allows", () => {
  const sections = [...new Set(ACHIEVEMENTS.map((c) => c.section))];
  expect(ACHIEVEMENT_SECTION_GIFTS.map((g) => g.section).sort()).toEqual(
    sections.sort(),
  );
  for (const g of ACHIEVEMENT_SECTION_GIFTS) {
    const hardest = Math.max(
      ...ACHIEVEMENTS.filter((c) => c.section === g.section)
        .flatMap((c) => c.steps)
        .map((s) => tierRank(s.tier)),
    );
    // Of the new titles only the last milestone's is Mythical (owner).
    expect(tierRank(g.tier), g.section).toBe(
      Math.min(hardest, tierRank("legendary")),
    );
  }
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
      !ACHIEVEMENT_TITLES.some((t) => t.name === r.name) &&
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

test("only the last milestone's title is a new Mythical", () => {
  expect(
    ACHIEVEMENT_TITLES.filter((t) => t.tier === "mythic").map((t) => t.name),
  ).toEqual([ACHIEVEMENT_MILESTONES.at(-1)!.title]);
});

test("every new thing to wear has its row's facts, at its giver's tier", () => {
  const given = [
    ...ACHIEVEMENT_MILESTONES.flatMap((m) =>
      m.item ? [{ ...m.item, tier: m.tier }] : [],
    ),
    ...ACHIEVEMENT_SECTION_GIFTS.flatMap((g) =>
      (g.items ?? []).map((id) => ({ id, slot: "frame", tier: g.tier })),
    ),
  ];
  const facts = ACHIEVEMENT_ITEMS.map(({ id, slot, tier }) => ({
    id,
    slot,
    tier,
  }));
  const byId = (a: { id: string }, b: { id: string }) =>
    a.id.localeCompare(b.id);
  expect(facts.sort(byId)).toEqual(given.sort(byId));
});
