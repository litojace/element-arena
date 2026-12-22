/**
 * A small Keeper as markup, all its painted parts (docs/den-keepers.md):
 * the Lobby's den moves it (layer.ts); the den sheet and the story's prize
 * show it standing still (`keeperStill`).
 */
import type { RaidBossId } from "../../../../../packages/shared/src/raid-roster";
import { HABITS } from "./habits";
import { partMarkup } from "./pictures";

export function figureMarkup(id: RaidBossId) {
  const habit = HABITS[id];
  const part = (name: string) => {
    const loop = habit.loops?.[name];
    const face = habit.blinks.includes(name) || habit.faces.includes(name);
    return partMarkup(
      id,
      name,
      `${loop ? `dk-${loop}` : ""}${face ? " dk-face" : ""}`,
      habit.pivots?.[name],
    );
  };
  return habit.groups
    .map(
      (g, i) =>
        `<span class="dk-group${g.loop ? ` dk-${g.loop}` : ""}" style="--i:${i}">${g.parts.map(part).join("")}</span>`,
    )
    .join("");
}

/** Still, in a small box of its own (den-keepers.css .dk-still). */
export const keeperStill = (id: RaidBossId) =>
  `<span class="dk-still" data-still="${id}" aria-hidden="true"><span class="dk-feet">${figureMarkup(id)}</span></span>`;
