// Writes the stylesheet of the frames that grow with their stars, from the
// data each frame's file holds (conqueror.mjs, reef.mjs …):
//
//   pictures  name → SVG on the frame's canvas (kit.mjs CANVAS)
//   levels    0 to 5 stars, each:
//     still     pictures stacked in ::before, front first: painted once
//     ornament  the small picture under or over the portrait (::after)
//     parts     up to PARTS pictures of their own, which may move:
//                 art     the picture
//                 move    a keyframe's name, its time (and delay)
//                 loop    true: starts over; else it swings back and forth
//                 behind  true: behind the ring; else in front of the rim
//                 rest    its opacity when still (1)
//
// Every picture is still at first. PLAYS lists the few places, one portrait
// each, where parts move; everywhere else (a room, a party, results,
// Friends, a catalog) the same picture rests.
import { CANVAS } from "./kit.mjs";

/** `.frame-part` elements a frame gets (cosmetic-fx-preview.ts). */
export const PARTS = 4;
/** Where one framed portrait stands alone, and may move. */
const PLAYS = [
  ".account-avatar",
  ".fit-frame-avatar",
  ".pf-card-avatar",
  ".ip-worn-frame",
];
/** The large ones of those: Low graphics keeps the first part moving there. */
const LARGE = PLAYS.filter((s) => s !== ".account-avatar");

const inset = `${CANVAS.y + 50}% ${CANVAS.x + 50}% ${50 - (CANVAS.y + CANVAS.h)}%`;
const frame = (id) => `.raid-cosmetic-preview[data-cosmetic="${id}"]`;

/** Rules every growing frame shares. */
export function sharedCss(ids) {
  const all = `.raid-cosmetic-preview:is(${ids.map((id) => `[data-cosmetic="${id}"]`).join(", ")})`;
  return `
/* ── Frames that grow with their stars ──
   Written by scripts/boss-frames/css.mjs from each frame's levels. The
   canvas reaches as far as the player card's room allows
   (tests/visual/frame-reach.spec.ts). ::before is the still stack, ::after
   the ornament, .frame-part (cosmetic-fx-preview.ts) what may move. */
${all}::before,
${all} > .frame-part {
  inset: ${inset};
}
${all}::after {
  filter: none;
}
.frame-part {
  display: none;
  position: absolute;
  z-index: 3;
  background: center / 100% 100% no-repeat;
  pointer-events: none;
}
${all}[data-tier="mythic"]::before {
  filter: none;
}
/* Five stars: a bright halo in the boss's own light, even all round. */
${all}[data-tier="mythic"] > .tier-glow {
  background: radial-gradient(circle closest-side, var(--frame-b) 58%, var(--frame-a) 78%, transparent);
}
/* Light comes and goes; nothing blinks. */
@keyframes frame-breathe {
  from { opacity: 0.2; }
  to { opacity: 1; }
}
@keyframes frame-hover {
  from { transform: translateY(0.6%); }
  to { transform: translateY(-1.6%); }
}
/* Up from the foot, there and gone with a fade. */
@keyframes frame-rise {
  0% { transform: translateY(12%); opacity: 0; }
  25%, 60% { opacity: 1; }
  100% { transform: translateY(-20%); opacity: 0; }
}
@keyframes frame-wave {
  from { transform: rotate(-1.6deg); }
  to { transform: rotate(1.6deg); }
}
@keyframes frame-swim {
  0% { transform: translate(3%, 1%); opacity: 0; }
  15%, 85% { opacity: 1; }
  100% { transform: translate(-3%, -1%); opacity: 0; }
}
`;
}

/** One frame's own rules. `url(name, svg)` writes a picture and names it. */
export function frameCss(x, url) {
  const sel = frame(x.id);
  const art = (name) => {
    const svg = x.pictures[name];
    if (!svg) throw new Error(`boss frame ${x.id}: no picture named "${name}"`);
    return url(`${x.id}-${name}`, svg);
  };
  const urls = Object.fromEntries(
    Object.keys(x.pictures).map((name) => [name, art(name)]),
  );
  const ornaments = Object.fromEntries(
    Object.entries(x.ornaments).map(([name, svg]) => [
      name,
      url(`${x.id}-${name}`, svg),
    ]),
  );
  const named = (from, name) => {
    if (!from[name]) throw new Error(`boss frame ${x.id}: no "${name}"`);
    return from[name];
  };
  let css = `
/* ${x.note} */
${sel} {
  --frame-a: ${x.tier[0]};
  --frame-b: ${x.tier[1]};
  --frame-c: ${x.tier[2]};
  --frame-d: ${x.tier[3]};
  --frame-glow: ${x.glow};
  --frame-disc: ${x.disc};
}
${sel}::after {
  ${x.ornamentPlace}
  animation: ${x.ornamentMove};
}
`;
  x.levels.forEach((level, stars) => {
    const at = stars ? `${sel}[data-frame-stars="${stars}"]` : sel;
    css += `${at}::before {
  background-image: ${level.still.map((name) => named(urls, name)).join(", ")};
}
`;
    const before = x.levels[stars - 1]?.ornament;
    if (level.ornament !== before)
      css += `${sel}${stars ? `:is(${x.levels.flatMap((l, n) => (n >= stars && l.ornament === level.ornament ? [`[data-frame-stars="${n}"]`] : [])).join(", ")})` : ""}::after {
  background-image: ${named(ornaments, level.ornament)};
}
`;
    const parts = level.parts ?? [];
    if (parts.length > PARTS)
      throw new Error(
        `boss frame ${x.id}: ${parts.length} parts at ${stars} stars`,
      );
    parts.forEach((part, i) => {
      const el = `${at} > .frame-part[data-part="${i + 1}"]`;
      css += `${el} {
  display: block;
  ${part.behind ? "z-index: 0;" : ""}
  ${part.origin ? `transform-origin: ${part.origin};` : ""}
  opacity: ${part.rest ?? 1};
  background-image: ${named(urls, part.art)};
}
`;
      if (part.move)
        css += `body:not(.battle-active) :is(${PLAYS.join(", ")}) ${el} {
  animation: ${part.move} ${part.loop ? "linear" : "ease-in-out"} infinite${part.loop ? "" : " alternate"};
}
`;
    });
  });
  return css;
}

/** The two switches that quiet every part. */
export const quietCss = () => `
/* Low graphics: the same picture; only the large portraits keep their first
   part moving. */
:root[data-ui-effects="light"] body:not(.battle-active) .raid-cosmetic-preview[data-cosmetic] > .frame-part:not(:is(${LARGE.join(", ")}) .frame-part[data-part="1"]) {
  animation: none !important;
}
/* Reduce motion: every part rests where it is drawn. */
:where(:root[data-motion="reduced"]) .raid-cosmetic-preview[data-cosmetic] > .frame-part {
  animation: none !important;
}
`;
