/**
 * The den's moving pieces that a panel hides whole rest while it is up.
 *
 * The den moves whenever any of it can be seen, under panels too (owner,
 * 10 Dec: docs/lobby-dens.md, "Living dens"). But a piece that stays wholly
 * behind an opaque panel, or off the screen, cost a phone the same work with
 * nobody to see it: under Settings all of them do (docs/lobby-dens.md,
 * "Behind a panel"). Those pause, a moment after the panel has come to rest,
 * and move again before it starts to leave, at the time they would have
 * reached: as if they had never stopped.
 */

/** A piece, or its boxes, that rests (lobby-dens.css pauses it). */
const RESTING = "is-behind";
/** The panel has opened and stood this long before anything rests (ms). */
const SETTLED = 1200;
/**
 * Pieces that travel far: anywhere in the den (TRAVELS in motion-layers.ts,
 * where a piece that stays put is held to REACH past its own box).
 */
const TRAVELS =
  /\bden-(shoot|comet|cross|stream|wave|fall|sakura|drift|scuttle|crawl)\b/;
const REACH = { share: 0.45, units: 160 };

export interface Edges {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

/** The part of `a` that `b` shows, or null for none. */
const meet = (a: Edges, b: Edges): Edges | null => {
  const both = {
    left: Math.max(a.left, b.left),
    top: Math.max(a.top, b.top),
    right: Math.min(a.right, b.right),
    bottom: Math.min(a.bottom, b.bottom),
  };
  return both.left < both.right && both.top < both.bottom ? both : null;
};

/** Whether nothing of `piece` shows: off `screen`, or all under one cover. */
export function isHidden(piece: Edges, screen: Edges, covers: Edges[]) {
  const shown = meet(piece, screen);
  return (
    !shown ||
    covers.some(
      (c) =>
        c.left <= shown.left &&
        c.top <= shown.top &&
        c.right >= shown.right &&
        c.bottom >= shown.bottom,
    )
  );
}

/** What an opaque panel at rest covers for certain, or null. */
function coverOf(panel: Element): Edges | null {
  for (let e: Element | null = panel; e; e = e.parentElement) {
    const css = getComputedStyle(e);
    if (css.opacity !== "1" || css.visibility !== "visible") return null;
  }
  const css = getComputedStyle(panel);
  // Still opening, or no plain solid box: it may show what is behind it.
  if (
    panel.getAnimations().length ||
    css.clipPath !== "none" ||
    css.maskImage !== "none" ||
    css.mixBlendMode !== "normal" ||
    !isOpaque(css.backgroundColor)
  )
    return null;
  const r = panel.getBoundingClientRect(),
    inset = 1 + (parseFloat(css.borderTopLeftRadius) || 0);
  return {
    left: r.left + inset,
    top: r.top + inset,
    right: r.right - inset,
    bottom: r.bottom - inset,
  };
}
/** A computed colour without see-through ("… / 0.4", "rgba(…, 0.4)"). */
const isOpaque = (color: string) =>
  color !== "transparent" && !color.includes("/") && !color.includes("rgba");

/** A drawing unit on the screen (px): the den's scale and its camera's. */
function unitOf(den: HTMLElement, all: DOMRect) {
  const plane = den.querySelector(":scope > .den-plane"),
    zoom = plane ? new DOMMatrix(getComputedStyle(plane).transform).a : 1;
  return Math.max(all.width / 1600, all.height / 720) * zoom;
}

/** All a piece, with those inside it, may cover as it moves (screen px). */
function reachOf(piece: Element, den: Edges, unit: number): Edges {
  const parts = [piece, ...Array.from(piece.querySelectorAll(".den-m"))];
  if (parts.some((e) => TRAVELS.test(e.getAttribute("class") ?? "")))
    return den;
  const all = {
    left: Infinity,
    top: Infinity,
    right: -Infinity,
    bottom: -Infinity,
  };
  for (const e of [piece, ...Array.from(piece.querySelectorAll("*"))]) {
    const r = e.getBoundingClientRect();
    if (!r.width && !r.height) continue;
    all.left = Math.min(all.left, r.left);
    all.top = Math.min(all.top, r.top);
    all.right = Math.max(all.right, r.right);
    all.bottom = Math.max(all.bottom, r.bottom);
  }
  // (Each piece inside another adds its own moves to its holder's.)
  const size = Math.max(all.right - all.left, all.bottom - all.top);
  const past = parts.length * (REACH.share * size + REACH.units * unit);
  return {
    left: all.left - past,
    top: all.top - past,
    right: all.right + past,
    bottom: all.bottom + past,
  };
}

/** When an animation began, on the page's clock. */
const beganAt = (a: Animation) =>
  Number(a.startTime) ||
  Number(document.timeline.currentTime) - Number(a.currentTime ?? 0);

/** Rests the pieces of `den` (its `.den-art`) that panels hide. */
export function restBehindPanels(den: HTMLElement) {
  let covers: Element[] = [];
  let timer: ReturnType<typeof setTimeout> | undefined;
  /** What rests: each animation, and when it began. */
  let resting: [Animation, number][] = [];

  const wake = () => {
    clearTimeout(timer);
    if (!resting.length) return;
    for (const e of Array.from(den.querySelectorAll(`.${RESTING}`)))
      e.classList.remove(RESTING);
    // (getAnimations takes in the class first, so they run again.)
    den.getAnimations({ subtree: true });
    for (const [a, began] of resting)
      if (a.playState === "running") a.startTime = began;
    resting = [];
  };
  const rest = () => {
    const hides = covers.map(coverOf).filter((c): c is Edges => !!c);
    if (!hides.length) return;
    const all = den.getBoundingClientRect(),
      screen = meet(all, {
        left: 0,
        top: 0,
        right: innerWidth,
        bottom: innerHeight,
      }),
      unit = unitOf(den, all);
    if (!screen) return;
    const hidden = Array.from(den.querySelectorAll(".den-m"))
      .filter((e) => !e.parentElement?.closest(".den-m"))
      .filter((e) => isHidden(reachOf(e, all, unit), screen, hides));
    resting = hidden.flatMap((e) =>
      e
        .getAnimations({ subtree: true })
        .filter((a) => a.playState === "running")
        .map((a): [Animation, number] => [a, beganAt(a)]),
    );
    for (const e of hidden) e.classList.add(RESTING);
  };
  /** Everything moves; what is hidden rests once all has stood a while. */
  const again = () => {
    wake();
    if (covers.length) timer = setTimeout(rest, SETTLED);
  };
  addEventListener("resize", again);
  // The den redrawn, or its camera moved (aimDen writes the plane's style).
  const drawing = new MutationObserver(() => {
    watchDrawing();
    if (covers.length) again();
  });
  const watchDrawing = () => {
    drawing.disconnect();
    drawing.observe(den, { childList: true });
    const plane = den.querySelector(":scope > .den-plane");
    if (plane)
      drawing.observe(plane, { attributes: true, attributeFilter: ["style"] });
  };
  watchDrawing();
  return {
    /** The panels over the Lobby now, none of them leaving. */
    under(panels: ArrayLike<Element>) {
      const now = Array.from(panels);
      if (now.length === covers.length && now.every((p, i) => p === covers[i]))
        return;
      covers = now;
      again();
    },
    stop() {
      removeEventListener("resize", again);
      drawing.disconnect();
      covers = [];
      wake();
    },
  };
}
