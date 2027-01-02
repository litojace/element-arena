/**
 * The hooked fish in the close-up: a dark shape under the water, its fins
 * and tail working, and out of the water on a thrash, lit from the upper
 * right as the scene is. It stays in its rarity's colours, never its own
 * pattern: which fish it is, the server says only once it is landed.
 */
import { sunkBy, type FishSpot } from "./fish-pose";
import { mix } from "./scene";

type G = CanvasRenderingContext2D;

/** A fish's outline (head toward +x), its tail bent by `wag`. */
export function fishPath(g: G, wag: number) {
  g.beginPath();
  g.moveTo(44, 0);
  g.bezierCurveTo(36, -16, 6, -19, -18, -11);
  g.quadraticCurveTo(-30, -6, -36, 0);
  g.quadraticCurveTo(-30, 6, -18, 11);
  g.bezierCurveTo(6, 19, 36, 16, 44, 0);
  g.closePath();
  // The tail, forked, swinging.
  g.save();
  g.translate(-34, 0);
  g.rotate(wag);
  g.moveTo(0, 0);
  g.quadraticCurveTo(-14, -8, -26, -18);
  g.quadraticCurveTo(-20, 0, -26, 18);
  g.quadraticCurveTo(-14, 8, 0, 0);
  g.restore();
}

/** Its whole shape from above, both side fins paddling with it. One path, all
 * wound one way: fins and body fill as one, with no seam and no hole. */
function underPath(g: G, wag: number, paddle: number) {
  fishPath(g, wag);
  for (const side of [1, -1]) {
    const turn = side * (0.6 + paddle);
    g.moveTo(8 + 9 * Math.cos(turn), side * 13 + 9 * Math.sin(turn));
    g.ellipse(8, side * 13, 9, 3, turn, 0, -Math.PI * 2, true);
    g.closePath();
  }
}

/** Under the surface: a soft edge and a dark core, one whole shape. Nothing
 * lighter lies on it: that reads as a hole with water in it. */
export function drawUnder(
  g: G,
  f: FishSpot,
  colour: string,
  clock: number,
  night: number,
) {
  // Under a splash it is a faint shape, smaller as it leaves for the air.
  const shown = (1 - f.foam * 0.7) * (1 - f.out);
  if (shown <= 0) return;
  const wag = Math.sin(clock * 7) * 0.25,
    a = g.globalAlpha * shown,
    size = f.s * (1 - f.foam * 0.15);
  g.save();
  g.translate(f.x, f.y);
  g.scale(size * f.dir, size);
  g.lineJoin = "round";
  underPath(g, wag, Math.sin(clock * 9) * 0.4);
  // At night the water is as dark as a shadow: the moon's pale light round
  // it, falling off softly, keeps its shape plain.
  if (night > 0) {
    g.strokeStyle = "#9cc2ff";
    for (const [wide, much] of [
      [20, 0.07],
      [16, 0.08],
      [12, 0.1],
      [8, 0.12],
      [4, 0.2],
    ]) {
      g.globalAlpha = a * much * night;
      g.lineWidth = wide;
      g.stroke();
    }
  }
  // Water softens its edge: the shape again, wider and fainter outward.
  const deep = mix(mix(colour, "#062338", 0.8), "#020a1c", night * 0.7);
  g.fillStyle = g.strokeStyle = deep;
  if (night < 1)
    for (const [wide, much] of [
      [15, 0.05],
      [12, 0.06],
      [9, 0.07],
      [6, 0.09],
      [3, 0.12],
    ]) {
      g.globalAlpha = a * much * (1 - night);
      g.lineWidth = wide;
      g.stroke();
    }
  g.globalAlpha = a * (0.88 + night * 0.08);
  g.fill();
  g.restore();
}

/** Its belly fin (start, then two curves), above the water and under it. */
const BELLY_FIN = [2, 14, -4, 25, -15, 24, -14, 17, -14, 11];
/** A fin's outline from its ten numbers. */
function finPath(g: G, p: number[]) {
  g.beginPath();
  g.moveTo(p[0], p[1]);
  g.quadraticCurveTo(p[2], p[3], p[4], p[5]);
  g.quadraticCurveTo(p[6], p[7], p[8], p[9]);
  g.closePath();
}

/** How far its tail is swung as it thrashes. */
const thrashWag = (clock: number, calm: boolean) =>
  Math.sin(clock * (calm ? 8 : 30)) * 0.5;

/** What of a leaping fish is still under the water: its shape alone, dim
 * and in the water's colour (drawn under the waterline: splash.ts). */
export function drawSunk(
  g: G,
  f: FishSpot,
  colour: string,
  clock: number,
  calm: boolean,
  night: number,
) {
  g.save();
  g.translate(f.x, f.y + sunkBy(f) * f.s);
  g.scale(f.s * f.dir, f.s);
  g.rotate(f.tilt);
  g.globalAlpha *= 0.42 * f.out ** 3;
  g.fillStyle = mix(mix(colour, "#0b4f78", 0.72), "#0a1c46", night * 0.6);
  finPath(g, BELLY_FIN);
  g.fill();
  fishPath(g, thrashWag(clock, calm));
  g.fill();
  g.restore();
}

/** Out of the water: shaded back, its colour, a pale belly, scales, fins. */
export function drawOut(
  g: G,
  f: FishSpot,
  colour: string,
  clock: number,
  calm: boolean,
) {
  const wag = thrashWag(clock, calm),
    deep = mix(colour, "#33180c", 0.62),
    line = mix(colour, "#33180c", 0.72);
  g.save();
  g.translate(f.x, f.y + sunkBy(f) * f.s);
  g.scale(f.s * f.dir, f.s);
  g.rotate(f.tilt);
  g.lineJoin = g.lineCap = "round";
  // The fins behind the body, their rays fanned.
  const fin = (pts: number[], rays: number[][]) => {
    finPath(g, pts);
    g.fillStyle = mix(colour, "#33180c", 0.24);
    g.fill();
    g.strokeStyle = line;
    g.lineWidth = 1.3;
    g.stroke();
    g.lineWidth = 0.7;
    g.globalAlpha *= 0.55;
    g.beginPath();
    for (const [x0, y0, x1, y1] of rays) {
      g.moveTo(x0, y0);
      g.lineTo(x1, y1);
    }
    g.stroke();
    g.globalAlpha /= 0.55;
  };
  fin(
    [18, -13, 10, -30, -8, -27, -12, -20, -15, -11],
    [
      [12, -15, 5, -24],
      [5, -15, -2, -25],
      [-3, -14, -8, -23],
    ],
  );
  fin(BELLY_FIN, [
    [-3, 15, -9, 22],
    [-8, 14, -13, 21],
  ]);
  const body = g.createLinearGradient(0, -18, 0, 18);
  body.addColorStop(0, deep);
  body.addColorStop(0.3, mix(colour, "#33180c", 0.1));
  body.addColorStop(0.62, colour);
  body.addColorStop(1, mix(colour, "#fffaf0", 0.78));
  g.fillStyle = body;
  fishPath(g, wag);
  g.fill();
  g.save();
  fishPath(g, wag);
  g.clip();
  // Rows of scales, each lit on its lower lip.
  g.strokeStyle = "rgba(255,252,240,.42)";
  g.lineWidth = 0.9;
  g.beginPath();
  for (let sx = -24, col = 0; sx < 20; sx += 4.6, col++)
    for (let sy = -15; sy < 12; sy += 6) {
      const y = sy + (col % 2) * 3;
      g.moveTo(sx + 2.4, y - 2.8);
      g.quadraticCurveTo(sx - 2.6, y, sx + 2.4, y + 2.8);
    }
  g.stroke();
  // The tail's rays.
  g.strokeStyle = line;
  g.globalAlpha *= 0.5;
  g.lineWidth = 0.8;
  g.beginPath();
  g.save();
  g.translate(-34, 0);
  g.rotate(wag);
  for (const y of [-14, -8, -3, 3, 8, 14]) {
    g.moveTo(-5, y * 0.25);
    g.lineTo(-23, y);
  }
  g.restore();
  g.stroke();
  g.globalAlpha /= 0.5;
  // The wet shine along its back.
  g.fillStyle = "rgba(255,255,255,.6)";
  g.beginPath();
  g.ellipse(4, -9.5, 21, 2.2, -0.06, 0, 7);
  g.fill();
  g.restore();
  fishPath(g, wag);
  g.strokeStyle = line;
  g.lineWidth = 1.7;
  g.stroke();
  // The gill's edge, the near fin, the eye, the mouth.
  g.lineWidth = 1.2;
  g.beginPath();
  g.moveTo(23, -12);
  g.quadraticCurveTo(16, 0, 23, 11);
  g.stroke();
  g.save();
  g.translate(16, 4);
  g.rotate(0.5 + Math.sin(clock * (calm ? 4 : 18)) * 0.35);
  fin(
    [0, -2, -9, -5, -15, 0, -9, 5, 0, 3],
    [
      [-2, 0, -12, -1],
      [-2, 1, -10, 2],
    ],
  );
  g.restore();
  g.fillStyle = "#fffdf4";
  g.beginPath();
  g.arc(31, -4, 4.6, 0, 7);
  g.fill();
  g.stroke();
  g.fillStyle = "#1c1420";
  g.beginPath();
  g.arc(32, -4, 2.8, 0, 7);
  g.fill();
  g.fillStyle = "#fff";
  g.beginPath();
  g.arc(33, -5.2, 1, 0, 7);
  g.fill();
  g.beginPath();
  g.moveTo(43, 1.5);
  g.quadraticCurveTo(40, 4, 37, 3.5);
  g.stroke();
  g.restore();
}
