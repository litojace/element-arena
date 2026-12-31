import type { RigAsset } from "./assets";

/**
 * A layer a look puts nothing on in a view: a champion with no tail, or the
 * layer of what a skin carries, with no skin on. It has a place on the rig
 * (its joint, for whatever the next look puts there) but no picture, and the
 * rig doesn't draw it: every layer is a picture of its own to the graphics
 * card, so an empty one costs a draw a frame for each fighter.
 */
export type EmptyArt = Omit<RigAsset, "url">;

/** Each empty layer's place, by the key its picture would have had. */
export const emptyArt = new Map<string, EmptyArt>();

/** The groups a part's picture opens with nothing drawn in them. */
const NOTHING =
  /^<svg\b[^>]*>(?:<defs>.*?<\/defs>)?(?:<g\b[^>]*>)*(?:<\/g>)*<\/svg>$/s;

/** Whether a part's picture (creatureSvgRenderer) shows nothing at all. */
export const drawsNothing = (svg: string) => NOTHING.test(svg);

/** The places of the empty layers `own` picks, again under other names. */
export function renameEmpty(
  own: (key: string) => boolean,
  rename: (key: string) => string,
) {
  for (const [key, art] of [...emptyArt])
    if (own(key)) emptyArt.set(rename(key), { ...art, key: rename(key) });
}
