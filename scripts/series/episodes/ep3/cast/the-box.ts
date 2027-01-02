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
import type { KnockedPlank } from "../../../props/box-knocked-plank";
import { drawBoxFrom } from "../../../props/box-picture";
import { BOX as DRAWN, ROPE } from "../../../props/box-size";
import { FRONT, seenBox, type BoxView } from "../../../props/box-view";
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
  /** It hops on its head: so high over the crown, in cm. */
  hops?: number;
  /** It has slid so far over its crown, in cm, to the picture's right. */
  slides?: number;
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
/** The pen in the box's own units where it stands on the skull: wherever the
 *  crown is in this frame, there it is. `draw` is told how far it is rolled. */
export function onTheCrown(
  c: CanvasRenderingContext2D,
  studio: Studio,
  p: Placed,
  held: BoxOnHead,
  draw: (roll: number) => void,
) {
  const { figures } = studio,
    head = figures.joint(p.id, "head"),
    { high } = figures.stretched(p.id, "head"),
    at = placeOf(studio, p, crownOf(head, figures.facing(p.id), high)),
    roll = head.turn * RIDES + (p.turn ?? 0) + radians(held.tip ?? 0),
    size = (UNIT * p.tall) / CM;
  c.save();
  c.translate(
    at.x + ((held.slides ?? 0) * p.tall) / CM,
    at.y - ((held.hops ?? 0) * p.tall) / CM,
  );
  c.rotate(roll);
  c.scale(size, size);
  draw(roll);
  c.restore();
}
export const putOnCrown = (
  c: CanvasRenderingContext2D,
  studio: Studio,
  box: Box,
  p: Placed,
  held: BoxOnHead,
) =>
  onTheCrown(c, studio, p, held, (roll) =>
    drawTheBox(c, box, HEAD_TURNS[studio.figures.facing(p.id)], held, roll),
  );
/** Any spot of a box on somebody's head, in the units of `onTheCrown`. */
export const spotOnCrowned = (facing: keyof typeof HEAD_TURNS, held: Seen) =>
  seenBox({ ...FRONT, ...viewOf(HEAD_TURNS[facing], held) }).at;
export const drawsHeldBox =
  (box: Box, p: Placed, held: HeldBox): Draw =>
  (c) => {
    const { x, up, tip = 0 } = held,
      cm = p.tall / CM,
      edge = x < 0 ? DRAWN.half : -DRAWN.half;
    c.save();
    c.translate(p.x + x * cm, p.y + (FRONT_IS_LOWER - up) * cm);
    c.scale(UNIT * cm, UNIT * cm);
    c.translate(edge, 0);
    c.rotate(radians(tip));
    c.translate(-edge, 0);
    drawTheBox(c, box, 0, held, radians(tip));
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
