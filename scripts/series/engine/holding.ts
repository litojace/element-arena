/** What someone hugs, in front of their body and under their near arm. The
 *  same in every place. */
import type { Chestnuts } from "../props/chestnuts";
import type { BentArm, Point } from "./arms";
import { put } from "./paint";
import type { Placed } from "./stage";
import { ART_IN_RIG, type Studio } from "./studio";

/** Where the middle of its paper is, and how it is tipped: it goes where the
 *  body goes. */
export function bagAt(studio: Studio, p: Placed): Point & { turn: number } {
  const { holds } = p;
  if (!holds) throw new Error(`${p.id} holds nothing`);
  if (holds.rests) return { ...holds.rests, turn: 0 };
  const s = studio.sizeOf(p),
    body = studio.figures.joint(p.id, "body"),
    ahead = studio.figures.facing(p.id) === "left" ? -1 : 1;
  return {
    x: p.x + (body.x + ahead * holds.x) * s,
    y: p.y + (body.y + holds.y) * s,
    turn: body.turn + ahead * (holds.turn ?? 0),
  };
}
/** Whether its body has it between the torso and the near arm, under the chin:
 *  hugged, seen from the side. */
const betweenArms = ({ figures }: Studio, { id, holds }: Placed) =>
  !!holds?.hugged && figures.facing(id) !== "down";
/** One that stands before its body: hugged from the front, or put down. */
export function drawHeld(studio: Studio, chestnuts: Chestnuts, p: Placed) {
  if (p.holds && !betweenArms(studio, p)) drawBag(studio, chestnuts, p);
}
/** What figure.ts draws under the near arm, if there is anything. */
export const hugged = (studio: Studio, chestnuts: Chestnuts, p: Placed) =>
  betweenArms(studio, p) ? () => drawBag(studio, chestnuts, p) : undefined;
function drawBag(studio: Studio, chestnuts: Chestnuts, p: Placed) {
  const { c } = studio,
    s = studio.sizeOf(p) * ART_IN_RIG,
    { x, y, turn } = bagAt(studio, p);
  c.save();
  c.translate(x, y);
  c.rotate(turn);
  // It gives a little when it is squeezed.
  c.scale(s * (1 - (p.holds?.squeezed ?? 0)), s);
  put(c, chestnuts);
  c.restore();
}

/** Where the paws go on it, from its middle in rig units, `ahead` the way the
 *  body faces: the far one past its far edge, the near one on its front; from
 *  the front one on each side. */
const PAWS = {
  far: { ahead: 12, y: -3.4 },
  near: { ahead: 2.2, y: 2.6 },
  front: { out: 4.6, y: 1.8 },
} as const;
/** The spot for the paw of that arm. */
export function pawOnBag(
  studio: Studio,
  p: Placed,
  arm: "armL" | "armR",
): Point {
  const s = studio.sizeOf(p),
    { x, y, turn } = bagAt(studio, p),
    facing = studio.figures.facing(p.id);
  const spot =
    facing === "down"
      ? { x: PAWS.front.out * (arm === "armL" ? -1 : 1), y: PAWS.front.y }
      : {
          x:
            PAWS[arm === "armL" ? "far" : "near"].ahead *
            (facing === "right" ? 1 : -1),
          y: PAWS[arm === "armL" ? "far" : "near"].y,
        };
  const cos = Math.cos(turn) * s,
    sin = Math.sin(turn) * s;
  return {
    x: x + spot.x * cos - spot.y * sin,
    y: y + spot.x * sin + spot.y * cos,
  };
}

/** Canvas points the place's units, about: what a blur is given in. */
const SHARP = 3;
/** The paper's own edges, from its middle in its art's units. */
const PAPER = { x: -18.6, y: -13, w: 37.2, h: 26 } as const;
/** An arm's soft shadow on the paper, before the arm: that sets it off. */
export function shadeOnBag(studio: Studio, p: Placed, arm: BentArm) {
  const { c } = studio,
    s = studio.sizeOf(p) * ART_IN_RIG,
    { x, y, turn } = bagAt(studio, p),
    cos = Math.cos(turn) * s,
    sin = Math.sin(turn) * s;
  const paper = new Path2D();
  paper.rect(PAPER.x, PAPER.y, PAPER.w, PAPER.h);
  const placed = new Path2D();
  placed.addPath(paper, new DOMMatrix([cos, sin, -sin, cos, x, y]));
  c.save();
  c.clip(placed);
  c.filter = `blur(${(1.1 * arm.size * SHARP).toFixed(1)}px)`;
  c.strokeStyle = "rgba(60,26,10,.5)";
  c.lineWidth = arm.wide * 1.1;
  c.lineCap = c.lineJoin = "round";
  c.beginPath();
  c.moveTo(arm.from.x, arm.from.y + 1.5 * arm.size);
  c.lineTo(arm.elbow.x, arm.elbow.y + 1.5 * arm.size);
  c.lineTo(arm.paw.x, arm.paw.y + 1.5 * arm.size);
  c.stroke();
  c.restore();
}
