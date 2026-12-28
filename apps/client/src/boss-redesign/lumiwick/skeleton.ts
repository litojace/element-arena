/**
 * Lumiwick's skeleton: where its parts hang in each of the five drawn views,
 * and how each part is laid. boss-lumiwick.ts poses any build; today's comes
 * from the shape it was drawn with, a redesign brings its own
 * (boss-redesign/).
 */
import type { LumiPose } from "../../boss-lumiwick";
import {
  ARM_POSE_NAMES,
  L_BOT,
  L_TOP,
  VIEW_YAW,
  armModel,
  armRoot,
  eyeLayout,
  makeView,
  type P2,
} from "../../boss-lumiwick-shape";
import type { Affine } from "../kit/affine";
import type { LumiTemper } from "./temper";
import { TODAYS_PARTS } from "./todays-parts";

export type Side = "L" | "R";
export const SIDES: Side[] = ["L", "R"];
/** Where its parts join it in a view, from its middle. */
export interface LumiAnchors {
  shL: P2;
  shR: P2;
  crown: P2;
  hem: P2;
  /** The flame heart, on the open hem, below the face. */
  heart: P2;
}
/** What a part is laid with, this frame. */
export interface LumiStage {
  P: LumiPose;
  view: number;
  phase: number;
  /** 1 whole, 0 crumpled. */
  live: number;
  /** Its own frame, and the same squashed about the hem. */
  upright: Affine;
  body: Affine;
  /** How far down it is squashed, about this height. */
  sy: number;
  hemY: number;
  place(
    key: string,
    piece: string,
    base: Affine,
    x: number,
    y: number,
    rot: number,
    alpha: number,
    sx?: number,
    sy?: number,
    add?: boolean,
  ): void;
}
/** A part laid at a point of its own frame. */
type Lay = (stage: LumiStage, at: P2) => void;
export interface LumiParts {
  arm(stage: LumiStage, side: Side, at: P2, rot: number): void;
  /** The flame at its hem, `size` of its everyday one. */
  wick(stage: LumiStage, at: P2, size: number): void;
  halo(stage: LumiStage): void;
  /** Its paper: lit, dim, hot, scorched. */
  paper(stage: LumiStage): void;
  /** What stands on its crown; gives back the crown's tip. */
  crown(stage: LumiStage, at: P2): P2;
  heart: Lay;
  /** What hangs from the hem before everything; today, nothing. */
  below?: Lay;
}
export interface LumiBuild {
  at: LumiAnchors[];
  /** Which way an arm turns to lift, per view. */
  lifts: Record<Side, number>[];
  /** How near each drawn arm is, by side and pose: sets the draw order. */
  depth: Record<string, number>[];
  eyes: P2[][];
  /** From behind, where its look comes out past the paper, per view. */
  gaze?: (P2 | undefined)[];
  parts: LumiParts;
  /** How it shows its anger. */
  temper?: LumiTemper;
  /** Its page has its shade on the floor: today's oval is left out. */
  shade?: boolean;
  /** How far over its head the dizzy stars circle (px); today's if left out. */
  starsUp?: number;
  /** Where its fire burns in each view, if not in its hem. */
  fire?: P2[];
}

const at = VIEW_YAW.map((yaw) => {
  const V = makeView(yaw);
  return {
    shL: V.P(armRoot("L")),
    shR: V.P(armRoot("R")),
    crown: V.P({ x: 0, y: L_TOP - 2, z: 0 }),
    hem: V.P({ x: 0, y: L_BOT - 2, z: 0 }),
    heart: V.P({ x: 0, y: L_BOT - 24, z: 0 }),
  };
});
const lifts = VIEW_YAW.map((yaw) => {
  const V = makeView(yaw),
    way = (side: Side) => {
      const M = armModel("rest", side);
      return V.P(M[M.length - 1].p).x - V.P(M[0].p).x < 0 ? 1 : -1;
    };
  return { L: way("L"), R: way("R") };
});
const depth = VIEW_YAW.map((yaw) => {
  const V = makeView(yaw),
    near: Record<string, number> = {};
  for (const side of SIDES) {
    const sh = armRoot(side);
    for (const pose of ARM_POSE_NAMES) {
      const M = armModel(pose, side),
        m = M[Math.round(M.length * 0.6)].p;
      near[side + pose] = V.P({
        x: sh.x + m.x,
        y: sh.y + m.y,
        z: sh.z + m.z,
      }).z;
    }
  }
  return near;
});
export const TODAY: LumiBuild = {
  at,
  lifts,
  depth,
  eyes: [0, 1, 2].map((view) => eyeLayout(view)),
  parts: TODAYS_PARTS,
};
