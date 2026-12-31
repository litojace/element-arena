import {
  alongSpine,
  line,
  mirrored,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { headPast } from "../../round-head";
import type { Kit } from "../../types";
import { browRun, browStone } from "../circlet";
import { CARNELIAN } from "../metal";
import { INK, LEAF, STRAW } from "./cloth";

/**
 * A crown of palm: young fronds standing up from a plaited band, each a rib
 * with narrow leaflets down both sides.
 */
interface Frond {
  run: readonly Pt[];
  /** The longest leaflet. */
  long: number;
}
const n = (v: number) => +v.toFixed(1);
const frond = (k: Kit, name: string, { run, long }: Frond) => {
  const spots = alongSpine(
    run.map(([x, y]) => [x, y, 1] as const),
    10,
  );
  const last = spots.length - 1;
  const leaflets = spots
    .slice(2)
    .flatMap(({ x, y, dx, dy }, i) => {
      const t = (i + 2) / last,
        size = long * (t < 0.45 ? 0.62 + t * 1.3 : 1.5 - t * 0.8);
      return (i + 2 === last ? [0] : [1, -1]).map((way) => {
        // Outward and on toward the tip.
        const out = way * 0.72,
          on = way ? 0.7 : 1.1,
          tx = x + (-dy * out + dx * on) * size,
          ty = y + (dx * out + dy * on) * size,
          mx = (x + tx) / 2,
          my = (y + ty) / 2,
          half = 3.5;
        const [nx, ny] = [(-(ty - y) / size) * half, ((tx - x) / size) * half];
        return `M${n(x)} ${n(y)}Q${n(mx + nx)} ${n(my + ny)} ${n(tx)} ${n(ty)}Q${n(mx - nx)} ${n(my - ny)} ${n(x)} ${n(y)}Z`;
      });
    })
    .join("");
  const root = spots[0],
    tip = spots[last];
  const fill = k.linear(
    name,
    [n(tip.x), n(tip.y), n(root.x), n(root.y)],
    [
      [0, "#c6f58a"],
      [0.5, "#4fbf5c"],
      [1, LEAF.deep],
    ],
  );
  const rib = smooth(run, false);
  return (
    `<path d="${leaflets}" fill="${INK}" stroke="${INK}" stroke-width="2.1" stroke-linejoin="round"/>` +
    `<path d="${leaflets}" fill="${fill}"/>` +
    line(rib, LEAF.deep, 3) +
    line(rib, "#d9f29a", 1.9)
  );
};
/** The outer ones first, so the middle one lies on top. */
const FRONDS: Record<RedesignView, readonly Frond[]> = {
  down: [
    {
      run: [
        [76, 68],
        [66, 54],
        [52, 46],
        [40, 47],
      ],
      long: 11,
    },
    {
      run: [
        [88, 66],
        [82, 48],
        [72, 33],
        [60, 27],
      ],
      long: 12,
    },
    {
      run: [
        [100, 66],
        [100, 46],
        [100, 30],
        [100, 18],
      ],
      long: 12.6,
    },
  ],
  left: [
    {
      run: [
        [112, 70],
        [126, 56],
        [141, 50],
        [153, 55],
      ],
      long: 11.6,
    },
    {
      run: [
        [74, 68],
        [66, 54],
        [54, 44],
        [42, 42],
      ],
      long: 11,
    },
    {
      run: [
        [102, 69],
        [110, 50],
        [122, 34],
        [134, 29],
      ],
      long: 12,
    },
    {
      run: [
        [88, 68],
        [88, 48],
        [92, 32],
        [96, 20],
      ],
      long: 12.6,
    },
  ],
  up: [
    {
      run: [
        [76, 80],
        [66, 60],
        [52, 48],
        [40, 47],
      ],
      long: 11,
    },
    {
      run: [
        [88, 84],
        [82, 56],
        [72, 35],
        [60, 27],
      ],
      long: 12,
    },
    {
      run: [
        [100, 86],
        [100, 56],
        [100, 32],
        [100, 18],
      ],
      long: 12.6,
    },
  ],
};
/** The plaited band: two strands that cross over and over. */
const plait = (k: Kit, dir: RedesignView) => {
  const d = smooth(browRun(dir), false),
    way = (color: string, wide: number, extra = "") =>
      `<path d="${d}" fill="none" stroke="${color}" stroke-width="${wide}"${extra}/>`;
  return (
    k.cut(way(INK, 11.4), headPast(dir, 1.8)) +
    k.cut(
      way(STRAW.deep, 8) +
        way(STRAW.base, 6.8, ' stroke-dasharray="4.6 1.2"') +
        `<g transform="translate(0 -1.9)">${way(STRAW.light, 1.7, ' stroke-dasharray="3 2.8"')}</g>` +
        `<g transform="translate(0 1.6)">${way(LEAF.base, 1.8, ' stroke-dasharray="2.8 3"')}</g>`,
      headPast(dir, 0.2),
    )
  );
};
const STONE: Partial<Record<RedesignView, readonly [Pt, number]>> = {
  down: [[100, 67], 1],
  left: [[71, 69], 0.8],
};
export const frondCrown = (dir: RedesignView) => (k: Kit) => {
  const drawn = FRONDS[dir].map((made, i) => frond(k, `frond${i}`, made)),
    middle = drawn.pop()!,
    sides = drawn.join(""),
    stone = STONE[dir];
  return (
    sides +
    (dir === "left" ? "" : mirrored(sides)) +
    middle +
    plait(k, dir) +
    (stone ? browStone(stone[0], CARNELIAN, INK, 4.6, stone[1]) : "")
  );
};
