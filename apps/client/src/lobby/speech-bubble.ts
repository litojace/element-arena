import { bubbleMarkup } from "./bubble-phrases";
import { DUR, uiMotion } from "../ui/motion";

/** A move the fighter starts now. */
export interface Leap {
  /** When its head is down again, and when the move ends (ms from now). */
  lands: number;
  ends: number;
  /** How far over its place at rest the head still goes after that (px). */
  rise: number;
}
/** The bubble over the Lobby's fighter: a line it says when tapped. */
export interface SpeechBubble {
  /**
   * Say a line for `ms`. In the middle of a leap it waits until the fighter
   * has landed: it hung over the face in every jump (owner, 22 Dec 2026).
   */
  say(text: string, ms: number): void;
  /** Call as the move starts, while the rig still shows the fighter at rest. */
  leap(move: Leap): void;
  destroy(): void;
}

/** `headTop`: where the live rig's drawn pixels start (viewport px). */
export function mountSpeechBubble(
  layer: HTMLElement,
  headTop: () => number | undefined,
): SpeechBubble {
  const figureEl = layer.querySelector<HTMLElement>("#lobby-fighter")!,
    bubble = layer.querySelector<HTMLElement>("#lobby-emote-bubble")!;
  let bubbleTimer: ReturnType<typeof setTimeout> | undefined,
    landTimer: ReturnType<typeof setTimeout> | undefined;
  /** The last leap: its times (performance.now ms), the head's top (px). */
  let leaping = { lands: 0, ends: 0, head: undefined as number | undefined };
  /**
   * Where a line's bubble goes (px from the figure's top): its tail just
   * above the fighter's head, which starts anywhere from the top of its
   * box (tall ears, flames) to a third of the way down (a round body). The
   * live rig says where its drawn pixels start; the still artwork (Low
   * graphics) puts the bubble over the whole box. Never above the top bar,
   * never out of the stage (its tail then still points at the head).
   * Returns px from the figure's top left.
   */
  const linePlace = () => {
    const figure = figureEl.getBoundingClientRect();
    const row = layer.querySelector(".lobby-party")!.getBoundingClientRect();
    const tail = 8;
    // In a move, where the head was at rest: the canvas is full of its scene.
    const head =
      (performance.now() < leaping.ends ? leaping.head : headTop()) ??
      figure.top;
    // Its exact width, not offsetWidth's whole pixels, and the left edge it
    // gets from the rounded `left` below: a bubble a fraction of a pixel
    // into the column of a top-bar box goes under that box, as it shows
    // (#584: 0.2 px over the profile's edge, it sat 2 px under it, not 6).
    const { width } = bubble.getBoundingClientRect(),
      height = bubble.offsetHeight;
    const middle = figure.left + figure.width / 2;
    const centre =
      figure.left +
      Math.round(
        Math.min(
          Math.max(middle, row.left + width / 2 + 4),
          row.right - width / 2 - 4,
        ) - figure.left,
      );
    const left = centre - width / 2;
    let limit =
      (parseFloat(
        getComputedStyle(document.documentElement).getPropertyValue(
          "--safe-top",
        ),
      ) || 0) + 6;
    for (const e of Array.from(
      document.querySelectorAll(
        // The party bar sits under the stage (themes/poster/lobby-party-bar.css).
        ".hub-scenes, #account-profile, #account-coins, #home-settings",
      ),
    )) {
      const r = e.getBoundingClientRect();
      if (r.width && r.left < left + width && r.right > left)
        limit = Math.max(limit, r.bottom + 6);
    }
    return {
      top: Math.round(Math.max(limit, head - tail - height) - figure.top),
      left: Math.round(centre - figure.left),
      // Within the bubble's straight edge (its corners are 14 px round).
      tail: Math.round(
        Math.min(Math.max(middle - centre, 20 - width / 2), width / 2 - 20),
      ),
    };
  };
  let fading: Animation | undefined;
  const clearFade = () => {
    fading?.cancel();
    fading = undefined;
  };
  /** The bubble goes with a short fade. */
  const hide = () => {
    clearTimeout(bubbleTimer);
    if (bubble.hidden || fading) return;
    if (!uiMotion()) return void (bubble.hidden = true);
    fading = bubble.animate([{ opacity: 1 }, { opacity: 0 }], DUR.leave);
    fading.onfinish = () => {
      bubble.hidden = true;
      fading = undefined;
    };
  };
  const show = (text: string, ms: number) => {
    clearFade();
    bubble.innerHTML = bubbleMarkup(text);
    bubble.classList.add("is-line");
    bubble.hidden = false;
    // Measured at its full size: a pop still playing scales it down.
    bubble.classList.remove("is-popping");
    const spot = linePlace();
    bubble.style.top = `${spot.top}px`;
    bubble.style.left = `${spot.left}px`;
    bubble.style.setProperty("--tail", `${spot.tail}px`);
    void bubble.offsetWidth;
    bubble.classList.add("is-popping");
    clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(hide, ms);
  };
  return {
    say(text, ms) {
      clearTimeout(landTimer);
      const wait = leaping.lands - performance.now();
      if (wait <= 0) return show(text, ms);
      landTimer = setTimeout(() => show(text, ms), wait);
    },
    leap({ lands, ends, rise }) {
      const now = performance.now(),
        top = headTop();
      leaping = {
        lands: now + lands,
        ends: now + ends,
        head: top === undefined ? undefined : top - rise,
      };
      if (lands > 0) hide();
    },
    destroy() {
      clearTimeout(bubbleTimer);
      clearTimeout(landTimer);
      clearFade();
    },
  };
}
