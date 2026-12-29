/** The whole roof's paintings, each made once. */
import { CM, painted } from "../../ep2/kitchen/surfaces";
import {
  AIR_CONDITIONERS,
  ELEVATOR,
  HOUSE,
  HOUSE_DOOR,
  ROOF,
  SIGNS,
  STAIRS,
  STAIRS_DOOR,
  type Block,
} from "../roof-map";
import { ROWS, paintRow, paintSky } from "./city";
import { paintFloor, paintPuddleSky, paintStillWater } from "./ground";
import { paintSign, paintTruss } from "./neon";
import {
  paintCabDoor,
  paintCabPlate,
  paintCurrent,
  paintGlass,
  paintRail,
  paintRailEnd,
  paintRailFront,
  paintTank,
  paintTankRim,
  paintUnitFront,
  paintUnitSide,
  paintUnitTop,
  paintWashing,
} from "./things";
import {
  paintCurb,
  paintHouseFront,
  paintIronDoor,
  paintLampBody,
  paintLampLight,
  paintParapet,
  paintRoom,
  paintRoomFloor,
  paintSide,
  paintStairsFront,
} from "./walls";
import { paintStairsDown } from "./stairs-down";
import { paintVentPipe } from "./vent-pipe";

/** Where floor and near floor meet: the near part needs fewer pixels. */
const FLOOR_SPLIT = 3.2;
const CURB = { wide: 0.16, tall: 0.15 } as const;
/** Along both open edges, with a gap for the elevator's doors. */
const CURBS: readonly Block[] = [
  { x0: ROOF.x0, back: ROOF.back, front: ELEVATOR.back },
  { x0: ROOF.x0, back: ELEVATOR.front, front: ROOF.front },
  { x0: ROOF.x1 - CURB.wide, back: ROOF.back, front: ROOF.front },
].map((it) => ({ ...it, x1: it.x0 + CURB.wide, tall: CURB.tall }));
/** The room behind Coilemur's door, from doorway to back wall. */
export const ROOM_DEEP = 1.5;

/** Soft and dark: laid under whatever stands on the roof. */
const paintUnder = () =>
  painted(100, 100, 2, (c) => {
    c.filter = "blur(16px)";
    c.fillStyle = "rgba(14,9,30,.72)";
    c.fillRect(14, 14, 72, 72);
  });

/** Everything on and round the roof, painted once. */
export function paintAll() {
  const deep = (it: Block) => (it.front - it.back) * CM,
    wide = (it: Block) => (it.x1 - it.x0) * CM;
  const units = Object.entries(AIR_CONDITIONERS).map(([name, it], i) => ({
    name,
    ...it,
    faces: {
      front: paintUnitFront(wide(it), it.tall * CM, 11 + i),
      side: paintUnitSide(deep(it), it.tall * CM, 21 + i),
      top: paintUnitTop(wide(it), deep(it), 31 + i),
    },
  }));
  const signs = (["ramen", "cat", "open"] as const).map((name) => ({
    ...{ name, ...SIGNS[name] },
    art: paintSign(name),
    truss: paintTruss((SIGNS[name].up - 0.2) * CM),
  }));
  return {
    sky: paintSky(),
    rows: ROWS.map((plan, i) => ({
      ...plan,
      art: paintRow(plan, 600 + i * 17),
    })),
    ...{ signs, units },
    floors: [
      [ROOF.back, FLOOR_SPLIT],
      [FLOOR_SPLIT, ROOF.front],
    ].map(([back, front]) => ({
      ...{ back, front },
      art: paintFloor(back, front),
    })),
    puddles: paintPuddleSky(),
    stillWater: paintStillWater(),
    curbs: CURBS.map((it) => ({
      ...it,
      faces: {
        front: paintCurb(wide(it), it.tall * CM),
        side: paintCurb(deep(it), it.tall * CM),
        top: paintCurb(wide(it), deep(it)),
      },
    })),
    parapet: paintParapet(),
    lamp: { body: paintLampBody(), light: paintLampLight() },
    stairs: {
      ...{ front: paintStairsFront(), down: paintStairsDown() },
      side: paintSide(STAIRS.front - STAIRS.back, STAIRS.tall, 74),
      door: paintIronDoor(
        (STAIRS_DOOR.x1 - STAIRS_DOOR.x0) * CM,
        STAIRS_DOOR.tall * CM,
        "#4b6a78",
      ),
    },
    house: {
      front: paintHouseFront(),
      side: paintSide(HOUSE.front - HOUSE.back, HOUSE.tall, 75),
      room: paintRoom(),
      roomFloor: paintRoomFloor(300, ROOM_DEEP * CM),
      door: paintIronDoor(
        (HOUSE_DOOR.x1 - HOUSE_DOOR.x0) * CM,
        HOUSE_DOOR.tall * CM,
        "#5b5470",
      ),
    },
    tank: {
      body: paintTank(),
      rims: { left: paintTankRim("left"), right: paintTankRim("right") },
    },
    rail: {
      ...{ top: paintRail(), front: paintRailFront() },
      ...{ end: paintRailEnd(), current: paintCurrent() },
    },
    washing: paintWashing(),
    pipe: paintVentPipe(),
    cab: {
      wall: paintGlass(wide(ELEVATOR), 1),
      side: paintGlass(deep(ELEVATOR), 1),
      open: paintGlass(deep(ELEVATOR), 0),
      door: paintCabDoor(deep(ELEVATOR) / 2),
      floor: paintCabPlate(wide(ELEVATOR), deep(ELEVATOR), false),
      ceiling: paintCabPlate(wide(ELEVATOR), deep(ELEVATOR), true),
      post: paintTruss(1300),
    },
    under: paintUnder(),
  };
}
export type Art = ReturnType<typeof paintAll>;
