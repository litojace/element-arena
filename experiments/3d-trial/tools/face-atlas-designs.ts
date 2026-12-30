// The faces of the four Voltkits to choose from: 512 px cells, laid out as the
// page reads a face (right eyes, left eyes, mouths). Only the chosen one,
// Anime, has every mood; the others hold the open eye and the smile in every column.
//   npx tsx experiments/3d-trial/tools/face-atlas-designs.ts
import * as flat from "./faces/flat";
import * as anime from "./faces/anime";
import { lip, open, shades, spark } from "./faces/pen";
import { type Box, cell, ROUND, sheet } from "./faces/sheet";

/** Plush: a bead of dark glass, blue deep inside, the window's light on its shoulder. */
function bead() {
  return `<defs><radialGradient id="g" cx=".5" cy=".7" r=".62"><stop offset="0" stop-color="#4fd6f2"/><stop offset=".32" stop-color="#1c82ad"/><stop offset=".68" stop-color="#143454"/><stop offset="1" stop-color="#0c1428"/></radialGradient>
    <radialGradient id="t" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#bff3ff" stop-opacity="0"/></radialGradient></defs>
  <circle r="104" fill="#3a2012"/><circle r="93" fill="#0c1428"/><circle r="89" fill="url(#g)"/>
  <ellipse cy="8" rx="34" ry="38" fill="#0a1020"/>
  <path d="M-62 38Q0 92 62 38Q44 78 0 80Q-44 78 -62 38Z" fill="#d6fcff" opacity=".55"/>
  <ellipse cx="-26" cy="-34" rx="34" ry="30" fill="url(#t)" opacity=".5"/>
  ${spark(-28, -32, 1.05)}${spark(24, -48, 0.4)}<circle cx="34" cy="34" r="10" fill="#fff" opacity=".95"/>`;
}

/** Little pilot: the 2D eye grown bolder; on one side the grin pushes the cheek up under it. */
function pilot(side: 1 | -1) {
  const id = side > 0 ? "r" : "l",
    sly = side > 0,
    top = "M-94 0C-94 -54 -54 -94 0 -94C54 -94 94 -54 94 0",
    gap =
      top +
      (sly
        ? "C94 42 62 68 0 68C-62 68 -94 42 -94 0Z"
        : "C94 54 54 94 0 94C-54 94 -94 54 -94 0Z");
  return `<defs>${shades(`p${id}`, [
    [0.1, "#0f5b80"],
    [0.5, "#22a6cf"],
    [1, "#a5f6ff"],
  ])}<clipPath id="k${id}"><path d="${gap}"/></clipPath></defs>
  <g clip-path="url(#k${id})"><circle r="100" fill="#1b1636"/>
    <ellipse cy="12" rx="79" ry="78" fill="url(#p${id})"/><ellipse cy="6" rx="43" ry="47" fill="#1b1636"/>
    <ellipse cy="${sly ? 56 : 72}" rx="42" ry="12" fill="#dcfdff" opacity=".65"/>
    ${spark(-28, -24, 1.15)}${spark(26, -42, 0.46)}<circle cx="34" cy="32" r="11" fill="#fff"/></g>
  <path d="${gap}" fill="none" stroke="#64431b" stroke-width="9"/>
  <path d="${top}C88 -46 50 -80 0 -80C-50 -80 -88 -46 -94 0Z" fill="#4a2f14" stroke="#4a2f14" stroke-width="8" stroke-linejoin="round"/>`;
}

const MOUTHS = {
  plush: `${lip("M0 -96V-58", 9)}${lip("M-78 -70Q-44 -30 0 -58Q44 -30 78 -70", 9)}${open("M-42 -40Q0 -54 42 -40Q42 32 0 36Q-42 32 -42 -40Z", `<ellipse cy="18" rx="32" ry="24" fill="#f98795"/>`)}`,
  // One corner climbs the cheek; a flat row of small teeth with round corners.
  pilot: `${open("M-66 -26Q-20 -34 30 -56Q58 -68 78 -86Q88 -20 50 14Q14 42 -24 22Q-54 6 -66 -26Z", `<path d="M-80 -34Q20 -44 84 -98L80 -52Q30 -8 -70 -6Z" fill="#fffaf0"/><ellipse cx="22" cy="30" rx="42" ry="22" fill="#ff8c9b"/>`)}${lip("M70 -96Q84 -92 92 -78", 8)}`,
};
const SIZE = 512;
/** One drawing for all four columns, or a drawing for each cell. */
type Row = [string | string[], Box];
const face = (name: string, right: Row, left: Row, mouth: Row) =>
  sheet(
    `design_${name}-face.png`,
    [right, left, mouth].flatMap(([d, box]) =>
      (typeof d === "string" ? Array<string>(4).fill(d) : d).map((one) =>
        cell(one, box, SIZE),
      ),
    ),
    SIZE,
  );

const flatEye: Row = [flat.EYES[0]!, [79, 93, 12.55, 14.27]];
await face("mochi", flatEye, flatEye, [flat.MOUTHS[0]!, flat.MOUTH_BOX]);
await face(
  "anime",
  [anime.eyes(1), ROUND],
  [anime.eyes(-1), ROUND],
  [anime.MOUTHS, ROUND],
);
await face("plush", [bead(), ROUND], [bead(), ROUND], [MOUTHS.plush, ROUND]);
await face(
  "pilot",
  [pilot(1), ROUND],
  [pilot(-1), ROUND],
  [MOUTHS.pilot, ROUND],
);
