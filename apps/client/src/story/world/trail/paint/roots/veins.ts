/**
 * The notes' light in the finale's hall once First Tussle is won: it runs
 * down inside the roots like blood in veins, over the floor in thin
 * runnels, and pools on the paved floor, each note round its own stone and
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
import { EIGHTH_TONE, NOTE_TONES } from "../../../../octave/note-colours";
import { CHANNEL, SPOKE, noteAtPlace, noteTurn, onCourt } from "./court";
import { COLUMNS, GRIPS, LONG_ROOT, TRUNKS, type HallRoot } from "./hall-roots";
import type { Glow } from "./light-map";
import { NEAR_ROOTS } from "./near-edge";
import { COURT } from "./place";
import { CUT, ROOF_ENDS, onLine, roofAt, type P } from "./rim";
import { spineOnTrail } from "./root-paint";

const EIGHTH = NOTE_TONES.length;
const WHITE: RGB = [255, 252, 240];
const toneOf = (note: number) => hex(NOTE_TONES[note] ?? EIGHTH_TONE);

/** From a root's foot over the floor to its note's stone. */
const RUNNELS: readonly { note: number; way: readonly P[] }[] = [
  {
    note: 0,
    way: [
      [1924, 464],
      [1884, 482],
      [1862, 520],
    ],
  },
  {
    note: 1,
    way: [
      [2106, 486],
      [2104, 494],
    ],
  },
  {
    note: 2,
    way: [
      [2432, 410],
      [2440, 440],
      [2418, 472],
    ],
  },
  {
    note: 3,
    way: [
      [2826, 406],
      [2812, 456],
      [2742, 508],
    ],
  },
  {
    note: 4,
    way: [
      [2868, 400],
      [2882, 470],
      [2850, 572],
      [2722, 664],
    ],
  },
  {
    note: 5,
    way: [
      [2312, 768],
      [2292, 748],
    ],
  },
  {
    note: 6,
    way: [
      [1766, 488],
      [1742, 566],
      [1752, 640],
      [1818, 684],
    ],
  },
];
const waysIn = RUNNELS.map(({ note, way }) => ({
  note,
  line: smoothLine([...way, onCourt(noteTurn(note), CHANNEL.mid)]),
}));

function smoothLine(pts: readonly P[]): P[] {
  const n = (pts.length - 1) * 16;
  return Array.from({ length: n + 1 }, (_, i) =>
    onLine(pts, (i / n) * (pts.length - 1)),
  );
}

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
    };
  });
}

const LIT_ROOTS = () => [
  ...COLUMNS,
  ...LONG_ROOT,
  ...TRUNKS,
  ...GRIPS,
  ...NEAR_ROOTS,
];

/** A line of light: its glow in what it runs through, then its bright core,
 *  stronger and weaker along it. */
function flow(
  c: Ctx,
  line: readonly P[],
  col: RGB,
  wide: number,
  power: number,
  seed: number,
) {
  const k = c.getTransform().a;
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
    c.strokeStyle = css(col, a * power);
    c.lineWidth = pen(w);
    draw(0, line.length);
  }
  c.filter = "none";
  c.lineCap = "butt";
  const RUN = 4;
  for (let i = 0; i < line.length - 1; i += RUN) {
    const pulse = clamp01((fbm(i / 13, seed, 1973, 3) - 0.22) * 1.9);
    c.strokeStyle = css(mix(col, WHITE, 0.24 * pulse), pulse * power);
    c.lineWidth = pen(wide * (0.45 + pulse * 0.6));
    draw(i, i + RUN + 1);
  }
}

/** The runnels, the channel, the lines in to the middle, and the pools. */
export function pools(c: Ctx) {
  c.save();
  c.globalCompositeOperation = "screen";
  waysIn.forEach(({ note, line }) =>
    flow(c, line, toneOf(note), 2.7, 0.8, 1981 + note),
  );
  ringOfLight(c);
  NOTE_TONES.forEach((tone, i) => {
    const col = hex(tone);
    const turn = noteTurn(i);
    const line = Array.from({ length: 24 }, (_, n) =>
      onCourt(turn, SPOKE.from + ((SPOKE.to - SPOKE.from) * n) / 23),
    );
    flow(c, line, col, 2.3, 0.8, 1991 + i);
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

/** The light in every root, where it is not behind the earth overhead. */
export function veins(c: Ctx, width: number) {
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
  for (const root of LIT_ROOTS())
    for (const { note, line, seed } of strandsOf(root))
      flow(c, line, toneOf(note), root.from > 60 ? 3 : 2.3, 0.85, seed);
  c.restore();
}

/** What that light throws on all round it (light.ts). */
export function veinGlows(): Glow[] {
  const along = (line: readonly P[], note: number, r: number, power: number) =>
    line
      .filter((_, i) => i % 26 === 6)
      .map(([x, y]) => ({ x, y, rx: r, ry: r, col: toneOf(note), power }));
  // The roots under the Spire lie so close that a little from each is much.
  return [
    ...LIT_ROOTS().flatMap((root) =>
      strandsOf(root)
        .slice(0, Math.max(1, root.notes.length))
        .flatMap(({ line, note }) =>
          along(
            line,
            note,
            150 + root.from * 1.6,
            (GRIPS.includes(root) ? 0.06 : 0.15) / Math.sqrt(root.notes.length),
          ),
        ),
    ),
    ...waysIn.flatMap(({ note, line }) => along(line, note, 74, 0.26)),
  ];
}
