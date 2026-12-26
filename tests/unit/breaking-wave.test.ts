import { describe, expect, it } from "vitest";
import {
  behindWave,
  breakingWave,
} from "../../apps/client/src/ultimate-fx/breaking-wave";
import { laneAt } from "../../apps/client/src/ultimate-fx/lane";
import {
  CREST,
  WaveSlices,
} from "../../apps/client/src/ultimate-fx/wave-slices";
import { deep } from "./ultimate-scene";

const HALF = 190,
  SLICES = 20,
  POSE = { front: 0, high: 82, curl: 1, time: 1, seed: 2 },
  /** Which way it rolls, on a floor whose y grows toward the camera. */
  RIGHT = 0,
  NEARER = Math.PI / 2,
  AWAY = -Math.PI / 2;

describe("what of a breaking wave is out of sight", () => {
  /** How many slices show the camera the wrong side of strip `p`. */
  const turned = (angle: number, p: number) => {
    const wave = new WaveSlices(SLICES);
    wave.cut(laneAt(0, 0, angle, HALF), POSE, SLICES);
    return Array.from({ length: SLICES }, (_, i) => i).filter((i) =>
      wave.turnedAway(i, p),
    ).length;
  };

  it("is its back when it rolls toward the camera, and never otherwise", () => {
    for (let p = 0; p < CREST - 1; p++) {
      expect(turned(NEARER, p), `strip ${p}, nearer`).toBe(SLICES);
      expect(turned(AWAY, p), `strip ${p}, away`).toBe(0);
      expect(turned(RIGHT, p), `strip ${p}, across`).toBe(0);
    }
  });

  /** A tuft of foam at its foot, this far along the wall from its middle. */
  const tuftHidden = (angle: number, along: number) => {
    const lane = laneAt(0, 0, angle, HALF);
    breakingWave(
      { lavish: true, stand: () => deep() } as any,
      lane,
      POSE,
      0x35bfe0,
      1,
    );
    return behindWave(-10 - lane.dy * along, lane.dx * along, 10, 8);
  };

  it("is the foam at its foot when it rolls across, but at its near end", () => {
    expect(tuftHidden(RIGHT, 0)).toBe(true);
    expect(tuftHidden(RIGHT, -120)).toBe(true);
    expect(tuftHidden(RIGHT, HALF), "at the near end").toBe(false);
  });

  it("is none of that foam when it rolls toward the camera", () => {
    for (const along of [-120, 0, 120])
      expect(tuftHidden(NEARER, along), `at ${along}`).toBe(false);
  });
});
