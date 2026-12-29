/**
 * The roof's light: every lamp with its own switch, so that the blackout can
 * roll away from us and come back. Nothing shining is painted into the set.
 */
import type { createLighting } from "../../../engine/light";
import type { Lens, Place } from "../../ep2/kitchen/lens";
import { lands } from "../../ep2/kitchen/lens";
import type { Lit, RoomLight } from "../../ep2/kitchen/surfaces";
import {
  ELEVATOR,
  FLAME,
  HOUSE,
  HOUSE_DOOR,
  PARAPET,
  RAIL,
  SIGNS,
  SIGNS_Y,
  STAIRS,
  STAIRS_DOOR,
} from "../roof-map";

/** The city's rows of houses, the nearest first. */
export const CITY_ROWS = 5;
export interface Night {
  /** Each 0 (out) to 1. */
  cat: number;
  ramen: number;
  open: number;
  lamps: number;
  /** The city's windows, row by row, the nearest first. */
  rows: readonly number[];
  /** The two lamps over the doors: the stairs' and Coilemur's. */
  stairs: number;
  elevator: number;
  /** The light in Coilemur's room. */
  room: number;
  /** The power rail: 0 idle, 1 live. */
  rail: number;
  /** The one flame of the dark scene. */
  flame: number;
  /** The glow round it, where the flame itself is in the picture. */
  flameGlow: number;
  /** 0 night, 1 pale morning. */
  dawn: number;
  /** 0 dry to 1 steady rain. */
  rain: number;
}
const all = (power: number) => Array.from({ length: CITY_ROWS }, () => power);
export const NEON_NIGHT: Night = {
  ...{ cat: 1, ramen: 1, open: 1, lamps: 1, rows: all(1) },
  ...{ stairs: 1, elevator: 1, room: 1 },
  ...{ rail: 0, flame: 0, flameGlow: 0, dawn: 0, rain: 1 },
};
export const BLACKOUT: Night = {
  ...{ cat: 0, ramen: 0, open: 0, lamps: 0, rows: all(0) },
  ...{ stairs: 0, elevator: 0, room: 0 },
  ...{ rail: 0, flame: 0, flameGlow: 0, dawn: 0, rain: 1 },
};
export const BY_THE_FLAME: Night = { ...BLACKOUT, flame: 1, flameGlow: 1 };
/** The shadows on the bricks: the flame is before the wall, on our side, and
 *  out of the picture. It lights bricks and floor; no glow lies on a shadow. */
export const THE_WALL_ALONE: Night = {
  ...BY_THE_FLAME,
  ...{ flame: 1.15, flameGlow: 0 },
};
export const DAWN: Night = {
  ...NEON_NIGHT,
  ...{ cat: 0.38, ramen: 0.34, open: 0.34, lamps: 0.3 },
  rows: [0.5, 0.42, 0.25, 0.1, 0],
  ...{ dawn: 1, rain: 0 },
};

type Color = readonly [number, number, number];
const PINK: Color = [1.25, 0.3, 0.82],
  CYAN: Color = [0.2, 0.92, 1.1],
  AMBER: Color = [1.2, 0.66, 0.24],
  WARM: Color = [1.3, 0.9, 0.5],
  WHITE: Color = [0.86, 1, 1.02],
  RED: Color = [1, 0.14, 0.12],
  FIRE: Color = [1.7, 0.92, 0.42];
/** By night and at dawn: what is there without a lamp. */
const SKY_NIGHT: Color = [0.37, 0.34, 0.53],
  SKY_DARK: Color = [0.235, 0.25, 0.4],
  SKY_DAWN: Color = [0.86, 0.8, 0.88];

export const PARAPET_LAMPS = [-7, -2.55, 2.75] as const;
const LAMP_UP = 0.62;
/** Light in front of a sign, so that it falls on what faces us too. */
const before = (it: { x: number; up: number; tall: number }): Place => ({
  x: it.x,
  y: SIGNS_Y + 2.4,
  up: it.up + it.tall * 0.55,
});
const middle = (a: number, b: number) => (a + b) / 2;
export const ELEVATOR_LAMP: Place = {
  x: middle(ELEVATOR.x0, ELEVATOR.x1),
  y: middle(ELEVATOR.back, ELEVATOR.front),
  up: ELEVATOR.tall - 0.2,
};
/** A lamp hangs over each doorway, on its wall. */
const over = (
  door: { x0: number; x1: number; tall: number },
  y: number,
): Place => ({ x: middle(door.x0, door.x1), y, up: door.tall + 0.36 });
export const DOOR_LAMPS: readonly Place[] = [
  over(STAIRS_DOOR, STAIRS.front),
  over(HOUSE_DOOR, HOUSE.front),
];
const ROOM_LAMP: Place = {
  x: middle(HOUSE_DOOR.x0, HOUSE_DOOR.x1),
  y: HOUSE.front + 0.25,
  up: 1.15,
};

const blend = (a: Color, b: Color, k: number) =>
  a.map((v, i) => v + (b[i] - v) * k) as unknown as Color;

/** How open Coilemur's door is, and how far the elevator has sunk, matter too. */
export function nightLight(
  n: Night,
  { doorOpen, sunk }: { doorOpen: number; sunk: number },
  carried: readonly Lit[] = [],
): RoomLight {
  const city = n.rows.reduce((sum, v) => sum + v, 0) / n.rows.length;
  const signs: Lit[] = [
    { at: before(SIGNS.cat), color: PINK, reach: 8.5, power: n.cat * 0.75 },
    { at: before(SIGNS.ramen), color: AMBER, reach: 5.5, power: n.ramen * 0.5 },
    { at: before(SIGNS.open), color: CYAN, reach: 6.5, power: n.open * 0.62 },
  ];
  const lamps = PARAPET_LAMPS.map((x): Lit => ({
    at: { x, y: PARAPET.y + 0.35, up: LAMP_UP },
    ...{ color: WARM, reach: 1.9, power: n.lamps * 0.8 },
  }));
  return {
    bright: Math.max(city, n.dawn),
    dusk: blend(blend(SKY_DARK, SKY_NIGHT, city), SKY_DAWN, n.dawn),
    lights: [
      ...signs,
      ...lamps,
      ...DOOR_LAMPS.map((at) => ({
        at: { ...at, y: at.y + 0.3 },
        ...{ color: WARM, reach: 3, power: n.stairs * 0.8 },
      })),
      {
        at: { ...ELEVATOR_LAMP, up: ELEVATOR_LAMP.up - sunk },
        ...{ color: WHITE, reach: 3.4, power: n.elevator * 0.85 },
      },
      {
        at: ROOM_LAMP,
        ...{ color: WARM, reach: 3.6, power: n.room * doorOpen * 0.95 },
      },
      {
        at: { x: middle(RAIL.x0, RAIL.x1), y: RAIL.y, up: 0.35 },
        ...{ color: CYAN, reach: 3.2, power: n.rail },
      },
      { at: FLAME, color: FIRE, reach: 6.4, power: n.flame },
      ...carried,
    ].filter(({ power }) => power > 0.01),
  };
}

/** A glow in the wet air round what shines. */
export interface Glow {
  at: Place;
  /** Units. */
  reach: number;
  color: Color;
  power: number;
}
/** Past the roof's edge: everything on the roof stands before these. */
export function farGlows(n: Night, sunk: number): Glow[] {
  const sign = (it: { x: number; up: number; tall: number }): Place => ({
    ...{ x: it.x, y: SIGNS_Y },
    up: it.up + it.tall / 2,
  });
  const haze = 0.55 + 0.45 * n.rain,
    cat = sign(SIGNS.cat);
  return [
    { at: cat, reach: 2.7, color: PINK, power: n.cat * 0.27 * haze },
    { at: cat, reach: 1.6, color: CYAN, power: n.cat * 0.14 * haze },
    {
      ...{ at: sign(SIGNS.ramen), reach: 1.9, color: PINK },
      power: n.ramen * 0.16 * haze,
    },
    {
      ...{ at: sign(SIGNS.open), reach: 2, color: CYAN },
      power: n.open * 0.16 * haze,
    },
    {
      at: { ...ELEVATOR_LAMP, up: ELEVATOR_LAMP.up - sunk },
      ...{ reach: 1.5, color: WHITE, power: n.elevator * 0.2 * haze },
    },
  ];
}
/** On the roof: whoever stands nearer covers them. */
export function roofGlows(n: Night): Glow[] {
  return [
    ...PARAPET_LAMPS.map((x) => ({
      at: { x, y: PARAPET.y + 0.03, up: LAMP_UP },
      ...{ reach: 0.42, color: WARM, power: n.lamps * 0.5 },
    })),
    ...DOOR_LAMPS.map((at) => ({
      at: { ...at, y: at.y + 0.03 },
      ...{ reach: 0.5, color: WARM, power: n.stairs * 0.5 },
    })),
    ...[RAIL.x0, RAIL.x1].map((x) => ({
      at: { x, y: RAIL.y + 0.12, up: 0.2 },
      ...{ reach: 0.3, color: RED, power: 0.5 * Math.max(n.lamps, n.dawn) },
    })),
    { at: FLAME, reach: 0.75, color: FIRE, power: n.flame * n.flameGlow * 0.5 },
  ];
}
export function drawGlow(
  c: CanvasRenderingContext2D,
  lighting: ReturnType<typeof createLighting>,
  lens: Lens,
  { at, reach, color, power }: Glow,
) {
  const { x, y, size, far } = lands(lens, at);
  if (far < 0.6 || power <= 0.01) return;
  const most = Math.max(...color),
    tint = color.map((v) => v / most) as unknown as Color;
  lighting.glow(c, { x, y, reach: reach * size, color: tint, power }, 1);
}
