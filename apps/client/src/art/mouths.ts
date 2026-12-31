/**
 * The one feature of a champion's head that changes with how it feels: its
 * mouth. The head's drawing marks its smile (`smiling`), and `settleMouths`
 * takes the marks out again, leaving the smile as it was drawn or, on a face
 * that has just lost, a small pout in its place, or a story face's own
 * (story-mouth.ts). Beaks have none to mark.
 */
import type { AnyMood } from "../creature-design";
import { isStoryMood, STORY_FACES } from "./story-faces";
import { storyMouth } from "./story-mouth";

const MOUTH =
  /<!--mouth (\S+) (\S+) (\S+) (\S+?)( kept)?-->([\s\S]*?)<!--\/mouth-->/g;

/**
 * Marks `art` as a mouth: its middle, half its width, and its ink. `kept`: a
 * face that has just lost keeps this one (it isn't seen from there), and only
 * a story face changes it.
 */
export const smiling = (
  art: string,
  [x, y, half]: readonly [number, number, number],
  ink: string,
  kept = false,
) =>
  `<!--mouth ${x} ${y} ${half} ${ink}${kept ? " kept" : ""}-->${art}<!--/mouth-->`;

/** The pout: a short arch with its ends turned down. */
const pout = (x: number, y: number, half: number, ink: string) => {
  const w = half * 0.72,
    n = (v: number) => +v.toFixed(2);
  return `<path d="M${n(x - w)} ${n(y + 3.4)}Q${x} ${n(y - 2.6)} ${n(x + w)} ${n(y + 3.4)}" fill="none" stroke="${ink}" stroke-width="2.3" stroke-linecap="round"/>`;
};

/** Seen from the side, a story face's mouth is this far in from its smile,
 *  whose end may meet the face's edge (every side is drawn facing left). */
const IN = 2;

const BROWS = /<!--brow-->([\s\S]*?)<!--\/brow-->/g;
/** Marks the brows a face has painted on every day: a story face, which draws
 *  its own over the eye, goes without them. */
export const everydayBrow = (art: string) => `<!--brow-->${art}<!--/brow-->`;

const HERE = "<!--under the mouth-->";
/**
 * Draws each mouth (and leaves out painted brows) for the mood. `marked` leaves a mark under it, for a
 * costume that lights the face there (`underMouth` takes the mark off).
 */
export function settleMouths(
  svg: string,
  mood: AnyMood,
  { marked = false, profile = false } = {},
) {
  const told = isStoryMood(mood) ? STORY_FACES[mood].mouth : undefined;
  const settled = (
    x: number,
    y: number,
    half: number,
    ink: string,
    kept: boolean,
    art: string,
  ) => {
    if (told)
      return storyMouth(told, { x: x + (profile ? IN : 0), y, half }, ink);
    return mood === "beaten" && !kept ? pout(x, y, half, ink) : art;
  };
  return svg
    .replace(BROWS, (_, art) => (told ? "" : art))
    .replace(
      MOUTH,
      (_, x, y, half, ink, kept, art) =>
        (marked ? HERE : "") + settled(+x, +y, +half, ink, !!kept, art),
    );
}
/**
 * Puts `art` on a marked face under its mouth, so the smile stays as dark. A
 * face with no mark (from behind, an early sketch) goes without it.
 */
export const underMouth = (face: string, art: string) =>
  face.replace(HERE, () => art);
