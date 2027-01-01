/** What the burning chestnut leaves on its way: sparks that fall and go out,
 *  and thin gray smoke that stays on the path once the fire is past. */
import { rng } from "../../../../../apps/client/src/lobby-dens/kit";
import { ease } from "../../../engine/time";
import { lands, type Lens, type Place } from "./lens";
import type { Pen } from "./materials";

/** Seconds; sizes in units. */
const SPARKS = { every: 0.045, lasts: 0.2, falls: 2.6, half: 0.011 } as const,
  SMOKE = {
    every: 0.03,
    lasts: 0.75,
    /** By then the fire has burned out there, of `lasts`. */
    after: 0.36,
    half: [0.035, 0.13],
    rises: 0.16,
  } as const;

export interface Flight {
  at(t: number): Place;
  /** When it leaves the paw, and when it is gone. */
  from: number;
  until: number;
}
function spot(
  c: Pen,
  x: number,
  y: number,
  r: number,
  tones: [string, string],
) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, tones[0]);
  g.addColorStop(1, tones[1]);
  c.fillStyle = g;
  c.fillRect(x - r, y - r, 2 * r, 2 * r);
}
export function drawNutTrail(c: Pen, lens: Lens, t: number, flight: Flight) {
  const { at, from, until } = flight;
  /** Every one that is still seen, with its age from 0 to 1. */
  const born = (
    { every, lasts }: { every: number; lasts: number },
    seed: number,
    draw: (then: number, k: number, luck: () => number) => void,
  ) => {
    for (let i = 0; from + i * every < Math.min(t, until); i++) {
      const then = from + i * every,
        k = (t - then) / lasts;
      if (k < 1) draw(then, k, rng(seed + i * 7));
    }
  };
  c.save();
  born(SMOKE, 401, (then, k, luck) => {
    const place = at(then),
      { x, y, size } = lands(lens, {
        ...place,
        up: place.up + 0.1 + SMOKE.rises * k + 0.06 * (luck() - 0.5),
      }),
      [thin, wide] = SMOKE.half,
      seen = 0.3 * ease(k, SMOKE.after, SMOKE.after + 0.2) * (1 - k);
    spot(c, x, y, size * (thin + (wide - thin) * k), [
      ...([`rgba(116,104,112,${seen})`, "rgba(116,104,112,0)"] as const),
    ]);
  });
  born(SPARKS, 733, (then, k, luck) => {
    // (Not before it is clear of the nut.)
    if (k < 0.3) return;
    const place = at(then),
      [aside, up, big] = [(luck() - 0.5) * 2.4, 0.5 + luck(), luck()],
      where = (age: number) =>
        lands(lens, {
          ...{ x: place.x + aside * age, y: place.y - aside * age },
          up: place.up + up * age - SPARKS.falls * age ** 2,
        }),
      age = k * SPARKS.lasts,
      [head, tail] = [where(age), where(Math.max(0, age - 0.05))],
      half = head.size * SPARKS.half * (0.7 + 0.6 * big) * (1 - 0.6 * k),
      way = Math.atan2(head.y - tail.y, head.x - tail.x),
      [cos, sin] = [Math.cos(way) * half, Math.sin(way) * half];
    // Pointed at both ends, from yellow to orange as it goes out.
    c.fillStyle = `rgba(255,${Math.round(226 - 90 * k)},${Math.round(120 - 80 * k)},${1 - k ** 3})`;
    c.beginPath();
    c.moveTo(head.x + 2 * cos, head.y + 2 * sin);
    c.lineTo(head.x + sin, head.y - cos);
    c.lineTo(tail.x, tail.y);
    c.lineTo(head.x - sin, head.y + cos);
    c.closePath();
    c.fill();
  });
  c.restore();
}
