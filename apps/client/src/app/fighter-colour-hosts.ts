/**
 * Where Poster still shows the Lobby fighter's element color, as
 * `--fighter`: the Lobby's name plate and Fighters icon, the raid room's
 * backdrop and the battle's sheets (a win is the fighter's color). Its
 * chrome has colors of its own (cream, ink, gold and red; owner, 27 Nov
 * 2026).
 *
 * ui-theme.ts writes it as a rule in a style sheet of its own rather than a
 * property on the root: changing a custom property on the root restyles
 * every element on the page (about 59 ms on a throttled phone at each
 * fighter switch, 27 Nov 2026), while a rule's change reaches only what its
 * selector names, and what is made later still gets it. In the Lobby that
 * is the two things there that read it: on the whole Lobby layer each
 * switch restyled its 320-odd elements (about 45 ms on a 4× slowed CPU,
 * 15 Dec 2026).
 */
export const FIGHTER_COLOUR_HOSTS =
  '.lobby-layer .lobby-name, .lobby-rail [data-lobby-action="fighters"], .room-screen, #arena-overlay';
