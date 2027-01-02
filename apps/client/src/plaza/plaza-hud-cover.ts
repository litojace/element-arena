/**
 * Name tags under the HUD (owner, 20 Dec). The Plaza draws its name tags on
 * the canvas, and the HUD is DOM laid over it: a townsperson walking under
 * the Today button read "N…ạy bộ", half its name cut by the button. A tag
 * that sits under a piece of HUD fades out, and back in once it is clear
 * (an alpha ramp, never a blink: CLAUDE.md, "Effects fade in and out").
 *
 * The HUD's boxes are measured when something could have moved them (the
 * Plaza resized, a HUD piece changed size, class or content), never every
 * frame (CLAUDE.md, "Battle UI": layout reads are cached).
 */

/** A box in the canvas's CSS pixels (the Plaza's NW × NH space). */
export interface CoverRect {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

/** A box in the window's pixels, as the DOM gives it. */
export type WindowBox = Pick<DOMRect, "left" | "top" | "right" | "bottom">;
/** That box over a canvas whose own is `origin`. */
export const overCanvas = (
  r: WindowBox,
  origin: Pick<WindowBox, "left" | "top">,
): CoverRect => ({
  x0: r.left - origin.left,
  y0: r.top - origin.top,
  x1: r.right - origin.left,
  y1: r.bottom - origin.top,
});

/**
 * A piece of HUD over the canvas: its selector, naming only boxes players
 * can see (a button, a pill, a toast), never a see-through container such
 * as the joystick's touch area, which takes the lower left of a phone with
 * nothing drawn on it. `byStyle`: it is shown and placed by its own style
 * (the joystick's ring, at each press), so its style is watched too; other
 * pieces' styles change every frame (the Dash cooldown) and are not.
 */
export interface HudCover {
  sel: string;
  byStyle?: boolean;
}

/**
 * What covers the Plaza's canvas: the Lobby's top bar over every hub
 * scene, then the Plaza's own HUD. A piece that is hidden measures empty
 * and covers nothing; one shown by a class names it (the Orb Shower line
 * is there, see-through, until `.on`).
 */
export const PLAZA_HUD_COVERS: readonly HudCover[] = [
  { sel: "#account-profile" },
  { sel: "#chat-button" },
  { sel: "#hub-scenes" },
  { sel: "#account-coins" },
  { sel: "#account-coins-add" },
  { sel: "#home-settings" },
  { sel: ".plaza-layer #pz-banner.on" },
  { sel: ".plaza-layer #pz-event" },
  { sel: ".plaza-layer #pz-timer" },
  { sel: ".plaza-layer #pz-clock" },
  { sel: ".plaza-layer #pz-map-btn" },
  { sel: ".plaza-layer #pz-quests > *" },
  { sel: ".plaza-layer #pz-feed > div" },
  { sel: ".plaza-layer #pz-runcard" },
  { sel: ".plaza-layer #pz-ring", byStyle: true },
  { sel: ".plaza-layer .pz-left > *" },
  { sel: ".plaza-layer .pz-actions > *" },
  { sel: ".plaza-layer #pz-fishhud > :not(.pz-fish-side)" },
  { sel: ".plaza-layer #pz-fishhud .pz-fish-side > *" },
];

/** Room kept round each HUD box, so a tag fades before it touches one. */
export const COVER_MARGIN = 4;
/** Seconds a tag takes to fade fully out or in. */
export const TAG_FADE_SECONDS = 0.2;

/** Whether a box overlaps any of the covers (with COVER_MARGIN round them). */
export function underCover(box: CoverRect, covers: readonly CoverRect[]) {
  for (const c of covers)
    if (
      box.x1 > c.x0 - COVER_MARGIN &&
      box.x0 < c.x1 + COVER_MARGIN &&
      box.y1 > c.y0 - COVER_MARGIN &&
      box.y0 < c.y1 + COVER_MARGIN
    )
      return true;
  return false;
}

/**
 * The most time one frame's fade step counts: a slow frame (a busy phone,
 * a CPU renderer) moves a tag at most a sixth of the way, so every fade
 * spans at least six drawn frames and never blinks, however few frames a
 * second come (slower then, never a jump).
 */
export const TAG_FADE_MAX_STEP = 1 / 30;

/**
 * A tag's alpha after `dt` seconds, moving toward 0 (covered) or 1 (clear)
 * at a steady pace: a full fade takes TAG_FADE_SECONDS, and one frame
 * counts at most TAG_FADE_MAX_STEP of it.
 */
export function stepTagAlpha(alpha: number, covered: boolean, dt: number) {
  const step = Math.min(TAG_FADE_MAX_STEP, Math.max(0, dt)) / TAG_FADE_SECONDS;
  return covered ? Math.max(0, alpha - step) : Math.min(1, alpha + step);
}

/** The least time between two measures of the HUD (ms): a busy HUD (a
 *  toast, a countdown) reads layout a few times a second at most, never
 *  every frame; a box can lag this long, well inside a tag's fade. */
export const COVER_MEASURE_GAP_MS = 200;

/**
 * The covers over `canvas`, in its CSS pixels, measured again only after
 * something changed: the canvas's or a cover's size (ResizeObserver), or
 * the Plaza layer's markup or classes (MutationObserver). Call `rects()`
 * each frame; it reads layout only when one of those fired, and at most
 * once every COVER_MEASURE_GAP_MS, however often the HUD changes.
 */
export function watchHudCovers(
  canvas: HTMLElement,
  layer: HTMLElement,
  covers: readonly HudCover[] = PLAZA_HUD_COVERS,
) {
  let dirty = true,
    measures = 0,
    lastMeasure = -Infinity,
    cached: CoverRect[] = [];
  const mark = () => {
    dirty = true;
  };
  const sizes = new ResizeObserver(mark);
  const changes = new MutationObserver(mark);
  changes.observe(layer, {
    subtree: true,
    // Not text: a countdown's digits change every second, and a cover whose
    // text changes its size is seen by `sizes`.
    childList: true,
    attributes: true,
    // Not "style": the joystick's knob moves by its style every frame.
    attributeFilter: ["class", "hidden"],
  });
  // Observed once each (a new observe() reports once at once, which would
  // measure again the next frame).
  let watched = new Set<Element>([canvas]);
  sizes.observe(canvas);
  // The pieces shown by their own style: watched once each, on themselves
  // only (not what is inside them, as the joystick's knob).
  const styled = new MutationObserver(mark),
    styleWatched = new Set<Element>();
  function measure() {
    measures++;
    const origin = canvas.getBoundingClientRect(),
      found = new Set(
        covers.flatMap((c) => Array.from(document.querySelectorAll(c.sel))),
      );
    for (const c of covers)
      if (c.byStyle)
        for (const el of Array.from(document.querySelectorAll(c.sel)))
          if (!styleWatched.has(el)) {
            styleWatched.add(el);
            styled.observe(el, {
              attributes: true,
              attributeFilter: ["style"],
            });
          }
    found.add(canvas);
    for (const el of watched) if (!found.has(el)) sizes.unobserve(el);
    for (const el of found) if (!watched.has(el)) sizes.observe(el);
    watched = found;
    cached = [];
    for (const el of found) {
      if (el === canvas) continue;
      const r = el.getBoundingClientRect();
      if (r.width < 1 || r.height < 1) continue;
      cached.push(overCanvas(r, origin));
    }
  }
  return {
    rects(): readonly CoverRect[] {
      const now = performance.now();
      if (dirty && now - lastMeasure >= COVER_MEASURE_GAP_MS) {
        dirty = false;
        lastMeasure = now;
        measure();
      }
      return cached;
    },
    /** How many times the covers were measured (tests: not every frame). */
    measures: () => measures,
    dispose() {
      sizes.disconnect();
      changes.disconnect();
      styled.disconnect();
    },
  };
}
