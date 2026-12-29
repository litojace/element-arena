/** The patchwork quilt of the last night scene, still folded: a low, soft seat.
 *  Its folds lie on each other, and the uppermost hangs down over them in
 *  front. In cm about the middle of its foot, y down. */
import { newCanvas, type Picture } from "../../../engine/paint";
import type { Place } from "../../ep2/kitchen/lens";
import { shadowUnder, upright, type Thing } from "../roof/placed-art";
import { BORDER, INK, PATCHES, THREAD, type Rgb } from "./blanket";

/** What it lifts whoever sits on it, in cm: so the chin reaches over the box's
 *  lid (block-out/README.md). */
export const QUILT_TALL = 21;
const DENSE = 8,
  HALF = 42,
  ROOM = 8,
  /** Its upper side, seen from a little above, and how far it sinks there. */
  TOP = 6,
  SAG = 3,
  PATCH = 14;
const css = ([r, g, b]: Rgb) => `rgb(${r} ${g} ${b})`;

/** One fold of it: thick, soft, round where the cloth turns back. */
function fold(y: number, high: number, half: number, off: number) {
  const path = new Path2D(),
    [l, r] = [off - half, off + half],
    round = high * 0.62;
  path.moveTo(l + round, y - high);
  path.bezierCurveTo(-12, y - high + 1, 14, y - high + 1.4, r - 6, y - high);
  path.bezierCurveTo(r + 3, y - high, r + 3, y, r - 6, y);
  path.bezierCurveTo(14, y + 0.8, -12, y + 0.4, l + round, y);
  path.bezierCurveTo(l - 2, y, l - 2, y - high, l + round, y - high);
  path.closePath();
  return path;
}
/** The uppermost: over the seat and down in front, its hem in soft waves. */
function flap() {
  const path = new Path2D(),
    top = -QUILT_TALL - TOP,
    hem = -5.5;
  path.moveTo(-HALF + 7, top + 0.5);
  path.bezierCurveTo(-16, top + SAG, 16, top + SAG, HALF - 8, top);
  path.bezierCurveTo(HALF + 2, top + 1, HALF + 2, top + 9, HALF - 0.5, hem - 3);
  path.quadraticCurveTo(HALF - 9, hem + 2.6, HALF - 19, hem - 0.6);
  path.quadraticCurveTo(HALF - 32, hem - 3, 0, hem + 0.6);
  path.quadraticCurveTo(-12, hem + 3, -24, hem - 0.4);
  path.quadraticCurveTo(-33, hem - 2.4, -HALF + 0.5, hem + 1.4);
  path.bezierCurveTo(
    -HALF - 3,
    top + 12,
    -HALF - 2,
    top + 2,
    -HALF + 7,
    top + 0.5,
  );
  path.closePath();
  return path;
}
function outlined(c: CanvasRenderingContext2D, path: Path2D) {
  c.strokeStyle = INK;
  c.lineWidth = 1.5;
  c.stroke(path);
}
/** Light from above, and dark where the next fold lies on it. */
function shaded(c: CanvasRenderingContext2D, from: number, to: number) {
  const g = c.createLinearGradient(0, from, 0, to);
  g.addColorStop(0, "rgba(255, 246, 224, .3)");
  g.addColorStop(0.35, "rgba(255, 246, 224, 0)");
  g.addColorStop(1, "rgba(44, 16, 54, .46)");
  c.fillStyle = g;
  c.fillRect(-HALF - ROOM, from, 2 * (HALF + ROOM), to - from);
}
function paintPatches(c: CanvasRenderingContext2D, top: number) {
  for (let row = 0; row < 3; row++)
    for (let col = -4; col < 4; col++) {
      const x = col * PATCH + (row % 2) * 3,
        y = top + row * PATCH;
      c.fillStyle = css(PATCHES[(((col * 3 + row * 5) % 7) + 7) % 7]);
      c.fillRect(x, y, PATCH + 0.3, PATCH + 0.3);
      c.strokeStyle = css(THREAD);
      c.lineWidth = 0.65;
      c.setLineDash([2, 1.6]);
      c.strokeRect(x + 1.5, y + 1.5, PATCH - 3, PATCH - 3);
      c.setLineDash([]);
    }
}
/** Soft folds that run down the flap, open at its hem. */
function paintDrape(c: CanvasRenderingContext2D) {
  for (const [x, lean] of [
    [-31, -2],
    [-13, 1.5],
    [9, -1.5],
    [27, 2],
  ] as const) {
    const g = c.createLinearGradient(x - 5, 0, x + 5, 0);
    g.addColorStop(0, "rgba(44, 16, 54, 0)");
    g.addColorStop(0.5, "rgba(44, 16, 54, .34)");
    g.addColorStop(0.62, "rgba(255, 246, 224, .24)");
    g.addColorStop(1, "rgba(255, 246, 224, 0)");
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(x, -QUILT_TALL + 1);
    c.lineTo(x + 5 + lean, 0);
    c.lineTo(x - 5 + lean, 0);
    c.fill();
  }
}

function paintFolded(): Picture {
  const w = 2 * (HALF + ROOM),
    h = QUILT_TALL + TOP + 2 * ROOM,
    { canvas, c } = newCanvas(w * DENSE, h * DENSE);
  c.scale(DENSE, DENSE);
  c.translate(HALF + ROOM, h - ROOM);
  c.lineJoin = c.lineCap = "round";
  const inside = (path: Path2D, paint: () => void) => {
    c.save();
    c.clip(path);
    paint();
    c.restore();
    outlined(c, path);
  };
  // Its plain lining shows where it is folded, patchwork in between.
  for (const [y, half, off, color] of [
    [0, HALF, 0, BORDER],
    [-6.6, HALF - 2, 1.2, PATCHES[2]],
    [-13, HALF - 1, -0.6, BORDER],
  ] as const)
    inside(fold(y, 7.4, half, off), () => {
      c.fillStyle = css(color);
      c.fillRect(-HALF - ROOM, y - 9, w, 11);
      shaded(c, y - 7.4, y + 0.6);
    });
  const over = flap(),
    top = -QUILT_TALL - TOP;
  // The flap's own shade on the folds under it.
  c.save();
  c.shadowColor = "rgba(20, 8, 30, .7)";
  c.shadowBlur = 3 * DENSE;
  c.shadowOffsetY = 1.4 * DENSE;
  c.fillStyle = INK;
  c.fill(over);
  c.restore();
  inside(over, () => {
    paintPatches(c, top - 4);
    paintDrape(c);
    shaded(c, top + TOP, 2);
    c.strokeStyle = css(BORDER);
    c.lineWidth = 5;
    c.stroke(over);
  });
  return { canvas, x: -HALF - ROOM, y: ROOM - h, w, h };
}
let art: Picture | undefined;
export const foldedQuilt =
  (at: Place): Thing =>
  (lens) => [
    shadowUnder(lens, at, [HALF * 2.5, 50]),
    upright(lens, (art ??= paintFolded()), { at }),
  ];
