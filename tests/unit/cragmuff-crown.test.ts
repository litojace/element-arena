import { describe, expect, it } from "vitest";
import {
  cragmuffPlacements,
  cragmuffPose,
} from "../../apps/client/src/boss-cragmuff";
import { CROWNED_BUILD } from "../../apps/client/src/boss-redesign/cragmuff-crowned/build";
import {
  crown,
  wedge,
  type Chapter,
} from "../../apps/client/src/boss-redesign/cragmuff-crowned/crown";
import { CROWN } from "../../apps/client/src/boss-redesign/cragmuff-crowned/measures";
import { RAID } from "../../apps/client/src/boss-redesign/cragmuff-crowned/palette";
import { AT_REST } from "../../scripts/boss-redesign/page/cragmuff-moves";

const CHAPTERS: Chapter[] = [1, 2, 3];
const FACINGS = [0, 1, 2, 3, 4, 5, 6, 7];
/** The drawn view of each facing: the others are mirrors. */
const VIEW = [0, 1, 2, 3, 4, 3, 2, 1];

const placed = (
  phase: Chapter,
  facing: number,
  { reduced = false, turned = 1 } = {},
) => {
  const pose = cragmuffPose({ ...AT_REST, phase, time: 1, reduced });
  return cragmuffPlacements(
    { ...pose, turned },
    facing,
    phase,
    1,
    reduced,
    "raid",
    CROWNED_BUILD,
  ).images;
};

/** Whether a grid of points round the crown is stone, 6 units apart. */
function stoneAt(field: (x: number, y: number, z: number) => number) {
  const inside: boolean[] = [];
  for (let x = -72; x <= 72; x += 6)
    for (let y = -48; y <= 72; y += 6)
      for (let z = -54; z <= 54; z += 6)
        inside.push(field(CROWN.at.x + x, CROWN.at.y + y, CROWN.at.z + z) < 0);
  return inside;
}

describe("Cragmuff's crown", () => {
  it.each(CHAPTERS)("is worn from every side in chapter %i", (phase) => {
    for (const reduced of [false, true])
      for (const facing of FACINGS) {
        const names = placed(phase, facing, { reduced }).map((p) => p.piece),
          view = VIEW[facing],
          crownAt = names.indexOf(`crown_${view}_${phase}`),
          told = `facing ${facing}, reduced ${reduced}`;
        expect(crownAt, told).toBeGreaterThan(names.indexOf(`head_${view}`));
        // Wedged: the near horn is over it, the far one behind the head.
        expect(names.indexOf(`hornsF_${view}`), told).toBeGreaterThan(crownAt);
        expect(names.indexOf(`hornsB_${view}`), told).toBeLessThan(
          names.indexOf(`head_${view}`),
        );
      }
  });

  it("fades what breaks off it as a chapter begins", () => {
    const old = (turned: number) =>
      placed(2, 0, { turned }).find((p) => p.piece === "crown_0_1");
    expect(old(0.25)?.alpha).toBeCloseTo(0.75);
    expect(old(1)).toBeUndefined();
  });

  it("loses stone in every chapter, never what is wedged between the horns", () => {
    const left = CHAPTERS.map((chapter) =>
        stoneAt(crown(chapter, RAID)[0].field),
      ),
      amount = left.map((stone) => stone.filter(Boolean).length);
    expect(amount[1]).toBeLessThan(amount[0]);
    expect(amount[2]).toBeLessThan(amount[1]);
    // (All but the small bites out of its front.)
    const held = stoneAt(wedge(RAID).field),
      wedged = held.filter(Boolean).length;
    for (const stone of left)
      expect(
        held.filter((inside, i) => inside && !stone[i]).length / wedged,
      ).toBeLessThan(0.05);
  });
});
