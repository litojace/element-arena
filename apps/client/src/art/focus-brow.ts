import type { Redesign } from "../champion-redesign/registry";
import type { EyeStyle } from "../creature-design";
import { fightingLid, LID_EDGE, type FightingEye } from "./fighting-lid";

const n = (v: number) => +v.toFixed(2);

/**
 * How far a brow goes out and toward the nose (of the eye's half), how high
 * its outer end is over the middle, how far down it sits, and its weight.
 */
interface BrowCut {
  out: number;
  inward: number;
  rise: number;
  down: number;
  weight: number;
}
const BROW: BrowCut = { out: 1, inward: 0.85, rise: 5, down: 0, weight: 4.4 };
/** On a redesigned face, short of its ears, its horns and what sits on its brow. */
const PLUSH_BROW: BrowCut = {
  out: 0.42,
  inward: 0.72,
  rise: 2,
  down: 0.2,
  weight: 3.4,
};
/** Clear coat between a lowered lid's edge and the brow over it. */
const OVER_LID = 2.7;

const line = (from: string, to: string, ink: string, weight: number) =>
  `<path d="M${from}L${to}" stroke="${ink}" stroke-width="${weight}" stroke-linecap="round" fill="none"/>`;
const stroke = (
  { x, w, h, toNose }: Omit<FightingEye, "y">,
  { out, inward, rise, down, weight }: BrowCut,
  ink: string,
) => {
  const y = 93 - h - 3 + down;
  return line(
    `${x - toNose * w * out} ${y - rise}`,
    `${x + toNose * w * inward} ${y + 2}`,
    ink,
    weight,
  );
};
/** What a brow has to know of the face it is on. */
interface BrowedFace {
  /** The champion's new design, if it wears one. */
  redesign?: Pick<Redesign, "lowBrow" | "lowLid">;
}
/** A determined brow over an eye (the "focus" expression). */
export function focusBrow(
  eye: Omit<FightingEye, "y">,
  ink: string,
  { redesign }: BrowedFace,
) {
  if (!redesign) return stroke(eye, BROW, ink);
  const down = PLUSH_BROW.down + (redesign.lowBrow ?? 0);
  return stroke(eye, { ...PLUSH_BROW, down }, ink);
}
/**
 * An open eye in a fight. Today a brow lies over it; on a redesigned face
 * its lid comes down (fighting-lid.ts), with the brow just above the lid.
 */
export function fightingEye(
  open: string,
  finish: string,
  eye: FightingEye & { style: EyeStyle },
  ink: string,
  face: BrowedFace,
) {
  const lid =
    face.redesign &&
    fightingLid(open + finish, eye, eye.style, face.redesign.lowLid);
  if (!lid) return open + focusBrow(eye, ink, face) + finish;
  return lid.art + lid.edge + browOver(lid, eye, ink, LID_EDGE.weight);
}
/** An eye of light in the dark, in a fight: cut along its lid, with no outline. */
export function fightingLight(open: string, eye: FightingEye, glow: string) {
  const lid = fightingLid(open, eye, "round")!;
  return lid.art + browOver(lid, eye, glow, 0);
}
/** The brow of a lowered lid, along it, clear of an edge `edge` wide. */
function browOver(
  lid: { heightAt: (u: number) => number },
  { x, w, toNose }: FightingEye,
  ink: string,
  edge: number,
) {
  const { out, inward, weight } = PLUSH_BROW;
  const end = (u: number) =>
    `${n(x + toNose * w * u)} ${n(lid.heightAt(u) - (edge + weight) / 2 - OVER_LID)}`;
  return line(end(-out), end(inward), ink, weight);
}
