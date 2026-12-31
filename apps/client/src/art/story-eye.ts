/**
 * An eye in one of the story's faces (story-faces.ts): the champion's own
 * open eye, under a lid where the face lowers one, with a brow over it.
 */
import type { Redesign } from "../champion-redesign/registry";
import type { EyeStyle } from "../creature-design";
import {
  cutLid,
  eyeBox,
  fightingLid,
  isOpenOval,
  LID_EDGE,
  type FightingEye,
} from "./fighting-lid";
import { drawLashes, lashesOf } from "./lashes";
import { STORY_FACES, type StoryFace, type StoryMood } from "./story-faces";

interface FacedEye extends FightingEye {
  style: EyeStyle;
}
/** What a story face has to know of the face it is on. */
interface BrowedFace {
  redesign?: Pick<Redesign, "lowBrow" | "lowLid" | "overBrow">;
  profile?: boolean;
  /** The eye is a light in the dark of a hood or a mask, with no outline. */
  light?: boolean;
}

/** The brow: its two ends, of the eye's half width, and its weight. */
const BROW = { outer: 0.5, nose: 0.66, weight: 3.4 };
/** Clear coat between the brow and what it stands over: an eye, or its lid. */
const CLEAR = 2;
/**
 * How much of its lift a brow keeps: over a lid, which is tipped already;
 * seen from the side, or in a hood, where there is little room over it; and
 * under what is worn right over it, where it may only come down.
 */
const LIFT = { open: 1, lidded: 0.45, low: 0.35, covered: 0 };
/** Under what is worn right over the brow a lid comes at least this far down,
 *  which leaves the brow its room. */
const COVERED_LID = { outer: 0.5, nose: 0.76 };
/** A closed eye's line, and a half shut one's lid, are this far down (of its
 *  half height, from its top): the brow comes down with them. */
const LOWER: Partial<Record<EyeStyle, number>> = {
  sleepy: 0.36,
  lazy: 0.5,
  content: 0.3,
};
/** A bead is small: a lid takes this much less of it. */
const BEAD_LID = 0.8;

const n = (v: number) => +v.toFixed(2);

type Lid = NonNullable<StoryFace["lid"]>;
const underCover = (lid: Lid): Lid => ({
  ...lid,
  outer: Math.min(lid.outer, COVERED_LID.outer),
  nose: Math.min(lid.nose, COVERED_LID.nose),
});

/** The eye under its face's lid; `toOuter` -1 if the lid was cut the other way
 *  round (its heights are told from that end). */
function lidOver(open: string, eye: FacedEye, lid: Lid, low: number) {
  const { outer, nose, squash } = lid;
  if (isOpenOval(eye.style)) {
    const box = eyeBox(eye.style),
      eased = (v: number) => (box ? 1 - (1 - v) * BEAD_LID : v);
    const cut = {
      out: eased(outer),
      inward: eased(nose),
      squash: eased(squash),
      box,
    };
    return { ...cutLid(open, eye, cut, low), toOuter: 1 };
  }
  // A lid that is low every day only tips, as far as it has room.
  if (Math.abs(outer - nose) < 0.1) return null;
  const toOuter = outer > nose ? 1 : -1,
    toNose = eye.toNose * toOuter,
    tipped = fightingLid(open, { ...eye, toNose }, eye.style, low);
  return tipped && { ...tipped, toOuter };
}

/** The outermost lash of an eye that has them, whole, at the lid's outer end:
 *  the lid would cut the eye's own through. (Those eyes are ovals: their lid
 *  is never cut the other way round.) */
function lidLash(eye: FacedEye, at: { x: number; y: number }, ink: string) {
  const lashes = lashesOf(eye.style, eye, ink);
  return lashes
    ? drawLashes({ ...lashes, each: [{ ...lashes.each[0]!, ...at }] })
    : "";
}

/** The top of the eye itself, where no lid comes down. */
function topOf({ y, h, style }: FacedEye) {
  const box = eyeBox(style);
  return y + (box?.dy ?? 0) - h * (box?.h ?? 1) + h * (LOWER[style] ?? 0);
}

/** `open`: the eye as it is every day, its finish on it. `ink`: its line, or
 *  the glow of an eye of light. */
export function storyEye(
  mood: StoryMood,
  open: string,
  eye: FacedEye,
  ink: string,
  { redesign = {}, profile = false, light = false }: BrowedFace,
) {
  const { lid: lowered, brow } = STORY_FACES[mood],
    { lowLid = 0, lowBrow = 0, overBrow } = redesign,
    covered = overBrow === "always" || (overBrow === "side" && profile);
  const lid =
    lowered &&
    lidOver(open, eye, covered ? underCover(lowered) : lowered, lowLid);
  const shown = lid
    ? lidLash(eye, lid.outerEnd, ink) + lid.art + (light ? "" : lid.edge)
    : open;
  if (covered && !lid) return shown;
  const lift = covered
    ? LIFT.covered
    : profile || light
      ? LIFT.low
      : lid
        ? LIFT.lidded
        : LIFT.open;
  const { x, w, toNose } = eye,
    over = CLEAR + BROW.weight / 2 + (lid && !light ? LID_EDGE.weight / 2 : 0);
  /** An end of the brow, `u` of the eye's half width toward the nose. */
  const end = (u: number, rise: number) => ({
    x: x + toNose * w * u,
    y:
      (lid ? lid.heightAt(lid.toOuter * u) : topOf(eye) + lowBrow) -
      over -
      (rise < 0 ? rise : rise * lift),
  });
  const from = end(-BROW.outer, brow.outer),
    to = end(BROW.nose, brow.nose),
    bow = brow.bow * (lift === LIFT.open ? 2 : 1.2);
  return (
    shown +
    `<path d="M${n(from.x)} ${n(from.y)}Q${n((from.x + to.x) / 2)} ${n((from.y + to.y) / 2 - bow)} ${n(to.x)} ${n(to.y)}" stroke="${ink}" stroke-width="${BROW.weight}" stroke-linecap="round" fill="none"/>`
  );
}
