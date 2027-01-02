import { describe, expect, it } from "vitest";
import { cragmuffPose } from "../../apps/client/src/boss-cragmuff";
import { CROWNED_BUILD } from "../../apps/client/src/boss-redesign/cragmuff-crowned/build";
import { browEnds } from "../../apps/client/src/boss-redesign/cragmuff-crowned/brows";
import {
  closedLine,
  lipLight,
} from "../../apps/client/src/boss-redesign/cragmuff-crowned/closed-mouth";
import {
  eyesIn,
  onLip,
  roundHead,
} from "../../apps/client/src/boss-redesign/cragmuff-crowned/features";
import {
  EYES,
  MOUTHS,
} from "../../apps/client/src/boss-redesign/cragmuff-crowned/moods";
import { crownedPieces } from "../../apps/client/src/boss-redesign/cragmuff-crowned/pieces";
import { onSkull } from "../../apps/client/src/boss-redesign/cragmuff-crowned/on-skull";
import { MOUTHS as MOUTH_NAMES } from "../../apps/client/src/boss-redesign/cragmuff/face";
import { AT_REST } from "../../scripts/boss-redesign/page/cragmuff-moves";

const PHASES = [1, 2, 3];

/** His pose at rest in a chapter. */
function restIn(phase: number) {
  const cue = { ...AT_REST, phase, time: 1 },
    pose = cragmuffPose(cue);
  CROWNED_BUILD.temper!.settle(pose, cue);
  return pose;
}

describe("Cragmuff's stern face", () => {
  it("opens his mouth, with a flat row, only for the roar", () => {
    const open = MOUTH_NAMES.filter((name) => MOUTHS[name].gape);
    expect(open).toEqual(["roar"]);
    expect(MOUTH_NAMES.filter((name) => MOUTHS[name].teeth)).toEqual(["roar"]);
  });

  it("keeps the light under his lip clear of the corners", () => {
    // A light tip past the line reads as a fang.
    for (const view of [0, 1])
      for (const name of MOUTH_NAMES.filter((name) => !MOUTHS[name].gape)) {
        const at = closedLine(onLip(view), MOUTHS[name]),
          light = lipLight(at),
          [left, right] = [at[0], at[at.length - 1]];
        expect(light[0].x - left.x, `${name} ${view}`).toBeGreaterThan(1);
        expect(
          right.x - light[light.length - 1].x,
          `${name} ${view}`,
        ).toBeGreaterThan(1);
      }
  });

  it("curves the far half of his mouth like the near one, only shorter", () => {
    for (const name of ["pout", "sneer", "snarl", "grit"] as const) {
      const at = closedLine(onLip(1), MOUTHS[name]),
        middle = at.find(({ u }) => u === 0)!,
        steep = (p: { x: number; y: number }) =>
          (p.y - middle.y) / Math.abs(p.x - middle.x);
      const [near, far] = [at[0], at[at.length - 1]];
      expect(far.x - middle.x, name).toBeLessThan(middle.x - near.x);
      expect(steep(far), name).toBeLessThan(steep(near) * 1.3);
    }
  });

  it("takes a hit with his mouth shut", () => {
    expect(cragmuffPose({ ...AT_REST, time: 1, hurt: 1 }).mouth).toBe("grit");
  });

  it("grows sterner with every chapter: brows lower, cheeks redder", () => {
    const [calm, cross, furious] = PHASES.map(
      (phase) => EYES[restIn(phase).expr as keyof typeof EYES],
    );
    for (const [less, more] of [
      [calm, cross],
      [cross, furious],
    ]) {
      expect(more.brows[0][0]).toBeLessThan(less.brows[0][0]);
      expect(more.red ?? 0.55).toBeGreaterThan(less.red ?? 0.55);
    }
  });

  it("keeps the far brow on his head, turned three-quarters", () => {
    // The head's own edge at the brow's height.
    const edge = Math.max(
      ...Array.from({ length: 60 }, (_, x) => onSkull(1, x, 12).x),
    );
    const { eye, side, on } = eyesIn(1).find(({ side }) => side === 1)!;
    // Flat beside his eye it would stand out past his head.
    expect(browEnds({ ...eye, at: on })).toBeGreaterThan(edge);
    expect(browEnds(eye, roundHead(1, side))).toBeLessThan(edge + 0.5);
  });

  it("sends nothing off him but the last chapter's embers", () => {
    for (const view of [0, 1, 2])
      for (const phase of PHASES)
        for (const { piece } of CROWNED_BUILD.temper!.risers(
          view,
          phase,
          "raid",
        ))
          expect([phase, piece]).toEqual([3, "ember"]);
    expect(
      crownedPieces()
        .map(({ name }) => name)
        .join(),
    ).not.toMatch(/steam/);
  });
});
