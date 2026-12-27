/**
 * What the series adds to the Treehouse: a low table sawn from a stump, a
 * rafter across the room and the one lamp that hangs from it.
 */
import { INK, K, thinInk } from "../../../apps/client/src/lobby-dens/kit";
import { paintProp } from "../engine/paint";

const DENSE = 7;
/** The table: its middle, its foot on the floor and its top. */
export const TABLE = { x: 600, foot: 612, top: 564, rx: 112, ry: 15 } as const;
/** The rafter's underside: what hangs in the room hangs from here. */
export const RAFTER = { y: -16, h: 40, foot: 24 } as const;
/** The lamp's hook and its bulb. */
export const LAMP = { x: 548, hook: RAFTER.foot, bulb: 214 } as const;

function tableArt() {
  const { x, foot, top, rx, ry } = TABLE;
  const side = `M${x - rx} ${top}C${x - rx + 4} ${top + 26} ${x - rx + 10} ${foot - 14} ${x - rx - 6} ${foot - 3}C${x - 70} ${foot + 9} ${x - 44} ${foot + 2} ${x - 30} ${foot + 9}C${x + 4} ${foot + 14} ${x + 34} ${foot + 3} ${x + 58} ${foot + 9}C${x + 82} ${foot + 8} ${x + 96} ${foot + 3} ${x + rx + 7} ${foot - 3}C${x + rx - 8} ${foot - 16} ${x + rx - 3} ${top + 26} ${x + rx} ${top}Z`;
  const bark = Array.from({ length: 15 }, (_, i) => {
    const at = x - rx + 12 + i * ((rx * 2 - 24) / 14),
      lean = (at - x) * 0.05;
    return `M${at} ${top + 14 + (i % 3) * 4}c${lean - 2} 12 ${lean + 3} 22 ${lean} ${30 + (i % 4) * 3}`;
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
<path d="M${x - 96} ${foot - 4}c-4-9 6-15 14-10 6-6 16-2 14 6 3 5-2 9-8 9h-14c-3 0-6-2-6-5Z" fill="#6fae5a" ${K} stroke-width="2.5"/>
<ellipse cx="${x}" cy="${top}" rx="${rx}" ry="${ry}" fill="#d9a566" ${K} stroke-width="4"/>${rings}
<path d="M${x + 20} ${top + 2}l74 5M${x - 30} ${top + 4}l-40 7" ${K} stroke-width="2" stroke-opacity=".35" stroke-linecap="round"/>`;
}

function rafterArt() {
  const { y, h, foot } = RAFTER;
  const from = 200,
    wide = 840;
  return `<rect x="${from}" y="${y}" width="${wide}" height="${h}" fill="#5f3c22" ${K} stroke-width="5"/>
<path d="M${from} ${y + 7}H${from + wide}" stroke="#fff" stroke-opacity=".16" stroke-width="4"/>
<path d="M${from} ${foot - 6}H${from + wide}" ${K} stroke-opacity=".28" stroke-width="10"/>
<path d="M${from} ${y + 16}c120 5 230-4 350 1s240 5 490-2M${from} ${y + 26}c90-4 260 4 380 0s210-5 460 1" fill="none" ${K} stroke-width="2.5" stroke-opacity=".4"/>
<path d="M700 ${y + 20}a10 6 0 1 0 20 0a10 6 0 1 0-20 0M430 ${y + 18}a8 5 0 1 0 16 0a8 5 0 1 0-16 0" fill="none" ${K} stroke-width="2.5" stroke-opacity=".5"/>`;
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

export async function paintFurniture() {
  const [table, rafter, lamp] = await Promise.all([
    paintProp("table", thinInk(tableArt()), DENSE),
    paintProp("rafter", thinInk(rafterArt()), 4),
    paintProp("lamp", thinInk(lampArt()), DENSE),
  ]);
  return { table, rafter, lamp };
}
