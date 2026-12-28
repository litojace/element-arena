import { describe, expect, it } from "vitest";
import {
  cragmuffPlacements,
  cragmuffPose,
} from "../../apps/client/src/boss-cragmuff";
import { risen } from "../../apps/client/src/boss-redesign/kit/riser";
import { CROWNED_BUILD } from "../../apps/client/src/boss-redesign/cragmuff-crowned/build";
import { browEnds } from "../../apps/client/src/boss-redesign/cragmuff-crowned/brows";
import {
  browReach,
  eyesIn,
} from "../../apps/client/src/boss-redesign/cragmuff-crowned/features";
import { SIZE } from "../../apps/client/src/boss-redesign/cragmuff-crowned/measures";
import {
  EYES,
  MOUTHS,
} from "../../apps/client/src/boss-redesign/cragmuff-crowned/moods";
import { onSkull } from "../../apps/client/src/boss-redesign/cragmuff-crowned/on-skull";
import { MOUTHS as MOUTH_NAMES } from "../../apps/client/src/boss-redesign/cragmuff/face";
import { AT_REST } from "../../scripts/boss-redesign/page/cragmuff-moves";

const PHASES = [1, 2, 3];
/** The radius of the puff's piece: its lumps' reach (kit/puff.ts). */
const PUFF = 14;

describe("Cragmuff's stern face", () => {
  it("opens his mouth, with a flat row, only for the roar", () => {
    const open = MOUTH_NAMES.filter((name) => MOUTHS[name].gape);
    expect(open).toEqual(["roar"]);
    expect(MOUTH_NAMES.filter((name) => MOUTHS[name].teeth)).toEqual(["roar"]);
  });

  it("takes a hit with his mouth shut", () => {
    expect(cragmuffPose({ ...AT_REST, time: 1, hurt: 1 }).mouth).toBe("grit");
  });

  it("grows sterner with every chapter: brows lower, cheeks redder", () => {
    const [calm, cross, furious] = PHASES.map((phase) => {
      const pose = cragmuffPose({ ...AT_REST, phase, time: 1 });
      CROWNED_BUILD.temper!.settle(pose, { ...AT_REST, phase, time: 1 });
      return EYES[pose.expr as keyof typeof EYES];
    });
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
    const far = eyesIn(1).find(({ side }) => side === 1)!;
    expect(browEnds(far, 1)).toBeGreaterThan(edge);
    expect(browEnds(far, browReach(1, 1))).toBeLessThan(edge);
  });

  it("puffs sooner the angrier he is, and never across an eye", () => {
    for (const view of [0, 1, 2]) {
      const every = PHASES.map((phase) => {
        const puffs = CROWNED_BUILD.temper!.risers(view, phase, "raid").filter(
          ({ piece }) => piece === "steam",
        );
        for (const puff of puffs)
          // Blown harder as he roars.
          for (const blow of [1, 1.6])
            for (let clock = 0; clock < puff.lasts; clock += 0.02) {
              const now = risen(puff, clock);
              if (!now || now.alpha < 0.03) continue;
              const x = puff.from.x + now.x * blow,
                y = puff.from.y + now.y * blow,
                r = now.size * blow * PUFF * 0.8;
              for (const eye of eyesIn(view)) {
                const w = eye.w * SIZE,
                  h = eye.h * SIZE,
                  from = {
                    x: (x - eye.at.x * SIZE) / (w + r),
                    y: (y - eye.at.y * SIZE) / (h + r),
                  };
                expect(
                  Math.hypot(from.x, from.y),
                  `view ${view}, chapter ${phase}, ${puff.key}, ${clock.toFixed(2)} s, blow ${blow}`,
                ).toBeGreaterThan(1);
              }
            }
        return puffs[0].every;
      });
      expect(every[1]).toBeLessThan(every[0]);
      expect(every[2]).toBeLessThan(every[1]);
    }
  });

  it("puffs in a fight, and holds still with Reduce motion and on Low", () => {
    const puffsIn = (cue: object) => {
      const at = { ...AT_REST, phase: 1, time: 0.3, lavish: true, ...cue },
        pose = cragmuffPose(at);
      CROWNED_BUILD.temper!.settle(pose, at);
      return cragmuffPlacements(
        pose,
        0,
        1,
        0.3,
        at.reduced ?? false,
        "raid",
        CROWNED_BUILD,
      ).images.filter(({ piece }) => piece === "steam").length;
    };
    expect(puffsIn({})).toBe(2);
    expect(puffsIn({ reduced: true })).toBe(0);
    expect(puffsIn({ lavish: false })).toBe(0);
  });
});
