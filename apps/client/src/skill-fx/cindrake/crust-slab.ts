import { mixColour } from "../../animation/colour-cycle";
import { hash, type G } from "../../fx-kits";
import type { FireTones } from "../../ultimate-fx/flames";
import { SQ, type Pt } from "../../ultimate-fx/solids";

/** Cooled crust, as thick as a paving stone, with fire on its broken side. */
const CRUST = { lit: 0xa8705a, body: 0x6e4032, shade: 0x3f2018, ink: 0x24100b };

export interface Slab {
  /** Where it hinges on the floor, and the way it leans out from there. */
  foot: Pt;
  way: number;
  long: number;
  wide: number;
  /** How far it is raised: 0 lies flat, a quarter turn stands on end. */
  tilt: number;
  seed: number;
}
/** A slab of crust; `heat` lights its broken edge. */
export function crustSlab(
  g: G,
  { foot, way, long, wide, tilt, seed }: Slab,
  heat: number,
  tones: FireTones,
  alpha: number,
) {
  if (alpha <= 0) return;
  const flat = Math.cos(tilt),
    along = {
      x: Math.cos(way) * long * flat,
      y: Math.sin(way) * long * flat * SQ - Math.sin(tilt) * long,
    },
    side = { x: -Math.sin(way) * wide, y: Math.cos(way) * wide * SQ },
    at = (u: number, v: number): Pt => ({
      x: foot.x + along.x * u + side.x * v,
      y: foot.y + along.y * u + side.y * v,
    }),
    top = [
      at(0, -0.44),
      at(0.5, -0.56 + 0.12 * hash(seed)),
      at(0.92 + 0.1 * hash(seed + 1), -0.26),
      at(0.86 + 0.14 * hash(seed + 2), 0.2),
      at(0.46, 0.54 - 0.1 * hash(seed + 3)),
      at(0, 0.44),
    ],
    under = top.map((p) => ({ x: p.x, y: p.y + 6 }));
  // Lit when its face is turned up and to the left.
  const light = 0.5 - 0.5 * Math.cos(way - 0.75) * Math.sin(tilt);
  g.lineStyle(4, CRUST.ink, alpha)
    .strokePoints(under, true, true)
    .strokePoints(top, true, true);
  g.fillStyle(mixColour(CRUST.shade, tones.body, heat), alpha).fillPoints(
    under,
    true,
  );
  g.fillStyle(mixColour(CRUST.body, CRUST.lit, light), alpha).fillPoints(
    top,
    true,
  );
  // A crack across it, and the fire along the edge it broke from.
  g.lineStyle(1.8, CRUST.ink, 0.7 * alpha).strokePoints(
    [at(0.2, -0.3), at(0.5, 0.02), at(0.8, -0.04)],
    false,
  );
  g.lineStyle(3, tones.gold, heat * alpha).lineBetween(
    top[0].x,
    top[0].y,
    top[5].x,
    top[5].y,
  );
}
