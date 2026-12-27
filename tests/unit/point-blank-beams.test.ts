import { describe, expect, it } from "vitest";
import { CHARACTERS, FIGHTER_IDS } from "@arena/shared";
import { effectKit, playBeam } from "../../apps/client/src/skill-effects";
import { fakeScene } from "./ultimate-scene";

// A beam stops at its first step when its target already touches the caster
// (simulation.ts), so it ends where it began.
const beams = FIGHTER_IDS.flatMap((id) =>
  [CHARACTERS[id].basic, ...CHARACTERS[id].skills, CHARACTERS[id].ultimate]
    .filter((a) => a && effectKit.beam[a.id])
    .map((a) => [`${id} ${a.id}`, a] as const),
);

describe("a beam fired at someone touching the caster", () => {
  it("finds the moves drawn as beams", () =>
    expect(beams.length).toBeGreaterThan(0));

  it.each(beams)("%s is drawn", (_name, move) => {
    const moments = Array.from({ length: 21 }, (_, i) => i / 20),
      { scene, outlines } = fakeScene({ moments });
    expect(() =>
      playBeam(scene, move, 400, 300, 400, 300, 0xffffff, false),
    ).not.toThrow();
    const points = outlines.flat().flatMap((p) => [p.x, p.y]);
    expect(points.filter((n) => !Number.isFinite(n))).toEqual([]);
  });
});
