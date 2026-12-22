/**
 * A small Keeper as markup, all its painted parts (docs/den-keepers.md):
 * the Lobby's den moves it (layer.ts); the den sheet and the story's prize
 * show it standing still (`keeperStill`).
 */
import type { RaidBossId } from "../../../../../packages/shared/src/raid-roster";
import { HABITS } from "./habits";
import type { KeeperHabit } from "./habits/kit";
import { originOf, partMarkup } from "./pictures";
import { bodiesOf, type BodyId } from "./who";

/** What waits unseen over it: closed eyes, other faces, a light. */
const waits = ({ blinks, tap, acts }: KeeperHabit, name: string) =>
  blinks.includes(name) ||
  tap.face.includes(name) ||
  Object.values(acts).some(
    ({ face, moves }) =>
      face?.parts.includes(name) ||
      moves.some((m) => m.parts.includes(name) && m.frames[0].opacity === 0),
  );

/** One body at rest. A loop has a box of its own, so no act fights it. */
export function figureMarkup(id: BodyId) {
  const habit: KeeperHabit = HABITS[id];
  const part = (name: string) => {
    const loop = habit.loops?.[name],
      pivot = habit.pivots?.[name],
      markup = partMarkup(id, name, waits(habit, name) ? "dk-face" : "", pivot);
    return loop
      ? `<span class="dk-group dk-${loop}" style="transform-origin:${originOf(id, name, pivot)}">${markup}</span>`
      : markup;
  };
  return habit.groups
    .map(
      ({ parts, loop }) =>
        `<span class="dk-group${loop ? ` dk-${loop}` : ""}">${parts.map(part).join("")}</span>`,
    )
    .join("");
}

/** Where each stands when a Keeper is more than one, units. */
const SIDE_BY_SIDE: Partial<Record<BodyId, string>> = {
  crackle: "translate(27px, -13px)",
  fizz: "translate(-27px, 0)",
};
/** Still, in a small box of its own (den-keepers.css .dk-still). */
export const keeperStill = (id: RaidBossId) =>
  `<span class="dk-still" data-still="${id}" aria-hidden="true"><span class="dk-feet">${[
    ...bodiesOf(id),
  ]
    .reverse()
    .map(
      (body) =>
        `<span class="dk-group"${SIDE_BY_SIDE[body] ? ` style="transform:${SIDE_BY_SIDE[body]}"` : ""}>${figureMarkup(body)}</span>`,
    )
    .join("")}</span></span>`;
