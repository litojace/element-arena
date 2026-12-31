/** Voltkit's goggles on its forehead, as the game draws them
 *  (champion-redesign/plush/voltkit.ts), worn: 0 is the middle of the skull.
 *  They creep down the forehead or slip askew; their band stays on the head. */
import {
  along,
  at,
  lathe,
  moved,
  plate,
  roundedLine,
  sheet,
  turned,
  type Spot,
} from "../engine/mesh";
import type { Look, Mark, Piece, Thing } from "../engine/thing";
import {
  HEAD_UNIT,
  ringOf,
  roundHead,
  skull,
  skullAt,
  skullLooksUp,
} from "./head";

const BAND: Look = {
    ...{ flat: "#2f9dbd", shade: "#256f8b", light: "#4bb6d2" },
    ...{ shadeAt: 0.05, lightAt: 0.85, soft: 0.35 },
  },
  BRASS: Look = {
    ...{ flat: "#d99a3a", shade: "#96601f", light: "#ffe3b0" },
    ...{ shadeAt: 0.1, lightAt: 0.76, soft: 0.25 },
  },
  GLASS: Look = {
    ...{ flat: "#4fdcf2", shade: "#23a5cb", light: "#c8f8ff" },
    ...{ shadeAt: 0.12, lightAt: 0.8, soft: 0.4 },
  },
  INK = "#64431b";
const WIDE = 9.2,
  THICK = 1.1,
  ROUND = 128,
  RAD = Math.PI / 180;
/** The middle of the band over the brow, at the sides and at the nape. */
const HEIGHT = { brow: 21.5, side: 13.5, nape: 11.8 } as const;
/** How far to each side of the face's middle a glass sits, in radians, and how
 *  large it is. */
const GLASSES = { round: 0.485, half: 11.2, off: 2.3 } as const;

export interface Slipped {
  /** So far down the forehead, in units (9: over the brows). */
  down?: number;
  /** Turned about the way it looks, in degrees: its left side goes down. */
  askew?: number;
}
/** The band's middle, so far round the head. */
function bandAt(a: number, { down = 0, askew = 0 }: Slipped) {
  const { brow, side, nape } = HEIGHT,
    front = Math.cos(a),
    y =
      side +
      (front > 0 ? (brow - side) * front ** 2 : (nape - side) * front ** 2);
  // (Behind the ears it holds: only its front half goes along.)
  return (
    y -
    down * Math.max(0, front) ** 1.5 -
    Math.tan(askew * RAD) * skullAt(y) * Math.sin(a) * (0.5 + 0.5 * front)
  );
}
/** Out of the skull there: what is built up from z 0 about its middle. */
function onSkull(a: number, slipped: Slipped, off = 0) {
  const y = bandAt(a, slipped),
    // (A glass looks more ahead than the skull under it.)
    up = 0.72 * skullLooksUp(y),
    middle = roundHead(a, skullAt(y), y),
    leans = turned({ x: -up }),
    turns = turned({ y: a / RAD });
  return (spot: Spot): Spot =>
    at(...middle)(turns(leans([spot[0], spot[1], spot[2] + off])));
}
/** Across the band, lying on the skull: `t` from its lower edge (-1 to 1). */
function bandPlace(a: number, t: number, off: number, slipped: Slipped): Spot {
  const y = bandAt(a, slipped) + (t * WIDE) / 2;
  return roundHead(a, skullAt(y) + 0.3 + off, y);
}
const ACROSS = [
  ...([
    [-1, 0],
    [-1, 0.7],
    [-0.8, 1],
    [0, 1],
  ] as const),
  ...([
    [0.8, 1],
    [1, 0.7],
    [1, 0],
    [-1, 0],
  ] as const),
] as const;
const rim = lathe([
  ...([
    [GLASSES.half - 1.2, -2.6],
    [GLASSES.half, -1],
    [GLASSES.half, 3],
    [GLASSES.half - 0.9, 4.6],
  ] as const),
  ...([
    [GLASSES.half - 2.6, 4.8],
    [GLASSES.half - 3.7, 3.4],
    [GLASSES.half - 3.8, 0],
    [GLASSES.half - 1.2, -2.6],
  ] as const),
]);
const glass = lathe([
  [0, -1.4],
  [GLASSES.half - 3.4, -1.4],
  [GLASSES.half - 3.4, 1.8],
  [6, 2.9],
  [3, 3.5],
  [0, 3.7],
]);
const outward = turned({ x: 90 });
/** Of the glass, its bar of light: across it, up to the picture's right. */
const SHINE: Spot[] = along(8, (k) => [-3.6 + 4.6 * k, -2.4 + 5.6 * k, 3.6]);

export function goggles(slipped: Slipped = {}): Thing {
  const sides = [
    { side: "right", a: -GLASSES.round },
    { side: "left", a: GLASSES.round },
  ] as const;
  const pieces: Piece[] = [
    skull,
    {
      ...{ name: "band", look: BAND },
      mesh: sheet(
        ACROSS.map(([t, off]) =>
          ringOf(ROUND, (a) => bandPlace(a, t, off * THICK, slipped)),
        ),
        true,
      ),
    },
    {
      ...{ name: "bridge", look: BRASS },
      mesh: sheet(
        [
          ...([
            [-0.42, 0],
            [-0.42, 2.4],
            [0.42, 2.4],
            [0.42, 0],
            [-0.42, 0],
          ] as const),
        ].map(([t, off]) =>
          along(13, (k) => bandPlace(0.3 * (2 * k - 1), t + 0.5, off, slipped)),
        ),
      ),
    },
    ...sides.flatMap(({ side, a }): Piece[] => {
      const place = onSkull(a, slipped, GLASSES.off);
      return [
        { name: `${side} rim`, look: BRASS, mesh: moved(rim, outward), place },
        {
          name: `${side} glass`,
          look: GLASS,
          mesh: moved(glass, outward),
          place,
        },
      ];
    }),
    ...(
      [
        ["buckle", 17, 12.4, 2.4, BRASS],
        ["buckle's bar", 8.6, 4.8, 3.1, BAND],
      ] as const
    ).map(([name, wide, tall, off, look]): Piece => ({
      ...{ name, look, place: onSkull(Math.PI, slipped, off) },
      mesh: plate(roundedLine(wide, tall, 1), 2.4),
    })),
  ];
  const marks = sides.map(({ side, a }): Mark => {
    const place = onSkull(a, slipped, GLASSES.off);
    return {
      ...{ on: `${side} glass`, line: SHINE.map(place) },
      ...{ color: "#ffffff", wide: 2.1, much: 0.95 },
    };
  });
  return {
    ...{ unit: HEAD_UNIT, pieces, marks },
    ink: { color: INK, wide: 1.45, inner: 1.1 },
    weight: [0, 16, 14],
    grips: {
      ...{ skull: [0, 0, 0], buckle: onSkull(Math.PI, slipped)([0, 0, 3]) },
      ...{ bridge: onSkull(0, slipped)([0, 0, 2]) },
    },
  };
}
