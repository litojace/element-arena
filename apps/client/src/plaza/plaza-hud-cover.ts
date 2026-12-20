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

/**
 * What covers the Plaza's canvas: the Lobby's top bar over every hub
 * scene, then the Plaza's own HUD. A piece that is hidden measures empty
 * and covers nothing; one shown by a class names it (the Orb Shower line
 * is there, see-through, until `.on`).
 */
export const PLAZA_HUD_COVERS: readonly string[] = [
  "#account-profile",
  "#chat-button",
  "#hub-scenes",
  "#account-coins",
  "#home-settings",
  ".plaza-layer #pz-banner.on",
  ".plaza-layer #pz-event",
  ".plaza-layer #pz-timer",
  ".plaza-layer #pz-clock",
  ".plaza-layer #pz-map-btn",
  ".plaza-layer #pz-quests",
  ".plaza-layer #pz-feed",
  ".plaza-layer #pz-runcard",
  ".plaza-layer #pz-joy",
  ".plaza-layer .pz-left > *",
  ".plaza-layer .pz-actions > *",
  ".plaza-layer #pz-fishhud > *",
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
 * A tag's alpha after `dt` seconds, moving toward 0 (covered) or 1 (clear)
 * at a steady pace: a full fade takes TAG_FADE_SECONDS.
 */
export function stepTagAlpha(alpha: number, covered: boolean, dt: number) {
  const step = Math.max(0, dt) / TAG_FADE_SECONDS;
  return covered ? Math.max(0, alpha - step) : Math.min(1, alpha + step);
}

/**
 * The covers over `canvas`, in its CSS pixels, measured again only after
 * something changed: the canvas's or a cover's size (ResizeObserver), or
 * the Plaza layer's markup or classes (MutationObserver). Call `rects()`
 * each frame; it reads layout only when one of those fired.
 */
export function watchHudCovers(
  canvas: HTMLElement,
  layer: HTMLElement,
  selectors: readonly string[] = PLAZA_HUD_COVERS,
) {
  let dirty = true,
    measures = 0,
    cached: CoverRect[] = [];
  const mark = () => {
    dirty = true;
  };
  const sizes = new ResizeObserver(mark);
  const changes = new MutationObserver(mark);
  changes.observe(layer, {
    subtree: true,
    childList: true,
    characterData: true,
    attributes: true,
    // Not "style": the joystick's knob moves by its style every frame.
    attributeFilter: ["class", "hidden"],
  });
  // Observed once each (a new observe() reports once at once, which would
  // measure again the next frame).
  let watched = new Set<Element>([canvas]);
  sizes.observe(canvas);
  function measure() {
    measures++;
    const origin = canvas.getBoundingClientRect(),
      found = new Set(
        selectors.flatMap((s) => Array.from(document.querySelectorAll(s))),
      );
    found.add(canvas);
    for (const el of watched) if (!found.has(el)) sizes.unobserve(el);
    for (const el of found) if (!watched.has(el)) sizes.observe(el);
    watched = found;
    cached = [];
    for (const el of found) {
      if (el === canvas) continue;
      const r = el.getBoundingClientRect();
      if (r.width < 1 || r.height < 1) continue;
      cached.push({
        x0: r.left - origin.left,
        y0: r.top - origin.top,
        x1: r.right - origin.left,
        y1: r.bottom - origin.top,
      });
    }
  }
  return {
    rects(): readonly CoverRect[] {
      if (dirty) {
        dirty = false;
        measure();
      }
      return cached;
    },
    /** How many times the covers were measured (tests: not every frame). */
    measures: () => measures,
    dispose() {
      sizes.disconnect();
      changes.disconnect();
    },
  };
}
