/**
 * The river along the Plaza's north edge, every frame: its water under the
 * meadow's hole for it (plaza-surround-art.ts paints the banks and the
 * bridges over it), a moored boat bobbing, ducks going downstream, and the
 * far bank's lamps on it at night.
 */
import { GFX as GFX0 } from "../hub-art/gfx";
import { PLAZA } from "../../../../packages/shared/src/plaza";
import { PLAZA_MARGIN, RIVER, RIVER_LAMPS } from "./plaza-surround";
import { smoothstep } from "../animation/fade-curves";

// The hub art is ported, untyped drawing code.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const GFX: any = GFX0;
type Ctx = CanvasRenderingContext2D;
const W = PLAZA.width,
  M = PLAZA_MARGIN;

const DUCKS = [
  { kind: "drake", y: -60, speed: 14, off: 0 },
  { kind: "hen", y: -48, speed: 14, off: 26 },
  { kind: "hen", y: -100, speed: 9, off: 1400 },
];
const BOAT = { x: 300, y: -40 };
/** The river's water, under the meadow's hole (call before drawing the meadow). */
export function drawRiver(
  g: Ctx,
  t: number,
  n: number,
  low: boolean,
  vx0: number,
  vy0: number,
  vx1: number,
) {
  const top = RIVER.y0 + 12,
    bot = RIVER.y1;
  if (vy0 > bot) return;
  const xa = Math.max(-M, vx0 - 4),
    xb = Math.min(W + M, vx1 + 4);
  const gr = g.createLinearGradient(0, top, 0, bot);
  gr.addColorStop(0, "#2f7f9e");
  gr.addColorStop(0.5, "#4aa7c4");
  gr.addColorStop(1, "#6cc3d6");
  g.fillStyle = gr;
  g.fillRect(xa, top, xb - xa, bot - top);
  // The far wall's shadow on the water.
  g.fillStyle = `rgba(10,30,40,${0.26 - n * 0.1})`;
  g.fillRect(xa, top, xb - xa, 18);
  // Ripples drifting with the current (east), in rows across the river.
  const rows = low ? 3 : 5,
    step = low ? 90 : 64;
  g.lineCap = "round";
  g.lineWidth = 1.6;
  g.strokeStyle = n > 0.5 ? "rgba(150,180,230,.25)" : "rgba(255,255,255,.42)";
  g.beginPath();
  for (let r = 0; r < rows; r++) {
    const y = top + 24 + ((bot - top - 34) * (r + 0.5)) / rows;
    const off = (t * (16 + r * 3) + r * 37) % step;
    for (let x = Math.floor(xa / step) * step + off - step; x < xb; x += step) {
      const k = Math.floor(x / step) + r * 31;
      const pulse = 0.5 + 0.5 * Math.sin(t * 2.2 + k);
      if (pulse < 0.25) continue;
      // A ripple grows out of the water and shrinks back, never pops.
      const len = (16 + ((k * 7919) % 17)) * smoothstep(0.25, 0.45, pulse);
      g.moveTo(x, y);
      g.quadraticCurveTo(x + len / 2, y - 2.5, x + len, y);
    }
  }
  g.stroke();
  g.lineCap = "butt";
  // Glints of the sun twinkling.
  if (!low && n < 0.6) {
    for (let i = Math.floor(xa / 40); i < xb / 40; i++) {
      const tw = Math.sin(t * 3 + i * 1.7);
      if (tw < 0.6) continue;
      const x = i * 40 + ((i * 37) % 23),
        y = top + 26 + ((i * 53) % (bot - top - 34));
      g.fillStyle = `rgba(255,255,240,${(tw - 0.6) * 2})`;
      g.beginPath();
      g.moveTo(x, y - 2.5);
      g.lineTo(x + 4, y);
      g.lineTo(x, y + 2.5);
      g.lineTo(x - 4, y);
      g.fill();
    }
  }
  // A rowing boat moored by the near bank, bobbing.
  if (BOAT.x > xa - 80 && BOAT.x < xb + 80) {
    const bob = Math.sin(t * 1.3) * 1.6;
    g.save();
    g.translate(BOAT.x, BOAT.y + bob);
    g.rotate(Math.sin(t * 1.1 + 1) * 0.03);
    g.fillStyle = "rgba(10,30,40,.25)";
    g.beginPath();
    g.ellipse(0, 4, 50, 8, 0, 0, 7);
    g.fill();
    g.fillStyle = "#f4f1ea";
    g.beginPath();
    g.moveTo(-48, -10);
    g.quadraticCurveTo(-42, 4, -30, 4);
    g.lineTo(32, 4);
    g.quadraticCurveTo(46, 2, 50, -12);
    g.closePath();
    g.fill();
    g.fillStyle = "#d94a3a";
    g.fillRect(-40, -6, 80, 3);
    g.fillStyle = "#9a6a3a";
    g.beginPath();
    g.ellipse(0, -11, 44, 5, 0, 0, 7);
    g.fill();
    g.fillStyle = "#b07a44";
    g.fillRect(-5, -15, 10, 8);
    g.restore();
    g.strokeStyle = "#c9a46a";
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(BOAT.x - 44, BOAT.y + bob - 8);
    g.quadraticCurveTo(BOAT.x - 60, BOAT.y + 10, BOAT.x - 70, RIVER.y1 + 2);
    g.stroke();
  }
  // Ducks paddling downstream (the whole river's length, round again).
  if (!low) {
    const span = W + 2 * M + 200;
    for (const d of DUCKS) {
      const x = -M - 100 + ((t * d.speed + d.off) % span);
      if (x < xa - 40 || x > xb + 40) continue;
      GFX.duck(g, d.kind, "swim", t + d.off, x, d.y, 1.15, 1, true);
    }
  }
}
/** At night, in the "lighter" pass: the far bank's lamps on the water. */
export function drawRiverLights(
  g: Ctx,
  t: number,
  n: number,
  vx0: number,
  vx1: number,
) {
  if (n < 0.2) return;
  for (const l of RIVER_LAMPS) {
    if (l.x < vx0 - 60 || l.x > vx1 + 60) continue;
    for (let k = 0; k < 6; k++) {
      const w = 12 - k * 1.4 + Math.sin(t * 4 + k * 1.3 + l.x) * 3;
      g.fillStyle = `rgba(255,214,140,${(0.42 - k * 0.06) * n})`;
      g.fillRect(
        l.x - w / 2 + Math.sin(t * 3 + k) * 2,
        RIVER.y0 + 22 + k * 12,
        w,
        3,
      );
    }
  }
}
