/** What the burning chestnut leaves on its way: sparks that fall and go out,
 *  and thin gray smoke that stays on the path, widens and fades. */
import { rng } from "../../../../../apps/client/src/lobby-dens/kit";
import { ease } from "../../../engine/time";
import { lands, type Lens, type Place } from "./lens";
import type { Pen } from "./materials";

/** Seconds; sizes in units. */
const SPARKS = { every: 0.035, lasts: 0.32, falls: 2.6, half: 0.016 } as const,
  SMOKE = {
    every: 0.03,
    lasts: 0.6,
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
      seen = 0.3 * ease(k, 0, 0.15) * (1 - k);
    spot(c, x, y, size * (thin + (wide - thin) * k), [
      ...([`rgba(116,104,112,${seen})`, "rgba(116,104,112,0)"] as const),
    ]);
  });
  c.globalCompositeOperation = "lighter";
  born(SPARKS, 733, (then, k, luck) => {
    const place = at(then),
      age = k * SPARKS.lasts,
      aside = (luck() - 0.5) * 0.9,
      { x, y, size } = lands(lens, {
        ...{ x: place.x + aside * age, y: place.y - aside * age },
        up: place.up + (0.2 + 0.9 * luck()) * age - SPARKS.falls * age ** 2,
      }),
      r = size * SPARKS.half * (0.7 + 0.8 * luck()) * (1 - 0.5 * k);
    spot(c, x, y, r * 2.2, [
      ...([`rgba(255,214,120,${1 - k ** 2})`, "rgba(255,110,30,0)"] as const),
    ]);
  });
  c.restore();
}
