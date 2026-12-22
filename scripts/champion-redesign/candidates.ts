// Every drawing of a champion under discussion: today's, the first sketch,
// and direction A, which is not registered in the game.
import type { CharacterId } from "@arena/shared";
import { REDESIGNS } from "../../apps/client/src/champion-redesign/index";
import { astrabunPolished } from "../../apps/client/src/champion-redesign/plush/astrabun";
import {
  cindrakePolished,
  cindrakeUnlitTail,
} from "../../apps/client/src/champion-redesign/plush/cindrake";
import { coilemurPolished } from "../../apps/client/src/champion-redesign/plush/coilemur";
import { pyrandaPolished } from "../../apps/client/src/champion-redesign/plush/pyranda";
import { terradonPolished } from "../../apps/client/src/champion-redesign/plush/terradon";
import { tidefinPolished } from "../../apps/client/src/champion-redesign/plush/tidefin";
import { voltkitPolished } from "../../apps/client/src/champion-redesign/plush/voltkit";
import { auralynxPolished } from "../../apps/client/src/champion-redesign/plush/auralynx";
import { duskveilPolished } from "../../apps/client/src/champion-redesign/plush/duskveil";
import { glacellePolished } from "../../apps/client/src/champion-redesign/plush/glacelle";
import { lumothPolished } from "../../apps/client/src/champion-redesign/plush/lumoth";
import { mystowlPolished } from "../../apps/client/src/champion-redesign/plush/mystowl";
import { halcyraPolished } from "../../apps/client/src/champion-redesign/plush/halcyra";
import { mosslothPolished } from "../../apps/client/src/champion-redesign/plush/mossloth";
import { pangrovePolished } from "../../apps/client/src/champion-redesign/plush/pangrove";
import { shadopusPolished } from "../../apps/client/src/champion-redesign/plush/shadopus";
import { wombolderPolished } from "../../apps/client/src/champion-redesign/plush/wombolder";
import type { Redesign } from "../../apps/client/src/champion-redesign/registry";

/** Direction A, the chosen one, by champion: what each version is called. */
export const POLISHED: Partial<
  Record<CharacterId, Readonly<Record<string, Redesign>>>
> = {
  pyranda: { A: pyrandaPolished },
  coilemur: { A: coilemurPolished },
  voltkit: { A: voltkitPolished },
  cindrake: {
    A: cindrakePolished,
    "A, no flame on the tail": cindrakeUnlitTail,
  },
  tidefin: { A: tidefinPolished },
  terradon: { A: terradonPolished },
  astrabun: { A: astrabunPolished },
  auralynx: { A: auralynxPolished },
  lumoth: { A: lumothPolished },
  mystowl: { A: mystowlPolished },
  duskveil: { A: duskveilPolished },
  glacelle: { A: glacellePolished },
  wombolder: { A: wombolderPolished },
  shadopus: { A: shadopusPolished },
  pangrove: { A: pangrovePolished },
  mossloth: { A: mosslothPolished },
  halcyra: { A: halcyraPolished },
};

/** A champion's drawings by name; null is today's. */
export const candidates = (id: CharacterId): [string, Redesign | null][] => {
  const sketch = REDESIGNS[id];
  return [
    ["today", null],
    ...(sketch ? [["sketch", sketch] as [string, Redesign]] : []),
    ...Object.entries(POLISHED[id] ?? {}),
  ];
};
