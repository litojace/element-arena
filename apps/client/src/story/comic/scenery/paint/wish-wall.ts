/**
 * Granny Maple's rocking chair by the Wish Wall, as the trail map draws it
 * (world/trail/paint/peaks/draw.ts). The comic's is modeled, with the Wall
 * (scripts/comic-blender/wish_wall).
 */
import { css, ink, pen, trace, veil, type Ctx, type RGB } from "./brush";
import { fadeAcross } from "./peaks-houses";
import {
  PEAKS,
  ROOFS,
  aired,
  peaksShade,
  type PeaksLight,
} from "./peaks-light";
/** A turned bar from a to b. */
function bar(
  c: Ctx,
  a: readonly [number, number],
  b: readonly [number, number],
  w: number,
  light: PeaksLight,
  k = 0,
) {
  const line = () => {
    c.beginPath();
    c.moveTo(...a);
    c.lineTo(...b);
    c.lineCap = "round";
  };
  line();
  c.lineWidth = pen(w + 5);
  c.strokeStyle = css(PEAKS.basaltDeep, 0.9);
  c.stroke();
  line();
  c.lineWidth = pen(w);
  c.strokeStyle = css(aired(light, PEAKS.woodLit, k));
  c.stroke();
}
/** A rocker: a long bow on the ground, turned up at both ends. */
function rocker(c: Ctx, dy: number, light: PeaksLight, k: number) {
  const bow = () => {
    c.beginPath();
    c.moveTo(34, 398 + dy);
    c.quadraticCurveTo(210, 476 + dy, 392, 392 + dy);
    c.lineCap = "round";
  };
  bow();
  c.lineWidth = pen(22);
  c.strokeStyle = css(PEAKS.basaltDeep, 0.9);
  c.stroke();
  bow();
  c.lineWidth = pen(17);
  c.strokeStyle = css(aired(light, PEAKS.woodLit, k));
  c.stroke();
}
/** How low the arms lie, where they start and where they meet the back: under
 *  the face of somebody small. */
const ARM = { front: 232, back: 240 } as const;
/** One side of the frame: rocker, legs, arm; `dx`, `dy` for the far one. */
export function chairSide(
  c: Ctx,
  dx: number,
  dy: number,
  light: PeaksLight,
  k: number,
) {
  c.save();
  c.translate(dx, 0);
  rocker(c, dy, light, k);
  // The front leg runs on up to hold the arm.
  bar(c, [116, ARM.front + dy], [106, 424 + dy], 17, light, k);
  bar(c, [298, 290 + dy], [322, 414 + dy], 17, light, k);
  bar(c, [96, ARM.front + dy], [338, ARM.back + dy], 21, light, k + 0.1);
  c.restore();
}

/** A stuffed cushion, its middle pressed flat: lit on top, its seam round it. */
function cushion(
  c: Ctx,
  { x, y, w, h }: { x: number; y: number; w: number; h: number },
  col: RGB,
  light: PeaksLight,
) {
  const shape = () => {
    c.beginPath();
    c.moveTo(x + 6, y + 3);
    c.quadraticCurveTo(x + w / 2, y + h * 0.16, x + w - 6, y + 3);
    c.quadraticCurveTo(x + w + 6, y + h / 2, x + w - 5, y + h - 2);
    c.quadraticCurveTo(x + w / 2, y + h * 1.04, x + 5, y + h - 2);
    c.quadraticCurveTo(x - 6, y + h / 2, x + 6, y + 3);
    c.closePath();
  };
  shape();
  c.fillStyle = fadeAcross(c, x, x + w, col, light);
  c.fill();
  c.save();
  c.clip();
  // Its underside, in its own shade; and the light along its top.
  veil(c, x - 6, w + 12, y + h * 0.5, y + h, light.shade, 0, 0.5);
  c.beginPath();
  c.moveTo(x + 14, y + 8);
  c.quadraticCurveTo(x + w / 2, y + h * 0.36, x + w - 34, y + 8);
  c.lineCap = "round";
  c.lineWidth = pen(5);
  c.strokeStyle = css(aired(light, col, 0.42), 0.6);
  c.stroke();
  c.restore();
  c.beginPath();
  c.moveTo(x + 1, y + h * 0.54);
  c.quadraticCurveTo(x + w / 2, y + h * 0.68, x + w - 1, y + h * 0.54);
  ink(c, 1.4, 0.5);
  shape();
  ink(c, 2.6, 0.85);
}

/** The chair's shade: [x, y, half its width, half its height, how dark, blur]. */
const CHAIR_SHADE = [
  // The seat's and the back's, wide and soft, on the ground between the rockers.
  [0, 430, 150, 24, 0.34, 10],
  // Where the far rocker touches, and the near one.
  [22, 416, 82, 7, 0.55, 4],
  [0, 444, 92, 8, 0.62, 4],
] as const;
/** How far the light, high at the left, throws that shade to the right. */
const CHAIR_SHADE_LEAN = 24;

/**
 * The shade under the chair, as it lies on the page: `leans` 1 to the
 * picture's right, -1 to its left, for the picture that is turned about.
 */
function chairShade(c: Ctx, leans: 1 | -1) {
  for (const [dx, y, wide, tall, dark, blur] of CHAIR_SHADE)
    peaksShade(
      c,
      (g) => {
        g.beginPath();
        const x = 214 + dx + leans * CHAIR_SHADE_LEAN;
        g.ellipse(x, y, wide, tall, 0, 0, Math.PI * 2);
        g.fill();
      },
      dark,
      blur,
    );
}

/** The chair, seen from its side, its back to the right; no near side. */
export function chair(c: Ctx, light: PeaksLight, leans: 1 | -1) {
  chairShade(c, leans);
  chairSide(c, 22, -26, light, -0.24);
  // The back: slats between a head rail and the seat.
  bar(c, [334, 278], [388, 26], 19, light, -0.18);
  for (const t of [0.24, 0.48, 0.72])
    bar(
      c,
      [334 + 54 * t - 20, 278 - 252 * t + 18],
      [334 + 54 * t, 278 - 252 * t],
      13,
      light,
      -0.06,
    );
  bar(c, [310, 300], [364, 46], 19, light, 0.06);
  bar(c, [360, 44], [392, 22], 22, light, 0.14);
  // The seat, and two cushions to bring somebody small up over the arms.
  trace(c, [
    [92, 300],
    [122, 272],
    [348, 272],
    [320, 304],
  ]);
  c.fillStyle = css(aired(light, PEAKS.wood, 0.1));
  c.fill();
  ink(c, 3, 0.85);
  cushion(c, { x: 104, y: 262, w: 226, h: 30 }, PEAKS.cord, light);
  cushion(c, { x: 116, y: 236, w: 204, h: 30 }, ROOFS.plum, light);
  bar(c, [94, 304], [320, 306], 16, light, 0.1);
}
