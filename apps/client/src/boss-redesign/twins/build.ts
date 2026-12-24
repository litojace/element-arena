// The twins' skeleton in the redesign: today's float and head, so their
// effects start where they do, with their own parts and temper on it.
import { PARTS } from "./parts";
import type { TwinBuild } from "./skeleton";
import { TEMPER } from "./temper";

/** In the frill under the bell: today's is on their mouths, ring and all. */
const CORE = 0.95;
export const BUILD: TwinBuild = {
  ...PARTS,
  core: CORE,
  temper: TEMPER,
  shade: true,
};
