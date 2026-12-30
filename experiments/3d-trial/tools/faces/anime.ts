// Anime's face: his eyes and mouths in every mood, in the order the page keeps them
// (eyes: open, happy, hurt, charged; mouths: page/src/hero/mouth.ts).
import { lip, open, shades, spark, turned } from "./pen";

const LASH = "#43241a";
const CALM: [number, string][] = [
  [0.05, "#0d4468"],
  [0.45, "#1d96c6"],
  [0.78, "#58dcf5"],
  [1, "#b4fbff"],
];
const CHARGED: [number, string][] = [
  [0.05, "#2196c4"],
  [0.4, "#49e2ff"],
  [0.75, "#aef6ff"],
  [1, "#f2ffff"],
];

/** A big soft iris, white only at its sides, a thick rounded upper lash; charged, light fills it. */
function awake(side: 1 | -1, charged = false) {
  const id = (side > 0 ? "r" : "l") + (charged ? "c" : ""),
    gap =
      "M-84 10C-86 -44 -48 -80 2 -80C52 -80 86 -44 84 8C82 58 46 90 0 90C-48 90 -82 60 -84 10Z";
  const rays = Array.from({ length: 26 }, (_, i) => {
    const a = Math.PI * (0.04 + (0.92 * i) / 25),
      long = i % 2 ? 60 : 53;
    return `<path d="M${Math.cos(a) * 33} ${6 + Math.sin(a) * 38}L${Math.cos(a) * long} ${6 + Math.sin(a) * long * 1.12}" stroke="#dbfdff" stroke-width="${i % 3 ? 2 : 3.4}" opacity=".5" stroke-linecap="round"/>`;
  }).join("");
  return `<defs>${shades(`i${id}`, charged ? CHARGED : CALM)}${shades(
    `w${id}`,
    [
      [0.1, "#c3c6e4"],
      [0.5, "#f7f7fd"],
      [1, "#fff"],
    ],
  )}
    <clipPath id="c${id}"><path d="${gap}"/></clipPath></defs>
  ${turned(side, `<path d="${gap}" fill="url(#w${id})"/>`)}
  <g clip-path="url(#c${id})">${turned(
    side,
    `<g transform="translate(-5 2)"><ellipse cy="6" rx="73" ry="82" fill="#0a2f4a"/><ellipse cy="7" rx="66" ry="75" fill="url(#i${id})"/>${rays}<ellipse cy="4" rx="31" ry="38" fill="${charged ? "#d8fbff" : "#0a1c33"}"/><ellipse cy="60" rx="36" ry="13" fill="#eaffff" opacity=".65"/></g>
    <path d="M-100 -90H100V-32Q52 -56 0 -52Q-52 -50 -100 -10Z" fill="#251a4a" opacity=".3"/>`,
  )}</g>
  ${turned(
    side,
    `<path d="${gap}" fill="none" stroke="#6b3a22" stroke-width="5" opacity=".75"/>
    <path d="M-94 22C-98 -46 -56 -96 2 -98C58 -98 96 -62 99 -6C99 4 90 6 87 -3C76 -42 48 -68 2 -68C-46 -68 -76 -38 -84 20C-86 28 -93 30 -94 22Z" fill="${LASH}"/>
    <path d="M-46 86Q0 104 48 84Q4 97 -46 86Z" fill="${LASH}" opacity=".85"/>`,
  )}
  ${spark(-24, -26, 1.12)}<circle cx="27" cy="36" r="11" fill="#fff"/><circle cx="20" cy="-44" r="6.5" fill="#fff" opacity=".92"/>`;
}

const line = (d: string) =>
  `<path d="${d}" fill="none" stroke="${LASH}" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"/>`;
/** Shut with joy: one high arch, a short lash at its outer end. */
const happy = (side: 1 | -1) =>
  turned(side, line("M-74 34C-56 -26 -30 -46 2 -46C36 -46 60 -24 74 28L92 14"));
/** Screwed up: the point towards his nose. */
const hurt = (side: 1 | -1) => turned(side, line("M58 -50L-52 2L58 52"));

export const eyes = (side: 1 | -1) => [
  awake(side),
  happy(side),
  hurt(side),
  awake(side, true),
];

/** The nose's own line and the two curves of the lip. */
const muzzle = (reach: number, dip: number) =>
  `${lip("M0 -92V-62", 8)}${lip(`M-${reach} -66Q-40 ${dip} 0 -62Q40 ${dip} ${reach} -66`, 8)}`;
export const MOUTHS = [
  `${muzzle(74, -36)}${open("M-46 -46Q0 -58 46 -46Q46 30 0 34Q-46 30 -46 -46Z", `<ellipse cy="16" rx="34" ry="24" fill="#ff8c9b"/>`)}`,
  `${muzzle(66, -40)}${open("M-52 -48Q0 -60 52 -48Q58 62 0 68Q-58 62 -52 -48Z", `<ellipse cy="50" rx="38" ry="30" fill="#ff8c9b"/>`, "shout")}`,
  // One flat row, its corners round.
  `${lip("M0 -92V-52", 8)}<rect x="-58" y="-50" width="116" height="48" rx="17" fill="#fffaf0"/><path d="M-20 -48V-4M20 -48V-4" stroke="#e3cfc0" stroke-width="4"/><rect x="-58" y="-50" width="116" height="48" rx="17" fill="none" stroke="#5b2f1c" stroke-width="8"/>`,
  `${muzzle(50, -44)}<ellipse cy="-14" rx="25" ry="29" fill="#571c24" stroke="#5b2f1c" stroke-width="8"/>`,
  // At rest: lips together, both corners up.
  `${lip("M0 -92V-58", 9)}${lip("M-70 -64Q-62 -30 -34 -30Q-6 -30 0 -58Q6 -30 34 -30Q62 -30 70 -64", 9)}`,
  // A breath, a short cry.
  `${muzzle(62, -38)}${open("M-28 -46Q0 -54 28 -46Q28 2 0 5Q-28 2 -28 -46Z", `<ellipse cy="0" rx="20" ry="17" fill="#ff8c9b"/>`, "ajar")}`,
  // The widest: joy.
  `${muzzle(86, -40)}${open("M-62 -50Q0 -62 62 -50Q62 38 0 46Q-62 38 -62 -50Z", `<path d="M-70 -66H70V-40Q0 -50 -70 -40Z" fill="#fffaf0"/><ellipse cy="32" rx="42" ry="26" fill="#ff8c9b"/>`, "glad")}`,
  // Lips pressed together, set on something.
  `${lip("M0 -92V-56", 9)}${lip("M-44 -52Q-22 -42 0 -52Q22 -42 44 -52", 9)}`,
];
