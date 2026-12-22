import { expect, it } from "vitest";
import {
  DUCKS,
  MixBus,
  type Duck,
} from "../../apps/client/src/game-audio/mix-bus";

/** A context whose gains remember what they were told. */
function context() {
  const gains: { told: [number, number][]; cancelled: number }[] = [];
  /** What each gain plays into. */
  const into: unknown[] = [];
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
      const at = gains.length - 1;
      return {
        gain,
        connect: (to: { gain?: unknown }) => (into[at] = to.gain),
      };
    },
  };
  return { ctx, gains, into };
}
/** Which gain is which lane's: the order MixBus makes them in. */
const lanes = <G>([skills, alerts, ultimate, small]: G[]) => ({
  skills,
  alerts,
  ultimate,
  small,
});
const db = (gain: number) => 20 * Math.log10(gain);

it("holds what is under a warning down, never the alerts, and lets it back", () => {
  const { ctx, gains } = context();
  new MixBus(ctx as unknown as BaseAudioContext, {} as AudioNode).duck(
    DUCKS.warning,
  );
  const { alerts, skills, small } = lanes(gains);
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
  const { small } = lanes(gains);
  expect(db(small.told[0][0])).toBeCloseTo(-DUCKS.warning.small);
  expect(small.told.at(-1)).toEqual([1, DUCKS.warning.hold]);
});
it("holds the skills until the blow, and small sounds only at first", () => {
  const { ctx, gains } = context();
  const mix = new MixBus(ctx as unknown as BaseAudioContext, {} as AudioNode);
  mix.duck(DUCKS.warning);
  mix.duck(DUCKS.untilBlow, 1.2);
  const { skills, small } = lanes(gains);
  expect(skills.told.at(-1)).toEqual([1, 1.2]);
  expect(small.told.at(-1)).toEqual([1, DUCKS.warning.hold]);
});
it("holds your own ultimate further down than the other skills until the blow", () => {
  const { ctx, gains, into } = context();
  const mix = new MixBus(ctx as unknown as BaseAudioContext, {} as AudioNode);
  mix.duck(DUCKS.warning);
  mix.duck(DUCKS.untilBlow, 1.2);
  const { ultimate, skills } = lanes(gains);
  // It plays through the skills' lane, so it goes down by both.
  expect(into[gains.indexOf(ultimate)]).toBe(skills);
  expect(db(ultimate.told[0][0])).toBeCloseTo(-DUCKS.warning.ultimate);
  expect(ultimate.told.at(-1)).toEqual([1, 1.2]);
});
it("never makes anything louder", () => {
  for (const { hold: _, ...down } of Object.values<Duck>(DUCKS))
    for (const db of Object.values(down)) expect(db).toBeGreaterThan(0);
});
