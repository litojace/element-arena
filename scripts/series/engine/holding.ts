/** What someone hugs, in front of their body and under their near arm. The
 *  same in every place. */
import type { Chestnuts } from "../props/chestnuts";
import type { BentArm, Point } from "./arms";
import { put } from "./paint";
import type { Placed } from "./stage";
import { ART_IN_RIG, type Studio } from "./studio";
import { mix } from "./time";

const FRONT_LOWER = 3.6;
/** Where one that is hugged is, from its body: from the side far enough ahead
 *  that the near arm's line is clear of the chestnuts. */
export const HUGGED = {
  front: { x: 0, y: 9 },
  side: { x: 13.4, y: 9 },
} as const;
/** Where the middle of its paper is, and how it is tipped: it goes where the
 *  body goes. */
export function bagAt(studio: Studio, p: Placed): Point & { turn: number } {
  const { holds } = p;
  if (!holds) throw new Error(`${p.id} holds nothing`);
  const { rests } = holds,
    down = rests ? (rests.down ?? 1) : 0;
  if (rests && down === 1) return { x: rests.x, y: rests.y, turn: 0 };
  const s = studio.sizeOf(p),
    body = studio.figures.joint(p.id, "body"),
    // (From the front it is in the middle, and lower: under both shoulders.)
    facing = studio.figures.facing(p.id),
    ahead = { left: -1, right: 1, down: 0, up: 0 }[facing],
    lower = facing === "down" ? FRONT_LOWER : 0;
  const held = {
    x: p.x + (body.x + ahead * holds.x) * s,
    y: p.y + (body.y + holds.y + lower) * s,
    turn: body.turn + ahead * (holds.turn ?? 0),
  };
  if (!rests) return held;
  return {
    x: mix(held.x, rests.x, down),
    y: mix(held.y, rests.y, down),
    turn: mix(held.turn, 0, down),
  };
}
/** One that stands before its body: put down, or not in its arms. */
export function drawHeld(studio: Studio, chestnuts: Chestnuts, p: Placed) {
  if (p.holds && !p.holds.hugged) drawBag(studio, chestnuts, p);
}
/** Hugged, it is between its torso and its arms, under its chin: what
 *  figure.ts draws there, if there is anything. */
export const hugged = (studio: Studio, chestnuts: Chestnuts, p: Placed) =>
  p.holds?.hugged
    ? (c = studio.c) => drawBag(studio, chestnuts, p, c)
    : undefined;
function drawBag(
  studio: Studio,
  chestnuts: Chestnuts,
  p: Placed,
  c = studio.c,
) {
  const s = studio.sizeOf(p) * ART_IN_RIG,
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
const PAPER = { x: -19.4, y: -13, w: 38.8, h: 26 } as const;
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
