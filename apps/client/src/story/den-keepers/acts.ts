/**
 * The Keepers' moments (docs/den-keepers.md, "What each one does"): a
 * blink, a habit, the answer to a tap. Each is one short composited
 * animation (transform or opacity) on a few parts. Now and then one Keeper
 * at a time has a moment; what they do at rest is stirs.ts.
 */
import { momentsOf, type KeeperAct } from "./habits";
import type { RaidBossId } from "../../../../../packages/shared/src/raid-roster";

const parts = (keeper: HTMLElement, names: readonly string[]) =>
  Array.from(
    keeper.querySelectorAll<HTMLElement>(".dk-view.is-on .dk-part"),
  ).filter((el) => names.includes(el.dataset.part!));
export const idOf = (keeper: HTMLElement) =>
  keeper.dataset.keeper as RaidBossId;
const momentsNow = (keeper: HTMLElement) =>
  momentsOf(idOf(keeper), keeper.dataset.view ?? "");

/** Lay a face over the one at rest for `ms`, fading in and out. */
function face(keeper: HTMLElement, names: readonly string[], ms: number) {
  const fade = Math.min(0.4, 70 / ms);
  for (const el of parts(keeper, names))
    el.animate(
      [
        { opacity: 0 },
        { opacity: 1, offset: fade },
        { opacity: 1, offset: 1 - fade },
        { opacity: 0 },
      ],
      { duration: ms },
    );
}
function play(keeper: HTMLElement, acts: readonly KeeperAct[]) {
  for (const act of acts)
    for (const el of parts(keeper, act.parts))
      el.animate(act.frames, { duration: act.ms, easing: "ease-in-out" });
}

/** The answer to a tap; `still` keeps only the face. */
export function answer(keeper: HTMLElement, still: boolean, ms: number) {
  const habit = momentsNow(keeper);
  for (const el of parts(keeper, habit.faces))
    for (const a of el.getAnimations()) a.cancel();
  face(keeper, habit.faces, ms);
  if (!still) play(keeper, habit.tap);
}

/** Its habit, now: it does something with what is before it. */
export const act = (keeper: HTMLElement) =>
  play(keeper, momentsNow(keeper).habit);

/** A friend's light in it. */
export const light = (keeper: HTMLElement) =>
  play(keeper, momentsNow(keeper).lit ?? []);

const pick = <T>(list: readonly T[]) =>
  list[Math.floor(Math.random() * list.length)];

/**
 * Give one of `keepers()` a moment every second or two (none while
 * `resting()`): mostly a blink, sometimes its habit. Returns how to stop.
 */
export function liveliness(
  keepers: () => readonly HTMLElement[],
  resting: () => boolean,
) {
  let turn = 0;
  let timer: ReturnType<typeof setTimeout>;
  const next = () => {
    timer = setTimeout(
      () => {
        const list = resting() ? [] : keepers();
        if (list.length) {
          const keeper = pick(list),
            habit = momentsNow(keeper);
          if (++turn % 3 === 0) play(keeper, habit.habit);
          else face(keeper, habit.blinks, 210);
        }
        next();
      },
      900 + Math.random() * 1300,
    );
  };
  next();
  return () => clearTimeout(timer);
}
