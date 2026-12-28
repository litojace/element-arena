// The directions the owner is asked about, beside the cords in use: A and B
// cords to stand on, C to E limbs that sweep out and curl up.
import type { TwinsDesign } from "../../twins/design";
import { buildWith } from "../build";
import { TWINS_PLUG } from "../design-plug";
import { inHalves, plugPieces, type LimbsPainted } from "../pieces";
import type { CordLook } from "./along";
import { BRAID } from "./braid";
import { BULB_CURLS, BULBS } from "./bulb";
import { COIL } from "./coil";
import { curlsLaid, curlsPainted, type Curls } from "./curl";
import { HELD_CURLS, HELD_PLUG } from "./held-plug";
import { JELLY, JELLY_CURLS } from "./jelly";

const limbed = (name: string, limbs: LimbsPainted): TwinsDesign => ({
  ...TWINS_PLUG,
  name: `plug-${name}`,
  pieces: () => plugPieces(limbs),
  picture: undefined,
});
const CURLED = buildWith(curlsLaid);
const curled = (name: string, curls: Curls, look: CordLook): TwinsDesign => ({
  ...limbed(name, curlsPainted(curls, look)),
  build: CURLED,
});
export const PROPOSED = {
  braid: limbed("braid", inHalves(BRAID)),
  coil: limbed("coil", inHalves(COIL)),
  jelly: curled("jelly", JELLY_CURLS, JELLY),
  heldplug: curled("heldplug", HELD_CURLS, HELD_PLUG),
  bulb: curled("bulb", BULB_CURLS, BULBS),
};
