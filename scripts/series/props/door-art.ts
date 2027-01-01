/**
 * The front door's drawings, flat: its two faces, its free edge, the grip of
 * its fixed knob, and the brass bar that latches it from inside.
 * props/door.ts hangs them on the turning door.
 */
import { K, thinInk } from "../../../apps/client/src/lobby-dens/kit";
import { paintProp } from "../engine/paint";

/** Heavy planks: about 6 cm of a door a little over 2 m high. */
export const DOOR_SIZE = { wide: 232, high: 312, thick: 12 } as const;
/** The knob's middle on a face, from the hinges and from the top. */
export const KNOB_ON = { along: 206, down: 204 } as const;
/** The bar that keeps the door shut: the pin it swings on, on the inner
 *  face, and from there how far it reaches each way; its end lies in a keeper
 *  on the frame. */
export const LATCH = {
  ...{ along: 176, down: 150 },
  ...{ back: 9, reach: 72, half: 5 },
} as const;
/** The keeper on the frame, from the hinges and from the door's top: a plate,
 *  and a lip in front that the bar must rise over. */
export const KEEPER = { along: 243, down: LATCH.down, wide: 13 } as const;
/** Where the iron straps are, from the top, and how high they are. */
export const STRAPS = { down: [34, 254], high: 17 } as const;

const { wide, high, thick } = DOOR_SIZE;
const WOOD = ["#a9774a", "#9c6c42", "#b07f50", "#a27247"];
const IRON = "#5b3a24";

function boards(tones: number) {
  const w = wide / 4;
  return Array.from({ length: 4 }, (_, i) => {
    const x = w * i,
      mid = x + w / 2,
      sway = i % 2 ? 1 : -1;
    const knot = i === 1 || i === 2;
    const at = i === 1 ? 112 : 206;
    return `<rect x="${x}" y="0" width="${w}" height="${high}" fill="${WOOD[(i + tones) % 4]}" ${K} stroke-width="3"/>
<path d="M${x + 3} 3V${high - 3}" stroke="#fff" stroke-opacity=".2" stroke-width="2.4"/>
<path d="M${x + w - 3} 3V${high - 3}" ${K} stroke-opacity=".16" stroke-width="5"/>
<path d="M${mid - 14 * sway} 12c${5 * sway} 80 ${-5 * sway} 170 ${2 * sway} 288M${mid + 13 * sway} 40c${-5 * sway} 60 ${4 * sway} 130 ${-1 * sway} 246M${mid + 2} 6c4 30-3 48 1 74" fill="none" ${K} stroke-width="1.8" stroke-opacity=".3"/>
${knot ? `<ellipse cx="${mid}" cy="${at}" rx="4.4" ry="7.4" fill="#6b4527" ${K} stroke-width="2"/><path d="M${mid - 9} ${at - 15}c-5 10-5 20 0 31M${mid + 9} ${at - 15}c5 10 5 20 0 31" fill="none" ${K} stroke-width="1.7" stroke-opacity=".38"/>` : ""}`;
  }).join("");
}
const rivets = (from: number, to: number, y: number) =>
  Array.from({ length: Math.floor((to - from) / 54) + 1 }, (_, i) => {
    const x = from + i * 54;
    return `<circle cx="${x}" cy="${y}" r="3.2" fill="#a99a80" ${K} stroke-width="1.8"/><circle cx="${x - 1}" cy="${y - 1}" r="1" fill="#fff" opacity=".65"/>`;
  }).join("");
/** A strap from `from` to the free edge; one that ends on the wood is
 *  pointed there. */
function strap(down: number, from: number) {
  const { high: h } = STRAPS,
    foot = down + h,
    end = from
      ? `M${from} ${down}l-9 ${h / 2}l9 ${h / 2}`
      : `M0 ${down}V${foot}`;
  return `<path d="${end}H${wide}V${down}Z" fill="${IRON}" ${K} stroke-width="3" stroke-linejoin="round"/>
<path d="M${from + 2} ${down + 2.6}H${wide}" stroke="#fff" stroke-opacity=".26" stroke-width="1.8"/>
<path d="M${from} ${foot + 2.4}H${wide}" ${K} stroke-opacity=".22" stroke-width="4"/>${rivets(from + 14, wide - 8, down + h / 2)}`;
}
/** The knob's plate, its middle `x` from the drawing's left side. */
function plate(x: number = KNOB_ON.along) {
  const y = KNOB_ON.down;
  return `<rect x="${x - 12}" y="${y - 15}" width="26" height="36" rx="8" fill="#1b0f08" opacity=".3"/><rect x="${x - 13}" y="${y - 18}" width="26" height="36" rx="8" fill="#8a6a35" ${K} stroke-width="3"/><path d="M${x - 9} ${y - 11}V${y + 10}" stroke="#fff" stroke-opacity=".3" stroke-width="2"/>`;
}
/** What the latch's pin goes through. */
function latchPlate() {
  const { along: x, down: y } = LATCH;
  return `<rect x="${x - 10}" y="${y - 15}" width="22" height="33" rx="5" fill="#1b0f08" opacity=".3"/><rect x="${x - 11}" y="${y - 17}" width="22" height="33" rx="5" fill="#77592a" ${K} stroke-width="2.6"/>${[-12, 11].map((d) => `<circle cx="${x}" cy="${y + d}" r="1.8" fill="#4d3818" ${K} stroke-width="1.2"/>`).join("")}`;
}
const inside = `${boards(1)}${STRAPS.down.map((d) => strap(d, 0)).join("")}${latchPlate()}${plate()}`;
const outside = `${boards(3)}${STRAPS.down.map((d) => strap(d, 150)).join("")}${plate()}`;

/** Its free edge, from the inner face to the outer one: the long grain of a
 *  sawn plank, both corners planed off, iron bent round it. */
function edge() {
  const iron = STRAPS.down
    .map(
      (d) =>
        `<path d="M0 ${d}H${thick}V${d + STRAPS.high}H0Z" fill="#6b4a31" ${K} stroke-width="2.4"/><path d="M1 ${d + 2.2}H${thick - 1}" stroke="#fff" stroke-opacity=".4" stroke-width="1.6"/><path d="M0 ${d + STRAPS.high + 1.8}H${thick}" ${K} stroke-opacity=".3" stroke-width="3"/>`,
    )
    .join("");
  return `<rect x="0" y="0" width="${thick}" height="${high}" fill="#c79460"/>
<path d="M3.4 0c.9 70-.8 150 .3 ${high}M6 0c-1 90 1.2 190-.2 ${high}M8.4 30c.8 60-.6 160 .2 250" fill="none" stroke="#7a4d2b" stroke-width=".9" stroke-opacity=".75"/>
<path d="M5 118c1.6 5 1.6 9 0 14M7 230c-1.4 5-1.4 10 0 15" fill="none" stroke="#7a4d2b" stroke-width="1" stroke-opacity=".8"/>
<rect x="0" y="0" width="1.7" height="${high}" fill="#f0c48c"/><rect x="${thick - 1.5}" y="0" width="1.5" height="${high}" fill="#8f623a"/>
${iron}`;
}
/** The bar from in front, about its pin: worn brass, with a thumb's rest. */
const bar = `<path d="M${-LATCH.back} 0C${-LATCH.back} ${-LATCH.half - 2} ${-LATCH.back + 4} ${-LATCH.half - 2} 0 ${-LATCH.half - 1.6}C5 ${-LATCH.half - 1} 8 ${-LATCH.half} 14 ${-LATCH.half}H${LATCH.reach - 4}Q${LATCH.reach} ${-LATCH.half} ${LATCH.reach} 0T${LATCH.reach - 4} ${LATCH.half}H14C8 ${LATCH.half} 5 ${LATCH.half + 1} 0 ${LATCH.half + 1.6}C${-LATCH.back + 4} ${LATCH.half + 2} ${-LATCH.back} ${LATCH.half + 2} ${-LATCH.back} 0Z" fill="#d6a850" ${K} stroke-width="2.6" stroke-linejoin="round"/><path d="M12 -2.4H${LATCH.reach - 5}" stroke="#fff3cf" stroke-opacity=".85" stroke-width="2" stroke-linecap="round"/><path d="M13 2.9H${LATCH.reach - 5}" stroke="#7a5624" stroke-opacity=".7" stroke-width="2" stroke-linecap="round"/><path d="M27 -1.2l5 1.6M46 .9l7 -1.1M58 1.6l4 .4" stroke="#7a5624" stroke-opacity=".55" stroke-width="1.1" stroke-linecap="round"/><circle r="3.5" fill="#8a672f" ${K} stroke-width="1.8"/><path d="M-2.2 -1.4L2.2 1.4" ${K} stroke-width="1.3"/>`;
/** The keeper about the bar's middle, its plate and the lip in front. */
const keeperPlate = `<rect x="${-KEEPER.wide / 2 + 1.5}" y="-15" width="${KEEPER.wide}" height="36" rx="3" fill="#1b0f08" opacity=".3"/><rect x="${-KEEPER.wide / 2}" y="-17" width="${KEEPER.wide}" height="36" rx="3" fill="#8a6a35" ${K} stroke-width="2.4"/><circle cy="-11.6" r="1.7" fill="#4d3818"/><circle cy="14.6" r="1.7" fill="#4d3818"/>`;
const keeperLip = `<path d="M${-KEEPER.wide / 2 - 1} ${LATCH.half + 5.4}V-.4Q${-KEEPER.wide / 2 - 1} -2.6 ${-KEEPER.wide / 2 + 1.4} -2.6H${KEEPER.wide / 2 - 1.4}Q${KEEPER.wide / 2 + 1} -2.6 ${KEEPER.wide / 2 + 1} -.4V${LATCH.half + 5.4}Z" fill="#c1964a" ${K} stroke-width="2.4" stroke-linejoin="round"/><path d="M${-KEEPER.wide / 2 + 1.6} .2V${LATCH.half + 3}" stroke="#fff3cf" stroke-opacity=".7" stroke-width="1.8" stroke-linecap="round"/>`;
/** The grip from in front, about its own middle. */
const grip = `<path d="M-15 0C-15 -8.4 -7 -8.6 0 -8.6S15 -8.4 15 0S7 8.6 0 8.6S-15 8.4 -15 0Z" fill="#e0b45c" ${K} stroke-width="3"/><path d="M-11 -2.6C-9 -6 -3 -6 3 -5.8" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="3" stroke-linecap="round"/><path d="M-11 3.6C-6 6.6 6 6.6 11 3.4" fill="none" ${K} stroke-width="1.8" stroke-opacity=".4" stroke-linecap="round"/>`;

/** The knob on its plate by daylight, from the road: the eye is to the right
 *  and over it, so the grip stands out to the left and down; the sun is on the
 *  left, so its shade falls to the right and down. */
function knobByDay(x: number) {
  const y = KNOB_ON.down,
    out = { x: x - 3, y: y + 3 };
  const neck = `M${x} ${y}L${out.x} ${out.y}`;
  return `${plate(x)}<ellipse cx="${x + 5}" cy="${y + 10}" rx="15" ry="7.5" fill="#1b0f08" opacity=".34"/>
<circle cx="${x}" cy="${y}" r="9.6" fill="#a87d38" ${K} stroke-width="2.2"/><path d="${neck}" ${K} stroke-width="13" stroke-linecap="round"/><path d="${neck}" stroke="#8a672f" stroke-width="9" stroke-linecap="round"/>
<g transform="translate(${out.x} ${out.y})">${grip}</g>`;
}
/** The shut door from the road. From there its hinges are on the right, so
 *  the knob is as far from the left side as it is from the free edge within. */
export const KNOB_FROM_ROAD = wide - KNOB_ON.along;
export const fromRoad = `${boards(3)}${STRAPS.down.map((d) => strap(d, 150)).join("")}${knobByDay(KNOB_FROM_ROAD)}`;
export const paintDoorFromRoad = () =>
  paintProp("door from the road", thinInk(fromRoad), 5);

export async function paintDoor() {
  const [inner, outer, side, knob, latch, keeper, lip] = await Promise.all([
    paintProp("door inside", thinInk(inside), 6),
    paintProp("door outside", thinInk(outside), 5),
    paintProp("door edge", thinInk(edge()), 10),
    paintProp("door knob", thinInk(grip), 14),
    paintProp("door latch", thinInk(bar), 14),
    paintProp("latch keeper", thinInk(keeperPlate), 14),
    paintProp("keeper lip", thinInk(keeperLip), 14),
  ]);
  return { inner, outer, side, knob, latch, keeper, lip };
}
export type DoorArt = Awaited<ReturnType<typeof paintDoor>>;
