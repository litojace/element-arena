/**
 * A paw closed round what an angler holds: the costumes' own round mitt
 * (skins/tailored/closed-paw.ts: its shape, its creases, its size), in the
 * colours of the paw it is on. Painted once, then one picture a frame.
 */
import { CHAMPION_OUTLINE, OUTLINE_WEIGHT } from "../art-outline";
import { clawAt, CREASES, FINGERS, MITT } from "../skins/tailored/closed-paw";
import { handSize, hasPaw, type Wearer } from "../skins/tailored/hand-size";
import type { PawColours } from "./plaza-empty-paw";
import { handOver } from "./plaza-sprite";

export interface Mitt {
  /** The mitt over a haft that stands upright through its middle, its
   *  fingertips on the left. */
  image: CanvasImageSource;
  /** From that middle to each edge of the picture (art units). */
  half: number;
}
/** The mitt, its claws and its line lie within this (its own units). */
const REACH = 12;

/** Null for a champion whose arm ends in no paw. */
export async function paintMitt(
  wearer: Wearer,
  { ink, deep, mid, lit, claws }: PawColours,
  /** Pixels an art unit. */
  k: number,
): Promise<Mitt | null> {
  if (!hasPaw(wearer.id)) return null;
  const size = handSize(wearer),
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
  g.globalAlpha = 0.55;
  g.lineWidth = 1.7 * OUTLINE_WEIGHT;
  g.stroke(new Path2D(CREASES));
  // (Handed over, the canvas is empty.)
  const half = c.width / 2 / k;
  return { image: await handOver(c), half };
}

/**
 * The mitt closed at `at`, `px` Plaza px an art unit. `haft`: the way what it
 * holds runs, out by the first finger (a unit vector). Its knuckles are on the
 * haft's right, or its left if `left`.
 */
export function drawMitt(
  g: CanvasRenderingContext2D,
  { image, half }: Mitt,
  at: { x: number; y: number },
  haft: { x: number; y: number },
  left: boolean,
  px: number,
) {
  g.save();
  g.translate(at.x, at.y);
  g.rotate(Math.atan2(haft.y, haft.x) + Math.PI / 2);
  g.scale(left ? -px : px, px);
  g.drawImage(image, -half, -half, 2 * half, 2 * half);
  g.restore();
}
