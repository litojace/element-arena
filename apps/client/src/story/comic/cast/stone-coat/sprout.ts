/**
 * Terradon's sprout as it sleeps in its stone: its flower shut and nodding,
 * its leaves hanging. It opens into the rig's own (champion-redesign/plush/
 * terradon.ts, `sprout`), whose numbers these are: open, the two are one
 * drawing, and the rig's takes over.
 */
import { clamp } from "./frame";

const INK = "#4f2d17",
  GREEN = "#89c360",
  VEIN = "#6f7f3f",
  PINK = "#ff9cc4",
  GOLD = "#fff0a0";
/** Where its stem grows, and ends open and shut, in the art's units. */
const ROOT = [97, 58] as const,
  OPEN = { tip: [98, 36], bend: [95, 46] } as const,
  SHUT = { tip: [113, 40], bend: [95, 20] } as const;
/** How far its leaves hang, and its flower nods, shut (radians). */
const HANG = { left: -0.62, right: 0.8 } as const,
  NOD = 2.3;
/** It is a bud until it is this far open. */
const BUD = 0.4;

const LEAVES = [
  {
    root: [96.4, 48],
    hang: HANG.left,
    blade: "M96.4 48C96.5 36.9 81.4 39 71 40C78.9 46.7 90.2 57.2 96.4 48Z",
    vein: "M91.3 46.4L76.6 41.8",
  },
  {
    root: [97, 43],
    hang: HANG.right,
    blade: "M97 43C105 51.4 116.1 38.4 124 30C112.5 30.9 95.5 31.5 97 43Z",
    vein: "M102.4 40.4L118.1 32.9",
  },
] as const;

const between = (a: number, b: number, k: number) => a + (b - a) * k;

function flower(g: CanvasRenderingContext2D, open: number) {
  if (open < BUD) {
    // Its petals folded into a drop, two green sepals holding it.
    g.beginPath();
    g.moveTo(0, 1);
    g.bezierCurveTo(-7.6, -2, -6.4, -10, 0, -14.5);
    g.bezierCurveTo(6.4, -10, 7.6, -2, 0, 1);
    g.fillStyle = PINK;
    g.fill();
    g.stroke();
    g.beginPath();
    g.moveTo(-0.6, -12);
    g.quadraticCurveTo(-3.4, -7, -1.4, -2);
    g.moveTo(1, -11.4);
    g.quadraticCurveTo(3.6, -7, 1.8, -2.4);
    g.save();
    g.globalAlpha *= 0.45;
    g.stroke();
    g.restore();
    g.beginPath();
    g.moveTo(-5.6, -5.4);
    g.quadraticCurveTo(-5.4, 1.6, 0, 2);
    g.quadraticCurveTo(5.4, 1.6, 5.6, -5.4);
    g.quadraticCurveTo(2.6, -4, 0, -1.6);
    g.quadraticCurveTo(-2.6, -4, -5.6, -5.4);
    g.fillStyle = GREEN;
    g.fill();
    g.stroke();
    return;
  }
  const out = between(0.55, 1, (open - BUD) / (1 - BUD));
  const petals = [0, 1, 2, 3, 4].map((i) => (i * 72 - 90) * (Math.PI / 180));
  for (const a of petals) {
    g.beginPath();
    g.arc(
      Math.cos(a) * 5 * out,
      Math.sin(a) * 5 * out - 5,
      4.2 * out,
      0,
      Math.PI * 2,
    );
    g.fillStyle = PINK;
    g.fill();
    g.stroke();
  }
  for (const [r, colour] of [
    [5.4, PINK],
    [3.2, GOLD],
  ] as const) {
    g.beginPath();
    g.arc(0, -5, r * out, 0, Math.PI * 2);
    g.fillStyle = colour;
    g.fill();
  }
}

/** The sprout, `open` from 0, shut, to 1 (a little over as it springs), with
 *  `g` in the art's units. */
export function drawSprout(g: CanvasRenderingContext2D, open: number) {
  const k = clamp(open, 0, 1.25);
  const [tx, ty] = OPEN.tip.map((v, i) => between(SHUT.tip[i], v, k));
  const [bx, by] = OPEN.bend.map((v, i) => between(SHUT.bend[i], v, k));
  g.save();
  g.lineCap = g.lineJoin = "round";
  for (const [colour, width] of [
    [INK, 6],
    [GREEN, 3.2],
  ] as const) {
    g.beginPath();
    g.moveTo(ROOT[0], ROOT[1]);
    g.quadraticCurveTo(bx, by, tx, ty);
    g.strokeStyle = colour;
    g.lineWidth = width;
    g.stroke();
  }
  g.strokeStyle = INK;
  for (const { root, hang, blade, vein } of LEAVES) {
    g.save();
    g.translate(root[0], root[1]);
    g.rotate(hang * (1 - k));
    g.translate(-root[0], -root[1]);
    g.lineWidth = 1.68;
    const shape = new Path2D(blade);
    g.fillStyle = GREEN;
    g.fill(shape);
    g.stroke(shape);
    g.lineWidth = 1.2;
    g.strokeStyle = VEIN;
    g.globalAlpha *= 0.75;
    g.stroke(new Path2D(vein));
    g.restore();
  }
  g.translate(tx, ty);
  g.rotate(NOD * (1 - clamp(k)));
  g.lineWidth = 1.28;
  flower(g, k);
  g.restore();
}
