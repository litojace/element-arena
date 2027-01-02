/**
 * A small picture as a list of shapes, so one drawing serves both a canvas
 * (`paintParts`) and a page (`partsMarkup`). Painted in the order they come.
 */
type G = CanvasRenderingContext2D;

/** How far along (0..1), the color, and how solid (1 unless said). */
export type Stop = readonly [at: number, color: string, alpha?: number];
/** A plain color, or light across the picture's own px: along a line, or out
 * from a middle to a radius. */
export type Paint =
  | string
  | { line: readonly [number, number, number, number]; stops: readonly Stop[] }
  | { round: readonly [number, number, number]; stops: readonly Stop[] };

export interface Part {
  d: string;
  fill?: Paint;
  /** A line round it, `width` px. */
  ink?: string;
  width?: number;
  alpha?: number;
  /** Where its own 0, 0 is, and its size. */
  at?: { x: number; y: number; size: number };
}

/** A disc, or with `ry` an ellipse, as a path. */
export const disc = (x: number, y: number, r: number, ry = r) =>
  `M${x - r} ${y}a${r} ${ry} 0 1 0 ${2 * r} 0a${r} ${ry} 0 1 0 ${-2 * r} 0Z`;

const withAlpha = (color: string, alpha: number) =>
  `${color}${Math.round(alpha * 255)
    .toString(16)
    .padStart(2, "0")}`;

function canvasPaint(g: G, paint: Paint) {
  if (typeof paint === "string") return paint;
  const light =
    "line" in paint
      ? g.createLinearGradient(...paint.line)
      : g.createRadialGradient(
          paint.round[0],
          paint.round[1],
          0,
          ...paint.round,
        );
  for (const [at, color, alpha = 1] of paint.stops)
    light.addColorStop(at, withAlpha(color, alpha));
  return light;
}

/** On a canvas, round its own 0, 0. */
export function paintParts(g: G, parts: readonly Part[]) {
  for (const { d, fill, ink, width = 1, alpha = 1, at } of parts) {
    const shape = new Path2D(d);
    g.save();
    g.lineCap = g.lineJoin = "round";
    g.globalAlpha *= alpha;
    if (at) {
      g.translate(at.x, at.y);
      g.scale(at.size, at.size);
    }
    if (fill) {
      g.fillStyle = canvasPaint(g, fill);
      g.fill(shape);
    }
    if (ink) {
      g.strokeStyle = ink;
      g.lineWidth = width;
      g.stroke(shape);
    }
    g.restore();
  }
}

let lights = 0;
/** As markup, for inside an `<svg>`. Each picture's lights have their own
 * names: two on one page never share a color. */
export function partsMarkup(parts: readonly Part[]) {
  const defs: string[] = [];
  const markupPaint = (paint: Paint) => {
    if (typeof paint === "string") return paint;
    const id = `part-light-${++lights}`,
      stops = paint.stops
        .map(
          ([at, color, alpha = 1]) =>
            `<stop offset="${at}" stop-color="${color}" stop-opacity="${alpha}"/>`,
        )
        .join("");
    if ("line" in paint) {
      const [x1, y1, x2, y2] = paint.line;
      defs.push(
        `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops}</linearGradient>`,
      );
    } else {
      const [cx, cy, r] = paint.round;
      defs.push(
        `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="${r}">${stops}</radialGradient>`,
      );
    }
    return `url(#${id})`;
  };
  const shapes = parts
    .map(({ d, fill, ink, width = 1, alpha = 1, at }) => {
      const place = at
          ? ` transform="translate(${at.x} ${at.y}) scale(${at.size})"`
          : "",
        line = ink ? ` stroke="${ink}" stroke-width="${width}"` : "",
        solid = alpha < 1 ? ` opacity="${alpha}"` : "";
      return `<path d="${d}" fill="${fill ? markupPaint(fill) : "none"}"${line}${solid}${place}/>`;
    })
    .join("");
  return `<defs>${defs.join("")}</defs><g stroke-linecap="round" stroke-linejoin="round">${shapes}</g>`;
}
