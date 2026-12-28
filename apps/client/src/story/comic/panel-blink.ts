/**
 * Gone in a blink (ComicActor.blinkOff): what a fight shows as Astrabun's
 * Moon Hop takes off (skill-fx-psychic.ts hopTakeoff), as markup. A flash, a
 * ring that pinches shut where it stood, a crescent folding away upward, and
 * a few stars that fall a little way and stay, so its last words still point
 * at something. Styles and motion: themes/poster/story-blink.css.
 */
import type { PanelSpot } from "./comic-types";
import { el } from "./panel-nodes";

/** The Moon Hop's own moonlight and petal pink. */
const MOON = "#fff3cf";
const PINK = "#ff9de2";
const STAR =
  "M10 1.4 12.5 6.9 18.5 7.6 14.1 11.7 15.3 17.7 10 14.7 4.7 17.7 5.9 11.7 1.5 7.6 7.5 6.9Z";
const CRESCENT = "M12.5 2A8 8 0 1 0 18 12.6 6.6 6.6 0 0 1 12.5 2Z";

/**
 * Where each star comes to rest, in percent of the figure's box (its head is
 * at the top, where a tail ends), its size in percent of the box's height, its turn in degrees.
 */
const STARS: readonly { x: number; y: number; size: number; turn: number }[] = [
  { x: 60, y: -3, size: 25, turn: -8 },
  { x: 27, y: 18, size: 17, turn: 14 },
  { x: 80, y: 32, size: 18, turn: 10 },
  { x: 46, y: 42, size: 14, turn: -16 },
  { x: 66, y: 64, size: 11, turn: 6 },
];

function drawn(className: string, path: string, fill: string, style = {}) {
  const node = el("span", className, style);
  node.innerHTML = `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="${path}" fill="${fill}"/></svg>`;
  return node;
}

export function blink(spot: PanelSpot, at: number) {
  const box = el("span", "sc-blink", {
    left: `${spot.x}%`,
    bottom: `${spot.bottom}%`,
    height: `${spot.height}%`,
    "--at": `${at}ms`,
  });
  box.setAttribute("aria-hidden", "true");
  box.append(
    el("span", "sc-blink-flash"),
    el("span", "sc-blink-ring"),
    drawn("sc-blink-moon", CRESCENT, MOON),
    ...STARS.map(({ x, y, size, turn }, i) =>
      drawn("sc-blink-star", STAR, i % 2 ? PINK : MOON, {
        left: `${x}%`,
        top: `${y}%`,
        height: `${size}%`,
        "--turn": `${turn}deg`,
        "--late": `${i * 70}ms`,
      }),
    ),
  );
  return box;
}

/** It goes at `at` ms into its panel, fading out (story-blink.css). */
export function leaveAt(node: HTMLElement, at: number) {
  node.classList.add("is-blinking-off");
  node.style.setProperty("--until", `${at}ms`);
}
