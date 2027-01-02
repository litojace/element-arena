/** Where each painting stands, from roof-map.ts, for any lens and state. */
import { type Lens } from "../../ep2/kitchen/lens";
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
import { doorPieces, framePieces } from "./iron-door";
import { nearOf, type Piece } from "./near";
import { upright } from "./placed-art";
import { DOOR_LAMPS, PARAPET_LAMPS, type Night } from "./night";
import { boxSeen, type Sides } from "./solid-box";
import { stairsDown } from "./stairs-down";
import { PANE_THICK, RAIL_TALL, TANK_AREA, WASHING_AREA } from "./things";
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
  /** The vent pipe is pulled over by so many degrees, to our right. */
  pipeLeans?: number;
  /** Without the washing: where our eye is right beside it. */
  washingIn?: boolean;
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
  // (Whoever comes up them stands before them, and behind the door's wall.)
  const near = nearOf(lens, STAIRS.x0, STAIRS.back);
  return [
    // (Behind a shut door they would show through the floor from low down.)
    ...(open > 0 ? stairsDown(lens, art.stairs.down) : []).map((it) => ({
      ...it,
      near,
    })),
    ...framePieces(lens, STAIRS_DOOR, STAIRS.front, art.stairs.door),
    ...blockPieces(lens, STAIRS, art.stairs),
    ...doorPieces(lens, STAIRS_DOOR, STAIRS.front, open, art.stairs.door),
  ];
}
function housePieces(lens: Lens, art: Art, open: number): Piece[] {
  const middle = (HOUSE_DOOR.x0 + HOUSE_DOOR.x1) / 2,
    across = [middle - 1.5, middle + 1.5] as const,
    back = HOUSE.front - ROOM_DEEP,
    // (Whoever stands in the room stands before its back wall and its floor.)
    inside = nearOf(lens, HOUSE.x0, back);
  return [
    {
      ...{ art: art.house.room, near: inside },
      corners: facingUs(across, back, [0, 2.3]),
    },
    {
      ...{ art: art.house.roomFloor, near: inside },
      corners: lying(across, [back, HOUSE.front], 0.01),
    },
    ...framePieces(lens, HOUSE_DOOR, HOUSE.front, art.house.door),
    ...blockPieces(lens, HOUSE, art.house),
    ...doorPieces(lens, HOUSE_DOOR, HOUSE.front, open, art.house.door),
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
    half = (front - back) / 2,
    slides = state.cabDoors * half * 0.86;
  const facing = lens.looks === "wall",
    far = facing ? back : x0,
    near = facing ? front : x1;
  // Panes as thick as their frames; each hangs from its outer edge, and ends
  // where the two meet.
  const doors = [
    { from: back - slides, way: 1, out: [0.02, 0.02 + PANE_THICK] },
    { from: front + slides, way: -1, out: [-0.02 - PANE_THICK, -0.02] },
  ].flatMap(({ from, way, out }) =>
    boxSeen(
      lens,
      { x: x1, y: from, along: { x: 0, y: way } },
      {
        along: [0, half],
        out: [out[0], out[1]],
        up: [up[0] + 0.1, up[1] - 0.14],
      },
      art.cab.door satisfies Sides,
      near,
    ),
  );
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
const pipePiece = (lens: Lens, art: Art, leans: number): Piece =>
  upright(
    lens,
    { canvas: art.pipe, ...PIPE_AREA },
    { at: { x: VENT_PIPE.x, y: VENT_PIPE.y, up: 0 }, turn: leans },
  );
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
    pipePiece(lens, art, state.pipeLeans ?? 0),
    ...housePieces(lens, art, state.houseDoor),
    ...doorLamp(lens, art, 1, state.night.stairs),
  ];
}
