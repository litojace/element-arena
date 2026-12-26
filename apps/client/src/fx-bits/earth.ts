import type { Fx } from "../fx-engine";

/** Dust and stone, for every skill that breaks the ground. */
export const SAND = 0xd9bf8f;
export const DUST = 0xc4a678;
export const DARK = 0x6b5640;
export const ROCK = [0x8a7a66, 0x6e604f, 0xa8977d];

/** Dust puffs that roll outward and settle. */
export const dust = (
  fx: Fx,
  x: number,
  y: number,
  n: number,
  speed: [number, number],
  o: { angle?: number; spread?: number; size?: [number, number] } = {},
) =>
  fx.burst({
    x,
    y,
    z: 4,
    count: n,
    kind: "smoke",
    color: [SAND, DUST, 0xe6d3ad],
    speed,
    up: [10, 50],
    life: [0.6, 1.2],
    size: o.size ?? [10, 18],
    drag: 3,
    angle: o.angle,
    spread: o.spread,
  });
/** Rock chips that fly, bounce and settle. */
export const rocks = (
  fx: Fx,
  x: number,
  y: number,
  n: number,
  speed: [number, number],
  up: [number, number],
  o: { angle?: number; spread?: number; size?: [number, number] } = {},
) =>
  fx.burst({
    x,
    y,
    z: 6,
    count: n,
    kind: "debris",
    color: ROCK,
    speed,
    up,
    life: [0.7, 1.2],
    size: o.size ?? [2.5, 5],
    grav: 1100,
    drag: 1.4,
    bounce: 0.3,
    angle: o.angle,
    spread: o.spread,
  });
