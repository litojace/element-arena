// The crowned ram's skeleton, worked out from its measures: where every piece
// hangs in each drawn view, in the raid's own units.
import type {
  CragmuffAnchor,
  CragmuffBuild,
  CragmuffJoint,
} from "../cragmuff/skeleton";
import { REAR } from "../cragmuff/rear";
import { temperOf } from "../cragmuff/temper";
import { comesOut } from "../kit/edge";
import { rim } from "../kit/mass";
import { add, unit, vec, type Pt, type Vec, type View } from "../kit/view";
import { eyesIn, nostrilsIn } from "./features";
import {
  BODY,
  BODY_VIEWS,
  CORE,
  HEAD,
  HEAD_VIEWS,
  HEAD_Y,
  HIPS,
  HORNS,
  LEG,
  SIZE,
  TAIL,
} from "./measures";
import { EAR, LEFT, RIGHT, type Side } from "./model";
import { earName, EARS_SEEN, KNOT, KNOT_SEEN } from "./pieces";
import { hoofUp, rearedAt } from "./rearing";
import { driftOf, snortName, snortsIn } from "./snort";

/** Stones stuck in the wool while the volley winds up: which way, and which. */
const LODGED: [Vec, number][] = [
  [vec(0.7, 0.2, 0.55), 0],
  [vec(-0.75, 0.25, 0.5), 1],
  [vec(0.9, -0.1, -0.3), 2],
  [vec(-0.9, -0.05, -0.2), 3],
  [vec(0.2, 0.6, 0.75), 1],
  [vec(-0.3, 0.65, 0.65), 0],
];
/** Its wool stands this far past its body. */
const WOOL = 14;
const big = ({ x, y }: Pt): Pt => ({ x: x * SIZE, y: y * SIZE });
/** A point of the body on screen, in the raid's units. */
const on = (V: View, p: Vec) => {
  const { x, y, z } = V.at(p);
  return { x: x * SIZE, y: y * SIZE, z: z * SIZE };
};
const inBody = (d: Vec, past: number) => {
  const a = unit(d),
    { at, size } = BODY;
  return vec(
    at.x + a.x * (size.x + past),
    at.y + a.y * (size.y + past),
    at.z + a.z * (size.z + past),
  );
};
const wide = add(BODY.size, vec(WOOL, WOOL, WOOL)),
  /** What hides its chest from behind. */
  SOLID = [
    { at: BODY.at, size: wide },
    { at: HEAD, size: vec(43, 37, 36) },
  ];
const shine = (V: View, core: Vec, solid = SOLID) =>
  big(comesOut(rim(solid, V), V.at(core), V.index));

function anchorsIn(V: View): Record<CragmuffAnchor, Pt & { z: number }> {
  const head = on(V, HEAD),
    up = on(V, rearedAt(HEAD));
  return {
    FL: on(V, HIPS.FL),
    FR: on(V, HIPS.FR),
    BL: on(V, HIPS.BL),
    BR: on(V, HIPS.BR),
    head,
    headR: { ...up, y: up.y + HEAD_Y * SIZE - head.y },
    gem: on(V, CORE),
    gemR: on(V, rearedAt(CORE)),
    body: on(V, BODY.at),
  };
}
const earJoint = (side: Side): CragmuffJoint => ({
  key: side === LEFT ? "earL" : "earR",
  piece: (v) => (EARS_SEEN[v].includes(side) ? earName(v, side) : null),
  on: "head",
  at: HEAD_VIEWS.map((V) =>
    on(V, vec(EAR.root.x * side, EAR.root.y, EAR.root.z)),
  ),
  behind: [false, false, false, false, false],
  sway: 0.05,
  give: 0.45,
});
const back = BODY_VIEWS.map((V) =>
  [0.4, 0, -0.4, -0.75].map((z, i) =>
    on(V, inBody(vec(i % 2 ? 0.5 : -0.5, 0.8, z), WOOL * 0.5)),
  ),
);
const temper = temperOf(
  [0, 1, 2].map((v) =>
    nostrilsIn(v).map((at, n) => ({
      piece: snortName(v, n),
      from: big(at),
      drift: driftOf(snortsIn(v)[n]),
    })),
  ),
  back,
);

export const CROWNED_BUILD: CragmuffBuild = {
  crowned: true,
  anchors: BODY_VIEWS.map(anchorsIn),
  headY: HEAD_Y * SIZE,
  legLength: LEG * SIZE,
  rearAngle: REAR,
  pitch: BODY_VIEWS.map((V) => (V.index % 2 ? 0.72 : V.index === 2 ? 1 : 0)),
  lodged: BODY_VIEWS.map((V) =>
    LODGED.map(([dir, n]) => ({
      n,
      q: on(V, inBody(dir, WOOL)),
      c: V.turn(unit(dir)).z,
    })),
  ),
  hornGlow: HEAD_VIEWS.map((V, v) =>
    ([RIGHT, LEFT] as const).map((side) => {
      const { at } = HORNS[v][side === LEFT ? "left" : "right"],
        middle = on(V, vec(at.x * side, at.y, at.z + 6));
      return [0, 1, 2, 3].map(() => middle);
    }),
  ),
  fists: BODY_VIEWS.map((V) => [on(V, hoofUp("FL")), on(V, hoofUp("FR"))]),
  shine: BODY_VIEWS.map((V, v) =>
    v < 3
      ? undefined
      : {
          stood: shine(V, CORE),
          reared: shine({ ...V, at: (p) => V.at(rearedAt(p)) }, CORE),
        },
  ),
  darkens: true,
  shade: true,
  temper: {
    ...temper,
    // Gilded, its wool and its crown are gold; the rest of it stays as it was.
    gilt: (piece) =>
      /^(body|tuft|tail|flap|crown)/.test(piece) ? 0xffd260 : 0xffffff,
  },
  // Clear over the crown's teeth.
  dizzy: { up: 166, wide: 42 },
  eyes: [0, 1, 2].map((v) => eyesIn(v).map(({ at }) => big(at))),
  joints: [
    {
      key: "tail",
      // From the front, straight or turned, the body hides all of it.
      piece: (v) => (v < 2 ? null : `tail_${v}`),
      on: "body",
      at: BODY_VIEWS.map((V) => on(V, TAIL)),
      atRear: BODY_VIEWS.map((V) => on(V, rearedAt(TAIL))),
      behind: [true, true, true, false, false],
      sway: 0.1,
      give: 0.8,
    },
    earJoint(LEFT),
    earJoint(RIGHT),
    {
      key: "tuft",
      piece: (v) => (KNOT_SEEN[v] ? `tuft_${v}` : null),
      on: "head",
      at: HEAD_VIEWS.map((V) => on(V, KNOT)),
      behind: [false, false, false, false, false],
      // From the side the near horn is over it.
      amid: [false, false, true, false, false],
      sway: 0.03,
      give: 0.12,
    },
  ],
};
