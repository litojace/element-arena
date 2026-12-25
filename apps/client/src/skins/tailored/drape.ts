import { smooth, type Pt } from "../../champion-redesign/kit";

/**
 * A cloth as it goes round a body: what is printed, woven or sewn on it is
 * placed by how far round (u, -1 the left edge, 0 the middle, 1 the right)
 * and how far down (v, in art units), so that it narrows toward the edges and
 * sags with the belly instead of lying on it like a stamp.
 */
/** At this height the cloth reaches from `left` to `right`; its middle hangs `sag` lower than its edges. */
export type DrapeRow = readonly [
  y: number,
  left: number,
  right: number,
  sag: number,
];
export interface Spot {
  x: number;
  y: number;
  /** How narrow the cloth is seen here: 1 facing the viewer, 0 at the edge. */
  narrow: number;
  /** How steeply the cloth's level runs here. */
  slope: number;
}
const n = (v: number) => +v.toFixed(2);

export function drape(rows: readonly DrapeRow[]) {
  const rowAt = (y: number) => {
    let i = rows.findIndex(([at]) => at >= y);
    if (i < 0) i = rows.length - 1;
    if (!i) i = 1;
    const a = rows[i - 1],
      b = rows[i],
      t = (y - a[0]) / (b[0] - a[0]);
    return [1, 2, 3].map((c) => a[c] + (b[c] - a[c]) * t);
  };
  const spot = (u: number, v: number): Spot => {
    const [left, right, sag] = rowAt(v),
      half = (right - left) / 2,
      turn = (u * Math.PI) / 2,
      narrow = Math.cos(turn);
    return {
      x: left + half + half * Math.sin(turn),
      y: v + sag * narrow,
      narrow,
      slope: (-sag * Math.sin(turn)) / (half * Math.max(0.2, narrow)),
    };
  };
  const along = (v: number, u0 = -1, u1 = 1, count = 9): Pt[] =>
    Array.from({ length: count }, (_, i): Pt => {
      const { x, y } = spot(u0 + ((u1 - u0) * i) / (count - 1), v);
      return [x, y];
    });
  /** Points of a motif drawn round (0, 0), laid on the cloth at (u, v), each where the cloth has it. */
  const onto = (points: readonly Pt[], u: number, v: number): Pt[] =>
    points.map(([px, py]): Pt => {
      const [left, right] = rowAt(v + py);
      const { x, y } = spot(u + (px * 4) / (Math.PI * (right - left)), v + py);
      return [x, y];
    });
  return {
    spot,
    along,
    onto,
    /** A level line round the cloth. */
    level: (v: number, u0?: number, u1?: number) =>
      smooth(along(v, u0, u1), false),
    /** A band round the cloth between two heights. */
    band: (v0: number, v1: number, u0?: number, u1?: number) =>
      `${smooth(along(v0, u0, u1), false)}${smooth(along(v1, u0, u1).reverse(), false).replace("M", "L")}Z`,
    /** A line down the cloth, `u` round it. */
    down: (u: number, v0: number, v1: number, count = 5): Pt[] =>
      Array.from({ length: count }, (_, i): Pt => {
        const { x, y } = spot(u, v0 + ((v1 - v0) * i) / (count - 1));
        return [x, y];
      }),
  };
}
export type Drape = ReturnType<typeof drape>;

/** A motif drawn round (0, 0), sewn on at a spot: narrowed and sheared with the cloth. */
export const sewn = (art: string, { x, y, narrow, slope }: Spot, size = 1) => {
  const across = Math.max(0.16, narrow) * size;
  return `<g transform="matrix(${n(across)} ${n(slope * across)} 0 ${n(size)} ${n(x)} ${n(y)})">${art}</g>`;
};
