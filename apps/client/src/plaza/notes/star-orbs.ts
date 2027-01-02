/**
 * The Keepers' keys as a small night sky (docs/keeper-notes.md, "The keys"):
 * eight crystal orbs on bronze stands, each with its Keeper's element inside
 * (orb-magic.ts), low to high from the left. The bigger an orb, the lower it
 * sings. Two notes you have side by side are joined, until all eight are one
 * constellation; one not won yet is a clouded orb. Lit from above and a little
 * from the left. Markup only, in its own pixels: themes/poster/star-orbs.css
 * colors it, keeper-notes.css sets the keys over the same places.
 */
import type {
  KeeperNote,
  KeeperNoteId,
} from "../../../../../packages/shared/src/keeper-notes";
import { magicMarkup } from "./orb-magic";

const px = (v: number) => Math.round(v * 100) / 100;

/** Where every orb rests in its stand, and the lowest note's size. */
const SEAT = 39.5,
  BIGGEST = 18.4,
  /** The size the pictures in orb-magic.ts were drawn for. */
  DRAWN_FOR = 19;
export const orbRadius = (step: number) => px(BIGGEST - step * 0.42);

/** Rays round a struck orb. None straight up from the upper row (`under` the
 * frame): it would cross it. */
function rays(cy: number, r: number, under: boolean) {
  const ray = (angle: number) => {
    const long = angle % 90 ? 6 : angle % 180 ? 10 : 7;
    return `<path transform="translate(22 ${cy}) rotate(${angle})" d="M0 ${px(-r - 2)}L.9 ${px(-r - 5)}L0 ${px(-r - long)}L-.9 ${px(-r - 5)}Z"/>`;
  };
  return [...(under ? [] : [0]), 45, 90, 270, 315].map(ray).join("");
}

/** Someone else plays it: a ring round the orb, its far half behind the
 * glass and its near half, with a spark on it, in front. */
function orbit(cy: number, r: number, near: boolean) {
  const rx = px(r + 4),
    from = `M${px(22 - rx)} ${cy}A${rx} 5.4 0 0 ${near ? 0 : 1} ${px(22 + rx)} ${cy}`;
  return `<g class="or-orbit" transform="rotate(-14 22 ${cy})"><path class="or-orbit-edge" d="${from}"/><path class="or-orbit-line" d="${from}"/>${near ? `<path class="or-spark" d="M30 ${px(cy + 0.6)}l1.3 3.1 3.1 1.3 -3.1 1.3 -1.3 3.1 -1.3 -3.1 -3.1 -1.3 3.1 -1.3Z"/>` : ""}</g>`;
}

/** An orb on its stand, `step` notes up the scale; `won`: with its magic. */
export function orbSvg(id: KeeperNoteId, step: number, won: boolean) {
  const r = orbRadius(step),
    cy = px(SEAT - r),
    /** A point of the ball, in parts of its radius. */
    at = (x: number, y: number) => `${px(22 + r * x)} ${px(cy + r * y)}`,
    ball = (kind: string, size = 1) =>
      `<circle class="${kind}" cx="22" cy="${cy}" r="${px(r * size)}"/>`;
  const inside = won
    ? `<g transform="translate(22 ${cy}) scale(${px(r / DRAWN_FOR)})"><g class="or-magic">${magicMarkup(id)}</g></g><path class="or-dust" d="M${at(-0.48, 0.42)}h.01M${at(0.5, -0.46)}h.01M${at(0.6, 0.3)}h.01M${at(-0.24, -0.66)}h.01"/>`
    : `<path class="or-fog" d="M${at(-0.74, 0.34)}Q${at(-0.3, -0.06)} ${at(0, 0.3)}T${at(0.74, 0.22)}M${at(-0.5, 0.66)}Q${at(-0.1, 0.4)} ${at(0.5, 0.62)}"/>`;
  const glass = `${ball("or-ball")}${ball("or-core", 0.92)}${inside}${ball("or-shade")}<path class="or-bounce" d="M${at(-0.55, 0.7)}A${px(r * 0.89)} ${px(r * 0.89)} 0 0 0 ${at(0.55, 0.7)}"/><path class="or-shine" d="M${at(-0.74, -0.2)}A${px(r * 0.77)} ${px(r * 0.77)} 0 0 1 ${at(-0.1, -0.76)}"/><path class="or-spot" d="M${at(-0.74, 0.08)}h.01"/>${ball("or-line")}`;
  const stand = `<path class="or-stand" d="M8.4 34.4Q22 44.6 35.6 34.4L37.4 40Q39 40.4 39 42V51.6Q39 53.6 37 53.6H7Q5 53.6 5 51.6V42Q5 40.4 6.6 40Z"/><path class="or-stand-light" d="M9 35.8Q22 45 35 35.8"/><rect class="or-plate" x="6.8" y="41.4" width="30.4" height="10.6" rx="1.6"/>`;
  return `<svg class="or" viewBox="0 0 44 56" aria-hidden="true">${won ? `<g class="or-rays">${rays(cy, r, step % 2 === 1)}</g>` : ""}${orbit(cy, r, false)}${glass}${orbit(cy, r, true)}${stand}</svg>`;
}

const WIDE = 326,
  TALL = 110,
  /** Where a note's orb stands on the sky: two rows, 38 px a step. */
  place = (i: number) => ({ x: 30 + 38 * i, y: i % 2 ? 22 : 67 }),
  EDGE = "M22 1H304Q325 1 325 22V88Q325 109 304 109H22Q1 109 1 88V22Q1 1 22 1Z",
  INSIDE =
    "M23 5H303Q321 5 321 23V86Q321 104 303 104H23Q5 104 5 86V23Q5 5 23 5Z";

/** The sky's stars: the same every time it opens, none touching another. */
const STARS = (() => {
  const roll = (i: number, k: number) => {
    const v = Math.sin((i + 1) * k) * 43758.5453;
    return v - Math.floor(v);
  };
  const stars: { x: number; y: number; r: number }[] = [];
  for (let i = 0; stars.length < 64; i++) {
    const x = px(11 + roll(i, 12.9898) * 304),
      y = px(9 + roll(i, 78.233) * 91);
    if (stars.every((s) => Math.hypot(s.x - x, s.y - y) > 7))
      stars.push({ x, y, r: [0.45, 0.6, 0.45, 0.8][i % 4]! });
  }
  return stars;
})();
const dots = (stars: typeof STARS) =>
  stars.map(({ x, y, r }) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join("");

/** Stars that twinkle, a few to a picture: each picture fades as a whole, so
 * the phone redraws nothing. */
const twinkles = (turn: number) =>
  `<svg class="sk-twinkle" viewBox="0 0 ${WIDE} ${TALL}" aria-hidden="true">${dots(STARS.filter((_, i) => i % 6 === turn * 2))}</svg>`;

/** The light, the bronze and the soft edges, drawn once for all the keys. */
function paints() {
  const stops = (list: readonly (readonly [number, string])[]) =>
    list.map(([at, tone]) => `<stop offset="${at}" class="${tone}"/>`).join("");
  const blur = (id: string, by: number) =>
    `<filter id="${id}" x="-40%" y="-90%" width="180%" height="280%"><feGaussianBlur stdDeviation="${by}"/></filter>`;
  return `<defs><linearGradient id="sky-bronze" x2="0" y2="1">${stops([
    [0, "bronze-lit"],
    [0.45, "bronze-mid"],
    [1, "bronze-low"],
  ])}</linearGradient><linearGradient id="sky-night" x2="0" y2="1">${stops([
    [0, "night-far"],
    [1, "night-near"],
  ])}</linearGradient><radialGradient id="orb-core" cx=".5" cy=".66" r=".62">${stops(
    [
      [0, "core-in"],
      [1, "core-out"],
    ],
  )}</radialGradient><radialGradient id="orb-shade" cx=".38" cy=".3" r=".75">${stops(
    [
      [0.55, "shade-in"],
      [1, "shade-out"],
    ],
  )}</radialGradient>${blur("sky-soft", 4)}${blur("sky-cloud", 9)}<clipPath id="sky-inside"><path d="${INSIDE}"/></clipPath></defs>`;
}

/** The sky in its bronze frame: the stars, the lines between the notes you
 * have, and under each of those the light its orb throws. */
export function skySvg(
  notes: readonly KeeperNote[],
  mine: ReadonlySet<string>,
) {
  const links = notes
    .slice(1)
    .map((next, i) => {
      const a = place(i),
        b = place(i + 1),
        joined = mine.has(notes[i]!.id) && mine.has(next.id);
      return `<path class="sk-link${joined ? " is-joined" : ""}" d="M${a.x} ${a.y}L${b.x} ${b.y}"/>`;
    })
    .join("");
  const lights = notes
    .map(({ id, color }, i) =>
      mine.has(id)
        ? `<ellipse cx="${place(i).x}" cy="${place(i).y + 30}" rx="24" ry="9" fill="${color}" opacity=".3" filter="url(#sky-soft)"/>`
        : "",
    )
    .join("");
  const stud = (x: number, y: number) =>
    `<path class="sk-stud" d="M${x} ${y - 4}l1.2 2.8 2.8 1.2 -2.8 1.2 -1.2 2.8 -1.2 -2.8 -2.8 -1.2 2.8 -1.2Z"/>`;
  return `<svg class="pz-notes-tray" viewBox="0 0 ${WIDE} ${TALL}" aria-hidden="true">${paints()}<path class="sk-frame" d="${EDGE}"/><path class="sk-lip" d="M2.6 22Q2.6 2.6 22 2.6H304Q323.4 2.6 323.4 22"/><g clip-path="url(#sky-inside)"><path class="sk-night" d="${INSIDE}"/><path class="sk-cloud" d="M-10 96Q80 40 170 62T340 8"/><path class="sk-cloud is-thin" d="M20 110Q120 74 200 78T330 40"/><g class="sk-stars">${dots(STARS.filter((_, i) => i % 2))}</g>${lights}</g><path class="sk-edge" d="${INSIDE}"/>${links}${stud(8.6, 8.6)}${stud(317.4, 8.6)}${stud(8.6, 101)}${stud(317.4, 101)}</svg>${[0, 1, 2].map(twinkles).join("")}`;
}
