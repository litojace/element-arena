/**
 * The rare blessings' things: each a small object with its own material, lit
 * from above, drawn on a 64 grid (the ordinary blessings are line icons,
 * spire-art.ts). A shared shadow puts each on the same ground line.
 */
import type { SpireRareId } from "../../../../packages/shared/src/spire-rares";

const ink = (width = 2.6) =>
  `stroke="var(--ink)" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"`;
const INK = ink();
const pip = (x: number, y: number) =>
  `<circle cx="${x}" cy="${y}" r="1.9" fill="var(--ink)"/>`;
/** One domino standing on its foot, tipped by `turn` degrees about it. */
const domino = (x: number, turn: number, pips: string, warm = false) =>
  `<g transform="translate(${x} 55) rotate(${turn}) scale(.88)"><path d="M-7 0V-33Q-7 -35 -5 -35H5Q7 -35 7 -33V0Z" fill="${warm ? "#ffe0a3" : "#f7efdc"}" ${INK}/>` +
  '<path d="M3 -34H5.7V-1.3H3Z" fill="#c9b48c"/><path d="M-5.6 -33.6H3V-31.4H-5.6Z" fill="#fff"/>' +
  `<path d="M-6 -17.5H6" stroke="#8d7a58" stroke-width="1.6"/>${pips}</g>`;

const THINGS: Record<SpireRareId, string> = {
  // Three dominoes mid-fall, the last one going off.
  domino:
    '<path d="M49 7l2.4 6.4 6.6-1.8-3.6 5.8 5.4 4.2-6.8.8.2 6.8-4.8-4.8-5.2 4.4 1.4-6.6-6.6-1.6 6.2-3-2.8-6.2 6 3Z" fill="#ffb02e" ' +
    `${INK}/><path d="M49 13l1.2 4 4 .2-3.2 2.4 1 4-3-2.4-3.2 2.2 1.2-3.8-3-2.4 3.8 0Z" fill="#fff3c4"/>` +
    domino(13, 34, pip(-1, -26) + pip(-1, -9)) +
    domino(29, 20, pip(-3, -28) + pip(1, -22) + pip(-3, -11) + pip(1, -6)) +
    domino(
      46,
      5,
      pip(-3, -28) + pip(-1, -25) + pip(1, -22) + pip(-1, -9),
      true,
    ),
  // A flame with a hot heart, three sparks counting up.
  streak:
    `<path d="M33 5C36 15 50 21 50 38C50 50 42 57 32 57C22 57 14 50 14 39C14 31 18 27 21 21C23 26 25 28 28 28C27 19 28 11 33 5Z" fill="#f2542d" ${INK}/>` +
    '<path d="M20 31C16 40 18 50 28 54C20 55 14 48 15.4 39C16 35 18 33 20 31Z" fill="#b8321c"/>' +
    '<path d="M34 20C36 28 44 31 44 41C44 49 39 54 32 54C25 54 20.5 49 20.5 43C20.5 38 24 35 25 32C28 35 31 35 33 34C32 29 32 25 34 20Z" fill="#ffab2e"/>' +
    '<path d="M33 37C34 41 38 42 38 47C38 51 35 53.5 32 53.500C29 53.5 26 51 26 47.500C26 44 30 42 33 37Z" fill="#fff0b0"/>' +
    '<path d="M35 11C38 18 45 22 47 31" fill="none" stroke="#ffb48f" stroke-width="2.2" stroke-linecap="round"/>' +
    `<path d="M8 20l1.6 3.6 3.6 1.6-3.6 1.600L8 30.4 6.4 26.8 2.8 25.2 6.4 23.600Z" fill="#ffd65b" ${ink(1.8)}/>` +
    `<path d="M55 12l1.9 4.2 4.2 1.9-4.2 1.900L55 24.2 53.1 20 48.9 18.1 53.1 16.200Z" fill="#ffd65b" ${ink(1.8)}/>`,
  // A dancer's shoe with a ribbon, leaving a spark behind its heel.
  dancer:
    `<path d="M8 47C8 40 11 37 13 30C15 25 21 24 24 27C28 32 34 36 42 38C51 40 58 43 58 51V54H26L24 47L20 55H12Z" fill="#8a5cf0" ${INK}/>` +
    '<path d="M25 50C35 52 48 52 57 51.500V53H27Z" fill="#4d2fa8"/>' +
    '<path d="M10.5 46C10.5 41 13 38 15 32C16 29 18 28 20 28C16 34 16 41 14 53.500H13Z" fill="#b697ff"/>' +
    '<path d="M27 33C33 38 41 40 49 42" fill="none" stroke="#d8c6ff" stroke-width="2.2" stroke-linecap="round"/>' +
    `<path d="M24 27C28 20 35 20 36 25C37 29 30 31 25 29C24 35 18 38 15 34C13 31 18 27 24 27Z" fill="#ffd65b" ${INK}/><circle cx="24" cy="28.5" r="3.2" fill="#f0a92b" ${ink(2)}/>` +
    '<path d="M4 18H12M2 25H8M9 11H17" stroke="#ffd65b" stroke-width="3" stroke-linecap="round"/>' +
    `<path d="M50 14l2.2 5 5 2.2-5 2.200L50 28.4 47.8 23.4 42.8 21.2 47.8 19Z" fill="#fff3c4" ${ink(1.8)}/>`,
  // A round shield of gold and blue enamel, a star bursting off it.
  finish:
    `<path d="M32 4L37 11L45 8L46 16L55 17L52 25L59 30L53 36L57 44L48 46L47 55L38 53L32 60L26 53L17 55L16 46L7 44L11 36L5 30L12 25L9 17L18 16L19 8L27 11Z" fill="#ffd65b" ${INK}/>` +
    `<circle cx="32" cy="32" r="18.5" fill="#e79a22" ${INK}/>` +
    '<circle cx="32" cy="32" r="13.6" fill="#3f7fd8"/><path d="M18.4 32A13.6 13.6 0 0 1 45.6 32C40 26 24 26 18.4 32Z" fill="#7fb4ff"/>' +
    '<path d="M16 26A17 17 0 0 1 48 26" fill="none" stroke="#fff0b0" stroke-width="2.4" stroke-linecap="round"/>' +
    `<path d="M32 21.500L35.2 28.400L42.7 29.200L37.1 34.300L38.7 41.700L32 37.900L25.3 41.700L26.9 34.300L21.3 29.200L28.8 28.400Z" fill="#fff8e2" ${ink(2)}/>`,
  // A goblet filled past its brim, the red running down its side.
  overflow:
    `<path d="M27 42H37V51C37 53 45 53 46 58H18C19 53 27 53 27 51Z" fill="#f0a92b" ${INK}/><path d="M34 43H36V51C37 54 43 54 44.5 57H36C35 54 34 52 34 51Z" fill="#b8741a"/>` +
    `<path d="M12 18H52C52 33 45 44 32 44C19 44 12 33 12 18Z" fill="#ffd65b" ${INK}/>` +
    '<path d="M40 22H50C49 33 43 41 34 42.500C40 38 41 30 40 22Z" fill="#d18c22"/><path d="M16 23C17 30 20 35 24 38" fill="none" stroke="#fff3c4" stroke-width="2.6" stroke-linecap="round"/>' +
    `<path d="M9 18C9 12 16 13 18 9C20 5 27 5 29 9C32 4 41 4 42 10C47 8 55 11 55 18C55 22 52 23 51 27C50 31 46 31 46 27C46 24 44 22 41 22H22C20 22 20 25 20 30C20 34 15 34 15 30C15 25 9 24 9 18Z" fill="#ef4d6a" ${INK}/>` +
    '<path d="M14 16C16 13 20 14 21 11M32 11C34 8 38 8 39 11" fill="none" stroke="#ffb3c0" stroke-width="2.4" stroke-linecap="round"/><path d="M12 20C14 21 16 21 17 24V30" fill="none" stroke="#b62a49" stroke-width="2" stroke-linecap="round"/>',
  // A leather collar and its brass tag, a paw stamped in it.
  buddy:
    `<path d="M8 17C8 9 19 5 32 5C45 5 56 9 56 17C56 25 45 29 32 29C19 29 8 25 8 17Z" fill="#8c3f2a" ${INK}/><path d="M15 16C15 12 22 10 32 10C42 10 49 12 49 16C49 19 42 21 32 21C22 21 15 19 15 16Z" fill="#3d1b14" ${ink(2)}/>` +
    '<path d="M11 21C16 26 24 27 32 27C40 27 48 26 53 21" fill="none" stroke="#c96a4a" stroke-width="2.2" stroke-linecap="round" stroke-dasharray="3.5 3.5"/>' +
    `<circle cx="32" cy="29" r="4" fill="none" ${ink(5.6)}/><circle cx="32" cy="29" r="4" fill="none" stroke="#ffe9a8" stroke-width="2.2"/>` +
    `<circle cx="32" cy="45" r="14" fill="#ffd65b" ${INK}/><path d="M43 37A13 13 0 0 1 24 55A14.5 14.5 0 0 0 43 37Z" fill="#d18c22"/><path d="M22 40A11.5 11.5 0 0 1 30 33.8" fill="none" stroke="#fff6d0" stroke-width="2.4" stroke-linecap="round"/>` +
    '<g fill="#6a3b12"><path d="M32 44.500C35 44.5 38 48 37.5 50.500C37 53 34 52 32 52C30 52 27 53 26.5 50.500C26 48 29 44.5 32 44.500Z"/><ellipse cx="25.5" cy="43.5" rx="2" ry="2.7" transform="rotate(-24 25.5 43.5)"/><ellipse cx="30" cy="39.8" rx="2.1" ry="2.9"/><ellipse cx="34.5" cy="39.9" rx="2.1" ry="2.9"/><ellipse cx="38.7" cy="43.7" rx="2" ry="2.7" transform="rotate(24 38.7 43.7)"/></g>',
};

/** A rare blessing's thing. */
export const rareThing = (id: SpireRareId) =>
  `<svg class="spire-rare-thing" viewBox="0 0 64 64" aria-hidden="true" focusable="false"><ellipse cx="32" cy="59" rx="23" ry="3.6" fill="var(--ink)" opacity=".45"/>${THINGS[id]}</svg>`;
