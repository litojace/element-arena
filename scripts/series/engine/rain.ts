/** Rain past a round window with a cross in it, and drops on its glass. */
import { rng } from "../../../apps/client/src/lobby-dens/kit";
import { WINDOW } from "./set-treehouse";

/** Half the width of the window's cross, and its middle knob. */
const BAR = 5.6;
const KNOB = 11;
const SLANT = 0.16;

const random = rng(9);
const streaks = Array.from({ length: 90 }, () => ({
  x: random() * 240 - 120,
  from: random(),
  speed: 330 + random() * 170,
  long: 12 + random() * 18,
  alpha: 0.2 + random() * 0.4,
}));
const drops = Array.from({ length: 26 }, () => ({
  x: random() * 180 - 90,
  y: random() * 190 - 95,
  r: 0.9 + random() * 1.5,
  waits: 2 + random() * 7,
  from: random() * 9,
}));

export function drawRain(c: CanvasRenderingContext2D, t: number) {
  const { x, y, r } = WINDOW;
  c.save();
  c.beginPath();
  c.arc(x, y, r, 0, 7);
  c.rect(x - BAR, y - r, BAR * 2, r * 2);
  c.clip("evenodd");
  c.beginPath();
  c.arc(x, y, r, 0, 7);
  c.rect(x - r, y - BAR, r * 2, BAR * 2);
  c.moveTo(x + KNOB, y);
  c.arc(x, y, KNOB, 0, 7);
  c.clip("evenodd");
  c.lineCap = "round";
  c.strokeStyle = "#cfe0ff";
  for (const s of streaks) {
    const fall = ((s.from * 260 + t * s.speed) % 260) - 130;
    const sx = x + s.x - fall * SLANT;
    c.globalAlpha = s.alpha;
    c.lineWidth = 0.8;
    c.beginPath();
    c.moveTo(sx, y + fall);
    c.lineTo(sx + s.long * SLANT, y + fall - s.long);
    c.stroke();
  }
  // A drop sits on the glass, then runs.
  for (const d of drops) {
    const age = (t + d.from) % (d.waits + 1.6);
    const run = Math.max(0, age - d.waits);
    c.globalAlpha = 0.6 * Math.min(1, age * 3) * (1 - run / 1.6);
    c.fillStyle = "#e4eeff";
    c.beginPath();
    c.ellipse(
      x + d.x,
      y + d.y + run * run * 34,
      d.r,
      d.r * (1.2 + run),
      0,
      0,
      7,
    );
    c.fill();
  }
  c.restore();
}
