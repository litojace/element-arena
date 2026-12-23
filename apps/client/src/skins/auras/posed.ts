import {
  drawsTriangles,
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

/** Poses in a whole turn: under a degree apart, too fine to see it step. A prime,
 *  so things spread round the ring don't all step in one frame.
 *  Each takes about 3 KB. */
const POSES = 431;
/** One pose's triangles, round its own middle at its own size. */
interface Kept {
  /** Three numbers a color: the color, how strong, where its corners end. */
  tones: number[];
  corners: Float32Array;
}

function keep(draw: (g: G) => void): Kept {
  const tones: number[] = [],
    corners: number[] = [];
  const g = {
    ...TRIANGLES,
    fillStyle(color: number, alpha = 1) {
      tones.push(color, alpha, corners.length);
      return g;
    },
    fillTriangle(...at: number[]) {
      corners.push(...at);
      tones[tones.length - 1] = corners.length;
      return g;
    },
  };
  draw(g as unknown as G);
  return { tones, corners: Float32Array.from(corners) };
}

/** Make it once, beside the drawing. It is put at `p`, `k` times as large. */
export function posed(draw: Pose) {
  /** By floor (a match's, the Plaza's), then by pose. */
  const floors = new Map<number, Kept[]>();
  return (g: G, s: AuraStage, p: Pt, a: number, k: number) => {
    // A 2D canvas takes whole shapes, and shows one or two of these.
    if (!drawsTriangles(g)) {
      draw(g, { ...s, x: p.x, y: p.y }, a, k);
      return;
    }
    let poses = floors.get(s.flat);
    if (!poses) floors.set(s.flat, (poses = []));
    const n = ((Math.round((a / TAU) * POSES) % POSES) + POSES) % POSES,
      { tones, corners } = (poses[n] ??= keep((to) =>
        draw(to, { ...s, x: 0, y: 0 }, (n / POSES) * TAU, 1),
      ));
    let i = 0;
    for (let t = 0; t < tones.length; t += 3) {
      g.fillStyle(tones[t], tones[t + 1]);
      for (; i < tones[t + 2]; i += 6)
        g.fillTriangle(
          p.x + corners[i] * k,
          p.y + corners[i + 1] * k,
          p.x + corners[i + 2] * k,
          p.y + corners[i + 3] * k,
          p.x + corners[i + 4] * k,
          p.y + corners[i + 5] * k,
        );
    }
  };
}
