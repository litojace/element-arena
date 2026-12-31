// The Top Floor frame (Spire, floor 60, Legendary; packages/shared/src/spire-items.ts):
// the good end of the Stairwell (stairwell.mjs). Two flights of marble steps
// with gold rails climb round the portrait from a wall of lit windows to the
// tower's top room, under a violet dome with the Spire's crystal on it.
import {
  at,
  both,
  crystal,
  dice,
  f,
  glow,
  GOLD,
  lit,
  pathOf,
  polar,
  pt,
} from "../boss-frames/kit.mjs";
import { pastPortrait } from "../frame-portrait.mjs";
import { svg } from "../story-frames/kit.mjs";

const MARBLE = {
  light: "#fffdf6",
  mid: "#eadfe6",
  dark: "#a08bb4",
  ink: "#2c1d40",
};
const VIOLET = {
  light: "#cdb4ff",
  mid: "#8a56e0",
  dark: "#4c2596",
  ink: "#23104a",
};
const CRYSTAL = {
  light: "#fff0ff",
  mid: "#e07bff",
  dark: "#8a35cf",
  ink: "#2a1048",
};
/** A window with somebody home. */
const LIT = { top: "#fff6c8", low: "#ffbe4a" };

const INNER = 49.5;
/** The steps' corners lie on this circle, the rail's on the next. */
const CORNERS = 62.5;
const RAIL = 67.4;
/** The left flight, foot to top. */
const FOOT = 27;
const TOP = -51;
const STEPS = 10;

const inked = (d, fill, ink, w = 1.2) =>
  `<path d='${d}' fill='${fill}' stroke='${ink}' stroke-width='${w}' stroke-linejoin='round'/>`;
const gold = (d, w) =>
  `<path d='${d}' fill='none' stroke='${GOLD.ink}' stroke-width='${f(w + 1.7)}' stroke-linecap='round'/>` +
  `<path d='${d}' fill='none' stroke='${GOLD.mid}' stroke-width='${w}' stroke-linecap='round'/>`;

/** One marble step of the left flight, from its outer corner in. */
function step(i, rnd) {
  const rise = (FOOT - TOP) / STEPS;
  const foot = FOOT - i * rise;
  const top = foot - rise;
  const far = Math.max(Math.abs(foot), Math.abs(top));
  const x = -Math.sqrt(CORNERS ** 2 - far ** 2);
  const high = -0.12 + (i / STEPS) * 0.4;
  const m = MARBLE;
  let b = inked(
    `M${f(x)} ${f(top)}H0V${f(foot)}H${f(x + 1.4)}Z`,
    lit(m, high),
    m.ink,
  );
  // Its worn top takes the light, a gold strip holds the edge.
  b += `<path d='M${f(x + 0.7)} ${f(top + 0.6)}H0V${f(top + 2.6)}H${f(x + 0.7)}Z' fill='${m.light}'/>`;
  b += `<path d='M${f(x + 0.8)} ${f(top + 2.6)}H0V${f(top + 3.7)}H${f(x + 0.9)}Z' fill='${GOLD.mid}'/>`;
  b += `<path d='M${f(x + 1.6)} ${f(foot - 1.9)}H0V${f(foot - 0.6)}H${f(x + 1.8)}Z' fill='${lit(m, high - 0.5)}'/>`;
  // One vein in the marble.
  const v = x + 3.5 + rnd() * 4;
  return (
    b +
    `<path d='M${f(v)} ${f(top + 4.2)}l1.6 1.3l.8 1.6' fill='none' stroke='${lit(m, high - 0.75)}' stroke-width='.7' stroke-linecap='round'/>`
  );
}

/** The rail up the left flight: posts on the steps, a violet bead on every other. */
function rail() {
  const from = 180 - 21;
  const to = 180 + 52;
  const posts = [0, 1, 2, 3, 4].map((i) => from + ((to - from) * i) / 4);
  let b = "";
  for (const a of posts) {
    const [x0, y0] = pt(CORNERS - 3, a);
    const [x1, y1] = pt(RAIL, a);
    b += gold(`M${x0} ${y0}L${x1} ${y1}`, 1.5);
  }
  const line = (r) =>
    pathOf(
      polar(() => r, from, to, 3),
      false,
    );
  b += gold(line(RAIL), 2.1);
  b += `<path d='${line(RAIL + 0.55)}' fill='none' stroke='${GOLD.light}' stroke-width='.8' stroke-linecap='round'/>`;
  for (const a of [posts[0], posts[2], posts[4]]) {
    const [x, y] = pt(RAIL, a);
    b += `<circle cx='${x}' cy='${y}' r='2.5' fill='${CRYSTAL.mid}' stroke='${CRYSTAL.ink}' stroke-width='1.1'/><circle cx='${f(x - 0.7)}' cy='${f(y - 0.8)}' r='.9' fill='${CRYSTAL.light}'/>`;
  }
  return b;
}

/** A lit window standing on (x, y): a gold frame, a warm pane, its bars. */
function windowAt(x, y, w, h) {
  const arch = (k) =>
    `M${f(x - w - k)} ${f(y + k * 0.6)}V${f(y - h + w)}A${f(w + k)} ${f(w + k)} 0 0 1 ${f(x + w + k)} ${f(y - h + w)}V${f(y + k * 0.6)}Z`;
  return (
    inked(arch(1.1), GOLD.mid, GOLD.ink, 1) +
    `<path d='${arch(0)}' fill='${LIT.low}'/>` +
    `<path d='M${f(x - w)} ${f(y - h * 0.42)}V${f(y - h + w)}A${w} ${w} 0 0 1 ${f(x + w)} ${f(y - h + w)}V${f(y - h * 0.42)}Z' fill='${LIT.top}'/>` +
    `<path d='M${f(x)} ${f(y - h + 0.6)}V${f(y)}' stroke='${GOLD.dark}' stroke-width='.8'/>`
  );
}

/** The ground floor under the portrait: marble, a gold ledge, its windows. */
function hall(rnd) {
  const m = MARBLE;
  const edge = (a) => 66 - 4 * (Math.abs(a - 90) / 65) ** 2;
  const outer = polar(edge, 25, 155, 3);
  let b = inked(
    pathOf([...outer, ...polar(() => INNER, 25, 155, 3).reverse()]),
    lit(m, -0.18),
    m.ink,
    1.4,
  );
  b += `<path d='${pathOf([...outer, ...polar((a) => edge(a) - 3.4, 25, 155, 3).reverse()])}' fill='${lit(m, -0.7)}'/>`;
  for (let i = 1; i < 10; i++) {
    const a = 25 + i * 13 + (rnd() - 0.5) * 3;
    const [x0, y0] = pt(INNER, a);
    const [x1, y1] = pt(edge(a) - 0.8, a);
    b += `<path d='M${x0} ${y0}L${x1} ${y1}' stroke='${lit(m, -0.62)}' stroke-width='.8'/>`;
  }
  for (const x of [-37, -19, 0, 19, 37]) {
    const y = Math.sqrt(60.8 ** 2 - x ** 2);
    b += windowAt(x, y, 2.9, 9);
  }
  b += gold(
    pathOf(
      polar((a) => edge(a) - 0.6, 27, 153, 3),
      false,
    ),
    1.7,
  );
  return b;
}

export function topFloorRing() {
  const rnd = dice(23);
  let flight = "";
  for (let i = 0; i < STEPS; i++) flight += step(i, rnd);
  return svg(
    pastPortrait("out", both(rail() + flight) + hall(rnd)) +
      `<circle r='50.2' fill='none' stroke='${GOLD.ink}' stroke-width='2.8'/><circle r='50.2' fill='none' stroke='${GOLD.mid}' stroke-width='1.5'/>` +
      `<path d='${pathOf(
        polar(() => 50.4, 200, 340, 4),
        false,
      )}' fill='none' stroke='${GOLD.light}' stroke-width='.7'/>`,
  );
}

/** The room at the top: a landing, three lit windows, a dome, the crystal. */
export function topFloorCrest() {
  const m = MARBLE;
  const v = VIOLET;
  let b = glow("top", 0, -75.6, 8.4, CRYSTAL.light, 0.8);
  b += at(0, -74.4, 0, crystal(CRYSTAL, 8.6, 3));
  // The dome, its ribs, its gold collar.
  b += inked(
    "M-13.4 -65C-13.4 -72 -6 -75.4 0 -76C6 -75.4 13.4 -72 13.4 -65Z",
    v.mid,
    v.ink,
    1.3,
  );
  b += `<path d='M-12.5 -65.6C-12 -71 -6.6 -74 -3 -74.8C-6 -72.4 -7 -69 -7 -65.6Z' fill='${v.light}'/>`;
  b += `<path d='M12.5 -65.6C12 -71 6.6 -74 3 -74.8C6 -72.4 7 -69 7 -65.6Z' fill='${v.dark}'/>`;
  b += `<path d='M-3.4 -75Q-4.4 -70 -4.2 -65.6M3.4 -75Q4.4 -70 4.2 -65.6' fill='none' stroke='${GOLD.mid}' stroke-width='1'/>`;
  b += inked("M-3.6 -74.2H3.6L2.4 -76.8H-2.4Z", GOLD.mid, GOLD.ink, 1);
  // The room.
  b += inked("M-12 -65H12V-50H-12Z", lit(m, 0.1), m.ink, 1.3);
  b += `<path d='M-11.3 -62H-8V-50H-11.3Z' fill='${m.light}'/><path d='M8.6 -62H11.3V-50H8.6Z' fill='${lit(m, -0.6)}'/>`;
  for (const x of [-7, 0, 7])
    b += windowAt(x, -52.4, x ? 2.1 : 2.5, x ? 8 : 9.4);
  b += inked("M-15.4 -66.6H15.4L14 -63.4H-14Z", GOLD.mid, GOLD.ink, 1.1);
  b += `<path d='M-14.6 -65.9H14.4' stroke='${GOLD.light}' stroke-width='.8' stroke-linecap='round'/>`;
  // The landing both flights come up to.
  b += inked("M-24 -52H24L21.6 -46.4H-21.6Z", lit(m, 0.35), m.ink, 1.3);
  b += `<path d='M-23 -51.4H23L22.6 -50H-22.6Z' fill='${m.light}'/>`;
  b += `<path d='M-22.4 -48.6H22.4L21.9 -47.2H-21.9Z' fill='${GOLD.mid}'/>`;
  return svg(b, "-27 -84 54 40");
}
