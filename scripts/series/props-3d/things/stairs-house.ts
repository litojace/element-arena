/** The brick house the stairs come up in, episode 3: its door faces us, and
 *  behind it a landing and treads that go down into the dark. The middle of
 *  the doorway's foot, at the wall's face. */
import { rod, type Spot } from "../engine/mesh";
import type { Look, Piece, Thing } from "../engine/thing";
import { ironDoorMarks, ironDoorPieces, leverAt } from "./iron-door";
import { chance, SET, setInk, span, ZINC } from "./roof-set";

const { wide, deep, tall, door } = SET.stairs,
  X = wide / 2,
  HALF = door.wide / 2 + 6,
  WALL = 17,
  SLAB = 12;
const brick = (flat: string, shade: string, light: string): Look => ({
  ...{ flat, shade, light, shadeAt: 0.1, lightAt: 0.7, soft: 0.06 },
});
const BRICKS = [
    brick("#8f4a4c", "#5d2f3d", "#a85f5a"),
    brick("#84434a", "#552b3a", "#9c5755"),
    brick("#7a3c45", "#4e2736", "#925050"),
  ],
  MORTAR = brick("#5f3541", "#3d2130", "#744651"),
  PLASTER = brick("#6c5a6e", "#4a3c50", "#7e6b80");
/** Behind the door it gets dark, step by step: the walls and treads, and the
 *  yellow edges, which are seen longest. */
const DARKER = [0.8, 0.2, 0.1, 0.05, 0.02],
  EDGES = [0.9, 0.62, 0.4, 0.2, 0.08];
const dim = (look: Look, much: number): Look => {
  const one = (hex: string) =>
    `#${[1, 3, 5]
      .map((i) =>
        Math.round(parseInt(hex.slice(i, i + 2), 16) * much + 6 * (1 - much))
          .toString(16)
          .padStart(2, "0"),
      )
      .join("")}`;
  return {
    ...look,
    flat: one(look.flat),
    shade: one(look.shade),
    light: one(look.light ?? look.flat),
  };
};
/** 22 by 7 cm, every other row half a brick along. */
function brickAt(along: number, up: number) {
  const row = Math.floor(up / 8),
    k = along / 23 + (row % 2) / 2 + 40,
    one = Math.floor(k);
  if (up - row * 8 < 0.9 || (k - one) * 23 < 0.9) return MORTAR;
  return BRICKS[Math.floor(chance(one * 7 + row * 131) * BRICKS.length)];
}
const LANDING = 8.7,
  TREADS = 4,
  TREAD = { deep: 27, down: 10 },
  /** What it goes down in: its half width, and its far end. */
  PIT = { x: HALF + 12, back: -LANDING - TREADS * TREAD.deep };
/** Of the walls' inner sides, how dark at that depth. */
const inDark = (z: number) =>
  dim(PLASTER, DARKER[Math.min(4, Math.max(0, Math.floor(-z / 28)))]);
const wall = (name: string, mesh: Piece["mesh"]): Piece => ({
  ...{ name, body: "walls", mesh, look: BRICKS[0] },
  paints: ([x, y, z]) => {
    const front = z > -0.1,
      outer = Math.abs(x) > X - 0.1 || z < -deep + 0.1;
    if (front) return brickAt(x, y);
    if (outer) return brickAt(Math.abs(x) > X - 0.1 ? z : x, y);
    return inDark(z);
  },
});
const walls: Piece[] = [
  wall("left front", span([-X, -HALF], [0, tall - SLAB], [-WALL, 0])),
  wall("right front", span([HALF, X], [0, tall - SLAB], [-WALL, 0])),
  wall(
    "over the door",
    span([-HALF, HALF], [door.tall + 6, tall - SLAB], [-WALL, 0]),
  ),
  ...[-1, 1].map((side) =>
    wall(
      `side ${side}`,
      span(
        side < 0 ? [-X, -HALF - 12] : [HALF + 12, X],
        [-120, tall - SLAB],
        [-deep, -WALL],
      ),
    ),
  ),
  wall(
    "back",
    span(
      [-PIT.x, PIT.x],
      [-TREADS * TREAD.down, tall - SLAB],
      [-deep, -deep + 4],
    ),
  ),
  {
    ...{ name: "slab", look: ZINC },
    mesh: span([-X - 5, X + 5], [tall - SLAB, tall], [-deep - 5, 5]),
  },
  {
    ...{
      name: "lintel",
      look: { ...ZINC, flat: "#b9a9b0", light: "#d8c9cc", shade: "#8b7a86" },
    },
    mesh: span([-HALF - 8, HALF + 8], [door.tall + 6, door.tall + 16], [-2, 4]),
  },
];
/** Below the last tread nothing is seen any more. */
const dark: Piece = {
  ...{ name: "dark", look: { flat: "#06040c", shade: "#06040c" } },
  mesh: span([-PIT.x, PIT.x], [-120, tall - SLAB], [PIT.back, PIT.back + 2]),
};
const EDGE = brick("#d6a63c", "#8f6c26", "#ecc566"),
  STONE = brick("#8f88a6", "#55506c", "#b0a9c4");
/** The landing, then each tread lower and darker, a yellow edge at its end. */
const steps = Array.from({ length: TREADS + 1 }, (_, i): Piece => {
  const top = -i * TREAD.down,
    front = i ? -LANDING - (i - 1) * TREAD.deep : 0,
    back = i ? front - TREAD.deep : -LANDING;
  return {
    ...{ name: `step ${i}`, look: dim(STONE, DARKER[i]) },
    mesh: span([-PIT.x, PIT.x], [top - 12, top + 0.4], [back, front]),
    paints: ([, , z]) => (z < back + 5 ? dim(EDGE, EDGES[i]) : undefined),
  };
});
/** Along the left wall, over the steps' edges: so high at the landing's. */
const RAIL = { x: -door.wide / 2 - 4, up: 102.5, thick: 2.5 },
  railAt = (z: number): Spot => [
    RAIL.x,
    RAIL.up + ((z + LANDING) * TREAD.down) / TREAD.deep,
    z,
  ];
const rail: Piece = {
  ...{ name: "rail", look: dim(EDGE, EDGES[1]), thin: true },
  mesh: rod([railAt(-WALL), railAt(PIT.back)], RAIL.thick),
};
/** The roof round the pit the treads go down in, no further out than the house:
 *  what is under it is not seen past its upright edges either. */
const ground = (
    side: string,
    x: readonly [number, number],
    z: readonly [number, number],
  ): Piece => ({
    ...{ name: `roof ${side}`, look: ZINC, hides: true },
    mesh: span(x, [-120, 0], z),
  }),
  roof: Piece[] = [
    ground("before", [-X - 6, X + 6], [0, 3]),
    ground("behind", [-X - 6, X + 6], [-deep - 6, PIT.back]),
    ground("left", [-X - 6, -PIT.x - 1], [PIT.back, 0]),
    ground("right", [PIT.x + 1, X + 6], [PIT.back, 0]),
  ];
/** `open` from 0 to 1: how far its iron door is. */
export const stairsHouse = (open: number): Thing => ({
  ...setInk,
  pieces: [
    ...walls,
    ...steps,
    dark,
    rail,
    ...ironDoorPieces(door, open),
    ...roof,
  ],
  weight: [0, tall / 2, -deep / 2],
  marks: ironDoorMarks(door, open),
  grips: { doorway: [0, 0, 0], lever: leverAt(door, open) },
});
