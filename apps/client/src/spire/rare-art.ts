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
  // A burning boulder at full roll: the longer it runs, the hotter it gets.
  streak:
    `<path d="M39 15C29 14 22 13 15 5C15 12 12 14 4 12C8 18 9 22 2 25C8 27 10 30 5 36C11 36 13 40 10 47C16 45 20 50 25 55L42 52Z" fill="#f2542d" ${INK}/>` +
    '<path d="M36 20C28 19 23 18 19 14C19 19 17 21 12 21C15 25 14 28 10 30C15 32 16 35 14 39C19 39 21 44 26 49L38 46Z" fill="#ffab2e"/>' +
    '<path d="M34 25C28 24 26 25 23 23C23 27 21 29 19 30C22 33 22 36 22 38C26 38 27 41 30 44L38 42Z" fill="#fff0b0"/>' +
    `<path d="M33 19L43 15.500L53 19L60 28L61 39L56 50L46 57L35 56L26 48L23 37L26 26Z" fill="#94796a" ${INK}/>` +
    '<path d="M34 20.500L43 17.200L52 20.300L56 26L45 29L31 27.500Z" fill="#d3bca6"/><path d="M31 27.500L45 29L42 41L25.500 39L27.500 27.500Z" fill="#ad9281"/>' +
    '<path d="M56 26L45 29L42 41L52 48L59.300 38.500L58.600 29Z" fill="#7f6558"/><path d="M42 41L52 48L55 49L45.700 55.500L35.500 54.500L27.500 47.300L25.500 39Z" fill="#5d463d"/>' +
    '<path d="M31 27.500L37 34L33 41L38 48M37 34L45 32L50 38L48 43" fill="none" stroke="#ff8a2b" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>' +
    '<path d="M31 27.500L37 34L33 41M37 34L45 32" fill="none" stroke="#ffe28a" stroke-width="1.1" stroke-linejoin="round" stroke-linecap="round"/>' +
    '<path d="M36 21.500L43 19.200L49 21" fill="none" stroke="#f4e6d5" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
  // A dancer's shoe with a ribbon, leaving a spark behind its heel.
  dancer:
    `<path d="M8 47C8 40 11 37 13 30C15 25 21 24 24 27C28 32 34 36 42 38C51 40 58 43 58 51V54H26L24 47L20 55H12Z" fill="#8a5cf0" ${INK}/>` +
    '<path d="M25 50C35 52 48 52 57 51.500V53H27Z" fill="#4d2fa8"/>' +
    '<path d="M10.5 46C10.5 41 13 38 15 32C16 29 18 28 20 28C16 34 16 41 14 53.500H13Z" fill="#b697ff"/>' +
    '<path d="M27 33C33 38 41 40 49 42" fill="none" stroke="#d8c6ff" stroke-width="2.2" stroke-linecap="round"/>' +
    `<path d="M24 27C28 20 35 20 36 25C37 29 30 31 25 29C24 35 18 38 15 34C13 31 18 27 24 27Z" fill="#ffd65b" ${INK}/><circle cx="24" cy="28.5" r="3.2" fill="#f0a92b" ${ink(2)}/>` +
    '<path d="M4 18H12M2 25H8M9 11H17" stroke="#ffd65b" stroke-width="3" stroke-linecap="round"/>' +
    `<path d="M50 14l2.2 5 5 2.2-5 2.200L50 28.4 47.8 23.4 42.8 21.2 47.8 19Z" fill="#fff3c4" ${ink(1.8)}/>`,
  // A knight's shield, gold-rimmed blue enamel, thrown up in a burst of light.
  finish:
    `<path d="M32 1L37 9L46 4L47 13L58 12L54 21L63 27L55 33L60 43L50 43L48 53L40 50L32 60L24 50L16 53L14 43L4 43L9 33L1 27L10 21L6 12L17 13L18 4L27 9Z" fill="#fff0b0" ${ink(2)}/>` +
    `<path d="M32 9C37 13 44 14.500 51 14C52.500 32 47 48 32 58C17 48 11.500 32 13 14C20 14.500 27 13 32 9Z" fill="#f2b233" ${INK}/>` +
    '<path d="M32 9C37 13 44 14.500 51 14C52.500 32 47 48 32 58V52C43 44 47 32 46.500 19C41 19 36 17.500 32 14.800Z" fill="#c07f1d"/>' +
    '<path d="M15.300 17C21 17 27 15.500 32 12" fill="none" stroke="#fff3c4" stroke-width="2.2" stroke-linecap="round"/>' +
    `<path d="M32 16.500C36 19 40.500 20.300 45 20.500C45.300 32 41 42.500 32 49.500C23 42.500 18.700 32 19 20.500C23.500 20.300 28 19 32 16.500Z" fill="#3f7fd8" ${ink(1.8)}/>` +
    '<path d="M32 17.700C28 20.200 24 21.300 20 21.500C19.900 27 21 32 23 36L32 31Z" fill="#7fb4ff"/><path d="M32 48.200C40 41.700 44 32.500 44 21.500L40 21C40 32 37 39 32 43.500Z" fill="#2a59a6"/>' +
    `<path d="M32 22.500L34.700 28.300L41 29L36.300 33.300L37.600 39.500L32 36.400L26.400 39.500L27.700 33.300L23 29L29.300 28.300Z" fill="#fff8e2" ${ink(1.8)}/>` +
    '<circle cx="17.500" cy="19" r="1.300" fill="#8a5712"/><circle cx="46.800" cy="19" r="1.300" fill="#6b430d"/><circle cx="32" cy="53.700" r="1.300" fill="#8a5712"/>',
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
