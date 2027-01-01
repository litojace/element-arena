/**
 * Dojo (level 8): modeled and lit in Blender (scripts/den-blender/dojo,
 * docs/lobby-dens.md "Dens modeled in Blender"). Its pictures hold the still
 * hall: a coffered cedar ceiling, a lintel with brass covers, a transom of
 * carved waves over paper screens between dark posts, an alcove with a
 * hanging scroll and a vase of cherry, one screen slid open on a garden with
 * a stone lantern, a sparrow on its roof, a cherry in blossom and the far
 * peak; by the wall a rack of wooden swords, two staffs, a chest with a
 * folded jacket and a daruma, a paper lamp, a bonsai, a great drum and tea
 * for two; rush mats, and the training mat under the party.
 *
 * Here is what lives over them: the red lanterns sway and glow, the wind
 * chime stirs, the paper brightens as if the sun moved behind it, incense
 * and tea steam curl up, petals fall. And the flat hall that stands in until
 * the pictures are in.
 */
import {
  GOLD,
  HOT,
  K,
  PAPER,
  SKY,
  WIDE,
  X0,
  X1,
  Y0,
  Y1,
  fallback,
  ground,
  moves,
  paintSlot,
  svg,
} from "../kit";
import room from "../modeled/dojo.json";
import { fallenPetals, fallingPetals } from "../modeled/dojo-petals";
import { matOutline, standsIn } from "../modeled/pieces";

const {
  pictures,
  lanterns,
  bays,
  garden,
  alcove,
  scroll,
  andon,
  incense,
  tea,
  mat,
} = room;
const MAT = matOutline(mat);
const slot = (name: keyof typeof pictures) => paintSlot(name, pictures[name]);

/** Each lantern is the one picture, moved along the lintel; the light it
 * gives lies behind it. */
const LANTERN_SHOWN = lanterns[1]!;
const LANTERN_MIDDLE = 240;
const hangingLanterns = () =>
  lanterns
    .map((x, i) => {
      const delay = -i * 0.8;
      const place = pictures.lantern;
      return `<circle ${moves("den-glow", delay)} cx="${x}" cy="${LANTERN_MIDDLE}" r="82" fill="url(#den-glow)" opacity=".7"/><g ${moves("den-sway", delay)}>${paintSlot("lantern", { ...place, x: place.x + x - LANTERN_SHOWN })}</g>`;
    })
    .join("");

/** The paper that nothing stands before, as the sun moves behind it: across,
 * how wide. */
const BRIGHT_PAPER = [
  [284, 252],
  [1203, 113],
  [1342, 108],
] as const;
const paperLight = () =>
  BRIGHT_PAPER.map(
    ([x, w], i) =>
      `<rect ${moves("den-glow", -i * 1.3)} x="${x}" y="194" width="${w}" height="202" fill="url(#den-glow)" opacity=".45"/>`,
  ).join("");

const curl = (d: string, width: number, strong: number) =>
  `<path d="${d}" fill="none" stroke="#fff" stroke-width="${width}" stroke-linecap="round" opacity="${strong}"/>`;
const smoke = () =>
  incense
    .map(
      ({ x, y }, i) =>
        `<g ${moves("den-smoke", -i * 2.2)}>${curl(`M${x} ${y - 4}c${i ? 8 : -8}-11 ${i ? -5 : 6}-17 ${i ? 2 : -2}-28s${i ? -6 : 8}-19 ${i ? 2 : 0}-30`, 3.4 - i * 0.6, 0.6)}</g>`,
    )
    .join("");
const steam = () =>
  tea
    .map(
      ({ x, y }, i) =>
        `<g ${moves("den-steam", -i * 1.3)}>${curl(`M${x} ${y - 5}c-5-7 5-11 0-18`, 2.6, 0.7)}</g>`,
    )
    .join("");

/** The scroll: on the room's axis, its ring high enough to show over a lone
 * champion's ears. */
function hangingScroll() {
  const { x, w, y0, y1, ring } = scroll;
  return `<rect x="${x - w / 2}" y="${y0}" width="${w}" height="${y1 - y0}" fill="${GOLD}" ${K} stroke-width="3"/><rect x="${x - w / 2 + 13}" y="${y0 + 10}" width="${w - 26}" height="${y1 - y0 - 34}" fill="${PAPER}"/><circle cx="${x}" cy="${ring.y}" r="${ring.r}" fill="none" ${K} stroke-width="7"/>`;
}

/**
 * The hall in flat color, shown for the moment before its pictures are in, or
 * where they can't load: the same posts, screens, alcove and mat in the same
 * places.
 */
function flatHall() {
  const posts = bays
    .map(
      (u) =>
        `<rect class="wo2" x="${u - 14}" y="112" width="28" height="348" ${K} stroke-width="3"/>`,
    )
    .join("");
  const cells = Array.from(
    { length: 41 },
    (_, i) => `M${X0 + i * 60} 194V396`,
  ).join("");
  const { x0, x1, y0, y1 } = alcove;
  return `<rect ${WIDE} y="${Y0}" height="${112 - Y0}" class="wo2"/><rect ${WIDE} y="112" height="28" class="wo" ${K} stroke-width="3"/>
<rect ${WIDE} y="140" height="320" class="w"/><path d="${cells}M${X0} 244H${X1}M${X0} 294H${X1}M${X0} 344H${X1}" stroke="var(--den-wo)" stroke-width="4"/><rect ${WIDE} y="396" height="64" class="wo"/>
<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" fill="#d9c394"/><rect x="${x0 - 6}" y="${y1}" width="${x1 - x0 + 12}" height="36" fill="#3b231c"/>
${hangingScroll()}
<rect x="${garden.x0}" y="${garden.y0}" width="${garden.x1 - garden.x0}" height="${garden.y1 - garden.y0}" fill="${SKY}"/><rect x="${garden.x0}" y="380" width="${garden.x1 - garden.x0}" height="66" fill="#8fbd6a"/><circle cx="${garden.x1 - 26}" cy="290" r="44" fill="#f4b3c8"/>
${posts}<rect ${WIDE} y="460" height="${Y1 - 460}" fill="#c4bd89"/><path d="M${X0} 460H${X1}" ${K} stroke-width="4"/>
<rect class="wo2" x="-56" y="324" width="236" height="154" ${K} stroke-width="4"/><circle cx="1820" cy="380" r="74" fill="${HOT}" ${K} stroke-width="4"/><rect x="1454" y="340" width="88" height="146" fill="#fff0c8" ${K} stroke-width="4"/>
<path d="${MAT}" fill="#dfd99f" stroke="#3b4c80" stroke-width="20" stroke-linejoin="round"/>`;
}

export default function dojo() {
  // Taken out once the wall's picture is there (paint-build.ts withPaint).
  return svg(
    `${fallback("wall", flatHall())}
${slot("ceiling")}${slot("wall")}${paperLight()}
${ground(`${slot("floor")}<path class="den-rug" d="${MAT}" fill="none"/>${fallenPetals()}`)}
${standsIn(-392, 186, 316, 296)}${standsIn(-70, 312, 250, 168)}${standsIn(4, 482, 116, 22)}${standsIn(1441, 318, 116, 169)}${standsIn(1557, 296, 176, 190)}${standsIn(1702, 294, 220, 198)}${standsIn(1826, 422, 174, 82)}
<g ${moves("den-sway", -0.9)}>${slot("chime")}</g>${hangingLanterns()}
<circle ${moves("den-glow", -0.7)} cx="${andon.x}" cy="${andon.y}" r="84" fill="url(#den-glow)"/>${smoke()}${steam()}${fallingPetals()}`,
    {
      w: "#f4e9d2",
      wd: "#6a432b",
      wh: "#fbf6e8",
      wo: "#a87449",
      wo2: "#6d452c",
    },
  );
}
