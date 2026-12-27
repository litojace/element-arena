/** Dust shaken off something: motes that come loose along an edge, drift
 *  down, and are gone. */
import { rng } from "../../../apps/client/src/lobby-dens/kit";

const MOTES = 34,
  LASTS = 1.7;

/** `age` seconds after the shake, off the edge from (x, y), `wide` along. */
export function drawDust(
  c: CanvasRenderingContext2D,
  age: number,
  { x, y, wide }: { x: number; y: number; wide: number },
) {
  if (age <= 0 || age > LASTS + 0.5) return;
  const luck = rng(33);
  c.save();
  for (let i = 0; i < MOTES; i++) {
    const at = luck() * wide,
      late = luck() * 0.45,
      falls = 34 + luck() * 46,
      size = 0.7 + luck() * 1.5,
      sways = luck() * 6;
    const k = (age - late) / LASTS;
    if (k <= 0 || k >= 1) continue;
    c.globalAlpha = Math.min(1, k * 9) * (1 - k) * 0.85;
    c.fillStyle = i % 3 ? "#e9d3a8" : "#c9a877";
    c.beginPath();
    c.arc(
      x + at + Math.sin(age * 2.4 + sways) * 3.4,
      y + falls * (0.35 * k + 0.65 * k * k) * 1.7,
      size,
      0,
      7,
    );
    c.fill();
  }
  c.restore();
}
