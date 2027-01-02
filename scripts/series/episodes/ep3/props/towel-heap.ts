/** The towel where it fell, from shot 33 until the lights are out: a soft low
 *  heap, one striped end of it out flat on the floor. */
import { newCanvas, type Picture } from "../../../engine/paint";
import type { Place } from "../../ep2/kitchen/lens";
import { resting } from "../roof/on-ground";
import type { Thing } from "../roof/placed-art";
import { drawFold } from "./cloth-folds";
import { TOWEL } from "./towel";

/** In cm, from the middle of its foot; pixels a cm. */
const BOX = { x: -32, y: -24, w: 64, h: 30 },
  DENSE = 8;
const END = "M6 -6 C14 -8 22 -5 28 -1 C29 1 28 3 26 4 C18 3 10 3 3 2 Z",
  HEAP =
    "M-25 1 C-28 -2 -24 -6 -20 -7 C-19 -12 -13 -12 -10 -14 C-6 -19 1 -17 4 -14 C8 -14 12 -10 12 -7 C17 -5 17 0 13 2 C8 4 3 2 -2 3 C-8 5 -14 2 -18 3 C-21 4 -24 3 -25 1 Z",
  END_STRIPES = ["M20 -6 C22 -3 22 1 20 4", "M24 -4.5 C26 -2 26 2 24 4.4"],
  HEAP_STRIPES = [
    "M-22 -6 C-16 -4 -14 0 -15 4",
    "M-18.5 -8 C-12 -6 -10 -1 -11 4",
  ],
  FOLDS = [
    [
      [-9, -13],
      [-5, -8],
      [2, -5],
      [10, -5],
    ],
    [
      [1, -15],
      [5, -11],
      [7, -6],
      [5, 0],
    ],
    [
      [-17, -7],
      [-10, -5],
      [-5, -2],
      [-3, 2],
    ],
  ] as const;
const INK = 0.9,
  STRIPE = 1.6;

function paintHeap(): Picture {
  const { canvas, c } = newCanvas(BOX.w * DENSE, BOX.h * DENSE),
    { cloth, stripe, ink } = TOWEL;
  c.scale(DENSE, DENSE);
  c.translate(-BOX.x, -BOX.y);
  c.lineCap = c.lineJoin = "round";
  const piece = (
    outline: string,
    stripes: readonly string[],
    inside = () => {},
  ) => {
    const d = new Path2D(outline);
    c.strokeStyle = ink;
    c.lineWidth = 2 * INK;
    c.stroke(d);
    const light = c.createLinearGradient(-6, -18, 4, 5);
    light.addColorStop(0, cloth.light);
    light.addColorStop(0.45, cloth.base);
    light.addColorStop(1, cloth.deep);
    c.fillStyle = light;
    c.fill(d);
    c.save();
    c.clip(d);
    c.strokeStyle = stripe;
    c.lineWidth = STRIPE;
    for (const it of stripes) c.stroke(new Path2D(it));
    inside();
    c.restore();
  };
  piece(END, END_STRIPES);
  piece(HEAP, HEAP_STRIPES, () => {
    for (const fold of FOLDS) drawFold(c, fold, cloth, 0.9);
  });
  return { canvas, ...BOX };
}
export function towelHeap(at: Place): Thing {
  const art = paintHeap();
  return (lens) =>
    resting(lens, art, {
      ...{ who: "towel", spot: at, lifted: 0 },
      ...{ shadow: [54, 12], own: 0.2, layer: 0 },
    });
}
