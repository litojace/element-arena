import { expect, it } from "vitest";
import { DUCKS, MixBus } from "../../apps/client/src/game-audio/mix-bus";

/** A context whose gains remember what they were told. */
function context() {
  const gains: { told: [number, number][]; cancelled: number }[] = [];
  const ctx = {
    currentTime: 0,
    createGain() {
      const gain = {
        told: [] as [number, number][],
        cancelled: 0,
        cancelScheduledValues: () => {
          gain.told = [];
          gain.cancelled++;
        },
        setTargetAtTime: (to: number, at: number) => gain.told.push([to, at]),
      };
      gains.push(gain);
      return { gain, connect: () => undefined };
    },
  };
  return { ctx, gains };
}
const db = (gain: number) => 20 * Math.log10(gain);

it("holds what is under a warning down, never the alerts, and lets it back", () => {
  const { ctx, gains } = context();
  new MixBus(ctx as unknown as BaseAudioContext, {} as AudioNode).duck(
    DUCKS.warning,
  );
  const [alerts, skills, small] = gains;
  expect(alerts.told).toEqual([]);
  expect(db(skills.told[0][0])).toBeCloseTo(-DUCKS.warning.skills);
  expect(db(small.told[0][0])).toBeCloseTo(-DUCKS.warning.small);
  expect(small.told.at(-1)).toEqual([1, DUCKS.warning.hold]);
});
it("keeps the deeper of two, until the later end", () => {
  const { ctx, gains } = context();
  const mix = new MixBus(ctx as unknown as BaseAudioContext, {} as AudioNode);
  mix.duck(DUCKS.warning);
  ctx.currentTime = 0.5;
  mix.duck(DUCKS.taken);
  const small = gains[2];
  expect(db(small.told[0][0])).toBeCloseTo(-DUCKS.warning.small);
  expect(small.told.at(-1)).toEqual([1, DUCKS.warning.hold]);
});
it("holds the skills until the blow, and small sounds only at first", () => {
  const { ctx, gains } = context();
  const mix = new MixBus(ctx as unknown as BaseAudioContext, {} as AudioNode);
  mix.duck(DUCKS.warning);
  mix.duck(DUCKS.untilBlow, 1.2);
  const [, skills, small] = gains;
  expect(skills.told.at(-1)).toEqual([1, 1.2]);
  expect(small.told.at(-1)).toEqual([1, DUCKS.warning.hold]);
});
it("never makes anything louder", () => {
  for (const duck of Object.values<{ skills?: number; small?: number }>(DUCKS))
    for (const down of [duck.skills ?? 0, duck.small ?? 0])
      expect(down).toBeGreaterThanOrEqual(0);
});
