/** What the four wear on the film's own rigs (engine/looks.ts). */
import type { Looks } from "../../../engine/looks";
import { LOOKS } from "./dressed";
import { takeOffVoltkitsHat } from "./voltkit-coat";

let hatless = false;
export function filmLooks(): Looks {
  // (Once: a second time there is no hat left to take off.)
  if (!hatless) takeOffVoltkitsHat();
  hatless = true;
  return Object.fromEntries(
    Object.entries(LOOKS).flatMap(([who, skin]) =>
      skin ? [[who, { skin, stage: 1 }]] : [],
    ),
  );
}
