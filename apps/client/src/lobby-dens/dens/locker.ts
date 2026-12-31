/**
 * Locker Room (free): modeled and lit in Blender (scripts/den-blender/locker,
 * docs/lobby-dens.md "Dens modeled in Blender"). Its pictures hold the still
 * room: a hung ceiling with an air duct and two pendant lamps, glazed tiles
 * with a gold stripe, a bank of ten steel lockers with one open (a cap and a
 * spray can on its shelf, sneakers and a ball at its foot), a play on the
 * whiteboard (dots, triangles and arrows, no letters), the hook rail, the
 * water cooler, the bench, and a cone, a ball and a kit bag by the wall; the
 * ribbed mat under the party.
 *
 * Here is what lives over them: the lamps hum, the open locker's gold door
 * swings, the jersey sways on its rail, the clock tells the player's time.
 * And the flat room that stands in until the pictures are in.
 */
import {
  GOLD,
  HOT,
  INK,
  K,
  PAPER,
  SKY,
  WIDE,
  X0,
  X1,
  Y0,
  Y1,
  clock,
  fallback,
  ground,
  moves,
  n,
  paintSlot,
  svg,
} from "../kit";
import room from "../modeled/locker.json";
import { clockHands, standsIn } from "../modeled/pieces";

const { pictures, lockers, lamps, mat } = room;
const slot = (name: keyof typeof pictures) => paintSlot(name, pictures[name]);

/** The floor's boards and the mat's sides run to this row (kit.ts X). */
const EYE_ROW = 369;
/** Half the mat's width at a row. */
const matHalf = (y: number) => (mat.rx * (y - EYE_ROW)) / (mat.y - EYE_ROW);
const MAT = `M${n(mat.x - matHalf(mat.far))} ${mat.far}H${n(mat.x + matHalf(mat.far))}L${n(mat.x + matHalf(mat.near))} ${mat.near}H${n(mat.x - matHalf(mat.near))}Z`;

/** A lamp's light, a little brighter and dimmer by turns: in the shade's
 * mouth and below it, never over the shade itself. */
const hum = (x: number, i: number) => {
  const rim = lamps.rim;
  return `<g ${moves("den-hum", -1.7 * i)}><ellipse cx="${x}" cy="${rim - 4}" rx="34" ry="9" fill="url(#den-glow)"/><path d="M${x - 34} ${rim}L${x - 130} 440H${x + 130}L${x + 34} ${rim}Z" fill="url(#den-beam)" opacity=".4"/></g>`;
};

/**
 * The room in flat color, shown for the moment before its pictures are in, or
 * where they can't load: the same walls, lockers and mat in the same places.
 */
function flatRoom() {
  const { left, wide, count, open, top, foot } = lockers;
  const door = (i: number) => {
    const x = left + i * wide;
    return i === open
      ? `<rect x="${x + 4}" y="${top + 4}" width="${wide - 8}" height="${foot - top - 6}" fill="${INK}"/><path d="M${x + 5} ${top + 4}L${x - 40} ${top - 8}V${foot + 2}L${x + 5} ${foot - 2}Z" fill="${GOLD}" ${K} stroke-width="4" stroke-linejoin="round"/><path d="M${x + 26} 262h44l12 24-12 6v68h-44v-68l-12-6Z" fill="${PAPER}" ${K} stroke-width="3" stroke-linejoin="round"/>`
      : `<rect class="w" x="${x + 4}" y="${top + 4}" width="${wide - 8}" height="${foot - top - 6}" ${K} stroke-width="3"/><path d="M${x + 28} ${top + 20}h40M${x + 28} ${top + 32}h40M${x + 28} ${top + 44}h40" ${K} stroke-opacity=".5" stroke-width="4"/>`;
  };
  const lamp = (x: number) =>
    `<path d="M${x} 40V104" ${K} stroke-width="3"/><path d="M${x - 40} 142Q${x - 38} 112 ${x} 108Q${x + 38} 112 ${x + 40} 142Z" class="wd" ${K} stroke-width="4" stroke-linejoin="round"/>`;
  const { x: cx, y: cy, r } = room.clock;
  return `<rect class="wh" ${WIDE} y="${Y0}" height="${70 - Y0}"/>
<rect fill="#c9d5d9" ${WIDE} y="70" height="296"/><path d="M${X0} 70H${X1}" ${K} stroke-width="4"/>
<rect class="w" ${WIDE} y="366" height="94"/><path d="M${X0} 366H${X1}" ${K} stroke-width="17"/><path d="M${X0} 366H${X1}" stroke="${GOLD}" stroke-width="12"/>
<rect class="wd" x="${left - 6}" y="${top - 14}" width="${count * wide + 12}" height="${464 - top + 14}" ${K} stroke-width="5"/>
${Array.from({ length: count }, (_, i) => door(i)).join("")}
<rect x="104" y="170" width="188" height="140" fill="#f3f6f6" ${K} stroke-width="6"/><rect class="wo" x="1330" y="172" width="180" height="16" ${K} stroke-width="3"/>
${lamps.at.map(lamp).join("")}${clock(cx, cy, r)}
<rect class="wh" ${WIDE} y="460" height="${Y1 - 460}"/><path d="M${X0} 460H${X1}" ${K} stroke-width="5"/>
<rect x="1478" y="362" width="60" height="100" fill="${PAPER}" ${K} stroke-width="4"/><rect x="1485" y="286" width="46" height="74" rx="10" fill="${SKY}" ${K} stroke-width="4"/><path class="wo" d="M1590 426H1914L1926 438H1578Z" ${K} stroke-width="4" stroke-linejoin="round"/><path d="M1640 438V500M1866 438V500" ${K} stroke-width="8"/>
<path d="M108 502h64l-8-8-18-64h-12l-18 64Z" fill="#ee7a35" ${K} stroke-width="4" stroke-linejoin="round"/><rect class="wd" x="-84" y="438" width="168" height="70" rx="30" ${K} stroke-width="4"/><circle cx="1950" cy="476" r="32" fill="${HOT}" ${K} stroke-width="4"/>
<path d="${MAT}" class="wd" ${K} stroke-width="5" stroke-linejoin="round"/>`;
}

export default function locker() {
  // Taken out once the wall's picture is there (paint-build.ts withPaint).
  return svg(
    `${fallback("wall", flatRoom())}
${slot("ceiling")}${slot("wall")}
${ground(`${slot("floor")}<path class="den-rug" d="${MAT}" fill="none"/>`)}
${standsIn(1476, 283, 64, 180)}${standsIn(1578, 387, 348, 116)}${standsIn(1917, 441, 67, 68)}${standsIn(110, 428, 60, 76)}${standsIn(-84, 409, 168, 101)}
${lamps.at.map(hum).join("")}${clockHands(room.clock.x, room.clock.y, room.clock.r)}
<g ${moves("den-sway-slow", -1.4)}>${slot("jersey")}</g><g ${moves("den-door")}>${slot("door")}</g>`,
    {
      w: "#6f93a8",
      wd: "#48647a",
      wh: "#dfe2de",
      wo: "#b98556",
      wo2: "#8a5c3a",
    },
  );
}
