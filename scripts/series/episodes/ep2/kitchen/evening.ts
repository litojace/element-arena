/**
 * The evening's light in the kitchen: dusk from the windows, the hanging
 * lamps, and the oven's fire. Each lamp can be dimmed by itself.
 */
import type { createLighting } from "../../../engine/light";
import { ease } from "../../../engine/time";
import { BENCH, LAMPS, LAMP_HANGS, OVEN, WORK_LAMP } from "../kitchen-map";
import { lands, type Lens, type Place } from "./lens";
import type { Lit, RoomLight } from "./surfaces";

export interface Evening {
  /** Each hanging lamp, 0 (out) to 1, in the map's order. */
  lamps: readonly number[];
  fire: number;
  workLamp: number;
  /** What is left of the day: 0 is pitch black. */
  dusk: number;
}
export const ALL_LIT: Evening = {
  lamps: LAMPS.map(() => 1),
  ...{ fire: 1, workLamp: 1, dusk: 1 },
};
/** Lit, but the lamps by the door go out one after another: so many have. */
export const lampsOut = (gone: number): Evening => ({
  ...ALL_LIT,
  lamps: LAMPS.map((_, i) => Math.min(1, Math.max(0, LAMPS.length - i - gone))),
});
/** Its hanging lamps and the day so much weaker; what burns, burns. */
export const dimmed = (e: Evening, k: number): Evening => ({
  ...e,
  ...{ lamps: e.lamps.map((v) => v * k), dusk: e.dusk * k },
});
const DUSK = [0.36, 0.32, 0.45] as const,
  WARM = [1.22, 0.98, 0.64] as const,
  EMBER = [1.5, 0.5, 0.16] as const,
  ROSE = [0.42, 0.24, 0.26] as const;
const MOUTH: Place = {
  x: OVEN.face,
  y: (OVEN.mouth.back + OVEN.mouth.front) / 2,
  up: BENCH.tall + 0.3,
};
const FLAME: Place = { ...WORK_LAMP, up: BENCH.tall + 0.28 };

/** `carried`: what the cast brings with it. */
export const roomLight = (
  e: Evening,
  carried: readonly Lit[] = [],
): RoomLight => ({
  bright: e.dusk * (e.lamps.reduce((sum, v) => sum + v, 0) / e.lamps.length),
  dusk: DUSK.map((v) => v * e.dusk) as unknown as RoomLight["dusk"],
  lights: [
    ...LAMPS.map((x, i): Lit => ({
      ...{ at: { x, ...LAMP_HANGS }, color: WARM, reach: 4.5 },
      ...{ power: e.lamps[i], shaded: true },
    })),
    {
      at: { ...MOUTH, x: MOUTH.x + 0.25 },
      color: EMBER,
      reach: 3.6,
      power: e.fire,
    },
    { at: FLAME, color: WARM, reach: 1.7, power: e.workLamp * 0.8 },
    { at: { x: -2, y: -0.9, up: 2.9 }, color: ROSE, reach: 2.6, power: e.dusk },
    ...carried,
  ],
});

/** Half a figure's head, and how high it is with its flame or ears. */
const HEAD = { sure: 0.32, half: 0.7, high: 1.15 } as const;
/** How much of what shines at `flame` is seen past those who stand before it:
 *  1 all, 0 behind a head. No glow lies over the eyes of one in front. */
export function seenPast(
  lens: Lens,
  flame: Place,
  figures: readonly Place[],
): number {
  const it = lands(lens, flame);
  return figures.reduce((seen, at) => {
    const before = lands(lens, at),
      up = flame.up - at.up;
    if (before.far >= it.far || up < 0 || up > HEAD.high) return seen;
    const aside = Math.abs(before.x - it.x) / before.size;
    return Math.min(seen, ease(aside, HEAD.sure, HEAD.half));
  }, 1);
}
/** The glow in the air round what shines, over the finished picture. */
export function drawGlows(
  c: CanvasRenderingContext2D,
  lighting: ReturnType<typeof createLighting>,
  lens: Lens,
  e: Evening,
  /** How much of them is seen through what is in the air, 0 to 1. */
  seen = 1,
  /** Who may stand before the lamp on the bench. */
  figures: readonly Place[] = [],
) {
  const glow = (
    place: Place,
    reach: number,
    color: readonly [number, number, number],
    power: number,
  ) => {
    const { x, y, size, far } = lands(lens, place);
    if (far < 0.6) return;
    lighting.glow(c, { x, y, reach: reach * size, color, power }, seen);
  };
  LAMPS.forEach((x, i) => {
    glow({ x, ...LAMP_HANGS }, 0.55, [1, 0.78, 0.42], e.lamps[i] * 0.3);
    // The bulb itself, white-hot.
    const bulb = { x, y: LAMP_HANGS.y, up: LAMP_HANGS.up - 0.045 };
    // (As a lamp dies, its filament is the last to glow.)
    glow(bulb, 0.15, [1, 0.95, 0.78], Math.sqrt(e.lamps[i]));
  });
  glow(MOUTH, 1.3, [1, 0.4, 0.14], e.fire * 0.4);
  glow(
    ...([FLAME, 0.4, [1, 0.8, 0.46]] as const),
    e.workLamp * 0.4 * seenPast(lens, FLAME, figures),
  );
}
