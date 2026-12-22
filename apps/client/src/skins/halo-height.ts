import type { CharacterId } from "@arena/shared";
import { redesignOf } from "../champion-redesign/registry";

/**
 * The top of what stands on a redesigned champion's head where a halo floats
 * (Lumoth's cloud of fluff, Mystowl's gem; under a sprout, which a halo rings), in the finished picture: higher than today's.
 */
const CREST_TOP: Partial<Record<CharacterId, number>> = {
  coilemur: 30,
  lumoth: 22,
  mystowl: 34,
  mossloth: 36,
  pangrove: 38,
  wombolder: 27,
};
/** From a halo's middle down past its lowest star, and a little air. */
const CLEARANCE = 8.5;

/** The height a halo's middle floats at: today's, or clear of a new crest. */
export function haloHeight(id: CharacterId, y: number) {
  const crest = redesignOf(id) && CREST_TOP[id];
  return crest ? Math.min(y, crest - CLEARANCE) : y;
}
