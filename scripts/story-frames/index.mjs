// Story mode's portrait frames, one a chapter (its 12-star chest, never
// sold; docs/story-rewards.md): each drawn in a file of its own, listed
// here with where its crest sits. scripts/frame-art.mjs writes the pictures
// (frames/collection-<name>-ring.svg, -crest.svg) and their rules in
// collection-frames.css. A new chapter's frame is a file and an entry.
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
