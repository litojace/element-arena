/**
 * The bench from above with the push along it: where the box's track starts, how
 * far it is at each cut, and who stands where.
 *   npx tsx scripts/series/episodes/ep2/plan/draw-push.mts <out.svg>
 */
import { writeFileSync } from "node:fs";
import {
  BENCH,
  BOX,
  CAKE,
  CAKE_BOX,
  CINDRAKE_DRIFTED,
  LONE_NUT,
  MOSSLOTH,
  OVEN,
  PYRANDA_ALONE,
  SACK,
  VOLTKIT_FLOURED,
  VOLTKIT_SHOOTS,
} from "../kitchen-map";
import { linesIn } from "../film/lines";
import { momentAt } from "../film/moment";
import { BOX_AT } from "../film/the-push";
import { pushMarks, TRACK_STARTS } from "../shots/push-marks";
import { theShot } from "./timed";

const [out] = process.argv.slice(2);
if (!out) throw new Error("Say the picture's file");
/** Pixels a unit, and where the room's 0, 0 is. */
const PX = 190,
  AT = { x: 1010, y: 200 },
  ROW = 175,
  x = (it: number) => AT.x + it * PX,
  y = (it: number) => AT.y + it * PX;
const text = (
  at: { x: number; y: number },
  says: string,
  more = 'text-anchor="middle"',
) => `<text x="${at.x}" y="${at.y}" ${more}>${says}</text>`;
const block = (
  it: { x: number; y: number; wide: number; deep: number },
  fill: string,
  says: string,
) =>
  `<rect x="${x(it.x - it.wide / 2)}" y="${y(it.y - it.deep / 2)}" width="${it.wide * PX}" height="${it.deep * PX}" fill="${fill}" stroke="#4a2b1c" stroke-width="2"/>${text({ x: x(it.x), y: y(it.y) + 5 }, says)}`;
const spot = (
  it: { x: number; y: number },
  fill: string,
  says: string,
  down = 32,
) =>
  `<circle cx="${x(it.x)}" cy="${y(it.y)}" r="13" fill="${fill}" stroke="#4a2b1c" stroke-width="2"/>${text({ x: x(it.x), y: y(it.y) + down }, says)}`;

const boxIn = (number: number, end: boolean) => {
  const shot = theShot(number),
    t = end ? shot.lasts - 1 / 30 : 0;
  return BOX_AT[number](momentAt(shot, linesIn(shot), t));
};
/** The track alone, one row for each cut, the bench's ends on both sides. */
const row = (number: number, end: boolean, i: number) => {
  const box = boxIn(number, end),
    marks = pushMarks(box),
    top = AT.y + 3.3 * PX + i * ROW,
    lane = (it: number) => top + (it - BENCH.lane + 0.42) * PX,
    side = BOX.deep / 2,
    ridge = (at: number) =>
      marks.front < TRACK_STARTS - BOX.wide
        ? `<rect x="${x(marks.front)}" y="${at - 4}" width="${(TRACK_STARTS - BOX.wide - marks.front) * PX}" height="8" rx="4" fill="#b9aecd"/>`
        : "";
  return [
    `<rect x="${x(BENCH.left)}" y="${lane(BENCH.lane - 0.42)}" width="${(1.2 - BENCH.left) * PX}" height="${0.72 * PX}" fill="#fff" stroke="#c9a88a"/>`,
    `<rect x="${x(marks.to)}" y="${lane(BENCH.lane - side)}" width="${(marks.from - marks.to) * PX}" height="${BOX.deep * PX}" fill="#dcbfa2"/>`,
    ridge(lane(BENCH.lane - side) - 4),
    ridge(lane(BENCH.lane + side) + 4),
    ...marks.feet.map(
      (it) =>
        `<ellipse cx="${x(it.x)}" cy="${lane(BENCH.lane + it.y)}" rx="9" ry="4" fill="#7d6f92"/>`,
    ),
    ...(marks.heels
      ? [-0.08, 0.08].map(
          (off) =>
            `<rect x="${x(marks.heels!.from)}" y="${lane(BENCH.lane + 0.03 + off) - 4}" width="${(marks.heels!.to - marks.heels!.from) * PX}" height="8" rx="4" fill="#3f9fb5"/>`,
        )
      : []),
    `<rect x="${x(box - BOX.wide / 2)}" y="${lane(BENCH.lane - side)}" width="${BOX.wide * PX}" height="${BOX.deep * PX}" fill="#a8713f" stroke="#4a2b1c" stroke-width="2"/>`,
    text(
      { x: x(1.3), y: lane(BENCH.lane) },
      `${number}, ${end ? "last" : "first"} picture: box ${box.toFixed(2)}, its back edge ${marks.to.toFixed(2)}`,
      "",
    ),
  ].join("");
};
const rows = [30, 31, 33, 36].flatMap((it) => [
    [it, false] as const,
    [it, true] as const,
  ]),
  high = AT.y + 3.3 * PX + rows.length * ROW;
writeFileSync(
  out,
  `<svg xmlns="http://www.w3.org/2000/svg" width="2010" height="${high}" font-family="DejaVu Sans" font-size="15"><rect width="100%" height="100%" fill="#f6efe6"/>
${text({ x: 40, y: 36 }, "THE BENCH FROM ABOVE, 26 to 36. We look from below; the wall is at the top; 1 unit = 100 cm.", 'font-size="20"')}
<rect x="${x(BENCH.left)}" y="${y(BENCH.back)}" width="${(BENCH.right - BENCH.left) * PX}" height="${(BENCH.front - BENCH.back) * PX}" fill="#fff" stroke="#c9a88a" stroke-width="3"/>
${block({ x: OVEN.face - 0.5, y: 0.75, wide: 1, deep: 2.5 }, "#8d8087", "OVEN")}
${block(CAKE, "#f3b6c6", "CAKE")}${block(SACK, "#e6d3b0", "SACK")}${block(CAKE_BOX, "#fff8ec", "CAKE BOX")}
${block({ x: boxIn(30, false), y: BENCH.lane, wide: BOX.wide, deep: BOX.deep }, "#a8713f", "BOX, 27 to 30")}
<line x1="${x(TRACK_STARTS)}" y1="${y(0.7)}" x2="${x(TRACK_STARTS)}" y2="${high}" stroke="#c0392b" stroke-width="2" stroke-dasharray="7 5"/>
${text({ x: x(TRACK_STARTS) + 8, y: y(1.62) }, `x0 = ${TRACK_STARTS.toFixed(3)}`, 'fill="#c0392b"')}
${spot(VOLTKIT_SHOOTS, "#f4c542", "Voltkit, 27", -20)}${spot(VOLTKIT_FLOURED, "#fbf3d2", "Voltkit, 28, 29")}
${spot(MOSSLOTH[0], "#a08a6b", "Mossloth, 26 to 29")}${spot(MOSSLOTH[1], "#a08a6b", "32", -20)}${spot(MOSSLOTH[2], "#a08a6b", "34", -20)}
${spot(LONE_NUT, "#7a3b1c", "the nut, 26 to 28; its dent, 29")}${spot(CINDRAKE_DRIFTED, "#e8622c", "Cindrake, 29b")}
${spot(PYRANDA_ALONE, "#c8502a", "Pyranda, 35")}
${rows.map(([number, end], i) => row(number, end, i)).join("\n")}
</svg>`,
);
