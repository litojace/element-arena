import type { CharacterId } from "@arena/shared";
import { redesignOf } from "../champion-redesign/registry";
import type { Kit } from "./modern-designs";

type Point = readonly [x: number, y: number];
type Pen = Pick<Kit, "line" | "circle" | "path" | "ink">;
const STUD = "#f3c15a";

/** A strap of a costume's own cloth that holds `thing`, along `run`. */
export const strap = (k: Pen, thing: string, run: string, cloth: string) =>
  `<g data-strap="${thing}">${k.line(run, k.ink, 5.4)}${k.line(run, cloth, 3.6)}</g>`;

/**
 * What is tied onto a wing itself, so that it lifts and beats with it: drawn on
 * the wing's own layer where a back piece has another (skin-piece-layer.ts).
 */
export const onTheWing = (svg: string) => `<g data-on-wing="1">${svg}</g>`;
export const isOnTheWing = (svg: string) => svg.includes("data-on-wing");

/** A strap over a thing at (x, y), studded down `half` its length to each side. */
export const studdedDown = (
  k: Pen,
  thing: string,
  [x, y]: Point,
  cloth: string,
  half = 8.5,
) =>
  strap(
    k,
    thing,
    `M${x - half} ${y - 0.5}Q${x} ${y + 2} ${x + half} ${y - 0.5}`,
    cloth,
  ) +
  [-half, half]
    .map((out) => k.circle(x + out, y - 0.5, 1.3, STUD, k.ink, 0.5))
    .join("");

/**
 * The same round what lies on a redesigned champion's back, only from behind:
 * wide enough that its studs are on the costume (or the shell, moss or scales
 * under it), clear of the thing and of the wings.
 */
export const strappedAcross = (
  k: Pen & Pick<Kit, "id" | "back">,
  thing: string,
  at: Point,
  half: number,
  cloth: string,
) => (k.back && redesignOf(k.id) ? studdedDown(k, thing, at, cloth, half) : "");

/**
 * Two straps at the `ends` of a thing's rim that go `up` over the top of what
 * it hangs on, on a redesigned champion's back.
 */
export function overTop(
  k: Pen & Pick<Kit, "id" | "back">,
  thing: string,
  ends: readonly [number, number],
  rim: number,
  up: number,
  cloth: string,
) {
  if (!k.back || !redesignOf(k.id)) return "";
  const run = ends.map(
    (x) => `M${x} ${rim + 2}Q${x - 1} ${rim - up / 2} ${x + 2} ${rim - up}`,
  );
  return strap(k, thing, run.join(""), cloth);
}

/** The bow a cord is tied in, onto what a redesigned champion has on its back. */
export function cordKnot(
  k: Pen & Pick<Kit, "id">,
  thing: string,
  [x, y]: Point,
  cord: string,
) {
  if (!redesignOf(k.id)) return "";
  const loop = (s: number) =>
    k.path(
      `M${x} ${y}Q${x + s * 4} ${y - 6} ${x + s * 8} ${y - 3}Q${x + s * 7} ${y + 2} ${x} ${y}Z`,
      "none",
      k.ink,
      2.6,
    ) +
    k.path(
      `M${x} ${y}Q${x + s * 4} ${y - 6} ${x + s * 8} ${y - 3}Q${x + s * 7} ${y + 2} ${x} ${y}Z`,
      "none",
      cord,
      1.4,
    );
  return `<g data-strap="${thing}">${loop(-1)}${loop(1)}${k.circle(x, y, 1.9, cord, k.ink, 0.6)}</g>`;
}

/**
 * Where a cord goes round a redesigned champion's tail, from the inside of its
 * curl to the outside, where what hangs from it is tied (from the front).
 */
const ROUND_THE_TAIL: Partial<Record<CharacterId, readonly [Point, Point]>> = {
  pangrove: [
    [151, 132.5],
    [168, 135],
  ],
};
/** That cord, for a lantern on the tail (skin-art.ts, `lantern-tassels`). */
export function tailCord(id: CharacterId, ink: string, cord: string) {
  const ends = redesignOf(id) && ROUND_THE_TAIL[id];
  if (!ends) return "";
  const [[x0, y0], [x1, y1]] = ends,
    run = `M${x0} ${y0}Q${(x0 + x1) / 2} ${(y0 + y1) / 2 + 4} ${x1} ${y1}`;
  return (
    `<g data-strap="lantern" fill="none"><path d="${run}" stroke="${ink}" stroke-width="3.8"/>` +
    `<path d="${run}" stroke="${cord}" stroke-width="2"/><circle cx="${x1}" cy="${y1}" r="1.9" fill="${cord}" stroke="${ink}" stroke-width="0.8"/></g>`
  );
}
