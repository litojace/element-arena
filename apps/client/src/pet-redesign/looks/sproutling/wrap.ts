import type { BodyPaint, BodyView } from "../../../pets/pet-bodies";
import { f, fill, oval } from "../../kit";
import { ROUND, SIDE, TURN } from "../../sproutling-place";
import { put, spotOn, type Ball } from "../around";

/** Sproutling's body as a ball, for what is put round it (around.ts). */
export const BODY: Ball = { x: 50, y: 62, rx: 25, ry: 23 };
export const onBody = (view: BodyView) =>
  spotOn(view, { ...BODY, x: view === "side" ? 49.6 : 50 });
export const outline = (view: BodyView) => (view === "side" ? SIDE : ROUND);
/** What it wears close to its body, cut to its outline. */
export const wrapped = (
  p: BodyPaint,
  view: BodyView,
  name: string,
  svg: string,
) =>
  `<clipPath id="${p.id(`l-${name}`)}"><path d="${outline(view)}"/></clipPath><g clip-path="url(#${p.id(`l-${name}`)})">${svg}</g>`;
/** A band round its body between two heights (degrees up). */
export function band(view: BodyView, low: number, high: number, color: string) {
  const at = onBody(view);
  const edge = (lat: number) =>
    Array.from({ length: 13 }, (_, i) => at(-TURN[view] - 96 + i * 16, lat));
  // Seen a little from above: it dips in the middle.
  const line = (lat: number) =>
    edge(lat).map((s) => `${f(50 + (s.x - 50) * 1.2)} ${f(s.y + s.z * 4)}`);
  return fill(
    `M${line(high).join("L")}L${line(low).reverse().join("L")}Z`,
    color,
  );
}
/** Things lying on its coat: each at its place, as wide as it looks there. */
export const scatter = (
  view: BodyView,
  at: readonly (readonly [lon: number, lat: number, turn?: number])[],
  one: (i: number) => string,
  least = 0.14,
) => {
  const spot = onBody(view);
  return at
    .map(([lon, lat, turn = 0], i) => {
      const s = spot(lon, lat);
      return s.z < least
        ? ""
        : put(put(one(i), 0, 0, { turn }), s.x, s.y, {
            sx: Math.max(0.35, s.wide),
            sy: 1,
          });
    })
    .join("");
};
/** A gore of its coat from its crown to its foot, between two places round it. */
export function gore(view: BodyView, from: number, to: number) {
  const at = onBody(view);
  const side = (lon: number) =>
    [86, 60, 34, 8, -18, -44, -70, -86].map((lat) => {
      const s = at(lon, lat);
      return { x: 50 + (s.x - 50) * 1.16, y: s.y, z: s.z };
    });
  const [l, r] = [side(from), side(to)];
  if (l[3]!.z < 0 && r[3]!.z < 0) return "";
  const line = (pts: readonly { x: number; y: number }[]) =>
    pts.map((s) => `${f(s.x)} ${f(s.y)}`).join("L");
  return `M${line(l)}L${line([...r].reverse())}Z`;
}
/** All of its coat below a line round it at `lat` degrees. */
export function below(view: BodyView, lat: number, color: string) {
  const at = onBody(view);
  const line = Array.from({ length: 13 }, (_, i) => {
    const s = at(-TURN[view] - 96 + i * 16, lat);
    return `${f(50 + (s.x - 50) * 1.3)} ${f(s.y + s.z * 4)}`;
  });
  return fill(`M${line.join("L")}V96H10V60Z`, color);
}
/** A cloud of leaves or fluff: round lobes under one outline. */
export const cloud = (
  lobes: readonly (readonly [x: number, y: number, r: number])[],
  line: string,
  paint: string,
  w = 1.9,
) =>
  lobes.map(([x, y, r]) => oval(x, y, r + w, r * 0.94 + w, line)).join("") +
  lobes.map(([x, y, r]) => oval(x, y, r, r * 0.94, paint)).join("");
