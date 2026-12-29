/**
 * What stands round the friends' wall: grass, clovers, flowers, and strings of
 * little flags tied to posts. Lit from the upper left like everything else.
 */
import { mixHex } from "../../apps/client/src/champion-markings";
import { own } from "./rig";

type At = readonly [x: number, y: number];
const LEAF = {
  lit: "#b7db63",
  coat: "#82b942",
  deep: "#4f7f2c",
  ink: "#2f4a1c",
};
const WOOD = {
  lit: "#d9a066",
  coat: "#a9683a",
  deep: "#6d3d22",
  ink: "#3b2015",
};

/** Even, repeatable chance: the same tuft every time the script runs. */
const chance = (seed: number) => {
  let state = seed * 7919 + 13;
  return () => {
    state = (state * 48271) % 2147483647;
    return state / 2147483647;
  };
};

/** A tuft of grass growing from one place, its outer blades bending most. */
export function grass([x, y]: At, high: number, blades: number, seed: number) {
  const next = chance(seed);
  const all = Array.from({ length: blades }, (_, i) => {
    const out = (i / (blades - 1)) * 2 - 1;
    const tall = high * (1 - Math.abs(out) * 0.42) * (0.82 + next() * 0.32);
    const root = out * high * 0.2;
    const tip = root + out * high * 0.62 + (next() - 0.5) * high * 0.16;
    const wide = high * 0.075;
    const bend = root + (tip - root) * 0.22;
    return {
      far: Math.abs(out) + next() * 0.4,
      art:
        `<path d="M${root - wide} 0Q${bend - wide} ${-tall * 0.58} ${tip} ${-tall}Q${bend + wide * 1.3} ${-tall * 0.5} ${root + wide} 0Z" fill="url(#blade)" stroke="${LEAF.ink}" stroke-width="1.9" stroke-linejoin="round"/>` +
        `<path d="M${root - wide * 0.2} ${-tall * 0.12}Q${bend} ${-tall * 0.55} ${root + (tip - root) * 0.7} ${-tall * 0.78}" fill="none" stroke="${LEAF.lit}" stroke-width="1.7" stroke-linecap="round" opacity=".9"/>`,
    };
  });
  return own(
    `<defs><linearGradient id="blade" gradientUnits="userSpaceOnUse" x1="0" y1="${-high}" x2="0" y2="0"><stop stop-color="${LEAF.lit}"/><stop offset=".45" stop-color="${LEAF.coat}"/><stop offset="1" stop-color="${LEAF.deep}"/></linearGradient></defs><g transform="translate(${x} ${y})">${all
      .sort((a, b) => b.far - a.far)
      .map(({ art }) => art)
      .join("")}</g>`,
  );
}

const HEART =
  "M0 0C-5 -5 -13 -8 -12.6 -15.4C-12.2 -21.4 -4 -23 0 -16.4C4 -23 12.2 -21.4 12.6 -15.4C13 -8 5 -5 0 0Z";
/** A clover: three heart leaves on a stem that bends to them. */
export const clover = ([x, y]: At, size: number, lean = 0) =>
  own(`<defs><radialGradient id="leaf" cx=".4" cy=".25" r=".9"><stop stop-color="${LEAF.lit}"/><stop offset=".55" stop-color="${LEAF.coat}"/><stop offset="1" stop-color="${LEAF.deep}"/></radialGradient></defs>
  <g transform="translate(${x} ${y}) scale(${size / 30})"><path d="M0 0Q${lean * 0.2} -14 ${lean} -26" fill="none" stroke="${LEAF.ink}" stroke-width="5.6" stroke-linecap="round"/><path d="M0 0Q${lean * 0.2} -14 ${lean} -26" fill="none" stroke="${LEAF.coat}" stroke-width="2.6" stroke-linecap="round"/>
  <g transform="translate(${lean} -26) rotate(${lean})">${[-112, 112, 0]
    .map(
      (turn) =>
        `<g transform="rotate(${turn}) scale(1.12)"><path d="${HEART}" fill="url(#leaf)" stroke="${LEAF.ink}" stroke-width="1.9" stroke-linejoin="round"/><path d="M0 -3V-13M-7.4 -14.4Q-6 -10.6 0 -7.4Q6 -10.6 7.4 -14.4" fill="none" stroke="#e4f5a6" stroke-width="1.5" stroke-linecap="round" opacity=".8"/></g>`,
    )
    .join("")}</g></g>`);

/** A pink flower with five round petals, as the ones the champions wear. */
export const flower = ([x, y]: At, r: number, color = "#ff9cc4", turn = 0) => {
  const ink = mixHex(color, "#4a1230", 0.72);
  return own(`<defs><radialGradient id="petal" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="22"><stop offset=".2" stop-color="${mixHex(color, "#c2336f", 0.35)}"/><stop offset=".55" stop-color="${color}"/><stop offset="1" stop-color="${mixHex(color, "#ffffff", 0.45)}"/></radialGradient></defs>
  <g transform="translate(${x} ${y}) scale(${r / 21}) rotate(${turn})">${[
    0, 72, 144, 216, 288,
  ]
    .map(
      (a) =>
        `<path transform="rotate(${a})" d="M0 -3C-9 -7 -11.5 -20 -4.4 -20.6Q-1 -21 0 -18.6Q1 -21 4.4 -20.6C11.5 -20 9 -7 0 -3Z" fill="url(#petal)" stroke="${ink}" stroke-width="1.8" stroke-linejoin="round"/>`,
    )
    .join(
      "",
    )}<circle r="5.4" fill="#ffd95e" stroke="${ink}" stroke-width="1.6"/><circle cx="-1.6" cy="-1.8" r="1.7" fill="#fff8d6"/></g>`);
};

/** A round post standing on the ground at y, with its grain and a worn top. */
export const post = ([x, y]: At, high: number, wide = 25) =>
  own(`<defs><linearGradient id="wood" x1="0" x2="1"><stop stop-color="${WOOD.coat}"/><stop offset=".28" stop-color="${WOOD.lit}"/><stop offset=".62" stop-color="${WOOD.coat}"/><stop offset="1" stop-color="${WOOD.deep}"/></linearGradient><clipPath id="in"><path d="M${-wide / 2} ${-high}V0Q0 6 ${wide / 2} 0V${-high}Z"/></clipPath></defs>
  <g transform="translate(${x} ${y})" stroke-linecap="round" stroke-linejoin="round"><path d="M${-wide / 2} ${-high}V0Q0 6 ${wide / 2} 0V${-high}Z" fill="url(#wood)" stroke="${WOOD.ink}" stroke-width="2.6"/>
  <g clip-path="url(#in)" fill="none" stroke="${WOOD.deep}" stroke-width="1.6" opacity=".62"><path d="M${-wide * 0.24} ${-high + 8}Q${-wide * 0.34} ${-high * 0.6} ${-wide * 0.2} ${-high * 0.3}V2M${wide * 0.05} ${-high + 14}Q${wide * 0.16} ${-high * 0.62} ${wide * 0.02} ${-high * 0.42}M${wide * 0.12} ${-high * 0.24}V2M${wide * 0.32} ${-high + 6}V${-high * 0.46}"/><ellipse cx="${wide * 0.1}" cy="${-high * 0.33}" rx="3.4" ry="5"/></g>
  <ellipse cy="${-high}" rx="${wide / 2}" ry="6" fill="${mixHex(WOOD.lit, "#ffffff", 0.22)}" stroke="${WOOD.ink}" stroke-width="2.6"/><ellipse cy="${-high}" rx="${wide * 0.27}" ry="2.9" fill="none" stroke="${WOOD.coat}" stroke-width="1.5"/></g>`);

/** A rope with a twist in it, along a path. */
const rope = (d: string, width = 5) =>
  `<path d="${d}" fill="none" stroke="${WOOD.ink}" stroke-width="${width + 3.6}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#e9c88b" stroke-width="${width}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#a97a3f" stroke-width="${width}" stroke-dasharray="1.6 5.4" opacity=".75"/>`;

const CLOTH = ["#ffd24a", "#57b8f2", "#ff7f9c"];
/** Little flags on a rope that sags between two knots, each hanging plumb. */
export function bunting(
  from: At,
  to: At,
  sag: number,
  flags: number,
  first = 0,
) {
  const at = (t: number): At => [
    from[0] + (to[0] - from[0]) * t,
    from[1] + (to[1] - from[1]) * t + sag * 4 * t * (1 - t),
  ];
  const middle: At = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2 + sag * 2];
  const line = `M${from}Q${middle} ${to}`;
  const cloth = Array.from({ length: flags }, (_, i) => {
    const step = 1 / flags;
    const [a, b] = [at(i * step + step * 0.1), at((i + 1) * step - step * 0.1)];
    const color = CLOTH[(i + first) % CLOTH.length];
    const ink = mixHex(color, "#2a1230", 0.68);
    const tip: At = [
      (a[0] + b[0]) / 2 + 1,
      Math.max(a[1], b[1]) + (b[0] - a[0]) * 1.02,
    ];
    const id = `flag${i}`;
    const shape = `M${a}L${b}Q${(b[0] + tip[0]) / 2 + 3} ${(b[1] + tip[1]) / 2} ${tip}Q${(a[0] + tip[0]) / 2 + 3} ${(a[1] + tip[1]) / 2} ${a}Z`;
    return `<defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${a[0]}" y1="0" x2="${b[0]}" y2="0"><stop stop-color="${mixHex(color, "#ffffff", 0.3)}"/><stop offset=".45" stop-color="${color}"/><stop offset=".62" stop-color="${mixHex(color, "#3a1638", 0.2)}"/><stop offset=".78" stop-color="${color}"/><stop offset="1" stop-color="${mixHex(color, "#3a1638", 0.24)}"/></linearGradient></defs><path d="${shape}" fill="url(#${id})" stroke="${ink}" stroke-width="2.4" stroke-linejoin="round"/><path d="M${a[0] + 5} ${a[1] + 8}L${b[0] - 5} ${b[1] + 8}" stroke="#fff" stroke-width="1.6" stroke-dasharray="4 3.6" opacity=".8"/>`;
  }).join("");
  const knot = ([x, y]: At) =>
    [-5, 1, 7]
      .map((dy) =>
        rope(
          `M${x - 13} ${y + dy - 2}Q${x} ${y + dy + 4} ${x + 13} ${y + dy - 2}`,
          4,
        ),
      )
      .join("");
  return own(cloth + rope(line, 4) + knot(from) + knot(to));
}

/** Where something rests: a soft dark patch, darkest under it. */
export const contact = ([x, y]: At, rx: number, ry: number, dark = 0.55) =>
  own(
    `<defs><radialGradient id="shade"><stop stop-color="#2b1426" stop-opacity="${dark}"/><stop offset=".55" stop-color="#2b1426" stop-opacity="${dark * 0.72}"/><stop offset="1" stop-color="#2b1426" stop-opacity="0"/></radialGradient></defs><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#shade)"/>`,
  );
