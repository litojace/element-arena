import { spreadPast } from "../skins/effect-spread";

/**
 * The Lobby's left menu makes way for a wide entrance or victory (owner,
 * 22 Dec 2026): a tap on the fighter in the middle plays one, and while it is seen where
 * the menu is, the menu fades out (themes/poster/lobby-menu-aside.css). It
 * only fades: every button stays in place, takes taps and is read out.
 */
/** The menu's fade out, in ms (lobby-menu-aside.css): done as the effect arrives. */
const FADE_OUT = 200;
/** Tapped again and again: how long after the last tap the menu waits, in ms. */
const TAP_REST = 700;

/** Where the fighter stands on the screen, and a rig unit's size there (px). */
export interface StagePoint {
  x: number;
  y: number;
  unit: number;
}

export interface MenuAside {
  /** The fighter in the middle was tapped (it may only talk). */
  tapped(): void;
  /** After that tap, it plays this entrance or victory, at `at`. */
  makeWay(id: string | null | undefined, at: StagePoint): void;
  /** Bring the menu back, and leave it for the rest of this effect. */
  back(): void;
  destroy(): void;
}

/**
 * `edge` spans the menu's slanted edge: its right side where the edge meets
 * the top of the screen, its left side where it meets the bottom.
 */
export function mountMenuAside(
  layer: HTMLElement,
  rail: HTMLElement,
  edge: HTMLElement,
): MenuAside {
  let leaving: ReturnType<typeof setTimeout> | undefined,
    returning: ReturnType<typeof setTimeout> | undefined;
  /** When the last wide effect started, and the last tap (ms). */
  let started = 0,
    lastTap = 0;
  /** The menu's edge at the fighter's height, at the last wide effect. */
  let menuRight = 0;

  const away = () => layer.classList.add("is-menu-aside");
  const back = () => {
    clearTimeout(leaving);
    clearTimeout(returning);
    leaving = returning = undefined;
    layer.classList.remove("is-menu-aside");
  };
  /** The effect has cleared the menu; someone still tapping keeps it away. */
  const cleared = () => {
    const rest = lastTap + TAP_REST - performance.now();
    if (lastTap > started && rest > 0) returning = setTimeout(cleared, rest);
    else back();
  };
  const edgeAt = (y: number) => {
    const box = edge.getBoundingClientRect();
    return box.height
      ? box.right - (box.width * (y - box.top)) / box.height
      : box.right;
  };

  // A touch where the menu is brings it back; the same touch goes on to the
  // button under it.
  const onPointer = (event: PointerEvent) => {
    if (returning && event.clientX <= menuRight) back();
  };
  layer.addEventListener("pointerdown", onPointer, true);
  rail.addEventListener("pointerenter", back);
  rail.addEventListener("focusin", back);
  addEventListener("resize", back);

  return {
    tapped: () => void (lastTap = performance.now()),
    makeWay(id, at) {
      // Someone going through the menu by keyboard keeps it.
      if (rail.querySelector(":focus-visible")) return;
      const right = edgeAt(at.y),
        past = spreadPast(id, (at.x - right) / at.unit);
      if (!past) return;
      clearTimeout(leaving);
      clearTimeout(returning);
      menuRight = right;
      started = performance.now();
      leaving = setTimeout(away, Math.max(0, past.from * 1000 - FADE_OUT));
      returning = setTimeout(cleared, past.to * 1000);
    },
    back,
    destroy() {
      back();
      layer.removeEventListener("pointerdown", onPointer, true);
      rail.removeEventListener("pointerenter", back);
      rail.removeEventListener("focusin", back);
      removeEventListener("resize", back);
    },
  };
}
