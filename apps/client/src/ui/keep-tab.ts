/**
 * Tab goes round a box's own controls (a panel over the Plaza), not out to
 * what lies behind it. Only the step past either end is taken over; between
 * them the browser moves the focus as usual.
 */
export function keepTabIn(box: HTMLElement, e: KeyboardEvent) {
  const all = Array.from(
    box.querySelectorAll<HTMLElement>("button, a[href]"),
  ).filter(
    (el) =>
      el.offsetParent !== null &&
      el.tabIndex >= 0 &&
      !(el as HTMLButtonElement).disabled,
  );
  if (!all.length) return;
  const i = all.indexOf(document.activeElement as HTMLElement),
    last = all.length - 1;
  if (i === -1 || (e.shiftKey ? i === 0 : i === last)) {
    e.preventDefault();
    all[e.shiftKey ? last : 0].focus();
  }
}
