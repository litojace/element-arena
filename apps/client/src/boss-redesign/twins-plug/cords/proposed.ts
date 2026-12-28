// The two directions the owner is asked about, beside the cords in use.
import type { TwinsDesign } from "../../twins/design";
import type { CordLook } from "../cord";
import { TWINS_PLUG } from "../design-plug";
import { plugPieces } from "../pieces";
import { BRAID } from "./braid";
import { COIL } from "./coil";

const inCords = (name: string, cord: CordLook): TwinsDesign => ({
  ...TWINS_PLUG,
  name,
  pieces: () => plugPieces(cord),
  picture: undefined,
});
export const TWINS_BRAID = inCords("plug-braid", BRAID);
export const TWINS_COIL = inCords("plug-coil", COIL);
