import {
  drawsTriangles,
  LEAST_FLAT,
  TAU,
  TRIANGLES,
  type AuraStage,
  type G,
  type Pt,
} from "./aura-kit";

/**
 * A little thing that turns as it goes round the fighter, a pony or a snail.
 * How it looks depends only on where round the ring it is, so a match works
 * each of its poses out once, and then only puts it in its place.
 */
/** Draws the thing round `s.x`, `s.y`, at angle `a` of the ring, `k` times as
 *  large: with `shape`, `strip` and what is made of them, no blends. */
export type Pose = (g: G, s: AuraStage, a: number, k: number) => void;

/** Poses in a whole turn: a quarter of a degree apart, so what turns moves
 *  under a tenth of a unit between two, and is never seen to step. A prime, so things
 *  spread round the ring don't all step in one frame. Each takes 1 to 2 KB. */
const POSES = 1499;
/** How finely a pose keeps its corners, in parts of a unit. */
const PARTS = 128;
/** One pose's triangles, round its own middle at its own size. */
interface Kept {
  /** Each color in turn, how strong it is and where its corners end. */
  colors: Uint32Array;
  alphas: Float32Array;
  ends: Uint16Array;
  corners: Int16Array;
}

function keep(draw: (g: G) => void): Kept {
  const colors: number[] = [],
    alphas: number[] = [],
    ends: number[] = [],
    corners: number[] = [];
  const g = {
    ...TRIANGLES,
    fillStyle(color: number, alpha = 1) {
      // Several parts of one color in a row are one fill.
      if (colors.at(-1) === color && alphas.at(-1) === alpha) return g;
      colors.push(color);
      alphas.push(alpha);
      ends.push(corners.length);
      return g;
    },
    fillTriangle(...at: number[]) {
      for (const v of at) corners.push(Math.round(v * PARTS));
      ends[ends.length - 1] = corners.length;
      return g;
    },
  };
  draw(g as unknown as G);
  return {
    colors: Uint32Array.from(colors),
    alphas: Float32Array.from(alphas),
    ends: Uint16Array.from(ends),
    corners: Int16Array.from(corners),
  };
}

/** Make it once, beside the drawing. It is put at `p`, `k` times as large. How
 *  deep it looks comes from `LEAST_FLAT`, the same on every floor, as all that
 *  goes round is; one that `lies` on the floor is as flat as the floor. */
export function posed(draw: Pose, { lies = false } = {}) {
  /** By how flat it is drawn, then by pose. */
  const floors = new Map<number, Kept[]>();
  return (g: G, s: AuraStage, p: Pt, a: number, k: number) => {
    const flat = lies ? s.flat : LEAST_FLAT;
    // A 2D canvas takes whole shapes, and shows one or two of these.
    if (!drawsTriangles(g)) {
      draw(g, { ...s, x: p.x, y: p.y, flat }, a, k);
      return;
    }
    let poses = floors.get(flat);
    if (!poses) floors.set(flat, (poses = []));
    const n = ((Math.round((a / TAU) * POSES) % POSES) + POSES) % POSES,
      { colors, alphas, ends, corners } = (poses[n] ??= keep((to) =>
        draw(to, { ...s, x: 0, y: 0, flat }, (n / POSES) * TAU, 1),
      ));
    const size = k / PARTS;
    let i = 0;
    for (let c = 0; c < colors.length; c++) {
      g.fillStyle(colors[c], alphas[c]);
      for (; i < ends[c]; i += 6)
        g.fillTriangle(
          p.x + corners[i] * size,
          p.y + corners[i + 1] * size,
          p.x + corners[i + 2] * size,
          p.y + corners[i + 3] * size,
          p.x + corners[i + 4] * size,
          p.y + corners[i + 5] * size,
        );
    }
  };
}
