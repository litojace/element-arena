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
  onLip,
} from "../../apps/client/src/boss-redesign/cragmuff-crowned/features";
import { SIZE } from "../../apps/client/src/boss-redesign/cragmuff-crowned/measures";
import {
  EYES,
  MOUTHS,
} from "../../apps/client/src/boss-redesign/cragmuff-crowned/moods";
import {
  snortCovers,
  snortsIn,
} from "../../apps/client/src/boss-redesign/cragmuff-crowned/snort";
import { onSkull } from "../../apps/client/src/boss-redesign/cragmuff-crowned/on-skull";
import { MOUTHS as MOUTH_NAMES } from "../../apps/client/src/boss-redesign/cragmuff/face";
import { AT_REST } from "../../scripts/boss-redesign/page/cragmuff-moves";

const PHASES = [1, 2, 3];

const puffsOf = (view: number, phase: number) =>
  CROWNED_BUILD.temper!.risers(view, phase, "raid").filter(({ piece }) =>
    piece.startsWith("steam"),
  );
/** His pose at rest in a chapter. */
function restIn(phase: number) {
  const cue = { ...AT_REST, phase, time: 1 },
    pose = cragmuffPose(cue);
  CROWNED_BUILD.temper!.settle(pose, cue);
  return pose;
}
const mouthOf = (phase: number) =>
  MOUTHS[restIn(phase).mouth as keyof typeof MOUTHS];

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
    const far = eyesIn(1).find(({ side }) => side === 1)!;
    expect(browEnds(far, 1)).toBeGreaterThan(edge);
    expect(browEnds(far, browReach(1, 1))).toBeLessThan(edge);
  });

  it("puffs sooner the angrier he is", () => {
    const [calm, cross, furious] = PHASES.map(
      (phase) => puffsOf(0, phase)[0].every,
    );
    expect(cross).toBeLessThan(calm);
    expect(furious).toBeLessThan(cross);
  });

  it.each([0, 1, 2])(
    "snorts from his nostrils, clear of eyes and mouth, in view %i",
    (view) => {
      const puffs = puffsOf(view, 3);
      expect(puffs).toHaveLength(view === 2 ? 1 : 2);
      const lips = PHASES.flatMap((phase) => {
        const { line, half } = mouthOf(phase);
        return [-1, -0.75, -0.5, 0, 0.5, 0.75, 1].map((u) => {
          const { x, y } = onLip(view)(u * half, line(u));
          return { x: x * SIZE, y: y * SIZE };
        });
      });
      puffs.forEach((puff, n) => {
        const covers = snortCovers(snortsIn(view)[n]);
        // Blown harder as he roars.
        for (const blow of [1, 1.6])
          for (let clock = 0; clock < puff.every; clock += 0.02) {
            const now = risen(puff, clock);
            if (!now || now.alpha < 0.03) continue;
            // Its thin end stays by the nostril it came out of.
            expect(Math.hypot(now.x, now.y)).toBeLessThan(6);
            for (const c of covers) {
              const size = now.size * blow,
                x = puff.from.x + now.x * blow + c.x * size,
                y = puff.from.y + now.y * blow + c.y * size,
                r = c.r * size,
                told = `${puff.key}, ${clock.toFixed(2)} s, blow ${blow}`;
              for (const eye of eyesIn(view))
                expect(
                  Math.hypot(
                    (x - eye.at.x * SIZE) / (eye.w * SIZE + r),
                    (y - eye.at.y * SIZE) / (eye.h * SIZE + r),
                  ),
                  `an eye: ${told}`,
                ).toBeGreaterThan(1);
              for (const lip of lips)
                expect(
                  Math.hypot(x - lip.x, y - lip.y),
                  `the mouth: ${told}`,
                ).toBeGreaterThan(r);
            }
          }
      });
    },
  );

  it("puffs in a fight, but not dizzy, with Reduce motion or on Low", () => {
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
      ).images.filter(({ piece }) => piece.startsWith("steam")).length;
    };
    expect(puffsIn({})).toBe(2);
    expect(puffsIn({ dazed: true })).toBe(0);
    expect(puffsIn({ stagger: true })).toBe(0);
    expect(puffsIn({ reduced: true })).toBe(0);
    expect(puffsIn({ lavish: false })).toBe(0);
  });
});
