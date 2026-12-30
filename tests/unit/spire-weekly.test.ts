import { describe, expect, it } from "vitest";
import { RULES, fullHealthOf } from "../../packages/shared/src/index";
import { addDays } from "../../packages/shared/src/pacific-week";
import {
  SPIRE_BUILT_ZONES,
  SPIRE_FLOORS,
} from "../../packages/shared/src/spire";
import {
  floorSetProblem,
  setScale,
} from "../../packages/shared/src/spire-floor-set";
import {
  SPIRE_WEEKLY_FLOORS,
  SPIRE_WEEKLY_PRIZES,
  SPIRE_WEEKLY_REWARDS,
  SPIRE_WEEKLY_RULE_IDS,
  nextWeeklyPrize,
  spireWeekly,
  spireWeeklyRule,
  spireWeeklySet,
  type SpireWeeklyRule,
} from "../../packages/shared/src/spire-weekly";
import { createSpireArena } from "../../apps/server/src/spire";
import {
  createWeeklyRoom,
  weekOver,
  weeklyProblem,
  weeklyRuleEffects,
} from "../../apps/server/src/spire-weekly";
import { prepareSpire } from "../../apps/server/src/spire-start";

const DT = 1 / RULES.tick;
const CYCLE = SPIRE_WEEKLY_RULE_IDS.length * SPIRE_BUILT_ZONES.length;
const weeks = Array.from({ length: CYCLE * 2 }, (_, i) =>
  spireWeekly(addDays("2026-01-05", i * 7)),
);

describe("the weeks", () => {
  it("each have five floors a room of their zone can play, the captain last", () => {
    for (const w of weeks) {
      expect(w.floors).toHaveLength(SPIRE_WEEKLY_FLOORS);
      expect(floorSetProblem(spireWeeklySet(w, "normal"), w.zone)).toBe(
        undefined,
      );
      expect(w.floors.map((f) => SPIRE_FLOORS[f].kind)).toEqual([
        "wave",
        "wave",
        "wave",
        "wave",
        "elite",
      ]);
      expect(w.floors.every((f) => SPIRE_FLOORS[f].zone === w.zone)).toBe(true);
    }
  });
  it("bring every rule to every zone before one comes back", () => {
    const pairs = weeks.slice(0, CYCLE).map((w) => `${w.rule} ${w.zone}`);
    expect(new Set(pairs).size).toBe(CYCLE);
  });
  it("never repeat a rule, a zone or a floor the week after", () => {
    for (const [i, w] of weeks.slice(1).entries()) {
      expect(w.rule).not.toBe(weeks[i].rule);
      expect(w.zone).not.toBe(weeks[i].zone);
    }
    // The zone's next turn borrows its other wave floors.
    const [a, b] = [weeks[0], weeks[7]];
    expect(b.zone).toBe(a.zone);
    expect(a.floors.filter((f) => b.floors.includes(f))).toHaveLength(1);
  });
  it("hold from Monday to Sunday", () => {
    for (let d = 0; d < 7; d++)
      expect(spireWeekly(addDays("2026-12-28", d))).toEqual(
        spireWeekly("2026-12-28"),
      );
    expect(spireWeekly("2027-01-04").week).toBe("2027-01-04");
  });
  it("ask more on Hard, on the same floors under the same rule", () => {
    const normal = spireWeeklySet(weeks[3], "normal"),
      hard = spireWeeklySet(weeks[3], "hard");
    expect(hard).toMatchObject({
      id: normal.id,
      floors: normal.floors,
      rule: normal.rule,
      level: "hard",
    });
    expect(normal.level).toBeUndefined();
  });
  it("hit each bigger party harder on Hard, and only there", () => {
    const power = (difficulty: "normal" | "hard", size: number) =>
      setScale(spireWeeklySet(weeks[3], difficulty), size).power;
    expect(power("hard", 2)).toBeGreaterThan(power("hard", 1));
    expect(power("hard", 3)).toBeGreaterThan(power("hard", 2));
    expect(power("hard", 4)).toBeGreaterThan(power("hard", 3));
    expect(power("normal", 4)).toBe(power("normal", 1));
  });
});

describe("the prizes", () => {
  it("are 150 coins and 15 Void Shards a week", () => {
    const sum = (of: "coins" | "shards") =>
      SPIRE_WEEKLY_REWARDS.reduce((n, r) => n + r[of], 0);
    expect([sum("coins"), sum("shards")]).toEqual([150, 15]);
  });
  it("name the next one by weeks finished, drawn ones only", () => {
    const [title] = SPIRE_WEEKLY_PRIZES,
      later = { weeks: 12, kind: "avatar", item: "x", drawn: false } as const;
    expect(nextWeeklyPrize(0)).toBe(title);
    expect(nextWeeklyPrize(title.weeks - 1)).toBe(title);
    expect(nextWeeklyPrize(title.weeks, [title, later])).toBeUndefined();
    expect(
      nextWeeklyPrize(title.weeks, [title, { ...later, drawn: true }])?.weeks,
    ).toBe(12);
  });
});

/** A room under one rule, one raider and at least one Echo on the court. */
function under(rule: SpireWeeklyRule) {
  const a = createSpireArena("WEEK", 1);
  a.add("p0", "P0", "voltkit");
  a.playFloorSet(
    {
      id: "2026-01-05",
      floors: [1, 2, 3, 4, 5],
      rule,
      difficulty: "normal",
      scale: { power: 1, armour: 1 },
    },
    weeklyRuleEffects(spireWeeklyRule(rule)!),
  );
  a.start();
  a.acknowledgeInstructions("p0");
  for (
    let t = 0;
    t < 30 && !(a.phase === "playing" && a.players.some((p) => p.echo));
    t += DT
  )
    a.tick(DT);
  const hero = a.heroes()[0],
    foe = a.players.find((p) => p.echo)!;
  return { a, hero, foe };
}
/** What 20 damage each way becomes, with nothing else in play. */
function hits({ a, hero, foe }: ReturnType<typeof under>) {
  for (const p of [hero, foe])
    Object.assign(p, { statuses: [], immuneUntil: 0, hp: 60 });
  a.damage(foe, 20, hero.id);
  const healed = hero.hp - 60;
  a.damage(hero, 20, foe.id);
  return { dealt: 60 - foe.hp, taken: 60 + healed - hero.hp, healed };
}

describe("the rules in a room", () => {
  // Any rule without a power of its own measures the floor's own numbers.
  const plain = hits(under("rush-hour"));

  it("every one is played: its room starts and its numbers reach it", () => {
    for (const rule of SPIRE_WEEKLY_RULE_IDS)
      expect(under(rule).a.raid.spire!.set).toMatchObject({ rule, cleared: 0 });
  });
  it("Zoomies: dashes nearly at once, on half the health", () => {
    const { a, hero } = under("zoomies");
    expect(hero.dashCd).toBeCloseTo(RULES.dashCooldown * 0.1);
    expect(hero.healthScale).toBe(0.5);
    expect(fullHealthOf(hero, a.mode)).toBeLessThan(
      fullHealthOf({ character: hero.character }, a.mode),
    );
  });
  it("Zoomies keeps its dash after a blessing is picked", () => {
    const { a, hero } = under("zoomies");
    a.phase = "intermission";
    a.raid.spire!.offers = { p0: ["fleet", "keen", "focus"] };
    a.pickRite("p0", "fleet");
    expect(hero.dashCd).toBeCloseTo(RULES.dashCooldown * 0.1 * 0.8);
  });
  it("Big Friends: huge, slow and sturdy", () => {
    const { a, hero, foe } = under("big-friends");
    expect(a.hitRadius(foe)).toBeCloseTo(RULES.radius * 1.5);
    expect(a.hitRadius(hero)).toBe(RULES.radius);
    expect(a.has(foe, "slow")).toBe(true);
    expect(foe.healthScale).toBe(1.5);
  });
  it("Ult O'Clock: three times the charge, for climbers only", () => {
    const { a, hero, foe } = under("ult-oclock");
    hero.ult = foe.ult = 0;
    a.chargeUlt(hero, 10);
    a.chargeUlt(foe, 10);
    expect([hero.ult, foe.ult]).toEqual([30, 10]);
  });
  it("Glass Day: both sides hit much harder", () => {
    const glass = hits(under("glass-day"));
    expect(glass.dealt / plain.dealt).toBeCloseTo(1.6, 1);
    expect(glass.taken / plain.taken).toBeCloseTo(1.6, 1);
  });
  it("Snack Attack: hits heal", () => {
    const snack = hits(under("snack-attack"));
    expect(plain.healed).toBe(0);
    expect(snack.healed).toBeCloseTo(snack.dealt * 0.15);
  });
  it("Button Mash: skills back in half the time, a little softer", () => {
    const room = under("button-mash");
    const { cooldownScale } = room.a as unknown as {
      cooldownScale(p: unknown): number;
    };
    expect(cooldownScale.call(room.a, room.hero)).toBe(0.5);
    expect(cooldownScale.call(room.a, room.foe)).toBe(1);
    expect(hits(room).dealt / plain.dealt).toBeCloseTo(0.75, 1);
  });
  it("Bubble Wrap: a shield for the first seconds only", () => {
    const { a, foe } = under("bubble-wrap"),
      shield = foe.statuses.find((s) => s.kind === "shield")!;
    expect(shield.until - a.time).toBeGreaterThan(3);
    expect(shield.until - a.time).toBeLessThanOrEqual(4);
  });
  it("Rush Hour: fast and frail", () => {
    const { a, foe } = under("rush-hour");
    expect(a.has(foe, "haste")).toBe(true);
    expect(foe.healthScale).toBe(0.7);
  });
});

describe("starting it", () => {
  const now = spireWeekly("2026-12-29");
  const room = (difficulty: "normal" | "hard" = "normal", weekly = now) => {
    const a = createWeeklyRoom("WEEK", difficulty, weekly);
    a.add("p0", "P0", "voltkit");
    return a;
  };
  const at = (highestFloor?: number) => ({
    checkpoint: 1,
    highestFloor,
    clears: {},
  });

  it("is open to everyone on Normal, whatever they have climbed or cleared", () => {
    expect(weeklyProblem(room(), [at(0), at()], now.week)).toBeUndefined();
    expect(weeklyProblem(room(), null, now.week)).toBeUndefined();
  });
  it("needs floor 30 from every climber on Hard, read from storage", () => {
    const hard = room("hard");
    expect(weeklyProblem(hard, [at(30), at(44)], now.week)).toBeUndefined();
    expect(weeklyProblem(hard, [at(30), at(29)], now.week)).toMatch(/floor 30/);
    expect(weeklyProblem(hard, [at()], now.week)).toMatch(/floor 30/);
    expect(weeklyProblem(hard, null, now.week)).toMatch(/saved progress/);
  });
  it("is over once the next week has begun", () => {
    const next = addDays(now.week, 7);
    expect(weeklyProblem(room(), [at()], next)).toMatch(/new week/);
    expect(weekOver(room(), next)).toMatch(/new week/);
    expect(weekOver(room(), now.week)).toBeUndefined();
    // A climb belongs to no week.
    expect(weekOver(createSpireArena("CLIMB", 1), next)).toBeUndefined();
  });
  it("starts on the challenge's first floor, never the climb's checkpoint", () => {
    const a = room("normal", spireWeekly()),
      s = a.raid.spire!;
    s.problem = "from an earlier try";
    expect(prepareSpire(a, [at(70)])).toBeUndefined();
    a.start();
    expect(s.problem).toBeUndefined();
    expect(s.floor).toBe(spireWeekly().floors[0]);
  });
});
