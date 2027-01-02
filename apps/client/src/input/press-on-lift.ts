/**
 * Buttons a thumb reaches for in the middle of a fight (Skip, the gear, the
 * chat, a question over the court). A phone loses their click in two cases:
 * while the other thumb still holds the joystick, and for the first tap after
 * that thumb flicked off it (the browser takes the tap for the end of a
 * scroll). The finger's own events always come, so these buttons answer its
 * lift.
 */

/** A finger that went further than this is no tap (px). */
const TAP_SLOP = 15;

/** The clicks made here: a player's own, though not the browser's. */
const made = new WeakSet<Event>();
export const isLiftClick = (event: Event) => made.has(event);

/** Every button in `root` (or `root` itself) is pressed as the finger on it
 *  lifts, those put there later too. Mouse and keys click as ever. */
export function pressOnLift(root: HTMLElement) {
  /** Where each finger that may still be a tap came down. */
  const taps = new Map<number, Touch>();
  const quiet = { passive: true };
  const fingers = (event: TouchEvent) => Array.from(event.changedTouches);
  root.addEventListener(
    "touchstart",
    (event) => fingers(event).forEach((f) => taps.set(f.identifier, f)),
    quiet,
  );
  root.addEventListener(
    "touchmove",
    (event) => {
      for (const finger of fingers(event)) {
        const from = taps.get(finger.identifier);
        if (from && travel(from, finger) > TAP_SLOP)
          taps.delete(finger.identifier);
      }
    },
    quiet,
  );
  root.addEventListener(
    "touchcancel",
    (event) => fingers(event).forEach((f) => taps.delete(f.identifier)),
    quiet,
  );
  root.addEventListener("touchend", (event) => {
    const finger = fingers(event).find((f) => taps.delete(f.identifier)),
      button = (event.target as Element).closest("button");
    if (!finger || !button || button.disabled || !isOver(button, finger))
      return;
    // One press, one click: the phone's own is called off, or, where it says
    // it can't be (it does with the other thumb down), dropped if it comes.
    if (event.cancelable) event.preventDefault();
    else dropPhoneClick();
    click(button, finger);
  });
}

const travel = (from: Touch, to: Touch) =>
  Math.hypot(to.clientX - from.clientX, to.clientY - from.clientY);

/** (What is under the finger, not the button's box: a small button is larger
 *  to the thumb than to the eye.) */
const isOver = (button: Element, { clientX, clientY }: Touch) =>
  button.contains(document.elementFromPoint(clientX, clientY));

function click(button: HTMLButtonElement, { clientX, clientY }: Touch) {
  const event = new MouseEvent("click", {
    bubbles: true,
    cancelable: true,
    detail: 1,
    clientX,
    clientY,
  });
  made.add(event);
  button.dispatchEvent(event);
}

/** Until the next press, a click of the phone's own goes nowhere. */
function dropPhoneClick() {
  const press = new AbortController(),
    heard = { capture: true, signal: press.signal };
  window.addEventListener("pointerdown", () => press.abort(), heard);
  window.addEventListener(
    "click",
    (event) => {
      // (Without a pointer, detail is 0: a key, or a screen reader.)
      if (!event.isTrusted || !event.detail) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      press.abort();
    },
    heard,
  );
}
