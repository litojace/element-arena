import { smoothstep } from "../../animation/fade-curves";
import { mix } from "../fx-timing";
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
/** How high the bank is at `u`: the tallest head there, and its thin ends. */
const top = (u: number, wide: number) =>
  Math.max(
    0.1 * smoothstep(0.5, 0.42, Math.abs(u)),
    ...HEADS.map(({ u: at, r }) => {
      const off = (u - at) / (wide * r);
      return Math.abs(off) < 1 ? r * Math.sqrt(1 - off * off) : 0;
    }),
  );

/** A bank of cloud in porcelain and gold, as painted on a moon jar: round heads
 *  with a scroll in each, over a flat bowed foot. `k`: how far it has risen. */
export function cloud(
  g: G,
  s: Stage,
  { x, y, w, h }: { x: number; y: number; w: number; h: number },
  k: number,
  tone: GoldTone,
  plain: boolean,
) {
  if (k <= 0) return;
  const way = x < 0 ? -1 : 1,
    wide = h / w,
    n = plain ? 26 : 44,
    along = Array.from({ length: n + 1 }, (_, i) => i / n - 0.5),
    at = (u: number, up: number): Pt => s.at({ x: x + way * u * w, y: y - up }),
    foot = (u: number) => -3.4 * (1 - (2 * u) ** 2),
    body = [
      ...along.map((u) => at(u, top(u, wide) * h * k)),
      ...along.map((u) => at(-u, foot(u))),
    ];
  solidShape(g, body, PORCELAIN.white, PORCELAIN.giltDark, 2.4 * s.u);
  // Its shaded underside.
  g.fillStyle(PORCELAIN.shade, 0.7).fillPoints(
    [
      ...along.map((u) => at(u, Math.min(0.2, top(u, wide)) * h * k)),
      ...along.map((u) => at(-u, foot(u))),
    ],
    true,
  );
  g.lineStyle(2 * s.u, PORCELAIN.gilt).strokePoints(body, true, true);
  for (const { u, r } of HEADS.slice(0, 3)) {
    const curl = Array.from({ length: 17 }, (_, i) => {
      const a = Math.PI + (i / 16) * TAU * 1.1,
        q = mix(0.64, 0.12, i / 16) * r * h * k;
      return at(u + (Math.cos(a) * q) / w, 0.3 * r * h * k - Math.sin(a) * q);
    });
    if (!plain) g.lineStyle(3.2 * s.u, tone.light, 0.45).strokePoints(curl);
    g.lineStyle(1.5 * s.u, PORCELAIN.gilt).strokePoints(curl);
  }
}
