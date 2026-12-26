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
