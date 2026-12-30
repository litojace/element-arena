/** The kitchen from above, to scale, with everybody's way through some shots
 *  and where the camera stands: one panel of draw-ways.mts, as SVG. */
import type { Spot, Standing } from "../../../continuity/jumps";
import type { ReadShot } from "../film/read-staged";
import {
  BAG,
  BARE_CAKE,
  BENCH,
  BOX,
  CAKE,
  CAKE_BOX,
  DOOR,
  OVEN,
  ROOM,
  SACK,
  WALL_Y,
  type Block,
} from "../kitchen-map";
import { createLabels, type Labels } from "./map-labels";

const INK = "#2b1a12",
  COLORS: Readonly<Record<string, string>> = {
    ...{ cindrake: "#e8501e", mossloth: "#5f7a35", voltkit: "#c08a00" },
    ...{ pyranda: "#96301a", box: "#6b4423", chestnut: "#3a1c10" },
  };
/** The piece of floor a panel shows, in the kitchen's units. */
export const VIEW = { left: -5.6, right: 8.4, back: -2.1, front: 4.6 } as const;
/** Camera places farther off stand on this line, told by their distance. */
const EDGE = { front: 4.15, right: 7.9 } as const;
/** Two spots nearer than this are one on the map. */
const SAME = 0.12;

const text = (x: number, y: number, s: string, size = 0.17, more = "") =>
  `<text x="${x.toFixed(2)}" y="${y.toFixed(2)}" font-size="${size}" ${more}>${s}</text>`;
const block = ({ x, y, wide, deep }: Block, fill: string, name: string) =>
  `<rect x="${x - wide / 2}" y="${y - deep / 2}" width="${wide}" height="${deep}" fill="${fill}" stroke="${INK}" stroke-width=".02"/>${text(x, y + 0.05, name, 0.13, 'text-anchor="middle"')}`;

function room() {
  const grid: string[] = [];
  for (let x = -5; x <= 8; x++)
    grid.push(
      `<path d="M${x} ${VIEW.back + 0.25}V${VIEW.front}" stroke="#000" stroke-opacity=".09" stroke-width=".015"/>${text(x, VIEW.back + 0.18, String(x), 0.15, 'text-anchor="middle" fill="#777"')}`,
    );
  for (let y = -1; y <= 4; y++)
    grid.push(
      `<path d="M${VIEW.left} ${y}H${VIEW.right}" stroke="#000" stroke-opacity=".09" stroke-width=".015"/>${text(VIEW.left + 0.06, y - 0.04, String(y), 0.15, 'fill="#777"')}`,
    );
  return `<rect x="${VIEW.left}" y="${VIEW.back}" width="${VIEW.right - VIEW.left}" height="${VIEW.front - VIEW.back}" fill="#fbf7ef"/>
<rect x="${ROOM.left}" y="${WALL_Y - 0.1}" width="${VIEW.right - ROOM.left}" height=".1" fill="#9fc9bb"/>${text(1.2, WALL_Y + 0.2, "cupboards", 0.16, 'fill="#5d8a7c"')}
<rect x="${DOOR.x - DOOR.wide / 2}" y="${WALL_Y - 0.12}" width="${DOOR.wide}" height=".14" fill="#7a4a2a"/>${text(DOOR.x, WALL_Y + 0.2, "door", 0.16, 'text-anchor="middle"')}
<rect x="${OVEN.left}" y="${OVEN.back}" width="${OVEN.face - OVEN.left}" height="${OVEN.front - OVEN.back}" fill="#5c5a63"/><rect x="${OVEN.face - 0.3}" y="${OVEN.mouth.back}" width=".3" height="${OVEN.mouth.front - OVEN.mouth.back}" fill="#ff5a2a"/>${text(-5.1, 0.6, "oven", 0.2, 'fill="#fff"')}
<rect x="${BENCH.left}" y="${BENCH.back}" width="${BENCH.right - BENCH.left}" height="${BENCH.front - BENCH.back}" fill="#eed9b6" stroke="${INK}" stroke-width=".025"/>
${grid.join("")}${block(SACK, "#f7f1e4", "flour")}${block(CAKE, "#ffc9d6", "cake")}${block(CAKE_BOX, "#fffdf6", "box")}${block(BARE_CAKE, "#ffe3b0", "")}<circle cx="${BAG.x}" cy="${BAG.y}" r=".11" fill="#f6dfae" stroke="${INK}" stroke-width=".02"/>`;
}

interface Stop extends Spot {
  shots: string[];
}
/** Its places in their order, each named by the shots it is there in. */
function stopsOf(who: string, shots: readonly ReadShot[]) {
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

function way(who: string, shots: readonly ReadShot[], labels: Labels) {
  const stops = stopsOf(who, shots),
    color = COLORS[who];
  if (!stops.length) return "";
  const lines = stops.slice(1).map((to, i) => {
      const from = stops[i],
        // Over a cut nothing shows it on its way.
        unseen = !to.shots.some((shot) => from.shots.includes(shot));
      return `<path d="M${from.x} ${from.y}L${to.x} ${to.y}" stroke="${color}" stroke-width=".045" ${unseen ? 'stroke-dasharray=".04 .09"' : ""} marker-end="url(#to-${who})"/>`;
    }),
    dots = stops.map(({ x, y, shots }) =>
      who === "box"
        ? `<rect x="${x - BOX.wide / 2}" y="${y - BOX.deep / 2}" width="${BOX.wide}" height="${BOX.deep}" fill="${color}" fill-opacity=".12" stroke="${color}" stroke-width=".025"/>${labels.at(x, y, named(shots), color, BOX.deep / 2)}`
        : `<circle cx="${x}" cy="${y}" r=".1" fill="${color}"/>${labels.at(x, y, named(shots), color)}`,
    );
  return `<g fill="none">${lines.join("")}</g>${dots.join("")}`;
}
/** Where the camera stands, or, too far off, on the panel's edge. */
function cameras(shots: readonly ReadShot[], labels: Labels) {
  const places = new Map<string, { x: number; y: number; shots: string[] }>();
  for (const { shot, lenses } of shots) {
    const { eye, looks } = lenses[0],
      x = Math.min(eye.x, EDGE.right),
      y = Math.min(eye.y, EDGE.front),
      key = `${looks} ${x.toFixed(1)} ${eye.y} ${eye.x > EDGE.right ? eye.x : ""}`,
      known = places.get(key) ?? { x, y, shots: [] as string[] };
    known.shots.push(shot);
    places.set(key, known);
  }
  return [...places.entries()]
    .map(([key, { x, y, shots }]) => {
      const turn = key.startsWith("wall") ? -90 : 180;
      return `<g transform="translate(${x} ${y})"><path d="M0 0L.42 -.2V.2Z" transform="rotate(${turn})" fill="#2a4a8a" opacity=".55"/><circle r=".07" fill="#2a4a8a"/></g>${labels.at(x, y, named(shots), "#2a4a8a")}`;
    })
    .join("");
}
/** One line a shot, on the map's own scale along the bench: from the ring at
 *  its first frame to the dot at its last. Where the ring isn't under the dot
 *  above it, somebody jumped. */
const LINE = 0.34;
function lines(shots: readonly ReadShot[]) {
  const rows = shots.map(({ shot, start, end }, i) => {
    const y = VIEW.front + (i + 0.6) * LINE,
      ways = Object.entries(COLORS).flatMap(([who, color], k) => {
        const spot = (all: readonly Standing[]) =>
            all.find((it) => it.who === who)?.at,
          [from, to] = [spot(start), spot(end)],
          own = y + (k - 2.5) * 0.045;
        return [
          from && to
            ? `<path d="M${from.x} ${own}H${to.x}" stroke="${color}" stroke-width=".035"/>`
            : "",
          from
            ? `<circle cx="${from.x}" cy="${own}" r=".055" fill="#fff" stroke="${color}" stroke-width=".025"/>`
            : "",
          to
            ? `<circle cx="${to.x}" cy="${own}" r=".05" fill="${color}"/>`
            : "",
        ];
      });
    return `<path d="M${VIEW.left} ${y + LINE / 2}H${VIEW.right}" stroke="#000" stroke-opacity=".12" stroke-width=".01"/>${text(VIEW.left + 0.08, y + 0.05, shot, 0.17, 'font-weight="700"')}${ways.join("")}`;
  });
  return rows.join("");
}
/** `wide` pixels wide, at `down` pixels down. */
export function panel(shots: readonly ReadShot[], wide: number, down: number) {
  const w = VIEW.right - VIEW.left,
    h = VIEW.front - VIEW.back + (shots.length + 0.3) * LINE,
    tall = (h * wide) / w,
    labels = createLabels(),
    tips = Object.entries(COLORS).map(
      ([who, color]) =>
        `<marker id="to-${who}" viewBox="0 0 4 4" refX="5" refY="2" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L4 2L0 4Z" fill="${color}"/></marker>`,
    );
  return {
    tall,
    svg: `<svg y="${down}" width="${wide}" height="${tall}" viewBox="${VIEW.left} ${VIEW.back} ${w} ${h}"><defs>${tips.join("")}</defs>${room()}${Object.keys(
      COLORS,
    )
      .map((who) => way(who, shots, labels))
      .join("")}${cameras(shots, labels)}${lines(shots)}</svg>`,
  };
}
/** Whose color is which. */
export const legend = () =>
  Object.entries(COLORS)
    .map(([who, color]) => `<tspan fill="${color}">● ${who}  </tspan>`)
    .join("");
