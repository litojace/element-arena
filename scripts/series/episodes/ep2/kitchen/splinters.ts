/** Splinters that come out of a beam where something sticks in it or slips. */
import { rng } from "../../../../../apps/client/src/lobby-dens/kit";
import { clamp, ease } from "../../../engine/time";
import { lands, type Lens, type Place } from "./lens";
import type { Pen } from "./materials";

const LONG = 0.045,
  FALLS = 3.4,
  LASTS = 0.75;
/** So `many` of them out of `from`, `age` seconds ago. */
export function drawSplinters(
  c: Pen,
  lens: Lens,
  from: Place,
  age: number,
  many: number,
) {
  if (age <= 0 || age >= LASTS) return;
  const luck = rng(57);
  c.save();
  Object.assign(c, { strokeStyle: "#4a2a1c", fillStyle: "#d3a676" });
  c.globalAlpha = clamp(ease(age, 0, 0.04) * (1 - ease(age, 0.5, LASTS)));
  for (let i = 0; i < many; i++) {
    const aside = (luck() - 0.5) * 0.7,
      { x, y, size } = lands(lens, {
        ...{ x: from.x, y: from.y + aside * age },
        up: from.up + 0.4 * luck() * age - FALLS * age ** 2,
      }),
      long = LONG * size * (0.7 + 0.6 * luck());
    c.save();
    c.translate(x, y);
    c.rotate(luck() * 6 + age * (4 + 6 * luck()));
    c.lineWidth = Math.max(1, size * 0.006);
    c.beginPath();
    c.moveTo(-long / 2, 0);
    c.lineTo(0, -long * 0.14);
    c.lineTo(long / 2, long * 0.05);
    c.lineTo(0, long * 0.14);
    c.closePath();
    c.fill();
    c.stroke();
    c.restore();
  }
  c.restore();
}
