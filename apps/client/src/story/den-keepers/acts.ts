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

/** What each does now, to stop it for a tap; and until when it has a face on. */
const playing = new WeakMap<HTMLElement, Map<Animation, HTMLElement>>();
const faceUntil = new WeakMap<HTMLElement, number>();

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
  if (face) faceUntil.set(keeper, performance.now() + (face.at ?? 0) + face.ms);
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
          play(keeper, {
            face: { parts: momentsNow(keeper)!.blinks, ms: BLINK_MS },
            moves: [],
          });
        }
        next();
      },
      700 + Math.random() * 1000,
    );
  };
  next();
  return () => clearTimeout(timer);
}
