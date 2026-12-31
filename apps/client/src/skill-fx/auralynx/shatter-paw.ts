import { smoothstep } from "../../animation/fade-curves";
import { shard } from "../../fx-bits/crystal";
import { fxFor } from "../../fx-engine";
import { TAU, hash, type G } from "../../fx-kits";
import { BandShape } from "../../graphics-list/band-shape";
import type { CrystalTones } from "../../ultimate-fx/crystal";
import { SQ, type Pt } from "../../ultimate-fx/solids";
import type { MoveFx } from "../move";
import { facetTones, splinters } from "./splinters";

/**
 * Shatter Paw: a lynx's paw of crystal, claws out, slaps the floor under
 * whoever is in reach, seen from above. The floor cracks out from under it,
 * and the paw breaks up and flies on along the blow. It lies on the ground,
 * so faces stay clear.
 */
/** Seconds: down flat, breaking, and the cracks gone. */
const DOWN = 0.05,
  BREAKS = 0.2,
  LASTS = 0.75;
const INK = 0x2c2358;
/** Its size, and how far ahead of its middle its claws end at size 1 (px). */
const PAW = 1.15,
  CLAWS = 52;
/** How many cracks, how far the longest runs, the ring that joins them, and how
 * far from its middle they start (px). */
const CRACKS = 9,
  SPREAD = 88,
  RING = 44,
  HEART = 5;

/** Where a spot of the paw lies: `along` toward the claws, `side` across. */
type Place = (along: number, side: number) => Pt;

/** A cut stone seen from above: a bevelled rim and a flat table. */
function stone(
  g: G,
  place: Place,
  along: number,
  side: number,
  long: number,
  wide: number,
  tones: CrystalTones,
  alpha: number,
) {
  const n = 7,
    pts = (size: number) =>
      Array.from({ length: n }, (_, i) => {
        const a = ((i + 0.5) / n) * TAU;
        return place(
          along + Math.cos(a) * long * size,
          side + Math.sin(a) * wide * size,
        );
      }),
    rim = pts(1),
    table = pts(0.58),
    middle = place(along, side);
  g.lineStyle(4, tones.ink, alpha).strokePoints(rim, true, true);
  rim.forEach((p, i) => {
    const q = rim[(i + 1) % n],
      // Lit where the bevel faces up and left.
      up =
        -((p.x + q.x) / 2 - middle.x) * 0.6 -
        ((p.y + q.y) / 2 - middle.y) * 0.8,
      tone = up > 3 ? tones.lit : up < -3 ? tones.shade : tones.mid;
    g.fillStyle(tone, alpha).fillPoints(
      [p, q, table[(i + 1) % n], table[i]],
      true,
    );
  });
  g.fillStyle(tones.lit, alpha).fillPoints(table, true);
  g.lineStyle(1.2, tones.core, 0.9 * alpha).strokePoints(table, true, true);
}

/** The paw, claws forward: a broad pad, four toes, four claws. */
export function paw(
  g: G,
  place: Place,
  angle: number,
  color: number,
  size: number,
  alpha: number,
) {
  const toes = [
    { along: 9, side: -25 },
    { along: 23, side: -9.5 },
    { along: 23, side: 9.5 },
    { along: 9, side: 25 },
  ];
  toes.forEach(({ along, side }, i) => {
    const at = place(along + 17, side * 1.12);
    shard(
      g,
      at,
      angle - side * 0.008,
      24 * size,
      4.6 * size,
      0.2,
      facetTones(color, i),
      alpha,
    );
  });
  stone(g, place, -15, 0, 25, 30, facetTones(color, 1), alpha);
  toes.forEach(({ along, side }, i) =>
    stone(g, place, along, side, 13, 11, facetTones(color, i), alpha),
  );
}

/** A jagged line across the floor from one spot to another. */
function jagged(from: Pt, to: Pt, jog: number, seed: number): Pt[] {
  const n = 5,
    long = Math.hypot(to.x - from.x, to.y - from.y) || 1,
    [nx, ny] = [-(to.y - from.y) / long, (to.x - from.x) / long];
  return Array.from({ length: n + 1 }, (_, i) => {
    const k = i / n,
      // One way, then the other: a break, never a bend.
      off =
        i === 0 || i === n
          ? 0
          : (i % 2 ? 1 : -1) * jog * (0.35 + hash(seed + i * 2.3));
    return {
      x: from.x + (to.x - from.x) * k + nx * off,
      y: from.y + (to.y - from.y) * k + ny * off,
    };
  });
}

/** A gap in the floor: its two lips, from where it starts to its end. */
type Gap = readonly (readonly [Pt, Pt])[];
/** A gap along `line`, `wide` where it starts and closing toward its end. */
function gap(line: Pt[], wide: number, ends = 0): Gap {
  const [a, b] = [line[0], line[line.length - 1]],
    long = Math.hypot(b.x - a.x, b.y - a.y) || 1,
    [nx, ny] = [-(b.y - a.y) / long, (b.x - a.x) / long];
  return line.map((p, i) => {
    const w = wide + (ends - wide) * (i / (line.length - 1));
    return [
      { x: p.x + nx * w, y: p.y + ny * w },
      { x: p.x - nx * w, y: p.y - ny * w },
    ];
  });
}

/**
 * The floor broken under it: gaps that run out jagged and uneven, fork, and
 * are joined by a broken ring, none further off than her reach. They start
 * `from` px out from its middle.
 */
function brokenFloor(
  at: Pt,
  reach: (way: number) => number,
  from: number,
  seed: number,
): Gap[] {
  const spot = (way: number, d: number): Pt => ({
      x: at.x + Math.cos(way) * d,
      y: at.y + Math.sin(way) * d,
    }),
    ways = Array.from(
      { length: CRACKS },
      (_, i) => ((i + 0.7 * hash(seed + i * 1.3)) / CRACKS) * TAU,
    ),
    far = ways.map(
      (way, i) => reach(way) * (i % 2 ? 0.62 : 0.85 + 0.15 * hash(seed + i)),
    ),
    ring = ways.map((way, i) => spot(way, Math.min(RING, far[i] * 0.8)));
  return ways.flatMap((way, i) => {
    const own = seed + i * 7,
      fork = far[i] * 0.55,
      turn = (hash(own) < 0.5 ? -1 : 1) * 0.38,
      next = (i + 1) % CRACKS;
    return [
      gap(jagged(spot(way, from), spot(way, far[i]), 5, own), 6.5),
      ...(fork > from
        ? [
            gap(
              jagged(spot(way, fork), spot(way + turn, far[i] * 0.9), 3, own),
              3.2,
            ),
          ]
        : []),
      ...(hash(own + 3) < 0.7
        ? [gap(jagged(ring[i], ring[next], 3, own + 5), 2.4, 1.2)]
        : []),
    ];
  });
}

/** Where the splinters start: this far behind the paw's middle, px. */
const HEEL = 32;

/** Written over by each gap in turn: no path to cut up every frame. */
const band = new BandShape();
/** Those gaps, dark, their near lips catching her crystal's light. */
function cracks(g: G, gaps: Gap[], color: number, alpha: number) {
  const fill = (dx: number, dy: number) => {
    for (const lips of gaps) {
      band.begin();
      for (const [a, b] of lips) band.add(a.x, a.y, b.x, b.y);
      band.fill(g, dx, dy);
    }
  };
  g.fillStyle(facetTones(color, 1).lit, 0.9 * alpha);
  fill(1.2, 2.2);
  g.fillStyle(INK, alpha);
  fill(0, 0);
}

const cast: MoveFx["cast"] = (scene, a, x, y, angle, color, shot, at) => {
  const fx = fxFor(scene),
    here = at?.() ?? { x, y },
    seed = hash(x * 3 + y) * 70,
    [dx, dy] = [Math.cos(angle), Math.sin(angle)],
    // Its claws end at her reach; it stays where it struck.
    out = a.range - CLAWS * PAW,
    floor = { x: here.x + dx * out, y: here.y + 14 + dy * out },
    /** How far a crack may run that way and still be within her reach. */
    reach = (way: number) => {
      const along = Math.cos(way - angle) * out;
      return Math.min(
        SPREAD,
        Math.sqrt(along * along + a.range * a.range - out * out) - along,
      );
    };
  const broken = brokenFloor(floor, reach, HEART, seed);
  fx.shake(180, 0.0055);
  shot(LASTS * 1000, (k) => {
    const t = k * LASTS,
      down = smoothstep(-DOWN, DOWN, t),
      size = PAW * (1.3 - 0.3 * down),
      breaks = smoothstep(BREAKS - 0.02, BREAKS + 0.03, t),
      whole = down * (1 - breaks),
      place: Place = (along, side) => ({
        x: floor.x + (dx * along - dy * side) * size,
        y: floor.y + (dy * along + dx * side) * size * SQ - (1 - down) * 26,
      });
    // Under the paw, on the same floor: the paw is painted after them. They
    // are all there from the blow on; it breaking up only bares their middle.
    cracks(
      fx.ground,
      broken,
      color,
      smoothstep(0, DOWN, t) * (1 - smoothstep(0.5, 1, k)),
    );
    if (whole > 0) paw(fx.ground, place, angle, color, size, whole);
    if (t > BREAKS)
      // Thrown on along the arc, and no further than her reach.
      splinters(
        fx,
        { x: floor.x - dx * HEEL, y: floor.y - 5 - dy * HEEL * SQ },
        5,
        fx.lavish ? 3 : 2,
        // The furthest goes 1.2 times this (`chips`): to her claws' tips.
        ((CLAWS * PAW + HEEL) / 1.2) * (fx.reduced ? 0.6 : 1),
        25,
        t - BREAKS,
        LASTS - BREAKS,
        seed,
        color,
        { way: angle, wide: 1.2 },
      );
  });
};

export const shatterPaw: MoveFx = { cast, hit: () => undefined };
