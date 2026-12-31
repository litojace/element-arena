/** Episode 3's iron doors, the stairs' and Coilemur's: a leaf with panels,
 *  rivets, a lever on both faces and a bolt, hinged at its right in a frame as
 *  deep as the wall. The middle of the doorway's foot, at the wall's face. */
import { along, ball, type Spot } from "../engine/mesh";
import type { Look, Mark, Piece, Thing } from "../engine/thing";
import { BRASS, IRON, setInk, span } from "./roof-set";

export interface Doorway {
  wide: number;
  tall: number;
}
const THICK = 7,
  FRAME = { deep: 17, wide: 6 },
  /** Wide open it has turned so many degrees. */
  WIDE_OPEN = 101,
  /** The lever's plate: from the free edge, and how far down. */
  PLATE = { along: 17, down: 0.62 },
  GAP = 0.6;
const DARK: Look = { flat: "#120c1a", shade: "#120c1a" },
  PANEL: Look = {
    ...{ flat: "#504e67", shade: "#383650", light: "#6d6b86" },
    ...{ shadeAt: 0.1, lightAt: 0.7, soft: 0.12 },
  },
  JAMB: Look = { ...IRON, flat: "#4d4a62", light: "#6b6884" },
  /** Behind the leaf, and the step it shuts against. */
  BEHIND: Look = { ...JAMB, flat: "#3b3851", shade: "#2c2940" },
  STOP: Look = { ...JAMB, flat: "#292539", shade: "#1f1b2d" },
  STRIKE: Look = { ...BRASS, flat: "#b18d45" };
/** Of the frame's sides that are seen through the doorway, `deep` cm behind the
 *  wall's face; `off` the middle of the plate the bolt goes in, upward. */
function onJamb(deep: number, off?: number): Look | undefined {
  if (off !== undefined && deep > 1.6 && deep < 6.6 && Math.abs(off) < 8)
    return deep > 2.8 && deep < 5.4 && Math.abs(off) < 3.6 ? DARK : STRIKE;
  if (deep < THICK + 0.8) return undefined;
  return deep < THICK + 3 ? STOP : BEHIND;
}

/** Its corners are round. */
function onPlate([x, y]: readonly [number, number]) {
  const [a, b] = [Math.abs(x) - 2, Math.abs(y + 3) - 13];
  return Math.hypot(Math.max(a, 0), Math.max(b, 0)) < 4;
}
/** Its two panels, from the top down. */
const panelsOf = ({ tall }: Doorway) =>
  [
    [12, 12 + tall * 0.36],
    [tall * 0.36 + 24, tall - 12],
  ] as const;
/** Where on the leaf: from its free edge, over its foot. */
function onFace(door: Doorway, from: number, up: number): Look | undefined {
  const plate = [
      from - PLATE.along,
      up - door.tall * (1 - PLATE.down),
    ] as const,
    down = door.tall - up,
    wide = door.wide - GAP;
  if (onPlate(plate)) {
    const hole = Math.hypot(plate[0], plate[1] + 7) < 2.6;
    const slot = Math.abs(plate[0]) < 1.1 && plate[1] < -7 && plate[1] > -14.5;
    return hole || slot ? DARK : BRASS;
  }
  const inside = panelsOf(door).some(([from, to]) => down > from && down < to);
  return from > 10 && from < wide - 10 && inside ? PANEL : undefined;
}
/** The leaf and all on it, its hinge at x 0, its free edge to the left. */
function leaf(door: Doorway): Piece[] {
  const wide = door.wide - GAP,
    up = door.tall * (1 - PLATE.down),
    lever = up + 6.5,
    free = -wide + PLATE.along;
  const faces = ([side, z]: readonly [number, number]) => [
    span(
      [free - 1.8, free + 1.8],
      [lever - 1.8, lever + 1.8],
      [Math.min(z, z + side * 3.6), Math.max(z, z + side * 3.6)],
    ),
    span(
      [free - 3, free + 17],
      [lever - 2.5, lever + 2.5],
      [
        Math.min(z + side * 3.6, z + side * 6.2),
        Math.max(z + side * 3.6, z + side * 6.2),
      ],
    ),
  ];
  const rivets = Array.from(
    { length: 7 },
    (_, i) => 6 + ((door.tall - 12) / 6) * i,
  ).flatMap((y) =>
    [-5, -wide + 5].flatMap((x) => [0, -THICK].map((z): Spot => [x, y, z])),
  );
  return [
    {
      ...{ name: "leaf", look: IRON },
      mesh: span([-wide, 0], [0, door.tall], [-THICK, 0]),
      paints: ([x, y, z]) =>
        Math.abs(z) < 0.02 || Math.abs(z + THICK) < 0.02
          ? onFace(door, x + wide, y)
          : undefined,
    },
    ...rivets.map((spot, i): Piece => ({
      ...{
        name: `rivet ${i}`,
        thin: true,
        look: { ...IRON, flat: "#6d6b86" },
      },
      mesh: ball([1.8, 1.8, 1.1], spot, 8),
    })),
    ...(
      [
        [1, 0],
        [-1, -THICK],
      ] as const
    ).flatMap((face, i) =>
      faces(face).map((mesh, j): Piece => ({
        ...{
          name: `lever ${i} ${j}`,
          look: BRASS,
          thin: true,
          mesh,
        },
      })),
    ),
    {
      ...{ name: "bolt", look: BRASS, thin: true },
      mesh: span(
        [-wide - 2.2, -wide],
        [up - 3, up + 3],
        [-THICK * 0.66, -THICK * 0.34],
      ),
    },
    ...[0.14, 0.8].map((k, i): Piece => ({
      ...{ name: `barrel ${i}`, look: BRASS, thin: true },
      mesh: span([-1.4, 1.4], [door.tall * k, door.tall * k + 13], [0, 2.6]),
    })),
  ];
}
/** Hinged at its right: its free edge comes toward us. */
function hung(door: Doorway, open: number) {
  const a = (open * WIDE_OPEN * Math.PI) / 180,
    [s, c] = [Math.sin(a), Math.cos(a)];
  return ([x, y, z]: Spot): Spot => [
    door.wide / 2 + x * c + z * s,
    y,
    z * c - x * s + 1,
  ];
}
const SEAM = { on: "leaf", color: setInk.ink.color, wide: 0.6 };
/** The line round each panel and each lever's plate, on both faces. */
export function ironDoorMarks(door: Doorway, open: number): Mark[] {
  const hang = hung(door, open),
    wide = door.wide - GAP,
    up = door.tall * (1 - PLATE.down),
    edge = along(49, (k): readonly [number, number] => {
      const a = k * 2 * Math.PI,
        [c, s] = [Math.cos(a), Math.sin(a)];
      return [
        PLATE.along + Math.sign(c) * 2 + 4 * c,
        up - 3 + Math.sign(s) * 13 + 4 * s,
      ];
    }),
    panels = panelsOf(door).map(([from, to]) =>
      (
        [
          [10, from],
          [wide - 10, from],
          [wide - 10, to],
          [10, to],
          [10, from],
        ] as const
      ).map(([x, down]) => [x, door.tall - down] as const),
    );
  const faces = [0, -THICK].flatMap((z) =>
    [...panels, edge].map((line) => ({
      ...SEAM,
      line: line.map(([x, y]) => hang([x - wide, y, z])),
    })),
  );
  // Round the outer face of each lever's bar.
  const lever = up + 6.5,
    [from, to] = [PLATE.along - 3 - wide, PLATE.along + 17 - wide],
    bars = [6.2, -THICK - 6.2].map((z, i) => ({
      ...{ ...SEAM, on: `lever ${i} 1` },
      line: (
        [
          [from, -2.5],
          [to, -2.5],
          [to, 2.5],
          [from, 2.5],
          [from, -2.5],
        ] as const
      ).map(([x, y]) => hang([x, lever + y, z])),
    }));
  return [...faces, ...bars];
}
/** `open` from 0 to 1. */
export function ironDoorPieces(door: Doorway, open: number): Piece[] {
  const half = door.wide / 2,
    { deep, wide } = FRAME,
    hang = hung(door, open);
  const jamb = (
    name: string,
    mesh: Piece["mesh"],
    paints: Piece["paints"],
  ): Piece => ({ ...{ name, body: "frame", mesh, look: JAMB, paints } });
  return [
    jamb(
      "latch side",
      span([-half - wide, -half], [0, door.tall + wide], [-deep, 0]),
      ([x, y, z]) =>
        x > -half - 0.02
          ? onJamb(-z, y - door.tall * (1 - PLATE.down))
          : undefined,
    ),
    jamb(
      "hinge side",
      span([half, half + wide], [0, door.tall + wide], [-deep, 0]),
      ([x, , z]) => (x < half + 0.02 ? onJamb(-z) : undefined),
    ),
    jamb(
      "head",
      span([-half, half], [door.tall, door.tall + wide], [-deep, 0]),
      ([, y, z]) => (y < door.tall + 0.02 ? onJamb(-z) : undefined),
    ),
    ...leaf(door).map((piece) => ({ ...piece, place: hang })),
  ];
}
export const ironDoor = (door: Doorway, open: number): Thing => ({
  ...setInk,
  pieces: ironDoorPieces(door, open),
  marks: ironDoorMarks(door, open),
  weight: [0, door.tall / 2, 0],
  grips: { doorway: [0, 0, 0], lever: leverAt(door, open) },
});
/** Where the lever then is, for a hand. */
export const leverAt = (door: Doorway, open: number): Spot =>
  hung(
    door,
    open,
  )([
    -(door.wide - GAP) + PLATE.along + 8,
    door.tall * (1 - PLATE.down) + 6.5,
    5,
  ]);
