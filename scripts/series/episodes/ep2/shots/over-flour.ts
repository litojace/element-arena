/** From the burst sack on, flour lies on the floor and the bench. */
import type { Ready } from "../clips/clip";
import type { Covers } from "../kitchen/room";

interface Pressed {
  /** Two heel tracks along the bench, from one x to the other. */
  tracks?: readonly [number, number];
}
/** Where the heels went, across the bench. */
const HEELS_Y = 1.02;
export const overFlour = ({ tracks }: Pressed = {}) => ({
  covers: ({ flour }: Ready): Covers => ({
    floor: [flour.floor],
    bench: [flour.bench, ...(tracks ? [flour.tracks(tracks, HEELS_Y)] : [])],
  }),
});
