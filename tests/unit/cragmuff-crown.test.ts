import { describe, expect, it } from "vitest";
import {
  cragmuffPlacements,
  cragmuffPose,
} from "../../apps/client/src/boss-cragmuff";
import { angerOf } from "../../apps/client/src/boss-redesign/cragmuff-crowned/anger";
import { CROWNED_BUILD } from "../../apps/client/src/boss-redesign/cragmuff-crowned/build";
import {
  crown,
  wedge,
  type Chapter,
} from "../../apps/client/src/boss-redesign/cragmuff-crowned/crown";
import { coatParts } from "../../apps/client/src/boss-redesign/cragmuff-crowned/model";
import {
  BODY,
  CROWN,
} from "../../apps/client/src/boss-redesign/cragmuff-crowned/measures";
import {
  ASCENDANT,
  RAID,
} from "../../apps/client/src/boss-redesign/cragmuff-crowned/palette";
import { MOUTHS } from "../../apps/client/src/boss-redesign/cragmuff-crowned/moods";
import { ontoSkin } from "../../apps/client/src/boss-redesign/sculpt/field";
import { vec } from "../../apps/client/src/boss-redesign/kit/view";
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
        expect(names.indexOf(`hornsF_${view}_${phase}`), told).toBeGreaterThan(
          crownAt,
        );
        expect(names.indexOf(`hornsB_${view}_${phase}`), told).toBeLessThan(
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

describe("Cragmuff's anger", () => {
  it("shows in his horns and wool from every side, chapter by chapter", () => {
    for (const facing of FACINGS) {
      const view = VIEW[facing];
      for (const phase of CHAPTERS) {
        const names = placed(phase, facing).map((p) => p.piece),
          told = `facing ${facing}, chapter ${phase}`;
        expect(names, told).toContain(`hornsF_${view}_${phase}`);
        expect(names.includes(`over_${view}_${phase}`), told).toBe(phase > 1);
      }
    }
  });

  it("rears in a picture of its own, never laid over the hooves he holds up", () => {
    for (const facing of FACINGS) {
      const { images } = cragmuffPlacements(
        { ...cragmuffPose({ ...AT_REST, phase: 3, time: 1 }), rear: 1 },
        facing,
        3,
        1,
        false,
        "raid",
        CROWNED_BUILD,
      );
      const names = images.map((p) => p.piece);
      expect(names).toContain(`overR_${VIEW[facing]}_3`);
      expect(names).not.toContain(`over_${VIEW[facing]}_3`);
    }
  });

  it("grows with every chapter, and an Ascendant one glows from the first", () => {
    for (const stuff of [RAID, ASCENDANT]) {
      const [calm, cross, furious] = CHAPTERS.map((c) => angerOf(c, stuff));
      for (const [less, more] of [
        [calm, cross],
        [cross, furious],
      ]) {
        expect(more.horn.crack).toBeGreaterThan(less.horn.crack);
        expect(more.wool.seam).toBeGreaterThan(less.wool.seam);
        expect(more.growths.length).toBeGreaterThan(less.growths.length);
      }
    }
    expect(angerOf(1, RAID).wool.seam).toBe(0);
    expect(angerOf(1, ASCENDANT).wool.seam).toBeGreaterThan(0);
  });
});

describe("Cragmuff's mouth", () => {
  const mouthIn = (phase: Chapter, change: Partial<typeof AT_REST> = {}) => {
    const cue = { ...AT_REST, phase, time: 1, ...change },
      pose = cragmuffPose(cue);
    CROWNED_BUILD.temper?.settle(pose, cue);
    return pose.mouth;
  };

  it("is shut in a frown when annoyed, clenched when furious", () => {
    expect(mouthIn(2)).toBe("sneer");
    expect(MOUTHS.sneer.teeth).toBeUndefined();
    expect(mouthIn(3)).toBe("snarl");
    expect(MOUTHS.snarl.teeth).toBeGreaterThan(0.6);
  });
  it("shouts as he charges and slams, in every chapter", () => {
    for (const phase of CHAPTERS) {
      expect(mouthIn(phase, { charging: true })).toBe("roar");
      expect(mouthIn(phase, { slam: 1 })).toBe("roar");
    }
    expect(MOUTHS.roar.teeth).toBeLessThan(0.5);
  });
});

it("a ray that went into a part is brought back to its skin", () => {
  // A ball of 10 round the middle, met from 30 away, 6 too deep.
  const ball = (x: number, y: number, z: number) => Math.hypot(x, y, z) - 10,
    z = ontoSkin(ball, vec(0, 0, 30), vec(0, 0, 1), 26);
  expect(z).toBeCloseTo(20, 1);
});

it("the crumbs in his wool are stones, not a corner poking out", () => {
  const [fleece, ...crumbs] = coatParts(RAID);
  expect(crumbs.length).toBeGreaterThan(0);
  for (const crumb of crumbs) {
    let whole = 0,
      seen = 0;
    for (let x = -130; x <= 130; x += 3)
      for (let y = -90; y <= 90; y += 3)
        for (let z = -130; z <= 130; z += 3) {
          const at = [BODY.at.x + x, BODY.at.y + y, BODY.at.z + z] as const;
          if (crumb.field(...at) > 0) continue;
          whole++;
          if (fleece.field(...at) > 0) seen++;
        }
    expect(whole, crumb.name).toBeGreaterThan(0);
    expect(seen / whole, crumb.name).toBeGreaterThan(0.5);
  }
});
