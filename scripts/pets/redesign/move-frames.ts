// A move of a pet, stepped through as the game steps it: what the sheets
// (moves-sheet.ts) draw.
import type { PetSkin } from "../../../packages/shared/src/pets";
import { petLayers, type PetView } from "../../../apps/client/src/pets/pet-art";
import {
  FIDGET_SECONDS,
  PetAnimator,
  partsInOrder,
  trickPose,
  trickSeconds,
  type Fidget,
  type PetTrick,
} from "../../../apps/client/src/pets/pet-rig";
import { PETS } from "../../../packages/shared/src/pets";

/** What a pet can be seen doing: a trick, a fidget, or how it gets about. */
export type Act =
  | { name: string; trick: PetTrick }
  | { name: string; fidget: Fidget }
  | { name: string; going: number };

export const TRICKS = [
  "hop",
  "cheer",
  "love",
  "giggle",
  "sniff",
  "shake",
  "dance",
  "curl",
  "tuck",
] as const satisfies readonly PetTrick[];
export const FIDGETS: Record<PetSkin["species"], readonly Fidget[]> = {
  sproutling: ["look", "wag", "stretch", "flutter"],
  quillpup: ["look", "nose", "ruffle", "stretch"],
  shellkin: ["look", "peek", "stretch"],
};
export const actsOf = (skin: PetSkin): Act[] => [
  { name: "stand", going: 0 },
  { name: "walk", going: 2.4 },
  ...FIDGETS[skin.species].map((fidget) => ({ name: fidget, fidget })),
  ...TRICKS.map((trick) => ({ name: trick, trick })),
];
export const secondsOf = (act: Act, species: PetSkin["species"]) =>
  "trick" in act
    ? trickSeconds(act.trick, species)
    : "fidget" in act
      ? FIDGET_SECONDS[act.fidget]
      : 1.2;

export interface Frame {
  anim: PetAnimator;
  /** How far through (0-1), and the clock (s). */
  q: number;
  t: number;
}
/** Steps a move at 60 a second; `see` is called at `n` even moments of it. */
export function playAct(
  skin: PetSkin,
  view: PetView,
  act: Act,
  n: number,
  see: (frame: Frame) => void,
) {
  const anim = new PetAnimator(skin, 7);
  anim.reset(false, view);
  const seconds = secondsOf(act, skin.species),
    steps = Math.round(seconds * 60);
  if ("fidget" in act) anim.fidgetNow(act.fidget);
  const flies = !!PETS[skin.species]?.flies;
  let next = 0;
  for (let i = 0; i < steps; i++) {
    const q = i / steps,
      t = 3 + i / 60;
    const trick = "trick" in act ? act.trick : null;
    anim.step({
      dt: 1 / 60,
      t,
      speed: "going" in act && !flies ? act.going : 0,
      flip: false,
      airborne: flies,
      air: flies ? 1 : undefined,
      flight: "going" in act && act.going ? 1 : 0,
      trick,
      trickP: q,
      look: 0,
      view,
    });
    if (i >= ((next + 0.5) / n) * steps && next < n) {
      see({ anim, q, t });
      next++;
    }
  }
}
/** The pet as a frame shows it, in a 100-unit box (the ground at y 92). */
export function drawFrame(skin: PetSkin, id: string, act: Act, frame: Frame) {
  const { anim, q, t } = frame;
  const { defs, layers } = petLayers(skin, id, anim.view, { moves: true });
  const mats = anim.matrices();
  const parts = partsInOrder(
    layers.map(([layer, svg]) => ({ layer, svg })),
    anim,
  );
  const pose =
    "trick" in act
      ? trickPose(act.trick, q, t, skin.species)
      : { lift: 0, tilt: 0, sx: 1, sy: 1 };
  const turn = (pose.tilt * 180) / Math.PI;
  return (
    `<defs>${defs}</defs><ellipse cx="50" cy="92" rx="26" ry="4.4" fill="#000" opacity=".22"/>` +
    `<g transform="translate(50 ${92 - pose.lift}) rotate(${turn}) scale(${pose.sx * anim.face} ${pose.sy}) translate(-50 -92)">` +
    parts
      .map(
        ({ layer, svg }) =>
          `<g transform="matrix(${mats[layer]!.map((v) => +v.toFixed(4)).join(" ")})"${anim.pose[layer].shown < 1 ? ` opacity="${anim.pose[layer].shown.toFixed(3)}"` : ""}>${svg}</g>`,
      )
      .join("") +
    `</g>`
  );
}
