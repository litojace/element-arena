// The faces of the four Voltkits to choose from: 512 px cells, laid out as the
// page reads a face (right eyes, left eyes, mouths). Only the open eye and the
// smile are drawn until one is chosen; every column holds them.
//   npx tsx experiments/3d-trial/tools/face-atlas-designs.ts
import * as flat from "./faces/flat";
import { type Box, cell, ROUND, sheet } from "./faces/sheet";

const SPARK = "M0 -36Q6 -7 30 0Q6 7 0 36Q-6 7 -30 0Q-6 -7 0 -36Z";
const spark = (x: number, y: number, k: number) =>
  `<path transform="translate(${x} ${y}) scale(${k})" d="${SPARK}" fill="#fff"/>`;
const shades = (id: string, stops: [number, string][]) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops.map(([at, c]) => `<stop offset="${at}" stop-color="${c}"/>`).join("")}</linearGradient>`;
const turned = (side: number, inner: string) =>
  `<g transform="scale(${side} 1)">${inner}</g>`;

/** Anime: a big soft iris, white only at its sides, a thick rounded upper lash. */
function anime(side: 1 | -1) {
  const id = side > 0 ? "r" : "l",
    open = "M-84 10C-86 -44 -48 -80 2 -80C52 -80 86 -44 84 8C82 58 46 90 0 90C-48 90 -82 60 -84 10Z";
  const rays = Array.from({ length: 26 }, (_, i) => {
    const a = Math.PI * (0.04 + (0.92 * i) / 25),
      long = i % 2 ? 60 : 53;
    return `<path d="M${Math.cos(a) * 33} ${6 + Math.sin(a) * 38}L${Math.cos(a) * long} ${6 + Math.sin(a) * long * 1.12}" stroke="#dbfdff" stroke-width="${i % 3 ? 2 : 3.4}" opacity=".5" stroke-linecap="round"/>`;
  }).join("");
  return `<defs>${shades(`i${id}`, [[0.05, "#0d4468"], [0.45, "#1d96c6"], [0.78, "#58dcf5"], [1, "#b4fbff"]])}${shades(`w${id}`, [[0.1, "#c3c6e4"], [0.5, "#f7f7fd"], [1, "#fff"]])}
    <clipPath id="c${id}"><path d="${open}"/></clipPath></defs>
  ${turned(side, `<path d="${open}" fill="url(#w${id})"/>`)}
  <g clip-path="url(#c${id})">${turned(side, `<g transform="translate(-5 2)"><ellipse cy="6" rx="73" ry="82" fill="#0a2f4a"/><ellipse cy="7" rx="66" ry="75" fill="url(#i${id})"/>${rays}<ellipse cy="4" rx="31" ry="38" fill="#0a1c33"/><ellipse cy="60" rx="36" ry="13" fill="#eaffff" opacity=".65"/></g>
    <path d="M-100 -90H100V-32Q52 -56 0 -52Q-52 -50 -100 -10Z" fill="#251a4a" opacity=".3"/>`)}</g>
  ${turned(side, `<path d="${open}" fill="none" stroke="#6b3a22" stroke-width="5" opacity=".75"/>
    <path d="M-94 22C-98 -46 -56 -96 2 -98C58 -98 96 -62 99 -6C99 4 90 6 87 -3C76 -42 48 -68 2 -68C-46 -68 -76 -38 -84 20C-86 28 -93 30 -94 22Z" fill="#43241a"/>
    <path d="M-46 86Q0 104 48 84Q4 97 -46 86Z" fill="#43241a" opacity=".85"/>`)}
  ${spark(-24, -26, 1.12)}<circle cx="27" cy="36" r="11" fill="#fff"/><circle cx="20" cy="-44" r="6.5" fill="#fff" opacity=".92"/>`;
}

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
    gap = top + (sly ? "C94 42 62 68 0 68C-62 68 -94 42 -94 0Z" : "C94 54 54 94 0 94C-54 94 -94 54 -94 0Z");
  return `<defs>${shades(`p${id}`, [[0.1, "#0f5b80"], [0.5, "#22a6cf"], [1, "#a5f6ff"]])}<clipPath id="k${id}"><path d="${gap}"/></clipPath></defs>
  <g clip-path="url(#k${id})"><circle r="100" fill="#1b1636"/>
    <ellipse cy="12" rx="79" ry="78" fill="url(#p${id})"/><ellipse cy="6" rx="43" ry="47" fill="#1b1636"/>
    <ellipse cy="${sly ? 56 : 72}" rx="42" ry="12" fill="#dcfdff" opacity=".65"/>
    ${spark(-28, -24, 1.15)}${spark(26, -42, 0.46)}<circle cx="34" cy="32" r="11" fill="#fff"/></g>
  <path d="${gap}" fill="none" stroke="#64431b" stroke-width="9"/>
  <path d="${top}C88 -46 50 -80 0 -80C-50 -80 -88 -46 -94 0Z" fill="#4a2f14" stroke="#4a2f14" stroke-width="8" stroke-linejoin="round"/>`;
}

const LIP = "#5b2f1c";
const lip = (d: string, w: number) =>
  `<path d="${d}" fill="none" stroke="${LIP}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
/** An open mouth: dark, a tongue, its line. */
const open = (d: string, tongue: string) =>
  `<clipPath id="m"><path d="${d}"/></clipPath><path d="${d}" fill="#571c24"/><g clip-path="url(#m)">${tongue}</g>${lip(d, 8)}`;
const MOUTHS = {
  anime: `${lip("M0 -92V-62", 8)}${lip("M-74 -66Q-40 -36 0 -62Q40 -36 74 -66", 8)}${open("M-46 -46Q0 -58 46 -46Q46 30 0 34Q-46 30 -46 -46Z", `<ellipse cy="16" rx="34" ry="24" fill="#ff8c9b"/>`)}`,
  plush: `${lip("M0 -96V-58", 9)}${lip("M-78 -70Q-44 -30 0 -58Q44 -30 78 -70", 9)}${open("M-42 -40Q0 -54 42 -40Q42 32 0 36Q-42 32 -42 -40Z", `<ellipse cy="18" rx="32" ry="24" fill="#f98795"/>`)}`,
  // One corner climbs the cheek; a flat row of small teeth with round corners.
  pilot: `${open("M-66 -26Q-20 -34 30 -56Q58 -68 78 -86Q88 -20 50 14Q14 42 -24 22Q-54 6 -66 -26Z", `<path d="M-80 -34Q20 -44 84 -98L80 -52Q30 -8 -70 -6Z" fill="#fffaf0"/><ellipse cx="22" cy="30" rx="42" ry="22" fill="#ff8c9b"/>`)}${lip("M70 -96Q84 -92 92 -78", 8)}`,
};
const four = (one: string) => Array.from({ length: 4 }, () => one);
const SIZE = 512;
const face = (name: string, right: [string, Box], left: [string, Box], mouth: [string, Box]) =>
  sheet(`design_${name}-face.png`, [right, left, mouth].flatMap(([d, box]) => four(cell(d, box, SIZE))), SIZE);

const flatEye: [string, Box] = [flat.EYES[0]!, [79, 93, 12.55, 14.27]];
await face("mochi", flatEye, flatEye, [flat.MOUTHS[0]!, flat.MOUTH_BOX]);
await face("anime", [anime(1), ROUND], [anime(-1), ROUND], [MOUTHS.anime, ROUND]);
await face("plush", [bead(), ROUND], [bead(), ROUND], [MOUTHS.plush, ROUND]);
await face("pilot", [pilot(1), ROUND], [pilot(-1), ROUND], [MOUTHS.pilot, ROUND]);
