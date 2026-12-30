/** A frame's view, for holes.ts, where the film has a camera in the place. */
import { lands, seen, type Lens } from "../episodes/ep2/kitchen/lens";
import type { View } from "./holes";

/** Nearer than this it is beside us, not before us. */
const BEFORE_US = 0.3;
export const viewThrough = (lens: Lens, place: string): View => ({
  place,
  lands: (at) => (seen(lens, at).far > BEFORE_US ? lands(lens, at) : undefined),
});
