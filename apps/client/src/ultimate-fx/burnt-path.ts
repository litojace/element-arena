import { smoothstep } from "../animation/fade-curves";
import { StillDrawings } from "../graphics-list/still-drawings";
import type { Zone } from "@arena/shared";
import type { Fx } from "../fx-engine";
import { TAU, hash } from "../fx-kits";
import { FIRE } from "../fire/tones";
import { rounded, thinned } from "./rounded";
import { SQ, onDisc, type Pt } from "./solids";
import { drawSoot, sootOf, type Soot } from "./soot";

/** The burns Sunfire Pillar leaves in the floor where it has stood. */
const INK = 0x3a1408;

/** Where the pillar has stood, and when (ms). */
export interface BurntSpot {
  x: number;
  y: number;
  at: number;
  /** Its place along the way: it picks the spot's tears, each in its turn. */
  nth: number;
  burns?: Burn[];
}
/** How long a burnt spot stays (ms), and how long it glows. */
const BURNT = 2400,
  GLOWS = 900;
/** How dark each of the torn layers is that a burn is made of. */
const SOOT = Array.from({ length: 7 }, (_, layer) => 0.1 + 0.022 * layer);
/** A spot's two burns, the great one and the one thrown off beside it: how
 * wide at least and how much more at most (1 is the pillar's radius). */
const SIZES = [
  { least: 0.38, more: 0.12 },
  { least: 0.15, more: 0.1 },
];
/** How many different burns there are of each size. They take turns, so none
 * lies near its own twin, and each is seen both ways round and a little
 * wider or narrower. */
const TEARS = 6;
/** What nobody sees missing from a burn's soft edge (a share of the
 * pillar's radius: 0.2 world units). */
const UNSEEN = 0.2 / 90;

export function walked(path: BurntSpot[], z: Zone, now: number) {
  const last = path[path.length - 1];
  if (!last || Math.hypot(z.x - last.x, z.y - last.y) > z.radius * 0.5)
    path.push({
      x: z.x,
      y: z.y,
      at: now,
      nth: last ? last.nth + 1 : Math.floor(hash(z.id) * TEARS),
    });
  while (path.length && now - path[0].at > BURNT) path.shift();
}

/** One burn in the floor. */
interface Burn {
  at: Pt;
  tear: Tear;
  /** How wide it lies, and which way round (1 or -1). */
  wide: number;
  way: number;
  /** How long it stays (ms). */
  leaves: number;
}
/** A burn torn once, 1 wide: its soot, then the edges of what glows. */
interface Tear {
  soot: Soot;
  deep: Pt[];
  gold: Pt[];
}
function tornAt(seed: number, unseen: number): Tear {
  // Every layer is torn its own way, so no two edges run side by side.
  const torn = (share: number, layer: number, n = 11) =>
    thinned(
      rounded(
        Array.from({ length: n }, (_, i) =>
          onDisc(
            0,
            0,
            share * (0.55 + 0.75 * hash(seed + layer * 31 + i * 3.7)),
            ((i + 0.5 * hash(seed + layer * 7)) / n) * TAU,
          ),
        ),
      ),
      unseen,
    );
  return {
    soot: sootOf(
      SOOT.map((_, layer) =>
        torn(1.2 - (0.85 * layer) / (SOOT.length - 1), layer),
      ),
      SOOT,
    ),
    deep: torn(0.62, 9),
    gold: torn(0.3, 10),
  };
}
const tears: Tear[] = [];
/** Tear `n` of the burns of size `s`: torn the first time it is needed, and
 * from then on only put in place. */
const tearOf = (s: number, n: number) =>
  (tears[s * TEARS + n] ??= tornAt(
    (s * TEARS + n) * 101,
    // A small burn needs fewer points to look as soft.
    UNSEEN / (SIZES[s].least + SIZES[s].more),
  ));

/** The burns of one spot: a great one where the pillar stood, and a small one
 * thrown off beside it. */
function burnsOf(p: BurntSpot, r: number, seed: number): Burn[] {
  const big = hash(seed + p.at * 0.37);
  return SIZES.map(({ least, more }, n) => {
    const off = hash(seed + p.at * 0.11 + n * 5) - 0.5,
      own = seed + p.at + n * 17;
    return {
      at: {
        x: p.x + (n ? 0.5 : 0.12) * off * r,
        y: p.y + (n ? Math.sign(off) * 0.5 : 0.3 * off) * r * SQ,
      },
      tear: tearOf(n, p.nth % TEARS),
      wide: r * (least + more * big),
      way: hash(own * 0.29) < 0.5 ? 1 : -1,
      leaves: BURNT * (0.55 + 0.45 * hash(p.at * 0.7 + n * 3)),
    };
  });
}

/** The tears' edges as they are drawn, by the edges themselves. */
const drawn = new StillDrawings<Pt[] | Soot>(3 * TEARS * SIZES.length);

/** One burn in the floor: soot with a torn edge, darker toward its middle. */
function drawBurn(fx: Fx, burn: Burn, alpha: number, hot: number) {
  if (alpha <= 0) return;
  const g = fx.floorSolid,
    { x, y } = burn.at,
    { soot, deep, gold } = burn.tear,
    laid = (grown: number) => ({
      wider: burn.way * burn.wide * grown,
      higher: burn.wide * grown,
    }),
    glow = (edge: Pt[], color: number, share: number, grown: number) =>
      drawn.put(
        g,
        edge,
        x,
        y,
        share * hot * alpha,
        (g, alpha) => g.fillStyle(color, alpha).fillPoints(edge, true),
        laid(grown),
      );
  drawn.put(
    g,
    soot,
    x,
    y,
    alpha,
    (g, alpha) => drawSoot(g, soot, INK, alpha),
    laid(1),
  );
  if (hot <= 0) return;
  glow(deep, FIRE.deep, 0.85, 1);
  glow(gold, FIRE.gold, 0.8, hot);
}

/** The way it came: burns of their own sizes, each going out in its place. */
export function burntPath(
  fx: Fx,
  path: BurntSpot[],
  r: number,
  seed: number,
  /** How much of it still shows. */
  left = 1,
) {
  for (const p of path) {
    const old = fx.time - p.at;
    // Laid out once, when it is first burnt.
    p.burns ??= burnsOf(p, r, seed);
    for (const burn of p.burns)
      drawBurn(
        fx,
        burn,
        left * (1 - smoothstep(burn.leaves - 700, burn.leaves, old)),
        1 - smoothstep(0, GLOWS, old),
      );
  }
}
