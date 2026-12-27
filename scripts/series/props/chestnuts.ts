/** A paper bag of chestnuts, open at the top: drawn about its middle, in the
 *  champions' art units, for someone to hug. */
import { K, thinInk } from "../../../apps/client/src/lobby-dens/kit";
import { paintProp } from "../engine/paint";

const nut = (x: number, y: number, turn: number) =>
  `<g transform="translate(${x} ${y}) rotate(${turn})"><path d="M0 -8C5 -6 9 -2 8.4 3C7.4 8 -7.4 8 -8.4 3C-9 -2 -5 -6 0 -8Z" fill="#8c4a22" ${K} stroke-width="3" stroke-linejoin="round"/><path d="M-7.6 4C-4 7 4 7 7.6 4C4 2.4 -4 2.4 -7.6 4Z" fill="#dcb489"/><path d="M-3.6 -3.4C-2.4 -5 -1 -5.6 0 -6" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="1.8" stroke-linecap="round"/></g>`;
const art = `${nut(-12, -25, -20)}${nut(13, -25, 24)}${nut(0, -30, 4)}
<path d="M-22 -22L-15 -26L-8 -21.6L0 -25.6L8 -21.6L15 -26L22 -22L25 22C12 28 -12 28 -25 22Z" fill="#d9b27c" ${K} stroke-width="4" stroke-linejoin="round"/>
<path d="M-14 -16L-17 18M12 -17L16 16M-3 4C2 8 6 14 5 21" fill="none" ${K} stroke-width="2" stroke-opacity=".35" stroke-linecap="round"/>
<path d="M-20.6 -17L-22.6 14" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="3" stroke-linecap="round"/>
${nut(0, 4, 0)}`;

export const paintChestnuts = () => paintProp("chestnuts", thinInk(art), 7);
