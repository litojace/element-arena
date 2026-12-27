/**
 * The premiere's string of lamps in small, for the Lobby's story card
 * (lobby-card.ts; owner, 27 Dec 2026: "uh làm theo C đi"): one lamp a
 * chapter, lit once its chapter is finished, and the one being played
 * breathing. Drawn here, not taken from the film: its lights are painted for
 * a whole screen and read as stones at 9 px.
 * Styles: themes/poster/story-card.css.
 */
import { KEEPER_LIGHTS } from "../comic/scenery/hum-lights";

/** The string's box, in units of a card 86 wide (story-card.css --u). */
const WIDE = 86,
  FIRST = 9.5,
  APART = (WIDE - 2 * FIRST) / (KEEPER_LIGHTS - 1);
/** How far the string hangs down at `x`, from its two hooks. */
const sag = (x: number) => 4.6 * (1 - ((x - WIDE / 2) / (WIDE / 2)) ** 2);

/** One line from hook to hook through every lamp's cap. */
const STRING = (() => {
  const steps = Array.from({ length: 13 }, (_, i) => (i * WIDE) / 12);
  const path = `M${steps.map((x) => `${x.toFixed(1)} ${(1.5 + sag(x)).toFixed(2)}`).join("L")}`;
  return `<svg class="story-string" viewBox="0 0 ${WIDE} 8"><path d="${path}"/><path d="${path}"/></svg>`;
})();

/** A bulb hanging from its cap: glass, filament, the light on its shoulder. */
const bulb = (state: "dull" | "lit") =>
  `<svg class="story-bulb is-${state}" viewBox="0 0 12 15"><path class="glass" d="M4.3 3.6C4.3 5.2 1.4 6 1.4 9.4A4.6 4.6 0 0 0 10.6 9.4C10.6 6 7.7 5.2 7.7 3.6Z"/><path class="filament" d="M4.9 4.6 4 8.9 5.3 7.6 6 9.6 6.7 7.6 8 8.9 7.1 4.6"/><path class="shine" d="M3 9.2C3 7.9 3.6 7.1 4.2 6.5"/><path class="cap" d="M3.9.7H8.1V4.1H3.9Z"/><path class="thread" d="M4.4 2.4H7.6"/></svg>`;
const light = (cls = "") =>
  `<span class="story-lamp-light${cls}">${bulb("lit")}</span>`;

/** `lit`: chapters finished. `next`: the one after them is open to play. */
export function nightLamps(lit: number, next: boolean) {
  const lamps = Array.from({ length: KEEPER_LIGHTS }, (_, i) => {
    const x = FIRST + i * APART;
    const drawn =
      i < lit
        ? light()
        : bulb("dull") + (next && i === lit ? light(" is-next") : "");
    return `<span class="story-lamp" style="--x:${x.toFixed(2)};--y:${sag(x).toFixed(2)}">${drawn}</span>`;
  });
  return `<span class="story-lamps" aria-hidden="true">${STRING}${lamps.join("")}</span>`;
}
