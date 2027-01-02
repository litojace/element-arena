/**
 * Presses nobody meant, where the story is read: the second tap of a quick
 * double one (it would pass a line nobody has seen yet, or answer one just
 * asked), and the lift of a finger still down on a screen that has gone (it
 * would press what came out under it).
 */

/** Presses closer together than this are one. */
export const DOUBLE_TAP_MS = 400;

/** Answers, for each press in turn, whether it counts. Made as a screen opens:
 *  the press that opened it is the first. */
export function pressGuard(now: () => number = () => performance.now()) {
  let last = now();
  return () => {
    const at = now();
    if (at - last < DOUBLE_TAP_MS) return false;
    last = at;
    return true;
  };
}

/** A finger's lift and the click it makes come together, or this close, ms. */
export const CLICK_AFTER_LIFT_MS = 80;

/** The finger that is down now presses nothing as it lifts. */
export function liftPressesNothing() {
  const swallow = (event: Event) => {
    event.preventDefault();
    event.stopImmediatePropagation();
  };
  const lifts = ["pointerup", "pointercancel"] as const;
  const lifted = () => {
    for (const type of lifts) window.removeEventListener(type, lifted, true);
    setTimeout(
      () => window.removeEventListener("click", swallow, true),
      CLICK_AFTER_LIFT_MS,
    );
  };
  window.addEventListener("click", swallow, true);
  for (const type of lifts) window.addEventListener(type, lifted, true);
}
