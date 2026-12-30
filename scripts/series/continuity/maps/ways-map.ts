/** One panel of draw-map.ts, as SVG: a place from above, to scale, with
 *  everybody's way through some shots and where the camera stands. */
import { PICTURE } from "../holes";
import type { Spot, Standing } from "../jumps";
import { sizeOf } from "../sizes";
import { text, type Ground, type MappedShot } from "./ground";
import { createLabels, type Labels } from "./map-labels";

type View = Ground["view"];
type Colors = Ground["colors"];
const CAMERA = "#2a4a8a",
  /** Camera places farther off stand so far inside the panel's edge, told by
   *  their distance. */
  INSIDE = 0.45,
  /** Two spots nearer than this are one on the map. */
  SAME = 0.12,
  /** How deep the box is. */
  DEEP = 0.6;

const range = (from: number, to: number) =>
  Array.from(
    { length: Math.floor(to) - Math.ceil(from) + 1 },
    (_, i) => Math.ceil(from) + i,
  );
const grid = ({ left, right, back, front }: View) =>
  [
    ...range(left + 0.4, right - 0.2).map(
      (x) =>
        `<path d="M${x} ${back + 0.25}V${front}" stroke="#000" stroke-opacity=".09" stroke-width=".015"/>${text(x, back + 0.18, String(x), 0.15, 'text-anchor="middle" fill="#777"')}`,
    ),
    ...range(back + 0.4, front - 0.2).map(
      (y) =>
        `<path d="M${left} ${y}H${right}" stroke="#000" stroke-opacity=".09" stroke-width=".015"/>${text(left + 0.06, y - 0.04, String(y), 0.15, 'fill="#777"')}`,
    ),
  ].join("");
/** (An <svg> of its own cuts off what reaches past the panel.) */
function place({ view, floor, drawn }: Ground) {
  const [x, y, w, h] = [
    ...[view.left, view.back],
    ...[view.right - view.left, view.front - view.back],
  ];
  return `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${x} ${y} ${w} ${h}"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${floor}"/>${drawn}${grid(view)}</svg>`;
}

interface Stop extends Spot {
  shots: string[];
}
/** Its places in their order, each named by the shots it is there in. */
function stopsOf(who: string, shots: readonly MappedShot[]) {
  const stops: Stop[] = [];
  for (const { shot, start, end } of shots)
    for (const { at } of [start, end].flatMap((all: readonly Standing[]) =>
      all.filter((it) => it.who === who),
    )) {
      if (!at) continue;
      const last = stops.at(-1);
      if (last && Math.hypot(last.x - at.x, last.y - at.y) < SAME) {
        if (!last.shots.includes(shot)) last.shots.push(shot);
      } else stops.push({ ...at, shots: [shot] });
    }
  return stops;
}
const named = (shots: readonly string[]) =>
  shots.length > 2 ? `${shots[0]}–${shots.at(-1)}` : shots.join(", ");

function way(
  who: string,
  color: string,
  shots: readonly MappedShot[],
  labels: Labels,
) {
  const stops = stopsOf(who, shots),
    wide = 2 * sizeOf("box").half;
  if (!stops.length) return "";
  const lines = stops.slice(1).map((to, i) => {
      const from = stops[i],
        // Over a cut nothing shows it on its way.
        unseen = !to.shots.some((shot) => from.shots.includes(shot));
      return `<path d="M${from.x} ${from.y}L${to.x} ${to.y}" stroke="${color}" stroke-width=".045" ${unseen ? 'stroke-dasharray=".04 .09"' : ""} marker-end="url(#to-${who})"/>`;
    }),
    dots = stops.map(({ x, y, shots }) =>
      who === "box"
        ? `<rect x="${x - wide / 2}" y="${y - DEEP / 2}" width="${wide}" height="${DEEP}" fill="${color}" fill-opacity=".12" stroke="${color}" stroke-width=".025"/>${labels.at(x, y, named(shots), color, DEEP / 2)}`
        : `<circle cx="${x}" cy="${y}" r=".1" fill="${color}"/>${labels.at(x, y, named(shots), color)}`,
    );
  return `<g fill="none">${lines.join("")}</g>${dots.join("")}`;
}
/** Where the camera stands, or, too far off, on the panel's edge. */
function cameras(
  shots: readonly MappedShot[],
  { right, front }: View,
  labels: Labels,
) {
  const places = new Map<
    string,
    { x: number; y: number; along: boolean; shots: string[] }
  >();
  for (const { shot, lenses } of shots) {
    if (!lenses) continue;
    const { eye, looks } = lenses[0],
      x = Math.min(eye.x, right - INSIDE),
      y = Math.min(eye.y, front - INSIDE),
      key = [looks, x.toFixed(1), eye.y, eye.x > x ? eye.x : ""].join(" "),
      known = places.get(key) ?? {
        ...{ x, y, along: looks !== "wall", shots: [] as string[] },
      };
    known.shots.push(shot);
    places.set(key, known);
  }
  return [...places.values()]
    .map(
      ({ x, y, along, shots }) =>
        `<g transform="translate(${x} ${y})"><path d="M0 0L.42 -.2V.2Z" transform="rotate(${along ? 180 : -90})" fill="${CAMERA}" opacity=".55"/><circle r=".07" fill="${CAMERA}"/></g>${labels.at(x, y, named(shots), CAMERA)}`,
    )
    .join("");
}
/** From where to where along the place a shot's last picture shows, as deep in
 *  it as they stand. None if it looks along the place. */
function shows({ views, end }: MappedShot) {
  const spots = end.flatMap(({ at }) => (at ? [at] : []));
  if (!spots.length) return;
  const y = spots.reduce((sum, at) => sum + at.y, 0) / spots.length,
    [a, b] = [0, 1].map((x) => views.end.lands({ x, y, up: 0 }));
  if (!a || !b || Math.abs(a.size - b.size) > 1) return;
  const each = b.x - a.x;
  return { from: -a.x / each, to: (PICTURE.width - a.x) / each };
}
/** One line a shot, on the map's own scale: from the ring at its first frame
 *  to the dot at its last. Where the ring isn't under the dot above it,
 *  somebody jumped. */
const LINE = 0.34;
function shotLine(
  shot: MappedShot,
  y: number,
  { left, right }: View,
  colors: Colors,
) {
  const { shot: name, start, end } = shot,
    seen = shows(shot),
    spotOf = (who: string, all: readonly Standing[]) =>
      all.find((it) => it.who === who)?.at,
    ways = Object.entries(colors).map(([who, color], k, all) => {
      const [from, to] = [spotOf(who, start), spotOf(who, end)],
        own = y + (k - (all.length - 1) / 2) * 0.045;
      return [
        from && to
          ? `<path d="M${from.x} ${own}H${to.x}" stroke="${color}" stroke-width=".035"/>`
          : "",
        from
          ? `<circle cx="${from.x}" cy="${own}" r=".055" fill="#fff" stroke="${color}" stroke-width=".025"/>`
          : "",
        to ? `<circle cx="${to.x}" cy="${own}" r=".05" fill="${color}"/>` : "",
      ].join("");
    }),
    picture =
      seen &&
      `<rect x="${seen.from}" y="${y - LINE / 2}" width="${seen.to - seen.from}" height="${LINE}" fill="${CAMERA}" opacity=".12"/>`;
  return `${picture ?? ""}<path d="M${left} ${y + LINE / 2}H${right}" stroke="#000" stroke-opacity=".12" stroke-width=".01"/>${text(left + 0.08, y + 0.05, name, 0.17, 'font-weight="700"')}${ways.join("")}`;
}
/** `wide` pixels wide, at `down` pixels down. */
export function panel(
  shots: readonly MappedShot[],
  ground: Ground,
  wide: number,
  down: number,
) {
  const { view, colors } = ground,
    w = view.right - view.left,
    h = view.front - view.back + (shots.length + 0.3) * LINE,
    tall = (h * wide) / w,
    labels = createLabels(),
    each = Object.entries(colors),
    tips = each.map(
      ([who, color]) =>
        `<marker id="to-${who}" viewBox="0 0 4 4" refX="5" refY="2" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L4 2L0 4Z" fill="${color}"/></marker>`,
    );
  return {
    tall,
    svg: `<svg y="${down}" width="${wide}" height="${tall}" viewBox="${view.left} ${view.back} ${w} ${h}"><defs>${tips.join("")}</defs>${place(ground)}${each
      .map(([who, color]) => way(who, color, shots, labels))
      .join("")}${cameras(shots, view, labels)}${shots
      .map((shot, i) =>
        shotLine(shot, view.front + (i + 0.6) * LINE, view, colors),
      )
      .join("")}</svg>`,
  };
}
/** Whose color is which. */
export const legend = (colors: Colors) =>
  Object.entries(colors)
    .map(([who, color]) => `<tspan fill="${color}">● ${who}  </tspan>`)
    .join("");
