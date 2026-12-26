import {
  alongSpine,
  dot,
  line,
  path,
  type Pt,
} from "../../../champion-redesign/kit";
import type { Kit } from "../types";
import { GOLD } from "./metal";

/**
 * The side lock of the king's children: one thick plait at the side of the
 * head, bound in gold, its end curled round.
 */
export const sideLock = (
  k: Kit,
  run: readonly Pt[],
  tones: { lit: string; base: string; deep: string },
  curl: 1 | -1 = 1,
) => {
  const last = run.length - 1,
    places = alongSpine(
      run.map(([x, y], i) => [x, y, 5.6 - (i / last) * 1.4]),
      6,
    ),
    tip = places[places.length - 1];
  const plait = places
    .slice(0, -1)
    .map(({ x, y, half, dx, dy }, i) => {
      const long = 5.6,
        turn = (Math.atan2(dy, dx) * 180) / Math.PI - 90;
      return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${turn.toFixed(1)}) scale(${i % 2 ? 1 : -1} 1)">${path(
        `M${-half} -1Q${-half - 1} ${long * 0.8} ${half * 0.5} ${long + 1}Q${half + 1.6} ${long * 0.6} ${half * 0.8} -1.4Q0 -3.4 ${-half} -1Z`,
        k.linear(
          "lock",
          [-5, -2, 5, 6],
          [
            [0, tones.lit],
            [0.5, tones.base],
            [1, tones.deep],
          ],
        ),
        ' stroke-width="1.6"',
      )}${line(`M${-half * 0.5} 1Q0 ${long * 0.7} ${half * 0.5} ${long * 0.7}`, tones.deep, 0.9, 0.7)}</g>`;
    })
    .join("");
  const [cx, cy] = [tip.x + 3.4 * curl, tip.y + 2];
  const end = `M${tip.x} ${tip.y - 1}Q${tip.x} ${cy + 5} ${cx} ${cy + 4.4}Q${cx + 4.6 * curl} ${cy + 3} ${cx + 3 * curl} ${cy - 1}Q${cx + curl} ${cy - 2.4} ${cx} ${cy}`;
  const [{ x, y }] = places;
  return (
    path(end, "none", ' stroke-width="6.4" stroke-linecap="round"') +
    line(end, tones.base, 3.4) +
    line(end, tones.lit, 1, 0.7) +
    plait +
    // The gold clasp it hangs from.
    path(
      `M${x - 6.4} ${y - 5}Q${x} ${y - 8} ${x + 6.4} ${y - 5}L${x + 5.8} ${y + 0.6}Q${x} ${y + 2.6} ${x - 5.8} ${y + 0.6}Z`,
      GOLD.base,
      ' stroke-width="1.7"',
    ) +
    line(
      `M${x - 4.4} ${y - 4.6}Q${x} ${y - 6.4} ${x + 3} ${y - 5}`,
      GOLD.lit,
      1.2,
    ) +
    dot(x, y - 2.2, 1.7, 1.7, "#2fbfb4")
  );
};
