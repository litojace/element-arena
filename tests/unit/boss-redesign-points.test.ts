import { describe, expect, it } from "vitest";
import {
  cragmuffPlacements,
  cragmuffPose,
} from "../../apps/client/src/boss-cragmuff";
import {
  inkPlacements,
  inkPose,
  type InkCue,
} from "../../apps/client/src/boss-inkpurr";
import {
  lumiwickPlacements,
  lumiwickPose,
} from "../../apps/client/src/boss-lumiwick";
import {
  prismellPlacements,
  prismellPose,
} from "../../apps/client/src/boss-prismell";
import {
  snoozakuPlacements,
  snoozakuPose,
} from "../../apps/client/src/boss-snoozaku";
import {
  twinPlacements,
  twinPose,
  TWIN_A,
} from "../../apps/client/src/boss-vector-twins";
import { TWINS_SCALE } from "../../apps/client/src/boss-vector-twins-rig";
import { CRAGMUFF_CROWNED } from "../../apps/client/src/boss-redesign/cragmuff-crowned/design";
import {
  INKPURR_A,
  MEASURES as INK,
} from "../../apps/client/src/boss-redesign/inkpurr/design-a";
import {
  circleOf,
  comesOut,
} from "../../apps/client/src/boss-redesign/kit/edge";
import { rim } from "../../apps/client/src/boss-redesign/kit/mass";
import { VIEWS, type Pt } from "../../apps/client/src/boss-redesign/kit/view";
import {
  SIZE,
  SKINS,
  ridgeAt,
  seated,
} from "../../apps/client/src/boss-redesign/lumiwick-balloon/shape";
import { LUMIWICK_BALLOON } from "../../apps/client/src/boss-redesign/lumiwick-balloon/design";
import { PRISMELL_A } from "../../apps/client/src/boss-redesign/prismell/design-a";
import {
  HEAD as SNAIL_HEAD,
  HEAD_VIEWS as SNAIL_VIEWS,
} from "../../apps/client/src/boss-redesign/prismell/shape";
import { SNOOZAKU_A } from "../../apps/client/src/boss-redesign/snoozaku/design-a";
import {
  HEAD as BAKU_HEAD,
  HEAD_VIEWS as BAKU_VIEWS,
} from "../../apps/client/src/boss-redesign/snoozaku/shape";
import { TRUNK_POSES } from "../../apps/client/src/boss-redesign/snoozaku/trunk";
import { TWINS_PLUG } from "../../apps/client/src/boss-redesign/twins-plug/design-plug";
import { MOUTH } from "../../apps/client/src/boss-redesign/twins/face";
import { onFace } from "../../apps/client/src/boss-redesign/twins/shape";
import { AT_REST as RAM } from "../../scripts/boss-redesign/page/cragmuff-moves";
import { AT_REST as CAT } from "../../scripts/boss-redesign/page/inkpurr-moves";
import { AT_REST as LANTERN } from "../../scripts/boss-redesign/page/lumiwick-moves";
import { AT_REST as SNAIL } from "../../scripts/boss-redesign/page/prismell-moves";
import { AT_REST as BAKU } from "../../scripts/boss-redesign/page/snoozaku-moves";
import { AT_REST as JELLY } from "../../scripts/boss-redesign/page/twins-moves";

const FACE = [0, 1, 2],
  BEHIND = [3, 4],
  /** Facings that show those views, and their mirrors. */
  BEHIND_FACINGS = [3, 4, 5];
/** Is a point within a closed outline? */
function within(edge: Pt[], p: Pt) {
  return edge.reduce((inside, a, i) => {
    const b = edge[(i + 1) % edge.length];
    return a.y > p.y !== b.y > p.y &&
      p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x
      ? !inside
      : inside;
  }, false);
}
/** The same outline drawn in by a pixel, about its middle. */
const drawnIn = (edge: Pt[]): Pt[] => {
  const mid = {
    x: edge.reduce((s, p) => s + p.x, 0) / edge.length,
    y: edge.reduce((s, p) => s + p.y, 0) / edge.length,
  };
  return edge.map((p) => {
    const far = Math.hypot(p.x - mid.x, p.y - mid.y),
      k = (far - 1) / far;
    return { x: mid.x + (p.x - mid.x) * k, y: mid.y + (p.y - mid.y) * k };
  });
};

// 24 Dec 2026: from behind, what a boss sends out of its face or chest was
// drawn over the back of its head, as if it shone through.
describe("where a part's effect comes out from behind it", () => {
  it("is on the outline, the way the boss faces", () => {
    const edge = circleOf({ x: 0, y: 0 }, 50, 64);
    expect(comesOut(edge, { x: 0, y: 10 }, 4).y).toBeCloseTo(-50, 0);
    const side = comesOut(edge, { x: 0, y: 0 }, 3);
    expect(side.x).toBeCloseTo(35.4, 0);
    expect(side.y).toBeCloseTo(-35.4, 0);
  });

  it("is where it starts when nothing hides it", () => {
    const edge = circleOf({ x: 0, y: 0 }, 50, 64);
    expect(comesOut(edge, { x: 0, y: -70 }, 4)).toEqual({ x: 0, y: -70 });
  });
});

describe("Inkpurr's gem, eyes and mouth", () => {
  const frame = (facing: number, today = false) =>
    inkPlacements(
      inkPose(CAT as InkCue),
      { facing, phase: 1, clock: 1 },
      ...(today ? [] : [INKPURR_A.build]),
    );

  it.each(BEHIND)(
    "send past its body, never over its back: view %i",
    (view) => {
      const past = INKPURR_A.build.past![view]!,
        body = drawnIn(rim(INK.body, VIEWS[view]));
      expect(within(body, past.gem)).toBe(false);
      expect(within(body, past.mouth)).toBe(false);
    },
  );

  it("are told in every facing, and as they were in version 1", () => {
    for (let facing = 0; facing < 8; facing++) {
      const now = frame(facing);
      expect(!!now.gem, `gem, facing ${facing}`).toBe(!now.past);
    }
    for (const facing of BEHIND_FACINGS)
      expect(frame(facing, true).past).toBeUndefined();
  });
});

describe("Snoozaku's trunk", () => {
  const frame = (facing: number, today = false) =>
    snoozakuPlacements(
      { ...snoozakuPose({ ...BAKU, time: 1 }), notes: 1, bubbles: 1 },
      facing,
      1,
      1,
      false,
      ...(today ? [] : [SNOOZAKU_A.build]),
    ).images.map((p) => p.key);

  it.each(BEHIND)("breathes out past its head: view %i", (view) => {
    const head = drawnIn(rim(BAKU_HEAD, BAKU_VIEWS[view]));
    for (const pose of TRUNK_POSES)
      expect(within(head, SNOOZAKU_A.build.tip(view, pose)!), pose).toBe(false);
  });

  it("sends its notes and bubbles behind the head that hides it", () => {
    for (let facing = 0; facing < 8; facing++) {
      const keys = frame(facing),
        head = keys.indexOf("head"),
        hidden = BEHIND_FACINGS.includes(facing);
      for (const key of ["note0", "bub0"])
        expect(keys.indexOf(key) < head, `${key}, facing ${facing}`).toBe(
          hidden,
        );
    }
  });

  it("keeps version 1's in front, as they were", () => {
    for (const facing of BEHIND_FACINGS) {
      const keys = frame(facing, true);
      expect(keys.indexOf("bub0")).toBeGreaterThan(keys.indexOf("head"));
    }
  });
});

describe("Lumiwick's look", () => {
  const frame = (facing: number) => {
    const cue = { ...LANTERN, clock: 1 },
      pose = lumiwickPose(cue);
    LUMIWICK_BALLOON.build.temper?.settle(pose, cue);
    return lumiwickPlacements(pose, facing, undefined, LUMIWICK_BALLOON.build);
  };

  it("leaves from between the eyes it shows", () => {
    for (const facing of [0, 1, 2, 6, 7]) {
      const { eyes, gaze } = frame(facing);
      expect(gaze!.x).toBeCloseTo(
        eyes.reduce((s, e) => s + e.x, 0) / eyes.length,
        6,
      );
    }
  });

  it.each(BEHIND)("comes out past the paper from behind: view %i", (view) => {
    const { x, y } = LUMIWICK_BALLOON.build.gaze![view]!;
    // Its outline there: the paper is as wide as at that height, or ends.
    const high = (seated({ x: 0, y: 0 }).y - y) / SIZE;
    if (view === 4) expect(high).toBeGreaterThan(SKINS.full.top - 2);
    else expect(x).toBeGreaterThan(ridgeAt("full", high) * SIZE - 2);
  });

  it("starts at the crest from straight behind, not across it", () => {
    const { gaze, crest } = frame(4);
    expect(gaze).toEqual(crest);
    expect(-crest.y).toBeGreaterThan(-frame(3).gaze!.y);
  });
});

describe("Cragmuff's points", () => {
  const frame = (facing: number, slam = 0, today = false) =>
    cragmuffPlacements(
      cragmuffPose({
        ...RAM,
        time: 1,
        slam,
      }),
      facing,
      1,
      1,
      false,
      "raid",
      ...(today ? [] : [CRAGMUFF_CROWNED.build]),
    );

  it("light its chest from behind round its body, standing or reared", () => {
    for (const slam of [0, 0.9])
      for (let facing = 0; facing < 8; facing++) {
        const { shine, core, head } = frame(facing, slam),
          told = `facing ${facing}, ${slam ? "reared" : "at rest"}`;
        if (!BEHIND_FACINGS.includes(facing)) {
          expect(shine, told).toBeUndefined();
          continue;
        }
        const out = { x: shine!.x - core.x, y: shine!.y - core.y };
        // Off its back, on the side its head is.
        expect(Math.hypot(out.x, out.y), told).toBeGreaterThan(40);
        expect(
          out.x * (head.x - core.x) + out.y * (head.y - core.y),
          told,
        ).toBeGreaterThan(0);
      }
  });

  it("leaves version 1's light on its middle", () => {
    for (const facing of BEHIND_FACINGS)
      expect(frame(facing, 0, true).shine).toBeUndefined();
  });

  it("tell its two fists, on the floor and held up", () => {
    for (let facing = 0; facing < 8; facing++) {
      const { fists, hooves } = frame(facing),
        up = frame(facing, 0.9);
      expect(fists).toEqual(hooves.slice(0, 2));
      expect(up.fists).toHaveLength(2);
      for (const fist of up.fists!)
        for (const hoof of up.hooves)
          expect(hoof.y - fist.y, `facing ${facing}`).toBeGreaterThan(20);
    }
  });
});

describe("Prismell's points", () => {
  it.each(FACE)("have its mouth on its face: view %i", (view) => {
    const face = rim(SNAIL_HEAD, SNAIL_VIEWS[view], -2);
    expect(within(face, PRISMELL_A.build.mouth[view])).toBe(true);
  });

  it("let its beam run whole where the shell hides its head", () => {
    for (let facing = 0; facing < 8; facing++) {
      const { headR } = prismellPlacements(
        prismellPose({ ...SNAIL, clock: 1 }),
        facing,
        1,
        PRISMELL_A.build,
      );
      expect(headR > 0, `facing ${facing}`).toBe(facing !== 4);
    }
  });
});

describe("the twins' cores", () => {
  /** The open ring round one, as boss-vector-twins-rig.ts draws it. */
  const RING = 22 / TWINS_SCALE;
  it.each([
    [0, "fz"],
    [1, "ck"],
  ] as const)("keep their ring off the mouth: twin %i", (twin, pre) => {
    const { core, head } = twinPlacements(
      { ...twinPose({ ...JELLY, clock: 1, twin }), tilt: 0 } as never,
      0,
      twin,
      undefined,
      TWINS_PLUG.build,
    );
    const lips = onFace(pre, 0, 0, MOUTH.y);
    expect(core.y - head.y - RING).toBeGreaterThan(lips.y);
    expect(core.y - head.y).toBeLessThan(TWIN_A * 1.1);
  });
});
