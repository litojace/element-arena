import { COLORS } from "../../boss-redesign/twins-umbrella/palette";
import { arc, disc, solidShape, TAU, type Pt } from "./shapes";
import {
  hex,
  LOOKS,
  type ClothForm,
  type Twin,
  type TwinPen,
} from "./umbrella-forms";

/**
 * The little twins' faces, where the boss has them: Fizz all eyes and grin,
 * Crackle with its lids half down.
 */
/** Ready for it; glad; or seeing stars. */
export type Mood = "ready" | "glad" | "dizzy";

/** How far an iris looks aside, and how far Crackle's lids are down. */
const LOOK = 0.4;
const LID = { fz: 0, ck: 0.4 };
const WHITE = 0xfffdf8;

export function umbrellaFace(
  pen: TwinPen,
  o: Twin,
  mood: Mood,
  { eyes, mouth, face }: ClothForm,
) {
  const { side: out, w, h } = LOOKS[o.pre],
    size = { w: w * face, h: h * face };
  for (const side of [-1, 1] as const) {
    const eye = { x: eyes.x + out * side * face, y: eyes.y },
      warm = pen.at({ x: eye.x + side * w * 0.75, y: eye.y + h * 1.05 });
    pen.g
      .fillStyle(hex(COLORS[o.pre].blush), 0.5)
      .fillEllipse(warm.x, warm.y, 6 * pen.u, 3.6 * pen.u, 10);
    eyeAt(pen, o, eye, size, side, mood);
    if (pen.fine && mood !== "dizzy")
      browAt(pen, o, { x: eye.x, y: eye.y - size.h * 1.42 }, side);
  }
  mouthAt(pen, o, mouth, mood);
}

/** A short thick stroke: Fizz's lifts to the middle, Crackle's sinks. */
function browAt({ g, at, u }: TwinPen, o: Twin, p: Pt, side: -1 | 1) {
  const outward = o.pre === "fz" ? 0.2 : -0.36,
    line = [-3.4, 0, 3.4].map((x) =>
      at({ x: p.x + x, y: p.y + x * side * outward + 0.09 * x * x }),
    );
  g.lineStyle(1.7 * u, o.ink).strokePoints(line);
}

function eyeAt(
  { g, at, u, plain }: TwinPen,
  o: Twin,
  p: Pt,
  { w, h }: { w: number; h: number },
  side: -1 | 1,
  mood: Mood,
) {
  const n = plain ? 10 : 14,
    { iris, dark, cloth } = COLORS[o.pre],
    round = (c: Pt, rx: number, ry: number, corners = n) =>
      arc(c, rx, ry, 0, TAU, corners).slice(1).map(at);
  if (mood === "glad") {
    // Shut, laughing; Crackle's are only content.
    const up = o.pre === "fz" ? -1 : 1;
    g.lineStyle(2 * u, o.ink).strokePoints(
      [-1, -0.5, 0, 0.5, 1].map((x) =>
        at({
          x: p.x + x * w * 0.9,
          y: p.y + up * (1 - x * x) * h * 0.6 - up * h * 0.2,
        }),
      ),
    );
    return;
  }
  solidShape(g, round(p, w, h), WHITE, o.ink, 1.3 * u);
  if (mood === "dizzy") {
    const turns = plain ? 9 : 16;
    g.lineStyle(1.3 * u, hex(iris[1])).strokePoints(
      Array.from({ length: turns + 1 }, (_, i) => {
        const k = i / turns,
          a = side * (k * Math.PI * 3.6 - 0.6);
        return at({
          x: p.x + Math.cos(a) * w * 0.78 * k,
          y: p.y + Math.sin(a) * h * 0.78 * k,
        });
      }),
    );
    return;
  }
  const c = { x: p.x - o.way * LOOK * w * 0.5, y: p.y + 0.4 },
    r = w * 0.76;
  for (const [tone, down, wide, high] of [
    [iris[0], 0, 1, 0.86],
    [iris[1], 0.1, 0.88, 0.7],
    ...(plain ? [] : ([[iris[2], 0.4, 0.62, 0.36]] as const)),
    [dark, 0, 0.5, 0.46],
  ] as const)
    g.fillStyle(hex(tone)).fillPoints(
      round({ x: c.x, y: c.y + h * down }, r * wide, h * high, 10),
      true,
    );
  const down = LID[o.pre];
  if (down) {
    // The lid: the eye's upper part, cut along a line that sinks inward.
    const cut = Math.asin(1 - 2 * down),
      upper = arc(p, w, h, Math.PI + cut - 0.12, TAU - cut + 0.12, 8),
      rim = [upper[0], upper[8]].map((q, i) => ({
        x: q.x,
        y: q.y + ((i ? 1 : -1) * side > 0 ? -0.8 : 0.8),
      }));
    g.fillStyle(hex(cloth.calm[3])).fillPoints(
      [rim[0], ...upper, rim[1]].map(at),
      true,
    );
    g.lineStyle(1.6 * u, o.ink).strokePoints(rim.map(at));
  }
  const gleam = at({ x: c.x - w * 0.3, y: c.y + h * (down ? 0.14 : -0.34) });
  g.fillStyle(0xffffff);
  disc(g, gleam.x, gleam.y, 1.5 * u);
}

function mouthAt({ g, at, u }: TwinPen, o: Twin, p: Pt, mood: Mood) {
  const { deep, tongue } = COLORS[o.pre].mouth,
    lips = (half: number, curve: number, n = 6) =>
      Array.from({ length: n + 1 }, (_, i) => {
        const x = (i / n) * 2 - 1;
        return { x: p.x + x * half, y: p.y + curve * (1 - x * x) };
      });
  if (mood === "dizzy") {
    // A small wave.
    g.lineStyle(1.7 * u, o.ink).strokePoints(
      [-1, -0.5, 0, 0.5, 1].map((x, i) =>
        at({ x: p.x + x * 4.4, y: p.y + (i % 2 ? -1 : 1) }),
      ),
    );
    return;
  }
  if (o.pre === "ck") {
    g.lineStyle(1.7 * u, o.ink).strokePoints(
      lips(3.6, mood === "glad" ? 1.8 : -1.4).map(at),
    );
    return;
  }
  const top = { x: p.x, y: p.y - 2.6 },
    open = mood === "glad" ? 7 : 5.4,
    line = (curve: number) =>
      lips(5.6, curve).map((q) => ({ x: q.x, y: q.y + top.y - p.y }));
  solidShape(
    g,
    [...line(1.1), ...line(open).reverse().slice(1, -1)].map(at),
    hex(deep),
    o.ink,
    1.1 * u,
  );
  const wet = at({ x: p.x, y: top.y + open - 1.5 });
  g.fillStyle(hex(tongue)).fillEllipse(wet.x, wet.y, 5 * u, 2.4 * u, 8);
}
