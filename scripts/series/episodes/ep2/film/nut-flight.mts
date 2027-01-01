/**
 * The nut's flight in 36 from the side, with the camera, the oven and the fire
 * behind the nut, and its numbers frame by frame, to be checked elsewhere:
 *   npx tsx scripts/series/episodes/ep2/film/nut-flight.mts <folder>
 */
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { overThem } from "../clips/lenses";
import { BENCH, onBench, OVEN } from "../kitchen-map";
import { TRAIL } from "../kitchen/fire-trail";
import { lands, type Place } from "../kitchen/lens";
import { NUT_FLIES, nutOverThem, PUSHED } from "../shots/pushed";

const FPS = 24;
/** Pixels a unit, and where 0, 0 is in the drawing. */
const DRAWN = { unit: 110, x: 520, y: 520, wide: 1180, tall: 620 } as const;
/** Seconds into the flight; the earliest is drawn last. */
const SHOWN = [1.12, 0.78, 0.44, 0.1];

const lens = overThem(onBench(PUSHED[33] + 0.2), {
  ...{ focal: 3000, on: { x: 610, y: 1170 } },
});
const at = (t: number) => nutOverThem(t / NUT_FLIES);
const px = ({ x, up }: Pick<Place, "x" | "up">) =>
  [DRAWN.x + x * DRAWN.unit, DRAWN.y - up * DRAWN.unit] as const;
const round = (n: number, places = 3) => n.toFixed(places);

function numbers() {
  const rows = Array.from({ length: Math.ceil(NUT_FLIES * FPS) }, (_, i) => {
    const t = i / FPS,
      place = at(t),
      seen = lands(lens, place);
    return [
      ...[i, round(t)],
      ...[place.x, place.y, place.up, seen.far].map((n) => round(n)),
      ...[seen.x, seen.y, seen.size].map((n) => round(n, 1)),
    ].join("\t");
  });
  const { eye, focal, middle } = lens;
  return [
    `# camera of 36: eye x ${eye.x} y ${eye.y} up ${eye.up}, looks along -x, focal ${focal} px, middle ${round(middle.x, 1)} ${round(middle.y, 1)}; the film comes 10% nearer over the shot`,
    `# fire: the last ${TRAIL.lasts} s of the way, ${TRAIL.half * 2} units thick, rises ${TRAIL.rises} units a second`,
    "frame\tt\tx\ty\tup\tdepth\tpicture_x\tpicture_y\tpx_a_unit",
    ...rows,
    "",
  ].join("\n");
}
function fireBehind(t: number) {
  const line = Array.from({ length: 16 }, (_, i) => {
    const ago = (TRAIL.lasts * i) / 15,
      place = at(t - ago),
      [x, y] = px({ x: place.x, up: place.up + TRAIL.rises * ago });
    return { x, y, r: TRAIL.half * DRAWN.unit * (1 - i / 15) ** 0.85 };
  });
  return line
    .reverse()
    .map(
      ({ x, y, r }, i) =>
        `<circle cx="${x}" cy="${y}" r="${r}" fill="hsl(${18 + i * 2} 95% ${50 + i}%)"/>`,
    )
    .join("");
}
function drawing() {
  const path = Array.from({ length: 40 }, (_, i) =>
      px(at((NUT_FLIES * i) / 39)).join(),
    ).join(" "),
    [eyeX, eyeY] = px(lens.eye),
    [faceX, floorY] = px({ x: OVEN.face, up: 0 }),
    [benchX, benchY] = px({ x: BENCH.left, up: BENCH.tall }),
    nuts = SHOWN.map((t) => {
      const [x, y] = px(at(t));
      return `<line x1="${eyeX}" y1="${eyeY}" x2="${x}" y2="${y}" stroke="#8aa" stroke-dasharray="5 5"/>${fireBehind(t)}<circle cx="${x}" cy="${y}" r="8" fill="#5b2a12"/><text x="${x - 14}" y="${y + 36}">${t} s</text>`;
    }).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${DRAWN.wide}" height="${DRAWN.tall}" font-family="sans-serif" font-size="17"><rect width="100%" height="100%" fill="#fbf7f0"/><rect x="0" y="${floorY}" width="100%" height="100" fill="#d9b48a"/><rect x="0" y="150" width="${faceX}" height="${floorY - 150}" fill="#5a5660"/><rect x="${benchX}" y="${benchY}" width="${(BENCH.right - BENCH.left) * DRAWN.unit}" height="8" fill="#fff" stroke="#b98"/><polyline points="${path}" fill="none" stroke="#a33" stroke-width="2"/>${nuts}<path d="M${eyeX} ${eyeY}l34 -18v36z" fill="#246"/><text x="${eyeX - 20}" y="${eyeY - 28}">camera</text><text x="14" y="140">oven</text></svg>`;
}
const folder = process.argv[2];
if (!folder) throw new Error("Say which folder: nut-flight.mts <folder>");
writeFileSync(join(folder, "nut-flight.tsv"), numbers());
writeFileSync(join(folder, "nut-flight.svg"), drawing());
