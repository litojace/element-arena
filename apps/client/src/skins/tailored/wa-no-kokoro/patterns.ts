import { flat, line, smooth, type Pt } from "../../../champion-redesign/kit";
import type { Drape } from "../drape";

/**
 * Old patterns the kimonos of this collection share, laid on the cloth so that
 * they turn away with it.
 */
/** One thing on the cloth: how far round, how far down, how big. */
export type Placed = readonly [u: number, v: number, r: number];

/**
 * The snow ring (yukiwa): a round flake whose rim dips in at six places, with
 * the arms of the crystal inside.
 */
const RIM: readonly Pt[] = Array.from({ length: 36 }, (_, i): Pt => {
  const a = (i / 36) * Math.PI * 2,
    dip = 1 - 0.2 * Math.max(0, Math.cos(a * 6)) ** 3;
  return [Math.sin(a) * dip, -Math.cos(a) * dip];
});
export const snowRing = (
  on: Drape,
  [u, v, r]: Placed,
  { fill, rim, arms }: { fill: string; rim: string; arms?: string },
) => {
  const laid = (points: readonly Pt[], size: number) =>
    on.onto(
      points.map(([x, y]): Pt => [x * size, y * size]),
      u,
      v,
    );
  const crystal = Array.from({ length: 3 }, (_, i) => {
    const a = ((i + 0.5) / 3) * Math.PI,
      out: Pt = [Math.sin(a), -Math.cos(a)];
    const [[ax, ay], [bx, by]] = laid([out, [-out[0], -out[1]]], r * 0.6);
    return `M${ax.toFixed(1)} ${ay.toFixed(1)}L${bx.toFixed(1)} ${by.toFixed(1)}`;
  }).join("");
  return (
    flat(smooth(laid(RIM, r)), fill) +
    line(smooth(laid(RIM, r)), rim, r > 5 ? 1.3 : 1.1) +
    (arms ? line(crystal, arms, 1) : "")
  );
};

/**
 * Blue ocean waves (seigaiha): rows of overlapping arcs, one inside another,
 * each row half a wave along and over the one above it.
 */
export const waves = (
  on: Drape,
  {
    from,
    rows,
    tall,
    count,
  }: {
    /** The crest of the first row. */
    from: number;
    rows: number;
    tall: number;
    /** How many waves go round what is seen. */
    count: number;
  },
  { ground, foam }: { ground: string; foam: string },
) => {
  const half = 1 / count,
    n = (v: number) => v.toFixed(1);
  const arc = (mid: number, foot: number, share: number) => {
    const points = Array.from({ length: 7 }, (_, i): Pt => {
      const a = Math.PI * (i / 6);
      const { x, y } = on.spot(
        mid - Math.cos(a) * half * share,
        foot - Math.sin(a) * tall * share,
      );
      return [x, y];
    });
    return points;
  };
  let art = "";
  for (let row = 0; row < rows; row++) {
    const foot = from + tall + row * tall * 0.62;
    let fills = "",
      crests = "";
    for (let i = 0; i <= count; i++) {
      const mid = -1 + (2 * i + (row % 2 ? 1 : 0)) / count;
      if (mid > 1.01) continue;
      const wave = arc(mid, foot, 1),
        [x, y] = wave[6];
      fills += `${smooth(wave, false)}L${n(x)} ${n(y + tall)}L${n(wave[0][0])} ${n(wave[0][1] + tall)}Z`;
      crests += smooth(wave, false) + smooth(arc(mid, foot, 0.52), false);
    }
    art += flat(fills, ground) + line(crests, foam, 1.2);
  }
  return art;
};

/**
 * Hemp leaves (asanoha): a net of triangles, each with three lines from its
 * middle to its corners, so that six of them meet in a star of leaves.
 */
export const hempLeaves = (
  on: Drape,
  {
    from,
    to,
    side,
    count,
  }: {
    from: number;
    to: number;
    /** How tall one triangle is. */
    side: number;
    /** How many triangles go along one row. */
    count: number;
  },
) => {
  const step = 2 / count,
    rows = Math.ceil((to - from) / side);
  const at = (u: number, v: number) => {
    const { x, y } = on.spot(Math.max(-1, Math.min(1, u)), v);
    return `${x.toFixed(1)} ${y.toFixed(1)}`;
  };
  let d = "";
  for (let row = 0; row <= rows; row++) {
    const v = from + row * side,
      shift = row % 2 ? step / 2 : 0;
    d += on.level(v);
    if (row === rows) break;
    for (let i = -1; i <= count; i++) {
      const u = -1 + i * step + shift,
        next = v + side;
      // One triangle standing on its point, and the next on its foot.
      const down = [
          [u, v],
          [u + step, v],
          [u + step / 2, next],
        ] as const,
        up = [
          [u + step / 2, next],
          [u + step * 1.5, next],
          [u + step, v],
        ] as const;
      d += `M${at(...down[0])}L${at(...down[2])}L${at(...down[1])}`;
      for (const corners of [down, up]) {
        const mu = corners.reduce((sum, [cu]) => sum + cu, 0) / 3,
          mv = corners.reduce((sum, [, cv]) => sum + cv, 0) / 3;
        if (Math.abs(mu) < 1)
          d += corners
            .map(([cu, cv]) => `M${at(mu, mv)}L${at(cu, cv)}`)
            .join("");
      }
    }
  }
  return d;
};

/**
 * The lightning fret (raimon): square coils one after another, for a band along
 * a hem or a cuff. Every second one stands on its head.
 */
const COIL: readonly Pt[] = [
  [0, 1],
  [0, 0],
  [0.78, 0],
  [0.78, 0.76],
  [0.27, 0.76],
  [0.27, 0.36],
  [0.52, 0.36],
];
export const lightningFret = (
  on: Drape,
  { from, tall, count }: { from: number; tall: number; count: number },
) =>
  Array.from({ length: count }, (_, i) => {
    const step = 2 / count,
      start = -1 + i * step;
    return COIL.map(([across, down], j) => {
      const { x, y } = on.spot(
        start + step * (0.1 + across),
        from + tall * (i % 2 ? 1 - down : down),
      );
      return `${j ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`;
    }).join("");
  }).join("");

/** A carp's scales, each lapping the row below, over a box: cut to what wears them. */
export const carpScales = (
  [x0, y0, x1, y1]: readonly [number, number, number, number],
  wide: number,
) => {
  const tall = wide * 0.62,
    arcs: string[] = [];
  for (let y = y0, row = 0; y < y1; y += tall, row++)
    for (let x = x0 - (row % 2 ? wide / 2 : 0); x < x1; x += wide)
      arcs.push(
        `M${x.toFixed(1)} ${y.toFixed(1)}q${(wide * 0.06).toFixed(2)} ${(tall * 1.25).toFixed(2)} ${wide / 2} ${(tall * 1.25).toFixed(2)}t${wide / 2} ${(-tall * 1.25).toFixed(2)}`,
      );
  return arcs.join("");
};
