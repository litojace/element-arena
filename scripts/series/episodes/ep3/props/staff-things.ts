/** What the tail finds under the tank: the staff badge, an eye with eight
 *  arms, and the ring of keys it hangs by. In cm. */
import { rasterize } from "../../../engine/paint";

const INK = "#2a1a1c";
const DEFS = `<defs><linearGradient id="silver" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".45" stop-color="#c4ccde"/><stop offset="1" stop-color="#737c98"/></linearGradient>
<radialGradient id="enamel" cy=".35"><stop offset="0" stop-color="#5a48dc"/><stop offset="1" stop-color="#17103e"/></radialGradient>
<linearGradient id="brass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe9a8"/><stop offset=".5" stop-color="#eeb544"/><stop offset="1" stop-color="#9a641a"/></linearGradient></defs>`;
/** One arm, up from the eye: a hook whose tip curls to its right. */
const ARM = "M0 -15C-5 -21 5 -26 0 -32C-3 -37 6 -41 8 -35";
const eightTimes = (stroke: string) =>
  Array.from(
    { length: 8 },
    (_, i) =>
      `<path d="${ARM}" transform="rotate(${i * 45 + 22.5})" fill="none" stroke-linecap="round" ${stroke}/>`,
  ).join("");
const BADGE = `<circle r="50" fill="${INK}"/><circle r="47.4" fill="url(#silver)"/><circle r="41.6" fill="${INK}"/><circle r="40" fill="url(#enamel)"/>
${eightTimes(`stroke="${INK}" stroke-width="7.4"`)}${eightTimes('stroke="url(#silver)" stroke-width="4.4"')}${eightTimes('stroke="#dfe5f2" stroke-width="3.6"')}
<path d="M-19 0Q0 -17 19 0Q0 17 -19 0Z" fill="url(#silver)" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
<circle r="7.4" fill="#ff6bd0" stroke="${INK}" stroke-width="1.8"/><ellipse rx="2.3" ry="5.2" fill="${INK}"/><circle cx="-2.4" cy="-2.8" r="1.7" fill="#fff"/>
<path d="M-41 -19A45 45 0 0 1 -14 -42.6" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-opacity=".9"/>`;
const key = (turn: number, teeth: string) =>
  `<g transform="rotate(${turn})"><path d="M0 10V38" stroke="${INK}" stroke-width="6.4" stroke-linecap="round"/><path d="M0 ${teeth}" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><circle cy="12" r="6.4" fill="none" stroke="${INK}" stroke-width="6.4"/>
<path d="M0 18V38" stroke="url(#brass)" stroke-width="3" stroke-linecap="round"/><path d="M0 ${teeth}" stroke="#eeb544" stroke-width="2.8" stroke-linecap="round"/><path d="M0 18V38" stroke="#eeb544" stroke-width="2.8" stroke-linecap="round"/><circle cy="12" r="6.4" fill="none" stroke="#f4c55c" stroke-width="3"/></g>`;
const KEYS = `${key(38, "37H7M0 31H6")}${key(-30, "37H-7M0 32H-6")}${key(4, "38H8M0 32H6")}<circle r="9" fill="none" stroke="${INK}" stroke-width="5"/><circle r="9" fill="none" stroke="#d5dcea" stroke-width="2.2"/>`;

/** So many of the drawing's units to a cm, and pixels a unit. */
const FINE = 4.6,
  /** (The badge fills a whole picture once.) */
  DENSE = { badge: 7, keys: 4 } as const;
async function paint(
  name: keyof typeof DENSE,
  art: string,
  at: { x: number; y: number; w: number; h: number },
) {
  const { canvas } = await rasterize(name, DEFS + art, at, DENSE[name]);
  return {
    ...{ canvas, x: at.x / FINE, y: at.y / FINE },
    ...{ w: at.w / FINE, h: at.h / FINE },
  };
}
export async function paintStaffThings() {
  const [badge, keys] = await Promise.all([
    paint("badge", BADGE, { x: -52, y: -52, w: 104, h: 104 }),
    paint("keys", KEYS, { x: -34, y: -14, w: 68, h: 64 }),
  ]);
  return { badge, keys };
}
