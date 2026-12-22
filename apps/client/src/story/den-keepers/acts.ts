/**
 * The Keepers' moments (docs/den-keepers.md, "What each one does"): an act,
 * a blink, the answer to a tap. Each is a few short composited animations
 * (transform or opacity) of painted parts; what they are is habits/, when
 * they happen is minds/.
 */
import {
  faceMove,
  lasts,
  momentsOf,
  WHOLE,
  within,
  type KeeperAct,
  type KeeperMove,
} from "./habits";
import type { BodyId } from "./who";
import type { RestingView } from "./rooms/slots";

const VIEW = ".dk-view.is-on";
const parts = (keeper: HTMLElement, names: KeeperMove["parts"]) =>
  names === WHOLE
    ? Array.from(keeper.querySelectorAll<HTMLElement>(`${VIEW} .dk-do`))
    : Array.from(
        keeper.querySelectorAll<HTMLElement>(`${VIEW} [data-part]`),
      ).filter((el) => names.includes(el.dataset.part!));
export const idOf = (keeper: HTMLElement) => keeper.dataset.keeper as BodyId;
/** Its moments as it looks now; none on its way somewhere. */
function momentsNow(keeper: HTMLElement) {
  const view = keeper.dataset.view as string | undefined;
  return view && ["rest", "wall", "peek", "bubble"].includes(view)
    ? momentsOf(idOf(keeper), view as RestingView)
    : undefined;
}

/** What each does now, to stop it for a tap; and until when. */
const playing = new WeakMap<HTMLElement, Map<Animation, HTMLElement>>();
const movesUntil = new WeakMap<HTMLElement, number>();

/** Its loop waits meanwhile (den-keepers.css): under an act it isn't seen, and
 * every running animation costs the Lobby something each frame. */
const BUSY = "is-busy";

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
  keeper.classList.add(BUSY);
  a.finished
    .catch(() => {})
    .finally(() => {
      now.delete(a);
      if (!now.size) keeper.classList.remove(BUSY);
    });
}

/**
 * All of them together, a face with them, from one moment to one: the
 * browser sorts the Lobby's layers anew at every start and every end, which
 * costs more than what runs in between (docs/den-keepers.md, "What they cost
 * the Lobby").
 */
function play(keeper: HTMLElement, { moves, face }: KeeperAct) {
  const all = lasts({ moves, face });
  movesUntil.set(keeper, performance.now() + all);
  for (const move of face ? [...moves, faceMove(face)] : moves)
    for (const el of parts(keeper, move.parts))
      run(keeper, el, within(move.frames, move, all), { duration: all });
}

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
  play(keeper, found);
}

/** Only the face of what it does, for as long: a fade, and nothing moves. */
export function look(keeper: HTMLElement, does: string) {
  const now = momentsNow(keeper),
    found = now?.acts[does];
  if (!now || !found) return;
  const parts = found.face?.parts ?? now.tap.face;
  play(keeper, { face: { parts, ms: lasts(found) }, moves: [] });
}

/** The answer to a tap; `still` keeps only the face. */
export function answer(keeper: HTMLElement, still: boolean, ms: number) {
  const tap = momentsNow(keeper)?.tap;
  if (!tap) return;
  stop(keeper);
  play(keeper, {
    face: { parts: tap.face, ms },
    // From where it was stopped, not from rest.
    moves: still
      ? []
      : tap.moves.map((m) => ({ ...m, frames: m.frames.slice(1) })),
  });
}

const BLINK_MS = 220;
/** Closed eyes for a moment, if it has any to close as it looks now. */
export function blink(keeper: HTMLElement) {
  const parts = momentsNow(keeper)?.blinks;
  if (parts?.length) play(keeper, { face: { parts, ms: BLINK_MS }, moves: [] });
}
/** At its place with eyes to close, and nothing moves in it but its loop. */
export const standsStill = (keeper: HTMLElement) =>
  !!momentsNow(keeper)?.blinks.length &&
  performance.now() >= (movesUntil.get(keeper) ?? 0);
