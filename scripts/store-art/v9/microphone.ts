/**
 * The microphones of the v9 store art, in the units of the champion that
 * holds them: a steel mesh ball with light on it, a collar and a tapered
 * grip, and a tipped stand on a round foot.
 */
import { EL, INK, mix } from "../v7/kit";
import { token } from "../../app-store/tokens";
import type { Point } from "../v8/cast";

const f = (v: number) => +v.toFixed(2);
const STEEL = token("ui-dim");
const BLACK = token("ink-3");
/** The outline of a champion (art-outline.ts), so what it holds matches. */
const EDGE = `stroke="${INK}" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"`;

const gradient = (id: string, line: string, stops: [number, string][]) =>
  `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" ${line}>${stops
    .map(([at, color]) => `<stop offset="${at}" stop-color="${color}"/>`)
    .join("")}</linearGradient>`;

/** Puts art drawn upright about (0, 0), its ball at the top, at `at` and leaning towards `to`. */
const leaning = (at: Point, to: Point, art: string) =>
  `<g transform="translate(${f(at.x)} ${f(at.y)}) rotate(${f((Math.atan2(to.x - at.x, at.y - to.y) * 180) / Math.PI)})">${art}</g>`;

/** The ball (r across half) with its mesh and collar, its middle at (0, 0). */
function ball(id: string, r: number) {
  const mesh = [-0.6, -0.2, 0.2, 0.6]
    .map(
      (k) =>
        `<path d="M${f(-r)} ${f(k * r - r * 0.5)}L${f(r)} ${f(k * r + r * 0.5)}M${f(-r)} ${f(k * r + r * 0.5)}L${f(r)} ${f(k * r - r * 0.5)}"/>`,
    )
    .join("");
  return `<defs><radialGradient id="${id}-ball" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="${STEEL}"/><stop offset="1" stop-color="${mix(STEEL, 45, INK)}"/></radialGradient><clipPath id="${id}-round"><circle r="${r}"/></clipPath></defs>
    <circle r="${r}" fill="url(#${id}-ball)" stroke="none"/>
    <g clip-path="url(#${id}-round)" fill="none" stroke="${INK}" stroke-opacity=".38" stroke-width=".7">${mesh}</g>
    <ellipse cx="${f(-r * 0.34)}" cy="${f(-r * 0.42)}" rx="${f(r * 0.3)}" ry="${f(r * 0.2)}" transform="rotate(-32 ${f(-r * 0.34)} ${f(-r * 0.42)})" fill="#fff" fill-opacity=".85" stroke="none"/>
    <circle r="${r}" fill="none" ${EDGE}/>
    <rect x="${f(-r * 0.74)}" y="${f(r * 0.72)}" width="${f(r * 1.48)}" height="${f(r * 0.44)}" rx="${f(r * 0.2)}" fill="${STEEL}" ${EDGE}/>`;
}

/** The grip under the ball, down to `long` below its middle, tapering. */
const grip = (id: string, r: number, long: number, light: string) =>
  `<defs>${gradient(
    `${id}-grip`,
    `x1="${f(-r * 0.6)}" y1="0" x2="${f(r * 0.6)}" y2="0"`,
    [
      [0, mix(BLACK, 70, "#fff")],
      [0.4, BLACK],
      [1, INK],
    ],
  )}</defs><path d="M${f(-r * 0.62)} ${f(r)}L${f(-r * 0.42)} ${f(long)}Q0 ${f(long + r * 0.36)} ${f(r * 0.42)} ${f(long)}L${f(r * 0.62)} ${f(r)}Z" fill="url(#${id}-grip)" ${EDGE}/><circle cy="${f(r * 1.75)}" r="${f(r * 0.15)}" fill="${light}" stroke="none"/>`;

/** A microphone held at `paw`, its ball at `mouth`. */
export function heldMicrophone(id: string, paw: Point, mouth: Point, r = 6) {
  const long = Math.hypot(paw.x - mouth.x, paw.y - mouth.y) + 3;
  // Drawn hanging below its ball, turned so that the grip runs to the paw.
  const up = { x: 2 * mouth.x - paw.x, y: 2 * mouth.y - paw.y };
  return leaning(mouth, up, grip(id, r, long, EL("nature")) + ball(id, r));
}

/** A microphone on a stand tipped over from its `foot`, its ball at `mouth`. */
export function tippedStand(id: string, foot: Point, mouth: Point, r = 6.4) {
  const long = Math.hypot(foot.x - mouth.x, foot.y - mouth.y);
  const up = { x: 2 * mouth.x - foot.x, y: 2 * mouth.y - foot.y };
  const pole = (x: number, color: string, width: number, to = long) =>
    `<path d="M${x} ${f(r * 3)}V${f(to)}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/>`;
  // The foot lies on the floor under the pole: a heavy round plate.
  const plate =
    `<ellipse cx="${f(foot.x)}" cy="${f(foot.y + 1.6)}" rx="11" ry="3.6" fill="${INK}" ${EDGE}/>` +
    `<ellipse cx="${f(foot.x)}" cy="${f(foot.y)}" rx="11" ry="3.6" fill="${BLACK}" ${EDGE}/>` +
    `<path d="M${f(foot.x - 8)} ${f(foot.y - 0.9)}Q${f(foot.x - 3)} ${f(foot.y - 2.7)} ${f(foot.x + 3)} ${f(foot.y - 2.4)}" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1" stroke-linecap="round"/>`;
  return (
    plate +
    leaning(
      mouth,
      up,
      pole(0, INK, 5.2) +
        pole(0, STEEL, 2.4) +
        pole(-0.6, "#fff", 0.7, long * 0.96) +
        `<rect x="-3" y="${f(long * 0.72)}" width="6" height="5" rx="1.6" fill="${BLACK}" ${EDGE}/>` +
        grip(id, r, r * 3.4, token("hot")) +
        ball(id, r),
    )
  );
}
