/**
 * The Keepers' moments (docs/den-keepers.md, "What each one does"): an act,
 * a blink, the answer to a tap. Each is a few short composited animations
 * (transform or opacity) of painted parts; what they are is habits/, when
 * they happen is minds/.
 */
import { momentsOf, WHOLE, type KeeperAct, type KeeperMove } from "./habits";
import type { BodyId } from "./who";
import type { RestingView } from "./rooms/slots";

const VIEW = ".dk-view.is-on";
const parts = (keeper: HTMLElement, names: KeeperMove["parts"]) =>
  names === WHOLE
    ? Array.from(keeper.querySelectorAll<HTMLElement>(`${VIEW} .dk-do`))
    : Array.from(
        keeper.querySelectorAll<HTMLElement>(`${VIEW} .dk-part`),
      ).filter((el) => names.includes(el.dataset.part!));
export const idOf = (keeper: HTMLElement) => keeper.dataset.keeper as BodyId;
/** Its moments as it looks now; none on its way somewhere. */
function momentsNow(keeper: HTMLElement) {
  const view = keeper.dataset.view as string | undefined;
  return view && ["rest", "wall", "peek", "bubble"].includes(view)
    ? momentsOf(idOf(keeper), view as RestingView)
    : undefined;
}

/** What each does now, to stop it for a tap; and until when it has a face on. */
const playing = new WeakMap<HTMLElement, Map<Animation, HTMLElement>>();
const faceUntil = new WeakMap<HTMLElement, number>();

function run(
  keeper: HTMLElement,
  el: HTMLElement,
  frames: Keyframe[],
  timing: KeyframeAnimationOptions,
) {
  const now = playing.get(keeper) ?? new Map<Animation, HTMLElement>();
  playing.set(keeper, now);
  const a = el.animate(frames, timing);
  now.set(a, el);
  a.finished.catch(() => {}).finally(() => now.delete(a));
}

/** Lay a face over the one at rest for `ms`, fading in and out. */
function face(
  keeper: HTMLElement,
  { parts: names, ms, at = 0 }: NonNullable<KeeperAct["face"]>,
) {
  const fade = Math.min(0.4, 90 / ms);
  faceUntil.set(keeper, performance.now() + at + ms);
  for (const el of parts(keeper, names))
    run(
      keeper,
      el,
      [
        { opacity: 0 },
        { opacity: 1, offset: fade },
        { opacity: 1, offset: 1 - fade },
        { opacity: 0 },
      ],
      { duration: ms, delay: at },
    );
}
const play = (keeper: HTMLElement, moves: readonly KeeperMove[]) => {
  for (const { parts: names, frames, ms, at = 0 } of moves)
    for (const el of parts(keeper, names))
      run(keeper, el, frames, { duration: ms, delay: at });
};

/** Whatever it was doing ends, gently: each part goes back to rest. */
function stop(keeper: HTMLElement) {
  const was = [...(playing.get(keeper) ?? [])].map(([a, el]) => {
    const { transform, opacity } = getComputedStyle(el);
    return { a, el, from: { transform, opacity } };
  });
  for (const { a } of was) a.cancel();
  for (const [el, from] of new Map(was.map((w) => [w.el, w.from])))
    el.animate([from, {}], { duration: 200, easing: "ease-out" });
}

/** It does something (habits/), now. */
export function act(keeper: HTMLElement, does: string) {
  const found = momentsNow(keeper)?.acts[does];
  // Off again already, or not where that can be done.
  if (!found) return;
  if (found.face) face(keeper, found.face);
  play(keeper, found.moves);
}

/** The answer to a tap; `still` keeps only the face. */
export function answer(keeper: HTMLElement, still: boolean, ms: number) {
  const tap = momentsNow(keeper)?.tap;
  if (!tap) return;
  stop(keeper);
  face(keeper, { parts: tap.face, ms });
  if (still) return;
  // From where it was stopped, not from rest.
  play(
    keeper,
    tap.moves.map((m) => ({ ...m, frames: m.frames.slice(1) })),
  );
}

const pick = <T>(list: readonly T[]) =>
  list[Math.floor(Math.random() * list.length)];
const BLINK_MS = 220;

/**
 * One of `keepers()` blinks every now and then, none while `resting()`.
 * Returns how to stop.
 */
export function blinking(
  keepers: () => readonly HTMLElement[],
  resting: () => boolean,
) {
  let timer: ReturnType<typeof setTimeout>;
  const next = () => {
    timer = setTimeout(
      () => {
        const now = performance.now(),
          awake = resting()
            ? []
            : keepers().filter(
                (k) =>
                  momentsNow(k)?.blinks.length &&
                  now >= (faceUntil.get(k) ?? 0),
              );
        if (awake.length) {
          const keeper = pick(awake);
          face(keeper, {
            parts: momentsNow(keeper)!.blinks,
            ms: BLINK_MS,
          });
        }
        next();
      },
      450 + Math.random() * 700,
    );
  };
  next();
  return () => clearTimeout(timer);
}
