import type { G } from "../fx-kits";
import { BandShape } from "../graphics-list/band-shape";
import { roundTable } from "../graphics-list/paths";
import { SQ } from "../ultimate-fx/solids";

/**
 * A wide pool of light on the floor, stronger in steps towards its middle.
 * It looks as ellipses laid one on the other do, but each spot is painted
 * once, at the strength they add up to, and it is cut into short pieces: a
 * wide pool is the most a small move paints (docs/network-performance.md,
 * section 31).
 */
export interface PoolStep {
  /** How far it reaches across. */
  r: number;
  alpha: number;
}
/** Light this faint shows no corners at 32. A pool's own edge has some to see
 * up close (1.6 px in 330): draw its line over them (floorEdge). */
const CORNERS = 32;
/** Two steps meet along every other corner; slivers fill the round. */
const COARSE = 2;

const ring = new BandShape();

/** `steps` from the widest in. */
export function lightPool(
  g: G,
  x: number,
  y: number,
  color: number,
  steps: PoolStep[],
) {
  const round = roundTable(CORNERS),
    acrossAt = (r: number, i: number) => x + r * round[(i % CORNERS) * 2],
    downAt = (r: number, i: number) =>
      y + r * SQ * round[(i % CORNERS) * 2 + 1],
    /** What a corner `half` way along lies past each chord `from` long,
     * then past each half of it, until chords are `to` long. */
    slivers = (r: number, from: number, to: number) => {
      for (let chord = from; chord > to; chord /= 2)
        for (let i = 0; i < CORNERS; i += chord)
          g.fillTriangle(
            acrossAt(r, i),
            downAt(r, i),
            acrossAt(r, i + chord / 2),
            downAt(r, i + chord / 2),
            acrossAt(r, i + chord),
            downAt(r, i + chord),
          );
    };
  let through = 1;
  steps.forEach(({ r, alpha }, n) => {
    // Its round edge lies on the step outside it, which stops at the chords.
    g.fillStyle(color, alpha);
    slivers(r, COARSE, 1);
    // Inside the chords no other step lies under it.
    through *= 1 - alpha;
    g.fillStyle(color, 1 - through);
    const inner = steps[n + 1]?.r;
    if (inner === undefined) return slivers(r, CORNERS / 2, COARSE);
    ring.begin();
    for (let i = 0; i <= CORNERS; i += COARSE)
      ring.add(
        acrossAt(r, i),
        downAt(r, i),
        acrossAt(inner, i),
        downAt(inner, i),
      );
    ring.fill(g);
  });
}
