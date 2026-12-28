import { smoothstep } from "../../animation/fade-curves";
import { BATTLE_GROUND_FLAT } from "../../ground";
import { easeOut, hash, mix, pop, span } from "../fx-timing";
import type { DrawnEntrance } from "../raid-entrance-fx";
import { aboveFloor, faded } from "./pens";
import {
  contactShadow,
  limb,
  roundOff,
  softPool,
  solidShape,
  stageAt,
  TAU,
  type G,
  type Pt,
  type Stage,
} from "./shapes";

/**
 * Gift-box (Candy): a spotted box tied with a blue ribbon lands behind the
 * fighter. The bow comes loose, the lid is tossed off and comes to rest
 * against its side, the front falls open flat up to the fighter's heels, and
 * curls of tissue paper spring out round the one who was in it.
 *
 * Seconds: down at 0.2, bow loose 0.3–0.45, lid in the air 0.42–0.86, front
 * down at 0.72, paper out by 0.95; it sinks 1.75–2.3.
 */
const LENGTH = 2.35;
/** Drawn a little larger than it shows, to keep to a Rare's room. */
const SIZE = 0.95;

const CARD = {
  ink: 0x6d1440,
  shade: 0xd83f86,
  base: 0xff6fa8,
  lit: 0xffb3d1,
  dot: 0xfff2f8,
};
const INSIDE = { back: 0xb02f6e, side: 0x8c2158, far: 0xd4558f };
const RIBBON = {
  ink: 0x14466b,
  shade: 0x2f9fd6,
  base: 0x6fd6ff,
  lit: 0xdaf6ff,
};
const PAPER = [
  { ink: 0x8a6a9c, base: 0xffffff, shade: 0xe3d5ef },
  { ink: 0x2b7a72, base: 0x9ff0dc, shade: 0x5fc9b4 },
  { ink: 0x9a6a12, base: 0xffe48a, shade: 0xf0b93c },
];

/** The box: half its width, its height, the line its front stands on. */
const HALF = 44,
  HIGH = 78,
  LINE = -5,
  DEEP = 17;
/** A point of the box: `x` across, `up` the front, `d` of the way back. */
const inBox = (x: number, up: number, d = 0): Pt => ({
  x: x * (1 - 0.1 * d),
  y: LINE - up - DEEP * d,
});

type At = (p: Pt) => Pt;
const quad = (g: G, at: At, pts: Pt[], tone: number, a = 1) =>
  g.fillStyle(tone, a).fillPoints(pts.map(at), true);

/** Its inside: back wall, two side walls, all in the lining's shade. */
function inside(g: G, s: Stage, plain: boolean) {
  const { at } = s;
  solidShape(
    g,
    [
      inBox(-HALF, 0),
      inBox(-HALF, HIGH),
      inBox(-HALF, HIGH, 1),
      inBox(HALF, HIGH, 1),
      inBox(HALF, HIGH),
      inBox(HALF, 0),
    ].map(at),
    INSIDE.back,
    CARD.ink,
    2 * s.u,
  );
  // The back wall, lit from above.
  quad(
    g,
    at,
    [
      inBox(-HALF, 0, 1),
      inBox(-HALF, HIGH, 1),
      inBox(HALF, HIGH, 1),
      inBox(HALF, 0, 1),
    ],
    INSIDE.far,
  );
  if (!plain)
    for (let i = 0; i < 6; i++) {
      const x = HALF * (-0.86 + i * 0.31);
      quad(
        g,
        at,
        [
          inBox(x, 0, 1),
          inBox(x, HIGH, 1),
          inBox(x + HALF * 0.14, HIGH, 1),
          inBox(x + HALF * 0.14, 0, 1),
        ],
        CARD.base,
        0.55,
      );
    }
  quad(
    g,
    at,
    [
      inBox(-HALF, 0),
      inBox(-HALF, HIGH),
      inBox(-HALF, HIGH, 1),
      inBox(-HALF, 0, 1),
    ],
    INSIDE.side,
  );
  quad(
    g,
    at,
    [
      inBox(HALF, 0),
      inBox(HALF, HIGH),
      inBox(HALF, HIGH, 1),
      inBox(HALF, 0, 1),
    ],
    CARD.shade,
  );
  // The card's cut edge round its open top.
  g.lineStyle(2.4 * s.u, CARD.lit).strokePoints(
    [
      inBox(-HALF, 0),
      inBox(-HALF, HIGH),
      inBox(-HALF, HIGH, 1),
      inBox(HALF, HIGH, 1),
      inBox(HALF, HIGH),
      inBox(HALF, 0),
    ].map(at),
  );
}

/** Dots on a side whose corners `on` maps from (0..1, 0..1). */
function spots(
  g: G,
  s: Stage,
  on: (x: number, y: number) => Pt,
  wide: number,
  high: number,
  plain: boolean,
) {
  const cols = plain ? 4 : 5;
  for (let row = 0; row < 3; row++)
    for (let i = 0; i < cols; i++) {
      const x = (i + (row % 2 ? 0.75 : 0.25)) / cols;
      if (x > 0.93 || Math.abs(x - 0.5) < 0.09) continue;
      const p = s.at(on(x, (row + 0.5) / 3));
      g.fillStyle(CARD.dot, 0.95).fillEllipse(
        p.x,
        p.y,
        wide * s.u,
        high * s.u,
        14,
      );
    }
}

/** Its front, `fall` (0 standing, 1 flat on the floor toward us). */
function front(g: G, s: Stage, fall: number, plain: boolean) {
  const { at } = s,
    tip = fall * (Math.PI / 2),
    // Flat on the floor it is seen at the court's slant.
    up = HIGH * (Math.cos(tip) - 0.3 * Math.sin(tip)),
    grow = 1 + 0.07 * Math.sin(tip),
    on = (x: number, y: number): Pt => ({
      x: (x - 0.5) * 2 * HALF * mix(1, grow, y),
      y: LINE - up * y,
    }),
    shape = [on(0, 0), on(0, 1), on(1, 1), on(1, 0)].map(at);
  if (Math.abs(up) < 2) return;
  if (up < 0) {
    // We see its lining now.
    solidShape(g, shape, INSIDE.far, CARD.ink, 1.8 * s.u);
    for (let i = 0; i < 6; i++) {
      const x = 0.08 + i * 0.165;
      quad(
        g,
        at,
        [on(x, 0.03), on(x, 0.97), on(x + 0.07, 0.97), on(x + 0.07, 0.03)],
        CARD.base,
        0.6,
      );
    }
    g.lineStyle(1.6 * s.u, CARD.lit).strokePoints([on(0, 1), on(1, 1)].map(at));
    return;
  }
  solidShape(g, shape, CARD.base, CARD.ink, 2 * s.u);
  quad(g, at, [on(0.88, 0), on(0.88, 1), on(1, 1), on(1, 0)], CARD.shade);
  quad(g, at, [on(0, 0), on(0, 0.12), on(1, 0.12), on(1, 0)], CARD.shade, 0.7);
  spots(g, s, on, 9, (9 * up) / HIGH, plain);
  quad(
    g,
    at,
    [on(0.44, 0), on(0.44, 1), on(0.56, 1), on(0.56, 0)],
    RIBBON.base,
  );
  quad(
    g,
    at,
    [on(0.53, 0), on(0.53, 1), on(0.56, 1), on(0.56, 0)],
    RIBBON.shade,
  );
}

/** The bow on the lid: two loops, a knot, two tails; `loose` lets it go. */
function bow(g: G, s: Stage, at: At, loose: number, plain: boolean) {
  const loop = (way: number) =>
    roundOff(
      [
        { x: 0, y: 1 },
        { x: way * 9, y: -11 + 7 * loose },
        { x: way * mix(20, 24, loose), y: mix(-13, -1, loose) },
        { x: way * mix(22, 27, loose), y: mix(-3, 1, loose) },
        { x: way * 11, y: 2 },
      ],
      plain ? 2 : 4,
    );
  for (const way of [-1, 1]) {
    solidShape(
      g,
      limb(
        [
          { x: way * 2, y: 0 },
          { x: way * 13, y: 4 },
          { x: way * mix(17, 30, loose), y: mix(11, 6, loose) },
        ].map(at),
        (k) => mix(2.4, 3.6, k) * s.u,
        5,
      ),
      RIBBON.shade,
      RIBBON.ink,
      1.5 * s.u,
    );
    solidShape(
      g,
      loop(way).map(at),
      way < 0 ? RIBBON.base : RIBBON.shade,
      RIBBON.ink,
      1.7 * s.u,
    );
    // The dark inside each loop.
    g.fillStyle(RIBBON.ink, 0.55 * (1 - loose)).fillPoints(
      roundOff(
        [
          { x: way * 5, y: -2 },
          { x: way * 13, y: -8.5 },
          { x: way * 17, y: -6 },
          { x: way * 12, y: -1.6 },
        ],
        3,
      ).map(at),
      true,
    );
    g.lineStyle(1.4 * s.u, RIBBON.lit).strokePoints(
      [
        { x: way * 6, y: -9 + 6 * loose },
        { x: way * 13, y: -12.6 + 9 * loose },
        { x: way * 19, y: -12 + 11 * loose },
      ].map(at),
    );
  }
  solidShape(
    g,
    roundOff(
      [
        { x: -4.5, y: -4 },
        { x: 4.5, y: -4 },
        { x: 5, y: 4 },
        { x: -5, y: 4 },
      ],
      3,
    ).map(at),
    RIBBON.base,
    RIBBON.ink,
    1.6 * s.u,
  );
}

/** The lid, seen from the front, in its own space: its middle at (0, 0). */
function lid(g: G, s: Stage, at: At, loose: number, plain: boolean) {
  const w = HALF + 4,
    h = 13,
    body = (x0: number, x1: number) => [
      { x: x0, y: 0 },
      { x: x0, y: h },
      { x: x1, y: h },
      { x: x1, y: 0 },
    ],
    top = (x0: number, x1: number) => [
      { x: x0, y: 0 },
      { x: x0 * 0.9, y: -DEEP },
      { x: x1 * 0.9, y: -DEEP },
      { x: x1, y: 0 },
    ];
  solidShape(
    g,
    [
      { x: -w, y: h },
      { x: -w, y: 0 },
      { x: -w * 0.9, y: -DEEP },
      { x: w * 0.9, y: -DEEP },
      { x: w, y: 0 },
      { x: w, y: h },
    ].map(at),
    CARD.base,
    CARD.ink,
    2 * s.u,
  );
  quad(g, at, top(-w, w), CARD.lit);
  quad(g, at, body(w * 0.78, w), CARD.shade);
  if (!plain)
    spots(
      g,
      s,
      (x, y) => at0({ x: (x - 0.5) * 2 * w * mix(1, 0.92, y), y: -DEEP * y }),
      8,
      4,
      true,
    );
  quad(g, at, top(-6.5, 6.5), RIBBON.lit);
  quad(g, at, body(-6.5, 6.5), RIBBON.base);
  quad(
    g,
    at,
    [
      { x: -w, y: h - 3 },
      { x: -w, y: h },
      { x: w, y: h },
      { x: w, y: h - 3 },
    ],
    CARD.shade,
    0.75,
  );
  bow(g, s, (p) => at({ x: p.x, y: p.y - 9 }), loose, plain);
  /** `spots` puts its points on the stage itself. */
  function at0(p: Pt): Pt {
    const q = at(p),
      o = s.at({ x: 0, y: 0 });
    return { x: (q.x - o.x) / s.u, y: (q.y - o.y) / s.u };
  }
}
/** Where the lid is: on the box, in the air, then leaning at its side. */
function lidAt(s: Stage, t: number, land: number): At {
  const k = span(t, 0.42, 0.86),
    rest = { x: 56, y: -31, turn: 1.18 },
    knock =
      0.07 * Math.sin(span(t, 0.86, 1.1) * TAU) * (1 - span(t, 0.86, 1.1)),
    turn =
      k <= 0
        ? 0
        : mix(-0.25 * Math.sin(k * Math.PI), rest.turn, k ** 1.6) + knock,
    small = mix(1, 0.72, k),
    c = {
      x: mix(0, rest.x, k),
      y:
        mix(LINE - HIGH - 1, rest.y, k * k) -
        15 * Math.sin(Math.PI * k) * (1 - 0.3 * k) -
        land,
    },
    cos = Math.cos(turn),
    sin = Math.sin(turn);
  return (p) =>
    s.at({
      x: c.x + (p.x * cos - p.y * sin) * small,
      y: c.y + (p.x * sin + p.y * cos) * small,
    });
}

/** Tissue paper: crumpled peaks along the box, `out` of it. */
function tissue(g: G, s: Stage, out: number, t: number, plain: boolean) {
  if (out <= 0) return;
  const n = plain ? 5 : 8;
  for (let i = 0; i < n; i++) {
    const tone = PAPER[i % 3],
      x = -HALF * 0.68 + ((HALF * 1.36) / (n - 1)) * i,
      high =
        mix(26, 44, hash(i + 4)) * out +
        1.6 * Math.sin(t * 7 + i * 2) * (1 - span(t, 1, 1.5)),
      lean = (hash(i + 12) - 0.5) * 14 + x * 0.08,
      w = 9 + 4 * hash(i + 2),
      p = (dx: number, up: number) => s.at(inBox(x + dx, up, 0.45));
    solidShape(
      g,
      [
        p(-w, 0),
        p(-w * 0.8 + lean * 0.4, high * 0.62),
        p(-w * 0.28 + lean, high * 0.9),
        p(lean * 1.1, high * 0.72),
        p(w * 0.4 + lean, high),
        p(w * 0.75 + lean * 0.4, high * 0.55),
        p(w, 0),
      ],
      tone.base,
      tone.ink,
      1.4 * s.u,
    );
    g.fillStyle(tone.shade).fillPoints(
      [
        p(1, 0),
        p(lean * 1.1, high * 0.72),
        p(w * 0.4 + lean, high),
        p(w * 0.75 + lean * 0.4, high * 0.55),
        p(w, 0),
      ],
      true,
    );
  }
}
/** Paper curls thrown out: each springs up, turns, and lies on the floor. */
function curls(g: G, s: Stage, t: number, plain: boolean) {
  const n = plain ? 6 : 12;
  for (let i = 0; i < n; i++) {
    const born = 0.62 + 0.025 * (i % 5),
      fly = mix(0.75, 1.05, hash(i + 31)),
      k = span(t, born, born + fly);
    if (k <= 0) continue;
    const tone = PAPER[i % 3],
      side = i % 2 ? 1 : -1,
      to = { x: side * mix(44, 76, hash(i + 7)), y: mix(2, 15, hash(i + 17)) },
      p = {
        x: mix(side * 14, to.x, k),
        y:
          mix(-46, to.y, k * k) -
          44 * 4 * k * (1 - k) * mix(0.5, 0.9, hash(i + 3)),
      },
      a = i * 1.7 + (1 - (1 - k) ** 2) * side * 7,
      gone = 1 - smoothstep(1.75, 2.15, t),
      line = Array.from({ length: 5 }, (_, j) => {
        const f = j / 4,
          b = a + f * 4.4;
        return s.at({
          x:
            p.x +
            Math.cos(b) * 4.4 * (1 - 0.4 * f) +
            (f - 0.5) * 9 * Math.cos(a),
          y: p.y + Math.sin(b) * mix(4.4, 1.7, k) * (1 - 0.4 * f),
        });
      });
    if (gone <= 0) continue;
    g.lineStyle(4.2 * s.u, tone.ink, gone).strokePoints(line);
    g.lineStyle(2.3 * s.u, tone.base, gone).strokePoints(line);
  }
}

export const GIFT_BOX: DrawnEntrance = {
  length: LENGTH,
  still: 1.0,
  reach: { w: 168, h: 156, feet: 0.71 },
  draw(under, x, y, sc, t, _front, flat = BATTLE_GROUND_FLAT, plain = false) {
    if (t <= 0 || t >= LENGTH) return;
    const s = stageAt(x, y, sc, SIZE),
      steps = plain ? 4 : 8,
      down = span(t, 0, 0.16),
      land =
        16 * (1 - down * down) + 5 * Math.sin(span(t, 0.16, 0.3) * Math.PI),
      come = Math.min(1, t * 10),
      sink = smoothstep(1.75, 2.28, t),
      here = come * (1 - smoothstep(2.05, 2.3, t));
    softPool(
      under,
      s,
      { x: 2, y: LINE + 2, w: 112, flat },
      0x17132b,
      0.5 * here * down,
      steps,
    );
    contactShadow(under, s, { x: 0, y: LINE, w: 2 * HALF * 0.86 }, here * down);
    const fall =
      span(t, 0.54, 0.76) ** 1.8 -
      0.05 * Math.sin(span(t, 0.72, 0.84) * Math.PI);
    if (fall > 0.6)
      front(faded(under, 1 - smoothstep(1.7, 2.05, t)), s, fall, plain);
    curls(under, s, t, plain);
    const box: Stage = {
        ...s,
        at: (p) =>
          s.at({ x: p.x, y: p.y - land + (HIGH + DEEP + 12) * sink ** 1.3 }),
      },
      pen = faded(
        sink > 0 ? aboveFloor(under, s.at({ x: 0, y: LINE + 1 }).y) : under,
        // The last of it fades as it goes under: no strip is left.
        come * (1 - smoothstep(1.98, 2.17, t)),
      );
    if (t > 0.4) {
      inside(pen, box, plain);
      tissue(pen, box, pop(span(t, 0.56, 0.98)), t, plain);
    }
    if (fall <= 0.6) front(pen, box, Math.max(0, fall), plain);
    const off = faded(under, come * (1 - smoothstep(1.7, 2.05, t)));
    if (t > 0.86)
      contactShadow(
        under,
        s,
        // Under the rim's corner it stands on, and what leans over it.
        { x: 63, y: 6, w: 30 },
        1 - smoothstep(1.7, 2.05, t),
      );
    lid(
      off,
      s,
      lidAt(s, t, land * (1 - span(t, 0.42, 0.5))),
      easeOut(span(t, 0.28, 0.45)),
      plain,
    );
  },
};
