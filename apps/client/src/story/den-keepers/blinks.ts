/**
 * Nobody stands like a stuffed toy (docs/den-keepers.md, "A mind of their
 * own"): whoever has kept still for a few seconds blinks.
 */
import { blink, standsStill } from "./acts";

/** How long one keeps still before it blinks, ms: with a look before and one
 * after, under the 5 s that read as frozen (LEAD, 22 Dec). */
const OPEN_FOR = [1500, 3600] as const;
/** Between two looks at who is due, ms. */
const LOOKS = 400;

/** `keepers()` blink when they are due, none while `resting()`. Returns how
 * to stop. */
export function blinking(
  keepers: () => readonly HTMLElement[],
  resting: () => boolean,
) {
  /** Of those that stand still. Each counts from when it stopped, so they
   * never all blink at once. */
  const due = new Map<HTMLElement, number>();
  const timer = setInterval(() => {
    const still = resting() ? [] : keepers().filter(standsStill);
    for (const k of due.keys()) if (!still.includes(k)) due.delete(k);
    const now = performance.now();
    for (const k of still) {
      const at = due.get(k);
      if (at === undefined)
        due.set(
          k,
          now + OPEN_FOR[0] + Math.random() * (OPEN_FOR[1] - OPEN_FOR[0]),
        );
      else if (now >= at) {
        due.delete(k);
        blink(k);
      }
    }
  }, LOOKS);
  return () => clearInterval(timer);
}
