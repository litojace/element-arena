import { smoothstep } from "../../animation/fade-curves";
import { hash, mix, span } from "../fx-timing";
import {
  curveAt,
  cutStar,
  limb,
  TAU,
  type G,
  type Pt,
  type Stage,
} from "../signature/shapes";

/**
 * The light of the pearl Hua Yun's dragon has caught: a flare at its jaws,
 * then a glow that runs through its body from the throat to the tail.
 */
const LIGHT = { edge: 0xffd95c, core: 0xfffbe2 };
const SPARK = { ink: 0x8a4a08, lit: 0xffffff, shade: 0xffdc70 };

/** At `k` along the body, from 0 at the tail to 1 at the head. */
type Along = (k: number) => number;
export interface PearlLight {
  /** How lit it is there now. */
  glow: Along;
  /** How far its fins have stood up, since the light went through. */
  raised: Along;
}
/** The light `run` (0 to 1) of its way from the head to the tail. */
export function lightAt(run: number): PearlLight {
  const at = mix(1.08, -0.2, run / 1.25);
  return {
    // Sudden in front, drawn out behind it: a comet inside the silk.
    glow: (k) =>
      run <= 0 || run >= 1.25
        ? 0
        : k < at
          ? smoothstep(at - 0.09, at, k)
          : 1 - smoothstep(at, at + 0.34, k),
    raised: (k) => (run <= 0 ? 0 : smoothstep(at - 0.06, at + 0.08, k)),
  };
}

/** The light seen through the silk, and sparks off the back where it is. */
export function bodyGlow(
  g: G,
  s: Stage,
  at: Pt[],
  wide: (k: number) => number,
  glow: Along,
  plain: boolean,
) {
  const n = 40,
    lit = Array.from({ length: n + 1 }, (_, i) => i / n).filter(
      (k) => glow(k) > 0.02,
    ),
    from = lit[0],
    to = lit[lit.length - 1];
  if (lit.length < 2) return;
  for (const [share, tone, alpha] of [
    [0.86, LIGHT.edge, 0.75],
    [0.5, LIGHT.core, 0.95],
  ] as const) {
    g.fillStyle(tone, alpha);
    // One shape as wide as it is lit: it thins out to nothing both ways.
    const line = Array.from({ length: 14 }, (_, i) =>
      curveAt(at, mix(from, to, i / 13)),
    );
    g.fillPoints(
      limb(
        line,
        (q) => {
          const k = mix(from, to, q);
          return wide(k) * share * glow(k) ** 0.6 + 0.05;
        },
        plain ? 12 : 20,
      ),
      true,
    );
  }
  if (plain) return;
  for (let i = 0; i < 12; i++) {
    const k = (i + 0.5) / 12,
      a = glow(k);
    if (a < 0.12) continue;
    const p = curveAt(at, k),
      rise = (30 + 12 * hash(i)) * (1.25 - 0.5 * a);
    cutStar(
      g,
      p.x + mix(-5, 5, hash(i + 4)) * s.u,
      // Under the winner's bar, however high the body is.
      Math.max(p.y - rise * s.u, s.at({ x: 0, y: -102 }).y),
      mix(5.5, 9, hash(i + 9)) * a * s.u,
      SPARK,
      a,
      i,
    );
  }
}

/** The flare at its jaws as they shut on the pearl: short rays all round. */
export function catchFlare(
  g: G,
  s: Stage,
  mouth: Pt,
  run: number,
  plain: boolean,
) {
  const k = span(run, -0.08, 0.3);
  if (k <= 0 || k >= 1) return;
  const p = s.at(mouth),
    a = Math.sin(Math.PI * k ** 0.6),
    rays = plain ? 6 : 10;
  g.fillStyle(LIGHT.edge, 0.9 * a);
  for (let i = 0; i < rays; i++) {
    const b = (i / rays) * TAU + 0.3,
      from = mix(8, 17, k) * s.u,
      to = mix(12, i % 2 ? 24 : 32, k) * s.u,
      ray = (d: number, turn: number) => ({
        x: p.x + Math.cos(b + turn) * d,
        y: p.y + Math.sin(b + turn) * d,
      });
    g.fillPoints(
      [
        ray(from, 0),
        ray(mix(from, to, 0.5), 0.09),
        ray(to, 0),
        ray(mix(from, to, 0.5), -0.09),
      ],
      true,
    );
  }
  cutStar(g, p.x, p.y, 17 * a * s.u, SPARK, a, 0.3 + k);
}
