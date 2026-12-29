// The Stairwell frame (Spire, floor 10, Rare; packages/shared/src/spire-items.ts):
// the tower's stair from the side. Square stone steps stick out of a round
// wall, as the oldest towers have them, and climb the left side of the
// portrait from its foot to its top; a violet lamp is left on at the corner.
import {
  at,
  crystal,
  dice,
  f,
  glow,
  lit,
  mix,
  pathOf,
  polar,
  pt,
} from "../boss-frames/kit.mjs";
import { pastPortrait } from "../frame-portrait.mjs";
import { svg } from "../story-frames/kit.mjs";

/** The Spire's rock (scripts/spire-poster). */
export const STONE = {
  light: "#ddd4f2",
  mid: "#9f93c2",
  dark: "#574b7d",
  ink: "#1d1532",
};
const LAMP = {
  light: "#f3dcff",
  mid: "#c07dff",
  dark: "#7a35cf",
  ink: "#2a1048",
};
const IRON = {
  light: "#a59cc0",
  mid: "#4d4566",
  dark: "#2b2540",
  ink: "#120d20",
};

const RISE = 9.1;
const STEPS = 12;
/** The steps' corners lie on this circle, the wall's on the next. */
const CORNERS = 66;
const WALL = 60.5;
const INNER = 49.5;

/** One stone step from its outer corner in to the wall: a worn top that takes
    the light, a face, and the underside where it sticks out over the last. */
function step(i, m, rnd) {
  const foot = 53.5 - i * RISE;
  const top = foot - RISE;
  const far = Math.max(Math.abs(foot), Math.abs(top));
  const x = -Math.max(Math.sqrt(Math.max(0, CORNERS ** 2 - far ** 2)), 13);
  const high = -0.4 + (i / STEPS) * 0.62;
  const out = foot > 6; // below the middle its end hangs free
  let b = `<path d='M${f(x)} ${f(top)}H0V${f(foot)}H${f(x + (out ? 2.2 : 0))}L${f(x)} ${f(foot - (out ? 3 : 0))}Z' fill='${lit(m, high)}' stroke='${m.ink}' stroke-width='1.3' stroke-linejoin='round'/>`;
  b += `<path d='M${f(x + 0.7)} ${f(top + 0.7)}H0V${f(top + 2.9)}H${f(x + 0.7)}Z' fill='${lit(m, high + 0.62)}'/>`;
  b += `<path d='M${f(x + 1)} ${f(foot - 2.3)}H0V${f(foot - 0.6)}H${f(x + 2.4)}Z' fill='${lit(m, high - 0.42)}'/>`;
  // A joint or a crack, never at the same place twice; a long step has two.
  const cut = x + 5 + rnd() * 3;
  if (x < -20 && Math.abs(top + foot) > 78)
    b += `<path d='M${f(cut + 14)} ${f(top + 3)}V${f(foot - 0.8)}' stroke='${lit(m, high - 0.7)}' stroke-width='.8'/>`;
  b +=
    i % 3 === 2
      ? `<path d='M${f(cut)} ${f(top + 3)}l1.2 2l-.9 1.3l1 1.6' fill='none' stroke='${lit(m, high - 0.8)}' stroke-width='.8' stroke-linecap='round' stroke-linejoin='round'/>`
      : `<path d='M${f(cut)} ${f(top + 3)}V${f(foot - 0.8)}' stroke='${lit(m, high - 0.7)}' stroke-width='.8'/>`;
  return b;
}

/** The round wall the stair is built into: fitted stones, lit from above. */
function wall(m, rnd) {
  let b = "";
  const count = 11;
  const size = 198 / count;
  for (let i = 0; i < count; i++) {
    const a0 = -90 + i * size;
    const a1 = a0 + size;
    const up = -Math.sin(((a0 + a1) / 2) * (Math.PI / 180));
    const light = up * 0.5 - 0.12 + (rnd() - 0.5) * 0.16;
    const face = [
      ...polar(() => WALL, a0, a1, 3),
      pt(WALL, a1),
      pt(INNER, a1),
      ...polar(() => INNER, a0, a1, 3).reverse(),
    ];
    const rim = (r, w, tone) =>
      `<path d='${pathOf(
        polar(() => r, a0 + 1.7, a1 - 1.7, 3),
        false,
      )}' fill='none' stroke='${lit(m, tone)}' stroke-width='${w}' stroke-linecap='round'/>`;
    b += `<path d='${pathOf(face)}' fill='${lit(m, light)}' stroke='${m.ink}' stroke-width='1.2' stroke-linejoin='round'/>`;
    b +=
      rim(WALL - 1.5, 1.5, light + 0.35 + up * 0.3) +
      rim(INNER + 2.6, 1.3, light - 0.4);
    if (i % 4 === 1) {
      const [x, y] = pt(55.5, a0 + size * 0.6);
      b += `<path d='M${x} ${y}l1.7 -.8l1 1.4l-1.7 .8Z' fill='${lit(m, light - 0.45)}'/>`;
    }
  }
  return b;
}

/** The ledge the lamp stands on, let into the wall at the upper right. */
const ledge = (m) =>
  `<path d='M33 -34.5H62.5V-29.5L58 -25.5H40Z' fill='${lit(m, -0.1)}' stroke='${m.ink}' stroke-width='1.3' stroke-linejoin='round'/>` +
  `<path d='M34 -33.8H61.8V-31.4H36Z' fill='${lit(m, 0.75)}'/>` +
  `<path d='M40 -28H60L57.6 -26.2H41Z' fill='${lit(m, -0.6)}'/>`;

export function stairwellRing(m = STONE) {
  const rnd = dice(11);
  let steps = "";
  for (let i = 0; i < STEPS; i++) steps += step(i, m, rnd);
  return svg(
    pastPortrait("out", wall(m, rnd) + steps + ledge(m)) +
      `<circle r='50.2' fill='none' stroke='${m.ink}' stroke-width='2.2'/><circle r='50.2' fill='none' stroke='${mix(m.dark, m.mid, 0.5)}' stroke-width='1.1'/>`,
  );
}

/** The lamp: a violet crystal in an iron cage, its foot at 0,11. */
export function stairwellCrest(c = LAMP, iron = IRON) {
  let b = glow("lamp", 0, -3, 20, c.mid, 0.8);
  b += `<path d='M-8 7.6L-6.4 -8H6.4L8 7.6Z' fill='${mix(c.dark, iron.ink, 0.45)}' stroke='${iron.ink}' stroke-width='1.4' stroke-linejoin='round'/>`;
  b += glow("wick", 0, -1, 9, c.light, 0.9);
  b += at(0, 5.6, 0, crystal(c, 13, 3.7));
  // The cage's bars over the light, its foot, and its little roof and ring.
  b += `<path d='M-7.3 7L-5.9 -7.4M7.3 7L5.9 -7.4' stroke='${iron.mid}' stroke-width='1.7' stroke-linecap='round'/>`;
  b += `<path d='M-9 11H9L7.4 6.8H-7.4Z' fill='${iron.mid}' stroke='${iron.ink}' stroke-width='1.3' stroke-linejoin='round'/><path d='M-6.6 7.9H6.6' stroke='${iron.light}' stroke-width='1' stroke-linecap='round'/>`;
  b += `<path d='M-9 -7.4Q-5 -9.6 -3 -15H3Q5 -9.6 9 -7.4Z' fill='${iron.mid}' stroke='${iron.ink}' stroke-width='1.4' stroke-linejoin='round'/>`;
  b += `<path d='M-5.8 -9Q-3.4 -11 -2 -13.8' fill='none' stroke='${iron.light}' stroke-width='1.2' stroke-linecap='round'/>`;
  b += `<circle cy='-17.6' r='2.3' fill='none' stroke='${iron.ink}' stroke-width='2.8'/><circle cy='-17.6' r='2.3' fill='none' stroke='${iron.light}' stroke-width='1.2'/>`;
  return svg(b, "-22 -29 44 44");
}
