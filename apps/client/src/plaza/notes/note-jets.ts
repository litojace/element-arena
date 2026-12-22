/**
 * The fountain's answer in water (docs/keeper-notes.md, "What you see"): a
 * jet for each note that sounds, and the last chord's splash. Drawn as the
 * fountain's own streams are (plaza-fountain-water.ts), with the note's color
 * as a light under the water. The water obeys one gravity: a jet leaps,
 * holds and falls back, its drops arc down and ring the water where they
 * land, and the note rides its crest up out of the water and down into it.
 *
 * Graphics Low: fewer drops, no mist and no glow. Reduce motion: no jet; the
 * note stands over its light and fades.
 */
import {
  KEEPER_NOTES,
  type KeeperNoteId,
} from "../../../../../packages/shared/src/keeper-notes";
import {
  fadeInOut,
  riseThenThin,
  smoothstep,
} from "../../animation/fade-curves";
import { GFX } from "../../hub-art/gfx";
import { waterOf } from "../plaza-fountain-art";
import { BOWLS, hash, mist } from "../plaza-fountain-water";
import { drawMark, noteGlow, type NoteLook } from "./notes-art";
import { jetPlace, type Basin } from "./note-places";

type G = CanvasRenderingContext2D;

/** A jet's leap (seconds): up, held by the pump, and falling back. */
export const LEAP = { up: 0.5, hold: 0.26, down: 0.5 };
const LEAP_S = LEAP.up + LEAP.hold + LEAP.down;
/** A landed drop's ring lasts this long. */
const RIPPLE_S = 0.55;
/** Until the last ripple of a jet, and of the last chord's splash. */
export const JET_S = LEAP_S + 1.1;
export const SPLASH_S = 2.2;

/** How high (0..1) a jet stands `age` seconds after its note. */
export function jetRise(age: number): number {
  if (age <= 0 || age >= LEAP_S) return 0;
  if (age < LEAP.up) return 1 - (1 - age / LEAP.up) ** 2;
  const falling = Math.max(0, age - LEAP.up - LEAP.hold) / LEAP.down;
  return 1 - falling ** 2;
}

/** A drop: thrown at `born` from (0, y0) to land at (x, y) `flight` later. */
interface Drop {
  born: number;
  y0: number;
  x: number;
  y: number;
  flight: number;
}
/** Where it is `s` seconds after it was thrown (up is negative). */
function dropAt(d: Drop, s: number, gravity: number) {
  const vy = (d.y - d.y0 - (gravity * d.flight * d.flight) / 2) / d.flight;
  return {
    x: (d.x * s) / d.flight,
    y: d.y0 + vy * s + (gravity * s * s) / 2,
  };
}

/** Drops in the air as short streaks, and the rings where they landed. */
function drawDrops(
  g: G,
  drops: readonly Drop[],
  age: number,
  gravity: number,
  color: (i: number) => string,
) {
  for (const [i, d] of drops.entries()) {
    const s = age - d.born;
    if (s <= 0) continue;
    if (s < d.flight) {
      const head = dropAt(d, s, gravity),
        tail = dropAt(d, Math.max(0, s - 0.016), gravity);
      g.globalAlpha = 0.95;
      g.beginPath();
      g.moveTo(tail.x, tail.y);
      g.lineTo(head.x, head.y);
      g.lineWidth = 2.6;
      g.strokeStyle = color(i);
      g.stroke();
      g.lineWidth = 1.3;
      g.strokeStyle = "#f2fdff";
      g.stroke();
      continue;
    }
    const k = (s - d.flight) / RIPPLE_S;
    if (k >= 1) continue;
    g.globalAlpha = 0.75 * riseThenThin(k);
    g.lineWidth = 1.2;
    g.strokeStyle = "#ffffff";
    g.beginPath();
    g.ellipse(d.x, d.y, 2 + k * 9, 0.8 + k * 3.6, 0, 0, 7);
    g.stroke();
  }
  g.globalAlpha = 1;
}

/** A jet's own gravity: its water takes `LEAP.up` to reach the top. */
const jetGravity = (height: number) => (2 * height) / LEAP.up ** 2;

/** The drops one note's jet breaks into, from its place on the water. */
const jetDrops = (height: number, seed: number, n: number) =>
  GFX.memo(`note-drops:${height}:${seed}:${n}`, () =>
    Array.from({ length: n }, (_, i): Drop => {
      const r = (k: number) => hash(seed * 41 + i * 7 + k),
        born = LEAP.up * 0.55 + ((i + r(1)) / n) * (LEAP_S - LEAP.up * 0.95),
        y0 = -height * jetRise(born),
        side = i % 2 ? 1 : -1,
        x = side * (7 + r(2) * 17),
        y = (r(3) - 0.5) * 12,
        up = 30 + r(4) * 60,
        fall = jetGravity(height);
      return {
        born,
        y0,
        x,
        y,
        flight: (up + Math.sqrt(up * up + 2 * fall * (y - y0 + 6))) / fall,
      };
    }),
  );

/** The light under a jet, as the water carries it up: for a leap of 1. */
const lit = (g: G, color: string) =>
  GFX.memo(`note-lit:${color}`, () => {
    const gr = g.createLinearGradient(0, 0, 0, -1);
    gr.addColorStop(0, color);
    gr.addColorStop(0.55, `${color}b0`);
    gr.addColorStop(1, `${color}50`);
    return gr;
  });

/** How far the water has swung to the side, `s` (0..1) of the way up: all the
 * jets nearly together, as in one breeze, so neighbours never close up. */
const waver = (s: number, time: number, seed: number) =>
  s * s * 3.6 * Math.sin(time * 5.1 + seed * 0.25 - s * 3.2) +
  s * 1.1 * Math.sin(time * 11.3 + seed * 0.3 - s * 9);
/** Half its width there: foam at the foot, a rope of water, then thin. */
const girth = (s: number) => 2 + 3 * (1 - s) + 5.5 * (1 - s) ** 9;

/** The column of water: `h` tall, standing at 0, 0. */
function drawColumn(
  g: G,
  color: string,
  h: number,
  time: number,
  seed: number,
) {
  const STEPS = 14,
    side = (dir: number, k: number) => {
      const s = k / STEPS;
      return [waver(s, time, seed) + dir * girth(s), -h * s] as const;
    };
  g.beginPath();
  for (let k = 0; k <= STEPS; k++) g.lineTo(...side(-1, k));
  for (let k = STEPS; k >= 0; k--) g.lineTo(...side(1, k));
  g.closePath();
  // The water itself, then the light in it.
  g.globalAlpha = 0.8;
  g.fillStyle = "rgb(222,249,255)";
  g.fill();
  g.save();
  g.scale(1, h);
  g.fillStyle = lit(g, color);
  g.globalAlpha = 0.85;
  g.fill();
  g.restore();
  // Its threads, and glints running up them, in the streams' own pen.
  g.lineCap = "round";
  for (const [at, width, alpha, dash] of [
    [-0.75, 1.3, 0.75, 0],
    [0.8, 1.1, 0.55, 0],
    [-0.15, 1.7, 0.95, 1],
    [0.35, 1.1, 0.8, 1],
  ] as const) {
    g.beginPath();
    for (let k = 0; k <= STEPS; k++) {
      const s = k / STEPS;
      g.lineTo(waver(s, time, seed) + at * girth(s), -h * s);
    }
    if (dash) {
      g.setLineDash([9 + at * 8, 8]);
      g.lineDashOffset = -(time * 210 + seed * 13 + at * 40);
    }
    g.globalAlpha = alpha;
    g.lineWidth = width;
    g.strokeStyle = "#f4fdff";
    g.stroke();
    g.setLineDash([]);
  }
  g.globalAlpha = 1;
}

/** Where the column turns over: short arcs curling out from its top. */
function drawCrest(g: G, h: number, time: number, seed: number, low: boolean) {
  const big = smoothstep(4, 50, h),
    x = waver(1, time, seed),
    arms = low ? 4 : 7;
  g.globalAlpha = 0.8 * big;
  g.strokeStyle = "rgb(230,250,255)";
  g.lineWidth = 1.6;
  g.beginPath();
  for (let i = 0; i < arms; i++) {
    const k = (i / (arms - 1)) * 2 - 1,
      flick = Math.sin(time * 9 + i * 2.3 + seed) * 1.5,
      out = k * (13 + hash(i + seed) * 5) * big;
    g.moveTo(x, -h);
    g.quadraticCurveTo(
      x + out * 0.7,
      -h - (9 - Math.abs(k) * 4) * big + flick,
      x + out,
      -h + (12 + hash(i + 3) * 9) * big + flick,
    );
  }
  g.stroke();
  g.globalAlpha = 1;
}

/** Foam boiling where the jet leaves the water. */
function drawFoam(g: G, h: number, time: number, seed: number) {
  const k = smoothstep(0, 24, h);
  g.fillStyle = "#ffffff";
  g.globalAlpha = 0.5 * k;
  g.beginPath();
  g.ellipse(0, 1, 13, 4.6, 0, 0, 7);
  g.fill();
  g.globalAlpha = 0.8 * k;
  g.beginPath();
  for (let i = 0; i < 7; i++) {
    const x = (i - 3) * 3.3,
      r = 2 + hash(i + seed) + Math.sin(time * 8 + i * 1.9 + seed) * 0.8,
      y = Math.cos(i * 2.4) * 1.6 - (3 - Math.abs(i - 3)) * 0.9;
    g.moveTo(x + r, y);
    g.arc(x, y, r, 0, 7);
  }
  g.fill();
  g.globalAlpha = 1;
}

export interface Jet {
  note: KeeperNoteId;
  /** Seconds since its note sounded. */
  age: number;
  /** How high it leaps (px). */
  height: number;
}

/** One note's water now: where it stands and how high it is. */
interface Spout {
  id: KeeperNoteId;
  color: string;
  seed: number;
  x: number;
  y: number;
  leaps: readonly Jet[];
  h: number;
}

/** The top of the highest note a jet of `height` carries: the scale's ends
 * stand farthest up the screen. (Its head over the crest, then its stem.) */
export const jetsTop = (F: Basin, height: number) =>
  jetPlace(F, KEEPER_NOTES[0]!.id).y - height - 14 - 40;

function drawWater(g: G, p: Spout, time: number, low: boolean) {
  const { color, seed, h } = p,
    strong = smoothstep(0, 30, h);
  g.save();
  g.translate(p.x, p.y);
  if (!low) GFX.blit(g, noteGlow(color), 0, 0, 0.95, false, strong * 0.9);
  if (h > 0.5) {
    drawColumn(g, color, h, time, seed);
    if (!low)
      GFX.blit(g, mist(), waver(1, time, seed), -h, 0.5, false, strong * 0.7);
    drawCrest(g, h, time, seed, low);
  }
  for (const { age, height } of p.leaps) {
    const drops = jetDrops(height, seed, low ? 5 : 13);
    drawDrops(g, drops, age, jetGravity(height), () => color);
  }
  g.restore();
}

/** The note rides the crest; under the water's line it is out of sight,
 * behind the foam. */
function drawRider(g: G, { id, seed, x, y, h }: Spout, time: number) {
  if (h <= 0.5) return;
  g.save();
  g.beginPath();
  g.rect(x - 60, y - h - 120, 120, h + 123);
  g.clip();
  drawMark(
    g,
    id,
    x + waver(1, time, seed),
    y + 20 - h - 34 * smoothstep(0, 40, h) + Math.sin(time * 8) * 1.4,
    1,
  );
  g.restore();
  g.save();
  g.translate(x, y);
  drawFoam(g, h, time, seed);
  g.restore();
}

/** Reduce motion: the note over its light on the water, fading. */
function drawCalm(g: G, { id, color, x, y, leaps }: Spout, low: boolean) {
  const seen = Math.max(
    ...leaps.map(({ age: a }) => fadeInOut(a / LEAP_S, 0.2, 0.4)),
  );
  if (!low) GFX.blit(g, noteGlow(color), x, y, 0.9, false, seen * 0.8);
  drawMark(g, id, x, y - 26, seen);
}

/**
 * Every jet of the fountain's answer: the water, the far ends first, then
 * the notes over it from left to right, so no drop crosses a name and no
 * note's flag covers the next one's.
 */
export function drawJets(
  g: G,
  F: Basin,
  jets: readonly Jet[],
  time: number,
  o: NoteLook,
) {
  const spouts = KEEPER_NOTES.flatMap(({ id, color, semitone }): Spout[] => {
    const leaps = jets.filter(
      (j) => j.note === id && j.age > 0 && j.age < JET_S,
    );
    if (!leaps.length) return [];
    // One nozzle: a note sounded again throws the same water up again.
    const h = Math.max(...leaps.map((j) => j.height * jetRise(j.age)));
    return [{ id, color, seed: semitone, ...jetPlace(F, id), leaps, h }];
  });
  if (o.reduced) {
    for (const p of spouts) drawCalm(g, p, o.low);
    return;
  }
  for (const p of [...spouts].sort((a, b) => a.y - b.y))
    drawWater(g, p, time, o.low);
  for (const p of spouts) drawRider(g, p, time);
}

const SPLASH_GRAVITY = 620;
/** The last chord: the top jet bursts, and its drops land in the basin. */
const splashDrops = (F: Basin, n: number) =>
  GFX.memo(`note-splash:${F.rx}:${F.ry}:${n}`, () => {
    const w = waterOf(F);
    return Array.from({ length: n }, (_, i): Drop => {
      const a = ((i + hash(i) * 0.8) / n) * Math.PI * 2,
        out = 0.45 + hash(i + 200) * 0.48;
      return {
        born: 0.05 + hash(i + 400) * 0.4,
        y0: BOWLS[1].by - 48,
        x: Math.cos(a) * w.rx * out,
        y: w.dy + Math.sin(a) * w.ry * out,
        flight: 0.95 + hash(i + 600) * 0.3,
      };
    });
  });

export function drawSplash(g: G, F: Basin, age: number, o: NoteLook) {
  if (age <= 0 || age >= SPLASH_S || o.reduced) return;
  g.save();
  g.translate(F.x, F.y);
  g.lineCap = "round";
  drawDrops(
    g,
    splashDrops(F, o.low ? 14 : 48),
    age,
    SPLASH_GRAVITY,
    (i) => KEEPER_NOTES[i % KEEPER_NOTES.length]!.color,
  );
  g.restore();
}
