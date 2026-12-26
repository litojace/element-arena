import type { Fx } from "../../fx-engine";
import { ARM } from "../../ultimate-fx/kraken-arm";

/** Shadopus's ink in the air: the kraken's, glossy and black. */
export const INK = {
  edge: ARM.ink,
  body: 0x1c1038,
  sheen: 0x5a3fae,
  wet: ARM.wet,
};

/** A wide spill lets the floor through, so a dark outline still shows on it. */
export const INK_ON_FLOOR = 0.62;

/** Drops flicked off an arm or a jet. */
export const inkDrops = (
  fx: Fx,
  x: number,
  y: number,
  count: number,
  speed: [number, number],
  way: { angle?: number; spread?: number } = {},
) =>
  fx.burst({
    x,
    y,
    z: 12,
    count,
    kind: "drop",
    color: [INK.edge, INK.body, INK.sheen],
    speed,
    up: [50, 170],
    life: [0.35, 0.65],
    size: [1.8, 3.2],
    grav: 900,
    drag: 1.2,
    ...way,
  });
