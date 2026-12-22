/**
 * A small Keeper as markup, all its painted parts (docs/den-keepers.md):
 * the Lobby's den moves it (layer.ts); the den sheet and the story's prize
 * show it standing still (`keeperStill`).
 */
import type { RaidBossId } from "../../../../../packages/shared/src/raid-roster";
import { HABITS, type KeeperLoop } from "./habits";
import { partMarkup } from "./pictures";

/** The seats a Keeper brings itself: Tidelotl's tub, Snoozaku's cloud. */
const OWN_SEAT = ["back", "front", "paw"];

/**
 * `floats`: it keeps bobbing by itself, else it settles and only breathes;
 * `bare`: without the seat it brings.
 */
export function figureMarkup(
  id: RaidBossId,
  { floats, bare }: { floats?: boolean; bare?: boolean } = {},
) {
  const habit = HABITS[id];
  const settled = (loop?: KeeperLoop) =>
    loop === "float" && !floats ? "breathe" : loop;
  const part = (name: string) => {
    const loop = habit.loops?.[name];
    const face =
      habit.blinks.includes(name) ||
      habit.faces.includes(name) ||
      habit.lit?.some((act) => act.parts.includes(name));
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
        `<span class="dk-group${g.loop ? ` dk-${settled(g.loop)}` : ""}" style="--i:${i}">${g.parts
          .filter((name) => !bare || !OWN_SEAT.includes(name))
          .map(part)
          .join("")}</span>`,
    )
    .join("");
}

/** Still, in a small box of its own (den-keepers.css .dk-still). */
export const keeperStill = (id: RaidBossId) =>
  `<span class="dk-still" data-still="${id}" aria-hidden="true"><span class="dk-feet">${figureMarkup(id)}</span></span>`;
