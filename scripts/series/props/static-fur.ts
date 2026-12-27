/**
 * Voltkit full of static: its fur stands out all round it, like a ball of
 * down, and small bolts snap about its ears. The ball is drawn behind the
 * rig; the bolts go over it.
 */
import { rng } from "../../../apps/client/src/lobby-dens/kit";
import { voltkitPolished } from "../../../apps/client/src/champion-redesign/plush/voltkit";
import { bump } from "../engine/time";
import { bolt } from "./skills";

const { light, mid, dark } = voltkitPolished.palette!;
/** The ball: its middle, and half its size each way. */
export interface FurBall {
  x: number;
  y: number;
  rx: number;
  ry: number;
}
/** How many locks stand out, and how long they are, of its size. */
const LOCKS = 27,
  LONG = 0.24;

/** The ball's edge: locks of two lengths, their tips leaning and trembling. */
function edge(c: CanvasRenderingContext2D, t: number, size: number) {
  const luck = rng(71),
    step = (Math.PI * 2) / LOCKS;
  const to = (turn: number, out: number): [number, number] => [
    Math.cos(turn) * out,
    Math.sin(turn) * out,
  ];
  c.beginPath();
  c.moveTo(...to(0, size));
  for (let i = 0; i < LOCKS; i++) {
    const at = i * step,
      long = LONG * (0.55 + 0.45 * luck()) * (i % 2 ? 1 : 0.72),
      lean = (luck() - 0.5) * 0.5,
      trembles = 0.05 * Math.sin(t * 23 + i * 2.7);
    const tip = to(at + step * (0.5 + lean + trembles), size * (1 + long));
    c.quadraticCurveTo(...to(at + step * 0.3, size * 1.01), ...tip);
    c.quadraticCurveTo(
      ...to(at + step * 0.7, size * 1.01),
      ...to(at + step, size),
    );
  }
  c.closePath();
}
/** The fur, `full` 0 to 1: flat on it, or all the way out. */
export function drawStaticFur(
  c: CanvasRenderingContext2D,
  t: number,
  { x, y, rx, ry }: FurBall,
  full: number,
) {
  if (full <= 0.02) return;
  c.save();
  c.translate(x, y);
  c.scale(rx * (0.6 + 0.4 * full), ry * (0.6 + 0.4 * full));
  const coat = c.createRadialGradient(0, 0, 0.4, 0, 0, 1.2);
  coat.addColorStop(0, mid);
  coat.addColorStop(0.7, mid);
  coat.addColorStop(1, light);
  c.lineJoin = "round";
  edge(c, t, 1);
  c.lineWidth = 2.6 / rx;
  c.strokeStyle = dark;
  c.stroke();
  c.fillStyle = coat;
  c.fill();
  // Softer locks inside the edge.
  edge(c, t + 9, 0.84);
  c.lineWidth = 1.1 / rx;
  c.globalAlpha = 0.28;
  c.stroke();
  c.restore();
}

/** Bolts that snap here and there about `at`, one at a time by each. */
export function drawStaticSnaps(
  c: CanvasRenderingContext2D,
  t: number,
  at: readonly { x: number; y: number }[],
  size = 0.55,
) {
  const EVERY = 0.62,
    LASTS = 0.4;
  at.forEach((spot, i) => {
    const own = t + i * 0.27,
      n = Math.floor(own / EVERY),
      luck = rng(n * 17 + i * 5 + 3);
    const age = own - n * EVERY,
      turn = luck() * Math.PI * 2,
      out = 9 + luck() * 7;
    bolt(
      c,
      spot.x + Math.cos(turn) * out,
      spot.y + Math.sin(turn) * out,
      size * (0.8 + luck() * 0.5),
      turn + 0.4,
      bump(age, 0, LASTS),
    );
  });
}
