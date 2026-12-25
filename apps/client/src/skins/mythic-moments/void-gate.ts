import { smoothstep } from "../../animation/fade-curves";
import { easeIn, easeOut, hash, span } from "../fx-timing";
import { aboveFloor, faded } from "../signature/pens";
import {
  contactShadow,
  solidShape,
  stageAt,
  type G,
  type Stage,
} from "../signature/shapes";
import { chain } from "./gate-chain";
import { CURVE, door, HALF } from "./gate-doors";
import type { MythicScene } from "./scene";
import { mist } from "./void-mist";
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
} from "./void-stone";
import type { VoidTone } from "./void-tone";

const LENGTH = 2.6;
const BURST = 0.86;
const FOOT = -5;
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

/**
 * The Void Knights' entrance: a sealed gate rises behind the knight, its two
 * doors chained shut; the chains strain and burst link by link, the doors
 * swing open on the void and its mist rolls out to both sides. It stands past
 * the wearer's own name, which waits for it (`plate`).
 *
 * Seconds: up by 0.4, its seal lit by 0.7, the chains burst at 0.86, open by
 * 1.4; the doors shut from 1.8 and it goes down by 2.6.
 */
export const VOID_GATE: MythicScene<VoidTone> = {
  length: LENGTH,
  still: 1.45,
  reach: { w: 340, h: 200, feet: 0.87 },
  plate: (t) => 1 - smoothstep(0.02, 0.2, t) + smoothstep(2.28, 2.54, t),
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
    // Shut they stand in the frame, open in front of it.
    const doors = () => {
      for (const way of [-1, 1]) door(pen, s, at, way, open, lit, tone, plain);
    };
    if (open <= 0.4) doors();
    frame(pen, s, at, lit, tone, plain);
    if (open > 0.4) doors();
    mist(g, s, t, { from: 0.95, gone: 2.4 }, tone, plain);
    for (const way of [-1, 1])
      if (up > 0.95 && t < 2)
        chain(
          faded(g, smoothstep(0.26, 0.36, t)),
          s,
          { x: way * 66, y: -112 },
          { x: way * 148, y: -38 },
          t,
          BURST,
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
          // They come to rest on the floor behind.
          y: Math.min(-10, -112 + 150 * k * k - 60 * k * hash(i + 4)),
        },
        2.4 + 3 * hash(i + 8),
        k * 6 + i,
        i,
        1 - smoothstep(0.7, 1, k),
      );
    }
  },
};
