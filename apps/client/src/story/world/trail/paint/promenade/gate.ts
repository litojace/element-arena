/**
 * The West Arch from the boulevard's side: the road runs through it, so it
 * stands across the road, its near pier on this side and its far one on
 * that. Its face looks east, up the boulevard, and the light from the
 * Atrium's doors lies on it.
 *
 * Its points are (u, v, h): along the road, away from the eye, up. What
 * goes away from the eye rises and leans east (way.ts LEAN).
 */
import {
  clamp01,
  css,
  fbm,
  grain,
  ink,
  mix,
  tone,
  trace,
  type Ctx,
  type RGB,
} from "../../../../comic/scenery/paint/brush";
import { brass, sunRelief } from "../../../../comic/scenery/paint/brass";
import {
  marbleAt,
  marbleBlock,
} from "../../../../comic/scenery/paint/promenade-marble";
import { PROM } from "../../../../comic/scenery/paint/promenade-palette";
import type { Stand } from "../stand";
import { LEAN } from "./way";

type P = [number, number];
type At = (u: number, v: number, h: number) => P;

/** Its thickness along the road; its piers' and its opening's depth. */
const THICK = 28,
  PIER = 26,
  OPEN = 96;
const DEEP = PIER * 2 + OPEN;
/** Where the arch springs, how high it rises, and the whole gate's top. */
const SPRING = 100,
  RISE = 50,
  TOP = 208;

/** One stone face: marble in courses, `light` more or less of it. */
function face(
  c: Ctx,
  pts: readonly P[],
  light: number,
  o: { seed: number; course?: (x: number, y: number) => number },
) {
  const xs = pts.map(([x]) => x),
    ys = pts.map(([, y]) => y);
  const x0 = Math.min(...xs),
    y0 = Math.min(...ys);
  const box = {
    x: x0,
    y: y0,
    w: Math.max(...xs) - x0,
    h: Math.max(...ys) - y0,
  };
  trace(c, pts);
  grain(c, box, 0.9, (x, y) => {
    let col = marbleAt(x * 2.2, y * 2.2, o.seed, 0.4);
    if (o.course) {
      const h = o.course(x, y) / 21;
      const f = h - Math.floor(h);
      if (f < 0.07) col = tone(col, -0.2);
      else if (f < 0.13) col = tone(col, 0.14);
      col = tone(col, (((Math.floor(h) * 7) % 5) - 2) * 0.022);
    }
    // Rain and dust have darkened its foot.
    const low = clamp01((y - (y0 + box.h * 0.7)) / (box.h * 0.3));
    col = tone(col, light - low * 0.1 * fbm(x / 9, y / 16, o.seed + 2, 2));
    return [...col, 255];
  });
  trace(c, pts);
  ink(c, 1.8, 0.75);
}

/** The arch's line: from its near foot up, over, and down to its far one. */
function archLine(at: At, u: number): P[] {
  const mid = PIER + OPEN / 2,
    out: P[] = [at(u, PIER, 0)];
  for (let i = 0; i <= 28; i++) {
    const a = Math.PI * (1 - i / 28);
    out.push(
      at(u, mid + (Math.cos(a) * OPEN) / 2, SPRING + Math.sin(a) * RISE),
    );
  }
  out.push(at(u, PIER + OPEN, 0));
  return out;
}

/** One flat gilt face. */
function gilt(c: Ctx, pts: readonly P[], facing: number) {
  trace(c, pts);
  c.fillStyle = css(brass(facing));
  c.fill();
  ink(c, 1.3, 0.65);
}

/** A gilt band from `h` to `h + tall`: its near end, then its east side
 *  along each of `runs` (near to far). */
function band(
  c: Ctx,
  at: At,
  o: {
    h: number;
    tall: number;
    out: number;
    runs: readonly (readonly [number, number])[];
  },
) {
  const { h, tall, out, runs } = o;
  const u = THICK + out,
    v = runs[0][0];
  for (const [v0, v1] of [...runs].reverse())
    gilt(
      c,
      [at(u, v0, h), at(u, v1, h), at(u, v1, h + tall), at(u, v0, h + tall)],
      0.55,
    );
  gilt(
    c,
    [at(-out, v, h), at(u, v, h), at(u, v, h + tall), at(-out, v, h + tall)],
    -0.45,
  );
}

/** The hall's own sun over the arch, laid on the leaning east face. */
function carvedSun(c: Ctx) {
  c.save();
  // The face's own axes: across it is v, up is up.
  c.transform(LEAN, -1, 0, 1, THICK - GATE.w / 2, 0);
  const o = { x: PIER + OPEN / 2, y: -(SPRING + RISE + 14), r: 37 };
  sunRelief(c, 1, (col) => col, { ...o, shade: 2 });
  c.restore();
}

/** How high the coping's ridge stands over its eaves. */
const RIDGE = 15;

/** The coping: a low stone roof along the gate, laid slab by slab, its
 *  east slope in the light and its west one turned from it. */
function coping(c: Ctx, at: At) {
  const o = 6,
    h = TOP + 7,
    slabs = 7,
    ridge = THICK / 2;
  const line = (i: number) => -o + ((DEEP + o * 2) * i) / slabs;
  for (let i = slabs - 1; i >= 0; i--) {
    const v0 = line(i),
      v1 = line(i + 1);
    const slope = (u: number, col: RGB) => {
      trace(c, [
        at(u, v0, h),
        at(ridge, v0, h + RIDGE),
        at(ridge, v1, h + RIDGE),
        at(u, v1, h),
      ]);
      c.fillStyle = css(tone(col, ((i * 5) % 3) * 0.035 - 0.04));
      c.fill();
      ink(c, 1, 0.4);
    };
    slope(-o, mix(PROM.marbleMid, PROM.marbleShade, 0.5));
    slope(THICK + o, PROM.marbleLit);
  }
  // Its near end: a small gable, turned from the light.
  trace(c, [at(-o, -o, h), at(THICK + o, -o, h), at(ridge, -o, h + RIDGE)]);
  c.fillStyle = css(tone(PROM.marbleShade, 0.08));
  c.fill();
  ink(c, 1.5, 0.7);
  trace(c, [
    at(-o, -o, h),
    at(ridge, -o, h + RIDGE),
    at(ridge, DEEP + o, h + RIDGE),
    at(THICK + o, DEEP + o, h),
    at(THICK + o, -o, h),
  ]);
  ink(c, 1.6, 0.7);
}

/** How far the gate reaches across the picture, and up, at size 1. */
export const GATE = { w: THICK + DEEP * LEAN, h: DEEP + TOP + 30 } as const;

export function westGate(c: Ctx, s: Stand) {
  c.save();
  c.translate(s.x, s.y);
  c.scale(s.k, s.k);
  const at: At = (u, v, h) => [u - GATE.w / 2 + v * LEAN, -v - h];
  const height = (x: number, y: number) => {
    // On the east face a point's depth is told by how far it leans.
    const v = (x + GATE.w / 2 - THICK) / LEAN;
    return -y - v;
  };
  // Through the opening: the far pier's near side, and the arch's own
  // hollow curving over it, in the gate's own shade.
  const back = archLine(at, 0),
    front = archLine(at, THICK);
  const n = front.length;
  for (let i = Math.floor(n / 2) - 1; i < n - 1; i++) {
    const pts: P[] = [back[i], front[i], front[i + 1], back[i + 1]];
    trace(c, pts);
    // Dark at the crown, which looks down; the pier's side faces us, paler
    // toward the light at its east edge.
    const t = (i - n / 2) / (n / 2);
    const own = mix(PROM.marbleShade, PROM.marbleMid, Math.max(0, t) ** 0.7);
    const g = c.createLinearGradient(back[i][0], 0, front[i][0], 0);
    g.addColorStop(0, css(tone(own, -0.16)));
    g.addColorStop(1, css(tone(own, 0.14)));
    c.fillStyle = g;
    c.fill();
  }
  // The hollow's far edge, against the open.
  c.beginPath();
  back
    .slice(Math.floor(n / 2) - 1)
    .forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  ink(c, 1.4, 0.6);
  // The east face, the opening cut out of it.
  const outline: P[] = [
    at(THICK, 0, 0),
    at(THICK, 0, TOP),
    at(THICK, DEEP, TOP),
    at(THICK, DEEP, 0),
    ...[...front].reverse(),
  ];
  face(c, outline, 0.16, { seed: 71, course: height });
  // Its ring of wedge stones, the key one gilt.
  const mid = PIER + OPEN / 2;
  const ring = (a: number, r: number): P =>
    at(
      THICK,
      mid + Math.cos(a) * (OPEN / 2 + r * 0.6),
      SPRING + Math.sin(a) * (RISE + r),
    );
  const stones = 13;
  for (let i = 0; i < stones; i++) {
    const a = Math.PI * (1 - i / stones),
      b = Math.PI * (1 - (i + 1) / stones);
    const key = i === (stones - 1) / 2;
    const out = key ? 21 : 15;
    trace(c, [
      ring(a, 0),
      ring((a + b) / 2, 0),
      ring(b, 0),
      ring(b, out),
      ring((a + b) / 2, out),
      ring(a, out),
    ]);
    c.fillStyle = css(
      key ? brass(0.7) : tone(PROM.marbleLit, i % 2 ? -0.05 : -0.15),
    );
    c.fill();
    ink(c, 1.2, 0.6);
  }
  carvedSun(c);
  // The near pier's front, turned from the light.
  face(
    c,
    [at(0, 0, 0), at(THICK, 0, 0), at(THICK, 0, TOP), at(0, 0, TOP)],
    -0.17,
    { seed: 72, course: (_x, y) => -y },
  );
  // A long sunk panel in it.
  trace(c, [
    at(8, 0, 34),
    at(THICK - 8, 0, 34),
    at(THICK - 8, 0, 166),
    at(8, 0, 166),
  ]);
  c.fillStyle = css(PROM.marbleShade, 0.4);
  c.fill();
  ink(c, 1.2, 0.5);
  c.beginPath();
  c.moveTo(...at(THICK - 8, 0, 166));
  c.lineTo(...at(8, 0, 166));
  c.lineTo(...at(8, 0, 34));
  ink(c, 1.8, 0.45);
  const [px, py] = at(THICK / 2, 0, 178);
  sunRelief(c, 1, (col) => tone(col, -0.12), { x: px, y: py, r: 11 });
  band(c, at, {
    h: SPRING - 3,
    tall: 6,
    out: 1.5,
    runs: [
      [-1.5, PIER],
      [PIER + OPEN, DEEP + 1.5],
    ],
  });
  // Plinths under both piers.
  const plinth = (v0: number, v1: number) => {
    const t = 13,
      o = 3;
    face(
      c,
      [
        at(THICK + o, v0, 0),
        at(THICK + o, v1, 0),
        at(THICK + o, v1, t),
        at(THICK + o, v0, t),
      ],
      0.12,
      { seed: 73 },
    );
    if (v0 > 0) return;
    face(
      c,
      [
        at(-o, v0, 0),
        at(THICK + o, v0, 0),
        at(THICK + o, v0, t),
        at(-o, v0, t),
      ],
      -0.2,
      { seed: 74 },
    );
  };
  plinth(PIER + OPEN - 2, DEEP + 3);
  plinth(-3, PIER + 2);
  // The cornice, and the coping's bright top.
  band(c, at, { h: TOP, tall: 7, out: 4, runs: [[-4, DEEP + 4]] });
  coping(c, at);
  // A gilt ball at each end of the ridge, on its own small block.
  for (const v of [DEEP, 0]) {
    const [x, y] = at(THICK / 2, v, TOP + 7 + RIDGE - 2);
    marbleBlock(c, 1, (col) => col, {
      x,
      y,
      w: 11,
      h: 5,
      top: 0,
      seed: 75,
    });
    const cy = y - 12;
    const g = c.createRadialGradient(x + 2.5, cy - 3, 0.5, x, cy, 9);
    g.addColorStop(0, css(mix(PROM.goldLit, PROM.white, 0.5)));
    g.addColorStop(0.5, css(PROM.gold));
    g.addColorStop(1, css(PROM.goldShade));
    c.beginPath();
    c.arc(x, cy, 8, 0, Math.PI * 2);
    c.fillStyle = g;
    c.fill();
    ink(c, 1.5, 0.75);
  }
  c.restore();
}

/** The gate's footprint on the ground, for its shade. */
export function gateFoot(s: Pick<Stand, "x" | "y" | "k">): P[][] {
  const at = (u: number, v: number): P => [
    s.x + (u - GATE.w / 2 + v * LEAN) * s.k,
    s.y - v * s.k,
  ];
  return [
    [at(0, 0), at(THICK, 0), at(THICK, PIER), at(0, PIER)],
    [at(0, PIER + OPEN), at(THICK, PIER + OPEN), at(THICK, DEEP), at(0, DEEP)],
  ];
}

/** What the near pier covers of the road behind it: from x to x. */
export const nearPier = (s: Pick<Stand, "x" | "k">): P => [
  s.x + (-GATE.w / 2 - 3) * s.k,
  s.x + (THICK + PIER * LEAN - GATE.w / 2 + 2) * s.k,
];
