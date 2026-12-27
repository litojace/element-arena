/**
 * The stump by the road, and its one big root that comes up out of the
 * road's middle. The morning trips over it; the evening has it still in
 * sight. Drawn about the stump's own foot (0, 0), in den units.
 */
import { INK, K, thinInk } from "../../../apps/client/src/lobby-dens/kit";
import { paintProp } from "../engine/paint";

/** The root's hump, from the stump's foot: what a heel catches on. */
export const HUMP = { x: -62, y: 38 } as const;

const rootArt = `<path d="M-30 -14C-58 -10 -74 2 -84 18C-92 28 -100 36 -112 42C-90 47 -70 47 -46 45C-40 40 -40 34 -34 26C-28 16 -16 8 -6 2Z" fill="#7d5231" ${K} stroke-width="4" stroke-linejoin="round"/>
<path d="M-36 -6C-56 0 -68 12 -76 26M-28 4C-42 12 -52 24 -58 38" fill="none" ${K} stroke-width="2" stroke-opacity=".5" stroke-linecap="round"/>
<path d="M-40 -8C-58 -2 -70 8 -78 20" fill="none" stroke="#fff" stroke-opacity=".32" stroke-width="3" stroke-linecap="round"/>`;
const trunkArt = `<path d="M-46 -58C-44 -36 -46 -18 -62 0C-40 10 -20 4 -4 10C14 14 30 4 58 6C46 -12 42 -34 44 -58Z" fill="#8a5c38" ${K} stroke-width="4" stroke-linejoin="round"/>
<path d="M22 -56C22 -34 26 -12 44 4C50 6 54 6 58 6C46 -12 42 -34 44 -58Z" fill="${INK}" opacity=".2"/>
<path d="M-30 -44c-1 14 1 24-3 36M-12 -42c2 12-1 24 0 40M8 -42c-1 14 3 22 2 38M26 -44c0 12 2 22 7 32" fill="none" ${K} stroke-width="2.4" stroke-opacity=".45" stroke-linecap="round"/>
<ellipse cx="-1" cy="-58" rx="45" ry="11" fill="#d9a566" ${K} stroke-width="4"/>
<ellipse cx="-3" cy="-58" rx="31" ry="7.4" fill="none" stroke="#a87540" stroke-width="2" stroke-opacity=".8"/><ellipse cx="-4" cy="-58" rx="17" ry="4" fill="none" stroke="#a87540" stroke-width="2" stroke-opacity=".8"/>
<path d="M10 -56l26 3" ${K} stroke-width="1.8" stroke-opacity=".4" stroke-linecap="round"/>
<path d="M-44 -40C-52 -44 -58 -38 -54 -32C-50 -28 -44 -30 -43 -34Z" fill="#e9c98f" ${K} stroke-width="2.6" stroke-linejoin="round"/>
<path d="M-60 2C-52 -8 -44 -4 -40 0C-34 -8 -26 -4 -24 4C-34 10 -50 10 -60 2Z" fill="#7f9b45" ${K} stroke-width="2.6" stroke-linejoin="round"/>`;

/** Both as pictures: the root goes over the road, the stump behind it. */
export const paintStump = () =>
  paintProp("stump", thinInk(trunkArt + rootArt), 6);
