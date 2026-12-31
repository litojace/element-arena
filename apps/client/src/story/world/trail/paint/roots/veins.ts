/**
 * The notes' light in the finale's hall once First Tussle is won: it runs
 * down inside the roots like blood in veins, over the floor in its runnels
 * (runnels.ts), and pools on the paved floor, each note round its own stone and
 * the eighth in the middle. Lines come from the root table (hall-roots.ts),
 * so the light is always in the wood.
 */
import {
  bloom,
  clamp01,
  css,
  fbm,
  hex,
  mix,
  pen,
  rng,
  type Ctx,
  type RGB,
} from "../../../../comic/scenery/paint/brush";
import { NOTE_TONES } from "../../../../octave/note-colours";
import { CHANNEL, noteAtPlace, noteTurn, onCourt } from "./court";
import { COLUMNS, GRIPS, LONG_ROOT, TRUNKS, type HallRoot } from "./hall-roots";
import type { Glow } from "./light-map";
import { NEAR_ROOTS } from "./near-edge";
import { COURT } from "./place";
import { CUT, ROOF_ENDS, roofAt, type P } from "./rim";
import { spineOnTrail } from "./root-paint";
import { RUNNELS, WHITE, runningLight, toneOf } from "./runnels";

const EIGHTH = NOTE_TONES.length;

/** The strands of light in one root: beside each other, wandering, each in
 *  one of its notes' colors. */
function strandsOf(root: HallRoot) {
  if (!root.notes.length) return [];
  const whole = spineOnTrail(root);
  // Not round its blunt end (roots-wood.ts roundEnd): light runs on there.
  const end = whole.findIndex(({ part }) => part >= root.points.length - 1);
  const spine = whole.slice(0, end + 1);
  const thick = Math.max(root.from, root.to);
  const many = Math.max(root.notes.length, thick > 60 ? 4 : thick > 30 ? 3 : 2);
  return Array.from({ length: many }, (_, i) => {
    const seed = root.look.seed + i * 17;
    const lane = many === 1 ? 0 : (i / (many - 1)) * 0.9 - 0.45;
    return {
      note: root.notes[i % root.notes.length],
      // Its strands come together at its foot, where the runnel starts.
      line: spine.map((s, n): P => {
        const t = clamp01((n / spine.length - 0.72) / 0.28);
        const apart = 1 - t * t * (3 - 2 * t);
        const v = lane + (fbm(s.at / 74, seed, 1971, 2) - 0.5) * 1.9;
        const k = Math.max(-0.82, Math.min(0.82, v)) * s.r * apart;
        return [s.x + s.nx * k, s.y + s.ny * k];
      }),
      seed,
      dies: root.feeds ? undefined : deadEnd(root),
    };
  });
}

/** Between what heights the light of a root that feeds no runnel dies away:
 *  over its lower part, so it never stops short at its foot. */
type DeadEnd = readonly [from: number, to: number];
function deadEnd({ points }: HallRoot): DeadEnd {
  const [, top] = points[0],
    [, foot] = points[points.length - 1];
  const high = foot - Math.max(0, top);
  return [foot - high * 0.42, foot - high * 0.1];
}
/** How much of a light is left at height `y`. */
const leftAt = (dies: DeadEnd | undefined, y: number) =>
  dies ? 1 - clamp01((y - dies[0]) / (dies[1] - dies[0])) : 1;

/** The hall's lit roots, behind what stands on its floor. */
export const ROOTS_BEHIND = [...COLUMNS, ...LONG_ROOT, ...TRUNKS, ...GRIPS];

/** A line of light: its glow in what it runs through, then its bright core,
 *  stronger and weaker along it. */
function flow(
  c: Ctx,
  line: readonly P[],
  col: RGB,
  wide: number,
  power: number,
  seed: number,
  dies?: DeadEnd,
) {
  const k = c.getTransform().a;
  /** The light's color, going out where it dies. */
  const lit = (tone: RGB, a: number) => {
    if (!dies) return css(tone, a);
    const fall = c.createLinearGradient(0, dies[0], 0, dies[1]);
    fall.addColorStop(0, css(tone, a));
    fall.addColorStop(1, css(tone, 0));
    return fall;
  };
  const draw = (from: number, to: number) => {
    c.beginPath();
    line.slice(from, to).forEach(([x, y], i) => {
      if (i) c.lineTo(x, y);
      else c.moveTo(x, y);
    });
    c.stroke();
  };
  c.lineJoin = "round";
  for (const [w, a, soft] of [
    [wide * 9, 0.34, 8],
    [wide * 3, 0.5, 2],
  ] as const) {
    c.filter = `blur(${soft * k}px)`;
    c.lineCap = "round";
    c.strokeStyle = lit(col, a * power);
    c.lineWidth = pen(w);
    draw(0, line.length);
  }
  c.filter = "none";
  c.lineCap = "butt";
  const RUN = 4;
  for (let i = 0; i < line.length - 1; i += RUN) {
    const pulse = clamp01((fbm(i / 13, seed, 1973, 3) - 0.22) * 1.9);
    c.strokeStyle = lit(mix(col, WHITE, 0.24 * pulse), pulse * power);
    c.lineWidth = pen(wide * (0.45 + pulse * 0.6));
    draw(i, i + RUN + 1);
  }
}

/** The runnels, the channel, the lines in to the middle, and the pools. */
export function pools(c: Ctx) {
  c.save();
  c.globalCompositeOperation = "screen";
  runningLight(c);
  ringOfLight(c);
  NOTE_TONES.forEach((tone, i) => {
    const col = hex(tone);
    const turn = noteTurn(i);
    const [x, y] = onCourt(turn, CHANNEL.mid);
    bloom(c, x, y, 92, 30, col, 0.5);
    bloom(c, x, y, 34, 11.5, mix(col, WHITE, 0.35), 0.95);
    // Its light stands over it a little, as mist does.
    for (let n = 1; n <= 6; n++)
      bloom(c, x, y - n * 17, 46 - n * 4, 26, col, 0.17 * (1 - n / 7));
  });
  heart(c);
  motes(c);
  c.restore();
}

/** Sparks of every note going up over the paved floor, fewer and smaller the
 *  higher they are. */
function motes(c: Ctx) {
  const r = rng(2011);
  for (let i = 0; i < 130; i++) {
    const turn = r();
    const [x, y] = onCourt(turn, 0.2 + r() * 0.75);
    const up = r() ** 1.7 * 420;
    const note = noteAtPlace(Math.floor((turn + 0.25) * NOTE_TONES.length));
    const col = r() < 0.25 ? toneOf(EIGHTH) : toneOf(note);
    const size = (1 + r() * 1.5) * (1 - up / 620);
    const at = x + (fbm(up / 90, i, 2013, 2) - 0.5) * 50;
    bloom(c, at, y - up, size * 5.5, size * 5.5, col, 0.4);
    bloom(c, at, y - up, size * 1.7, size * 1.7, mix(col, WHITE, 0.6), 0.95);
  }
}

/** The channel full of light: each note's color meets the next halfway. */
function ringOfLight(c: Ctx) {
  const many = NOTE_TONES.length;
  const { x, y, rx, ry } = COURT;
  const r = rx * CHANNEL.mid;
  const k = c.getTransform().a;
  c.save();
  // Drawn as a circle laid flat, so it is thin at its back and front.
  c.translate(x, y);
  c.scale(1, ry / rx);
  for (const [wide, a, soft] of [
    [17, 0.55, 5],
    [6, 0.95, 0],
  ] as const) {
    const round = c.createConicGradient(-Math.PI / 2, 0, 0);
    for (let i = 0; i <= many * 2; i++) {
      // On a note's stone its own color, halfway to the next both.
      const place = (i - 1) / 2;
      const col = mix(
        toneOf(noteAtPlace(Math.floor(place))),
        toneOf(noteAtPlace(Math.ceil(place))),
        0.5,
      );
      round.addColorStop(
        i / (many * 2),
        css(soft ? col : mix(col, WHITE, 0.3), a),
      );
    }
    c.filter = soft ? `blur(${soft * k}px)` : "none";
    c.strokeStyle = round;
    c.lineWidth = pen(wide);
    c.beginPath();
    c.arc(0, 0, r, 0, Math.PI * 2);
    c.stroke();
  }
  c.filter = "none";
  c.restore();
}

/** The eighth, in the middle stone, and up over it. */
function heart(c: Ctx) {
  const green = toneOf(EIGHTH);
  const { x, y, rx, ry } = COURT;
  bloom(c, x, y, rx * 0.44, ry * 0.46, green, 0.5);
  bloom(c, x, y, rx * 0.2, ry * 0.22, mix(green, WHITE, 0.3), 0.5);
  for (let n = 1; n <= 9; n++)
    bloom(c, x, y - n * 30, 128 - n * 7, 52, green, 0.15 * (1 - n / 10));
}

/** The light in `roots`, where it is not behind the earth overhead. */
export function veins(c: Ctx, width: number, roots: readonly HallRoot[]) {
  c.save();
  c.beginPath();
  c.moveTo(CUT.from, 900);
  for (let x = CUT.from; x < ROOF_ENDS; x += 5) c.lineTo(x, roofAt(x) + 3);
  c.lineTo(ROOF_ENDS, -40);
  c.lineTo(width, -40);
  c.lineTo(width, 900);
  c.closePath();
  c.clip();
  c.globalCompositeOperation = "screen";
  for (const root of roots)
    for (const { note, line, seed, dies } of strandsOf(root))
      flow(c, line, toneOf(note), root.from > 60 ? 3 : 2.3, 0.85, seed, dies);
  c.restore();
}

/** What that light throws on all round it (light.ts). */
export function veinGlows(): Glow[] {
  const along = (
    line: readonly P[],
    note: number,
    r: number,
    power: number,
    flat = 1,
    dies?: DeadEnd,
  ) =>
    line
      .filter((_, i) => i % 26 === 6)
      .map(([x, y]) => ({
        x,
        y,
        rx: r,
        ry: r * flat,
        col: toneOf(note),
        power: power * leftAt(dies, y),
      }));
  // The roots under the Spire lie so close that a little from each is much.
  return [
    ...[...ROOTS_BEHIND, ...NEAR_ROOTS].flatMap((root) =>
      strandsOf(root)
        .slice(0, Math.max(1, root.notes.length))
        .flatMap(({ line, note, dies }) =>
          along(
            line,
            note,
            150 + root.from * 1.6,
            (GRIPS.includes(root) ? 0.06 : 0.15) / Math.sqrt(root.notes.length),
            1,
            dies,
          ),
        ),
    ),
    ...RUNNELS.flatMap(({ note, line }) => along(line, note, 96, 0.3, 0.4)),
  ];
}
