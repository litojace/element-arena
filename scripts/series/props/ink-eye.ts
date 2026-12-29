/**
 * Whoever watches from the branch: a smear of ink that opens an eye, then
 * lets down one arm, then seven more. Drawn in frame pixels, near the lens.
 */
import { mixHex } from "../../../apps/client/src/champion-markings";
import { ease } from "../engine/time";

/** The ink colors of episode 1's cut. The game's Shadopus had them until its
 *  2.0 drawing (champion-redesign/plush/shadopus.ts), which is a lighter
 *  violet; the films keep one watcher. */
const { light, mid, dark, glow, accent } = {
  light: "#dcd6ff",
  mid: "#5a48dc",
  dark: "#140e36",
  glow: "#ff6bd0",
  accent: "#0d0824",
};
const SKIN = mixHex(dark, mid, 0.42),
  RIM = mixHex(mid, light, 0.35);

type Pt = readonly [number, number];
/** The eye: how far open, and where it looks: at (0, 0) straight out of the
 *  picture, at 1 as far right, or down, as it goes. */
export interface Look {
  open: number;
  x: number;
  y: number;
}
/** One arm: where it leaves the smear, how it hangs, how thick it starts. */
interface Arm {
  root: Pt;
  bend: Pt;
  tip: Pt;
  thick: number;
  curl: 1 | -1;
}
export interface Smear {
  x: number;
  y: number;
  /** The eye's half width. */
  eye: number;
  arms: readonly Arm[];
}
const at = (a: Arm, k: number): Pt => {
  const u = 1 - k;
  return [
    u * u * a.root[0] + 2 * u * k * a.bend[0] + k * k * a.tip[0],
    u * u * a.root[1] + 2 * u * k * a.bend[1] + k * k * a.tip[1],
  ];
};
/** An arm grown `out` of the way, its tip curled in. */
function drawArm(
  c: CanvasRenderingContext2D,
  arm: Arm,
  out: number,
  t: number,
) {
  if (out <= 0.01) return;
  const N = 40;
  const left: Pt[] = [],
    right: Pt[] = [],
    spine: { p: Pt; half: number; nx: number; ny: number }[] = [];
  for (let i = 0; i <= N; i++) {
    const k = (i / N) * out;
    let [x, y] = at(arm, k);
    // Which way it runs there, from a little before to a little after.
    const [ax, ay] = at(arm, Math.max(0, k - 0.01)),
      [bx, by] = at(arm, Math.min(1, k + 0.01));
    const long = Math.hypot(bx - ax, by - ay);
    const nx = -(by - ay) / long,
      ny = (bx - ax) / long;
    // It sways more toward its tip, and curls there.
    const sway = Math.sin(t * 1.5 + arm.root[0] * 0.01 - k * 3) * 12 * k * k;
    const curl = Math.max(0, k - 0.55) ** 2 * 520 * arm.curl;
    x += nx * (sway + curl);
    y += ny * (sway + curl);
    // Thin at its end, and round there.
    const end = Math.max(0, (i / N - 0.9) / 0.1);
    const half =
      arm.thick *
      (1 - (i / N) * 0.8) *
      Math.sqrt(1 - end * end) *
      Math.min(1, out * 3);
    spine.push({ p: [x, y], half, nx, ny });
    left.push([x + nx * half, y + ny * half]);
    right.push([x - nx * half, y - ny * half]);
  }
  c.beginPath();
  left.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.lineTo(...right[N]);
  for (let i = N; i >= 0; i--) c.lineTo(...right[i]);
  c.closePath();
  c.lineJoin = "round";
  c.lineWidth = 9;
  c.strokeStyle = accent;
  c.stroke();
  c.fillStyle = SKIN;
  c.fill();
  c.save();
  c.clip();
  // Light down one side, suckers down the other.
  c.lineWidth = 7;
  c.strokeStyle = RIM;
  c.globalAlpha = 0.75;
  c.beginPath();
  spine.forEach(({ p, half, nx, ny }, i) => {
    const s = 0.72 * arm.curl;
    const q: Pt = [p[0] + nx * half * s, p[1] + ny * half * s];
    if (i) c.lineTo(...q);
    else c.moveTo(...q);
  });
  c.stroke();
  c.globalAlpha = 1;
  for (let i = 4; i < N - 1; i += 4) {
    const { p, half, nx, ny } = spine[i];
    c.fillStyle = light;
    c.beginPath();
    c.arc(
      p[0] - nx * half * 0.42 * arm.curl,
      p[1] - ny * half * 0.42 * arm.curl,
      Math.max(1.6, half * 0.24),
      0,
      7,
    );
    c.fill();
  }
  c.restore();
}
/** The ink: a wet blot with runs, `shown` of the way soaked in. It grows out of a
 *  speck, dark from the start: faded in, its overlapping strokes would show. */
function drawBlot(c: CanvasRenderingContext2D, s: Smear, shown: number) {
  c.save();
  c.translate(s.x, s.y);
  c.globalAlpha = Math.min(1, shown * 20);
  const grown = 0.04 + 0.96 * shown;
  c.scale(grown, grown);
  c.fillStyle = accent;
  c.beginPath();
  const N = 160;
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2;
    const r =
      s.eye * (1.7 + 0.14 * Math.sin(a * 3 + 1) + 0.07 * Math.sin(a * 7));
    const x = Math.cos(a) * r * 1.25,
      y = Math.sin(a) * r * 0.82;
    if (i) c.lineTo(x, y);
    else c.moveTo(x, y);
  }
  c.closePath();
  c.lineJoin = "round";
  c.lineWidth = 16;
  c.strokeStyle = accent;
  c.stroke();
  c.fill();
  // Runs of ink down the bark.
  for (const [x, long, w] of [
    [-1.5, 1.6, 0.16],
    [-0.5, 2.1, 0.2],
    [0.7, 1.8, 0.15],
    [1.6, 1.4, 0.13],
  ]) {
    const run = s.eye * long * shown;
    c.beginPath();
    c.roundRect((x - w / 2) * s.eye, 0, w * s.eye, run, w * s.eye * 0.5);
    c.fill();
    c.beginPath();
    c.arc(x * s.eye, run, w * s.eye * 0.7, 0, 7);
    c.fill();
  }
  c.fillStyle = mixHex(mid, light, 0.2);
  c.globalAlpha *= 0.4;
  c.beginPath();
  c.ellipse(-s.eye * 0.8, -s.eye * 0.95, s.eye * 0.7, s.eye * 0.12, -0.3, 0, 7);
  c.fill();
  c.restore();
}
/** The sly eye, `open` of the way, and where it looks. */
function drawEye(
  c: CanvasRenderingContext2D,
  s: Smear,
  { open, x: gx, y: gy }: Look,
) {
  if (open <= 0.01) return;
  const e = s.eye,
    px = e * (0.02 + 0.46 * gx),
    py = e * (0.09 + 0.26 * gy);
  c.save();
  c.translate(s.x, s.y);
  c.rotate(0.06);
  const lids = () => {
    c.beginPath();
    c.moveTo(-e, 0);
    c.bezierCurveTo(
      -e * 0.6,
      -e * 0.62 * open,
      e * 0.4,
      -e * 0.5 * open,
      e,
      e * 0.12 * open,
    );
    c.bezierCurveTo(e * 0.6, e * 0.82 * open, -e * 0.5, e * 0.86 * open, -e, 0);
    c.closePath();
  };
  lids();
  c.fillStyle = glow;
  c.fill();
  c.save();
  c.clip();
  const g = c.createRadialGradient(0, e * 0.16, e * 0.1, 0, e * 0.1, e);
  g.addColorStop(0, mixHex(glow, light, 0.55));
  g.addColorStop(1, glow);
  c.fillStyle = g;
  c.fillRect(-e, -e, e * 2, e * 2);
  c.fillStyle = accent;
  c.beginPath();
  c.ellipse(px, py, e * 0.27, e * 0.4, 0, 0, 7);
  c.fill();
  c.fillStyle = "#fff";
  c.beginPath();
  c.ellipse(px - e * 0.12, py - e * 0.17, e * 0.09, e * 0.11, 0, 0, 7);
  c.fill();
  c.restore();
  lids();
  c.lineWidth = e * 0.1;
  c.lineJoin = "round";
  c.strokeStyle = accent;
  c.stroke();
  c.restore();
}
/**
 * The whole of it at `t`: it soaks in, its arms come out each at its own
 * moment, and its eye looks where the scene says.
 */
export function drawWatcher(
  c: CanvasRenderingContext2D,
  s: Smear,
  t: number,
  when: { soaks: number; arms: readonly number[] },
  look: Look,
) {
  const soaked = ease(t, when.soaks, when.soaks + 1);
  if (soaked <= 0) return;
  s.arms.forEach((arm, i) => {
    const from = when.arms[i];
    if (from === undefined) throw new Error(`Watcher: arm ${i} has no moment`);
    drawArm(c, arm, ease(t, from, from + 1.1), t);
  });
  drawBlot(c, s, soaked);
  drawEye(c, s, look);
}
