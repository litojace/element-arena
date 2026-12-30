/**
 * A small paper bag heaped with chestnuts, for someone to hug: drawn about
 * the middle of its paper, in the champions' art units. The paper is far
 * lighter than any fur here, so the paws on it can be told apart.
 */
import { rasterize, type Picture } from "../engine/paint";
import { bittenOut } from "./bitten";

/** The champions' own dark line: what is held is drawn with their pen. */
const K = 'stroke="#3d1a0e"';

/** The pale of its foot, and a smaller one: on a nut in flames the whole of it
 *  looks like an open mouth. */
const FOOT = "M-7.8 3.6C-4.4 7 4.4 7 7.8 3.6C4.2 1.6 -4.2 1.6 -7.8 3.6Z",
  SMALL_FOOT = "M-4 5C-2 6.600 2 6.600 4 5C2 4.200 -2 4.200 -4 5Z";
const SKIN =
  "M0 -8.6C4.6 -6.4 9 -2.6 8.6 2.6C7.6 7.8 -7.6 7.8 -8.6 2.6C-9 -2.6 -4.6 -6.4 0 -8.6Z";
/** A glossy nut, its pale foot down; `turn` in degrees. */
const nut = (x: number, y: number, turn: number, foot = FOOT) =>
  `<g transform="translate(${x} ${y}) rotate(${turn})"><path d="${SKIN}" fill="url(#nut)" ${K} stroke-width="1.8" stroke-linejoin="round"/><path d="${foot}" fill="#ecc899"/><path d="M-4.6 -2.4C-3.6 -4.2 -2.2 -5.2 -1 -5.6" fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="2" stroke-linecap="round"/></g>`;
const FRONT_RIM =
  "M-20 -13L-15 -17.4L-10 -12.6L-5 -17L0 -12.4L5 -17L10 -12.6L15 -17.4L20 -13";
const DEFS = `<defs><linearGradient id="nut" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a85a2a"/><stop offset="1" stop-color="#6b3114"/></linearGradient><linearGradient id="kraft" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffe9b8"/><stop offset=".6" stop-color="#f8d494"/><stop offset="1" stop-color="#dcae68"/></linearGradient></defs>`;
const art = `${DEFS}
<path d="M-19 -13L-14 -20L-7 -17L0 -21L7 -17L14 -20L19 -13Z" fill="#b98d55" ${K} stroke-width="1.9" stroke-linejoin="round"/>
${nut(-7, -26, -12)}${nut(8, -25.6, 140)}${nut(-12.8, -18.6, -36)}${nut(13, -18.2, 34)}${nut(0, -20.4, 3)}
<path d="${FRONT_RIM}L18.8 0L20.2 10Q20.6 13 17 13.6C8 15 -8 15 -17 13.6Q-20.6 13 -20.2 10L-18.8 0Z" fill="url(#kraft)" ${K} stroke-width="2.1" stroke-linejoin="round"/>
<path d="M-19.4 -7.6L-15 -11.6L-10 -7L-5 -11.4L0 -6.8L5 -11.4L10 -7L15 -11.6L19.4 -7.6" fill="none" ${K} stroke-width="1.2" stroke-opacity=".3" stroke-linejoin="round"/>
<path d="M-17 4C-12 2.4 -9 -.6 -7 -3.4M-17.4 8C-12.6 7.6 -9 6 -6 3.4M17 4C12 2.4 9 -.6 7 -3.4M17.4 8C12.6 7.6 9 6 6 3.4M-2.6 7C-1.6 8.6 -1.2 10 -1.2 11.6" fill="none" ${K} stroke-width="1.2" stroke-opacity=".42" stroke-linecap="round"/>
<path d="M-16.8 -8L-15.8 1" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="2.4" stroke-linecap="round"/>`;

/** Down to here the bag is in front of the shoulders; below, the paws are in
 *  front of it. */
export const NUTS_END = -12.2;
export const paintChestnuts = () =>
  rasterize("chestnuts", art, { x: -30, y: -42, w: 60, h: 66 }, 12);
/** One of them by itself, drawn about its middle. */
export const paintOneNut = ({ smallFoot = false, bitten = false } = {}) => {
  const whole = nut(0, 0, 0, smallFoot ? SMALL_FOOT : FOOT);
  return rasterize(
    "one chestnut",
    `${DEFS}<g transform="rotate(14)">${bitten ? bittenOut(whole, SKIN, 0) : whole}</g>`,
    { x: -12, y: -12, w: 24, h: 24 },
    12,
  );
};
export type Chestnuts = Picture;
