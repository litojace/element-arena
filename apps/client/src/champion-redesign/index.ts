import type { CharacterId } from "@arena/shared";
import { auralynxRedesign } from "./auralynx";
import { cindrakeRedesign } from "./cindrake";
import { coilemurRedesign } from "./coilemur";
import { glacelleRedesign } from "./glacelle";
import { pyrandaRedesign } from "./pyranda";
import { astrabunRedesign } from "./astrabun";
import { mosslothRedesign } from "./mossloth";
import { pangroveRedesign } from "./pangrove";
import { duskveilRedesign } from "./duskveil";
import { lumothRedesign } from "./lumoth";
import { mystowlRedesign } from "./mystowl";
import { halcyraRedesign } from "./halcyra";
import { shadopusRedesign } from "./shadopus";
import { tidefinRedesign } from "./tidefin";
import type { Redesign } from "./registry";
import { sunbaraRedesign } from "./sunbara";
import { terradonRedesign } from "./terradon";
import { voltkitRedesign } from "./voltkit";
import { wombolderRedesign } from "./wombolder";

/** The first sketches, for the review scripts only: the game draws in-use.ts. */
export const REDESIGNS: Partial<Record<CharacterId, Redesign>> = {
  voltkit: voltkitRedesign,
  cindrake: cindrakeRedesign,
  auralynx: auralynxRedesign,
  terradon: terradonRedesign,
  coilemur: coilemurRedesign,
  pyranda: pyrandaRedesign,
  glacelle: glacelleRedesign,
  sunbara: sunbaraRedesign,
  wombolder: wombolderRedesign,
  halcyra: halcyraRedesign,
  shadopus: shadopusRedesign,
  tidefin: tidefinRedesign,
  duskveil: duskveilRedesign,
  lumoth: lumothRedesign,
  mystowl: mystowlRedesign,
  astrabun: astrabunRedesign,
  mossloth: mosslothRedesign,
  pangrove: pangroveRedesign,
};
