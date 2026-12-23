import { mixColour } from "../../animation/colour-cycle";
import { smoothstep } from "../../animation/fade-curves";
import { BATTLE_GROUND_FLAT } from "../../ground";
import { easeOut, hash, mix, span } from "../fx-timing";
import type { DrawnEntrance } from "../raid-entrance-fx";
import { faded } from "./pens";
import {
  arc,
  contactShadow,
  disc,
  softPool,
  solidShape,
  stageAt,
  TAU,
  type G,
  type Pt,
  type Stage,
} from "./shapes";

/**
 * Bubble: a wand comes up wet out of a pot of bubble mix beside the fighter.
 * The film in its ring swells out, necks and comes loose, grows as it drifts
 * over and closes round the fighter, wobbles there, then tears open at one
 * spot and is gone in drops.
 *
 * Seconds: the wand up at 0.3, film out 0.36–0.64, round the fighter at 0.98,
 * torn at 1.34; the wand dips back 1.7–2.0 and the pot fades by 2.3.
 */
const LENGTH = 2.3;

/** The colours a soap film runs through, one melting into the next. */
const FILM = [0xff9ad6, 0xffd98f, 0xa6f2c6, 0x86dcff, 0xb9a4ff];
const INK = 0x33456e;
const WHITE = 0xffffff;
const PLASTIC = {
  ink: 0x5a1747,
  shade: 0xc93f92,
  base: 0xff72bd,
  lit: 0xffc6e6,
};
const POT = { ink: 0x17426a, shade: 0x2f86c4, base: 0x58bdf0, lit: 0xc4eeff };
const SHADE = 0x17132b;

/** The film's colour `at` of the way round its bands. */
function filmTone(at: number): number {
  const f = ((at % 5) + 5) % 5,
    i = Math.floor(f);
  return mixColour(FILM[i], FILM[(i + 1) % 5], smoothstep(0, 1, f - i));
}

interface Ball {
  c: Pt;
  rx: number;
  ry: number;
  /** How it wobbles: depth and phase. */
  wob: number;
  phase: number;
}
const rimAt = (b: Ball, a: number, k = 1): Pt => {
  const w =
    1 +
    b.wob * Math.sin(2 * a + b.phase) +
    b.wob * 0.5 * Math.sin(3 * a - b.phase * 1.3);
  return {
    x: b.c.x + Math.cos(a) * b.rx * k * w,
    y: b.c.y + Math.sin(a) * b.ry * k * w,
  };
};
/** A band of the film from `a0` to `a1`, from `out` in by `thick`. */
const band = (
  s: Stage,
  b: Ball,
  a0: number,
  a1: number,
  out: (a: number) => number,
  thick: (a: number) => number,
  n: number,
) => {
  const step = (i: number) => mix(a0, a1, i / n);
  return [
    ...Array.from({ length: n + 1 }, (_, i) =>
      s.at(rimAt(b, step(i), out(step(i)))),
    ),
    ...Array.from({ length: n + 1 }, (_, i) => {
      const a = step(n - i);
      return s.at(rimAt(b, a, out(a) - thick(a)));
    }),
  ];
};
const at1 = () => 1;

/**
 * A soap bubble: nearly nothing in its middle, its film in slow bands of
 * colour, strongest at the rim, a window's light at its upper left and again,
 * small, at its lower right. `hole` (0 to 1) of its rim has torn away.
 */
function bubble(
  g: G,
  s: Stage,
  b: Ball,
  t: number,
  alpha: number,
  plain: boolean,
  hole = 0,
) {
  if (alpha <= 0 || hole >= 1) return;
  const from = TEAR + Math.PI * hole,
    round = TAU - TAU * hole,
    whole = hole <= 0,
    // Thick at the upper left and lower right, thin between, as film is.
    thick = (a: number) => 0.075 + 0.085 * Math.cos(a - 0.75) ** 2,
    parts = Math.max(
      6,
      Math.round((b.rx < 12 ? 13 : plain ? 28 : 40) * (1 - hole)),
    );
  if (whole) {
    g.fillStyle(0xe4f6ff, 0.12 * alpha).fillPoints(
      Array.from({ length: plain ? 24 : 36 }, (_, i) =>
        s.at(rimAt(b, (i / (plain ? 24 : 36)) * TAU)),
      ),
      true,
    );
    // Bands that swirl inside it, fainter the farther in.
    for (let i = 0; i < (plain ? 3 : 5); i++) {
      const a0 = i * 1.35 + t * 0.7,
        long = 1.5 + 0.5 * Math.sin(i * 2),
        deep = 0.9 - 0.1 * (i % 3);
      g.fillStyle(filmTone(i * 1.3 + t * 0.8), 0.17 * alpha).fillPoints(
        band(
          s,
          b,
          a0,
          a0 + long,
          (a) => deep - 0.09 * Math.sin(((a - a0) / long) * Math.PI * 1.5),
          (a) => 0.2 * Math.sin(((a - a0) / long) * Math.PI),
          10,
        ),
        true,
      );
    }
  }
  g.fillStyle(INK, 0.42 * alpha).fillPoints(
    band(
      s,
      b,
      from,
      from + round,
      () => 1.03,
      () => 0.035,
      parts,
    ),
    true,
  );
  for (let i = 0; i < parts; i++) {
    const a0 = from + (round * i) / parts,
      a1 = from + (round * (i + 1)) / parts,
      mid = (a0 + a1) / 2,
      tone = filmTone((mid / TAU) * 5 + 0.9 * Math.sin(mid * 2 + t) + t * 0.9);
    g.fillStyle(tone, 0.7 * alpha).fillPoints(
      band(s, b, a0, a1, at1, thick, 1),
      true,
    );
    // Paler as it thins toward the middle.
    if (!plain)
      g.fillStyle(tone, 0.26 * alpha).fillPoints(
        band(
          s,
          b,
          a0,
          a1,
          (a) => 1 - thick(a),
          (a) => thick(a) * 0.9,
          1,
        ),
        true,
      );
  }
  g.fillStyle(WHITE, 0.8 * alpha).fillPoints(
    band(s, b, from, from + round, at1, () => 0.024, parts),
    true,
  );
  if (!whole) return;
  // The window: a bent pane at the upper left, its reflection opposite.
  const pane = (
    a0: number,
    a1: number,
    out: number,
    deep: number,
    share: number,
  ) =>
    g.fillStyle(WHITE, share * alpha).fillPoints(
      band(
        s,
        b,
        a0 * Math.PI,
        a1 * Math.PI,
        () => out,
        () => deep,
        6,
      ),
      true,
    );
  pane(1.1, 1.36, 0.83, 0.12, 0.7);
  pane(1.4, 1.47, 0.83, 0.1, 0.55);
  pane(0.17, 0.31, 0.85, 0.06, 0.55);
}

/** When it tears, and where on its rim (radians): at the upper right. */
const POP = 1.34,
  TEAR = -0.75;
/** How long the tear takes to run all the way round. */
const RUN = 0.12;
interface Drop {
  a: number;
  born: number;
  out: number;
  vx: number;
  vy: number;
  r: number;
  ground: number;
  tone: number;
}
const FALL = 820;
const DROPS: Drop[] = Array.from({ length: 24 }, (_, i) => {
  // More of them near the tear, and those fly hardest, away from it.
  const k = hash(i + 61) ** 1.5,
    side = i % 2 ? 1 : -1,
    a = TEAR + side * Math.PI * k,
    push = mix(150, 78, k) * mix(0.45, 1.2, hash(i + 5)),
    // The torn film snaps back the way it runs.
    along = side * mix(8, 34, k);
  return {
    a,
    born: POP + RUN * k,
    out: mix(0.72, 1.04, hash(i + 13)),
    vx: Math.cos(a) * push * 0.42 - Math.sin(a) * along,
    vy: Math.sin(a) * push * 0.8 + Math.cos(a) * along - 20,
    r: mix(0.8, 2.9, hash(i + 9) ** 2.4),
    ground: mix(-9, 12, hash(i + 40)),
    tone: mixColour(0xf4fcff, FILM[i % 5], 0.28),
  };
});
/** One drop of soapy water: a round belly drawn out behind it as it speeds. */
function drop(
  g: G,
  p: Pt,
  r: number,
  way: number,
  stretch: number,
  tone: number,
) {
  const cos = Math.cos(way),
    sin = Math.sin(way),
    shape = (k: number) =>
      Array.from({ length: 11 }, (_, i) => {
        const a = (i / 11) * TAU,
          c = Math.cos(a),
          x = c * r * k * (c < 0 ? stretch : 1),
          y = Math.sin(a) * r * k * (c < 0 ? 1 - 0.8 * c * c : 1);
        return { x: p.x + x * cos - y * sin, y: p.y + x * sin + y * cos };
      });
  g.fillStyle(INK, 0.34).fillPoints(shape(1.28), true);
  g.fillStyle(tone, 0.62).fillPoints(shape(1), true);
  disc(g.fillStyle(WHITE), p.x - r * 0.28, p.y - r * 0.32, r * 0.42);
}
function drops(g: G, s: Stage, b: Ball, t: number, plain: boolean) {
  for (const [i, d] of DROPS.entries()) {
    const since = t - d.born;
    if (since <= 0 || (plain && i % 2)) continue;
    const o = rimAt(b, d.a, d.out),
      fall =
        (-d.vy +
          Math.sqrt(Math.max(0, d.vy ** 2 + 2 * FALL * (d.ground - o.y)))) /
        FALL;
    if (since < fall) {
      const vy = d.vy + FALL * since;
      drop(
        g,
        s.at({
          x: o.x + d.vx * since,
          y: o.y + d.vy * since + (FALL / 2) * since * since,
        }),
        d.r * s.u,
        Math.atan2(vy, d.vx),
        1 + Math.min(1.1, Math.hypot(vy, d.vx) / 170),
        d.tone,
      );
      continue;
    }
    const wet = 1 - smoothstep(0.06, 0.42, since - fall);
    if (wet <= 0 || d.r < 1.4) continue;
    const p = s.at({ x: o.x + d.vx * fall, y: d.ground }),
      w = d.r * 2.5 * easeOut(span(since - fall, -0.04, 0.1)) * s.u;
    g.fillStyle(INK, 0.3 * wet).fillEllipse(p.x, p.y, w * 1.2, w * 0.52, 12);
    g.fillStyle(0xdcf4ff, 0.7 * wet).fillEllipse(p.x, p.y, w, w * 0.4, 12);
  }
}

/** The pot (its middle on the floor) and the wand's ring once it is up. */
const POT_AT: Pt = { x: -56, y: -3 },
  RING = { x: -56, y: -72, rx: 13, ry: 18 },
  MOUTH = { y: -29, w: 17, h: 5 };
/** Its open mouth: drawn before the wand, which stands in it. */
function mouth(g: G, s: Stage) {
  const c = { x: POT_AT.x, y: POT_AT.y + MOUTH.y },
    m = s.at(c);
  g.fillStyle(POT.ink).fillEllipse(
    m.x,
    m.y,
    (MOUTH.w * 2 + 3.6) * s.u,
    (MOUTH.h * 2 + 3.6) * s.u,
    22,
  );
  g.fillStyle(POT.lit).fillEllipse(
    m.x,
    m.y,
    MOUTH.w * 2 * s.u,
    MOUTH.h * 2 * s.u,
    22,
  );
  g.fillStyle(POT.shade).fillEllipse(
    m.x,
    m.y + 0.8 * s.u,
    (MOUTH.w * 2 - 5) * s.u,
    (MOUTH.h * 2 - 3) * s.u,
    20,
  );
}
/** Its near side, over what stands in it. */
function pot(g: G, s: Stage, plain: boolean) {
  const { x, y } = POT_AT,
    top = { x, y: y + MOUTH.y },
    at = (dx: number, dy: number) => s.at({ x: x + dx, y: y + dy });
  solidShape(
    g,
    [
      ...arc(top, MOUTH.w, MOUTH.h, Math.PI, 0),
      ...arc(POT_AT, 15, 4.6, 0, Math.PI),
    ].map(s.at),
    POT.base,
    POT.ink,
    1.9 * s.u,
  );
  g.fillStyle(POT.shade).fillPoints(
    [
      ...arc(top, MOUTH.w, MOUTH.h, 1.15, 0, 5),
      ...arc(POT_AT, 15, 4.6, 0, 1.15, 5),
    ].map(s.at),
    true,
  );
  g.fillStyle(POT.lit).fillPoints(
    [at(-13.4, -25), at(-9, -23.6), at(-8.2, 2), at(-12, 1)],
    true,
  );
  // Its lip.
  g.lineStyle(2.2 * s.u, POT.lit).strokePoints(
    arc(top, MOUTH.w, MOUTH.h, Math.PI, 0, 14).map(s.at),
  );
  // A label with two bubbles on it, no words.
  g.fillStyle(WHITE).fillPoints(
    [
      at(-6.5, -19.5),
      at(1, -18.6),
      at(8.5, -19.5),
      at(8, -3.6),
      at(1, -2.6),
      at(-6, -3.6),
    ],
    true,
  );
  const one = at(-0.4, -10),
    two = at(4.8, -14.6);
  disc(g.fillStyle(PLASTIC.base), one.x, one.y, 3.7 * s.u);
  disc(g.fillStyle(FILM[3]), two.x, two.y, 2.2 * s.u);
  if (!plain)
    disc(g.fillStyle(WHITE), one.x - 1.1 * s.u, one.y - 1.2 * s.u, 1.1 * s.u);
}
/** The wand, `dip` units lower than it stands, and the film in its ring. */
function wand(
  g: G,
  s: Stage,
  dip: number,
  film: number,
  t: number,
  plain: boolean,
) {
  const c = { x: RING.x, y: RING.y + dip },
    n = plain ? 20 : 30,
    loop = (d: number, a0 = 0, a1 = TAU + 0.3) =>
      arc(c, RING.rx + d, RING.ry + d, a0, a1, n).map(s.at),
    foot = { x: c.x, y: POT_AT.y + MOUTH.y + 3 },
    neck = { x: c.x, y: c.y + RING.ry };
  if (film > 0)
    bubble(
      g,
      s,
      { c, rx: RING.rx, ry: RING.ry, wob: 0, phase: 0 },
      t,
      film,
      plain,
    );
  if (neck.y < foot.y) {
    const stick = (w: number) =>
      [
        { x: neck.x - w, y: neck.y },
        { x: neck.x + w, y: neck.y },
        { x: foot.x + w, y: foot.y },
        { x: foot.x - w, y: foot.y },
      ].map(s.at);
    solidShape(g, stick(2.4), PLASTIC.base, PLASTIC.ink, 1.7 * s.u);
    g.fillStyle(PLASTIC.lit).fillPoints(stick(0.7), true);
  }
  g.lineStyle(7.6 * s.u, PLASTIC.ink).strokePoints(loop(0));
  g.lineStyle(4.4 * s.u, PLASTIC.base).strokePoints(loop(0));
  g.lineStyle(1.3 * s.u, PLASTIC.lit).strokePoints(
    loop(0.8, Math.PI * 0.95, Math.PI * 1.7),
  );
}

/** When the film leaves the ring: swelling, then loose. */
const SWELL = 0.36,
  LOOSE = 0.64;
/** The film while it still hangs on the ring's whole rim: swell and neck. */
function swelling(g: G, s: Stage, b: Ball, t: number) {
  const k = span(t, SWELL, LOOSE),
    // The neck draws in as the ball fills.
    pinch = smoothstep(0.35, 1, k),
    rimHalf = RING.ry * 0.94,
    side = (way: number) =>
      limbEdge([
        { x: RING.x, y: RING.y + way * rimHalf },
        {
          x: mix(RING.x + 3, (RING.x + b.c.x - b.rx) / 2 + 4, k),
          y: mix(RING.y, b.c.y, 0.4) + way * rimHalf * mix(0.98, 0.1, pinch),
        },
        {
          x: b.c.x - b.rx * mix(0.1, 0.86, k),
          y: b.c.y + way * b.ry * mix(0.98, 0.44, k),
        },
      ]),
    top = side(-1),
    low = side(1);
  g.fillStyle(0xe4f6ff, 0.2).fillPoints(
    [...top, ...low.slice().reverse()].map(s.at),
    true,
  );
  // Its two edges, clear where they leave the ring, brighter at the ball.
  for (const line of [top, low])
    for (const [from, a] of [
      [2, 0.25],
      [5, 0.35],
    ])
      g.lineStyle(1.1 * s.u, WHITE, a).strokePoints(line.slice(from).map(s.at));
}
/** A smooth line through three points. */
const limbEdge = ([p, q, r]: Pt[]): Pt[] =>
  Array.from({ length: 9 }, (_, i) => {
    const k = i / 8,
      m = 1 - k;
    return {
      x: m * m * p.x + 2 * m * k * q.x + k * k * r.x,
      y: m * m * p.y + 2 * m * k * q.y + k * k * r.y,
    };
  });

/** Where the big one is: out of the ring, over, and round the fighter. */
function ballAt(t: number): Ball {
  const k = span(t, SWELL, LOOSE),
    go = smoothstep(LOOSE - 0.06, 0.98, t),
    size = mix(9, 21, easeOut(k)),
    settle = span(t, 0.92, 1.34),
    squash = 0.085 * Math.sin(settle * TAU * 1.4) * (1 - settle);
  return {
    c: {
      x: mix(RING.x + mix(2, 27, k), 0, go),
      y:
        mix(RING.y, -47, go) +
        9 * Math.sin(Math.PI * go) +
        1.8 * Math.sin(t * 5) * go,
    },
    rx: mix(size, 55, go) * (1 + squash),
    ry: mix(size * 1.04, 47, go) * (1 - squash),
    wob: 0.012 + 0.045 * Math.sin(Math.PI * span(t, LOOSE - 0.05, 1.1)),
    phase: t * 9,
  };
}
const SMALL = [
  { x: 52, y: -70, r: 6.5, at: 0.7 },
  { x: 60, y: -32, r: 4.6, at: 0.84 },
  { x: 40, y: -90, r: 3.6, at: 0.94 },
];

export const SOAP_BUBBLE: DrawnEntrance = {
  length: LENGTH,
  still: 1.08,
  reach: { w: 190, h: 168, feet: 0.73 },
  draw(under, x, y, sc, t, _front, flat = BATTLE_GROUND_FLAT, plain = false) {
    if (t <= 0 || t >= LENGTH) return;
    const s = stageAt(x, y, sc),
      steps = plain ? 4 : 8,
      b = ballAt(t),
      dip =
        50 * (1 - easeOut(span(t, 0.05, 0.3))) + 50 * smoothstep(1.68, 2.0, t),
      there = Math.min(1, t * 9) * (1 - smoothstep(1.98, 2.28, t)),
      kit = faded(under, there),
      go = smoothstep(LOOSE, 0.98, t),
      hole = span(t, POP, POP + RUN);
    softPool(
      under,
      s,
      { x: POT_AT.x, y: 0, w: 44, flat },
      SHADE,
      0.5 * there,
      steps,
    );
    contactShadow(under, s, { x: POT_AT.x, y: POT_AT.y + 4, w: 27 }, there);
    mouth(kit, s);
    if (dip < 49) wand(kit, s, dip, t < SWELL ? 1 : 0, t, plain);
    pot(kit, s, plain);
    if (hole < 1 && t > SWELL) {
      // Its faint shadow, and the light it gathers on the floor.
      softPool(
        under,
        s,
        { x: b.c.x + 3, y: 3, w: b.rx * 1.7, flat },
        0x3a4a8a,
        0.3 * go * (1 - hole),
        steps,
      );
      softPool(
        under,
        s,
        { x: b.c.x + 5, y: 4, w: b.rx * 0.9, flat },
        0xffe6fb,
        0.4 * go * (1 - hole),
        steps,
      );
      if (t < LOOSE) swelling(under, s, b, t);
      bubble(
        under,
        s,
        b,
        t,
        Math.min(1, span(t, SWELL, SWELL + 0.08)),
        plain,
        hole,
      );
    }
    if (!plain)
      for (const q of SMALL) {
        const k = span(t, q.at, q.at + 0.95),
          r = q.r * easeOut(Math.min(1, k * 5));
        if (k > 0 && k < 1)
          bubble(
            under,
            s,
            {
              c: { x: q.x + 4 * Math.sin(k * 6), y: q.y - 14 * k },
              rx: r,
              ry: r,
              wob: 0.03,
              phase: t * 6,
            },
            t,
            1 - smoothstep(0.8, 1, k),
            true,
          );
      }
    drops(under, s, b, t, plain);
  },
};
