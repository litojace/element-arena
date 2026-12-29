/** A thing in its place, as one square picture (painted once by a script). */
import { ASTRABUN } from "./astrabun";
import { AURALYNX } from "./auralynx";
import { CINDRAKE } from "./cindrake";
import { at, type Thing } from "./kit";
import { VIGNETTE, defsFor } from "./paint";
import { TIDEFIN } from "./tidefin";
import { VOLTKIT } from "./voltkit";

export const SKILL_THINGS: Record<string, Thing> = {
  ...VOLTKIT,
  ...CINDRAKE,
  ...TIDEFIN,
  ...AURALYNX,
  ...ASTRABUN,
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
