import { smoothstep } from "../../../animation/fade-curves";
import { easeIn, easeOut, hash, mix, pop, span } from "../../fx-timing";
import { aboveFloor, faded } from "../../signature/pens";
import {
  arc,
  contactShadow,
  cutStar,
  solidShape,
  stageAt,
  type G,
  type Stage,
} from "../../signature/shapes";
import type { MythicScene } from "../scene";
import type { VoidTone } from "../void-tone";
import {
  both,
  chunk,
  pillar,
  placed,
  rune,
  runes,
  standing,
  STONE,
  theVoid,
  type Pillar,
  type Uv,
} from "./void-kit";

/**
 * Gate, direction A: the ruined temple. A gate twice as wide on three steps,
 * broken pillars either side; the void in it pulls their stones in, and the
 * light of its runes runs outward from stone to stone as the knight comes out.
 */
const LENGTH = 2.5;
const PILLARS: Pillar[] = [
  { x: 152, y: -36, h: 34, w: 13, lean: 0.16, broken: true },
  { x: 131, y: -32, h: 58, w: 15, broken: true },
  { x: 108, y: -27, h: 82, w: 17 },
];
/** The steps, from the lowest: how wide, where it starts and ends. */
const STEPS = [
  { w: 99, y: -3, h: 6 },
  { w: 90, y: -9, h: 5.5 },
  { w: 81, y: -14.5, h: 5.5 },
];
const FLOOR = -20;

function steps(g: G, s: Stage, up: number, on: number, tone: VoidTone) {
  for (const x of [-66, -22, 22, 66])
    contactShadow(g, s, { x, y: -2.5, w: 62 * up }, 0.5 * up);
  const pen = aboveFloor(g, s.at({ x: 0, y: -2 }).y);
  for (const { w, y, h } of STEPS) {
    const at = standing(s, { x: 0, y: y + (1 - up) * 26 });
    solidShape(
      pen,
      placed(
        at,
        both([
          [w, 0],
          [w - 1, h],
        ]),
      ),
      STONE.base,
      STONE.ink,
      1.5 * s.u,
    );
    pen.fillStyle(STONE.lit).fillPoints(
      placed(
        at,
        both([
          [w - 1.4, h - 0.4],
          [w - 1.6, h - 2],
        ]),
      ),
      true,
    );
    if (on > 0)
      for (const way of [-1, 1]) {
        const reach = mix(8, w - 5, on);
        pen.lineStyle(1.7 * s.u, tone.rune, 0.95 * on).strokePoints(
          placed(at, [
            [way * 6, 2],
            [way * reach, 2],
          ]),
        );
      }
  }
}

/** The arch: an outline out and over, and back in round the way through. */
const OUT: Uv[] = [
  [86, 0],
  [84, 44],
  [88, 60],
  [80, 78],
  [92, 92],
  [66, 84],
  [44, 90],
  [22, 92],
];
const WAY = { w: 64, h: 74 };
const inner = (n = 12): Uv[] =>
  arc({ x: 0, y: 30 }, WAY.w, WAY.h - 30, 0, Math.PI, n).map((p): Uv => [
    p.x,
    p.y,
  ]);

function arch(
  g: G,
  s: Stage,
  up: number,
  lit: number,
  open: number,
  tone: VoidTone,
  plain: boolean,
) {
  const at = standing(s, { x: 0, y: FLOOR + (1 - up) * 104 }),
    line = 1.8 * s.u;
  for (const way of [-1, 1]) {
    const m = (l: Uv[]) =>
        placed(
          at,
          l.map(([u, v]): Uv => [way * u, v]),
        ),
      // From the foot out, over to the middle, and back down the inside.
      half: Uv[] = [
        [64, 0],
        ...OUT,
        [0, 95],
        [0, WAY.h],
        ...inner(12).slice(0, 7).reverse().slice(1),
      ];
    solidShape(g, m(half), STONE.base, STONE.ink, line);
    // The light comes from the upper left.
    g.fillStyle(STONE.lit).fillPoints(
      m(
        way < 0
          ? [
              [85, 1],
              [83, 44],
              [87, 60],
              [79, 78],
              [90, 91],
              [72, 84],
              [74, 60],
              [75, 44],
              [76, 1],
            ]
          : [
              [70, 1],
              [70, 30],
              [66, 48],
              [62, 47],
              [64, 30],
              [64.6, 1],
            ],
      ),
      true,
    );
    g.fillStyle(STONE.shade).fillPoints(
      m(
        way < 0
          ? [
              [65, 1],
              [65, 30],
              [58, 53],
              [62, 54],
              [70, 30],
              [70, 1],
            ]
          : [
              [85, 1],
              [83, 44],
              [87, 60],
              [79, 78],
              [90, 91],
              [70, 80],
              [74, 60],
              [73, 44],
              [74, 1],
            ],
      ),
      true,
    );
    g.fillStyle(STONE.lit).fillPoints(
      m([
        [0, 94],
        [22, 91],
        [44, 89],
        [66, 83],
        [64, 80],
        [43, 86],
        [22, 88],
        [0, 91],
      ]),
      true,
    );
    // Its foot.
    solidShape(
      g,
      m([
        [60, 0],
        [61, 9],
        [89, 9],
        [91, 0],
      ]),
      STONE.base,
      STONE.ink,
      line,
    );
    if (!plain)
      for (const v of [25, 42])
        g.lineStyle(1.1 * s.u, STONE.ink, 0.8).strokePoints(
          m([
            [65, v],
            [84, v],
          ]),
        );
    runes(
      g,
      s,
      (u, v) => at(way * u, v),
      [
        rune(0, 75, 18),
        rune(1, 75, 34),
        rune(2, 76, 53),
        rune(4, 72, 72),
        rune(3, 48, 79, 0.8),
        rune(0, 27, 82, 0.8),
      ],
      lit,
      tone,
    );
  }
  // The edge of light round the way through.
  g.lineStyle(2.6 * s.u, tone.rune, open).strokePoints(
    placed(at, [[WAY.w, 1], ...inner(20), [-WAY.w, 1]]),
  );
  // The keystone.
  const at2 = (l: Uv[]) => placed(at, l);
  solidShape(
    g,
    at2([
      [-10, 83],
      [0, 96],
      [10, 83],
      [0, 70],
    ]),
    tone.rune,
    STONE.ink,
    line,
  );
  g.fillStyle(tone.hot).fillPoints(
    at2([
      [-7, 83],
      [0, 92],
      [0, 83],
    ]),
    true,
  );
}

export const GATE_A: MythicScene<VoidTone> = {
  length: LENGTH,
  still: 1.35,
  reach: { w: 340, h: 136, feet: 0.8 },
  draw(under, _front, x, y, sc, t, _flat, plain, tone) {
    const s = stageAt(x, y, sc),
      a = smoothstep(0, 0.1, t) * (1 - smoothstep(2.2, LENGTH, t)),
      g = faded(under, a),
      gone = easeIn(span(t, 1.95, LENGTH)),
      up = easeOut(span(t, 0.05, 0.42)) * (1 - gone),
      open = pop(span(t, 0.42, 0.75)) * (1 - easeIn(span(t, 1.75, 2.05))),
      lit = span(t, 0.25, 0.6),
      // The wave: the light runs out from the gate, stone by stone.
      wave = (at: number) => smoothstep(0.95 + at * 0.35, 1.1 + at * 0.35, t);
    for (const p of PILLARS)
      for (const way of [-1, 1]) {
        const k = (p.x - 100) / 60,
          rise = easeOut(span(t, 0.12 + k * 0.2, 0.5 + k * 0.2));
        pillar(
          g,
          s,
          { ...p, x: way * p.x, lean: way * (p.lean ?? 0) },
          rise * (1 - gone),
          wave(k),
          tone,
          plain,
        );
      }
    const mid = aboveFloor(g, s.at({ x: 0, y: FLOOR }).y);
    if (open > 0.02)
      theVoid(
        mid,
        s,
        { x: 0, y: FLOOR - 32 + (1 - up) * 104 },
        68 * Math.min(1, open),
        46 * open,
        tone,
        t,
        plain,
      );
    arch(mid, s, up, lit, Math.min(1, open), tone, plain);
    steps(g, s, up, wave(0) * (1 - gone), tone);
    // Its pull: stones break off the pillars and go in.
    if (open > 0)
      for (let i = 0; i < (plain ? 6 : 14); i++) {
        const way = i % 2 ? 1 : -1,
          from = 0.6 + 0.9 * hash(i + 3),
          k = span(t, from, from + 0.62);
        if (k <= 0 || k >= 1) continue;
        const p = PILLARS[i % 3],
          q = easeIn(k),
          x0 = way * (p.x - 4 + 10 * hash(i)),
          y0 = p.y - p.h - 3;
        chunk(
          g,
          s,
          {
            x: mix(x0, way * 14, q),
            y: mix(y0, -52, q) - 16 * Math.sin(Math.PI * k),
          },
          mix(6.5, 2, q) * (0.8 + 0.5 * hash(i + 9)),
          t * (3 + i),
          i,
          Math.min(span(k, 0, 0.12), 1 - span(k, 0.84, 1)),
        );
      }
    const wink = Math.sin(Math.PI * span(t, 0.62, 1.05)),
      c = s.at({ x: 0, y: FLOOR - 83 });
    cutStar(
      g,
      c.x,
      c.y,
      17 * wink * s.u,
      { ink: tone.rune, lit: 0xffffff, shade: tone.hot },
      wink,
    );
  },
};
