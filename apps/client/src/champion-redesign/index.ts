import type { CharacterId } from "@arena/shared";
import { glacelleRedesign } from "./glacelle";
import type { Redesign } from "./registry";
import { sunbaraRedesign } from "./sunbara";
import { terradonRedesign } from "./terradon";

/** The finished redesigns of the demo, off until `useRedesign` is given one. */
export const REDESIGNS: Partial<Record<CharacterId, Redesign>> = {
  terradon: terradonRedesign,
  sunbara: sunbaraRedesign,
  glacelle: glacelleRedesign,
};
