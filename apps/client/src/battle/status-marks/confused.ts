import type { G } from "../../fx-kits";
import type { Fx } from "../../fx-engine";
import { SQ, type Pt } from "../../ultimate-fx/solids";
import type { Marked } from "./marked";

const INK = 0x3a1236,
  PINK = 0xff8fdc,
  PALE = 0xfff0fb;

/** A question mark `h` high round (x, y), tipped by `tilt`. */
function question(g: G, at: Pt, h: number, tilt: number, alpha: number) {
  const c = Math.cos(tilt), s = Math.sin(tilt),
    p = (x: number, y: number): Pt => ({ x: at.x + (x * c - y * s) * h, y: at.y + (x * s + y * c) * h });
  const hook = [
    ...Array.from({ length: 11 }, (_, i) => {
      const a = Math.PI * (1.08 + 1.32 * (i / 10));
      return p(Math.cos(a) * 0.21, -0.24 + Math.sin(a) * 0.21);
    }),
    p(0.0, 0.08), p(0, 0.19),
  ], dot = p(0, 0.42);
  const pen = (wide: number, color: number) => {
    g.lineStyle(wide * h, color, alpha).strokePoints(hook, false, false);
    g.fillStyle(color, alpha);
    for (const q of [hook[0]!, hook[hook.length - 1]!]) g.fillCircle(q.x, q.y, (wide * h) / 2);
    g.fillCircle(dot.x, dot.y, (wide * h) / 2 + 0.02 * h);
  };
  pen(0.33, INK);
  pen(0.17, PINK);
  g.lineStyle(0.055 * h, PALE, alpha).strokePoints(hook.slice(2, 7).map((q) => ({ x: q.x - 0.02 * h, y: q.y - 0.03 * h })), false, false);
}

/** Direction A: a question mark either side of its head, bobbing by turns. */
export function besideHead(fx: Fx, m: Marked) {
  for (const side of [-1, 1]) {
    const beat = m.still ? 0 : Math.sin(m.now / 230 + side * 1.4);
    question(fx.solid, { x: m.x + side * 38 * m.wide, y: m.y - 24 * m.wide - beat * 3.5 }, 29 * (0.35 + 0.65 * m.lit), side * 0.2 + beat * 0.12, Math.min(1, m.lit * 2.5));
  }
}

/** Direction B: one question mark by its head, and two arrows that chase each other the wrong way round its feet. */
export function turnedAbout(fx: Fx, m: Marked) {
  const beat = m.still ? 0 : Math.sin(m.now / 230);
  question(fx.solid, { x: m.x + 38 * m.wide, y: m.y - 26 * m.wide - beat * 3.5 }, 34 * (0.35 + 0.65 * m.lit), 0.2 + beat * 0.12, Math.min(1, m.lit * 2.5));
  const g = fx.floorSolid, spin = m.still ? 0.4 : -m.now / 420, r = 31 * m.wide;
  const on = (a: number, d = r) => ({ x: m.x + Math.cos(a) * d, y: m.feetY + Math.sin(a) * d * SQ });
  for (let i = 0; i < 2; i++) {
    const head = spin + i * Math.PI, arc = Array.from({ length: 15 }, (_, k) => on(head + 0.25 + (k / 14) * 1.75));
    for (const [w, color, grow] of [[9, INK, 3], [4.6, PINK, 0]] as const) {
      g.lineStyle(w, color, m.lit).strokePoints(arc, false, false);
      g.fillStyle(color, m.lit).fillCircle(arc[14]!.x, arc[14]!.y, w / 2);
      g.fillPoints([on(head - 0.2 - grow * 0.022), on(head + 0.38 + grow * 0.01, r + 10 + grow), on(head + 0.38 + grow * 0.01, r - 10 - grow)], true);
    }
  }
}
