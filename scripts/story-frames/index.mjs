// Story mode's portrait frames, one a chapter (its 12-star chest, never
// sold; docs/story-rewards.md): each drawn in a file of its own, listed
// here with where its crest sits. scripts/frame-art.mjs writes the pictures
// (frames/collection-<name>-ring.svg, -crest.svg) and their rules in
// collection-frames.css. A new chapter's frame is a file and an entry.
import { candlewaxCrest, candlewaxRing } from "./candlewax.mjs";
import { coilworksCrest, coilworksRing } from "./coilworks.mjs";
import { dozyHeightsCrest, dozyHeightsRing } from "./dozy-heights.mjs";
import { inkwellCrest, inkwellRing } from "./inkwell.mjs";
import { pearlwaterCrest, pearlwaterRing } from "./pearlwater.mjs";
import { promenadeCrest, promenadeRing } from "./promenade.mjs";
import { stonewoolCrest, stonewoolRing } from "./stonewool.mjs";

/**
 * `crest`: the ornament over the ring and its box, in percent of the
 * portrait, centred on `x`. `glow`: the halo's colour. `note`: what it is,
 * for the stylesheet.
 */
export const STORY_FRAMES = [
  {
    name: "stonewool",
    ring: stonewoolRing,
    crest: { draw: stonewoolCrest, x: 50, top: -29, width: 40, height: 34.7 },
    glow: "#ffb43aaa",
    note: `Stonewool (Story mode, chapter 1's 12-star chest, never sold;
   docs/story-rewards.md): fitted stones in Cragmuff's colour, rolls of
   wool over them and amber crystals set in the band; a woolly boulder
   holding amber on top. Still, like every frame. Epic: its rarity edge is
   the tier's own.`,
  },
  {
    name: "pearlwater",
    ring: pearlwaterRing,
    crest: { draw: pearlwaterCrest, x: 50, top: -29, width: 40, height: 34.7 },
    glow: "#4fd6c8aa",
    note: `Pearlwater (chapter 2, Tidelotl's): wet reef stone, three pearls in
   their shells, the sea at its foot; a brass tea bell on top.`,
  },
  {
    name: "inkwell",
    ring: inkwellRing,
    crest: { draw: inkwellCrest, x: 92, top: -9, width: 31, height: 31 },
    glow: "#9c7bffaa",
    note: `Inkwell (chapter 3, Inkpurr's): black lacquer and gold, a crescent
   tail along the foot, a copy peeking over the top; a paper lantern lit
   at the corner.`,
  },
  {
    name: "dozy-heights",
    ring: dozyHeightsRing,
    crest: { draw: dozyHeightsCrest, x: 50, top: -29, width: 40, height: 34.7 },
    glow: "#c9a3ffaa",
    note: `Dozy Heights (chapter 4, Snoozaku's): dusk cloud and eight nightcap
   stars; a gilded crescent asleep on top.`,
  },
  {
    name: "promenade",
    ring: promenadeRing,
    crest: { draw: promenadeCrest, x: 50, top: -29, width: 40, height: 34.7 },
    glow: "#ffe27aaa",
    note: `Promenade (chapter 5, Prismell's): cut glass with gold seams, a small
   rainbow with one gray band at the corner; a glass sunburst on top.`,
  },
  {
    name: "candlewax",
    ring: candlewaxRing,
    crest: { draw: candlewaxCrest, x: 50, top: -29, width: 40, height: 34.7 },
    glow: "#ff8a4faa",
    note: `Candlewax (chapter 6, Lumiwick's): black basalt, embers in its
   joints, wax run down it and set; a small leaning flame on top.`,
  },
  {
    name: "coilworks",
    ring: coilworksRing,
    crest: { draw: coilworksCrest, x: 50, top: -29, width: 40, height: 34.7 },
    glow: "#ffd65baa",
    note: `Coilworks (chapter 7, the Storm Twins'): copper wound round riveted
   steel, a yellow charge one side and a blue one the other; a plait of
   the two on top.`,
  },
];

/** `[data-cosmetic]` of every story frame, for the rules all frames share. */
export const storyFrameSelectors = STORY_FRAMES.map(
  ({ name }) => `[data-cosmetic="${name}-frame"]`,
).join(",\n    ");

/** One frame's pictures, written by `pictures` (frame-files.mjs), and rules. */
export function storyFrameCss({ name, ring, crest, glow, note }, pictures) {
  const at = `.raid-cosmetic-preview[data-cosmetic="${name}-frame"]`;
  return `/* ${note} */
${at}::before {
  background-image: ${pictures.url(`${name}-ring`, ring())};
}
${at}::after {
  top: ${crest.top}%;
  left: ${crest.x}%;
  width: ${crest.width}%;
  height: ${crest.height}%;
  transform: translateX(-50%);
  background-image: ${pictures.url(`${name}-crest`, crest.draw())};
}
${at} {
  --frame-glow: ${glow};
}
`;
}
