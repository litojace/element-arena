/** What a blast does to the flour on the floor before us: a low ring of it is
 *  pushed outward, and a few crumbs drop into it and stay. */
import { clamp, ease } from "../../../engine/time";
import type { Pen } from "./materials";
import { lands, type Lens, type Place } from "./lens";
import type { Poof } from "./poof";

/** Only the half of the ring that comes toward us: the rest is behind it. */
const RING = { puffs: 9, starts: 0.45, grows: 1.7, lasts: 1.35, wide: 0.42 };
const CRUMBS = [
  { x: 1.75, y: 0.95, high: 0.9, takes: 0.62, big: 0.034 },
  { x: 2.05, y: -0.5, high: 1.15, takes: 0.72, big: 0.026 },
  { x: 1.3, y: 1.6, high: 0.75, takes: 0.55, big: 0.021 },
] as const;

function crumb(c: Pen, lens: Lens, at: Place, big: number, turn: number) {
  const on = lands(lens, { ...at, up: 0 }),
    { x, y, size } = lands(lens, at),
    r = big * size,
    high = clamp(at.up * 2);
  c.save();
  c.fillStyle = `rgba(70,45,80,${0.4 * (1 - 0.7 * high)})`;
  c.beginPath();
  c.ellipse(on.x + r * 0.3, on.y + r * 0.25, r * 1.3, r * 0.45, 0, 0, 7);
  c.fill();
  c.translate(x, y - r * 0.55);
  c.rotate(turn);
  c.beginPath();
  c.moveTo(-r, r * 0.45);
  c.lineTo(-r * 0.55, -r * 0.65);
  c.lineTo(r * 0.35, -r * 0.8);
  c.lineTo(r, r * 0.1);
  c.lineTo(r * 0.45, r * 0.7);
  c.closePath();
  c.lineJoin = "round";
  c.lineWidth = Math.max(1.5, r * 0.22);
  c.strokeStyle = "#3a1c10";
  c.fillStyle = "#7a4424";
  c.stroke();
  c.fill();
  c.fillStyle = "#a9683a";
  c.fillRect(-r * 0.4, -r * 0.5, r * 0.6, r * 0.25);
  c.restore();
}
/** `age` seconds after a bang at `from`; `poof` paints the flour. */
export function drawBlastScatter(
  c: Pen,
  lens: Lens,
  from: Place,
  age: number,
  poof: Poof,
) {
  if (age <= 0) return;
  const { puffs, starts, grows, lasts, wide } = RING,
    r = starts + grows * (1 - Math.exp(-age * 3.2));
  for (let i = 0; i < puffs; i++) {
    const way = Math.PI * ((i + 0.5) / puffs - 0.5);
    poof(
      c,
      lens,
      {
        x: from.x + Math.cos(way) * r,
        y: from.y + Math.sin(way) * r,
        up: 0.03,
      },
      age - 0.05,
      { wide, lasts },
    );
  }
  for (const { x, y, high, takes, big } of CRUMBS) {
    const k = clamp(age / takes),
      up = from.up * (1 - k) + 4 * high * k * (1 - k);
    crumb(
      c,
      lens,
      { x: from.x + x * k, y: from.y + y * k, up },
      big * ease(age, 0, 0.05),
      11 * k * (big > 0.03 ? 1 : -1),
    );
  }
}
