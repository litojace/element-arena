import type { CharacterId } from "@arena/shared";
import type { Redesign } from "../registry";
import { sunbaraRedesign } from "../sunbara";
import { voltkitPolished } from "./voltkit";
import { cindrakePolished } from "./cindrake";
import { tidefinPolished } from "./tidefin";
import { auralynxPolished } from "./auralynx";
import { lumothPolished } from "./lumoth";
import { mystowlPolished } from "./mystowl";
import { terradonPolished } from "./terradon";
import { duskveilPolished } from "./duskveil";
import { coilemurPolished } from "./coilemur";
import { pyrandaPolished } from "./pyranda";
import { glacellePolished } from "./glacelle";
import { halcyraPolished } from "./halcyra";
import { astrabunPolished } from "./astrabun";
import { wombolderPolished } from "./wombolder";
import { shadopusPolished } from "./shadopus";
import { pangrovePolished } from "./pangrove";
import { mosslothPolished } from "./mossloth";

/**
 * Direction A, the owner's choice: today's champions, polished. Sunbara's
 * first sketch set the direction, so it stays as it was drawn.
 */
export const POLISHED: Partial<Record<CharacterId, Redesign>> = {
  sunbara: sunbaraRedesign,
  voltkit: voltkitPolished,
  cindrake: cindrakePolished,
  tidefin: tidefinPolished,
  auralynx: auralynxPolished,
  lumoth: lumothPolished,
  mystowl: mystowlPolished,
  terradon: terradonPolished,
  duskveil: duskveilPolished,
  coilemur: coilemurPolished,
  pyranda: pyrandaPolished,
  glacelle: glacellePolished,
  halcyra: halcyraPolished,
  astrabun: astrabunPolished,
  wombolder: wombolderPolished,
  shadopus: shadopusPolished,
  pangrove: pangrovePolished,
  mossloth: mosslothPolished,
};
