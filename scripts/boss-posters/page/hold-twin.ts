// In the harness page: a Storm Twin held in a poster's own pose. Its rig still
// lays and draws every part; only where each cord's end goes, which way its
// face looks and how its cap sits are told from here (poses.ts).
import {
  reachOf,
  LIMBS,
} from "../../../apps/client/src/boss-redesign/twins-plug/arm";
import type { TwinsDesign } from "../../../apps/client/src/boss-redesign/twins/design";
import type { TwinStage } from "../../../apps/client/src/boss-redesign/twins/skeleton";
import type { TwinExpr } from "../../../apps/client/src/boss-vector-twins";

/** Which way its copper end is from its root on the finished picture (degrees,
    0 right, 90 down), and how far it bends at its joint from how it is drawn. */
export type HeldCord = [points: number, bend: number];
export interface HeldTwin {
  /** Degrees clockwise the poster leans it: its cords are told on the picture. */
  leans: number;
  /** Its cords as the rig numbers them: left arm, right arm, left leg, right leg. */
  cords: [HeldCord, HeldCord, HeldCord, HeldCord];
  /** Degrees: its face turned from the camera, rolled on its bell, and tipped down. */
  face: { turn: number; roll: number; tip: number };
  look: Pick<TwinExpr, "look" | "mouth">;
  /** Degrees its cap is pushed round its crown. */
  cap: number;
}
const RAD = Math.PI / 180;
/** Bent more than this at its joint, a cord shows where its halves meet. */
const MOST_BEND = 24;
const PRE = ["fz", "ck"] as const;
type XY = { x: number; y: number };

/** How cord `j` turns at its root and at its joint. Its length is its own. */
function cordOf({ q, twin }: TwinStage, root: XY, j: number, held: HeldTwin) {
  const pre = PRE[twin],
    [points, bend] = held.cords[j];
  if (Math.abs(bend) > MOST_BEND)
    throw Error(
      `holdTwin: ${pre} cord ${j} bends ${bend} degrees, over ${MOST_BEND}`,
    );
  const bent = { root, rot: 0, bend: bend * RAD },
    { tip } = reachOf(pre, LIMBS[j], q, bent),
    rot =
      (points - held.leans) * RAD - Math.atan2(tip.y - root.y, tip.x - root.x),
    { elbow } = reachOf(pre, LIMBS[j], q, { ...bent, rot });
  return { joint: elbow, rot, tail: rot + bent.bend };
}

export function holdTwin(design: TwinsDesign, held: HeldTwin): TwinsDesign {
  const { build } = design;
  return {
    ...design,
    build: {
      ...build,
      behind(stage) {
        const roots: XY[] = [];
        build.behind({
          ...stage,
          raw(key, piece, x, y, o) {
            const cord = /^tent(\d)(root|tail)/.exec(key);
            if (!cord) return stage.raw(key, piece, x, y, o);
            const j = Number(cord[1]);
            if (cord[2] === "root") roots[j] = { x, y };
            const { joint, rot, tail } = cordOf(stage, roots[j], j, held),
              at = cord[2] === "root" ? roots[j] : joint;
            stage.raw(key, piece, at.x, at.y, {
              ...o,
              rot: cord[2] === "root" ? rot : tail,
            });
          },
        });
      },
      face: (twin, head, expr) =>
        build.face(
          twin,
          {
            ...head,
            yaw: held.face.turn * RAD,
            pitch: held.face.tip * RAD,
            roll: head.roll + held.face.roll * RAD,
          },
          { ...expr, ...held.look, blink: false },
        ),
      over(stage) {
        build.over({
          ...stage,
          raw(key, piece, x, y, o) {
            const on = /^(cap|zap)/.test(key),
              [c, s] = [Math.cos(held.cap * RAD), Math.sin(held.cap * RAD)];
            if (!on) return stage.raw(key, piece, x, y, o);
            stage.raw(key, piece, x * c - y * s, x * s + y * c, {
              ...o,
              rot: (o?.rot ?? 0) + held.cap * RAD,
            });
          },
        });
      },
    },
  };
}
