import { smoothstep } from "../../animation/fade-curves";
import { lerpColor, mix } from "../fx-timing";
import {
  solidShape,
  TAU,
  type G,
  type Pt,
  type Stage,
} from "../signature/shapes";
import { PORCELAIN, type GoldTone } from "./porcelain";

/** The bank's heads: where each stands along it (-0.5 by the champion, 0.5 far
 *  out), and its height. */
const HEADS = [
  { u: -0.33, r: 0.52 },
  { u: -0.06, r: 0.92 },
  { u: 0.21, r: 0.7 },
  { u: 0.4, r: 0.36 },
];
/** The gold line in a head, in turns from its left and shares of its height: a
 *  scroll in those at the sides, a bow under the crown between them, so no two
 *  cross. */
const SCROLL = { from: 0.5, turn: 1.1, out: 0.64, in: 0.12 },
  BOW = { from: 0.61, turn: 0.24, out: 0.72, in: 0.72 };
const LINES = [SCROLL, BOW, SCROLL];
/** Where a head stands, whole within the bank however tall that is for its
 *  width (`wide`). */
const place = ({ u, r }: (typeof HEADS)[number], wide: number) =>
  Math.max(r * wide - 0.5, Math.min(0.5 - r * wide, u));
/** How high the bank is at `u`: the tallest head there, and its thin ends. */
const top = (u: number, wide: number) =>
  Math.max(
    0.1 * smoothstep(0.5, 0.42, Math.abs(u)),
    ...HEADS.map((head) => {
      const off = (u - place(head, wide)) / (wide * head.r);
      return Math.abs(off) < 1 ? head.r * Math.sqrt(1 - off * off) : 0;
    }),
  );

/** A bank of cloud in porcelain and gold, as painted on a moon jar: round heads
 *  with gold scrolls, over a flat bowed foot. `far`: 0 for the nearest to 1, in
 *  shade; past that it is a bank without scrolls. `k`: how far it has risen. */
export function cloud(
  g: G,
  s: Stage,
  {
    x,
    y,
    w,
    h,
    far,
  }: { x: number; y: number; w: number; h: number; far: number },
  k: number,
  tone: GoldTone,
  plain: boolean,
) {
  if (k <= 0) return;
  const way = x < 0 ? -1 : 1,
    wide = h / w,
    n = plain ? 18 : 34,
    along = Array.from({ length: n + 1 }, (_, i) => i / n - 0.5),
    // Its foot is one shallow bow: a few points draw it on Low.
    under = plain ? [-0.5, -0.3, -0.1, 0.1, 0.3, 0.5] : along,
    at = (u: number, up: number): Pt => s.at({ x: x + way * u * w, y: y - up }),
    foot = (u: number) => -3.4 * (1 - (2 * u) ** 2),
    body = [
      ...along.map((u) => at(u, top(u, wide) * h * k)),
      ...under.map((u) => at(-u, foot(u))),
    ];
  solidShape(
    g,
    body,
    lerpColor(PORCELAIN.white, PORCELAIN.shade, far * 0.75),
    PORCELAIN.giltDark,
    2.4 * s.u,
  );
  // Its shaded underside.
  g.fillStyle(PORCELAIN.shade, 0.7).fillPoints(
    [
      ...along.map((u) => at(u, Math.min(0.2, top(u, wide)) * h * k)),
      ...under.map((u) => at(-u, foot(u))),
    ],
    true,
  );
  g.lineStyle(2 * s.u, PORCELAIN.gilt).strokePoints(body, true, true);
  if (far > 1) return;
  const steps = plain ? 8 : 26;
  for (const [i, line] of LINES.entries()) {
    const { r } = HEADS[i],
      u = place(HEADS[i], wide),
      curl = Array.from({ length: steps + 1 }, (_, j) => {
        const a = (line.from + (j / steps) * line.turn) * TAU,
          q = mix(line.out, line.in, j / steps) * r * h * k;
        return at(u + (Math.cos(a) * q) / w, 0.3 * r * h * k - Math.sin(a) * q);
      });
    if (!plain) g.lineStyle(3.2 * s.u, tone.light, 0.45).strokePoints(curl);
    g.lineStyle(1.5 * s.u, PORCELAIN.gilt).strokePoints(curl);
  }
}
