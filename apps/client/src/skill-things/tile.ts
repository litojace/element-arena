/** A thing in its place, as one square picture (painted once by a script). */
import { ASTRABUN } from "./astrabun";
import { AURALYNX } from "./auralynx";
import { CINDRAKE } from "./cindrake";
import { COILEMUR } from "./coilemur";
import { DUSKVEIL } from "./duskveil";
import { GLACELLE } from "./glacelle";
import { HALCYRA } from "./halcyra";
import { LUMOTH } from "./lumoth";
import { MOSSLOTH } from "./mossloth";
import { MYSTOWL } from "./mystowl";
import { PANGROVE } from "./pangrove";
import { PYRANDA } from "./pyranda";
import { SHADOPUS } from "./shadopus";
import { SUNBARA } from "./sunbara";
import { TERRADON } from "./terradon";
import { TIDEFIN } from "./tidefin";
import { VOLTKIT } from "./voltkit";
import { WOMBOLDER } from "./wombolder";
import { at, type Thing } from "./kit";
import { VIGNETTE, defsFor } from "./paint";

export const SKILL_THINGS: Record<string, Thing> = {
  ...ASTRABUN,
  ...AURALYNX,
  ...CINDRAKE,
  ...COILEMUR,
  ...DUSKVEIL,
  ...GLACELLE,
  ...HALCYRA,
  ...LUMOTH,
  ...MOSSLOTH,
  ...MYSTOWL,
  ...PANGROVE,
  ...PYRANDA,
  ...SHADOPUS,
  ...SUNBARA,
  ...TERRADON,
  ...TIDEFIN,
  ...VOLTKIT,
  ...WOMBOLDER,
};

/** The tile's picture, by the skill's English name. */
export function skillTile(name: string) {
  const thing = SKILL_THINGS[name];
  return thing && tile(name, thing);
}
export function tile(name: string, thing: Thing) {
  const { size = 1 } = thing;
  const art =
    thing.scene() +
    VIGNETTE +
    at(32, 32, 0, size, at(-32, -32, 0, 1, thing.draw()));
  return `<svg class="skill-icon skill-art" data-skill-art="${name}" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">${defsFor(art)}${art}</svg>`;
}
