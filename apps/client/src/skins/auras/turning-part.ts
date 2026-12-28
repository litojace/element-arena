import {
  drawsTriangles,
  laid,
  strip,
  type AuraStage,
  type G,
  type Pt,
} from "./aura-kit";

/**
 * A flat thing on the floor that turns: a sun's rays, a carousel's stripes.
 * Its triangles are worked out once; a frame only turns and lays them, which
 * is far quicker than cutting every shape anew for every fighter.
 */
/** The two edges of a band, of as many points each. */
export type Band = readonly [one: Pt[], other: Pt[]];
/** Bands of one color, `h` over the floor. */
export interface Sheet {
  h: number;
  color: number;
  alpha?: number;
  bands: Band[];
}

/** Six numbers a triangle, unturned. */
const cut = ({ bands }: Sheet) =>
  bands.flatMap(([one, other]) =>
    one.slice(1).flatMap((q, i) => {
      const [p, r, t] = [one[i], other[i], other[i + 1]];
      return [p, q, r, q, t, r].flatMap(({ x, y }) => [x, y]);
    }),
  );

/** The sheets, the first the lowest. The menus have room for `fine` ones,
 *  with more corners. */
export function turning(few: Sheet[], fine = few) {
  const ready = few.map((sheet) => ({ ...sheet, at: cut(sheet) }));
  return (g: G, s: AuraStage, turn: number) => {
    if (!drawsTriangles(g)) {
      for (const { h, color, alpha, bands } of fine) {
        const down = laid(s, turn, h);
        for (const [one, other] of bands)
          strip(g, one.map(down), other.map(down), color, alpha);
      }
      return;
    }
    const [c, n] = [Math.cos(turn), Math.sin(turn)],
      [cy, ny] = [c * s.flat, n * s.flat];
    for (const { h, color, alpha = 1, at } of ready) {
      const top = s.y - h;
      g.fillStyle(color, alpha);
      for (let i = 0; i < at.length; i += 6)
        g.fillTriangle(
          s.x + at[i] * c - at[i + 1] * n,
          top + at[i] * ny + at[i + 1] * cy,
          s.x + at[i + 2] * c - at[i + 3] * n,
          top + at[i + 2] * ny + at[i + 3] * cy,
          s.x + at[i + 4] * c - at[i + 5] * n,
          top + at[i + 4] * ny + at[i + 5] * cy,
        );
    }
  };
}
