/** Glacelle's sandwich of episode 4, nine winters old: bread, ham, cheese,
 *  tomato, lettuce, bread, with one bite out of it or two. In cm, 0 the middle
 *  of its foot. */
import { along, lathe, moved, at, sheet, type Spot } from "../engine/mesh";
import type { Look, Piece, Thing } from "../engine/thing";

export const SANDWICH = { half: 19.5, deep: 0.8, tall: 26, ink: "#4a2a17" };
const { half: HALF, deep: DEEP } = SANDWICH;
const lights = { shadeAt: 0.05, lightAt: 0.8, soft: 0.3 };
const CRUST: Look = {
    ...lights,
    ...{ flat: "#c07a37", shade: "#945523", light: "#dc9f58" },
  },
  CRUMB: Look = {
    ...lights,
    ...{ flat: "#f3dba9", shade: "#d9b67e", light: "#f9e7c0" },
  },
  HOLE: Look = { flat: "#cfa267", shade: "#b98a50" },
  HAM: Look = {
    ...lights,
    ...{ flat: "#e27f86", shade: "#c25a66", light: "#f49a9a" },
  },
  CHEESE: Look = {
    ...lights,
    ...{ flat: "#ffc83f", shade: "#e0992a", light: "#ffdc72" },
  },
  TOMATO: Look = {
    ...lights,
    ...{ flat: "#e2533f", shade: "#b23327", light: "#f07a62" },
  },
  LETTUCE: Look = {
    ...lights,
    ...{ flat: "#83bb47", shade: "#578f2e", light: "#a9da60" },
  };

/** The teeth's three arcs, from the top down: where each one's middle is and
 *  how wide it is. What is right of them is gone. */
const TEETH = [
  { x: 14.2, y: 24.6, r: 4.9 },
  { x: 15.2, y: 16.4, r: 4.9 },
  { x: 19.4, y: 11.6, r: 4.7 },
] as const;
/** As far to the side as there still is some of it, at a height. */
function bitTo(y: number) {
  if (y < TEETH[2].y - TEETH[2].r) return Infinity;
  const arcs = TEETH.filter((it) => Math.abs(y - it.y) < it.r).map(
    ({ x, y: middle, r }) => x - Math.sqrt(r * r - (y - middle) ** 2),
  );
  return y > TEETH[0].y ? TEETH[0].x - TEETH[0].r : Math.min(...arcs);
}
type Bites = 0 | 1 | 2;
/** Is that side bitten, right (1) or left (-1)? */
const bitten = (bites: Bites, side: number) =>
  side > 0 ? bites > 0 : bites > 1;
/** A mouth is round: deepest in the middle of the bite. */
const cutAt = (y: number, z: number) => bitTo(y) + Math.min(1.3, 0.006 * z * z);
/** What is past the bite comes back to its wall, or stands so far out of it:
 *  what is firm does, and hides the ruffles beside it. */
const bittenOff =
  (bites: Bites, proud = 0) =>
  ([x, y, z]: Spot): Spot =>
    bitten(bites, x)
      ? [Math.sign(x) * Math.min(Math.abs(x), cutAt(y, z) + proud), y, z]
      : [x, y, z];
const ROUND = 180;
/** A layer all round: rows from its foot up, as wide as each is there. */
const layer = (
  bites: Bites,
  rows: readonly ((a: number) => readonly [far: number, y: number])[],
  proud = 0,
) =>
  moved(
    sheet(
      rows.map((row) =>
        Array.from({ length: ROUND }, (_, i): Spot => {
          const a = (i / ROUND) * 2 * Math.PI,
            [far, y] = row(a);
          return [far * Math.sin(a), y, DEEP * far * Math.cos(a)];
        }),
      ),
      true,
    ),
    bittenOff(bites, proud),
  );
/** Rows with the same height all round, close enough for the teeth's arcs. */
function levels(profile: readonly (readonly [far: number, y: number])[]) {
  return profile
    .flatMap(([far, y], i) => {
      const [was, low] = profile[i - 1] ?? [far, y],
        steps = i ? Math.max(1, Math.ceil(Math.abs(y - low) / 0.5)) : 1;
      return Array.from({ length: steps }, (_, j) => {
        const k = (j + 1) / steps;
        return [was + (far - was) * k, low + (y - low) * k] as const;
      });
    })
    .map((row) => () => row);
}
const isCut = (bites: Bites, [x, y, z]: Spot) =>
  bitten(bites, x) && Math.abs(x) > cutAt(y, z) - 0.12;
/** A corner so round, from that way on (degrees: 0 out, 90 up). */
const rounded = (
  [x, y]: readonly [number, number],
  half: number,
  from: number,
) =>
  along(7, (k) => {
    const a = ((from + 90 * k) * Math.PI) / 180;
    return [x + half * Math.cos(a), y + half * Math.sin(a)] as const;
  });
/** Holes in the crumb: here and there, a little wider than high. */
const HOLES = Array.from({ length: 46 }, (_, i) => ({
  a: (i * 2.399963 + 0.4) % (2 * Math.PI),
  up: (i * i * 0.37 + i * 0.217) % 1,
  wide: 0.55 + 0.5 * ((i * 0.377) % 1),
}));
function crumbAt([x, y, z]: Spot, [low, high]: readonly [number, number]) {
  const a = (Math.atan2(x, z / DEEP) + 2 * Math.PI) % (2 * Math.PI),
    isHole = HOLES.some((it) => {
      const off = Math.abs(
        ((a - it.a + 3 * Math.PI) % (2 * Math.PI)) - Math.PI,
      );
      return (
        Math.hypot(
          (off * HALF) / it.wide,
          (y - low - 0.7 - it.up * (high - low - 1.4)) / 0.45,
        ) < 1
      );
    });
  return isHole ? HOLE : CRUMB;
}
/** Bread: its crumb shows round its side between two heights, and where it is
 *  bitten off. */
const bread = (
  bites: Bites,
  name: string,
  profile: readonly (readonly [number, number])[],
  crumb: readonly [number, number],
): Piece => ({
  ...{ name, look: CRUST, mesh: layer(bites, levels(profile)) },
  paints: (spot) =>
    isCut(bites, spot) ||
    (spot[1] > crumb[0] &&
      spot[1] < crumb[1] &&
      Math.hypot(spot[0], spot[2] / DEEP) > HALF - 1.6)
      ? crumbAt(spot, crumb)
      : undefined,
});
/** The cheese is square: its corners hang down, so far round it. */
const CORNERS = [39, 129, 219, 309].map((it) => (it * Math.PI) / 180);
const hangs = (a: number) =>
  Math.max(
    0,
    ...CORNERS.map((at) => {
      const off = Math.abs(((a - at + 3 * Math.PI) % (2 * Math.PI)) - Math.PI);
      return 5 * (1 - off / 0.27);
    }),
  );
const ruffled = (a: number) => 0.5 - 0.5 * Math.cos(19 * a);
const TOMATOES = [
  [-11.4, 8],
  [1.6, 12.6],
  [9.6, -1.5],
  [2.5, -12.6],
  [-10.5, -7.5],
] as const;
/** Its layers, from its foot up. */
export function sandwichLayers(bites: Bites): Piece[] {
  return [
    bread(
      bites,
      "bread below",
      [
        [0, 0],
        ...rounded([HALF - 2, 2], 2, -90),
        ...rounded([HALF - 1.6, 4.8], 1.6, 0),
        [0, 6.4],
      ],
      [1, 5.6],
    ),
    {
      ...{ name: "ham", look: HAM },
      mesh: layer(
        bites,
        levels([
          [0, 6.4],
          [HALF + 0.2, 6.4],
          [HALF + 0.4, 6.9],
          [HALF + 0.4, 8.7],
          [HALF, 9.2],
          [0, 9.2],
        ]),
      ),
    },
    {
      ...{ name: "cheese", look: CHEESE },
      mesh: layer(
        bites,
        [
          () => [0, 9],
          () => [HALF, 9],
          (a) => [HALF + 0.5, 9 - hangs(a)],
          (a) => [HALF + 1.1, 9 - hangs(a)],
          ...along(5, (k) => () => [HALF + 1.1, 9 + 2 * k] as const),
          () => [0, 11],
        ],
        0.4,
      ),
    },
    ...TOMATOES.map(([x, z], i): Piece => ({
      ...{ name: `tomato ${i}`, look: TOMATO },
      mesh: moved(
        moved(
          lathe([
            [0, 0],
            [5.6, 0],
            [6, 0.4],
            [6, 1.8],
            [5.6, 2.2],
            [0, 2.2],
          ]),
          at(x, 11, z * DEEP),
        ),
        bittenOff(bites, 0.8),
      ),
    })),
    {
      ...{ name: "lettuce", look: LETTUCE },
      mesh: layer(bites, [
        () => [0, 12.6],
        () => [HALF - 1.5, 12.6],
        (a) => [HALF + 0.6, 12.4 - 2.4 * ruffled(a)],
        (a) => [HALF + 1.6 + 0.5 * ruffled(a), 12.6 - 2.6 * ruffled(a)],
        ...along(
          4,
          (k) => (a: number) =>
            [
              HALF + 1.7 + 0.4 * ruffled(a) - 1.2 * k * k,
              13 - (1 - k) * 2 * ruffled(a) + 2 * k,
            ] as const,
        ),
        () => [HALF - 2, 15.6],
        () => [0, 15.6],
      ]),
    },
    bread(
      bites,
      "bread above",
      [
        [0, 15.4],
        ...rounded([HALF - 2, 17.4], 2, -90),
        [HALF, 18.4],
        ...along(16, (k) => {
          const a = (k * Math.PI) / 2;
          return [
            HALF * Math.cos(a) ** 0.55,
            18.4 + (SANDWICH.tall - 18.4) * Math.sin(a) ** 0.9,
          ] as const;
        }).slice(1),
      ],
      [16.2, 21],
    ),
  ];
}
export const sandwich = (bites: Bites = 1): Thing => ({
  ...{ unit: 1, ink: { color: SANDWICH.ink, wide: 1.05, inner: 0.95 } },
  pieces: sandwichLayers(bites),
  weight: [bites === 1 ? -0.8 : 0, 11.5, 0],
  grips: {
    ...{ left: [-HALF - 1, 12, 0], right: [HALF, 5, 0] },
    ...{ below: [0, 0, 0], bite: [TEETH[1].x - TEETH[1].r, 17, 0] },
  },
});
