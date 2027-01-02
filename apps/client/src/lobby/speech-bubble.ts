import { bubbleMarkup } from "./bubble-phrases";
import { DUR, uiMotion } from "../ui/motion";
import { leftToPlay } from "./stage-aside";

/** A move the fighter starts now. */
export interface Leap {
  /** When its head is down again, and when the move ends (ms from now). */
  lands: number;
  ends: number;
  /** How far over its place at rest the head still goes after that (px). */
  rise: number;
  /** The clock of the stage it moves on: on a slow phone behind the wall's. */
  clock: () => number;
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
    /** The frame that looks whether the fighter has landed. */
    landing = 0;
  /** The last leap: how long until it lands and ends (ms, by its stage's
   *  clock), the head's top (px). */
  let leaping = {
    lands: () => 0,
    ends: () => 0,
    head: undefined as number | undefined,
  };
  /**
   * Where a line's bubble goes (px from the figure's top): its tail just
   * above the fighter's head, which starts anywhere from the top of its
   * box (tall ears, flames) to a third of the way down (a round body). The
   * live rig says where its drawn pixels start; the still artwork (Low
   * graphics) puts the bubble over the whole box. Never above the top bar,
   * never out of the stage (its tail then still points at the head).
   * Returns px from the figure's top left, and `over`: how far the bubble
   * reaches past its place, down onto the head (px, 0 where it has room).
   */
  const linePlace = () => {
    const figure = figureEl.getBoundingClientRect();
    const row = layer.querySelector(".lobby-party")!.getBoundingClientRect();
    const tail = 8;
    // In a move, where the head was at rest: the canvas is full of its scene.
    const head = (leaping.ends() > 0 ? leaping.head : headTop()) ?? figure.top;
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
        // The party bar sits under the stage (themes/poster/party-bar.css).
        ".hub-scenes, #account-profile, #account-coins, #account-coins-add, #home-settings",
      ),
    )) {
      const r = e.getBoundingClientRect();
      if (r.width && r.left < left + width && r.right > left)
        limit = Math.max(limit, r.bottom + 6);
    }
    const place = head - tail - height;
    return {
      top: Math.round(Math.max(limit, place) - figure.top),
      over: Math.max(0, limit - place),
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
    bubble.classList.remove("is-popping", "is-wide");
    let spot = linePlace();
    // Two rows don't fit between the top bar and a tall crest (Voltkit's, on
    // a small phone): one longer row does.
    if (spot.over) {
      bubble.classList.add("is-wide");
      spot = linePlace();
    }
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
      cancelAnimationFrame(landing);
      if (leaping.lands() <= 0) return show(text, ms);
      const look = () => {
        // A frame after it has landed: the Lobby's camera comes home in the
        // frame the scene ends (scene-framing.ts), and a line placed on a
        // stage still small lies beside its place once that has grown back.
        const then = leaping.lands() > 0 ? look : () => show(text, ms);
        landing = requestAnimationFrame(then);
      };
      look();
    },
    leap({ lands, ends, rise, clock }) {
      const top = headTop();
      leaping = {
        lands: leftToPlay(lands, clock),
        ends: leftToPlay(ends, clock),
        head: top === undefined ? undefined : top - rise,
      };
      if (lands > 0) hide();
    },
    destroy() {
      clearTimeout(bubbleTimer);
      cancelAnimationFrame(landing);
      clearFade();
    },
  };
}
