/**
 * The owner's crops of the moving cut (28 December), each beside the same
 * moment as the film draws it now, for them to approve.
 *
 *   npx tsx scripts/series/compare-sheet.mts <before> <after> <out.png>
 *
 * Both folders hold whole frames named by their second (006.75.jpg): <before>
 * of the cut at 3478e982, <after> of this one, by its own clock.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { saveSheet } from "../champion-redesign/sheet";

/** What of a frame to show: its left top corner and its width, in shares of
 *  the frame's width. Every picture is as tall as it is wide. */
interface Crop {
  at: number;
  x: number;
  y: number;
  wide: number;
}
interface Moment extends Crop {
  label: string;
  /** Where that moment is now, if the film has moved it. */
  now?: Partial<Crop>;
}
const MOMENTS: readonly Moment[] = [
  { at: 37.25, label: "Đặt tay lên nắp thùng", x: 0.16, y: 0.78, wide: 0.62 },
  { at: 6.75, label: "Đi qua đi lại", x: 0.18, y: 0.92, wide: 0.56 },
  { at: 11.75, label: "Pyranda bên túi hạt dẻ", x: 0.16, y: 0.82, wide: 0.72 },
  { at: 14.75, label: "Hai tay trước bụng", x: 0.18, y: 0.92, wide: 0.64 },
  {
    at: 130.75,
    label: "Pyranda đưa hạt dẻ cho Voltkit ngửi",
    x: 0.24,
    y: 1,
    wide: 0.62,
    now: { at: 137.75 },
  },
  {
    at: 138.75,
    label: "Khoe hai tay sạch",
    x: 0.02,
    y: 0.6,
    wide: 0.96,
    now: { at: 145.85, y: 0.62 },
  },
];
const SIZE = 460;
const CSS = `.pairs{display:grid;grid-template-columns:repeat(3,max-content);gap:26px 30px}
.pair{display:grid;grid-template-columns:${SIZE}px ${SIZE}px;gap:6px}.pair b{grid-column:1/3;font-size:24px}
.shot{width:${SIZE}px;height:${SIZE}px;background-repeat:no-repeat}.pair span{font-size:20px}h1{font-size:52px}`;

const [before, after, out] = process.argv.slice(2);
if (!out) throw new Error("Say <before> <after> <out.png>");

const clock = (at: number) =>
  `${Math.floor(at / 60)}:${(at % 60).toFixed(2).padStart(5, "0")}`;
function shot(folder: string, { at, x, y, wide }: Crop) {
  const file = join(folder, `${at.toFixed(2).padStart(6, "0")}.jpg`),
    whole = SIZE / wide,
    data = readFileSync(file).toString("base64");
  return `<div class="shot" style="background-image:url(data:image/jpeg;base64,${data});background-size:${whole}px auto;background-position:${-x * whole}px ${-y * whole}px"></div>`;
}
const pair = (moment: Moment) =>
  `<div class="pair"><b>${clock(moment.at)} · ${moment.label}</b>${shot(before, moment)}${shot(after, { ...moment, ...moment.now })}<span>Trước</span><span>Sau</span></div>`;

await saveSheet(
  out,
  `<h1>Sáu chỗ bạn khoanh: trước và sau</h1><div class="pairs">${MOMENTS.map(pair).join("")}</div>`,
  CSS,
);
