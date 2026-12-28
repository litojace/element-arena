// The amber that grows in it: on its chest, where it can be hurt, and out of
// its crown.
import { vec, type Vec } from "../kit/view";
import { noise, tones, type Rgb } from "../sculpt/materials";
import type { Lit, Part } from "../sculpt/scene";
import { any, crystal, near, posed } from "../sculpt/shapes";
import type { Stuff } from "./palette";

/** One crystal of a cluster: how it leans (across, to us), its size, and how far across it stands. */
export type Spike = [
  roll: number,
  tip: number,
  tall: number,
  wide: number,
  dx: number,
];
/** A cut face of crystal: each side one clear tone, with a lit edge. */
function facets(m: Stuff, glow: number) {
  const tone = tones(m.amber);
  return (h: Lit): Rgb => {
    const turned = h.seen.x * -0.62 + h.seen.y * 0.5 + h.seen.z * 0.25,
      lit = 0.44 + turned * 0.6 + (h.open - 1) * 0.25 + h.sun * 0.1,
      vein = noise(vec(h.p.x * 0.2, h.p.y * 0.05, h.p.z * 0.2), 3) - 0.5;
    return tone(lit + vein * 0.16 + glow);
  };
}
/** Crystals grown from one place. `glow`: lit from within. */
export function cluster(
  name: string,
  root: Vec,
  spikes: Spike[],
  m: Stuff,
  glow = 0,
): Part {
  const all = any(
      ...spikes.map(([roll, tip, tall, wide, dx]) =>
        posed(vec(root.x + dx, root.y, root.z), { roll, tip }).field(
          crystal(tall, wide),
        ),
      ),
    ),
    paint = facets(m, glow);
  return {
    name,
    field: near(
      root,
      Math.max(...spikes.map((s) => s[2])) + 12,
      (x, y, z) => all(x, y, z) * 0.85,
    ),
    paint,
    ink: m.pen,
    fold: 2.5,
    feel: 0.3,
  };
}
/** The crystal in its chest, that its wool parts for. `k`: its size. */
export const heart = (at: Vec, m: Stuff, k = 1, glow = 0) =>
  cluster(
    "heart",
    at,
    [
      [0.62, 0.42, 25 * k, 7.5 * k, -9 * k],
      [-0.04, 0.36, 36 * k, 10 * k, 0],
      [-0.7, 0.42, 25 * k, 7.5 * k, 9 * k],
    ],
    m,
    glow,
  );
