/** The rain past the open door: where it lands on the step, and what still falls
 *  past everybody. Two layers, for all that stands on the step comes between. */
import { rng } from "../../../apps/client/src/lobby-dens/kit";
import { drawOnWetFloor } from "../engine/wet-floor";
import { OPENING } from "./doorway-art";

const random = rng(12);
const DROPS = Array.from({ length: 130 }, () => ({
  x: OPENING.x - 60 + random() * (OPENING.w + 120),
  from: random(),
  speed: 520 + random() * 260,
  long: 16 + random() * 22,
  alpha: 0.18 + random() * 0.36,
}));
/** Both are drawn with one thin pale pen. */
function withRainsPen(c: CanvasRenderingContext2D, draw: () => void) {
  c.save();
  c.lineCap = "round";
  c.strokeStyle = "#d6e4ff";
  c.lineWidth = 1;
  draw();
  c.restore();
}
/** The drops in the air, before whoever stands there. */
export const drawFallingRain = (c: CanvasRenderingContext2D, t: number) =>
  withRainsPen(c, () => falling(c, t));
/** Where they land: small rings on the wet boards, under all that stands
 *  there. */
export const drawRainOnStep = (c: CanvasRenderingContext2D, t: number) =>
  drawOnWetFloor(c, "The rain's rings on the step", () =>
    withRainsPen(c, () => rings(c, t)),
  );

function falling(c: CanvasRenderingContext2D, t: number) {
  const { y, h } = OPENING;
  for (const d of DROPS) {
    const fall = (d.from * (h + 60) + t * d.speed) % (h + 60);
    const x = d.x - fall * 0.14;
    c.globalAlpha = d.alpha;
    c.beginPath();
    c.moveTo(x, y - 30 + fall);
    c.lineTo(x + d.long * 0.14, y - 30 + fall - d.long);
    c.stroke();
  }
}
function rings(c: CanvasRenderingContext2D, t: number) {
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
}
