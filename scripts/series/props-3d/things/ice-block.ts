/** Glacelle's sandwich in its clear block of ice, nine winters in there: one
 *  sees through its near walls to the sandwich and its far walls. In cm, 0 the
 *  middle of its foot. It melts from its right edge, the fire's side. */
import { at, sheet, type Mesh, type Spot } from "../engine/mesh";
import type { Look, Piece, Thing } from "../engine/thing";
import { SANDWICH, sandwichLayers } from "./sandwich";

const HALF = { x: 27, y: 20, z: 20 } as const,
  /** How round its edges are; and the wet ones, once they are. */
  EDGE = 1.1,
  WET = 6.4,
  /** The sandwich hangs in it so high. */
  INSIDE = at(-1, 9.6, 0);
const INK = "#2b5f8c",
  LINE = 1.35;

/** A block with its corners round, each as told. */
function roundBlock(edge: (right: number, up: number) => number): Mesh {
  const FINE = 9,
    quarter = Array.from({ length: FINE }, (_, i) => (i / (FINE - 1)) * 90),
    // (Each corner's own quarter: its two ends are there twice, once for each.)
    downs = [1, -1].flatMap((up) =>
      quarter.map((it) => ({ up, a: up > 0 ? it : 90 + it })),
    ),
    rounds = [
      [1, 1],
      [1, -1],
      [-1, -1],
      [-1, 1],
    ].flatMap(([right, near], i) =>
      quarter.map((it) => ({ right, near, b: i * 90 + it })),
    );
  const rad = (deg: number) => (deg * Math.PI) / 180;
  const rows = downs.map(({ up, a }) =>
    rounds.map(({ right, near, b }): Spot => {
      const r = edge(right, up),
        s = Math.sin(rad(a));
      return [
        right * (HALF.x - r) + r * s * Math.sin(rad(b)),
        HALF.y + up * (HALF.y - r) + r * Math.cos(rad(a)),
        near * (HALF.z - r) + r * s * Math.cos(rad(b)),
      ];
    }),
  );
  const cap = (row: readonly Spot[]) => row.map(([, y]): Spot => [0, y, 0]);
  return sheet([cap(rows[0]), ...rows, cap(rows.at(-1)!)].toReversed(), true);
}

/** Where on it: the wall, so far right and up from that wall's middle, how far
 *  from its nearest edge, and whether on an edge itself. */
function onWall([x, y, z]: Spot) {
  const up = y - HALF.y,
    off = [
      HALF.x - Math.abs(x),
      HALF.y - Math.abs(up),
      HALF.z - Math.abs(z),
    ] as const,
    [first, second] = off.toSorted((a, b) => a - b),
    wall = off.indexOf(first);
  return {
    isLevel: wall === 1,
    isFront: wall === 2 && z > 0,
    right: wall === 0 ? -Math.sign(x) * z : wall === 2 ? Math.sign(z) * x : x,
    up: wall === 1 ? z : up,
    half: wall === 0 ? HALF.z : HALF.x,
    /** Which wall of the four, for its own bubbles. */
    which: wall === 0 ? (x > 0 ? 1 : 3) : z > 0 ? 0 : 2,
    fromEdge: second,
    isEdge: second - first < 0.85 || (second < EDGE && first > 0.004),
    /** An edge of its right wall: those that melt. */
    isWarm: x > 0 && off[0] <= second,
  };
}
const STEPS = 24;
const mixed = (a: string, b: string, k: number) =>
  `#${[1, 3, 5]
    .map((i) => {
      const [p, q] = [a, b].map((it) => parseInt(it.slice(i, i + 2), 16));
      return Math.round(p + (q - p) * k)
        .toString(16)
        .padStart(2, "0");
    })
    .join("")}`;
const ramp = (look: (k: number) => Look) => {
  const all = Array.from({ length: STEPS }, (_, i) => look(i / (STEPS - 1)));
  return (k: number) =>
    all[Math.round(Math.min(1, Math.max(0, k)) * (STEPS - 1))];
};
/** Deep ice, from its light left to its dark right. */
const DEEP = ramp((k) => {
    const flat =
      k < 0.55
        ? mixed("#c9ecfa", "#93cdea", k / 0.55)
        : mixed("#93cdea", "#5fa5d0", (k - 0.55) / 0.45);
    return { flat, shade: flat };
  }),
  FAR_EDGE: Look = { flat: "#dcf2fb", shade: "#dcf2fb" };
const farPaint = (spot: Spot) =>
  onWall(spot).isEdge
    ? FAR_EDGE
    : DEEP(0.5 + (spot[0] + spot[2] * 0.4) / (2.6 * HALF.x) - spot[1] / 200);

const CLEAR = {
  ...{ flat: "#e2f5fe", shade: "#5a9fcb", light: "#f4fcff" },
  ...{ shadeAt: 0, lightAt: 0.66, soft: 0.12, glance: 0.95 },
};
/** The ice before it: a thin cold veil, thick toward its edges. */
const FROST = ramp((k) => ({ ...CLEAR, much: 0.16 + 0.42 * k ** 1.4 })),
  TOP = ramp((k) => ({ ...CLEAR, much: 0.4 + 0.3 * k })),
  GLEAM: Look = { flat: "#ffffff", shade: "#cfe9f7", much: 0.42 },
  WHITE: Look = { flat: "#ffffff", shade: "#d8eef9", much: 0.86 },
  EDGE_LINE: Look = { flat: INK, shade: INK, much: 1 };
/** Two slanted bars of light on each wall: from its left, how wide. */
const BARS = [
  [-0.62, 0.13],
  [-0.4, 0.05],
] as const;
/** Bubbles, frozen in near a wall: right, up, how large; clear of the bread. */
const BUBBLES = Array.from({ length: 4 }, (_, wall) =>
  Array.from({ length: 40 }, (_, i) => {
    const seed = (k: number) =>
      ((((i + 1) * k * (wall + 1.7) * 7.31) % 1) + 1) % 1;
    return {
      right: seed(0.6180339) * 2 - 1,
      up: seed(0.7548776) * 2 - 1,
      half: 0.45 + 1.05 * seed(0.5698402) ** 2,
    };
  })
    .filter(({ right, up }) => Math.abs(right) > 0.78 || up < -0.62)
    .filter(({ right, up }) => Math.abs(right) < 0.88 && Math.abs(up) < 0.86)
    .slice(0, 9),
);
/** One crack on its front, from the right edge down. */
const CRACK = [
  ...([
    [25.4, 13.6],
    [23, 10.4],
    [22.4, 7.6],
  ] as const),
  ...([
    [20, 4.8],
    [18.6, 0.6],
    [16.4, -1.4],
    [14.4, -5.6],
  ] as const),
];
const onCrack = (right: number, up: number) =>
  CRACK.slice(1).some(([bx, by], i) => {
    const [ax, ay] = CRACK[i],
      [dx, dy] = [bx - ax, by - ay],
      k = Math.min(
        1,
        Math.max(0, ((right - ax) * dx + (up - ay) * dy) / (dx * dx + dy * dy)),
      );
    return Math.hypot(right - ax - k * dx, up - ay - k * dy) < 0.3;
  });
const nearPaint =
  (melted: number) =>
  (spot: Spot): Look => {
    const { isLevel, isFront, right, up, half, which, fromEdge, ...at } =
      onWall(spot);
    // (A wet edge has no line any more: it shines.)
    if (at.isEdge) return at.isWarm && melted > 0.35 ? WHITE : EDGE_LINE;
    const frosted = 1 - (fromEdge - 1) / 12;
    if (isLevel) return TOP(frosted);
    const bubble = BUBBLES[which].some(
      (it) =>
        Math.abs(
          Math.hypot(right - it.right * half, (up - it.up * HALF.y) * 0.85) -
            it.half,
        ) < 0.2,
    );
    // (And the light that catches its upper and its left edge.)
    const caught =
      (up > HALF.y - 3 && up < HALF.y - 2.1 && right < half - 3) ||
      (right < 2.9 - half && right > 2 - half && up > 5 - HALF.y);
    if (bubble || caught || (isFront && onCrack(right, up))) return WHITE;
    const across = (right - up * 0.24) / half;
    return BARS.some(([from, wide]) => across > from && across < from + wide)
      ? GLEAM
      : FROST(frosted);
  };
/** `melted` from 0 to 1: its right edge gets wet and round. */
export function iceBlock(melted = 0): Thing {
  const mesh = roundBlock(
    (right, up) =>
      EDGE + (right > 0 ? melted * (WET - EDGE) * (up > 0 ? 1 : 0.15) : 0),
  );
  const food = sandwichLayers(1).map((it): Piece => ({
    ...it,
    ...{ pen: SANDWICH.ink, place: INSIDE },
  }));
  return {
    unit: 1,
    ink: { color: INK, wide: LINE, inner: 1 },
    pieces: [
      ...food,
      {
        ...{ name: "far walls", farWalls: true, mesh },
        ...{ look: FAR_EDGE, paints: farPaint },
      },
      {
        ...{ name: "near walls", glass: true, mesh },
        ...{ look: CLEAR, paints: nearPaint(melted) },
      },
    ],
    weight: [0, HALF.y - 0.4 * melted, 0],
    grips: {
      ...{ left: [-HALF.x, HALF.y, 0], right: [HALF.x, HALF.y, 0] },
      ...{ top: [0, 2 * HALF.y, 0], sandwich: INSIDE([0, 0, 0]) },
    },
  };
}
