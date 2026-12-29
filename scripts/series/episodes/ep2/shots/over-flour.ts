/** From the burst sack on, flour lies on the floor, the bench and everybody. */
import type { Ready } from "../clips/clip";
import type { FallenFlour } from "../kitchen/fallen-flour";
import { BENCH } from "../kitchen-map";
import type { Covers } from "../kitchen/room";

interface Pressed {
  /** Two heel tracks along the bench, from one x to the other. */
  tracks?: readonly [number, number];
}
/** Where the heels went, across the bench: the way the box is pushed. */
const HEELS_Y = BENCH.lane + 0.03;
/** How much of it lies on whoever was near, before the blast shook it. */
const FRESH = 0.9;

/** All that lies about, with what else covers those places over it. */
export const flourLies = (
  flour: FallenFlour,
  over: Omit<Covers, "beforeBench"> = {},
): Covers => ({
  ...{ wall: over.wall, ceiling: over.ceiling },
  cupboards: [flour.atTheWall, ...(over.cupboards ?? [])],
  floor: [flour.floor, ...(over.floor ?? [])],
  bench: [flour.bench, ...(over.bench ?? [])],
  beforeBench: [flour.atTheBench],
});
export const overFlour = ({ tracks }: Pressed = {}, dusted = FRESH) => ({
  dusted,
  // (Torn to bits: its rags behind two heads looked like somebody's ears.)
  sack: "unseen" as const,
  covers: ({ flour }: Ready): Covers =>
    flourLies(flour, { bench: tracks && [flour.tracks(tracks, HEELS_Y)] }),
});
