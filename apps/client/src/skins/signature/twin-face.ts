import { FACE } from "../../boss-redesign/twins-plug/face";
import { INKS } from "../../boss-redesign/twins-plug/palette";
import { onFace, onRig } from "../../boss-redesign/twins-plug/shape";
import { arc, disc, solidShape, TAU, type Pt } from "./shapes";
import { hex, sheet, small, type Twin, type TwinPen } from "./twin-forms";

/**
 * The little twins' faces, where the boss has them: Fizz all eyes with one
 * fang out, Crackle with its lids half down.
 */
/** Ready for it; glad; or seeing stars. */
export type Mood = "ready" | "glad" | "dizzy";

/** How far an iris looks aside, and how far Crackle's lids are down. */
const LOOK = 0.3;
const LID = { fz: 0, ck: 0.42 };
const WHITE = 0xfffdf8;

export function twinFace(pen: TwinPen, o: Twin, mood: Mood) {
  const { eye, brow, cheek, mouth } = FACE[o.pre],
    on = (side: number, y: number) =>
      small(onRig(o.pre, onFace(o.pre, 0, side, y))),
    size = { w: eye.w * sheet, h: eye.h * sheet };
  for (const side of [-1, 1] as const) {
    const warm = pen.at(on(cheek.side * side, cheek.y));
    pen.g
      .fillStyle(hex(INKS[o.pre].blush), cheek.strong)
      .fillEllipse(warm.x, warm.y, 6 * pen.u, 4 * pen.u, 10);
    eyeAt(pen, o, on(eye.side * side, eye.y), size, side, mood);
    if (!pen.plain) browAt(pen, o, on(brow.side * side, brow.y), side);
  }
  mouthAt(pen, o, on(0, mouth.y), mood);
}

/** A short thick stroke: Fizz's lifts to the middle, Crackle's sinks. */
function browAt({ g, at, u }: TwinPen, o: Twin, p: Pt, side: -1 | 1) {
  const outward = o.pre === "fz" ? 0.2 : -0.36,
    line = [-3.6, 0, 3.6].map((x) =>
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
    { iris, pupil, lid } = INKS[o.pre].eyes,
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
  solidShape(g, round(p, w, h), WHITE, o.ink, 1.5 * u);
  if (mood === "dizzy") {
    const turns = plain ? 9 : 16;
    g.lineStyle(1.3 * u, hex(iris[0])).strokePoints(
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
    r = w * 0.8;
  g.fillStyle(hex(iris[0])).fillPoints(round(c, r, h * 0.84), true);
  g.fillStyle(hex(iris[1])).fillPoints(
    round({ x: c.x, y: c.y + h * 0.12 }, r * 0.88, h * 0.68),
    true,
  );
  if (!plain)
    g.fillStyle(hex(iris[2])).fillPoints(
      round({ x: c.x, y: c.y + h * 0.42 }, r * 0.6, h * 0.34, 9),
      true,
    );
  g.fillStyle(hex(pupil)).fillPoints(round(c, r * 0.52, h * 0.46, 10), true);
  const down = LID[o.pre];
  if (down) {
    // The lid: the eye's upper part, cut along a line that sinks inward.
    const cut = Math.asin(1 - 2 * down),
      upper = arc(p, w, h, Math.PI + cut - 0.12, TAU - cut + 0.12, 8),
      rim = [upper[0], upper[8]].map((q, i) => ({
        x: q.x,
        y: q.y + ((i ? 1 : -1) * side > 0 ? -0.9 : 0.9),
      }));
    g.fillStyle(hex(lid)).fillPoints([rim[0], ...upper, rim[1]].map(at), true);
    g.lineStyle(1.7 * u, o.ink).strokePoints(rim.map(at));
  }
  const gleam = at({ x: c.x - w * 0.3, y: c.y + h * (down ? 0.12 : -0.34) });
  g.fillStyle(0xffffff);
  disc(g, gleam.x, gleam.y, 1.7 * u);
}

function mouthAt({ g, at, u, plain }: TwinPen, o: Twin, p: Pt, mood: Mood) {
  const [deep, , tongue] = INKS[o.pre].mouth,
    fizz = o.pre === "fz",
    lips = (half: number, curve: number, n = 6) =>
      Array.from({ length: n + 1 }, (_, i) => {
        const x = (i / n) * 2 - 1;
        return { x: p.x + x * half, y: p.y + curve * (1 - x * x) };
      });
  if (mood === "dizzy") {
    // A small wave.
    g.lineStyle(1.7 * u, o.ink).strokePoints(
      [-1, -0.5, 0, 0.5, 1].map((x, i) =>
        at({ x: p.x + x * 4.6, y: p.y + (i % 2 ? -1 : 1) }),
      ),
    );
    return;
  }
  if (!fizz) {
    g.lineStyle(1.7 * u, o.ink).strokePoints(
      lips(3.6, mood === "glad" ? 1.8 : -1.4).map(at),
    );
    return;
  }
  const open = mood === "glad" ? 7.4 : 5.6,
    top = lips(5.6, 1.2),
    foot = lips(5.6, open).reverse().slice(1, -1);
  solidShape(g, [...top, ...foot].map(at), hex(deep), o.ink, 1.1 * u);
  const wet = at({ x: p.x, y: p.y + open - 1.5 });
  g.fillStyle(hex(tongue)).fillEllipse(wet.x, wet.y, 5 * u, 2.4 * u, 8);
  if (!plain)
    g.fillStyle(WHITE).fillPoints(
      [
        { x: p.x + 1.4, y: p.y + 1.1 },
        { x: p.x + 4.2, y: p.y + 0.6 },
        { x: p.x + 2.7, y: p.y + 3.8 },
      ].map(at),
      true,
    );
}
