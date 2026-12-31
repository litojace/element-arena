import {
  alongSpine,
  line,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { Kit } from "../../types";

/**
 * An ostrich feather: a stiff quill, soft barbs in rounded locks on both
 * sides, the tip curling over.
 */
export interface OstrichPlume {
  /** The quill, from its root to where the tip curls. */
  run: readonly Pt[];
  /** Half as wide as it is, at the root, the middle and the tip. */
  half: readonly [number, number, number];
  tones: { lit: string; base: string; deep: string; quill: string };
  locks?: number;
}
export const ostrichPlume = (
  k: Kit,
  name: string,
  { run, half, tones, locks = 6 }: OstrichPlume,
) => {
  const [root, middle, tip] = half;
  const spine = run.map(([x, y], i) => {
    const t = i / (run.length - 1),
      wide =
        t < 0.6
          ? root + (middle - root) * (t / 0.6)
          : middle + (tip - middle) * ((t - 0.6) / 0.4);
    return [x, y, wide] as const;
  });
  const places = alongSpine(spine, locks + 1);
  const p = (x: number, y: number) => `${x.toFixed(1)} ${y.toFixed(1)}`;
  const side = (way: 1 | -1) =>
    places.slice(1).map((to, i) => {
      const from = places[i],
        out = ({ x, y, half, dx, dy }: typeof to, by: number, on = 0): Pt => [
          x - dy * way * half * by + dx * on,
          y + dx * way * half * by + dy * on,
        ],
        step = Math.hypot(to.x - from.x, to.y - from.y);
      return {
        dent: out(from, 0.82),
        belly: out(from, 1.34, step * 0.7),
        end: out(to, 0.98, -step * 0.02),
        next: out(to, 0.82),
      };
    });
  const [a, z] = [places[0], places[places.length - 1]],
    crown = p(z.x + z.dx * z.half * 1.5, z.y + z.dy * z.half * 1.5);
  const left = side(1),
    right = side(-1);
  const d =
    `M${p(a.x, a.y)}L${p(...left[0].dent)}` +
    left
      .map(
        ({ belly, end, next }) => `Q${p(...belly)} ${p(...end)}L${p(...next)}`,
      )
      .join("") +
    `Q${crown} ${p(...right[right.length - 1].next)}` +
    [...right]
      .reverse()
      .map(
        ({ belly, end, dent }) => `L${p(...end)}Q${p(...belly)} ${p(...dent)}`,
      )
      .join("") +
    "Z";
  const barbs = [...left, ...right]
    .map(({ belly }, i) => {
      const at = places[i % left.length];
      return `M${p(at.x, at.y)}Q${p((at.x + belly[0]) / 2 + at.dx * 2, (at.y + belly[1]) / 2 + at.dy * 2)} ${p(belly[0] * 0.8 + at.x * 0.2, belly[1] * 0.8 + at.y * 0.2)}`;
    })
    .join("");
  return k.form(
    d,
    k.linear(
      name,
      [a.x - 6, z.y, a.x + 8, a.y],
      [
        [0, tones.lit],
        [0.5, tones.base],
        [1, tones.deep],
      ],
    ),
    line(barbs, tones.deep, 1.1, 0.6) +
      line(smooth(run, false), tones.quill, 1.8),
  );
};
