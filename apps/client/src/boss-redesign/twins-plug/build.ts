// The plug and the socket on the twins' own float and head, so their effects
// start where they did.
import type { TwinBuild } from "../twins/skeleton";
import { CORE, PARTS } from "./parts";
import { TEMPER } from "./temper";

export const BUILD: TwinBuild = {
  ...PARTS,
  core: CORE,
  temper: TEMPER,
  shade: true,
};
