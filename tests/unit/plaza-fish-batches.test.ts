import { describe, expect, it } from "vitest";
import { PlazaWorld } from "../../apps/server/src/plaza";
import { catchRecord } from "../../apps/server/src/plaza-catch";
import {
  PLAZA_FISH,
  PLAZA_FISH_BY_ID,
  PLAZA_FISH_KNOWN,
  PLAZA_FISH_PRIZE,
  PLAZA_FISH_TITLES,
  PLAZA_FISHING,
  PLAZA_SPOTS,
  plazaFishGoalProgress,
  plazaFishKnown,
  plazaFishPrize,
  type PlazaFishPrizeKind,
  type PlazaFishRarity,
} from "../../packages/shared/src/plaza";

const NOON = Date.parse("2026-12-26T20:00:00.000Z");
const SPOT = PLAZA_SPOTS.find((s) => s.id === "fish")!;

/** What `casts` lines bring up, day and night, for a browser whose
 * plaza-join said `fish`. */
function fished(fish: unknown, casts = 4000) {
  let n = 0;
  // Evenly spread numbers, so a rare fish is never missed by luck.
  const w = new PlazaWorld(() => (n = (n + 0.618034) % 1));
  w.join(
    "s1",
    "acc-1",
    {
      name: "Ann",
      title: null,
      titleColor: null,
      level: null,
      character: "voltkit",
      skin: null,
    },
    NOON,
    undefined,
    fish,
  );
  const body = w.bodyOf("s1")!;
  Object.assign(body, { x: SPOT.x, y: SPOT.y });
  const caught = new Map<string, number>();
  for (let i = 0; i < casts; i++) {
    const at = NOON + i * (PLAZA_FISHING.castGapMs + 1000);
    const r = w.cast("s1", at, i % 2 ? 0 : 720);
    if (!r.ok) throw new Error(`cast ${i}: ${JSON.stringify(r)}`);
    const id = w.lineOf("s1")!.fish;
    caught.set(id, (caught.get(id) ?? 0) + 1);
    w.stopFishing("s1", at + 1);
  }
  return { caught, angler: w.anglerOf("s1")! };
}

describe("apps 1.0, 1.1 and 1.2, which say nothing of fish", () => {
  const FIRST = PLAZA_FISH.filter((f) => !f.since).map((f) => f.id);

  it("are only ever handed the 22 fish they know, and every one of those", () => {
    const { caught } = fished(undefined);
    expect([...caught.keys()].sort()).toEqual([...FIRST].sort());
  });

  it("are never paid a prize, which they could not show", () => {
    const { angler } = fished(undefined, 1);
    for (const fish of FIRST)
      for (let r = 0; r < 1; r += 0.01)
        expect(
          catchRecord({ fish, perfect: false }, angler, () => r),
        ).not.toHaveProperty("prize");
  });

  it("have the pond of today for anything odd they might say", () => {
    for (const odd of [undefined, null, "2", 0, 1, -3, 1.5, NaN, {}, [2]])
      expect(plazaFishKnown(odd)).toBe(1);
    expect(plazaFishKnown(PLAZA_FISH_KNOWN)).toBe(PLAZA_FISH_KNOWN);
    // A newer app on this server: the newest it has.
    expect(plazaFishKnown(99)).toBe(PLAZA_FISH_KNOWN);
  });
});

describe("a browser that knows the whole pond", () => {
  it("can be handed every fish there is, so none is missed for ever", () => {
    const { caught, angler } = fished(PLAZA_FISH_KNOWN);
    expect([...caught.keys()].sort()).toEqual(
      PLAZA_FISH.map((f) => f.id).sort(),
    );
    expect(angler).toEqual({ known: PLAZA_FISH_KNOWN, character: "voltkit" });
  });

  it("brings the prize its rarity rolls, one at most, for the champion played", () => {
    const angler = { known: PLAZA_FISH_KNOWN, character: "tidalotl" },
      N = 10_000;
    for (const rarity of Object.keys(
      PLAZA_FISH_PRIZE.chance,
    ) as PlazaFishRarity[]) {
      const fish = PLAZA_FISH.find((f) => f.rarity === rarity)!.id,
        n = { shard: 0, coins: 0, xp: 0 };
      for (let i = 0; i < N; i++) {
        const r = catchRecord(
          { fish, perfect: false },
          angler,
          () => (i + 0.5) / N,
        );
        if (!r.prize) continue;
        n[r.prize.kind]++;
        expect(r.prize.amount).toBe(
          PLAZA_FISH_PRIZE.amount[rarity][r.prize.kind],
        );
        expect(r.character).toBe("tidalotl");
      }
      for (const kind of Object.keys(n) as PlazaFishPrizeKind[])
        expect((n[kind] / N) * 100, `${rarity} ${kind}`).toBeCloseTo(
          PLAZA_FISH_PRIZE.chance[rarity][kind],
          1,
        );
    }
    // The last of the numbers brings nothing: most catches are just a fish.
    expect(plazaFishPrize(0.999999, "common")).toBeNull();
    expect(plazaFishPrize(1, "legendary")).toBeNull();
  });

  it("gives every catch a receipt of its own, and says when it was perfect", () => {
    const land = (perfect: boolean) =>
      catchRecord({ fish: "tide-guppy", perfect }, undefined);
    expect(land(false).receipt).not.toBe(land(false).receipt);
    expect(land(true).perfect).toBe(true);
    expect(land(false)).not.toHaveProperty("perfect");
  });
});

describe("the Fish book's titles", () => {
  const goal = (id: string) => PLAZA_FISH_TITLES.find((t) => t.id === id)!.goal;
  it("show how far along the book is", () => {
    const book = { "ember-minnow": 40, "dusk-loach": 0, "solar-marlin": 2 };
    expect(plazaFishGoalProgress(goal("ten"), book)).toEqual({ n: 3, max: 10 });
    expect(plazaFishGoalProgress(goal("hundred"), book)).toEqual({
      n: 42,
      max: 100,
    });
    expect(plazaFishGoalProgress(goal("night"), book)).toEqual({
      n: 1,
      max: PLAZA_FISH.filter((f) => f.time === "night").length,
    });
    expect(plazaFishGoalProgress(goal("legend"), book)).toEqual({
      n: 1,
      max: 1,
    });
    expect(plazaFishGoalProgress(goal("perfect"), book)).toEqual({
      n: 0,
      max: 1,
    });
    // One already earned reads as done, whatever the book says.
    expect(plazaFishGoalProgress(goal("perfect"), book, true).n).toBe(1);
  });
  it("can all be earned from the pond's own fish", () => {
    for (const { id, goal } of PLAZA_FISH_TITLES)
      if ("fish" in goal) {
        expect(goal.fish.length, id).toBeGreaterThan(0);
        for (const f of goal.fish) expect(PLAZA_FISH_BY_ID[f], f).toBeDefined();
      }
    expect(PLAZA_FISH_TITLES).toHaveLength(12);
  });
});
