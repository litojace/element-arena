/**
 * What is on the floor stays there while a body lives above it: a breath
 * swells chest and belly and lifts shoulders and head, and weight goes from
 * foot to foot, but no foot and no seat ever goes along (the owner, 30 Dec).
 * The rig breathes and leans as a whole, so its legs and the bottom of its
 * torso are put back after it. What a clip does on purpose (a hop, a step, a
 * bow of the whole body) still takes them along.
 */
import type { Point } from "./arms";

/** How a figure rests on the floor just now. */
export interface Firm {
  /** So much of its lean, in radians, is only its weight that goes to and fro. */
  sways: number;
  /** How far down on its seat it is, 0 to 1. */
  sits: number;
}
export interface Part extends Point {
  rotation: number;
  scaleX: number;
  scaleY: number;
}
export interface Rig {
  /** All of it, as the rig has just posed it. */
  root: Part;
  body: Part;
  legs: readonly Part[];
  /** Its legs go with its torso: from the side and from behind. */
  carried: boolean;
  /** Where its root was put, and how large, before it was posed. */
  put: Point & { scale: number };
  /** Its root over its feet's line, in rig units. */
  over: number;
  /** Its torso's joint as it is drawn, and how far its bottom is under that. */
  torso: { joint: Point; under: number };
}

/** A part's own scale at rest: art units are half a rig unit. */
const PART = 0.5;
/** How the rig settles whoever sits: wider and lower (champion-sits.ts). */
const SETTLES = { x: 0.05, y: 0.07 } as const;
/** A stretch or squash up to this is breath. */
const BREATH = 0.06;
const calm = (by: number) =>
  1 + Math.sign(by - 1) * Math.max(0, Math.abs(by - 1) - BREATH);

const turnedBy = ({ x, y }: Point, by: number): Point => ({
  x: x * Math.cos(by) - y * Math.sin(by),
  y: x * Math.sin(by) + y * Math.cos(by),
});
/** An edge, then a spot, from a frame's own measure to the picture's. */
const edgeOutOf = (frame: Part, { x, y }: Point): Point =>
  turnedBy({ x: x * frame.scaleX, y: y * frame.scaleY }, frame.rotation);
const outOf = (frame: Part, spot: Point): Point => {
  const { x, y } = edgeOutOf(frame, spot);
  return { x: frame.x + x, y: frame.y + y };
};
/** And back again. */
const edgeInto = (frame: Part, edge: Point): Point => {
  const { x, y } = turnedBy(edge, -frame.rotation);
  return { x: x / frame.scaleX, y: y / frame.scaleY };
};
const into = (frame: Part, { x, y }: Point): Point =>
  edgeInto(frame, { x: x - frame.x, y: y - frame.y });

/** The whole of it as it would be if nobody breathed. */
function stillRoot({ root, put, over }: Rig, { sways, sits }: Firm): Part {
  const wide = root.scaleX / put.scale,
    high = root.scaleY / put.scale,
    settled = { x: 1 + SETTLES.x * sits, y: 1 - SETTLES.y * sits },
    scale = {
      x: settled.x * calm(wide / settled.x),
      y: settled.y * calm(high / settled.y),
    },
    // (It is squashed about its feet's line: that moves its root.)
    sent = root.y - put.y - over * put.scale * (1 - high);
  return {
    ...{ x: root.x, y: put.y + sent + over * put.scale * (1 - scale.y) },
    ...{ scaleX: scale.x * put.scale, scaleY: scale.y * put.scale },
    rotation: root.rotation - sways,
  };
}

const PLACED = ["x", "y", "rotation", "scaleX", "scaleY"] as const;
/** Puts back what is on the floor. Call what it returns before the rig is posed
 *  anew: that eases on from where it left its parts. */
export function standFirm(rig: Rig, firm: Firm): () => void {
  const { root, body, legs, carried, torso } = rig,
    still = stillRoot(rig, firm),
    were = [body, ...legs].map((part) => ({
      part,
      was: PLACED.map((key) => part[key]),
    })),
    swells = { x: body.scaleX / PART, y: body.scaleY / PART };
  for (const leg of legs) {
    const off = turnedBy(
        { x: leg.x - body.x, y: leg.y - body.y },
        -body.rotation,
      ),
      drawn = turnedBy(
        { x: off.x / swells.x, y: off.y / swells.y },
        body.rotation,
      ),
      hip = carried ? { x: body.x + drawn.x, y: body.y + drawn.y } : leg,
      at = into(root, outOf(still, hip));
    leg.x = at.x;
    leg.y = at.y;
    // (Turned far out, as one sits, it is as long as the frame is wide.)
    const edge = (it: Point) =>
        edgeInto(root, edgeOutOf(still, turnedBy(it, leg.rotation))),
      across = edge({ x: leg.scaleX, y: 0 }),
      along = edge({ x: 0, y: leg.scaleY });
    leg.rotation = Math.atan2(-along.x, along.y);
    leg.scaleY = Math.hypot(along.x, along.y);
    leg.scaleX = Math.sign(leg.scaleX) * Math.hypot(across.x, across.y);
  }
  if (firm.sits) {
    const under = turnedBy({ x: 0, y: torso.under }, body.rotation),
      seat = into(
        root,
        outOf(still, {
          x: torso.joint.x + under.x,
          y: torso.joint.y + under.y,
        }),
      ),
      // It swells upward from there.
      up = turnedBy({ x: 0, y: torso.under * swells.y }, body.rotation),
      k = Math.min(1, firm.sits);
    body.x += (seat.x - up.x - body.x) * k;
    body.y += (seat.y - up.y - body.y) * k;
  }
  return () => {
    for (const { part, was } of were)
      PLACED.forEach((key, i) => (part[key] = was[i]));
  };
}
