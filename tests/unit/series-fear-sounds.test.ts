/** The sounds of fright come out of nothing, and get out of the way in time
 *  (scripts/series/sound/fear.ts). */
import { expect, test } from "vitest";
import { EPISODE_1 } from "../../scripts/series/episodes/ep1/episode";
import { hushesOf } from "../../scripts/series/sound/beds";
import { RATE } from "../../scripts/series/sound/dsp";
import { makeSound } from "../../scripts/series/sound/foley";
import { turnsGained } from "../../scripts/series/sound/suspense";

const { sounds, screams, music } = EPISODE_1.script;
const only = (kind: string) => {
  const all = sounds.filter((s) => s.kind === kind);
  expect(all, kind).toHaveLength(1);
  const made = makeSound(all[0]);
  return { ...all[0], made, ends: all[0].at + made.length / RATE };
};
const loudest = (part: Float32Array) =>
  part.reduce((top, v) => Math.max(top, Math.abs(v)), 0);

test("the lamp's hum is over before anybody cries out", () => {
  const lamp = only("lamp-out");
  const cry = Math.min(
    ...screams.filter((s) => s.at > lamp.at).map((s) => s.at),
  );
  expect(lamp.ends).toBeLessThan(cry);
});
test("in the dark the rain stays back until there is light again", () => {
  const lamp = only("lamp-out"),
    ember = only("ember");
  const hush = hushesOf(sounds).find(
    (it) => it.from < lamp.at && it.to > lamp.at,
  );
  expect(hush?.to).toBeCloseTo(ember.at, 2);
});
test("the bowed and the thin strings start from nothing", () => {
  for (const kind of ["eye-string", "thin-note"]) {
    const { made } = only(kind);
    expect(loudest(made.slice(0, 0.005 * RATE)), kind).toBeLessThan(
      0.05 * loudest(made),
    );
  }
});
test("the eye's string fits where the music holds its breath", () => {
  const string = only("eye-string");
  const { holds } = music.find((m) => m.piece === "suspense")!;
  expect(string.at).toBeGreaterThan(holds!.from);
  expect(string.at).toBeLessThan(holds!.to);
});
test("the highest voice climbs a half step without a break", () => {
  const climbs = { from: 2, to: 3 },
    hz = 466.16,
    speed = (t: number) =>
      (turnsGained(hz, t + 1e-4, climbs) - turnsGained(hz, t, climbs)) / 1e-4;
  expect(speed(1.9)).toBe(0);
  expect(speed(2.0)).toBeLessThan(0.1);
  expect(hz + speed(2.9999)).toBeCloseTo(493.88, 1);
  expect(hz + speed(3.5)).toBeCloseTo(493.88, 1);
});
