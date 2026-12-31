/** The iron vent pipe of episode 3 that all eight arms go round: two lengths, a
 *  collar over their seam, a tin hat on three straps, bolted down. */
import { ball, lathe, type Spot } from "../engine/mesh";
import type { Look, Piece, Thing } from "../engine/thing";
import { SET, setInk, span } from "./roof-set";

const { radius: R, tall } = SET.pipe,
  CAP = { half: R * 1.5, tall: 17, gap: 9 },
  NECK = tall - CAP.tall - CAP.gap;
const TURNED: Look = {
    ...{ flat: "#827f98", shade: "#3e3b54", light: "#c9c7d8" },
    ...{ shadeAt: 0.34, lightAt: 0.62, soft: 0.26 },
  },
  RUST: Look = {
    ...TURNED,
    flat: "#8d5f52",
    shade: "#4d333c",
    light: "#b08068",
  },
  DARK: Look = { flat: "#15101f", shade: "#15101f" },
  STRAP: Look = { flat: "#6b6882", shade: "#48465f", shadeAt: 0, soft: 0.2 },
  BOLT: Look = { flat: "#c4c1d3", shade: "#86839b", shadeAt: 0.1, soft: 0.1 };
/** Rust runs down from the seams: how far round, from where, how long. */
const RUNS = [
  [-29, NECK - 6, 30],
  [16, 45, 26],
  [-9, 43, 15],
  [36, NECK - 5, 17],
  [150, NECK - 6, 24],
  [205, 44, 28],
] as const;
const rusty = ([x, y, z]: Spot) => {
  const a = (Math.atan2(x, z) * 180) / Math.PI;
  return RUNS.some(([at, from, long]) => {
    const down = (from - y) / long,
      off = Math.abs(((a - at + 540) % 360) - 180);
    return down > 0 && down < 1 && off < 4.4 * (1 - down) ** 0.6;
  });
};
const ring = (
  name: string,
  half: number,
  low: number,
  high: number,
): Piece => ({
  ...{ name, look: TURNED },
  mesh: lathe([
    [0, low],
    [half - 0.6, low],
    [half, low + 0.8],
    [half, high - 0.8],
    [half - 0.6, high],
    [0, high],
  ]),
});
const bolts = Array.from({ length: 8 }, (_, i): Piece => {
  const a = ((i + 0.5) / 8) * 2 * Math.PI,
    far = R * 1.24;
  return {
    ...{ name: `bolt ${i}`, look: BOLT },
    mesh: ball([2.4, 2, 2.4], [far * Math.sin(a), 6.4, far * Math.cos(a)], 10),
  };
});
const pieces: Piece[] = [
  {
    ...{ name: "barrel", look: TURNED },
    mesh: lathe([
      [0, 0],
      [R, 0],
      [R, NECK],
      [0, NECK],
    ]),
    paints: (spot) => (rusty(spot) ? RUST : undefined),
  },
  {
    name: "throat",
    look: DARK,
    mesh: lathe([
      [0, NECK],
      [R * 0.8, NECK],
      [R * 0.8, NECK + CAP.gap + 4],
      [0, NECK + CAP.gap + 4],
    ]),
  },
  ...[0, 120, 240].map((turn, i): Piece => {
    const a = (turn * Math.PI) / 180,
      [x, z] = [R * 0.86 * Math.sin(a), R * 0.86 * Math.cos(a)];
    return {
      ...{ name: `strap ${i}`, look: STRAP, thin: true },
      mesh: span(
        [x - 1.6, x + 1.6],
        [NECK - 1, NECK + CAP.gap + 3],
        [z - 1.6, z + 1.6],
      ),
    };
  }),
  ring("mouth", R + 1.6, NECK - 3, NECK + 1),
  ring("collar", R + 1.8, 44, 50),
  ring("foot plate", R * 1.42, 0, 5),
  ...bolts,
  ...Array.from({ length: 10 }, (_, i): Piece => {
    const a = ((i + 0.5) / 10) * 2 * Math.PI;
    return {
      ...{ name: `rivet ${i}`, body: "collar", look: BOLT },
      mesh: ball(
        [1.3, 1.3, 1.3],
        [(R + 1.8) * Math.sin(a), 47, (R + 1.8) * Math.cos(a)],
        8,
      ),
    };
  }),
  {
    ...{ name: "cap", look: { ...TURNED, inside: "#2b283c" } },
    mesh: lathe([
      ...([
        [0, tall - 4],
        [CAP.half - 1, tall - CAP.tall - 0.4],
        [CAP.half, tall - CAP.tall],
      ] as const),
      ...([
        [CAP.half * 0.84, tall - 11],
        [CAP.half * 0.58, tall - 4.6],
        [CAP.half * 0.3, tall - 1],
        [0, tall],
      ] as const),
    ]),
  },
];
export const ventPipe: Thing = {
  ...{ ...setInk, pieces },
  weight: [0, 50, 0],
  grips: { waist: [0, 47, 0], "under the cap": [0, NECK, 0] },
};
