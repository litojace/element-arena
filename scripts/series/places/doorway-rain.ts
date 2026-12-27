/** The rain past the open door, and where it lands on the step. */
import { rng } from "../../../apps/client/src/lobby-dens/kit";
import { OPENING } from "./doorway-art";

const random = rng(12);
const DROPS = Array.from({ length: 130 }, () => ({
  x: OPENING.x - 60 + random() * (OPENING.w + 120),
  from: random(),
  speed: 520 + random() * 260,
  long: 16 + random() * 22,
  alpha: 0.18 + random() * 0.36,
}));
export function drawRainOutside(c: CanvasRenderingContext2D, t: number) {
  const { y, h } = OPENING;
  c.save();
  c.lineCap = "round";
  c.strokeStyle = "#d6e4ff";
  c.lineWidth = 1;
  for (const d of DROPS) {
    const fall = (d.from * (h + 60) + t * d.speed) % (h + 60);
    const x = d.x - fall * 0.14;
    c.globalAlpha = d.alpha;
    c.beginPath();
    c.moveTo(x, y - 30 + fall);
    c.lineTo(x + d.long * 0.14, y - 30 + fall - d.long);
    c.stroke();
  }
  // Where it lands: small rings on the wet boards.
  for (let i = 0; i < 22; i++) {
    const age = (t * 2.3 + i * 0.37) % 1,
      n = Math.floor(t * 2.3 + i * 0.37) * 37 + i * 61;
    const x = OPENING.x + (n % OPENING.w),
      row = 494 + ((n * 7) % 74);
    c.globalAlpha = 0.45 * (1 - age);
    c.beginPath();
    c.ellipse(x, row, 1 + age * 6, 0.4 + age * 1.8, 0, 0, 7);
    c.stroke();
  }
  c.restore();
}
