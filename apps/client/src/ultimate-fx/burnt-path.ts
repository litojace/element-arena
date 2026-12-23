import { smoothstep } from "../animation/fade-curves";
import { StillDrawings } from "../graphics-list/still-drawings";
import type { Zone } from "@arena/shared";
import type { Fx } from "../fx-engine";
import { TAU, hash } from "../fx-kits";
import { FIRE } from "./flames";
import { rounded, thinned } from "./rounded";
import { SQ, onRing, type Pt } from "./solids";

/** The burns Sunfire Pillar leaves in the floor where it has stood. */
const INK = 0x3a1408;

/** Where the pillar has stood, and when (ms). */
export interface BurntSpot {
  x: number;
  y: number;
  at: number;
  burns?: Burn[];
}
/** How long a burnt spot stays (ms), and how long it glows. */
const BURNT = 2400,
  GLOWS = 900;
/** How many thin layers a burn is laid in. */
const SOOT = 7;
/** What nobody sees missing from a burn's soft edge (world units). */
const UNSEEN = 0.2;

export function walked(path: BurntSpot[], z: Zone, now: number) {
  const last = path[path.length - 1];
  if (!last || Math.hypot(z.x - last.x, z.y - last.y) > z.radius * 0.5)
    path.push({ x: z.x, y: z.y, at: now });
  while (path.length && now - path[0].at > BURNT) path.shift();
}

/** One burn's torn edges, from its middle: every layer of soot, thin at its
 * edge so it is part of the floor and not a plate on it, then what glows. */
interface Burn {
  at: Pt;
  soot: Pt[][];
  deep: Pt[];
  gold: Pt[];
  /** How long it stays (ms). */
  leaves: number;
}
function burnAt(at: Pt, wide: number, seed: number, leaves: number): Burn {
  // Every layer is torn its own way, so no two edges run side by side.
  const torn = (share: number, layer: number, n = 11) =>
    thinned(
      rounded(
        Array.from({ length: n }, (_, i) =>
          onRing(
            0,
            0,
            wide * share * (0.55 + 0.75 * hash(seed + layer * 31 + i * 3.7)),
            ((i + 0.5 * hash(seed + layer * 7)) / n) * TAU,
          ),
        ),
      ),
      UNSEEN,
    );
  return {
    at,
    leaves,
    soot: Array.from({ length: SOOT }, (_, layer) =>
      torn(1.2 - (0.85 * layer) / (SOOT - 1), layer),
    ),
    deep: torn(0.62, 9),
    gold: torn(0.3, 10),
  };
}
/** The burns of one spot: a great one where the pillar stood, and a small one
 * thrown off beside it. */
function burnsOf(p: BurntSpot, r: number, seed: number): Burn[] {
  const own = hash(seed + p.at * 0.37);
  return [0.38 + 0.12 * own, 0.15 + 0.1 * own].map((size, n) => {
    const off = hash(seed + p.at * 0.11 + n * 5) - 0.5;
    return burnAt(
      {
        x: p.x + (n ? 0.5 : 0.12) * off * r,
        y: p.y + (n ? Math.sign(off) * 0.5 : 0.3 * off) * r * SQ,
      },
      r * size,
      seed + p.at + n * 17,
      BURNT * (0.55 + 0.45 * hash(p.at * 0.7 + n * 3)),
    );
  });
}

/** Each burn's edges as they are drawn, by the edges themselves. */
const torn = new StillDrawings<Pt[] | Pt[][]>(96);

/** One burn in the floor: soot with a torn edge, darker toward its middle. */
function drawBurn(fx: Fx, burn: Burn, alpha: number, hot: number) {
  if (alpha <= 0) return;
  const g = fx.floorSolid,
    { x, y } = burn.at,
    glow = (edge: Pt[], color: number, share: number, grown: number) =>
      torn.put(
        g,
        edge,
        x,
        y,
        share * hot * alpha,
        (g, alpha) => g.fillStyle(color, alpha).fillPoints(edge, true),
        { wider: grown, higher: grown },
      );
  torn.put(g, burn.soot, x, y, alpha, (g, alpha) =>
    burn.soot.forEach((edge, layer) =>
      g.fillStyle(INK, (0.1 + 0.022 * layer) * alpha).fillPoints(edge, true),
    ),
  );
  if (hot <= 0) return;
  glow(burn.deep, FIRE.deep, 0.85, 1);
  glow(burn.gold, FIRE.gold, 0.8, hot);
}

/** The way it came: burns of their own sizes, each going out in its place. */
export function burntPath(fx: Fx, path: BurntSpot[], r: number, seed: number) {
  for (const p of path) {
    const old = fx.time - p.at;
    // Torn once, when it is first burnt: the edges never change after.
    p.burns ??= burnsOf(p, r, seed);
    for (const burn of p.burns)
      drawBurn(
        fx,
        burn,
        1 - smoothstep(burn.leaves - 700, burn.leaves, old),
        1 - smoothstep(0, GLOWS, old),
      );
  }
}
