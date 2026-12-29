/**
 * The runnels in the floor of the finale's hall: shallow cuts in the earth
 * from the roots to the paved floor, each through its rim to its note's
 * stone. They lie flat: wide toward us, thin where they run across the view,
 * as the round channel they lead to does (court.ts). Dry until First Tussle
 * is won; then the notes' light runs in them (veins.ts). None crosses the
 * road: the three stones on its near side are fed by the roots before us.
 */
import {
  css,
  hex,
  mix,
  pen,
  trace,
  type Ctx,
  type RGB,
} from "../../../../comic/scenery/paint/brush";
import { ROOTS } from "../../../../comic/scenery/paint/roots-palette";
import { EIGHTH_TONE, NOTE_TONES } from "../../../../octave/note-colours";
import { depthScale } from "../trail-camera";
import { CHANNEL, SPOKE, noteTurn, onCourt } from "./court";
import { COURT } from "./place";
import { onLine, type P } from "./rim";

export const WHITE: RGB = [255, 252, 240];
export const toneOf = (note: number) => hex(NOTE_TONES[note] ?? EIGHTH_TONE);

/** From a root over the floor to its note's stone, by note. */
const WAYS: readonly (readonly P[])[] = [
  [
    [1922, 464],
    [1886, 484],
    [1858, 520],
    [1856, 552],
  ],
  [
    [2106, 486],
    [2104, 494],
  ],
  [
    [2432, 408],
    [2446, 434],
    [2424, 464],
  ],
  [
    [2828, 406],
    [2830, 440],
    [2790, 474],
    [2712, 496],
    [2664, 534],
  ],
  [
    [2588, 770],
    [2590, 736],
    [2576, 700],
  ],
  [
    [2290, 770],
    [2286, 752],
    [2266, 738],
  ],
  [
    [1846, 768],
    [1872, 738],
    [1914, 710],
  ],
];

const smoothLine = (pts: readonly P[]): P[] => {
  const n = (pts.length - 1) * 16;
  return Array.from({ length: n + 1 }, (_, i) =>
    onLine(pts, (i / n) * (pts.length - 1)),
  );
};
export const RUNNELS = WAYS.map((way, note) => ({
  note,
  line: smoothLine([...way, onCourt(noteTurn(note), CHANNEL.mid)]),
}));

/** The lines cut in the paved floor from each stone in to the middle. */
export const SPOKES = NOTE_TONES.map((_, note) => ({
  note,
  line: Array.from({ length: 24 }, (_, n) =>
    onCourt(noteTurn(note), SPOKE.from + ((SPOKE.to - SPOKE.from) * n) / 23),
  ),
}));

/** How much shorter a length along the view looks than one across it. */
const FLAT = COURT.ry / COURT.rx;
/** Half a runnel's width where the eye's depth is 1, on the ground. */
const HALF = 8;

/** The strip `line` covers on the ground, `half` to each side of it. */
function strip(line: readonly P[], half: number): P[] {
  const side = (s: 1 | -1) =>
    line.map(([x, y], i): P => {
      const [ax, ay] = line[Math.max(0, i - 1)],
        [bx, by] = line[Math.min(line.length - 1, i + 1)];
      // Its side on the ground, seen from above, then as we see it.
      const dx = bx - ax,
        dy = (by - ay) / FLAT;
      const long = Math.hypot(dx, dy) || 1;
      const k = (s * half * depthScale(y)) / long;
      return [x - dy * k, y + dx * k * FLAT];
    });
  return [...side(1), ...side(-1).reverse()];
}

/** The cuts themselves: dark earth, the far lip in shade, the near one lit. */
export function runnels(c: Ctx) {
  for (const { line } of RUNNELS) {
    trace(c, strip(line, HALF * 1.5));
    c.fillStyle = css(ROOTS.earthDeep, 0.35);
    c.fill();
    c.save();
    c.translate(0, 1.4);
    trace(c, strip(line, HALF));
    c.strokeStyle = css(ROOTS.barkLit, 0.4);
    c.lineWidth = pen(1.6);
    c.stroke();
    c.restore();
    trace(c, strip(line, HALF));
    c.fillStyle = css(mix(ROOTS.earthDeep, ROOTS.slateDeep, 0.35), 0.95);
    c.fill();
  }
}

/** Light lying in a cut `half` wide: on the ground to both sides of it, then
 *  the cut full of it, brightest down its middle. */
function lightIn(c: Ctx, line: readonly P[], col: RGB, half: number) {
  const k = c.getTransform().a;
  for (const [wide, a, soft, white] of [
    [5.5, 0.24, 9, 0],
    [2.4, 0.34, 3.5, 0],
    [0.86, 0.62, 0.9, 0.1],
    [0.34, 0.6, 0.9, 0.6],
  ] as const) {
    c.filter = `blur(${soft * k}px)`;
    trace(c, strip(line, half * wide));
    c.fillStyle = css(mix(col, WHITE, white), a);
    c.fill();
  }
  c.filter = "none";
}

/** Every runnel and every line in to the middle, full of its note's light. */
export function runningLight(c: Ctx) {
  for (const { note, line } of RUNNELS) lightIn(c, line, toneOf(note), HALF);
  for (const { note, line } of SPOKES) lightIn(c, line, toneOf(note), 3.6);
}
