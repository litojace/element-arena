/** The roof's cast (cast/roof-actors.ts, episode 4's too) in one frame, told in
 *  the place's own spots and ways, whatever camera sees it (jumps.ts). */
import type { Standing } from "../../../continuity/jumps";
import {
  armsBent,
  besideOnMap,
  eyesTold,
  facesOnMap,
} from "../../../continuity/on-map";
import type { Lens } from "../../ep2/kitchen/lens";
import { CM } from "../../ep2/kitchen/surfaces";
import type { Actor } from "../cast/roof-actors";

/** On a head: about so high over its feet. */
const CROWN = 0.8;

function itsBox({ at, box }: Actor, lens: Lens): Standing[] {
  if (!box) return [];
  const beside =
    "x" in box
      ? { by: box.x / CM, up: box.up / CM }
      : { by: 0, up: box.onHead ? CROWN : 0 };
  return [{ who: "box", at: besideOnMap(at, lens, beside) }];
}
/** It, and its box. */
export const castStaged = (it: Actor, lens: Lens): Standing[] => [
  {
    ...{ who: it.id, at: it.at, faces: facesOnMap(it, lens) },
    is: { sits: (it.sits ?? 0) > 0.5 ? "yes" : "no" },
    ...{ arms: armsBent(it.arms), eyes: eyesTold(it) },
  },
  ...itsBox(it, lens),
];
