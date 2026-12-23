import { describe, expect, it } from "vitest";
import {
  SPREAD_STEP,
  spreadPast,
} from "../../apps/client/src/skins/effect-spread";
import { EFFECT_SPREADS } from "../../apps/client/src/skins/effect-spreads";
import {
  measureSpread,
  wornEffects,
} from "../../scripts/effect-spread/measure";

// The Lobby's menu makes way for what this table says is wide
// (lobby/menu-aside.ts), so the table must match the drawings.
const worn = (["entrance", "victory"] as const).flatMap((slot) =>
  wornEffects(slot).map((id) => [slot, id] as const),
);

describe("effect spreads", () => {
  it.each(worn)(
    "%s %s is seen as far left as its table says",
    (slot, id) => {
      // Behind the drawing? npx tsx scripts/effect-spread/write.ts
      expect(measureSpread(slot, id)).toEqual(EFFECT_SPREADS[id]);
    },
    30_000,
  );

  it("lists only effects a fighter can wear", () => {
    const ids: string[] = worn.map(([, id]) => id);
    expect(
      Object.keys(EFFECT_SPREADS).filter((id) => !ids.includes(id)),
    ).toEqual([]);
  });
});

describe("spreadPast", () => {
  const id = "galaxy-victory",
    steps = EFFECT_SPREADS[id];

  it("gives the time from the first step past the room to the last", () => {
    const room = 150,
      past = spreadPast(id, room)!;
    const seen = steps.map((left, i) => ({ left, at: i * SPREAD_STEP }));
    expect(past.from).toBeGreaterThan(0);
    for (const { left, at } of seen)
      if (left > room) {
        expect(at).toBeGreaterThanOrEqual(past.from - 1e-9);
        expect(at + SPREAD_STEP).toBeLessThanOrEqual(past.to + 1e-9);
      }
    expect(steps[Math.round(past.from / SPREAD_STEP)]).toBeGreaterThan(room);
  });

  it("gives nothing for an effect that stays inside, or none", () => {
    expect(spreadPast(id, Math.max(...steps))).toBeUndefined();
    expect(spreadPast(null, 0)).toBeUndefined();
    expect(spreadPast("an-entrance-from-tomorrow", 0)).toBeUndefined();
  });
});
