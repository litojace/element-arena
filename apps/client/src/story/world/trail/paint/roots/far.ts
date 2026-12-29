/**
 * The finale's sky and what stands on its horizon: the comic's night over
 * the Vale (vale-night.ts), brought down to the trail's horizon so the
 * Coliseum with its open gate, and the place the seven Keepers' bands reach
 * for, stand behind the road's two stops; the moon low in the west. Once
 * First Tussle is won the bands meet there, in the eighth note's green.
 */
import {
  blob,
  bloom,
  clamp01,
  css,
  fbm,
  hex,
  type Ctx,
  type RGB,
} from "../../../../comic/scenery/paint/brush";
import { VALE_NIGHT_SET } from "../../../../comic/scenery/paint/vale-night";
import { FRAME, HORIZON } from "../../../../comic/scenery/vale-frame";
import { EIGHTH_TONE, NOTE_TONES } from "../../../../octave/note-colours";
import { FAR_W } from "../land";
import { TRAIL_H, TRAIL_HORIZON } from "../trail-frame";

/** The comic's picture drawn down until its horizon is the trail's. */
const K = TRAIL_HORIZON / HORIZON;
const WIDE = FRAME.w * K;
/** Where the bands reach for in the comic's picture, and here. */
const MEET = { comic: 0.525, x: 735, y: 74 } as const;
const LEFT = MEET.x - MEET.comic * WIDE;

const MOON = { x: 118, y: 104, r: 19 } as const;
const MOONLIGHT: RGB = [230, 236, 255];

export function nightFar(c: Ctx) {
  const scale = c.getTransform().a;
  const sheet = document.createElement("canvas");
  sheet.width = Math.round(FRAME.w * scale);
  sheet.height = Math.round(FRAME.h * scale);
  const g = sheet.getContext("2d");
  if (!g) throw new Error("trail: no 2D context for the finale's night sky");
  g.scale(scale, scale);
  VALE_NIGHT_SET.pictures["vale-night-far"].paint(g);
  c.fillStyle = css(hex("#2a3358"));
  c.fillRect(0, 0, FAR_W, TRAIL_H);
  c.imageSmoothingQuality = "high";
  // Past its east end only the ground is ever before it: drawn on, no gap.
  for (let x = LEFT; x < FAR_W; x += WIDE - 1)
    c.drawImage(sheet, x, 0, WIDE, FRAME.h * K);
  sheet.width = sheet.height = 0;
  moon(c);
}

function moon(c: Ctx) {
  const { x, y, r } = MOON;
  bloom(c, x, y, r * 11, r * 9, MOONLIGHT, 0.2);
  bloom(c, x, y, r * 3.4, r * 3.4, MOONLIGHT, 0.34);
  c.fillStyle = css(MOONLIGHT);
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fill();
  // Its seas, soft.
  c.save();
  c.clip();
  for (const [dx, dy, s] of [
    [-6, -5, 7],
    [5, -1, 6],
    [-2, 8, 5],
    [8, 9, 4],
  ] as const)
    blob(c, x + dx, y + dy, s, s * 0.85, [178, 188, 220], 0.5);
  c.restore();
}

type P = readonly [number, number];
/** From where each band's light comes to the place they meet, DO first: on
 *  the comic's bands (parts of its width, its px up), here. */
const COMES: readonly P[] = (
  [
    [0.33, 150],
    [0.39, 220],
    [0.29, 72],
    [0.76, 60],
    [0.72, 122],
    [0.68, 206],
    [0.43, 280],
  ] as const
).map(([x, y]) => [LEFT + x * WIDE, y * K] as const);

/** A curtain of light along a line, its foot the clearest, thinning upward;
 *  `bright(t)` along it. */
function curtain(
  c: Ctx,
  [from, by, to]: readonly [P, P, P],
  col: RGB,
  tall: number,
  bright: (t: number) => number,
  seed: number,
) {
  const at = (t: number): P => {
    const u = 1 - t;
    return [0, 1].map(
      (i) => u * u * from[i] + 2 * u * t * by[i] + t * t * to[i],
    ) as unknown as P;
  };
  const steps = Math.ceil(Math.abs(to[0] - from[0]) / 1.2) + 2;
  for (let i = 0; i < steps; i++) {
    const t = i / (steps - 1);
    const [x, y] = at(t);
    const ray = tall * (0.5 + fbm(x / 15, seed, 1801, 3));
    const a = bright(t);
    if (a < 0.01) continue;
    const g = c.createLinearGradient(0, y + 7, 0, y - ray);
    g.addColorStop(0, css(col, 0));
    g.addColorStop(0.16, css(col, a));
    g.addColorStop(0.5, css(col, a * 0.4));
    g.addColorStop(1, css(col, 0));
    c.fillStyle = g;
    c.fillRect(x - 1, y - ray, 2, ray + 7);
  }
}

const smooth = (k: number) => {
  const q = clamp01(k);
  return q * q * (3 - 2 * q);
};

/** The bands all the way to where they meet, and the eighth there. */
function bandsMeet(c: Ctx) {
  const to: P = [MEET.x, MEET.y];
  c.save();
  c.globalCompositeOperation = "screen";
  COMES.forEach((from, i) => {
    const by: P = [(from[0] + to[0]) / 2, from[1] * 0.4 + to[1] * 0.6 + 12];
    curtain(
      c,
      [from, by, to],
      hex(NOTE_TONES[i]),
      44,
      (t) => 0.34 * smooth(t / 0.4) * smooth((1 - t) / 0.12),
      i * 7,
    );
  });
  const green = hex(EIGHTH_TONE);
  // The eighth: a bow of light over the place, brightest in its middle.
  curtain(
    c,
    [
      [MEET.x - 150, MEET.y + 30],
      [MEET.x, MEET.y - 34],
      [MEET.x + 150, MEET.y + 30],
    ],
    green,
    78,
    (t) => 0.62 * Math.sin(t * Math.PI) ** 1.4,
    61,
  );
  bloom(c, MEET.x, MEET.y - 6, 120, 58, green, 0.34);
  bloom(c, MEET.x, MEET.y - 2, 36, 20, [226, 255, 214], 0.5);
  c.restore();
}

export function wokenFar(c: Ctx) {
  nightFar(c);
  bandsMeet(c);
}
