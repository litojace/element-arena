import { describe, expect, it } from "vitest";
import {
  SPREAD_ROWS,
  SPREAD_STEP,
  heldPast,
  spreadPast,
} from "../../apps/client/src/skins/effect-spread";
import { EFFECT_SPREADS } from "../../apps/client/src/skins/effect-spreads";
import {
  measureOwnSpread,
  measureSpread,
  ownScenes,
  wornEffects,
} from "../../scripts/effect-spread/measure";

// The Lobby's menu and INVITE make way for what this table says is wide
// (lobby/stage-aside.ts), so the table must match the drawings.
const worn = (["entrance", "victory"] as const).flatMap((slot) =>
  wornEffects(slot).map((id) => [slot, id] as const),
);
/** What skins bring of their own (skins/own-scene.ts). */
const own = (["entrance", "victory"] as const).flatMap((slot) =>
  [...ownScenes(slot).keys()].map((id) => [slot, id] as const),
);

describe("effect spreads", () => {
  it.each(worn)(
    "%s %s is seen as far as its table says",
    (slot, id) => {
      // Behind the drawing? npx tsx scripts/effect-spread/write.ts
      expect(measureSpread(slot, id)).toEqual(EFFECT_SPREADS[id]);
    },
    30_000,
  );

  it.each(own)(
    "%s %s is seen as far as its table says",
    (slot, id) => {
      expect(measureOwnSpread(slot, id)).toEqual(EFFECT_SPREADS[id]);
    },
    30_000,
  );

  it("lists only effects a fighter can wear or a skin brings", () => {
    const ids: string[] = [...worn, ...own].map(([, id]) => id);
    expect(
      Object.keys(EFFECT_SPREADS).filter((id) => !ids.includes(id)),
    ).toEqual([]);
  });
});

describe("spreadPast", () => {
  const id = "galaxy-victory",
    { left, right } = EFFECT_SPREADS[id],
    widest = (rows: number[][]) => Math.max(...rows.flat());

  it("gives the time from the first step past the room to the last", () => {
    const room = 150,
      past = spreadPast(id, {
        side: "left",
        room,
        low: -Infinity,
        tall: Infinity,
      })!;
    expect(past.from).toBeGreaterThan(0);
    for (const steps of left)
      steps.forEach((reach, step) => {
        if (reach <= room) return;
        expect(step * SPREAD_STEP).toBeGreaterThanOrEqual(past.from - 1e-9);
        expect((step + 1) * SPREAD_STEP).toBeLessThanOrEqual(past.to + 1e-9);
      });
    const first = Math.round(past.from / SPREAD_STEP);
    expect(Math.max(...left.map((steps) => steps[first] ?? 0))).toBeGreaterThan(
      room,
    );
  });

  it("looks no higher than the thing beside the fighter stands", () => {
    // Wider over INVITE's head than beside it.
    const [, top] = SPREAD_ROWS,
      [id, { right: rows }] = Object.entries(EFFECT_SPREADS).find(
        ([, { right }]) =>
          widest(right.slice(2)) > widest(right.slice(0, 2)) + 5,
      )!,
      room = widest(rows.slice(0, 2));
    const past = (tall: number) =>
      spreadPast(id, { side: "right", room, low: -Infinity, tall });
    expect(past(top)).toBeUndefined();
    expect(past(Infinity)).toBeDefined();
  });

  it("leaves out what lies on the floor under it", () => {
    const [floor] = SPREAD_ROWS,
      [id, { right: rows }] = Object.entries(EFFECT_SPREADS).find(
        ([, { right }]) => widest([right[0]]) > widest(right.slice(1)) + 1,
      )!,
      room = widest(rows.slice(1));
    const past = (low: number) =>
      spreadPast(id, { side: "right", room, low, tall: Infinity });
    expect(past(floor)).toBeUndefined();
    expect(past(0)).toBeDefined();
  });

  it("counts only the moment a still version holds, all the while it shows", () => {
    const beside = {
        side: "right",
        low: -Infinity,
        tall: Infinity,
      } as const,
      steps = Array.from(
        { length: Math.max(...right.map((row) => row.length)) },
        (_, step) => Math.max(...right.map((row) => row[step] ?? 0)),
      ),
      top = steps.indexOf(Math.max(...steps)),
      small = steps.indexOf(Math.min(...steps)),
      // Between its smallest and its widest moment.
      room = (steps[top] + steps[small]) / 2;
    const held = (step: number) =>
      heldPast(id, { ...beside, room }, { at: step * SPREAD_STEP, seconds: 2 });
    expect(held(top)).toEqual({ from: 0, to: 2 });
    expect(held(small)).toBeUndefined();
  });

  it("gives nothing for an effect that stays clear, or none", () => {
    const beside = {
      side: "right",
      low: -Infinity,
      tall: Infinity,
    } as const;
    expect(spreadPast(id, { ...beside, room: widest(right) })).toBeUndefined();
    expect(spreadPast(null, { ...beside, room: 0 })).toBeUndefined();
    expect(
      spreadPast("an-entrance-from-tomorrow", { ...beside, room: 0 }),
    ).toBeUndefined();
  });
});
