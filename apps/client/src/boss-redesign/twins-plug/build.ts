// The plug and the socket on the twins' own float and head, so their effects
// start where they did.
import type { TwinBuild } from "../twins/skeleton";
import { cords, CORE, partsWith, type LimbsLaid } from "./parts";
import { standsAt } from "./finale";
import { TEMPER } from "./temper";

export const buildWith = (limbs: LimbsLaid): TwinBuild => ({
  ...partsWith(limbs),
  core: CORE,
  temper: TEMPER,
  stands: standsAt,
  joins: true,
  shade: true,
});
export const BUILD = buildWith(cords);
