/**
 * The brushes the skill and rite tiles are painted with. A tile is painted
 * once by a script and shown as a picture, so it may be as rich as it likes:
 * materials are gradients, shade and light are clipped to the shape they lie
 * on, and an outline is a dark shade of the thing's own colour, heavier below
 * and on the right, where no light falls. The light comes from the top left.
 */
export { at } from "./kit";

const defs = new Map<string, string>();

/** Keeps a definition once, whoever asks for it, and gives back its id. */
function keep(kind: string, body: (id: string) => string) {
  const text = body("");
  let hash = 5381;
  for (const c of text) hash = (hash * 33 + c.charCodeAt(0)) >>> 0;
  const id = `${kind}${hash.toString(36)}`;
  if (!defs.has(id)) defs.set(id, body(id));
  return id;
}
/** The definitions `art` points at, and those they point at themselves. */
export function defsFor(art: string) {
  const found = new Map<string, string>();
  const look = (text: string) => {
    for (const [, id] of text.matchAll(/url\(#([^)]+)\)/g)) {
      const def = defs.get(id!);
      if (!def || found.has(id!)) continue;
      found.set(id!, def);
      look(def);
    }
  };
  look(art);
  return `<defs>${[...found.values()].join("")}</defs>`;
}

/** Colour stops, evenly spread, or each with its own place: "#fff@30". An
 * opacity follows the colour: "#ffffff/0@100". */
type Stops = readonly string[];
const stops = (list: Stops) =>
  list
    .map((stop, i) => {
      const [paint, place] = stop.split("@");
      const [color, opacity] = paint!.split("/");
      const at = place ?? Math.round((i / (list.length - 1)) * 100);
      return `<stop offset="${at}%" stop-color="${color}"${opacity ? ` stop-opacity="${opacity}"` : ""}/>`;
    })
    .join("");
/** How far one tone runs into the next, each side of where they meet (%). */
const MELTS = 7;
/**
 * A material in two or three clear tones, as the champions and the effects
 * are coloured: the light, the thing's own colour, its shade.
 */
function tones(list: Stops): Stops {
  if (list.length < 3 || list.some((stop) => stop.includes("/"))) return list;
  const own = list.slice(0, 3).map((stop, i) => {
    const [color, place] = stop.split("@");
    return { color, place: Number(place ?? (i / (list.length - 1)) * 100) };
  });
  return own.flatMap(({ color, place }, i) => {
    const [before, after] = [own[i - 1], own[i + 1]].map(
      (next) => next && (next.place + place) / 2,
    );
    return [
      `${color}@${before === undefined ? 0 : before + MELTS}`,
      `${color}@${after === undefined ? 100 : after - MELTS}`,
    ];
  });
}

type Box = readonly [number, number, number, number];
const blend = (list: Stops, [x1, y1, x2, y2]: Box) =>
  `url(#${keep("l", (id) => `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops(list)}</linearGradient>`)})`;
/** From the light to the shade, across the box of what it fills. */
export const lin = (list: Stops, box: Box = [0.15, 0, 0.85, 1]) =>
  blend(tones(list), box);
/** Round forms: the first colour where the light strikes. */
export const rad = (list: Stops, cx = 0.36, cy = 0.3, r = 0.78) =>
  `url(#${keep("r", (id) => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops(tones(list))}</radialGradient>`)})`;

export const path = (d: string, fill: string, more = "") =>
  `<path d="${d}" fill="${fill}" ${more}/>`;
export const stroke = (d: string, color: string, width: number, more = "") =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
/** `art`, cut to the outline `d`. */
export const within = (d: string, art: string) =>
  `<g clip-path="url(#${keep("c", (id) => `<clipPath id="${id}"><path d="${d}"/></clipPath>`)})">${art}</g>`;
export const oval = (cx: number, cy: number, rx: number, ry = rx) =>
  `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${rx * 2} 0a${rx} ${ry} 0 1 0 ${-rx * 2} 0Z`;

interface Form {
  /** The outline: a dark shade of the thing's own colour. */
  edge: string;
  /** Its width towards the light. */
  w?: number;
  /** Shade, light and pattern on it, cut to its shape. */
  on?: string;
  /** Light of the place behind, along the side away from the light. */
  rim?: string;
  /** How far the shape is turned by what it stands in: the light is not. */
  turn?: number;
}
/** A solid thing: its shape, its material, what lies on it, its outline. */
export function solid(
  d: string,
  fill: string,
  { edge, w = 1, on = "", rim, turn = 0 }: Form,
) {
  const a = (-turn * Math.PI) / 180;
  const [dx, dy] = [0.42, 0.72].map((v) => v * w);
  const x = dx! * Math.cos(a) - dy! * Math.sin(a);
  const y = dx! * Math.sin(a) + dy! * Math.cos(a);
  const pen = `stroke="${edge}" stroke-width="${(w * 1.05).toFixed(2)}" stroke-linejoin="round" stroke-linecap="round"`;
  return (
    `<path d="${d}" fill="${edge}" ${pen} transform="translate(${x.toFixed(2)} ${y.toFixed(2)})"/>` +
    path(d, fill) +
    within(
      d,
      on +
        (rim
          ? stroke(
              d,
              lin([`${rim}/0@45`, `${rim}/.9@100`]),
              2.6,
              `transform="translate(${(-x * 0.4).toFixed(2)} ${(-y * 0.4).toFixed(2)})"`,
            )
          : ""),
    ) +
    `<path d="${d}" fill="none" ${pen}/>`
  );
}

/** A soft pool of light, gone at its edge. */
export const glow = (
  x: number,
  y: number,
  rx: number,
  color: string,
  strength = 0.6,
  ry = rx,
) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${rad([`${color}/${strength}`, `${color}/${strength * 0.45}@45`, `${color}/0`], 0.5, 0.5, 0.5)}"/>`;
/** The shadow where a thing stands. */
export const contact = (x: number, y: number, rx: number, ry: number) =>
  glow(x, y, rx, "#05030f", 0.85, ry);

export type Point = readonly [x: number, y: number, width: number];
/** A band through `points`, as wide at each as it says: it tapers and flows. */
export function band(points: readonly Point[], grow = 1, crisp = false) {
  const sides = points.map(([x, y, w], i) => {
    const [ax, ay] = points[Math.max(0, i - 1)]!;
    const [bx, by] = points[Math.min(points.length - 1, i + 1)]!;
    const long = Math.hypot(bx - ax, by - ay) || 1;
    const [nx, ny] = [
      (-(by - ay) / long) * w * grow,
      ((bx - ax) / long) * w * grow,
    ];
    return [
      [x + nx / 2, y + ny / 2],
      [x - nx / 2, y - ny / 2],
    ] as const;
  });
  const run = (list: readonly (readonly number[])[]) =>
    list
      .map(([x, y], i) => {
        if (!i) return `${x!.toFixed(2)} ${y!.toFixed(2)}`;
        if (crisp) return `L${x!.toFixed(2)} ${y!.toFixed(2)}`;
        const [p0, p1, p2, p3] = [i - 2, i - 1, i, i + 1].map(
          (n) => list[Math.min(list.length - 1, Math.max(0, n))]!,
        );
        const c = [
          p1![0]! + (p2![0]! - p0![0]!) / 6,
          p1![1]! + (p2![1]! - p0![1]!) / 6,
          p2![0]! - (p3![0]! - p1![0]!) / 6,
          p2![1]! - (p3![1]! - p1![1]!) / 6,
        ].map((v) => v.toFixed(2));
        return `C${c[0]} ${c[1]} ${c[2]} ${c[3]} ${x!.toFixed(2)} ${y!.toFixed(2)}`;
      })
      .join("");
  return `M${run(sides.map((s) => s[0]))}L${run([...sides].reverse().map((s) => s[1]))}Z`;
}
interface Energy {
  halo: string;
  body: string;
  edge: string;
  core?: string;
  crisp?: boolean;
}
/** Energy along a line: a halo in layers, a body, a core white with heat. */
export const energy = (
  points: readonly Point[],
  { halo, body, edge, core = "#fffdf0", crisp = true }: Energy,
) =>
  [9, 7.4, 6, 4.6, 3.3, 2.1]
    .map((width) =>
      stroke(band(points, 1, crisp), halo, width, 'opacity=".075"'),
    )
    .join("") +
  path(
    band(points, 1, crisp),
    body,
    `stroke="${edge}" stroke-width="1" stroke-linejoin="round"`,
  ) +
  path(band(points, 0.42, crisp), core);
/** Lightning, gold as Voltkit's. */
export const spark = (points: readonly Point[]) =>
  energy(points, {
    halo: "#ffd24a",
    body: lin(["#fff0a0", "#ffc52e", "#ff9d1c"]),
    edge: "#b35a08",
  });

/** A far shape of the place, softly lit from above. */
export const far = (d: string, top: string, foot: string, more = "") =>
  path(d, lin([top, foot], [0, 0, 0, 1]), more);
/** The sky of a place: its colours top to foot, and where its light is. */
export const sky = (
  colors: Stops,
  light: string,
  x = 14,
  y = 6,
  strength = 0.6,
) =>
  `<rect width="64" height="64" fill="${blend(colors, [0.2, 0, 0.5, 1])}"/>` +
  glow(x, y, 46, light, strength);
/** The tile's corners, a little darker, so the eye goes to the thing. */
export const VIGNETTE = `<rect width="64" height="64" fill="${rad(["#000/0@62", "#05030f/.5"], 0.5, 0.46, 0.75)}"/>`;
