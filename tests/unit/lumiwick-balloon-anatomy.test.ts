// The balloon Lumiwick is one body in every view, pose and moment: its ribbons
// keep their length and their shoulders, its skewer is held, its chains hold
// its bowl, and what is far stays behind what is near.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  LUMI_SCALE,
  lumiwickPlacements,
  lumiwickPose,
  type LumiCue,
  type LumiPose,
} from "../../apps/client/src/boss-lumiwick";
import { LUMIWICK_BALLOON } from "../../apps/client/src/boss-redesign/lumiwick-balloon/design";
import type { LumiwickLook } from "../../apps/client/src/boss-lumiwick-rig";
import { ORDER } from "../../apps/client/src/boss-redesign/lumiwick-balloon/parts";
import { CHAIN } from "../../apps/client/src/boss-redesign/lumiwick-balloon/brazier";
import { LONG } from "../../apps/client/src/boss-redesign/lumiwick-balloon/ribbons";
import {
  EYE,
  SHOULDERS,
  SIZE,
  VIEWS,
  around,
  onFace,
  seated,
} from "../../apps/client/src/boss-redesign/lumiwick-balloon/shape";
import {
  jointsOf,
  lengthAlong,
  put,
  type Spot,
} from "../../scripts/boss-redesign/page/balloon-joints";
import {
  AT_REST,
  MOVES,
} from "../../scripts/boss-redesign/page/lumiwick-moves";

const { build } = LUMIWICK_BALLOON;
const FACINGS = [0, 1, 2, 3, 4, 5, 6, 7];
const STEPS = 24;
/** Every move from every side, at moments all through it. */
const FRAMES = Object.entries(MOVES).flatMap(([name, { seconds, cue }]) =>
  FACINGS.flatMap((facing) =>
    Array.from({ length: STEPS + 1 }, (_, i) => {
      const t = (seconds * i) / STEPS,
        asked: LumiCue = { ...AT_REST, clock: 1 + t, lavish: true, ...cue(t) },
        pose: LumiPose = lumiwickPose(asked);
      build.temper?.settle(pose, asked);
      const { placements } = lumiwickPlacements(pose, facing, undefined, build);
      return {
        at: `${name} at ${t.toFixed(2)} s, facing ${facing}`,
        pose,
        placements,
        joints: jointsOf(placements),
      };
    }),
  ),
);
const STANDING = FRAMES.flatMap(({ joints, ...rest }) =>
  joints ? [{ ...rest, joints }] : [],
);
const apart = (a: Spot, b: Spot) => Math.hypot(a.x - b.x, a.y - b.y);
/** Battle pixels to a design unit. */
const PX = SIZE * LUMI_SCALE;

/** The near chain at rest, as we look down on it, of one drawn straight. */
const AT_REST_LONGEST = 1.14;

describe("the balloon Lumiwick's anatomy", () => {
  it("keeps its ribbons and skewer as long in every pose and view", () => {
    expect(STANDING.length).toBeGreaterThan(1000);
    for (const { at, joints } of STANDING) {
      for (const [key, long] of [
        ["held", LONG.held],
        ["trail", LONG.trail],
        ["skewer", LONG.skewer],
      ] as const) {
        const share = lengthAlong(joints[key]) / (long * PX);
        expect(share, `${key}, ${at}`).toBeGreaterThan(0.97);
        expect(share, `${key}, ${at}`).toBeLessThan(1.03);
      }
    }
  });
  it("grows its ribbons from the hoop, across from each other", () => {
    expect(Math.abs(SHOULDERS.L - SHOULDERS.R)).toBe(180);
    for (const { at, joints } of STANDING) {
      const [left, middle, right] = joints.hoop,
        wide = apart(left, right) / 2;
      for (const shoulder of [joints.held[0], joints.trail[0]])
        expect(apart(shoulder, middle), at).toBeLessThan(wide * 1.08);
    }
  });
  it("lays a ribbon over its cloth just when its shoulder is on our side", () => {
    // Seen edge on, either is right.
    const EDGE = 0.1;
    ORDER.forEach(({ over }, view) => {
      for (const [side, layer] of [
        ["L", "toast"],
        ["R", "trail"],
      ] as const) {
        const { front } = around(view, SHOULDERS[side]);
        if (Math.abs(front) > EDGE)
          expect(over.includes(layer), `${layer}, view ${view}`).toBe(
            front > 0,
          );
      }
    });
    expect(ORDER).toHaveLength(VIEWS.length);
  });
  it("never changes the order of its things as it moves", () => {
    const LAID = /^(hold|trail|fire|coals|cloth_full|bowl)$/,
      seen = new Map<string, string>();
    for (const { at, placements } of FRAMES) {
      const keys = placements.map(({ key }) => key).filter((k) => LAID.test(k)),
        facing = at.slice(-1);
      keys.forEach((far, i) =>
        keys.slice(i + 1).forEach((near) => {
          const pair = [far, near].sort().join(),
            was = seen.get(facing + pair);
          expect(was ?? far, `${pair}, ${at}`).toBe(far);
          seen.set(facing + pair, far);
        }),
      );
    }
  });
  it("hangs its bowl from the hoop, no further than its chains reach", () => {
    for (const { at, joints } of STANDING)
      for (const [top, foot] of joints.chains) {
        expect(apart(top, joints.hoop[1]), at).toBeLessThan(
          apart(joints.hoop[0], joints.hoop[2]) * 0.56,
        );
        if (foot === undefined) continue;
        expect(apart(foot, joints.rim[1]), at).toBeLessThan(
          apart(joints.rim[0], joints.rim[2]) * 0.56,
        );
        expect(apart(top, foot), at).toBeLessThan(
          CHAIN * PX * AT_REST_LONGEST * 1.1,
        );
      }
  });
  // 28 Dec 2026: lifted up to be admired, the marshmallow went across its eye.
  it("never passes anything it holds over an eye", () => {
    /** Half a marshmallow and half its skewer's line, in its design's units. */
    const MALLOW = 15,
      STICK = 3.8,
      EYE_ROOM = { w: EYE.w * 1.06 + 3, h: EYE.h * 1.07 + 3 };
    const looks: [string, number, LumiwickLook][] = [
      ...[1, 2, 3].flatMap((phase) =>
        Array.from({ length: 420 }, (_, i): [string, number, LumiwickLook] => [
          `toasting in chapter ${phase}`,
          i / 60,
          { ...AT_REST, phase, clock: i / 60 },
        ]),
      ),
      ...Object.entries(MOVES).flatMap(([name, { seconds, cue }]) =>
        [1, 2, 3].flatMap((phase) =>
          Array.from(
            { length: Math.ceil(seconds * 60) },
            (_, i): [string, number, LumiwickLook] => [
              `${name} in chapter ${phase}`,
              i / 60,
              { ...AT_REST, phase, clock: 1 + i / 60, ...cue(i / 60) },
            ],
          ),
        ),
      ),
    ];
    for (const [name, t, asked] of looks) {
      const pose = lumiwickPose(asked);
      build.temper?.settle(pose, asked);
      // Only from the front is that hand on our side of its paper.
      const { placements } = lumiwickPlacements(pose, 0, undefined, build),
        joints = jointsOf(placements),
        face = placements.find(({ key }) => key === "eyes");
      if (!joints || !face) continue;
      const [hand, mallow] = joints.skewer,
        held: [Spot, number][] = [
          [mallow, MALLOW],
          ...[0.25, 0.5, 0.75].map((k): [Spot, number] => [
            {
              x: hand.x + (mallow.x - hand.x) * k,
              y: hand.y + (mallow.y - hand.y) * k,
            },
            STICK,
          ]),
          ...joints.held.map((at): [Spot, number] => [at, 9.6]),
        ];
      for (const side of [-1, 1]) {
        const eye = put(face, seated(onFace(0, side * EYE.x, EYE.y)));
        for (const [at, room] of held) {
          const far = Math.hypot(
            (at.x - eye.x) / ((EYE_ROOM.w + room) * SIZE),
            (at.y - eye.y) / ((EYE_ROOM.h + room) * SIZE),
          );
          expect(far, `${name} at ${t.toFixed(2)} s`).toBeGreaterThan(1);
        }
      }
    }
  });
  // The owner, 27 Dec 2026: no boss has a pointed tooth, in any mood.
  it("has no teeth but the kit's flat row", () => {
    const mouth = readFileSync(
      "apps/client/src/boss-redesign/lumiwick-balloon/mouth.ts",
      "utf8",
    );
    expect(mouth).not.toMatch(/fang/i);
    expect(mouth.match(/paintFlatRow\(/g)).toHaveLength(1);
  });
  // 28 Dec 2026: its firelight, cut in two, drew a line across its paper; its
  // scorch marks a fainter one.
  it("keeps added light and scorch marks in one picture each", () => {
    const { splits } = JSON.parse(
      readFileSync(
        "apps/client/src/boss-redesign/painted/lumiwick-balloon.json",
        "utf8",
      ),
    ) as { splits: Record<string, string[]> };
    const lights = new Set(
      FRAMES.flatMap(({ placements }) =>
        placements.filter((p) => p.add).map(({ piece }) => piece),
      ),
    );
    expect(lights).toContain("heat");
    expect(
      Object.keys(splits).filter(
        (p) => lights.has(p) || p.startsWith("burns_"),
      ),
    ).toEqual([]);
  });
});
