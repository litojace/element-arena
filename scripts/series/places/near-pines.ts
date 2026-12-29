/** What the camera backs through at the end: two trunks and a branch close
 *  to the lens, dark and out of focus, in frame pixels. */
import { rng } from "../../../apps/client/src/lobby-dens/kit";
import { FRAME } from "../engine/camera";
import { newCanvas } from "../engine/paint";

/** How far a bough leans just now, radians, each by its own seed. */
export type Lean = (seed: number) => number;
const BARK = "#241a1c",
  NEEDLE = "#16241f";

function needles(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  long: number,
  turn: number,
  r: () => number,
) {
  c.save();
  c.translate(x, y);
  c.rotate(turn);
  c.strokeStyle = NEEDLE;
  c.lineCap = "round";
  for (let i = 0; i < 26; i++) {
    const at = (i / 26) * long;
    for (const side of [-1, 1]) {
      c.lineWidth = 7;
      c.beginPath();
      c.moveTo(at, 0);
      c.lineTo(at + 34 + r() * 16, side * (30 + r() * 26) * (1 - i / 34));
      c.stroke();
    }
  }
  c.strokeStyle = BARK;
  c.lineWidth = 11;
  c.beginPath();
  c.moveTo(0, 0);
  c.lineTo(long, 0);
  c.stroke();
  c.restore();
}
/** Boughs that hang into the picture from a trunk: height, length, lean. (The
 *  second is short: behind it, at both sides, are the ends of the row.) */
const BOUGHS = [
  [640, 130, 0.6],
  [1010, 52, 0.7],
  [1730, 220, 0.3],
  [1840, 330, 0.12],
] as const;
const SOFT = "blur(5px)";
const PAD = 90;
function paintBough(long: number, r: () => number) {
  const { canvas, c } = newCanvas(long + PAD * 2, PAD * 2);
  c.filter = SOFT;
  needles(c, PAD, PAD, long, 0, r);
  return canvas;
}
/** Both sides' trunks and boughs: they slide in from the edges as the camera
 *  backs, `k` of the way, and every bough leans as `lean` says. */
export function paintNearPines() {
  const { canvas: trunk, c } = newCanvas(520, FRAME.height);
  const r = rng(71);
  c.filter = SOFT;
  c.fillStyle = BARK;
  c.beginPath();
  c.moveTo(0, 0);
  c.lineTo(110, 0);
  c.bezierCurveTo(130, 600, 120, 1200, 176, FRAME.height);
  c.lineTo(0, FRAME.height);
  c.closePath();
  c.fill();
  const boughs = BOUGHS.map(([, long]) => paintBough(long, r));
  const side = (
    c: CanvasRenderingContext2D,
    x: number,
    y: number,
    lean: Lean,
  ) => {
    c.save();
    c.translate(x, y);
    c.drawImage(trunk, 0, 0);
    BOUGHS.forEach(([foot, , turn], i) => {
      c.save();
      c.translate(90, foot);
      c.rotate(turn + lean(i + y));
      c.drawImage(boughs[i], -PAD, -PAD);
      c.restore();
    });
    c.restore();
  };
  return (c: CanvasRenderingContext2D, k: number, lean: Lean) => {
    const out = (1 - k) * 420;
    side(c, -112 - out, 0, lean);
    c.save();
    c.translate(FRAME.width, 0);
    c.scale(-1, 1);
    side(c, -112 - out, 0, (seed) => lean(seed + 9));
    c.restore();
  };
}
/** The branch across the top: it comes down into the picture. */
export function drawBranch(c: CanvasRenderingContext2D, k: number, lean: Lean) {
  const r = rng(5);
  c.save();
  c.translate(0, -620 * (1 - k));
  c.beginPath();
  c.moveTo(1140, 150);
  c.bezierCurveTo(900, 210, 520, 236, 60, 318);
  c.bezierCurveTo(34, 326, 40, 344, 70, 342);
  c.bezierCurveTo(540, 330, 900, 344, 1140, 330);
  c.closePath();
  c.lineJoin = "round";
  c.lineWidth = 8;
  c.strokeStyle = "#120c10";
  c.stroke();
  const bark = c.createLinearGradient(0, 180, 0, 350);
  bark.addColorStop(0, "#6a4a3c");
  bark.addColorStop(1, "#2c1e20");
  c.fillStyle = bark;
  c.fill();
  c.clip();
  c.strokeStyle = "rgba(20,12,14,.55)";
  c.lineCap = "round";
  for (let i = 0; i < 34; i++) {
    const x = 80 + r() * 1000,
      y = 230 + r() * 96;
    c.lineWidth = 3 + r() * 3;
    c.beginPath();
    c.moveTo(x, y);
    c.quadraticCurveTo(x + 40, y - 8, x + 60 + r() * 60, y - 6);
    c.stroke();
  }
  c.restore();
  c.save();
  c.translate(0, -620 * (1 - k));
  for (const [x, y, long, turn] of [
    [150, 316, 170, 2.3],
    [330, 292, 150, 1.9],
    [90, 330, 150, 2.9],
  ])
    needles(c, x, y, long, turn + lean(x), r);
  c.restore();
}
