/** A thing on its tile: alone on calm dark (`plain`), or in its scene. */
import { ensureSkillArtDefs } from "../skill-art";
import type { Thing } from "./kit";
import { ASTRABUN } from "./astrabun";
import { AURALYNX } from "./auralynx";
import { CINDRAKE } from "./cindrake";
import { TIDEFIN } from "./tidefin";
import { VOLTKIT } from "./voltkit";

export const SKILL_THINGS: Record<string, Thing> = {
  ...VOLTKIT,
  ...CINDRAKE,
  ...TIDEFIN,
  ...AURALYNX,
  ...ASTRABUN,
};

export type TileLook = "alone" | "plain" | "scene";
/**
 * A skill's tile. The backdrops are the shared gradients of skill-art.ts,
 * defined once a page: `plain` is the element's light, faint on ink, `scene`
 * its lit sky and the thing's own place under it.
 */
export function skillTile(name: string, look: TileLook) {
  const thing = SKILL_THINGS[name];
  if (!thing) return undefined;
  ensureSkillArtDefs();
  return tile(name, thing, look);
}
export function tile(name: string, thing: Thing, look: TileLook) {
  const full = (fill: string, more = "") =>
    `<rect width="64" height="64" fill="${fill}" ${more}/>`;
  const behind = {
    alone: () => "",
    plain: () =>
      full("#151518") +
      `<circle cx="32" cy="32" r="34" fill="url(#sa-glow-${thing.el})" opacity=".3"/>`,
    scene: () =>
      full(`url(#sa-bg-${thing.el})`) +
      `<circle cx="32" cy="28" r="34" fill="url(#sa-glow-${thing.el})" opacity=".7"/>` +
      thing.scene(),
  }[look]();
  return `<svg class="skill-icon skill-art" data-skill-art="${name}" viewBox="0 0 64 64" aria-hidden="true" focusable="false">${behind}${thing.draw()}</svg>`;
}
