import { smoothstep } from "../../../animation/fade-curves";
import { easeIn, easeOut, hash, lerpColor, mix, span } from "../../fx-timing";
import { aboveFloor, faded } from "../../signature/pens";
import {
  arc,
  contactShadow,
  solidShape,
  stageAt,
  type G,
  type Pt,
  type Stage,
} from "../../signature/shapes";
import type { VoidTone } from "../void-tone";
import type { MythicScene } from "../scene";
import {
  both,
  chunk,
  heaved,
  placed,
  rune,
  runes,
  standing,
  STONE,
  theVoid,
  type Place,
  type Uv,
} from "./void-kit";

/**
 * Gate, direction B: the sealed gate. Twice as tall, its two doors chained
 * shut; the chains strain, burst link by link, the doors swing open and the
 * void's mist rolls out to both sides. It stands past the wearer's own name,
 * which waits for it (`plate`).
 */
const LENGTH = 2.6;
const BURST = 0.86;
const FOOT = -5;
/** The way through: a pointed arch. */
const HALF = 50,
  SPRING = 82,
  APEX = 146;
/** Its curve from the foot to the point, on the right. */
const CURVE: Uv[] = Array.from({ length: 9 }, (_, i) => {
  const k = i / 8;
  return [
    HALF * Math.cos((k * Math.PI) / 2) ** 0.8,
    mix(SPRING, APEX, Math.sin((k * Math.PI) / 2) ** 1.15),
  ];
});
const OUT: Uv[] = [
  [68, 0],
  [67, 78],
  [72, 92],
  [66, 108],
  [77, 136],
  [54, 124],
  [38, 148],
  [18, 163],
  [9, 176],
  [0, 186],
];

function frame(
  g: G,
  s: Stage,
  at: Place,
  lit: number,
  tone: VoidTone,
  plain: boolean,
) {
  const line = 1.8 * s.u;
  for (const way of [-1, 1]) {
    const m = (l: Uv[]) =>
      placed(
        at,
        l.map(([u, v]): Uv => [way * u, v]),
      );
    solidShape(
      g,
      m([[HALF, 0], ...OUT, ...[...CURVE].reverse()]),
      STONE.base,
      STONE.ink,
      line,
    );
    g.fillStyle(way < 0 ? STONE.lit : STONE.shade).fillPoints(
      m([
        [67, 1],
        [66, 78],
        [71, 92],
        [65, 108],
        [75, 134],
        [62, 124],
        [59, 104],
        [62, 90],
        [60, 78],
        [60, 1],
      ]),
      true,
    );
    g.fillStyle(way < 0 ? STONE.shade : STONE.lit).fillPoints(
      m([
        [HALF + 1, 1],
        [HALF + 1, 82],
        ...CURVE.slice(1, 8).map(([u, v]): Uv => [u + 1, v + 1]),
        ...CURVE.slice(1, 8)
          .reverse()
          .map(([u, v]): Uv => [u + 4, v + 4]),
        [HALF + 4, 82],
        [HALF + 4, 1],
      ]),
      true,
    );
    g.fillStyle(STONE.lit).fillPoints(
      m([
        [0, 184],
        [9, 174],
        [18, 161],
        [38, 146],
        [53, 123],
        [50, 121],
        [36, 142],
        [16, 157],
        [0, 172],
      ]),
      true,
    );
    solidShape(
      g,
      m([
        [HALF - 4, 0],
        [HALF - 3, 10],
        [73, 10],
        [76, 0],
      ]),
      STONE.base,
      STONE.ink,
      line,
    );
    if (!plain)
      for (const v of [28, 48, 66])
        g.lineStyle(1.1 * s.u, STONE.ink, 0.8).strokePoints(
          m([
            [HALF, v],
            [67, v],
          ]),
        );
    runes(
      g,
      s,
      (u, v) => at(way * u, v),
      [
        rune(0, 59, 19),
        rune(1, 59, 38),
        rune(2, 59, 57),
        rune(4, 60, 77),
        rune(3, 58, 103),
        rune(0, 41, 131, 0.9),
        rune(2, 20, 151, 0.8),
      ],
      lit,
      tone,
    );
  }
  // The stone at its point.
  const p = (l: Uv[]) => placed(at, l);
  solidShape(
    g,
    p([
      [-9, 168],
      [0, 184],
      [9, 168],
      [0, 153],
    ]),
    tone.rune,
    STONE.ink,
    line,
  );
  g.fillStyle(tone.hot).fillPoints(
    p([
      [-6, 168],
      [0, 179],
      [0, 168],
    ]),
    true,
  );
}

/** One door on its hinge: `open` 0 shut to 1 swung toward us. */
function door(
  g: G,
  s: Stage,
  at: Place,
  way: number,
  open: number,
  lit: number,
  tone: VoidTone,
  plain: boolean,
) {
  const turn = open * 2.3,
    c = Math.cos(turn),
    near = Math.sin(turn),
    // From the hinge, `u` 0 at the hinge to 1 at the edge.
    m = (l: Uv[]) =>
      l.map(([u, v]) => {
        const k = 1 - u / HALF;
        return at(
          way * (HALF - HALF * k * c),
          v * (1 + 0.1 * near * k) - 7 * near * k,
        );
      });
  if (Math.abs(c) < 0.03) return;
  const leaf: Uv[] = [[0, 0], [HALF, 0], ...CURVE.slice(0, 9)];
  solidShape(g, m(leaf), c < 0 ? STONE.base : 0x2c2a3f, STONE.ink, 1.5 * s.u);
  if (c < 0) {
    // Its inner face, lit by what it opened on.
    g.fillStyle(way > 0 ? STONE.shade : STONE.lit).fillPoints(
      m([
        [34, 4],
        [48, 4],
        [47, 84],
        [36, 112],
        [34, 108],
      ]),
      true,
    );
    g.lineStyle(2.4 * s.u, tone.rune, 0.9).strokePoints(
      m([
        [8, 8],
        [42, 8],
        [42, 84],
        [30, 106],
        [8, 122],
      ]),
      true,
      true,
    );
    if (!plain)
      runes(
        g,
        s,
        (u, v) => m([[u, v]])[0],
        [rune(2, 24, 30, 1.7), rune(3, 24, 58, 1.7), rune(4, 22, 88, 1.7)],
        1,
        tone,
        0.9,
      );
    return;
  }
  // Iron bands, and the half of the seal it carries.
  for (const v of [16, 58, 96])
    (g.lineStyle(4.4 * s.u, STONE.ink).strokePoints(
      m([
        [1, v],
        [v > 90 ? 44 : 49, v],
      ]),
    ),
      g.lineStyle(2.4 * s.u, STONE.lit).strokePoints(
        m([
          [1, v + 0.6],
          [v > 90 ? 44 : 49, v + 0.6],
        ]),
      ));
  for (const r of plain ? [26] : [26, 20]) {
    const half = arc({ x: 0, y: 104 }, r, r, -Math.PI / 2, Math.PI / 2, 14).map(
      (p): Uv => [Math.max(0, p.x), p.y],
    );
    g.lineStyle(3.4 * s.u, STONE.ink, 0.8).strokePoints(m(half));
    if (lit > 0) {
      g.lineStyle(4.4 * s.u, tone.rune, 0.5 * lit).strokePoints(m(half));
      g.lineStyle(1.7 * s.u, tone.hot, lit).strokePoints(m(half));
    }
  }
  runes(
    g,
    s,
    (u, v) => m([[u, v]])[0],
    [
      [
        [0, 118],
        [9, 104],
        [0, 90],
      ],
      rune(2, 24, 74),
      rune(0, 24, 38),
    ],
    lit,
    tone,
    0.9,
  );
}

/** A chain from the gate's shoulder to its stake in the floor. */
const LINKS = 15;
function chain(
  g: G,
  s: Stage,
  from: Pt,
  to: Pt,
  t: number,
  tone: VoidTone,
  plain: boolean,
) {
  const pull = span(t, 0.42, BURST),
    after = t - BURST,
    n = plain ? 11 : LINKS,
    sag =
      mix(20, 2, easeOut(pull)) +
      1.4 * Math.sin(t * 70) * pull * (after < 0 ? 1 : 0);
  if (after > 0.55) return;
  for (let i = 0; i < n; i++) {
    const k = (i + 0.5) / n,
      way = Math.sign(to.x),
      fly = after > 0 ? after : 0,
      // They burst from the middle out.
      late = Math.max(0, fly - Math.abs(k - 0.5) * 0.14),
      at = {
        x: mix(from.x, to.x, k) + way * late * (60 * (hash(i) - 0.35)),
        y: Math.min(
          to.y + 4,
          mix(from.y, to.y, k) +
            sag * Math.sin(Math.PI * k) -
            late * (90 * hash(i + 5)) +
            420 * late * late,
        ),
      },
      lean =
        Math.atan2(to.y - from.y, to.x - from.x) +
        late * 14 * (hash(i + 2) - 0.5),
      flat = i % 2 ? 1.3 : 3.4,
      pts = Array.from({ length: 12 }, (_, j) => {
        const a = (j / 12) * Math.PI * 2,
          u = Math.cos(a) * 5.6,
          v = Math.sin(a) * flat;
        return s.at({
          x: at.x + u * Math.cos(lean) - v * Math.sin(lean),
          y: at.y + u * Math.sin(lean) + v * Math.cos(lean),
        });
      }),
      pen = faded(g, 1 - smoothstep(0.3, 0.55, fly));
    pen.lineStyle(4.4 * s.u, STONE.ink).strokePoints(pts, true, true);
    pen
      .lineStyle(
        2.2 * s.u,
        lerpColor(STONE.lit, tone.hot, pull * (after < 0.1 ? 0.8 : 0.2)),
      )
      .strokePoints(pts, true, true);
  }
}

/** The void's mist, rolling out along the floor behind everybody: one low
 *  bank a side, thick by the gate and thin at its end. */
function mist(g: G, s: Stage, t: number, tone: VoidTone, plain: boolean) {
  const out = easeOut(span(t, 0.95, 1.6)),
    left = 1 - smoothstep(1.85, 2.4, t);
  if (out <= 0 || left <= 0) return;
  const pen = faded(g, left * smoothstep(0, 0.3, out)),
    deep = 0x07050d,
    n = plain ? 24 : 42,
    // It lies on the floor: by the gate at its foot, further out behind the
    // next one's ring.
    foot = (x: number) => mix(-5, -30, smoothstep(70, 122, x));
  for (const way of [-1, 1])
    for (const [k, color, a] of plain
      ? [
          [1, 0.84, 0.95],
          [0.6, 0.7, 0.9],
        ]
      : [
          [1.07, 0.3, 0.9],
          [1, 0.88, 1],
          [0.74, 0.78, 1],
          [0.48, 0.66, 1],
        ]) {
      const reach = mix(56, 166, out),
        line = Array.from({ length: n + 1 }, (_, i) => mix(26, reach, i / n)),
        head = line.map((x, i) => {
          const q = i / n,
            puff =
              Math.abs(Math.sin(q * Math.PI * 5.5 + t * 1.5 + k * 1.3)) ** 0.6,
            tall =
              (9 + 25 * (1 - q) ** 0.9) *
              (0.55 + 0.45 * puff) *
              Math.min(1, (1 - q) * 6 + 0.1);
          return { x: way * x, y: foot(x) - tall * k };
        });
      pen
        .fillStyle(lerpColor(tone.rune, deep, color), a)
        .fillPoints(
          [
            ...head,
            ...[...line]
              .reverse()
              .map((x, i) => ({
                x: way * x,
                y: foot(x) + 2.4 * Math.sin((i / n) * Math.PI),
              })),
          ].map(s.at),
          true,
        );
    }
}

export const GATE_B: MythicScene<VoidTone> = {
  length: LENGTH,
  still: 1.45,
  reach: { w: 340, h: 208, feet: 0.9 },
  plate: (t) => 1 - smoothstep(0.02, 0.2, t) + smoothstep(2.2, 2.5, t),
  draw(under, _front, x, y, sc, t, _flat, plain, tone) {
    const s = stageAt(x, y, sc),
      a = smoothstep(0, 0.08, t) * (1 - smoothstep(2.32, LENGTH, t)),
      g = faded(under, a),
      up = easeOut(span(t, 0.02, 0.4)) * (1 - easeIn(span(t, 2.05, LENGTH))),
      open =
        easeOut(span(t, BURST + 0.04, 1.4)) * (1 - easeIn(span(t, 1.8, 2.1))),
      lit = span(t, 0.36, 0.7),
      shake =
        Math.sin(t * 75) * 1.1 * span(t, 0.5, BURST) * (t < BURST ? 1 : 0),
      foot = { x: shake, y: FOOT + (1 - up) * 192 },
      at = standing(s, foot),
      pen = aboveFloor(g, s.at({ x: 0, y: FOOT }).y);
    // The stakes, driven in the floor behind the others' rings.
    for (const way of [-1, 1]) {
      const rise =
        easeOut(span(t, 0.1, 0.34)) * (1 - easeIn(span(t, 2.1, LENGTH)));
      heaved(
        g,
        s,
        { x: way * 150, y: -31, w: 26, h: 11, way: -way },
        rise,
        lit,
        tone,
      );
    }
    contactShadow(g, s, { x: -60, y: FOOT, w: 40 }, up);
    contactShadow(g, s, { x: 60, y: FOOT, w: 40 }, up);
    if (open > 0.01) {
      theVoid(
        pen,
        s,
        { x: foot.x, y: foot.y - 66 },
        HALF + 3,
        80,
        tone,
        t,
        plain,
      );
      if (!plain)
        // Light spills past the doors' edges as they part.
        for (const way of [-1, 1])
          pen
            .fillStyle(tone.hot, 0.5 * Math.sin(Math.PI * Math.min(1, open)))
            .fillPoints(
              placed(
                at,
                both([
                  [0, 140],
                  [way * 14 * open, 60],
                  [way * 10 * open, 0],
                ]),
              ),
              true,
            );
    }
    for (const way of [-1, 1]) door(pen, s, at, way, open, lit, tone, plain);
    frame(pen, s, at, lit, tone, plain);
    if (open > 0.4)
      for (const way of [-1, 1]) door(pen, s, at, way, open, lit, tone, plain);
    mist(g, s, t, tone, plain);
    for (const way of [-1, 1])
      if (up > 0.95 && t < 2)
        chain(
          faded(g, smoothstep(0.26, 0.36, t)),
          s,
          { x: way * 66, y: -112 },
          { x: way * 148, y: -38 },
          t,
          tone,
          plain,
        );
    // Chips of its stone where the chains tore loose.
    for (let i = 0; i < (plain ? 4 : 10); i++) {
      const way = i % 2 ? 1 : -1,
        k = span(t, BURST, BURST + 0.55);
      if (k <= 0 || k >= 1) break;
      chunk(
        g,
        s,
        {
          x: way * (68 + 46 * k * hash(i)),
          y: -112 + 150 * k * k - 60 * k * hash(i + 4),
        },
        2.4 + 3 * hash(i + 8),
        k * 6 + i,
        i,
        1 - smoothstep(0.7, 1, k),
      );
    }
  },
};
