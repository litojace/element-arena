import { afterEach, describe, expect, it } from "vitest";
import {
  cragmuffPlacements,
  cragmuffPose,
} from "../../apps/client/src/boss-cragmuff";
import { inkPlacements, inkPose } from "../../apps/client/src/boss-inkpurr";
import { CRAGMUFF_A } from "../../apps/client/src/boss-redesign/cragmuff/design-a";
import { CRAGMUFF_B } from "../../apps/client/src/boss-redesign/cragmuff/design-b";
import { INKPURR_A } from "../../apps/client/src/boss-redesign/inkpurr/design-a";
import { INKPURR_B } from "../../apps/client/src/boss-redesign/inkpurr/design-b";
import {
  bossRedesignOf,
  useBossRedesign,
} from "../../apps/client/src/boss-redesign/registry";

const FACINGS = [0, 1, 2, 3, 4, 5, 6, 7];
/** From the front no horn is behind the head, from the back none before it. */
const EMPTY = /^horns(B_0|F_4)_/;
const inkCue = {
  clock: 0.6,
  phase: 1,
  reduced: false,
  windup: 0,
  castAge: 99,
  stagger: false,
  exposed: false,
  hurt: 0,
  dead: false,
  deadAge: 0,
  roarAge: 99,
  flicker: true,
};

describe("the bosses' redesign", () => {
  afterEach(() => useBossRedesign("gloomshade", null));

  it("is off: every boss is drawn as today until a design is chosen", () => {
    expect(bossRedesignOf("grumblecrag")).toBeUndefined();
    expect(bossRedesignOf("gloomshade")).toBeUndefined();
    useBossRedesign("gloomshade", INKPURR_A);
    expect(bossRedesignOf("gloomshade")).toBe(INKPURR_A);
    expect(bossRedesignOf("grumblecrag")).toBeUndefined();
    useBossRedesign("gloomshade", null);
    expect(bossRedesignOf("gloomshade")).toBeUndefined();
  });

  it.each([INKPURR_A, INKPURR_B])(
    "paints every piece Inkpurr $name is placed with, calm, casting or hurt",
    (design) => {
      const painted = new Set(design.pieces().map((p) => p.name));
      const cues = [
        inkCue,
        { ...inkCue, stagger: true },
        { ...inkCue, exposed: true, phase: 2 },
        { ...inkCue, hurt: 1, phase: 3 },
        ...["lunge", "hands", "snuff", "curse", "split", "pulse"].map(
          (windKind) => ({ ...inkCue, windKind, windup: 0.8 }),
        ),
      ];
      const missing = new Set<string>();
      for (const cue of cues)
        for (const facing of FACINGS)
          for (const p of inkPlacements(
            inkPose(cue),
            { facing, phase: cue.phase, clock: cue.clock },
            design.build,
          ).placements)
            // Staggered stars come with its motion (step 3).
            if (!painted.has(p.piece) && p.piece !== "star")
              missing.add(p.piece);
      expect([...missing]).toEqual([]);
    },
  );

  it.each([CRAGMUFF_A, CRAGMUFF_B])(
    "paints every piece Cragmuff $name stands with, from every side",
    (design) => {
      const painted = new Set(design.pieces("raid").map((p) => p.name));
      const pose = cragmuffPose({
        time: 0.6,
        breath: 0,
        phase: 1,
        reduced: false,
      } as Parameters<typeof cragmuffPose>[0]);
      const missing = FACINGS.flatMap(
        (facing) =>
          cragmuffPlacements(
            pose,
            facing,
            1,
            0.6,
            false,
            "raid" as Parameters<typeof cragmuffPlacements>[5],
            design.build,
          ).images,
      )
        .map((p) => p.piece)
        .filter((piece) => !painted.has(piece) && !EMPTY.test(piece));
      expect([...new Set(missing)]).toEqual([]);
    },
  );
});
