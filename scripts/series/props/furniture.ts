/**
 * What the series adds to the Treehouse: a low table sawn from a stump, the
 * one lamp that hangs from the room's top beam, and a pole for wet coats.
 */
import { INK, K, thinInk } from "../../../apps/client/src/lobby-dens/kit";
import { BEAM_BOTTOM } from "../../../apps/client/src/lobby-dens/tree-roof/geometry";
import { paintProp } from "../engine/paint";

const DENSE = 7;
/** The table: its middle, its foot on the floor and its top. */
export const TABLE = { x: 600, foot: 612, top: 564, rx: 112, ry: 15 } as const;
/** The foot of the box on it. */
export const BOX_AT = { x: TABLE.x, y: TABLE.top + 4 } as const;
/** The room's own top beam. What hangs in the room hangs from under it. */
export const RAFTER = { foot: BEAM_BOTTOM } as const;
/** A round pole on two iron hooks under that beam, for wet coats: its middle
 *  line, how thick it is, and its hooks. */
export const POLE = {
  from: 596,
  to: 838,
  y: RAFTER.foot + 23,
  thick: 13,
  hooks: [622, 806],
} as const;
/** The lamp's hook and its bulb. */
export const LAMP = { x: 548, hook: RAFTER.foot, bulb: 214 } as const;

function tableArt() {
  const { x, foot, top, rx, ry } = TABLE;
  const side = `M${x - rx} ${top}C${x - rx + 4} ${top + 26} ${x - rx + 10} ${foot - 14} ${x - rx - 6} ${foot - 3}C${x - 70} ${foot + 9} ${x - 44} ${foot + 2} ${x - 30} ${foot + 9}C${x + 4} ${foot + 14} ${x + 34} ${foot + 3} ${x + 58} ${foot + 9}C${x + 82} ${foot + 8} ${x + 96} ${foot + 3} ${x + rx + 7} ${foot - 3}C${x + rx - 8} ${foot - 16} ${x + rx - 3} ${top + 26} ${x + rx} ${top}Z`;
  // The grain stops above the foot's wavy edge.
  const bark = Array.from({ length: 15 }, (_, i) => {
    const at = x - rx + 12 + i * ((rx * 2 - 24) / 14),
      lean = (at - x) * 0.05;
    return `M${at} ${top + 14 + (i % 3) * 3}c${lean - 2} 12 ${lean + 3} 20 ${lean} ${25 + (i % 4) * 3}`;
  }).join("");
  const rings = [0.86, 0.66, 0.46, 0.26, 0.1]
    .map(
      (k, i) =>
        `<ellipse cx="${x - 4 + i}" cy="${top}" rx="${rx * k}" ry="${ry * k}" fill="none" stroke="#a87540" stroke-width="${2.2 - i * 0.2}" stroke-opacity=".7"/>`,
    )
    .join("");
  return `<path d="${side}" fill="#7d5231" ${K} stroke-width="4" stroke-linejoin="round"/>
<path d="${bark}" fill="none" ${K} stroke-width="3" stroke-opacity=".5" stroke-linecap="round"/>
<path d="M${x - rx + 4} ${top + 4}C${x - 60} ${top + 26} ${x + 60} ${top + 26} ${x + rx - 4} ${top + 4}V${top + 14}C${x + 60} ${top + 34} ${x - 60} ${top + 34} ${x - rx + 4} ${top + 14}Z" fill="${INK}" opacity=".28"/>
<ellipse cx="${x}" cy="${top}" rx="${rx}" ry="${ry}" fill="#d9a566" ${K} stroke-width="4"/>${rings}
<path d="M${x + 20} ${top + 2}l74 5M${x - 30} ${top + 4}l-40 7" ${K} stroke-width="2" stroke-opacity=".35" stroke-linecap="round"/>`;
}

/** The lamp hangs down from (0, 0), its hook, so it can swing about it. */
function lampArt() {
  const drop = LAMP.bulb - LAMP.hook;
  return `<path d="M0 -6V${drop - 44}" fill="none" ${K} stroke-width="5"/><path d="M0 -6V${drop - 44}" fill="none" stroke="#c9a46a" stroke-width="2.4"/>
<path d="M-7 ${drop - 46}h14l3 12h-20Z" fill="#8a6a3c" ${K} stroke-width="3" stroke-linejoin="round"/>
<circle cx="0" cy="${drop - 6}" r="9" fill="#fff3bd" ${K} stroke-width="2.5"/>
<path d="M-10 ${drop - 34}C-20 ${drop - 30} -34 ${drop - 14} -38 ${drop - 2}Q0 ${drop + 9} 38 ${drop - 2}C34 ${drop - 14} 20 ${drop - 30} 10 ${drop - 34}Z" fill="#e3a53a" ${K} stroke-width="4" stroke-linejoin="round"/>
<path d="M-38 ${drop - 2}Q0 ${drop + 9} 38 ${drop - 2}Q0 ${drop - 9} -38 ${drop - 2}Z" fill="#fff0b8" ${K} stroke-width="3" stroke-linejoin="round"/>
<path d="M-12 ${drop - 28}C-20 ${drop - 22} -26 ${drop - 14} -28 ${drop - 8}" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="5" stroke-linecap="round"/>`;
}

/** The pole, its sawn end at the left, and the hooks it lies in. */
function poleArt() {
  const { from, to, y, thick, hooks } = POLE,
    r = thick / 2;
  const straps = hooks.map(
    (x) =>
      `<path d="M${x - 7} ${RAFTER.foot - 3}h14v4h-14Z" fill="#55504c" ${K} stroke-width="2.4" stroke-linejoin="round"/><path d="M${x} ${RAFTER.foot + 1}V${y - r}" ${K} stroke-width="7.5"/><path d="M${x} ${RAFTER.foot}V${y - r}" stroke="#6d6762" stroke-width="3.6"/>`,
  );
  const cradles = hooks.map(
    (x) =>
      `<path d="M${x} ${y - r - 1}C${x - 3.5} ${y - 2} ${x - 3.5} ${y + 3} ${x} ${y + r + 1}" fill="none" ${K} stroke-width="7.5" stroke-linecap="round"/><path d="M${x} ${y - r - 1}C${x - 3.5} ${y - 2} ${x - 3.5} ${y + 3} ${x} ${y + r + 1}" fill="none" stroke="#6d6762" stroke-width="3.6" stroke-linecap="round"/>`,
  );
  const grain = [0.12, 0.31, 0.52, 0.7, 0.88]
    .map((k, i) => {
      const x = from + (to - from) * k;
      return `M${x} ${y - 1 + (i % 3)}q16 ${i % 2 ? -1.6 : 1.4} 30 0`;
    })
    .join("");
  return `${straps.join("")}<path d="M${from} ${y - r}H${to}V${y + r}H${from}Z" fill="#a9743f" ${K} stroke-width="4" stroke-linejoin="round"/><path d="M${from} ${y - r + 2}H${to}v2.4H${from}Z" fill="#d9a566" opacity=".7"/><path d="M${from} ${y + r - 4.4}H${to}v3H${from}Z" fill="${INK}" opacity=".26"/><path d="${grain}" fill="none" ${K} stroke-width="1.6" stroke-opacity=".4" stroke-linecap="round"/><ellipse cx="${from}" cy="${y}" rx="3.4" ry="${r}" fill="#dcae70" ${K} stroke-width="3.4"/>${cradles.join("")}`;
}

export async function paintFurniture() {
  const [table, lamp, pole] = await Promise.all([
    paintProp("table", thinInk(tableArt()), DENSE),
    paintProp("lamp", thinInk(lampArt()), DENSE),
    paintProp("pole", thinInk(poleArt()), DENSE),
  ]);
  return { table, lamp, pole };
}
