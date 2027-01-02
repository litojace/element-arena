/**
 * Skip, held to leave: the one button every story told on the whole screen
 * has (the comics, the premiere film). It says "Hold to skip" before anyone
 * touches it; while it is held its ring fills clockwise and cream fills the
 * block, and it leaves once both are full. Let go or slide off before, and
 * they run back, and a short line asks to hold a little longer: nobody takes
 * it for a broken button. Pressed from the keyboard, or by a screen reader,
 * it leaves at once.
 *
 * The fill is the clock (one Web Animation), so what is seen and when it
 * leaves can't drift apart, and Reduce motion, which stops CSS transitions,
 * keeps it. Styles: themes/poster/story-hold-skip.css.
 */
import { t } from "../i18n";
import { liftPressesNothing } from "./press-guard";

/** How long it is held to leave. */
export const HOLD_MS = 1000;
/** How long the hint stays after a hold let go too soon. */
export const HINT_MS = 1500;
/** The fill runs back this many times as fast as it came. */
const BACK = 4;

interface HoldSkipHow {
  /** It was held to the end (or pressed from the keyboard): once. */
  leave(): void;
  /** The hint comes and goes: the screen makes room for it. */
  hinting?(on: boolean): void;
}

export interface HoldSkip {
  /** The button, and the hint beside it. */
  readonly node: HTMLElement;
  /** Stop: no clock of it runs on. */
  close(): void;
}

/** What the button shows, drawn twice: as it rests, and filled. */
const face = () =>
  `<svg class="hs-ring" viewBox="0 0 24 24" aria-hidden="true"><circle class="hs-track" cx="12" cy="12" r="10"/><circle class="hs-turn" cx="12" cy="12" r="10" pathLength="1" transform="rotate(-90 12 12)"/><path d="M7.6 8v8l5-4zM12.6 8v8l5-4z"/></svg><span>${t("story.comic.skip")}</span>`;

const MARKUP = () =>
  `<button type="button" class="ui-btn hs-button" aria-keyshortcuts="Escape" aria-description="${t("story.comic.skipKey")}">${face()}<span class="hs-full" aria-hidden="true">${face()}</span></button><p class="hs-hint" role="status"></p>`;

export function holdSkip({ leave, hinting }: HoldSkipHow): HoldSkip {
  const node = document.createElement("div");
  node.className = "hold-skip";
  node.innerHTML = MARKUP();
  const button = node.querySelector<HTMLButtonElement>(".hs-button")!;
  const hint = node.querySelector<HTMLElement>(".hs-hint")!;
  let fill: Animation[] = [];
  let held = false;
  let left = false;
  let hintTimer: ReturnType<typeof setTimeout> | undefined;

  const empty = () => {
    fill.forEach((a) => a.cancel());
    fill = [];
  };
  const out = () => {
    if (left) return;
    left = true;
    leave();
  };
  /** The fill, from nothing to full: the block's first, it is the clock. */
  const filling = () => {
    const over = { duration: HOLD_MS, fill: "both" } as const;
    const full = node.querySelector(".hs-full")!;
    const clock = full.animate(
      { clipPath: ["inset(0 100% 0 0)", "inset(0 0 0 0)"] },
      over,
    );
    clock.onfinish = () => {
      // (Once: what ends it again, full and left, has no finger to mind.)
      if (left) return;
      if (!held) return empty();
      // The finger is still down, and the screen about to go from under it.
      liftPressesNothing();
      out();
    };
    const turns = Array.from(node.querySelectorAll(".hs-turn"), (ring) =>
      ring.animate({ strokeDashoffset: [1, 0] }, over),
    );
    return [clock, ...turns];
  };
  const sayHint = (on: boolean) => {
    clearTimeout(hintTimer);
    hint.classList.toggle("is-shown", on);
    hinting?.(on);
    if (!on) return;
    hint.textContent = t("story.comic.holdOn");
    hintTimer = setTimeout(() => sayHint(false), HINT_MS);
  };
  const hold = (event: PointerEvent) => {
    if (event.button > 0 || left) return;
    // A finger is kept by the button it pressed: let it slide off.
    button.releasePointerCapture?.(event.pointerId);
    held = true;
    sayHint(false);
    if (!fill.length) fill = filling();
    else fill.forEach((a) => a.updatePlaybackRate(1));
  };
  const letGo = () => {
    if (!held || left) return;
    held = false;
    fill.forEach((a) => a.updatePlaybackRate(-BACK));
    sayHint(true);
  };

  button.addEventListener("pointerdown", hold);
  for (const type of ["pointerup", "pointerleave", "pointercancel"] as const)
    button.addEventListener(type, letGo);
  // A long press opens no menu over it.
  button.addEventListener("contextmenu", (event) => event.preventDefault());
  // (A click no pointer made: a key, or a screen reader's press.)
  button.addEventListener("click", (event) => event.detail === 0 && out());

  return {
    node,
    close() {
      left = true;
      clearTimeout(hintTimer);
      // Full, it stays full while the screen fades.
      if (!held) empty();
      else fill.forEach((a) => a.pause());
    },
  };
}
