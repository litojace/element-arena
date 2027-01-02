import { afterEach, describe, expect, it } from "vitest";
import {
  ACHIEVEMENT_SECTION_GIFTS,
  ACHIEVEMENTS,
} from "../../packages/shared/src/achievements/catalogue";
import {
  TITLE_TIER_ROWS,
  titleKnown,
} from "../../packages/shared/src/title-tier";
import { LOCALES, useLanguage } from "../../apps/client/src/i18n";
import { MESSAGES } from "../../apps/client/src/i18n/all";
import {
  TITLE_KINDS,
  groupsOf,
  isStart,
  pageTitles,
  pickedOf,
  tally,
  type TitlesSource,
} from "../../apps/client/src/screens/titles/titles-model";

// The Titles page's list (docs/titles-page-2-0.md): every title the game has,
// how it is won and how far, sorted into kinds and tiers.
const title = (name: string, n = 1) => ({
  id: `00000000-0000-4000-8000-00000000000${n}`,
  name,
  description: "From an administrator.",
  color: "#ffbc65",
  active: true,
  createdAt: null,
});
const none = { total: 12, found: [], hidden: [] };
const nightOwl = (ref: string) => ({
  ref,
  tier: "rare",
  coins: 50,
  titles: ["Night Owl"],
  items: [],
  words: { en: { name: "Night Owl", goal: "Play at midnight" } },
});
const player = (extra: Partial<TitlesSource> = {}): TitlesSource => ({
  titles: [],
  title: null,
  progress: null,
  level: 0,
  ...extra,
});
const counted = (counts: Record<string, number>) =>
  player({
    achievements: { counts, done: [], claimed: [], medals: 0, secrets: none },
  });
const find = (d: TitlesSource, name: string) =>
  pageTitles(d).find((x) => x.name === name)!;

afterEach(() => useLanguage(MESSAGES.en));

describe("every title", () => {
  it("says what wins it, in all six languages", () => {
    const goals = new Set<string>();
    for (const { id } of LOCALES) {
      useLanguage(MESSAGES[id]);
      const wordless = pageTitles(player())
        .filter((x) => !x.goal.trim() || /\{\w+\}|titles\.\w/.test(x.goal))
        .map((x) => `${id}: ${x.name}: ${x.goal}`);
      expect(wordless).toEqual([]);
      goals.add(find(player(), "Legend").goal);
    }
    expect(goals.size).toBe(LOCALES.length);
  });
  it("is of one kind, and every kind has some", () => {
    const all = pageTitles(player());
    expect(all).toHaveLength(TITLE_TIER_ROWS.length);
    for (const kind of TITLE_KINDS)
      if (!["mine", "near", "secret"].includes(kind))
        expect(groupsOf(all, kind).length, kind).toBeGreaterThan(0);
    const counts = TITLE_KINDS.filter(
      (k) => !["mine", "near", "all"].includes(k),
    ).map((k) => tally(all, k).total);
    expect(counts.reduce((a, b) => a + b)).toBe(tally(all, "all").total);
  });
});

describe("how far", () => {
  // A title its deed gives by itself: one every server grants.
  const step = ACHIEVEMENTS.flatMap((card) =>
    card.steps.flatMap((s) =>
      (s.today?.titles ?? []).map((name) => ({ card, at: s.at, name })),
    ),
  ).find((x) => x.at > 1)!;
  it("says only what wins it while the server has no counts", () => {
    const x = find(player(), step.name);
    expect(x).toMatchObject({ have: 0, need: 1 });
    expect(x.goal).toBe(find(counted({}), step.name).goal);
    // What the player's own record tells is still counted.
    expect(find(player({ level: 3 }), "Rising Spark").have).toBe(3);
  });
  it("counts what the server counted", () => {
    const x = find(counted({ [step.card.metric]: step.at - 1 }), step.name);
    expect(x).toMatchObject({ have: step.at - 1, need: step.at });
    expect(x.claim).toBeUndefined();
  });
  it("never counts past its goal", () => {
    const x = find(counted({ [step.card.metric]: step.at + 9 }), step.name);
    expect(x).toMatchObject({ have: step.at, need: step.at });
  });
  // What is claimed: a secret found is, and no table lists it.
  const ref = "secret:night";
  const reached = (claimed: string[] = []) => {
    const d = counted({ [step.card.metric]: step.at - 1 });
    Object.assign(d.achievements!, {
      done: [ref],
      claimed,
      secrets: { ...none, found: [nightOwl(ref)] },
    });
    return d;
  };
  it("is claimed when the server says it is reached, never by its count", () => {
    const full = counted({ [step.card.metric]: step.at });
    expect(find(full, step.name).claim).toBeUndefined();
    expect(find(reached(), "Night Owl").claim).toBe(ref);
    expect(find(reached([ref]), "Night Owl")).toBeUndefined();
  });
  it("lists what waits to be claimed first, and apart from what is near", () => {
    const groups = groupsOf(pageTitles(reached()), "near");
    expect(groups.map((g) => g.head)).toEqual(["ready", "near"]);
    expect(groups[0]!.titles.map((x) => x.name)).toEqual(["Night Owl"]);
    const near = groups[1]!.titles.map((x) => x.name);
    expect(near).toContain(step.name);
    expect(near).not.toContain("Night Owl");
  });
  it("keeps the title just claimed shown, though it left the list", () => {
    const all = pageTitles(player({ titles: [title(step.name)] }));
    const near = groupsOf(all, "near");
    expect(pickedOf(all, near, step.name, step.name)!.name).toBe(step.name);
  });
  it("is done for one owned, whatever the counts say", () => {
    const d = { ...counted({}), titles: [title(step.name)] };
    const x = find(d, step.name);
    expect(x).toMatchObject({ have: step.at, owned: true });
    expect(x.claim).toBeUndefined();
  });
  it("shows the way to a raid's title, with its boss", () => {
    expect(find(player(), "Cragbreaker")).toMatchObject({
      kind: "raid",
      way: "raids",
      boss: "grumblecrag",
    });
  });
  it("knows a whole section's title", () => {
    for (const g of ACHIEVEMENT_SECTION_GIFTS)
      for (const name of (g.titles ?? []).filter(titleKnown))
        expect(find(counted({}), name).need, name).toBeGreaterThan(1);
  });
});

describe("the list", () => {
  const limited = TITLE_TIER_ROWS.find((r) => r.source === "legacy")!.name;
  it("counts a Limited title only for who has it, and lists the rest last", () => {
    const without = pageTitles(player());
    const withIt = pageTitles(player({ titles: [title(limited)] }));
    expect(tally(withIt, "all").total).toBe(tally(without, "all").total + 1);
    expect(groupsOf(without, "events").at(-1)!.head).toBe("ended");
    expect(
      groupsOf(withIt, "events")
        .at(-1)!
        .titles.map((x) => x.name),
    ).not.toContain(limited);
  });
  it("leads a tier with what is new, then what is yours", () => {
    const titles = [
      title("Cragbreaker", 1),
      title("Mountain Conqueror", 2),
      title("Spire Stormbreaker", 3),
    ];
    const all = pageTitles(
      player({ titles, led: new Set([`title-${titles[0]!.id}`]) }),
    );
    for (const g of groupsOf(all, "all")) {
      const owned = g.titles.map((x) => Number(x.owned));
      expect(owned).toEqual([...owned].sort((a, b) => b - a));
    }
    const tier = all.find((x) => x.name === "Cragbreaker")!.tier;
    expect(
      groupsOf(all, "all").find((g) => g.head === tier)!.titles[0]!.name,
    ).toBe("Cragbreaker");
  });
  it("opens on the title worn, and keeps the one tapped", () => {
    const d = player({
      titles: [title("Cragbreaker", 1), title("Mountain Conqueror", 2)],
      title: "Cragbreaker",
    });
    const all = pageTitles(d),
      mine = groupsOf(all, "mine");
    expect(pickedOf(all, mine, null)!.name).toBe("Cragbreaker");
    expect(pickedOf(all, mine, "Mountain Conqueror")!.name).toBe(
      "Mountain Conqueror",
    );
  });
  it("gives a new player the first titles to win, never an empty list", () => {
    const all = pageTitles(player());
    for (const kind of ["mine", "near"] as const) {
      expect(isStart(all, kind)).toBe(true);
      expect(groupsOf(all, kind)[0]!.titles).toHaveLength(3);
    }
  });
  it("lists an administrator's title under events, a found secret's under secrets", () => {
    const d = player({
      titles: [title("Helper", 1), title("Night Owl", 2)],
      achievements: {
        counts: {},
        done: [],
        claimed: [],
        medals: 0,
        secrets: {
          total: 12,
          hidden: [],
          found: [nightOwl("secret:night")],
        },
      } as TitlesSource["achievements"],
    });
    expect(find(d, "Helper")).toMatchObject({
      kind: "events",
      goal: "From an administrator.",
    });
    expect(find(d, "Night Owl")).toMatchObject({
      kind: "secret",
      goal: "Play at midnight",
    });
  });
});
