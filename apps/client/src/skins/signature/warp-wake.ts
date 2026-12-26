import { easeIn, easeOut, hash, life, mix, span } from "../fx-timing";
import {
  curveAt,
  cutStar,
  disc,
  ribbon,
  TAU,
  type G,
  type Pt,
  type Stage,
} from "./shapes";

/**
 * What flies on out of the Star tunnel's gate, to the right: three shooting
 * stars with long trails back to the gate, small stars scattered off them,
 * and a ringed planet the tunnel has carried along. A trail is drawn after its
 * star as the star goes out, so nothing is left hanging as the tunnel shuts.
 */
const INK = 0x120a2c;
const STAR = { ink: 0x4a2a86, lit: 0xfffbe6, shade: 0xffd36e };
/** A trail from the gate: where it bends, where it ends, its tones. */
const TRAILS = [
  {
    via: [
      { x: 58, y: -92 },
      { x: 110, y: -112 },
    ],
    to: { x: 160, y: -108 },
    wide: 15,
    starts: 0.36,
    tones: { deep: 0x43289f, mid: 0x9f7bff, core: 0xf1eaff },
  },
  {
    via: [
      { x: 62, y: -50 },
      { x: 116, y: -52 },
    ],
    to: { x: 166, y: -58 },
    wide: 19,
    starts: 0.42,
    tones: { deep: 0x1c4f9e, mid: 0x63cfff, core: 0xf0fbff },
  },
  {
    via: [
      { x: 52, y: -20 },
      { x: 100, y: -13 },
    ],
    to: { x: 150, y: -20 },
    wide: 13,
    starts: 0.5,
    tones: { deep: 0x8a2f8f, mid: 0xff8fe0, core: 0xfff0fb },
  },
] as const;
const RUN = 0.42;
/** When each trail lets go of the gate, after its own start. */
const LETS_GO = 0.98,
  GONE = 0.5;

const lineOf = (from: Pt, i: number): Pt[] => [
  { x: from.x + 14, y: mix(from.y, TRAILS[i].via[0].y, 0.35) },
  ...TRAILS[i].via,
  TRAILS[i].to,
];

function trail(g: G, s: Stage, line: Pt[], i: number, t: number) {
  const { wide, starts, tones } = TRAILS[i],
    head = easeOut(span(t, starts, starts + RUN)),
    tail = easeIn(span(t, starts + LETS_GO, starts + LETS_GO + GONE));
  if (head - tail < 0.02) return;
  const pts = Array.from({ length: 19 }, (_, j) =>
      s.at(curveAt(line, mix(tail, head, j / 18))),
    ),
    /** A hair at the gate, broadest just behind its star. */
    half = (w: number) => (k: number) =>
      (w / 2) * s.u * Math.min(0.1 + 0.9 * k ** 1.2, (1 - k) * 9 + 0.2);
  for (const [w, tone, alpha] of [
    [wide + 2.6, INK, 0.9],
    [wide, tones.deep, 1],
    [wide * 0.72, tones.mid, 1],
    [wide * 0.3, tones.core, 1],
  ] as const)
    g.fillStyle(tone, alpha).fillPoints(ribbon(pts, half(w)), true);
}

/** The star at a trail's head, there till its trail has caught up with it. */
function headStar(g: G, s: Stage, line: Pt[], i: number, t: number) {
  const { wide, starts, tones } = TRAILS[i],
    out = starts + LETS_GO + GONE,
    a = life(t, starts, starts + 0.08, out - 0.16, out);
  if (a <= 0) return;
  const p = s.at(curveAt(line, easeOut(span(t, starts, starts + RUN)))),
    r = wide * (1.12 + 0.07 * Math.sin(t * 9 + i * 2)) * s.u;
  for (let k = 1.35; k > 0.5; k -= 0.14)
    disc(g.fillStyle(tones.mid, 0.085 * a), p.x, p.y, r * k);
  cutStar(g, p.x, p.y, r, STAR, a, 0.18 - i * 0.16);
}

/** Small stars shaken off a trail as it runs. */
function scattered(
  g: G,
  s: Stage,
  line: Pt[],
  i: number,
  t: number,
  few: boolean,
) {
  const { starts } = TRAILS[i];
  for (let j = 0; j < (few ? 1 : 3); j++) {
    const from = starts + 0.1 + j * 0.21,
      k = span(t, from, from + 0.62);
    if (k <= 0 || k >= 1) continue;
    const at = curveAt(line, easeOut(k)),
      off = (j % 2 ? 1 : -1) * mix(9, 17, hash(i * 7 + j)),
      p = s.at({ x: at.x, y: at.y + off * k });
    cutStar(
      g,
      p.x,
      p.y,
      mix(4, 7, hash(i * 5 + j + 3)) * s.u,
      STAR,
      life(k, 0, 0.15, 0.7, 1),
      k * 1.4,
    );
  }
}

/** The planet: a lit ball, its far half in shade, and a ring round it. */
const PLANET = {
  ink: 0x2b1036,
  base: 0xff9a5c,
  lit: 0xffd9a0,
  shade: 0xb4487a,
  band: 0xe46a5e,
  ring: 0xffe9b8,
  ringShade: 0xb98ad8,
};
function planet(g: G, s: Stage, from: Pt, t: number) {
  const come = easeOut(span(t, 0.44, 1)),
    a = life(t, 0.44, 0.58, 1.55, 1.9);
  if (a <= 0) return;
  const at = {
      x: mix(from.x + 20, 118, come),
      y: mix(from.y, -80, come) + 2.5 * Math.sin(t * 3),
    },
    c = s.at(at),
    r = mix(5, 14, come) * s.u,
    tilt = -0.32,
    /** Half of the ring: the far half behind the ball, the near one over it. */
    ring = (k: number, a0: number, a1: number) =>
      Array.from({ length: 13 }, (_, i) => {
        const b = mix(a0, a1, i / 12),
          x = Math.cos(b) * r * k,
          y = Math.sin(b) * r * k * 0.3;
        return {
          x: c.x + x * Math.cos(tilt) - y * Math.sin(tilt),
          y: c.y + x * Math.sin(tilt) + y * Math.cos(tilt),
        };
      }),
    half = (a0: number, a1: number) => {
      const line = ring(1.85, a0, a1);
      g.lineStyle(r * 0.42, PLANET.ink, a).strokePoints(line);
      g.lineStyle(r * 0.27, PLANET.ringShade, a).strokePoints(line);
      g.lineStyle(r * 0.13, PLANET.ring, a).strokePoints(line);
    };
  half(Math.PI, TAU);
  disc(g.fillStyle(PLANET.ink, a), c.x, c.y, r + 1.5 * s.u);
  disc(g.fillStyle(PLANET.shade, a), c.x, c.y, r);
  disc(g.fillStyle(PLANET.base, a), c.x - r * 0.12, c.y - r * 0.12, r * 0.84);
  g.fillStyle(PLANET.band, a).fillEllipse(
    c.x - r * 0.1,
    c.y + r * 0.16,
    r * 1.5,
    r * 0.26,
    18,
  );
  disc(g.fillStyle(PLANET.lit, a), c.x - r * 0.32, c.y - r * 0.36, r * 0.38);
  half(0, Math.PI);
}

export function warpWake(g: G, s: Stage, t: number, gate: Pt, plain: boolean) {
  const lines = TRAILS.map((_, i) => lineOf(gate, i));
  lines.forEach((line, i) => trail(g, s, line, i, t));
  planet(g, s, gate, t);
  lines.forEach((line, i) => scattered(g, s, line, i, t, plain));
  lines.forEach((line, i) => headStar(g, s, line, i, t));
}
