/**
 * Tidelotl's skeleton: where each painted piece hangs in each of the five
 * drawn views. boss-tidelotl.ts poses any build; today's comes from the art
 * it was measured with, a redesign brings its own (boss-redesign/).
 */
import {
  ATTACH,
  EYES,
  HEAD,
  HEAD_YAW,
  PEARL_DIR,
  TAIL_POSE,
  VIEW_YAW,
  gillGeom,
  makeView,
  norm3,
  type LegPose,
  type V3,
} from "../../boss-tidelotl-paint";
import type { LotlLayout, LotlPose } from "../../boss-tidelotl";
import { moved, mul, scaled, turned, type Affine } from "../kit/affine";
import type { LotlTemper } from "./temper";

type Pt = { x: number; y: number };
export type LotlSide = "L" | "R";
export type LotlGill = 0 | 1 | 2;
/** A piece on the part it hangs from: the body, or the head. */
export interface LotlPart {
  key: string;
  piece: string;
  m: Affine;
}
/** A gill on the head. */
export interface LotlFrond extends Pt {
  piece: string;
  /** In front of the head, or behind it. */
  front: boolean;
  /** It hangs out over the water, which then neither hides nor washes over it; a dive takes it under as the rest. */
  over?: boolean;
  /** Nearer ones are drawn over farther ones. */
  z: number;
  /** Its own turn, stretch and side, before it waves. */
  base: Affine;
  /** Seen through this color: it is on the far side. */
  shade?: number;
  /** The way it turns to droop: 1 clockwise. */
  down: 1 | -1;
}
export interface LotlBuild {
  /** Where the body's parts are, per view (z: nearer is larger). */
  at: Record<string, V3>[];
  /** The head's own turn in each view, for its waterline. */
  headYaw: number[];
  /** The tail's curve from its root in a pose, and how much of its fin shows. */
  tailCurve(view: number, pose: string): [V3, V3, V3];
  fin(view: number): number;
  /** The tail's pieces on the body, and one leg. */
  tail(view: number, pose: string, wag: number): LotlPart[];
  leg(view: number, side: LotlSide, fb: "F" | "B", pose: LegPose): LotlPart;
  /** A gill, or null where a view doesn't show it; its piece when lit. */
  gill(view: number, side: LotlSide, i: LotlGill): LotlFrond | null;
  hot(piece: string): string;
  /** What lies on the head, in order: eyes, mouth, pearl. */
  face(view: number, pose: LotlPose): LotlPart[];
  /** On the head: the pearl's middle (and whether it is seen), the mouth, a top gill's tip. */
  pearl: (Pt & { seen: boolean })[];
  mouth: Pt[];
  gillTip: Pt[];
  /** Its gilded one wears gold of its own: no gold light is laid over it. */
  ownGold?: boolean;
  /** It stands still in its whirlpool: the water goes round it. */
  steady?: boolean;
  /** How it shows its anger; today's repaints its skin and lights its gills. */
  temper?: LotlTemper;
}

/** A design with a body of its own shape: it lays out all of it itself. */
export interface LotlOwnBody extends Pick<LotlBuild, "ownGold" | "steady"> {
  layOut(
    pose: LotlPose,
    facing: number,
    phase: number,
    wet: boolean,
  ): LotlLayout;
  temper: LotlTemper;
}

/** How near a leg is drawn, from its hip's: under 0 it is behind the body. */
export const legDepth = (hipZ: number) => hipZ - 4;

const NONE = scaled(1);
const FLIP = scaled(-1, 1);
const HEAD_PARTS = VIEW_YAW.map((yaw) => {
  const V = makeView(yaw),
    o: Record<string, V3> = {};
  for (const k in ATTACH) o[k] = V.P(ATTACH[k]);
  return o;
});
const GILLS = HEAD_YAW.map((_, v) => {
  const o = {} as Record<string, LotlFrond & { tx: number; ty: number }>;
  for (const side of ["L", "R"] as const)
    for (const i of [0, 1, 2] as const) {
      const g = gillGeom(v, side, i),
        mirror = (v === 0 || v === 4) && side === "R",
        tx = g.T.x - g.R.x;
      o[side + i] = {
        piece: `gill_${v}_${mirror ? "L" : side}_${i}_0`,
        x: g.R.x,
        y: g.R.y,
        z: g.z,
        front: g.z > 0.02,
        base: mirror ? FLIP : NONE,
        down: (Math.sign(tx || 1) * (mirror ? -1 : 1)) as 1 | -1,
        tx,
        ty: g.T.y - g.R.y,
      };
    }
  return o;
});
const headPoint = (dir: V3) =>
  HEAD_YAW.map((y) => {
    const V = makeView(y),
      pt = { x: dir.x * HEAD.rx, y: dir.y * HEAD.ry, z: dir.z * HEAD.rz },
      n = V.N(
        norm3(pt.x / HEAD.rx ** 2, pt.y / HEAD.ry ** 2, pt.z / HEAD.rz ** 2),
      );
    return { ...V.P(pt), vis: n.z };
  });

export const TODAY: LotlBuild = {
  at: HEAD_PARTS,
  headYaw: HEAD_YAW,
  tailCurve: (_view, pose) => TAIL_POSE[pose],
  fin: (view) => (view >= 3 ? 0.5 : 1),
  tail: (view, pose, wag) => {
    const { x, y } = HEAD_PARTS[view].tail;
    return [
      {
        key: "tail",
        piece: `tail_${view}_${pose}`,
        m: mul(moved(x, y), turned(wag)),
      },
    ];
  },
  leg(view, side, fb, pose) {
    const hip = HEAD_PARTS[view]["leg" + fb + side],
      mirror = (view === 0 || view === 4) && side === "R";
    return {
      key: `leg${fb}${side}`,
      piece: `leg_${view}_${mirror ? "L" : side}_${fb}_${pose}`,
      m: mul(moved(hip.x, hip.y), scaled(mirror ? -1 : 1, 1)),
    };
  },
  gill: (view, side, i) => GILLS[view][side + i],
  hot: (piece) => piece.slice(0, -1) + "1",
  face(view, P) {
    const parts: LotlPart[] = [];
    for (const e of EYES[view]) {
      const piece = `eye_${view}_${e.id}_${e.peek ? "idle" : P.expr}`;
      parts.push({ key: `eye${e.id}`, piece, m: NONE });
      if (view === 0) parts.push({ key: "eyef", piece, m: FLIP });
    }
    if (view < 4)
      parts.push({ key: "mouth", piece: `mouth_${view}_${P.mouth}`, m: NONE });
    if (view < 3) parts.push({ key: "pearl", piece: `pearl_${view}`, m: NONE });
    return parts;
  },
  pearl: headPoint(PEARL_DIR).map((p) => ({
    x: p.x,
    y: p.y - 3,
    seen: p.vis > 0,
  })),
  mouth: headPoint(norm3(0, -0.34, 0.94)),
  gillTip: GILLS.map(({ L0 }) => ({ x: L0.x + L0.tx, y: L0.y + L0.ty })),
};
