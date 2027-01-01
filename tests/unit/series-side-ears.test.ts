import { describe, expect, it } from "vitest";
import { rigAssets } from "../../apps/client/src/animation/assets";
import { drawingOf } from "../../scripts/series/engine/drawn-on";
import { foldEar } from "../../scripts/series/engine/ear-fold";
import { HEAD, rootsOff } from "../../scripts/series/engine/ear-roots";
import { pathPoints } from "../../scripts/series/engine/path-points";
import { readEars } from "../../scripts/series/engine/side-ears";

const CAST = ["voltkit", "pyranda", "mossloth", "cindrake"] as const;
const drawn = (key: string) =>
  drawingOf(
    CAST.flatMap((id) => rigAssets(id, null)).find((it) => it.key === key)!,
  );
/** From well ahead to flat on the back. */
const FOLDS = [-0.5, -0.2, 0.05, 0.2, 0.4, 0.6, 0.85];

describe("an ear from the side", () => {
  const { ears } = readEars(drawn("rig-pyranda-left-earFar"));

  it("folds about its own root, which stays where it is", () => {
    for (const { edge } of ears)
      for (const by of FOLDS) {
        const stands = pathPoints(edge),
          folded = foldEar(stands, stands, by),
          moved = stands.map((p, i) =>
            Math.hypot(folded[i].x - p.x, folded[i].y - p.y),
          );
        // The skull's end of its front edge, of its back edge, and below.
        for (const i of [0, 48, 64, 80]) expect(moved[i]).toBeLessThan(1.5);
        expect(Math.max(...moved)).toBeGreaterThan(Math.abs(by) * 20);
      }
  });

  it("stands as the game draws it when nothing folds it", () => {
    const stands = pathPoints(ears[1].edge);
    expect(foldEar(stands, stands, 0)).toEqual(stands);
  });

  it("goes on without a step from one picture to the next", () => {
    const stands = pathPoints(ears[1].edge);
    for (let by = -0.5; by < 0.85; by += 0.01) {
      const a = foldEar(stands, stands, by),
        b = foldEar(stands, stands, by + 0.01);
      a.forEach((p, i) =>
        expect(Math.hypot(b[i].x - p.x, b[i].y - p.y)).toBeLessThan(0.8),
      );
    }
  });
});

describe("the check of ears and horns on their heads", () => {
  it("knows the head every one of them has", () => {
    for (const id of CAST) expect(drawn(`rig-${id}-left-head`)).toContain(HEAD);
  });

  it("passes at rest and in the rig's own sway", () => {
    for (const id of CAST)
      for (const facing of ["left", "right"] as const)
        for (const turn of [-0.06, 0, 0.06])
          expect(rootsOff(id, facing, () => turn)).toEqual([]);
  });

  // (Shot 27: laid back flat; they are whole discs.)
  it("lets Voltkit's fold as far as it likes", () => {
    expect(rootsOff("voltkit", "right", () => -0.76)).toEqual([]);
  });

  it("finds the ear that shot 61 turned off the skull", () => {
    expect(rootsOff("pyranda", "right", () => -0.4)).toEqual([
      "pyranda's front ear is off its head, turned -0.40",
    ]);
  });
});
