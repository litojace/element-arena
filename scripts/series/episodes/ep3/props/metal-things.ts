/**
 * What Coilemur's tail pulls to itself: a bucket, an umbrella, a spoon, and
 * the bell off its own wall. Each is drawn in the box's units about the spot
 * where the tail has hold of it.
 */
import { K } from "../../../../../apps/client/src/lobby-dens/kit";
import { paintProp, type Picture } from "../../../engine/paint";
import { UNIT } from "../cast/the-box";

const DENSE = 8;
const metal = (id: string, stops: readonly (readonly [number, string])[]) =>
  `<linearGradient id="${id}" x1="0" x2="1">${stops.map(([at, color]) => `<stop offset="${at}" stop-color="${color}"/>`).join("")}</linearGradient>`;
const DEFS = [
  metal("zinc", [
    [0, "#dfe5f0"],
    [0.22, "#f7faff"],
    [0.5, "#aab3c8"],
    [1, "#6b7390"],
  ]),
  metal("brass", [
    [0, "#ffe7a0"],
    [0.35, "#f4c04d"],
    [1, "#a9701d"],
  ]),
  metal("steel", [
    [0, "#ffffff"],
    [0.45, "#c9d2e2"],
    [1, "#7f89a3"],
  ]),
  metal("nylon", [
    [0, "#ff9ac0"],
    [0.4, "#ea5b93"],
    [1, "#a02f66"],
  ]),
].join("");

/** On its side: the tail has it by its rim's middle. */
const BUCKET = `<path d="M-24 2C-30 -26 30 -26 24 2" fill="none" ${K} stroke-width="5.4"/><path d="M-24 2C-30 -26 30 -26 24 2" fill="none" stroke="#cdd5e4" stroke-width="2.6"/>
<path d="M-26 0L-19 44Q0 51 19 44L26 0Z" fill="url(#zinc)" ${K} stroke-width="3" stroke-linejoin="round"/>
<path d="M-23.6 14Q0 21.6 23.6 14M-20.6 34Q0 41 20.6 34" fill="none" ${K} stroke-width="2" stroke-opacity=".55"/>
<path d="M-17 8L-13.4 39" stroke="#fff" stroke-width="3.4" stroke-opacity=".6" stroke-linecap="round"/>
<ellipse cx="0" cy="0" rx="26" ry="7.6" fill="#4d5470" ${K} stroke-width="3"/>
<path d="M-21 1.6Q0 8.8 21 1.6" fill="none" stroke="#c3cbdc" stroke-width="2" stroke-opacity=".7"/>
<circle cx="-24" cy="2" r="3" fill="#8f98b2" ${K} stroke-width="1.8"/><circle cx="24" cy="2" r="3" fill="#8f98b2" ${K} stroke-width="1.8"/>`;
/** How far its bottom is under its rim, in the box's units. */
export const BUCKET_DEEP = 51;
/** Rolled up, its handle down: held by the middle of its cloth. */
const UMBRELLA = `<path d="M0 26V46Q0 56 -8.4 56Q-16 56 -16 47" fill="none" ${K} stroke-width="8.4" stroke-linecap="round"/><path d="M0 26V46Q0 56 -8.4 56Q-16 56 -16 47" fill="none" stroke="#c98f4d" stroke-width="4.6" stroke-linecap="round"/>
<path d="M0 -47V-38" ${K} stroke-width="6" stroke-linecap="round"/><path d="M0 -46V-38" stroke="#dfe5f0" stroke-width="2.6" stroke-linecap="round"/>
<path d="M0 -40C5 -30 9.4 -8 10.6 26L6 30L1.6 26L-3.4 31L-10.6 26C-9.4 -8 -5 -30 0 -40Z" fill="url(#nylon)" ${K} stroke-width="3" stroke-linejoin="round"/>
<path d="M0 -34C-1 -14 -4 6 -3.4 28M1 -34C4 -14 4 8 2 25" fill="none" ${K} stroke-width="1.7" stroke-opacity=".6"/>
<path d="M-9.4 5Q0 10.6 9.8 5" fill="none" ${K} stroke-width="5.6"/><path d="M-9.4 5Q0 10.6 9.8 5" fill="none" stroke="#ffd866" stroke-width="2.8"/>
<path d="M-4.4 -16C-6 -6 -6.8 4 -7 16" fill="none" stroke="#fff" stroke-width="2" stroke-opacity=".5" stroke-linecap="round"/>`;
/** By its neck. */
const SPOON = `<path d="M0 -4L2.4 33Q0 37 -2.4 33Z" fill="url(#steel)" ${K} stroke-width="2.6" stroke-linejoin="round"/>
<ellipse cx="0" cy="-15" rx="9.6" ry="13" fill="url(#steel)" ${K} stroke-width="2.8"/>
<ellipse cx="0.8" cy="-14" rx="6" ry="9" fill="#8d97b1" fill-opacity=".6"/><path d="M-5 -20Q-3.6 -25 0 -26" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>`;
/** A brass dome with its button, on a small plate. */
const BELL = `<rect x="-14" y="-17" width="28" height="34" rx="6" fill="#59607c" ${K} stroke-width="3"/>
<circle cx="0" cy="-2" r="10.6" fill="url(#brass)" ${K} stroke-width="2.6"/><circle cx="0" cy="-2" r="5" fill="#ff6a5a" ${K} stroke-width="2.2"/>
<path d="M-7 -6.6Q-5 -10 -1.6 -10.8" fill="none" stroke="#fffbe6" stroke-width="2" stroke-linecap="round"/><circle cx="-1.6" cy="-3.8" r="1.4" fill="#fff" fill-opacity=".85"/>
<path d="M-6.6 12.4H6.6" ${K} stroke-width="2.2" stroke-linecap="round" stroke-opacity=".7"/>`;

const ART = {
  ...{ bucket: BUCKET, umbrella: UMBRELLA, spoon: SPOON, bell: BELL },
} as const;
export type MetalThing = keyof typeof ART;

/** Two spots on each that are on the floor when it lies there, in the box's
 *  units: the rim and the bottom of the bucket's wall, the umbrella's tip and
 *  the end of its hook. */
const LIES_ON = {
  ...{ bucket: [26, 0, 19, 44], umbrella: [-1.5, -47, -20, 50] },
} as const;
/** Turned so far, in degrees, both are on the floor; it lies on its right side,
 *  or on its left. */
export function liesFlat(thing: keyof typeof LIES_ON) {
  const [x0, y0, x1, y1] = LIES_ON[thing],
    slants = (Math.atan2(x1 - x0, y1 - y0) * 180) / Math.PI;
  return (x0 > 0 ? 90 : -90) + slants;
}

/** From the box's units to cm. */
export const inCm = ({ canvas, x, y, w, h }: Picture): Picture => ({
  ...{ canvas, x: x * UNIT, y: y * UNIT, w: w * UNIT, h: h * UNIT },
});
export async function paintMetalThings(): Promise<Record<MetalThing, Picture>> {
  const painted = await Promise.all(
    Object.entries(ART).map(
      async ([name, art]) =>
        [name, inCm(await paintProp(name, art, DENSE, DEFS))] as const,
    ),
  );
  return Object.fromEntries(painted) as Record<MetalThing, Picture>;
}
