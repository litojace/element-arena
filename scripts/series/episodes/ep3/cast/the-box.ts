/**
 * The one place where episode 3 draws the box: on a head, held, or on the
 * floor. It has depth and is turned to the camera of each shot
 * (props/box-view.ts); which way in which shot: box-3d/shots.md.
 */
import { newCanvas, type Picture } from "../../../engine/paint";
import type { Placed } from "../../../engine/stage";
import type { Studio } from "../../../engine/studio";
import type { Draw } from "../../../engine/within";
import type { Box } from "../../../props/box";
import type { KnockedPlank } from "../../../props/box-knocked-plank";
import { drawBoxFrom } from "../../../props/box-picture";
import { BOX as DRAWN } from "../../../props/box-size";
import type { BoxView } from "../../../props/box-view";
import { onCrown } from "../../../props/on-crown";
import { CM } from "../../ep2/kitchen/surfaces";
import { BOX } from "../../ep2/kitchen-map";

type Facing = "down" | "up" | "left" | "right";
/** How it is seen, where a shot has it otherwise than below. */
interface Seen {
  view?: Partial<BoxView>;
  plank?: KnockedPlank;
}
export interface BoxOnHead extends Seen {
  onHead: true;
  /** It rocks: so many degrees more than its head takes it, clockwise. */
  tip?: number;
  /** So many cm further ahead than it stands by itself. */
  ahead?: number;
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

/** One of the drawing's units, in cm: its lid stands out past each side. */
export const UNIT = (BOX.wide * CM) / (2 * (DRAWN.half + DRAWN.over));
/** Under it, in cm. */
export const BOX_SHADOW = [84, 74] as const;
/** Its front is nearer to us than its holder's feet, so its foot is so much
 *  lower in the picture, in cm. */
const FRONT_IS_LOWER = 4;
/** The roof's camera, from the box: nearly level with it, and far. */
const CAMERA: Partial<BoxView> = { above: 3.5, far: 2200 };
/** It looks where the head under it looks. */
const TURNS_WITH: Record<Facing, number> = {
  ...{ down: 0, up: 180, left: 30, right: -30 },
};
/** So much of its head's own tilt the box on it goes along with. */
const RIDES = 0.5;
const radians = (degrees: number) => (degrees * Math.PI) / 180;

/** In its own units, about the middle of its foot's near edge. */
function drawTheBox(
  c: CanvasRenderingContext2D,
  box: Box,
  turn: number,
  { view, plank }: Seen,
  roll = 0,
) {
  drawBoxFrom(c, box, { ...CAMERA, turn, ...view }, { lid: 0, plank, roll });
}
export function putOnCrown(
  c: CanvasRenderingContext2D,
  { figures }: Studio,
  box: Box,
  p: Placed,
  held: BoxOnHead,
) {
  const { turn } = figures.joint(p.id, "head"),
    at = onCrown(p, turn),
    roll = turn * RIDES + radians(held.tip ?? 0),
    size = (UNIT * p.tall) / CM;
  c.save();
  c.translate(at.x, at.y);
  c.rotate(roll);
  c.scale(size, size);
  drawTheBox(c, box, TURNS_WITH[figures.facing(p.id)], held, roll);
  c.restore();
}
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
