/**
 * The one place where episode 3 draws the box: on a head, held, or on the
 * floor. It has depth and is turned to the camera of each shot
 * (props/box-view.ts); which way in which shot: box-3d/shots.md.
 */
import { bendArm, placeOf, type ArmPart } from "../../../engine/arms";
import { newCanvas, type Picture } from "../../../engine/paint";
import type { Placed } from "../../../engine/stage";
import type { Studio } from "../../../engine/studio";
import type { Draw } from "../../../engine/within";
import type { Box } from "../../../props/box";
import { spotOnLid } from "../../../props/box-panels";
import type { KnockedPlank } from "../../../props/box-knocked-plank";
import { drawBoxFrom } from "../../../props/box-picture";
import { BOX as DRAWN, ROPE } from "../../../props/box-size";
import type { Point } from "../../../engine/perspective";
import {
  FRONT,
  seenBox,
  type BoxView,
  type Spot3,
} from "../../../props/box-view";
import { crownOf } from "../../../props/crown-of-head";
import { HEAD_TURNS, RIDES } from "../../../props/on-crown";
import { CM } from "../../ep2/kitchen/surfaces";
import { BOX } from "../../ep2/kitchen-map";

/** How it is seen, where a shot has it otherwise than below. */
interface Seen {
  view?: Partial<BoxView>;
  plank?: KnockedPlank;
}
export interface BoxOnHead extends Seen {
  onHead: true;
  /** It rocks: so many degrees more than its head takes it, clockwise. */
  tip?: number;
}
export interface HeldBox extends Seen {
  onHead?: false;
  /** The middle of its foot from its holder's feet, in cm: to the picture's
   *  right, and up. */
  x: number;
  up: number;
  /** Turned about its lower edge by its holder, in degrees, clockwise. */
  tip?: number;
  /** From the front, held up before its face: only its paws are before it. */
  before?: boolean;
  /** Where its holder's paws lie on its lid: across from its middle, and toward
   *  its label, in the box's units. From behind it that is its back half. */
  paws?: Partial<Record<ArmPart, Point>>;
  /** Which end stays down when it is tipped; without, the end nearer to its
   *  holder. */
  standsOn?: "left" | "right";
}

/** It hangs from one paw of its holder, the fingers over the lid's edge where
 *  the rope goes down: wherever that paw goes, it goes. */
export interface HungBox extends Seen {
  onHead?: false;
  before?: undefined;
  from: ArmPart;
  /** Turned about that paw, in degrees, clockwise. */
  tip?: number;
}

/** One of the drawing's units, in cm: its lid stands out past each side. */
export const UNIT = (BOX.wide * CM) / (2 * (DRAWN.half + DRAWN.over));
/** Under it, in cm. */
export const BOX_SHADOW = [84, 74] as const;
/** Its front is nearer to us than its holder's feet, so its foot is so much
 *  lower in the picture, in cm. */
const FRONT_IS_LOWER = 4;
/** The roof's camera, from the box: nearly level with it, and far. */
const CAMERA: Partial<BoxView> = { above: 3.5, far: 2200 };
/** The shot's own view of it, over the roof's camera. */
const viewOf = (turn: number, { view }: Seen) => ({ ...CAMERA, turn, ...view });
/** Where a spot of a standing box lands, in cm about the middle of its foot's
 *  near edge, y down. */
export function spotOnBox(seen: Seen, spot: Spot3): Point {
  const [x, y] = seenBox({ ...FRONT, ...viewOf(0, seen) }).at(spot);
  return [x * UNIT, y * UNIT];
}
/** Where a paw grips it from its holder's side, in its drawing: the rope there,
 *  on the lid's near edge. */
const gripped = (held: HungBox) =>
  seenBox({ ...FRONT, ...viewOf(0, held) }).at([
    ROPE.at[held.from === "armL" ? 1 : 0],
    DRAWN.tall - DRAWN.lid / 2,
    -DRAWN.deep / 2,
  ]);
const radians = (degrees: number) => (degrees * Math.PI) / 180;

/** In its own units, about the middle of its foot's near edge. */
function drawTheBox(
  c: CanvasRenderingContext2D,
  box: Box,
  turn: number,
  seen: Seen,
  roll = 0,
) {
  drawBoxFrom(c, box, viewOf(turn, seen), { lid: 0, plank: seen.plank, roll });
}
/** A load on the skull: wherever the crown is in this frame, there it stands. */
export function putOnCrown(
  c: CanvasRenderingContext2D,
  studio: Studio,
  box: Box,
  p: Placed,
  held: BoxOnHead,
) {
  const { figures } = studio,
    head = figures.joint(p.id, "head"),
    facing = figures.facing(p.id),
    { high } = figures.stretched(p.id, "head"),
    at = placeOf(studio, p, crownOf(head, facing, high)),
    roll = head.turn * RIDES + (p.turn ?? 0) + radians(held.tip ?? 0),
    size = (UNIT * p.tall) / CM;
  c.save();
  c.translate(at.x, at.y);
  c.rotate(roll);
  c.scale(size, size);
  drawTheBox(c, box, HEAD_TURNS[facing], held, roll);
  c.restore();
}
/** From its own picture, in its units about its foot's near edge, to its
 *  holder's sheet. */
function heldAt(p: Placed, { x, up, tip = 0, standsOn }: HeldBox) {
  const cm = p.tall / CM,
    end = standsOn ?? (x < 0 ? "right" : "left"),
    edge = end === "right" ? DRAWN.half : -DRAWN.half;
  return new DOMMatrix()
    .translate(p.x + x * cm, p.y + (FRONT_IS_LOWER - up) * cm)
    .scale(UNIT * cm)
    .translate(edge, 0)
    .rotate(tip)
    .translate(-edge, 0);
}
/** The top of its lid on that sheet: any spot of it, and how far down its far
 *  edge is, at the middle. */
export function heldTop(p: Placed, held: HeldBox) {
  const at = heldAt(p, held),
    view = viewOf(0, held),
    spot = (on: Point): Point => {
      const [x, y] = spotOnLid({ x: 0, y: 0 }, view, on),
        it = at.transformPoint({ x, y });
      return [it.x, it.y];
    };
  return { spot, edge: spot([0, -(DRAWN.deep / 2 + DRAWN.over)])[1] };
}
export const drawsHeldBox =
  (box: Box, p: Placed, held: HeldBox): Draw =>
  (c) => {
    const { a, b, c: skew, d, e, f } = heldAt(p, held);
    c.save();
    c.transform(a, b, skew, d, e, f);
    drawTheBox(c, box, 0, held, radians(held.tip ?? 0));
    c.restore();
  };

/** From the paw as it is at this moment, its holder posed already. */
export const drawsHungBox =
  (box: Box, studio: Studio, p: Placed, held: HungBox): Draw =>
  (c) => {
    const pose = p.arms?.find(({ arm }) => arm === held.from);
    if (!pose)
      throw new Error(`${p.id}: no ${held.from} for the box to hang from`);
    const { paw } = bendArm(studio, p, pose),
      size = (UNIT * p.tall) / CM,
      [x, y] = gripped(held),
      roll = radians(held.tip ?? 0);
    c.save();
    c.translate(paw.x, paw.y);
    c.rotate(roll);
    c.scale(size, size);
    c.translate(-x, -y);
    drawTheBox(c, box, 0, held, roll);
    c.restore();
  };

/** Room for it from any side, about its foot's near edge, in its own units, and
 *  pixels a unit: as fine as the closest shot. */
const SHEET = { x: -90, y: -130, w: 180, h: 180, dense: 6 } as const;
/** It alone, as a drawing in cm about its foot. */
export function boxPicture(box: Box, seen: Seen): Picture {
  const { x, y, w, h, dense } = SHEET,
    { canvas, c } = newCanvas(w * dense, h * dense);
  c.scale(dense, dense);
  c.translate(-x, -y);
  drawTheBox(c, box, 0, seen);
  return { canvas, x: x * UNIT, y: y * UNIT, w: w * UNIT, h: h * UNIT };
}
