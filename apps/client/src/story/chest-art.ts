/**
 * A story star chest, drawn: a lid, a body, a band and a lock plate; the
 * open one with its lid tipped back over its dark mouth and a check on
 * its front. One drawing for the trail's chest bar
 * (world/chest-bar.ts) and the result screen's chest moment
 * (chest-reveal.ts). Colours in CSS (`.wt-chest-art`,
 * themes/poster/story-trail.css): gold while it is a prize to win, cream
 * once it is yours.
 */
export const chestArt = (open: boolean, extra = "") =>
  open
    ? `<svg class="wt-chest-art is-open${extra}" viewBox="0 0 32 28" aria-hidden="true" focusable="false"><path class="wt-chest-lid" d="M7 1h18l3 7H4Z"/><path class="wt-chest-mouth" d="M4 9h24v4H4Z"/><path class="wt-chest-body" d="M3 12h26v13H3Z"/><path class="wt-chest-band" d="M3 16h26"/><path class="wt-chest-glint" d="M10 20.5l2.5 2.5 5-5"/></svg>`
    : `<svg class="wt-chest-art${extra}" viewBox="0 0 32 28" aria-hidden="true" focusable="false"><path class="wt-chest-lid" d="M3 12q0-8 13-8t13 8Z"/><path class="wt-chest-body" d="M3 12h26v13H3Z"/><path class="wt-chest-band" d="M3 15h26"/><path class="wt-chest-lock" d="M13.5 12.5h5v6h-5Z"/></svg>`;
