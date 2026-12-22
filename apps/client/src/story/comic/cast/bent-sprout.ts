/**
 * Pangrove's sprout bent over double (ComicActor.crest `bent`): what it
 * points at is right under its feet (the finale's opening). Its own rig
 * parts, the crest drawn again from the same root: up, over and straight
 * down between its eyes. It still springs as its crest does. Seen from the
 * front, where it is cross-eyed over it.
 */
import { rigAssets, type RigAsset } from "../../../animation/assets";
import { alterer } from "./altered-assets";

const FRONT_CREST = /-down-flame$/;
/** Its crop reaches down past the eyes (art units). */
const TALL = 96;
/** The sprout as creature-design.ts draws it: the stem, then its leaves. */
const SPROUT = /<path d="M100 52Q.*?(?=<\/g>)/s;

/** The stem up and over, a leaf hanging on each side of its end, dark
 *  against its face. */
const bent = (stem: string) =>
  `<path d="M99 54Q86 46 87 37Q90 28.5 98 29Q107 32 104 50Q102 62 101.5 75" fill="none" stroke="${stem}" stroke-width="2.8"/>` +
  `<path d="M101 72Q88 78 91 98Q102 91 101 72Z" fill="${stem}"/>` +
  `<path d="M102 71Q115 76 112 95Q102 89 102 71Z" fill="${stem}"/>` +
  `<path d="M98 79Q94 84 93 91M105 78Q109 83 110 88" fill="none" stroke-width=".8" opacity=".4"/>`;

const bend = alterer("~bent", (svg, part) => {
  if (!FRONT_CREST.test(part.key)) return { svg };
  const drawn = SPROUT.exec(svg)?.[0];
  const [, stem] = drawn?.match(/stroke="(#\w+)"/) ?? [];
  if (!drawn || !stem)
    throw new Error(`bent-sprout: no sprout as it was in ${part.key}`);
  const [x, y, w] = /viewBox="([^"]+)"/.exec(svg)![1].split(" ").map(Number);
  return {
    svg: svg
      .replace(drawn, bent(stem))
      .replace(/viewBox="[^"]+"/, `viewBox="${x} ${y} ${w} ${TALL}"`),
    height: TALL,
    originY: (part.originY * part.height) / TALL,
  };
});

/** Pangrove in its own look, its sprout bent over. */
export const bentSproutAssets = (): RigAsset[] => bend(rigAssets("pangrove"));
