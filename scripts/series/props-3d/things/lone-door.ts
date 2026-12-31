/** The last door of episode 4: a blue front door alone in its white frame, snow
 *  on its lintel, a ship's bell on a bracket at its left. Hinged at its right,
 *  it opens away from us. In cm, 0 the middle of its foot, at its front. */
import { ball, moved, rod, type Spot } from "../engine/mesh";
import type { Look, Mark, Piece, Thing } from "../engine/thing";
import { bell, bellGrips, bellMarks, type BellNow } from "./hung-bell";
import { mixed, ramp } from "./ramp";
import { BRASS, drift, setInk, span } from "./roof-set";
import { heap, SNOW, snowOn } from "./snow";

/** As the lake's map and its drawing have it. */
const WIDE = 92,
  TALL = 172,
  POST = 9,
  STEP = 7,
  DEEP = 12;
const LEAF = { wide: WIDE - 2 * POST, tall: TALL - STEP - POST, thick: 5 };
/** Wide open it has turned so many degrees. */
const WIDE_OPEN = 104.4;

const painted = (flat: string, light: string, shade: string): Look => ({
  ...{ flat, light, shade },
  ...{ shadeAt: 0.02, lightAt: 0.66, soft: 0.14 },
});
/** Painted wood, darker down its grain. */
const WHITE = ramp((k) =>
    painted(
      mixed("#ded9d6", "#f3ede2", k),
      mixed("#ece7e2", "#fdf9f0", k),
      mixed("#a9adc2", "#c4c8d8", k),
    ),
  ),
  STONE = ramp((k) =>
    painted(
      mixed("#918a90", "#b3a592", k),
      mixed("#b3aaa6", "#cabda8", k),
      mixed("#6c6572", "#857c86", k),
    ),
  ),
  BLUE = ramp((k) =>
    painted(
      mixed("#2c5a98", "#4887ca", k),
      mixed("#3b71b2", "#66a3e0", k),
      mixed("#1c3f74", "#2f5f9f", k),
    ),
  ),
  PANEL = ramp((k) =>
    painted(
      mixed("#2d5b98", "#4583c4", k),
      mixed("#3f74b4", "#619dd8", k),
      mixed("#1d4079", "#305f9f", k),
    ),
  );
const GROOVE = painted("#214a85", "#2c5a98", "#16335f"),
  LIP = painted("#8fb8e4", "#bee0ff", "#6a94c6"),
  RING = painted("#f3eee6", "#ffffff", "#bcbfd0");

const wood = (
  name: string,
  [x, y, z]: readonly [
    readonly [number, number],
    readonly [number, number],
    readonly [number, number],
  ],
  look: (k: number) => Look,
): Piece => ({
  ...{ name, look: look(0.5), mesh: span(x, y, z) },
  paints: ([px, py, pz]) => {
    const isUpright = y[1] - y[0] > x[1] - x[0],
      over = isUpright ? px + pz * 0.7 : py + pz * 0.7;
    return look(
      0.6 * drift(over / 1.9, 3) +
        0.4 * drift((isUpright ? py : px) / 34 + 7 * drift(over / 3, 9), 5),
    );
  },
});
const HALF = WIDE / 2;
const frame: Piece[] = [
  wood(
    "left post",
    [
      [-HALF, POST - HALF],
      [STEP, TALL - POST],
      [-DEEP, 0],
    ],
    WHITE,
  ),
  wood(
    "right post",
    [
      [HALF - POST, HALF],
      [STEP, TALL - POST],
      [-DEEP, 0],
    ],
    WHITE,
  ),
  wood(
    "lintel",
    [
      [-HALF - 4, HALF + 4],
      [TALL - POST, TALL + 3],
      [-DEEP - 2, 2],
    ],
    WHITE,
  ),
  wood(
    "step",
    [
      [-HALF - 5, HALF + 5],
      [0, STEP],
      [-DEEP - 4, 5],
    ],
    STONE,
  ),
];

const snow: Piece[] = [
  snowOn("snow above", [-HALF - 4, HALF + 4], [-DEEP - 2, 2], TALL + 3),
  snowOn("snow on the step", [-HALF - 4, 14 - HALF], [-3, 4], STEP, {
    ...{ high: 4, hangs: 1, past: 1.4 },
  }),
  heap("heap at the left, behind", [-HALF - 4, -13], 24, 9),
  heap("heap at the right, behind", [HALF + 6, -13], 26, 11),
  heap("heap at the left", [-HALF - 1, 3], 13, 6),
  heap("heap at the right", [HALF + 2, 3], 15, 7),
];

/** Its four panels: from its free edge and from its top. */
const PANELS = [0.44, 0.7].flatMap((from) =>
  [8, 41].map((left) => ({
    ...{ left, right: left + (LEAF.wide - 24) / 2 },
    ...{
      top: LEAF.tall * from,
      foot: LEAF.tall * (from + (from < 0.5 ? 0.21 : 0.24)),
    },
  })),
);
const WINDOW = {
  x: LEAF.wide / 2,
  down: LEAF.tall * 0.22,
  r: LEAF.wide * 0.27,
};
const LOCK = { x: 8, down: LEAF.tall * 0.555 },
  SLOT = { down: LEAF.tall * 0.662 + 2.3, half: 9, tall: 4.6 };
const GLASS = ramp((k) => {
    const flat =
      k < 0.5
        ? mixed("#d6eaf8", "#86a9c9", 2 * k)
        : mixed("#86a9c9", "#52749c", 2 * k - 1);
    return { flat, shade: mixed(flat, "#2d4a70", 0.25) };
  }),
  FROST: Look = { flat: "#eaf4fc", shade: "#c0d3e8" };
/** So far from its free edge, so far down, on either face. */
function onLeaf(x: number, down: number, isOurs: boolean): Look {
  const up = LEAF.tall - down;
  const blown =
    2 +
    6.6 * Math.abs(2 * (x / LEAF.wide) - 1.12) ** 1.7 +
    0.5 * drift(x / 6, 4);
  if (isOurs && up < blown) return SNOW;
  const [gx, gy] = [x - WINDOW.x, down - WINDOW.down];
  if (Math.hypot(gx, gy) < WINDOW.r) {
    // (Frost in its lower corner.)
    const frosted = Math.hypot(gx + 2.4, gy + 4.4) > WINDOW.r - 1.5;
    return frosted ? FROST : GLASS(0.5 + (gx + gy) / (2.8 * WINDOW.r));
  }
  const grain =
    0.55 * drift(x / 1.7, 13) +
    0.45 * drift(down / 30 + 5 * drift(x / 3, 17), 19);
  const panel = PANELS.find(
    (it) => x > it.left && x < it.right && down > it.top && down < it.foot,
  );
  if (!panel) return BLUE(0.12 + 0.6 * grain + (0.28 * x) / LEAF.wide);
  if (down > panel.foot - 1.5) return LIP;
  const sunk =
    x < panel.left + 3 ||
    x > panel.right - 2.4 ||
    down < panel.top + 3.4 ||
    down > panel.foot - 2.4;
  return sunk
    ? GROOVE
    : PANEL(1 - (x - panel.left) / (panel.right - panel.left) + 0.2 * grain);
}
/** On its hinges: from its own free edge, up and thickness to where it is. */
function hung(open: number) {
  const a = (open * WIDE_OPEN * Math.PI) / 180,
    [s, c] = [Math.sin(a), Math.cos(a)];
  return ([x, y, z]: Spot): Spot => {
    const out = x - LEAF.wide;
    return [LEAF.wide / 2 + out * c - z * s, STEP + y, -4 + out * s + z * c];
  };
}
/** What stands out of a face: its middle there, and flat on it or not. */
const FACES = [
  { name: "outside", z: 0, way: 1 },
  { name: "inside", z: -LEAF.thick, way: -1 },
] as const;
const leafPieces = (open: number): Piece[] => {
  const { wide, tall, thick } = LEAF,
    ringAt = (z: number) =>
      moved(
        rod(
          Array.from({ length: 72 }, (_, i): Spot => {
            const a = (i / 72) * 2 * Math.PI;
            return [WINDOW.r * Math.sin(a), WINDOW.r * Math.cos(a), 0];
          }),
          2.8,
          { ring: true },
        ),
        ([x, y, d]) => [WINDOW.x + x, tall - WINDOW.down + y, z + 0.5 * d],
      ),
    bar = (z: number, [dx, dy]: readonly [number, number]) =>
      span(
        [WINDOW.x - dx, WINDOW.x + dx],
        [tall - WINDOW.down - dy, tall - WINDOW.down + dy],
        [z - 0.9, z + 0.9],
      );
  const stuck = FACES.flatMap(({ name, z, way }): Piece[] => {
    const outTo = (far: number) =>
      [Math.min(z, z + way * far), Math.max(z, z + way * far)] as const;
    return [
      {
        ...{ name: `plate, ${name}`, look: BRASS },
        mesh: span(
          [LOCK.x - 3, LOCK.x + 3],
          [tall * 0.48 - 19, tall * 0.48],
          outTo(0.8),
        ),
      },
      {
        ...{ name: `knob, ${name}`, look: BRASS },
        mesh: ball([4.3, 4.3, 3.4], [LOCK.x, tall - LOCK.down, z + way * 5]),
      },
      {
        ...{ name: `letter slot, ${name}`, look: BRASS },
        mesh: span(
          [WINDOW.x - SLOT.half, WINDOW.x + SLOT.half],
          [tall - SLOT.down - SLOT.tall / 2, tall - SLOT.down + SLOT.tall / 2],
          outTo(0.8),
        ),
      },
      ...(
        [
          ["ring", ringAt(z)],
          ["cross bar", bar(z, [WINDOW.r - 1, 1.25])],
          ["upright bar", bar(z, [1.25, WINDOW.r - 1])],
        ] as const
      ).map(([part, mesh]) => ({
        ...{
          name: `${part}, ${name}`,
          body: `window, ${name}`,
          look: RING,
          mesh,
        },
      })),
    ];
  });
  const all: Piece[] = [
    {
      ...{ name: "leaf", look: BLUE(0.5) },
      mesh: span([0, wide], [0, tall], [-thick, 0]),
      paints: ([x, y, z]) =>
        z > -0.02 || z < 0.02 - thick
          ? onLeaf(x, tall - y, z > -0.02)
          : undefined,
    },
    ...stuck,
  ];
  return all.map((it) => ({ ...it, place: hung(open) }));
};
const leafMarks = (open: number): Mark[] => {
  const hang = hung(open);
  return FACES.flatMap(({ name, z, way }) => [
    ...PANELS.map(({ left, right, top, foot }) => ({
      ...{ on: "leaf", color: setInk.ink.color, wide: 0.6 },
      line: (
        [
          [left, top],
          [right, top],
          [right, foot],
          [left, foot],
          [left, top],
        ] as const
      ).map(([x, down]) => hang([x, LEAF.tall - down, z])),
    })),
    {
      ...{ on: `letter slot, ${name}`, color: "#2a1806", wide: 1 },
      line: [2 - SLOT.half, SLOT.half - 2].map((x) =>
        hang([WINDOW.x + x, LEAF.tall - SLOT.down, z + way * 0.8]),
      ),
    },
  ]);
};

/** What it does now. */
export interface DoorNow extends BellNow {
  /** From 0, shut, to 1. */
  open?: number;
}
const HALVES = {
  whole: (now: DoorNow) => [
    ...leafPieces(now.open ?? 0),
    ...frame,
    ...snow,
    ...bell(now),
  ],
  behind: ({ open = 0 }: DoorNow) => leafPieces(open),
  before: (now: DoorNow) => [...frame, ...snow, ...bell(now)],
} as const;
/** Paint "behind" (its leaf, open), then who is in the doorway, then "before". */
export function loneDoor(
  now: DoorNow = {},
  half: keyof typeof HALVES = "whole",
): Thing {
  const { open = 0 } = now,
    knob = hung(open)([LOCK.x, LEAF.tall - LOCK.down, 8]);
  return {
    ...setInk,
    pieces: HALVES[half](now),
    marks: [
      ...(half === "before" ? [] : leafMarks(open)),
      ...(half === "behind" ? [] : bellMarks(now)),
    ],
    weight: [0, TALL / 2, -DEEP / 2],
    grips: {
      ...{ doorway: [0, STEP, 0], knob },
      ...bellGrips(now),
    },
  };
}
