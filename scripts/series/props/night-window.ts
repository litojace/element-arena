/** What the round window shows on a night of rain: the forest, the rain past
 *  it, a twig of the tree they live in, and the drops on its glass. Its cross
 *  stays before it all. */
import { rng } from "../../../apps/client/src/lobby-dens/kit";
import { WINDOW } from "../engine/set-treehouse";
import { wander } from "../engine/time";
import { drawGlassDrops } from "./glass-drops";
import { paintNightForest } from "./night-forest";

/** How far its panes go, under the frame; half the width of its cross, and
 *  the knob in the middle of that. */
const PANES_R = 104;
const BAR = 3.55;
const KNOB = 11.4;
const SLANT = 0.16;

const random = rng(9);
const STREAKS = Array.from({ length: 130 }, () => {
  const near = random();
  return {
    x: random() * 240 - 120,
    from: random(),
    speed: 300 + near * 260,
    long: 9 + near * 20,
    wide: 0.16 + near * 0.32,
    alpha: 0.12 + near * 0.3,
  };
});
/** How far one falls before it starts again from over the window. */
const FALLS = 260;

function onlyThePanes(c: CanvasRenderingContext2D) {
  const { x, y } = WINDOW,
    r = PANES_R;
  const wood = [
    (p: Path2D) => p.rect(x - BAR, y - r, BAR * 2, r * 2),
    (p: Path2D) => p.rect(x - r, y - BAR, r * 2, BAR * 2),
    (p: Path2D) => p.arc(x, y, KNOB, 0, 7),
  ];
  // All of the round but that piece of wood, three times over.
  for (const piece of wood) {
    const but = new Path2D(),
      left = new Path2D();
    piece(but);
    left.arc(x, y, r, 0, 7);
    left.addPath(but);
    c.clip(left, "evenodd");
  }
}
function drawStreaks(c: CanvasRenderingContext2D, t: number, flash: number) {
  const { x, y } = WINDOW;
  c.lineCap = "round";
  c.strokeStyle = "#cfe0ff";
  for (const s of STREAKS) {
    const gone = (s.from * FALLS + t * s.speed) % FALLS;
    const fall = ((gone + FALLS) % FALLS) - FALLS / 2;
    const sx = x + s.x - fall * SLANT;
    c.globalAlpha = s.alpha * (1 + 0.8 * flash);
    c.lineWidth = s.wide;
    c.beginPath();
    c.moveTo(sx, y + fall);
    c.lineTo(sx + s.long * SLANT, y + fall - s.long);
    c.stroke();
  }
  c.globalAlpha = 1;
}
/** The rim of the frame throws its shade on the panes. */
function shadeOfTheFrame(c: CanvasRenderingContext2D) {
  const { x, y } = WINDOW,
    r = PANES_R;
  const g = c.createRadialGradient(x, y + 3, r * 0.8, x, y + 3, r * 1.03);
  g.addColorStop(0, "rgba(8,10,26,0)");
  g.addColorStop(1, "rgba(8,10,26,.6)");
  c.fillStyle = g;
  c.fillRect(x - r, y - r, r * 2, r * 2);
}

export function paintNightWindow() {
  const drawForest = paintNightForest();
  /** `flash`: how much lightning there is outside, 0 to 1. */
  return (c: CanvasRenderingContext2D, t: number, flash = 0) => {
    c.save();
    onlyThePanes(c);
    drawForest(c, t, flash);
    drawStreaks(c, t, flash);
    drawTwig(c, t, flash);
    drawGlassDrops(c, t, flash);
    shadeOfTheFrame(c);
    c.restore();
  };
}

/** A twig of their own oak, in from the right, wet and never still. */
const TWIG = { x: 540, y: 316 } as const;
const LEAVES = [
  { at: 0.42, side: -1, long: 27, turn: 2.45 },
  { at: 0.6, side: 1, long: 30, turn: 1.9 },
  { at: 0.8, side: -1, long: 25, turn: 2.75 },
  { at: 1, side: 1, long: 29, turn: 2.3 },
] as const;
const twigAt = (k: number) => ({ x: -86 * k, y: 26 * k ** 1.6 });

function drawTwig(c: CanvasRenderingContext2D, t: number, flash: number) {
  c.save();
  c.translate(TWIG.x, TWIG.y);
  c.rotate(0.03 * wander(t * 1.6, 7) + 0.012 * Math.sin(t * 3.1));
  c.lineCap = "round";
  c.strokeStyle = "#1c1622";
  for (let i = 0; i < 12; i++) {
    const a = twigAt(i / 12),
      b = twigAt((i + 1) / 12);
    c.lineWidth = 4 - i * 0.22;
    c.beginPath();
    c.moveTo(a.x, a.y);
    c.lineTo(b.x, b.y);
    c.stroke();
  }
  LEAVES.forEach(({ at, long, turn }, i) => {
    const from = twigAt(at);
    c.save();
    c.translate(from.x, from.y);
    // Each nods when a drop hits it, in its own time.
    const beat = (t * 0.9 + i * 0.37) % 1;
    c.rotate(
      turn +
        0.05 * wander(t * 2, i + 11) -
        0.09 * Math.exp(-((beat + 1) % 1) * 5) * Math.cos(beat * 17),
    );
    drawOakLeaf(c, long, flash);
    c.restore();
  });
  c.restore();
}
function drawOakLeaf(c: CanvasRenderingContext2D, long: number, flash: number) {
  const wide = long * 0.27;
  const path = new Path2D();
  path.moveTo(0, 0);
  path.bezierCurveTo(long * 0.25, -wide * 1.2, long * 0.75, -wide, long, 0);
  path.bezierCurveTo(long * 0.75, wide, long * 0.25, wide * 1.2, 0, 0);
  const g = c.createLinearGradient(0, -wide, 0, wide);
  g.addColorStop(0, "#24523f");
  g.addColorStop(0.5, "#2f6a4a");
  g.addColorStop(0.52, "#1f4a3b");
  g.addColorStop(1, "#163a33");
  c.fillStyle = g;
  c.fill(path);
  c.lineWidth = 0.7;
  c.strokeStyle = "#14202c";
  c.stroke(path);
  c.lineWidth = 0.45;
  c.strokeStyle = "rgba(150,205,180,.55)";
  c.beginPath();
  c.moveTo(1, 0);
  c.lineTo(long * 0.92, 0);
  for (const k of [0.28, 0.48, 0.68])
    for (const side of [-1, 1]) {
      c.moveTo(long * k, 0);
      c.lineTo(long * (k + 0.13), side * wide * 0.62);
    }
  c.stroke();
  // Wet: the sky lies on it.
  c.lineWidth = 1.1;
  c.strokeStyle = `rgba(200,222,255,${0.28 + 0.5 * flash})`;
  c.beginPath();
  c.moveTo(long * 0.24, -wide * 0.6);
  c.quadraticCurveTo(long * 0.5, -wide * 0.86, long * 0.74, -wide * 0.46);
  c.stroke();
}
