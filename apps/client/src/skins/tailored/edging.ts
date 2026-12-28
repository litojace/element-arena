import { line, smooth, type Pt } from "../../champion-redesign/kit";
import { clothFill, type Fabric } from "./fabric";
import { sampled } from "./folds";
import type { Kit } from "./types";

/** What runs along an edge: a gathered frill, and a twisted cord. */
const n = (v: number) => +v.toFixed(1);
interface Place {
  at: Pt;
  /** Straight out from the edge, on the left of the way it runs. */
  out: Pt;
}
const placesOn = (run: readonly Pt[], count: number): Place[] => {
  const at = sampled(run, count);
  return at.map((spot, i) => {
    const [ax, ay] = at[Math.max(0, i - 1)],
      [bx, by] = at[Math.min(count - 1, i + 1)],
      long = Math.hypot(bx - ax, by - ay) || 1;
    return { at: spot, out: [(by - ay) / long, -(bx - ax) / long] };
  });
};
const moved = ({ at, out }: Place, by: number): Pt => [
  n(at[0] + out[0] * by),
  n(at[1] + out[1] * by),
];
const p = (spot: Pt) => spot.join(" ");

/** A strip of cloth gathered along an edge: `count` soft waves, `deep` out. */
export function frill(
  k: Kit,
  name: string,
  run: readonly Pt[],
  { cloth, count, deep }: { cloth: Fabric; count: number; deep: number },
) {
  const places = placesOn(run, count * 2 + 1);
  let edge = `M${p(moved(places[0], 0))}`,
    gathers = "";
  for (let i = 1; i < places.length; i += 2) {
    edge += `Q${p(moved(places[i], deep * 2))} ${p(moved(places[i + 1], deep * 0.55))}`;
    gathers += `M${p(moved(places[i + 1], deep * 0.55))}L${p(moved(places[i + 1], -deep * 0.2))}`;
  }
  const inner = smooth(
    [...run].reverse().map(([x, y]): Pt => [x, y]),
    false,
  ).replace("M", "L");
  const [ax, ay] = run[0],
    [bx, by] = run[run.length - 1];
  return k.form(
    `${edge}${inner}Z`,
    clothFill(k, name, cloth, [n(ax), n(ay), n(bx), n(by)]),
    line(gathers, cloth.deep, 1.1, 0.8),
    { outline: edge },
  );
}

/** A cord of two strands laid round each other. */
export function twistedCord(
  run: readonly Pt[],
  wide: number,
  [one, other, ink]: readonly [string, string, string],
  turns: number,
) {
  const d = smooth(run, false);
  const strands = placesOn(run, turns)
    .map((place, i, all) => {
      const next = all[i + 1];
      return next
        ? `M${p(moved(place, -wide * 0.42))}L${p(moved(next, wide * 0.42))}`
        : "";
    })
    .join("");
  return (
    line(d, ink, wide + 3) +
    line(d, one, wide) +
    `<path d="${strands}" fill="none" stroke="${other}" stroke-width="${n(wide * 0.36)}" stroke-linecap="round"/>`
  );
}
