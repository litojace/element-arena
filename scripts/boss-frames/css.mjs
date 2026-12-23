// Writes the stylesheet of the frames that grow with their stars, from the
// data each frame's file holds (conqueror.mjs, reef.mjs …):
//
//   pictures  name → SVG on the frame's canvas (kit.mjs CANVAS)
//   levels    0 to 5 stars, each:
//     still     pictures stacked in ::before, front first: painted once
//     ornament  the small picture at the portrait's foot (::after); none
//               for a frame whose sign is on its crown
//     parts     up to PARTS pictures of their own, which may move:
//                 art     the picture
//                 move    a name in MOVES, played when its turn comes
//                 behind  true: behind the ring; else in front of the rim
//                 rest    its opacity when still (1)
//                 origin  the point it turns or grows from (kit originAt)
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

/** A part's turn, in seconds: the parts of a level move one after another. */
const TURN = 3.6;
/** One turn of each motion, by its share of the turn. It starts and ends as
    the part rests, so nothing jumps; light comes and goes, nothing blinks. */
const MOVES = {
  breathe: { 50: "opacity: 1;" },
  hover: { 50: "transform: translateY(-2.2%);" },
  // Up and away with a fade, then back from below.
  rise: {
    50: "transform: translateY(-14%); opacity: 0;",
    51: "transform: translateY(8%); opacity: 0;",
  },
  wave: {
    25: "transform: rotate(-1.8deg);",
    75: "transform: rotate(1.8deg);",
  },
  // A thing that hangs or droops: more of a swing, from its own origin.
  nod: {
    25: "transform: rotate(-5deg);",
    75: "transform: rotate(4deg);",
  },
  flicker: {
    20: "transform: scale(1.05, 1.12);",
    45: "transform: scale(0.98, 0.95);",
    72: "transform: scale(1.03, 1.08);",
  },
  // Light that is only there in its turn.
  flash: { 30: "opacity: 1;", 60: "opacity: 0.55;" },
  swim: {
    45: "transform: translate(-5%, -2%); opacity: 0;",
    46: "transform: translate(5%, 2%); opacity: 0;",
  },
};
/** Turns in a level's round: a lone part rests every other turn. */
const turnsOf = (parts) => Math.max(2, parts.length);
const keyframesName = (move, turns) => `frame-${move}-${turns}`;

const inset = `${CANVAS.y + 50}% ${CANVAS.x + 50}% ${50 - (CANVAS.y + CANVAS.h)}%`;
const frame = (id) => `.raid-cosmetic-preview[data-cosmetic="${id}"]`;

/** Picks the levels (no stars has no attribute) without a moving part. */
const quietLevels = ({ levels }) =>
  levels
    .flatMap((l, n) =>
      l.parts?.length ? [`:not([data-frame-stars="${n}"])`] : [],
    )
    .join("");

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
/* A row of stars covers a small portrait's foot: there the boss's sign is at
   the crown, whole, and the foot's ornament steps aside. A large portrait has
   room for both, the stars below it. */
${all}[data-frame-stars]:not([data-frame-stars="0"]):not(:is(${LARGE.join(", ")}) *)::after {
  content: none;
}
:is(${LARGE.join(", ")}) ${all} > .frame-stars {
  bottom: -32%;
}
`;
}

/** The keyframes these frames use: each motion inside its turn of a round. */
export function movesCss(frames) {
  const used = new Map();
  for (const { levels } of frames)
    for (const { parts = [] } of levels)
      for (const { move } of parts)
        used.set(keyframesName(move, turnsOf(parts)), [move, turnsOf(parts)]);
  return [...used]
    .map(([name, [move, turns]]) => {
      if (!MOVES[move]) throw new Error(`boss frames: no motion "${move}"`);
      const steps = Object.entries(MOVES[move]).map(
        ([at, what]) => `  ${+(at / turns).toFixed(2)}% { ${what} }`,
      );
      // The rest pose, said in full: an empty keyframe would hold nothing.
      const said = Object.values(MOVES[move]).join(" ");
      const rest = [
        said.includes("transform") && "transform: none;",
        said.includes("opacity") && "opacity: var(--rest);",
      ]
        .filter(Boolean)
        .join(" ");
      return `@keyframes ${name} {
${steps.join("\n")}
  0%, ${+(100 / turns).toFixed(2)}%, 100% { ${rest} }
}
`;
    })
    .join("");
}

/** The foot's ornament: it moves until the frame has parts that do. */
const ornamentCss = (x, sel) => `${sel}::after {
  ${x.ornamentPlace}
  animation: none;
}
body:not(.battle-active) :is(${PLAYS.join(", ")}) ${sel}${quietLevels(x)}::after {
  animation: ${x.ornamentMove};
}
`;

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
    Object.entries(x.ornaments ?? {}).map(([name, svg]) => [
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
`;
  css += x.ornamentPlace
    ? ornamentCss(x, sel)
    : `${sel}::after {
  content: none;
}
`;
  x.levels.forEach((level, stars) => {
    const at = `${sel}${
      stars
        ? `[data-frame-stars="${stars}"]`
        : `:is(:not([data-frame-stars]), [data-frame-stars="0"])`
    }`;
    css += `${stars ? at : sel}::before {
  background-image: ${level.still.map((name) => named(urls, name)).join(", ")};
}
`;
    const before = x.levels[stars - 1]?.ornament;
    if (level.ornament && level.ornament !== before)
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
  --rest: ${part.rest ?? 1};
  opacity: var(--rest);
  background-image: ${named(urls, part.art)};
}
`;
      if (part.move)
        css += `body:not(.battle-active) :is(${PLAYS.join(", ")}) ${el} {
  animation: ${keyframesName(part.move, turnsOf(parts))} ${turnsOf(parts) * TURN}s ease-in-out ${+(i * TURN).toFixed(1)}s infinite;
}
`;
    });
  });
  return css;
}

/** The two switches that quiet every part and ornament. */
export const quietCss = (sel = `.raid-cosmetic-preview[data-cosmetic]`) => `
/* Low graphics: the same picture; only the large portraits keep their first
   part moving. */
:root[data-ui-effects="light"] body:not(.battle-active) .raid-cosmetic-preview[data-cosmetic] > .frame-part:not(:is(${LARGE.join(", ")}) .frame-part[data-part="1"]) {
  animation: none !important;
}
:root[data-ui-effects="light"] ${sel}:not(:is(${LARGE.join(", ")}) *)::after,
:where(:root[data-motion="reduced"]) ${sel}::after {
  animation: none !important;
}
/* Reduce motion: every part rests where it is drawn. */
:where(:root[data-motion="reduced"]) .raid-cosmetic-preview[data-cosmetic] > .frame-part {
  animation: none !important;
}
`;
