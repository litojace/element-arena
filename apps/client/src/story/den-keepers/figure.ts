/**
 * A small Keeper as markup, all its painted parts (docs/den-keepers.md):
 * the Lobby's den moves it (layer.ts); the den sheet and the story's prize
 * show it standing still (`keeperStill`).
 */
import type { RaidBossId } from "../../../../../packages/shared/src/raid-roster";
import { HABITS } from "./habits";
import type { KeeperHabit } from "./habits/kit";
import { originOf, partMarkup, pivotAt } from "./pictures";
import { bodiesOf, type BodyId } from "./who";

/** A part as its habit has it: where it turns, and what lies over it. */
export const partOfHabit = (id: BodyId, name: string, cls = "") =>
  partMarkup(id, name, {
    cls,
    pivot: HABITS[id].pivots?.[name],
    over: HABITS[id].over?.[name],
  });

/** One body at rest. A loop has a box of its own, so no act fights it. */
export function figureMarkup(id: BodyId) {
  const habit: KeeperHabit = HABITS[id];
  const part = (name: string) => {
    const loop = habit.loops?.[name],
      markup = partOfHabit(id, name);
    return loop
      ? `<span class="dk-group dk-${loop}" style="transform-origin:${originOf(id, name, habit.pivots?.[name])}">${markup}</span>`
      : markup;
  };
  return habit.groups
    .map(({ parts, loop, name }) => {
      const inside = parts.map(part).join(""),
        named = name
          ? `<span class="dk-group" data-part="${name}" style="transform-origin:${pivotAt(habit.pivots?.[name])}">${inside}</span>`
          : inside;
      return loop || !name
        ? `<span class="dk-group${loop ? ` dk-${loop}` : ""}">${named}</span>`
        : named;
    })
    .join("");
}

/** Where each stands when a Keeper is more than one, units. */
const SIDE_BY_SIDE: Partial<Record<BodyId, string>> = {
  crackle: "translate(27px, -13px)",
  fizz: "translate(-27px, 0)",
};
/** One body as a still picture: only the parts that show. A face or a loop's
 * box is for one that moves, and each element counts where many stand in a
 * row (tests/visual/lobby-dens.spec.ts, the den picker). */
function stillMarkup(id: BodyId) {
  const { groups, over, always = [], pivots }: KeeperHabit = HABITS[id];
  return groups
    .flatMap(({ parts }) => parts)
    .map((name) =>
      partMarkup(id, name, {
        pivot: pivots?.[name],
        over: over?.[name]?.filter((o) => always.includes(o)),
      }),
    )
    .join("");
}
/** Still, in a small box of its own (den-keepers.css .dk-still). */
export const keeperStill = (id: RaidBossId) =>
  `<span class="dk-still" data-still="${id}" aria-hidden="true"><span class="dk-feet">${[
    ...bodiesOf(id),
  ]
    .reverse()
    .map((body) => {
      const beside = SIDE_BY_SIDE[body];
      return beside
        ? `<span class="dk-group" style="transform:${beside}">${stillMarkup(body)}</span>`
        : stillMarkup(body);
    })
    .join("")}</span></span>`;
