/**
 * Who breathes, bobs and sways now (docs/den-keepers.md, "What each one
 * does"): two Keepers at a time, in turn, those on their way counted, so a den of seven moves as much
 * as a den of two and costs the Lobby no more. A turn is a class: its
 * short loops are CSS (den-keepers.css, .is-stirring), and each starts and
 * ends at rest, so nothing jumps when a turn is over.
 */
export const STIR_AT_ONCE = 2;
/** Between two turns, ms. */
const PAUSE = 700;

const TURN = "is-stirring";

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

/** The one of `keepers` whose last turn is longest ago, if one is free. */
export function nextToStir(
  keepers: readonly HTMLElement[],
  turns: WeakMap<HTMLElement, number>,
): HTMLElement | undefined {
  return keepers
    .filter((el) => !el.classList.contains(TURN))
    .sort((a, b) => (turns.get(a) ?? 0) - (turns.get(b) ?? 0))[0];
}

/**
 * Keep two of `keepers()` at rest stirring, fewer by as many as are on
 * their way (`moving()`), none while `resting()`; returns how to stop.
 */
export function stirring(
  keepers: () => readonly HTMLElement[],
  resting: () => boolean,
  moving: () => number = () => 0,
) {
  const turns = new WeakMap<HTMLElement, number>();
  let turn = 0,
    stirringNow = 0,
    stopped = false;
  const place = async () => {
    while (!stopped) {
      const room = !resting() && stirringNow + moving() < STIR_AT_ONCE,
        keeper = room ? nextToStir(keepers(), turns) : undefined;
      if (keeper) {
        turns.set(keeper, ++turn);
        keeper.classList.add(TURN);
        stirringNow++;
        // Over when its loops are; one taken off the page cancels them.
        await Promise.allSettled(
          keeper.getAnimations({ subtree: true }).map((a) => a.finished),
        );
        keeper.classList.remove(TURN);
        stirringNow--;
      }
      await wait(PAUSE);
    }
  };
  for (let i = 0; i < STIR_AT_ONCE; i++) void place();
  return () => {
    stopped = true;
  };
}
