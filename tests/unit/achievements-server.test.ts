import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  catchDeeds,
  fightDeeds,
} from "../../apps/server/src/achievements/deeds";
import {
  METRICS,
  metricSpec,
} from "../../apps/server/src/achievements/metrics";
import {
  achievementPlan,
  CATALOGUE,
} from "../../apps/server/src/achievements/plan";
import { SECRETS } from "../../apps/server/src/achievements/secrets";
import {
  ACHIEVEMENT_CLAIM_MOST,
  ACHIEVEMENT_REF,
  GIFT_CARDS,
} from "../../packages/shared/src/index";
import { PLAZA_FISH_TITLES } from "../../packages/shared/src/plaza-fish-titles";
import type { ActivityPlayer } from "../../packages/shared/src/shop";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";

const plan = achievementPlan();
const refs = [...plan.medals, ...plan.gifts].map((g) => g.ref);

describe("the plan the database gets", () => {
  it("names each goal once, with a ref it can store", () => {
    expect(new Set(refs).size).toBe(refs.length);
    expect(refs.filter((r) => !ACHIEVEMENT_REF.test(r))).toEqual([]);
    expect(refs.length).toBeLessThanOrEqual(ACHIEVEMENT_CLAIM_MOST);
  });
  it("leaves the gifts' own names to the gifts", () => {
    const own: string[] = Object.values(GIFT_CARDS);
    for (const card of [...CATALOGUE.cards, ...CATALOGUE.secrets])
      expect(own).not.toContain(card.id);
  });
  it("pays what one claim may pay, for a number above zero", () => {
    for (const g of [...plan.medals, ...plan.gifts]) {
      expect(g.coins, g.ref).toBeGreaterThanOrEqual(0);
      expect(g.coins, g.ref).toBeLessThanOrEqual(2000);
    }
    for (const m of plan.medals) expect(m.at, m.ref).toBeGreaterThan(0);
  });
  it("only waits for cards there are", () => {
    const cards = new Set(CATALOGUE.cards.map((c) => c.id));
    for (const g of plan.gifts)
      for (const c of g.cards)
        expect(cards, `${g.ref} needs ${c}`).toContain(c);
  });
  it("asks for a metric or a counter the page offers, never a typo", () => {
    const page = readFileSync("docs/achievements-server.md", "utf8");
    const offered = [...page.matchAll(/`([a-z0-9-]+(?::[^`]*)?)`/g)].map(
      (m) => m[1].split("<")[0],
    );
    const unknown = Object.keys(plan.metrics).filter(
      (m) =>
        !Object.hasOwn(METRICS, m) &&
        !offered.some((o) => (o.endsWith(":") ? m.startsWith(o) : m === o)),
    );
    expect(unknown).toEqual([]);
  });
});

describe("the metrics", () => {
  it("read a counter by its own name when it isn't one of them", () => {
    expect(metricSpec("raid-wins:gloomshade")).toEqual({
      name: "raid-wins:gloomshade",
    });
    expect(metricSpec("toString")).toEqual({ name: "toString" });
  });
  it("follow the story and the pond as they are", () => {
    expect(METRICS.keepers).toMatchObject({
      of: STORY_CHAPTERS.slice(0, -1).map((c) => `story:stage:${c.finale}`),
    });
    const night = PLAZA_FISH_TITLES.find((t) => t.name === "Night Shift")!;
    expect((METRICS.nightFishAll as { every: string[] }).every).toHaveLength(
      (night.goal as { fish: string[] }).fish.length,
    );
  });
});

describe("the secrets", () => {
  /** Every source file the app is built from. */
  const sources = (dir: string): string[] =>
    readdirSync(dir, { withFileTypes: true }).flatMap((f) =>
      f.isDirectory()
        ? sources(`${dir}/${f.name}`)
        : /\.tsx?$/.test(f.name)
          ? [`${dir}/${f.name}`]
          : [],
    );
  it("aren't in anything the app is built from", () => {
    const words = SECRETS.flatMap((s) => [
      `"${s.id}"`,
      ...Object.values(s.words).flatMap((w) => [w.name, w.goal]),
    ]);
    for (const file of [
      ...sources("apps/client/src"),
      ...sources("packages/shared/src"),
    ]) {
      const text = readFileSync(file, "utf8");
      expect(text, file).not.toContain("server/src/achievements");
      for (const w of words)
        expect(text.includes(w), `${file} holds a secret`).toBe(false);
    }
  });
  it("have a name and a goal in every language", () => {
    for (const s of SECRETS)
      for (const [language, w] of Object.entries(s.words))
        expect(w.name && w.goal, `${s.id} in ${language}`).toBeTruthy();
  });
});

describe("what a fight's end adds", () => {
  const player = (more: Partial<ActivityPlayer> = {}): ActivityPlayer => ({
    accountId: "a",
    character: "voltkit",
    won: true,
    vsPeople: true,
    botLevel: null,
    mode: "duel",
    knockedOut: false,
    skillUses: 9,
    ults: 2,
    healed: 40.6,
    dashes: 300,
    orbs: 3,
    activeSeconds: 100,
    ...more,
  });
  const receipt = (players: ActivityPlayer[]) =>
    fightDeeds({ id: "match:1", kind: "match", day: "2027-01-02", players });
  it("is the receipt's own numbers, whole", () => {
    expect(receipt([player()])).toEqual({
      id: "match:1",
      players: [
        {
          accountId: "a",
          add: {
            ultimates: 2,
            skills: 9,
            healed: 41,
            minutes: 2,
            dashes: 40,
            "fight-orbs": 3,
          },
          most: { "ultimates-most": 2 },
        },
      ],
    });
  });
  it("keeps an Arcade twist once won, and only then", () => {
    const most = (won: boolean) =>
      receipt([player({ arcade: "crown-chase", won })]).players[0].most;
    expect(most(true)).toHaveProperty("arcade-won:crown-chase", 1);
    expect(most(false)).not.toHaveProperty("arcade-won:crown-chase");
  });
  it("is nothing for who left or sat it out", () => {
    expect(
      receipt([player({ abandoned: true }), player({ participated: false })])
        .players,
    ).toEqual([]);
  });
  it("counts a perfect catch under its own receipt, and no other", () => {
    expect(
      catchDeeds("a", { kind: "fish", receipt: "r1", perfect: true }),
    ).toEqual({
      id: "catch:r1",
      players: [{ accountId: "a", add: { "perfect-catches": 1 } }],
    });
    expect(catchDeeds("a", { kind: "fish", receipt: "r1" })).toBeNull();
    expect(catchDeeds("a", { kind: "orb" })).toBeNull();
  });
});
