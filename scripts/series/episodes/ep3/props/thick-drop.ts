/** One thick, dark drop off the rain pipe: heavier than water. In cm about the
 *  middle of its round part. */
import { paintProp } from "../../../engine/paint";

const SHAPE =
  "M0 -15C1.6 -8 6.4 -3.4 6.4 2.2A6.4 6.6 0 0 1 -6.4 2.2C-6.4 -3.4 -1.6 -8 0 -15Z";
export const paintThickDrop = () =>
  paintProp(
    "thick drop",
    `<g transform="scale(1.7)"><path d="${SHAPE}" fill="url(#thick)" stroke="#171029" stroke-width="1.6" stroke-linejoin="round"/>
<path d="M-3.4 3.6Q-2.6 6.4 0.6 6.8" fill="none" stroke="#c79be8" stroke-opacity=".7" stroke-width="1.3" stroke-linecap="round"/><ellipse cx="-2.3" cy="-1.2" rx="1.2" ry="2.4" fill="#fff" fill-opacity=".9" transform="rotate(14 -2.3 -1.2)"/></g>`,
    16,
    `<linearGradient id="thick" x1="0" x2="1"><stop offset="0" stop-color="#6b4a9c"/><stop offset="1" stop-color="#2a1a4c"/></linearGradient>`,
  );
