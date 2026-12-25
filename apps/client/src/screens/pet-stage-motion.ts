/**
 * The Shop's pet comes alive on its stage (screens/pets-view.ts,
 * themes/poster/pets.css): every few seconds it fidgets once, in its
 * skin's motion (a bob, a hop, a sway…), with its glow and particles, and
 * rests between. A picked skin fidgets at once, so a tap shows it moving.
 *
 * Not a CSS animation that runs for ever (Poster allows none but the title
 * cover's: docs/ui-themes.md): as the glint on PLAY (glint.ts) a timer puts
 * FIDGET_CLASS on the pet for one fidget and takes it off, so between
 * fidgets nothing on the stage animates and a still screen can rest. It
 * waits while the page is hidden, with Reduce motion and on Low graphics,
 * and while the pet's moving parts are painted (pet-stage-rig.ts): the svg
 * stands still until they take its place, so nothing jumps as they do.
 */

/** On the pet's svg for one fidget; the look animates it. */
export const FIDGET_CLASS = "is-fidget";
/** From one fidget's start (the frame its class goes on) to the next. */
export const FIDGET_EVERY_MS = 5000;
/** One fidget: the longest keyframes in pets.css with their delays. */
export const FIDGET_MS = 3900;

interface FidgetTarget {
  readonly isConnected: boolean;
  classList: { add(name: string): void; remove(name: string): void };
  getAttribute(name: string): string | null;
}
interface FidgetEnv {
  /** The pet on the stage now, if any. */
  pet: () => FidgetTarget | null;
  /** Nothing should move now: hidden page, Reduce motion, Low graphics. */
  still: () => boolean;
  /** Its moving parts are being painted: it fidgets once they are there. */
  painting: () => boolean;
  setTimeout: (run: () => void, ms: number) => unknown;
  clearTimeout: (handle: unknown) => void;
  /** The next frame (a class taken off and put back restarts its keyframes). */
  frame: (run: () => void) => void;
}

/** The fidget clock, apart from the page so a test can drive it. */
export function createPetFidget(env: FidgetEnv) {
  let next: unknown, end: unknown;
  let shown: FidgetTarget | null = null;
  let stopped = false;
  const rest = (pet: FidgetTarget | null) =>
    pet?.classList.remove(FIDGET_CLASS);
  const fidget = () => {
    env.clearTimeout(next);
    env.clearTimeout(end);
    if (stopped) return;
    // (Kept if no frame comes, as on a page going hidden: the clock ticks.)
    next = env.setTimeout(fidget, FIDGET_EVERY_MS);
    const pet = env.pet();
    if (!pet?.isConnected || env.still() || env.painting()) return rest(pet);
    rest(pet);
    env.frame(() => {
      if (stopped || !pet.isConnected) return;
      pet.classList.add(FIDGET_CLASS);
      end = env.setTimeout(() => rest(pet), FIDGET_MS);
      // The next fidget counts from this frame, as this one's end does.
      // Counted from the call above, a frame that came late (a slow
      // device drawing a newly picked skin: over a second) ate the rest:
      // the next fidget cut this one short and began in the same breath.
      env.clearTimeout(next);
      next = env.setTimeout(fidget, FIDGET_EVERY_MS);
    });
  };
  return {
    /** Its parts are there, or never will be: the fidget they held up. */
    painted: fidget,
    /**
     * After each render: a new pet or skin on the stage fidgets at once;
     * the same one keeps its clock. No pet: the clock stops. (After the
     * rig's own sync, which starts painting its parts.)
     */
    sync() {
      const pet = env.pet();
      const id = pet?.getAttribute("data-pet-skin") ?? null;
      const was = shown?.getAttribute("data-pet-skin") ?? null;
      const same = !!pet && pet === shown && id === was;
      shown = pet;
      if (!pet) {
        env.clearTimeout(next);
        env.clearTimeout(end);
        next = end = undefined;
        return;
      }
      if (!same || next === undefined) fidget();
    },
    stop() {
      stopped = true;
      env.clearTimeout(next);
      env.clearTimeout(end);
      rest(shown);
    },
  };
}
