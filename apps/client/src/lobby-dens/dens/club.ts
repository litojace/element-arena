/**
 * Clubhouse (free): a cozy morning den, modeled and lit in Blender
 * (scripts/den-blender/club, docs/lobby-dens.md "Dens modeled in Blender").
 * Its pictures hold the still room: a boarded ceiling on oak beams with two
 * enamel lamps, cream striped paper over an oak wainscot, the window on the
 * farm, the cork board, the shelf, and by the wall the arcade, the lamp, the
 * beanbag, a skateboard and a plant; the braided rug under the party.
 *
 * Here is what lives over them: the flags swing, the curtains stir, the cloud
 * drifts behind the sash, dust floats where the sun comes in, the clock tells
 * the player's time, the arcade blinks, the plant's leaves sway. And the flat
 * room that stands in until the pictures are in.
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
import room from "../modeled/club.json";
import { clockHands, standsIn } from "../modeled/pieces";

const { pictures, cord, flagAt, rug } = room;
const slot = (name: keyof typeof pictures) => paintSlot(name, pictures[name]);

/** The bunting's flags, in turn along the cord; each color is one picture. */
const FLAGS = ["paper", "red", "ink", "gold", "sky"] as const;
const FLAG_FILL = { paper: PAPER, red: HOT, ink: INK, gold: GOLD, sky: SKY };
const FLAG_COUNT = 11;
/** The row the cord hangs at (as scripts/den-blender/club/soft.py cord_at). */
function cordAt(x: number) {
  const t = (x - cord.x0) / (cord.x1 - cord.x0);
  return cord.y + 4 * cord.sag * t * (1 - t);
}
/** Each flag's place on the cord and its color. */
const flags = Array.from({ length: FLAG_COUNT }, (_, i) => {
  const x = cord.x0 + ((cord.x1 - cord.x0) * (i + 0.5)) / FLAG_COUNT;
  return { x, y: cordAt(x), color: FLAGS[i % FLAGS.length] };
});

const bunting = () =>
  flags
    .map(({ x, y, color }, i) => {
      const at = pictures.flag;
      const picture = paintSlot(`flag-${color}`, {
        ...at,
        x: n(at.x + x - flagAt),
        y: n(at.y + y - cordAt(flagAt)),
      });
      return `<g ${moves("den-sway", -i * 0.37)}>${picture}</g>`;
    })
    .join("");

/** Dust in the sun, between the window and its patch on the floor. */
const DUST = [
  [430, 330],
  [486, 392],
  [548, 356],
  [520, 446],
  [602, 424],
  [660, 474],
] as const;
const dust = () =>
  DUST.map(
    ([x, y], i) =>
      `<circle cx="${x}" cy="${y}" r="${2 + (i % 3) * 0.8}" fill="#fff6d8" ${moves("den-mote", -i * 1.3)}/>`,
  ).join("");

/** The arcade's own lights, on its modeled screen and coin door. */
const arcadeLights = () =>
  `<path d="M1604 317h2v-2h2v-4h2v4h2v2h2v5h-3v-2h-4v2h-3Z" fill="${GOLD}" ${moves("den-blink")}/>` +
  `<path d="M1597.2 399h3v8h-3ZM1612 399h3v8h-3Z" fill="${GOLD}" ${moves("den-blink", -0.8)}/>`;

/**
 * The room in flat color, shown for the moment before its pictures are in, or
 * where they can't load: the same walls, window and rug in the same places.
 */
function flatRoom() {
  const beams = [-3, -2, -1, 0, 1, 2, 3, 4]
    .map((i) => {
      const x = 660 + i * 280,
        out = (x - 800) * 2.4;
      return `<path class="wo" d="M${x - 14} 70h28L${n(828 + out)} ${Y0}H${n(772 + out)}Z" ${K} stroke-width="3"/>`;
    })
    .join("");
  const panels = Array.from(
    { length: 19 },
    (_, i) =>
      `<rect x="${-458 + i * 132}" y="368" width="118" height="54" fill="none" ${K} stroke-opacity=".3" stroke-width="2.5"/>`,
  ).join("");
  const pane = (x: number, y: number) =>
    `<rect x="${x}" y="${y}" width="122" height="74" fill="${SKY}" ${K} stroke-width="2.5"/>`;
  const curtain = (d: string) =>
    `<path d="${d}" fill="${HOT}" ${K} stroke-width="4" stroke-linejoin="round"/>`;
  return `<rect class="wh" ${WIDE} y="${Y0}" height="${70 - Y0}"/>${beams}
<rect class="w" ${WIDE} y="70" height="270"/><path d="M${X0} 70H${X1}" ${K} stroke-width="4"/>
<rect class="wd" ${WIDE} y="338" height="122"/>${panels}<path d="M${X0} 338H${X1}M${X0} 436H${X1}" ${K} stroke-width="4"/>
<rect class="wh" x="226" y="128" width="296" height="204" ${K} stroke-width="4"/>${pane(248, 148)}${pane(378, 148)}${pane(248, 230)}${pane(378, 230)}
<path d="M178 112H570" ${K} stroke-width="9"/><path d="M178 112H570" stroke="${GOLD}" stroke-width="5"/>
${curtain("M194 118H266Q276 250 303 350H196Z")}${curtain("M482 118H554L552 350H445Q472 250 482 118Z")}
<path d="M${cord.x0} ${cord.y}Q940 ${cord.y + 2 * cord.sag} ${cord.x1} ${cord.y}" fill="none" ${K} stroke-width="3"/>
${flags.map(({ x, y, color }) => `<path d="M${n(x - 22)} ${n(y)}h44l-22 47Z" fill="${FLAG_FILL[color]}" ${K} stroke-width="3" stroke-linejoin="round"/>`).join("")}
${clock(room.clock.x, room.clock.y, room.clock.r)}
<rect x="912" y="164" width="206" height="158" fill="#c99a62" ${K} stroke-width="6"/><rect class="wo2" x="1192" y="236" width="260" height="12" ${K} stroke-width="3"/>
<rect class="wo" ${WIDE} y="460" height="${Y1 - 460}"/><path d="M${X0} 460H${X1}" ${K} stroke-width="5"/>
<path d="M1534 244L1652 238 1660 466H1566V300Z" fill="#4a86a4" ${K} stroke-width="4" stroke-linejoin="round"/><path d="M1555 289H1627L1636 331H1563Z" fill="#22304f" ${K} stroke-width="3"/><path d="M1584 388h44v44h-44Z" class="wo2" ${K} stroke-width="3"/>
<ellipse cx="${rug.x}" cy="${rug.y}" rx="${rug.rx}" ry="${rug.ry}" fill="#c4614f" ${K} stroke-width="5"/><ellipse cx="${rug.x}" cy="${rug.y}" rx="${n(rug.rx * 0.9)}" ry="${n(rug.ry * 0.88)}" fill="#e8d3a6"/>`;
}

export default function club() {
  // Taken out once the wall's picture is there (paint-build.ts withPaint).
  return svg(
    `${fallback("wall", flatRoom())}
${slot("ceiling")}${slot("wall")}
${ground(`${slot("floor")}<ellipse class="den-rug" cx="${rug.x}" cy="${rug.y}" rx="${rug.rx}" ry="${rug.ry}" fill="none"/>`)}
${standsIn(-250, 368, 250, 130)}${standsIn(76, 210, 86, 280)}${standsIn(1520, 238, 140, 228)}${standsIn(1760, 330, 60, 132)}${standsIn(1840, 430, 118, 74)}
${clockHands(room.clock.x, room.clock.y, room.clock.r)}
<g ${moves("den-drift")}>${slot("cloud")}</g>${slot("window")}
<g ${moves("den-sway-slow")}>${slot("curtain-left")}</g><g ${moves("den-sway-slow", -2.1)}>${slot("curtain-right")}</g>
${bunting()}${dust()}${arcadeLights()}
<g ${moves("den-sway-slow den-from-foot", -1.3)}>${slot("leaves")}</g>`,
    {
      w: "#ecdfc3",
      wd: "#c4905d",
      wh: "#f6ecd9",
      wo: "#b57f52",
      wo2: "#7c4d32",
    },
  );
}
