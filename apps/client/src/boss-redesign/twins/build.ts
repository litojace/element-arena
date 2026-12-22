// The twins' skeleton in the redesign: today's float, core and head, so their
// effects start where they do, with their own parts and temper on it.
import { PARTS } from "./parts";
import type { TwinBuild } from "./skeleton";
import { TEMPER } from "./temper";

export const BUILD: TwinBuild = { ...PARTS, temper: TEMPER, shade: true };
