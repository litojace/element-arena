import { writeFileSync } from "node:fs";
import { brazier } from "./boss-frames/brazier.mjs";
import { conductor } from "./boss-frames/conductor.mjs";
import { conqueror } from "./boss-frames/conqueror.mjs";
import { crescentFrame } from "./boss-frames/crescent.mjs";
import { frameCss, movesCss, quietCss, sharedCss } from "./boss-frames/css.mjs";
import { moonglass } from "./boss-frames/moonglass.mjs";
import { reef } from "./boss-frames/reef.mjs";
import { stainedGlass } from "./boss-frames/stained-glass.mjs";
import { frameFiles } from "./frame-files.mjs";
// Generates apps/client/src/boss-frames.css: the seven raid boss portrait
// frames, star by star. Each frame's drawing and levels are in its own file
// (boss-frames/), the brushes in kit.mjs, the stylesheet's rules in css.mjs;
// the pictures go to apps/client/src/frames/ (frame-files.mjs).
// Run: node scripts/boss-frame-art.mjs && npx prettier --write apps/client/src/boss-frames.css
const pictures = frameFiles("boss");
/** Each frame grows with its stars (boss-frames/, one file each). */
const frames = [
  conductor,
  brazier,
  crescentFrame,
  moonglass,
  stainedGlass,
  conqueror,
  reef,
];

const ids = frames.map((x) => `[data-cosmetic="${x.id}"]`).join(", ");
const all = `.raid-cosmetic-preview:is(${ids})`;
let css = `/* Raid boss portrait frames. Each boss has its own silhouette, palette and
   ornament, and its rarity edge and halo take that boss's colours
   instead of the shared purple Epic trim. ::before is the ring (viewBox
   -70…70 around a radius-50 portrait, hence inset -20%), ::after the
   ornament. Generated from scripts/boss-frame-art.mjs. */
${all} {
  position: relative;
  border-radius: 50%;
  box-shadow: none;
  background: var(--frame-disc);
}
${all}::before {
  content: "";
  position: absolute;
  inset: -20%;
  z-index: 1;
  background: center / 100% 100% no-repeat;
  pointer-events: none;
}
${all}::after {
  content: "";
  position: absolute;
  inset: auto;
  border: 0;
  border-radius: 0;
  box-shadow: none;
  outline: none;
  background: center / contain no-repeat;
  filter: drop-shadow(0 1px 1px #0009);
  pointer-events: none;
}
/* The rarity edge is a thin glossy lip on the artwork's inner rim, in the
   boss's colours, so the ring itself stays readable: 2px on a large
   portrait, 1px on the Lobby header's, where 2 hid half the ring. Still light only: the
   halo behind (.tier-glow, cosmetic-fx.css) takes --frame-glow, and
   nothing turns or orbits (owner, 18 Nov 2026). */
${all}[data-tier] > .tier-fx {
  inset: calc(-1 * min(2px, 3%));
  padding: min(2px, 3%);
  background: conic-gradient(
    from var(--tier-turn),
    var(--frame-a),
    var(--frame-b),
    var(--frame-c),
    var(--frame-d),
    var(--frame-a)
  );
}
/* ── Mythic (five stars) ── a white glint sits on the edge and the halo
   shines in all the boss's colours; the art itself is never tinted. */
${all}[data-tier="mythic"] > .tier-fx {
  background:
    conic-gradient(from var(--tier-turn), transparent 0 290deg, #ffffffcc 340deg, #fff 352deg, transparent 360deg),
    conic-gradient(from var(--tier-turn), var(--frame-a), var(--frame-b), var(--frame-c), var(--frame-d), var(--frame-a));
}
${all}[data-tier="mythic"] > .tier-glow {
  background: conic-gradient(from var(--tier-turn), var(--frame-a), var(--frame-b), var(--frame-c), var(--frame-d), var(--frame-a));
}
@keyframes frame-pulse {
  from { opacity: 0.85; }
  to { opacity: 1; }
}
@keyframes frame-bob {
  from { translate: 0 0; }
  to { translate: 0 -6%; }
}
:where(:root[data-motion="reduced"]) ${all}::after {
  animation: none !important;
}
`;
css += sharedCss(frames.map((x) => x.id));
css += movesCss(frames);
for (const x of frames) css += frameCss(x, pictures.url);
css += quietCss();
// The gold accent is a design token (ui/tokens.css): write it as one, as
// the stylesheet does (the pictures, in their own files, keep their colours).
const tokens = (text) =>
  text
    .replace(
      /#ffd65b55/g,
      "color-mix(in srgb, var(--ui-accent) 33.3%, transparent)",
    )
    .replace(
      /#ffd65b88/g,
      "color-mix(in srgb, var(--ui-accent) 53.3%, transparent)",
    )
    .replace(
      /#ffd65b99/g,
      "color-mix(in srgb, var(--ui-accent) 60%, transparent)",
    )
    .replace(/#ffd65b/g, "var(--ui-accent)");
writeFileSync(
  new URL("../apps/client/src/boss-frames.css", import.meta.url),
  tokens(css),
);
pictures.done();
