/** Where each painting stands, from roof-map.ts, for any lens and state. */
import { type Lens, type Place } from "../../ep2/kitchen/lens";
import {
  CM,
  facingDoor,
  facingUs,
  lying,
  standing,
  type Corners,
  type Surface,
} from "../../ep2/kitchen/surfaces";
import {
  ELEVATOR,
  HOUSE,
  HOUSE_DOOR,
  PARAPET,
  RAIL,
  ROOF,
  SIGNS_Y,
  STAIRS,
  STAIRS_DOOR,
  TANK,
  VENT_PIPE,
  WASHING,
  type Block,
} from "../roof-map";
import { ROOM_DEEP, type Art } from "./art";
import { ROW_FOOT, ROW_TOP, rowWide } from "./city";
import { SPILL } from "./neon";
import { DOOR_LAMPS, PARAPET_LAMPS, type Night } from "./night";
import { stairsDown } from "./stairs-down";
import { RAIL_TALL, TANK_AREA, WASHING_AREA } from "./things";
import { PIPE_AREA } from "./vent-pipe";

export interface RoofState {
  night: Night;
  /** 0 shut to 1 wide open. */
  stairsDoor: number;
  houseDoor: number;
  cabDoors: number;
  /** Units the elevator is below the roof. */
  sunk: number;
  /** The other way, out of the iron door: only floor, parapet and city. */
  openSide?: boolean;
  /** Our eye is beside the elevator, below the roof: only it and the city. */
  belowRoof?: boolean;
  /** Without the washing: where our eye is right beside it. */
  washingIn?: boolean;
}
/** Something standing on the roof, and how near us it stands: in the lens's
 *  own direction, so that the cast can be put between. */
export interface Piece extends Surface {
  near: number;
  /** Where it meets the floor, from 0, in units: its mirror hangs from there. */
  foot?: number;
}

const CITY_MIDDLE = 1;

interface Faces {
  front: HTMLCanvasElement;
  side: HTMLCanvasElement;
  top?: HTMLCanvasElement;
}
/** A side of a block seen from the left: its left edge is the far one. */
const facingLeft = (x: number, it: Block): Corners => {
  const [a, b, c, d] = facingDoor(x, [it.back, it.front], [0, it.tall]);
  return [b, a, d, c];
};
/** The faces of a block that the eye can see, the front one last. */
export function blockPieces(lens: Lens, it: Block, faces: Faces): Piece[] {
  const near = nearOf(lens, it.x0, it.front),
    pieces: Piece[] = [];
  if (faces.top && lens.eye.up > it.tall)
    pieces.push({
      ...{ art: faces.top, near },
      corners: lying([it.x0, it.x1], [it.back, it.front], it.tall),
    });
  if (lens.eye.x > it.x1)
    pieces.push({
      ...{ art: faces.side, near },
      corners: facingDoor(it.x1, [it.back, it.front], [0, it.tall]),
    });
  if (lens.eye.x < it.x0)
    pieces.push({ art: faces.side, near, corners: facingLeft(it.x0, it) });
  pieces.push({
    ...{ art: faces.front, near },
    corners: facingUs([it.x0, it.x1], it.front, [0, it.tall]),
  });
  return pieces;
}
/** What is nearer covers what is further. Down the roof's length a block
 *  counts from its far edge: whoever is beside it stands in front of it. */
export const nearOf = (lens: Lens, x: number, y: number) =>
  lens.looks === "wall" ? y : x;

/** A door leaf hung at the right of its doorway, turned out toward us. */
function leaf(
  door: { x0: number; x1: number; tall: number },
  y: number,
  open: number,
): Corners {
  const turn = open * Math.PI * 0.56,
    wide = door.x1 - door.x0,
    end = { x: door.x1 - Math.cos(turn) * wide, y: y + Math.sin(turn) * wide };
  const at = (p: { x: number; y: number }, up: number): Place => ({ ...p, up });
  const hinge = { x: door.x1, y };
  return [at(end, door.tall), at(hinge, door.tall), at(hinge, 0), at(end, 0)];
}

/** The city, or what of it is seen down the roof's length. */
export function cityBehind(lens: Lens, art: Art, night: Night): Surface[] {
  const up = [ROW_FOOT, ROW_TOP] as const;
  return art.rows
    .map(({ art: row, ...plan }, i): Surface[] => {
      const { away } = plan,
        half = rowWide(plan) / 2;
      const corners =
        lens.looks === "wall"
          ? facingUs(
              [CITY_MIDDLE - half, CITY_MIDDLE + half],
              ROOF.back - away,
              up,
            )
          : facingDoor(ROOF.x0 - 3 - away, [-half, half], up);
      const power = night.rows[i];
      return [
        { art: row.houses, corners },
        ...(night.dawn > 0.01
          ? [{ art: row.morning, corners, own: night.dawn }]
          : []),
        ...(power > 0.01 ? [{ art: row.windows, corners, own: power }] : []),
      ];
    })
    .reverse()
    .flat();
}
export function signsBehind(art: Art, night: Night): Surface[] {
  return art.signs.flatMap(({ name, x, up, wide, tall, art: sign, truss }) => {
    const corners = facingUs([x - wide / 2, x + wide / 2], SIGNS_Y, [
      ...([up, up + tall] as const),
    ]);
    const leg = (side: number): Surface => ({
      art: truss,
      corners: facingUs(
        [x + side * wide * 0.28 - 0.08, x + side * wide * 0.28 + 0.08],
        SIGNS_Y - 0.06,
        [0.3, up + 0.1],
      ),
    });
    const power = night[name];
    return [
      leg(-1),
      leg(1),
      { art: sign.off, corners },
      ...(power > 0.01
        ? [
            {
              ...{ art: sign.light, own: power },
              corners: facingUs(
                [x - wide / 2 - SPILL, x + wide / 2 + SPILL],
                SIGNS_Y,
                [up - SPILL, up + tall + SPILL],
              ),
            },
          ]
        : []),
    ];
  });
}
/** Dark, soft patches under what stands: nothing floats. */
export function undersides(art: Art): Surface[] {
  const under = (x0: number, x1: number, back: number, front: number) => ({
    art: art.under,
    corners: lying([x0 - 0.2, x1 + 0.2], [back - 0.16, front + 0.2], 0.002),
  });
  return [
    ...[TANK, VENT_PIPE].map(({ x, y, radius }) =>
      under(x - radius, x + radius, y - radius, y + radius),
    ),
    ...[STAIRS, HOUSE, ...art.units].map((it) =>
      under(it.x0, it.x1, it.back, it.front),
    ),
    under(ROOF.x0, ROOF.x1, PARAPET.y, PARAPET.y + 0.1),
  ];
}
/** The power rail lies on the roof: nobody is ever behind it. */
export function railPieces(art: Art, night: Night): Surface[] {
  const { x0, x1, y, wide } = RAIL,
    span = [x0, x1] as const,
    deep = [y - wide / 2, y + wide / 2] as const;
  return [
    { art: art.rail.top, corners: lying(span, deep, RAIL_TALL) },
    ...(night.rail > 0.01
      ? [
          {
            art: art.rail.current,
            corners: lying(span, deep, RAIL_TALL + 0.01),
            own: night.rail,
          },
        ]
      : []),
    { art: art.rail.front, corners: facingUs(span, deep[1], [0, RAIL_TALL]) },
    ...[x0, x1].map((x) => ({
      art: art.rail.end,
      corners: facingUs([x - 0.13, x + 0.13], deep[1] + 0.01, [0, 0.26]),
    })),
  ];
}
export function parapetPieces(art: Art, night: Night): Surface[] {
  const lamp = (canvas: HTMLCanvasElement, own?: number) =>
    PARAPET_LAMPS.map((x) => ({
      ...{ art: canvas, own },
      corners: facingUs([x - 0.12, x + 0.12], PARAPET.y + 0.02, [0.5, 0.74]),
    }));
  return [
    {
      art: art.parapet,
      corners: facingUs([ROOF.x0, ROOF.x1], PARAPET.y, [0, PARAPET.tall]),
    },
    ...lamp(art.lamp.body),
    ...(night.lamps > 0.01 ? lamp(art.lamp.light, night.lamps) : []),
  ];
}
/** The lamp over a door, just before its wall. */
function doorLamp(lens: Lens, art: Art, which: 0 | 1, power: number): Piece[] {
  const { x, y, up } = DOOR_LAMPS[which];
  const layer = (canvas: HTMLCanvasElement, own?: number): Piece => ({
    ...{ art: canvas, own, near: nearOf(lens, x, y) },
    corners: facingUs([x - 0.13, x + 0.13], y + 0.02, [up - 0.13, up + 0.13]),
  });
  return [
    layer(art.lamp.body),
    ...(power > 0.01 ? [layer(art.lamp.light, power)] : []),
  ];
}
function stairsPieces(lens: Lens, art: Art, open: number): Piece[] {
  const near = nearOf(lens, STAIRS.x0, STAIRS.front);
  return [
    // (Behind a shut door they would show through the floor from low down.)
    ...(open > 0 ? stairsDown(lens, art.stairs.down) : []).map((it) => ({
      ...it,
      near,
    })),
    ...blockPieces(lens, STAIRS, art.stairs),
    {
      ...{ art: art.stairs.door, near: near + 0.01 },
      corners: leaf(STAIRS_DOOR, STAIRS.front + 0.01, open),
    },
  ];
}
function housePieces(lens: Lens, art: Art, open: number): Piece[] {
  const near = nearOf(lens, HOUSE.x0, HOUSE.front),
    middle = (HOUSE_DOOR.x0 + HOUSE_DOOR.x1) / 2,
    across = [middle - 1.5, middle + 1.5] as const,
    back = HOUSE.front - ROOM_DEEP;
  return [
    { art: art.house.room, near, corners: facingUs(across, back, [0, 2.3]) },
    {
      ...{ art: art.house.roomFloor, near },
      corners: lying(across, [back, HOUSE.front], 0.01),
    },
    ...blockPieces(lens, HOUSE, art.house),
    {
      ...{ art: art.house.door, near: near + 0.01 },
      corners: leaf(HOUSE_DOOR, HOUSE.front + 0.01, open),
    },
  ];
}
function tankPieces(lens: Lens, art: Art, night: Night): Piece[] {
  const near = nearOf(lens, TANK.x, TANK.y),
    at = { x: TANK.x, y: TANK.y, up: 0 };
  const layer = (canvas: HTMLCanvasElement, own?: number): Piece => ({
    ...standing(lens, { canvas, ...TANK_AREA }, at),
    ...{ near, own },
  });
  return [
    layer(art.tank.body),
    ...(night.cat > 0.01 ? [layer(art.tank.rims.left, night.cat)] : []),
    ...(night.open > 0.01 ? [layer(art.tank.rims.right, night.open)] : []),
  ];
}
/** The cab hangs outside the roof's edge: nothing on the roof is ever behind
 *  it, and the floor covers what has sunk. Whoever rides in it goes between
 *  its far and its near sides. */
export function cabPieces(lens: Lens, art: Art, state: RoofState): Piece[] {
  const { x0, x1, back, front, tall } = ELEVATOR,
    up = [-state.sunk, tall - state.sunk] as const,
    middle = (back + front) / 2,
    half = (front - back) / 2,
    slides = state.cabDoors * half * 0.86;
  const facing = lens.looks === "wall",
    far = facing ? back : x0,
    near = facing ? front : x1;
  // (Each from where they meet outward: one is the other's mirror image.)
  const doors = [
    [back - slides, middle - slides],
    [front + slides, middle + slides],
  ].map(([from, to]) => ({
    ...{ art: art.cab.door, near },
    corners: facingDoor(x1 + 0.02, [from, to], [up[0] + 0.1, up[1] - 0.14]),
  }));
  const wall = (y: number, at: number): Piece => ({
      ...{ art: art.cab.wall, near: at },
      corners: facingUs([x0, x1], y, up),
    }),
    side = (x: number, at: number, canvas = art.cab.side): Piece => ({
      ...{ art: canvas, near: at },
      corners: facingDoor(x, [back, front], up),
    });
  const post = (y: number): Piece => ({
    ...{ art: art.cab.post, near: far - 0.02 },
    corners: facing
      ? facingUs(
          [x0 + 0.05 + (y - back) * 0.8, x0 + 0.21 + (y - back) * 0.8],
          back - 0.05,
          [-10.4, 2.6],
        )
      : facingDoor(x0 - 0.05, [y, y + 0.16], [-10.4, 2.6]),
  });
  return [
    post(back),
    post(front - 0.16),
    {
      ...{ art: art.cab.floor, near: far },
      corners: lying([x0, x1], [back, front], up[0]),
    },
    {
      ...{ art: art.cab.ceiling, near: far },
      corners: lying([x0, x1], [back, front], up[1]),
    },
    side(x0, far),
    wall(back, far),
    wall(front, near),
    side(x1, near, art.cab.open),
    ...doors,
  ];
}
function pipePiece(lens: Lens, art: Art): Piece {
  const { x, y } = VENT_PIPE;
  return {
    ...standing(lens, { canvas: art.pipe, ...PIPE_AREA }, { x, y, up: 0 }),
    near: nearOf(lens, x, y),
  };
}
function washingPiece(lens: Lens, art: Art): Piece {
  const { w, h } = WASHING_AREA,
    x0 = WASHING.x0 - 0.12;
  return {
    ...{ art: art.washing, near: nearOf(lens, WASHING.x0, WASHING.y) },
    corners: facingUs([x0, x0 + w / CM], WASHING.y, [0, h / CM]),
  };
}
/** Everything that somebody can stand before or behind, the furthest first. */
export function standingPieces(
  lens: Lens,
  art: Art,
  state: RoofState,
): Piece[] {
  if (state.openSide) return [];
  return [
    ...stairsPieces(lens, art, state.stairsDoor),
    ...doorLamp(lens, art, 0, state.night.stairs),
    ...art.units.flatMap((it) => blockPieces(lens, it, it.faces)),
    ...(state.washingIn ? [] : [washingPiece(lens, art)]),
    ...tankPieces(lens, art, state.night),
    pipePiece(lens, art),
    ...housePieces(lens, art, state.houseDoor),
    ...doorLamp(lens, art, 1, state.night.stairs),
  ];
}
