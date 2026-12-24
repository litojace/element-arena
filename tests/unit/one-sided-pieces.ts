import { shapesOf } from "../../apps/client/src/skins/svg-points";

/** One shape of a drawing: its paint and its box on the canvas. */
interface Shape {
  paint: string;
  w: number;
  h: number;
  x: number;
  y: number;
}
interface FrontAndBack {
  front: string;
  back: string;
}
const MIDDLE = 100;
/** How far from the middle a shape has to be to count as on one side. */
const ASIDE = 5;
/** Thinner than this is a stitch, a crease or a highlight, not a piece. */
const PIECE = 3;
/** How closely the two halves of a pair have to match, across the middle. */
const TWIN = 5;
const near = (a: number, b: number, by: number) => Math.abs(a - b) <= by;
const attribute = (tag: string, name: string) =>
  new RegExp(`\\s${name}="([^"]+)"`).exec(tag)?.[1];

/** How many numbers each path command takes. */
const TAKES: Record<string, number> = {
  M: 2,
  L: 2,
  T: 2,
  H: 1,
  V: 1,
  C: 6,
  S: 4,
  Q: 4,
  A: 7,
};
/**
 * A path as straight lines through all its points, in absolute coordinates:
 * `shapesOf` reads no relative commands, and an arc's radii as its reach.
 */
function plainPath(d: string): string {
  const out: string[] = [];
  let [x, y] = [0, 0],
    [startX, startY] = [0, 0];
  for (const [, command, list] of d.matchAll(/([a-z])([^a-z]*)/gi)) {
    const kind = command.toUpperCase(),
      n = (list.match(/-?\d*\.?\d+(?:e-?\d+)?/gi) ?? []).map(Number);
    if (kind === "Z") [x, y] = [startX, startY];
    for (let i = 0; TAKES[kind] && i < n.length; i += TAKES[kind]) {
      const [fromX, fromY] = command === kind ? [0, 0] : [x, y],
        step = n.slice(i, i + TAKES[kind]);
      if (kind === "H") x = fromX + step[0];
      else if (kind === "V") y = fromY + step[0];
      else
        for (let j = kind === "A" ? 5 : 0; j < step.length; j += 2) {
          [x, y] = [fromX + step[j], fromY + step[j + 1]];
          out.push(`${x} ${y}`);
        }
      out.push(`${x} ${y}`);
      if (kind === "M" && i === 0) [startX, startY] = [x, y];
    }
  }
  return `M${out.join("L")}`;
}

function shapes(svg: string): Shape[] {
  const seen = svg
    .replace(/ d="([^"]+)"/g, (_, d: string) => ` d="${plainPath(d)}"`)
    .replace(/<defs>.*?<\/defs>/gs, "")
    .replace(/<(mask|clipPath)\b.*?<\/\1>/gs, "");
  const tags = [...seen.matchAll(/<(?:path|ellipse|circle)\b[^>]*>/g)];
  return [...shapesOf(seen)]
    .map((points, i) => {
      const xs = points.map((p) => p[0]),
        ys = points.map((p) => p[1]),
        [x0, x1] = [Math.min(...xs), Math.max(...xs)],
        [y0, y1] = [Math.min(...ys), Math.max(...ys)],
        fill = attribute(tags[i][0], "fill") ?? "none";
      return {
        paint: fill === "none" ? `~${attribute(tags[i][0], "stroke")}` : fill,
        w: x1 - x0,
        h: y1 - y0,
        x: (x0 + x1) / 2,
        y: (y0 + y1) / 2,
      };
    })
    .filter((s) => Number.isFinite(s.x));
}
const sameSize = (a: Shape, b: Shape) =>
  near(a.w, b.w, 0.8) && near(a.h, b.h, 0.8);
const alike = (a: Shape, b: Shape) => a.paint === b.paint && sameSize(a, b);

/** What a costume adds to the bare body, off the middle and with no twin across it. */
function oneSided(dressed: string, bare: string) {
  // The body's own shapes, whatever colour the costume gives them.
  const body = shapes(bare),
    own = shapes(dressed).filter(
      (s) =>
        !body.some(
          (b) => sameSize(s, b) && near(s.x, b.x, 0.3) && near(s.y, b.y, 0.3),
        ),
    );
  return own.filter(
    (s) =>
      !s.paint.startsWith("~") &&
      Math.min(s.w, s.h) >= PIECE &&
      Math.abs(s.x - MIDDLE) > ASIDE &&
      !own.some(
        (o) =>
          o !== s &&
          o.paint === s.paint &&
          near(o.w, s.w, TWIN) &&
          near(o.h, s.h, TWIN) &&
          near(o.x, 2 * MIDDLE - s.x, TWIN) &&
          near(o.y, s.y, TWIN),
      ),
  );
}

/**
 * The one-sided shapes of a costume that show on the same side of the picture
 * in front and from behind, and not on the other: "paint@x,y" in front.
 */
export function sameSideBehind(dressed: FrontAndBack, bare: FrontAndBack) {
  const behind = oneSided(dressed.back, bare.back);
  const found = oneSided(dressed.front, bare.front).filter((s) => {
    const twins = behind.filter((b) => alike(s, b)),
      same = (b: Shape) => Math.sign(b.x - MIDDLE) === Math.sign(s.x - MIDDLE);
    return twins.some(same) && !twins.some((b) => !same(b));
  });
  return [
    ...new Set(
      found.map((s) => `${s.paint}@${s.x.toFixed(0)},${s.y.toFixed(0)}`),
    ),
  ];
}
