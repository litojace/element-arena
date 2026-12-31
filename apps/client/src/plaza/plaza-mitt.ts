/**
 * A paw closed round what an angler holds: the costumes' own round mitt
 * (skins/tailored/closed-paw.ts: its shape, its creases, its size), in the
 * colours of the paw it is on. Painted once, then one picture a frame.
 */
import { CHAMPION_OUTLINE, OUTLINE_WEIGHT } from "../art-outline";
import {
  CREASES,
  MITT,
  UNDER_MITT,
} from "../champion-redesign/plush/closed-mitt";
import { clawAt, FINGERS, joinOf } from "../skins/tailored/closed-paw";
import { handSize, hasPaw, type Wearer } from "../skins/tailored/hand-size";
import type { PawColours } from "./plaza-empty-paw";
import { handOver } from "./plaza-sprite";

export interface Mitt {
  /** The mitt over a haft that stands upright through its middle, its
   *  fingertips on the left. */
  image: CanvasImageSource;
  /** From that middle to each edge of the picture (art units). */
  half: number;
  /** How large it is drawn (hand-size.ts). */
  size: number;
  /** The bare arm going into it, from its middle toward the cuff, over its
   *  line; none where the cuff comes down to the mitt. */
  join: { fur: Path2D; sides: Path2D } | null;
  colours: PawColours;
}
/** The mitt, its claws and its line lie within this (its own units). */
const REACH = 12;

/** Null for a champion whose arm ends in no paw. */
export async function paintMitt(
  wearer: Wearer,
  colours: PawColours,
  /** The bare arm from its paw's middle up to its cuff (art units). */
  bare: { x: number; y: number },
  /** Pixels an art unit. */
  k: number,
): Promise<Mitt | null> {
  if (!hasPaw(wearer.id)) return null;
  const { ink, deep, mid, lit, claws } = colours,
    size = handSize(wearer),
    join = joinOf(
      [0, 0],
      UNDER_MITT * size,
      [1, 0],
      Math.hypot(bare.x, bare.y),
    ),
    c = document.createElement("canvas");
  c.width = c.height = Math.ceil(2 * REACH * size * k);
  const g = c.getContext("2d")!;
  g.translate(c.width / 2, c.height / 2);
  g.scale(size * k, size * k);
  g.lineJoin = g.lineCap = "round";
  g.strokeStyle = ink;
  if (claws) {
    g.fillStyle = claws;
    g.lineWidth = 1.5 * OUTLINE_WEIGHT;
    for (const y of FINGERS) {
      const claw = new Path2D(clawAt(y));
      g.fill(claw);
      g.stroke(claw);
    }
  }
  // Lit from its fingertips' side, which is up (`drawMitt`).
  const light = g.createLinearGradient(-8, 0, 9.6, 0);
  light.addColorStop(0, lit);
  light.addColorStop(0.6, mid);
  light.addColorStop(1, deep);
  const mitt = new Path2D(MITT);
  g.fillStyle = light;
  g.fill(mitt);
  g.lineWidth = CHAMPION_OUTLINE;
  g.stroke(mitt);
  // (Handed over, the canvas is empty.)
  const half = c.width / 2 / k;
  return {
    image: await handOver(c),
    half,
    size,
    colours,
    join: join && {
      fur: new Path2D(join.fur),
      sides: new Path2D(join.sides),
    },
  };
}
/** Its two creases, in its own units, made once. */
let creases: Path2D | undefined;
const creasesOf = () => (creases ??= new Path2D(CREASES));

/** How a mitt closes: its middle, and its cuff's if the arm shows between them
 *  (Plaza px); the way what it
 *  holds runs, out by the first finger (a unit vector); and whether its
 *  knuckles are on that haft's left, not its right. */
export interface Closing {
  at: { x: number; y: number };
  cuff: { x: number; y: number } | null;
  haft: { x: number; y: number };
  left: boolean;
}
/** The mitt closed, `px` Plaza px an art unit. */
export function drawMitt(
  g: CanvasRenderingContext2D,
  { image, half, size, join, colours }: Mitt,
  { at, cuff, haft, left }: Closing,
  px: number,
) {
  const upright = Math.atan2(haft.y, haft.x) + Math.PI / 2;
  g.save();
  g.translate(at.x, at.y);
  g.save();
  g.rotate(upright);
  g.scale(left ? -px : px, px);
  g.drawImage(image, -half, -half, 2 * half, 2 * half);
  g.restore();
  g.strokeStyle = colours.ink;
  if (join && cuff) {
    g.save();
    g.rotate(Math.atan2(cuff.y - at.y, cuff.x - at.x));
    g.scale(px, px);
    g.fillStyle = colours.mid;
    g.fill(join.fur);
    g.lineWidth = CHAMPION_OUTLINE;
    g.stroke(join.sides);
    g.restore();
  }
  // Over the fur, wherever the arm comes in.
  g.rotate(upright);
  g.scale((left ? -px : px) * size, px * size);
  g.globalAlpha *= 0.55;
  g.lineWidth = 1.7 * OUTLINE_WEIGHT;
  g.lineCap = "round";
  g.stroke(creasesOf());
  g.restore();
}
