import { smoothstep } from "../../animation/fade-curves";
import { shard } from "../../fx-bits/crystal";
import { fxFor } from "../../fx-engine";
import { TAU, hash, type G } from "../../fx-kits";
import type { CrystalTones } from "../../ultimate-fx/crystal";
import { SQ, type Pt } from "../../ultimate-fx/solids";
import type { MoveFx } from "../move";
import { facetTones, splinters } from "./splinters";

/**
 * Shatter Paw: a lynx's paw of crystal, claws out, slaps the floor under
 * whoever is in reach, seen from above. The floor cracks in a star and the
 * paw breaks up on it. It lies on the ground, so faces stay clear.
 */
/** Seconds: down flat, breaking, and the cracks gone. */
const DOWN = 0.05,
  BREAKS = 0.2,
  LASTS = 0.75;
const INK = 0x2c2358;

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
function paw(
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

/** The floor cracked in a star under it, each crack thinning to a point. */
function cracks(
  g: G,
  at: Pt,
  r: number,
  seed: number,
  color: number,
  alpha: number,
) {
  // Dark, with her light at the bottom of it.
  for (const [half, tone] of [
    [4.2, INK],
    [1.7, facetTones(color, 1).lit],
  ])
    for (let i = 0; i < 8; i++) {
      const way = ((i + 0.6 * hash(seed + i)) / 8) * TAU,
        far = r * (0.62 + 0.38 * hash(seed + i * 5)),
        side = (s: number) =>
          [
            [0.12, 0],
            [0.42, 0.2],
            [0.66, -0.1],
            [1, 0.08],
          ].map(([k, off]) => {
            const wide = s * half * (1 - k) ** 0.7;
            return {
              x: at.x + Math.cos(way + off) * far * k - Math.sin(way) * wide,
              y:
                at.y +
                (Math.sin(way + off) * far * k + Math.cos(way) * wide) * SQ,
            };
          });
      g.fillStyle(tone, 0.9 * alpha).fillPoints(
        [...side(1), ...side(-1).reverse()],
        true,
      );
    }
}

const cast: MoveFx["cast"] = (scene, a, x, y, angle, color, shot, at) => {
  const fx = fxFor(scene),
    here = at?.() ?? { x, y },
    seed = hash(x * 3 + y) * 70,
    [dx, dy] = [Math.cos(angle), Math.sin(angle)],
    // Its claws end at her reach; it stays where it struck.
    floor = {
      x: here.x + dx * (a.range - 48),
      y: here.y + 14 + dy * (a.range - 48),
    };
  fx.shake(160, 0.0045);
  shot(LASTS * 1000, (k) => {
    const t = k * LASTS,
      down = smoothstep(-DOWN, DOWN, t),
      size = 1.3 - 0.3 * down,
      whole = down * (1 - smoothstep(BREAKS - 0.02, BREAKS + 0.03, t)),
      place: Place = (along, side) => ({
        x: floor.x + (dx * along - dy * side) * size,
        y: floor.y + (dy * along + dx * side) * size * SQ - (1 - down) * 26,
      });
    cracks(
      fx.floorSolid,
      floor,
      62,
      seed,
      color,
      smoothstep(0, DOWN, t) * (1 - smoothstep(0.45, 1, k)),
    );
    if (whole > 0) paw(fx.ground, place, angle, color, size, whole);
    if (t > BREAKS)
      splinters(
        fx,
        { x: floor.x, y: floor.y - 5 },
        5,
        fx.lavish ? 3 : 2,
        fx.reduced ? 26 : 56,
        16,
        t - BREAKS,
        LASTS - BREAKS,
        seed,
        color,
      );
  });
};

export const shatterPaw: MoveFx = { cast, hit: () => undefined };
