/**
 * The stump by the road where the day ends. Drawn about its own foot (0, 0),
 * in den units. Nothing grows on it: from behind somebody it would look like a
 * leaf of theirs. For the same reason its foot is short on both sides: a tail
 * hangs before the right one, an arm before the left.
 */
import { INK, K, thinInk } from "../../../apps/client/src/lobby-dens/kit";
import { paintProp } from "../engine/paint";

const trunkArt = `<path d="M-46 -58C-44 -36 -47 -18 -49 0C-36 9 -20 4 -4 10C14 14 28 5 46 5C44 -12 42 -34 44 -58Z" fill="#8a5c38" ${K} stroke-width="4" stroke-linejoin="round"/>
<path d="M22 -56C22 -34 26 -12 38 5L46 5C44 -12 42 -34 44 -58Z" fill="${INK}" opacity=".2"/>
<path d="M-30 -44c-1 14 1 24-3 36M-12 -42c2 12-1 24 0 40M8 -42c-1 14 3 22 2 38M26 -44c0 12 2 22 7 32" fill="none" ${K} stroke-width="2.4" stroke-opacity=".45" stroke-linecap="round"/>
<ellipse cx="-1" cy="-58" rx="45" ry="11" fill="#d9a566" ${K} stroke-width="4"/>
<ellipse cx="-3" cy="-58" rx="31" ry="7.4" fill="none" stroke="#a87540" stroke-width="2" stroke-opacity=".8"/><ellipse cx="-4" cy="-58" rx="17" ry="4" fill="none" stroke="#a87540" stroke-width="2" stroke-opacity=".8"/>
<path d="M10 -56l26 3" ${K} stroke-width="1.8" stroke-opacity=".4" stroke-linecap="round"/>`;

export const paintStump = () => paintProp("stump", thinInk(trunkArt), 6);
