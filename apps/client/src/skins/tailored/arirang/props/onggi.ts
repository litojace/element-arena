import {
  dot,
  flat,
  group,
  line,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { Kit } from "../../types";
import { rope } from "./straw";

/**
 * An onggi: a storage jar of brown glazed clay that breathes, round in the
 * belly, with a lid like an upturned bowl. A potter draws the waves in its wet
 * glaze with a finger. It is 38 wide and 44 high round (0, 0), and a straw
 * rope is tied about its neck to carry it by.
 */
const GLAZE = {
  shine: "#ffd9a2",
  lit: "#c47a3e",
  base: "#8a4722",
  deep: "#3f1b0e",
};
export interface Onggi {
  at: Pt;
  size: number;
  lean?: number;
  ink: string;
}
export const onggi = (k: Kit, { at: [x, y], size, lean = 0, ink }: Onggi) => {
  const glaze = k.linear(
    "glaze",
    [-18, -8, 18, 10],
    [
      [0, GLAZE.base],
      [0.26, GLAZE.lit],
      [0.56, GLAZE.base],
      [1, GLAZE.deep],
    ],
  );
  const wave = (v: number, wide: number, deep: number) => {
    const step = (wide * 2) / 6;
    return Array.from({ length: 6 }, (_, i) => {
      const from = -wide + i * step,
        sag = (u: number) => v + 2.6 * (1 - (u / wide) ** 2);
      return `${i ? "" : `M${from} ${sag(from).toFixed(1)}`}Q${(from + step / 2).toFixed(1)} ${(sag(from + step / 2) + (i % 2 ? -deep : deep)).toFixed(1)} ${(from + step).toFixed(1)} ${sag(from + step).toFixed(1)}`;
    }).join("");
  };
  return group(
    k.form(
      "M-11 -13Q-19.6 -7 -19.4 3Q-18.6 14 -11.6 21.6Q0 24.4 11.6 21.6Q18.6 14 19.4 3Q19.6 -7 11 -13Z",
      glaze,
      line(wave(3, 18.6, 4.6), GLAZE.shine, 1.5, 0.6) +
        line(wave(8, 17.6, 4.6), GLAZE.shine, 1.1, 0.42) +
        flat("M-20 14Q0 21 20 12V28H-20Z", GLAZE.deep, 0.42) +
        // The light of the sky in the glaze.
        line("M-14 -3Q-15.4 3 -12.6 9", GLAZE.shine, 3, 0.85) +
        dot(-10.6, 12.6, 1.5, 1.7, GLAZE.shine, 0.7) +
        line("M15.8 -2Q17 5 13.6 12", "#ffb46a", 1.2, 0.45),
      { kind: "seam" },
    ) +
      rope(
        [
          [-12, -11.6],
          [-6, -9.4],
          [0, -8.8],
          [6, -9.4],
          [12, -11.6],
        ],
        3,
        ink,
      ) +
      k.form(
        "M-14.4 -13.4Q-14.6 -17 -10.4 -19Q0 -22 10.4 -19Q14.6 -17 14.4 -13.4Q0 -9.6 -14.4 -13.4Z",
        glaze,
        line("M-11.6 -16.4Q-6 -19 0 -19.2", GLAZE.shine, 1.5, 0.85) +
          line("M-13 -13.6Q0 -10.4 13 -13.6", GLAZE.deep, 1.2, 0.8),
        { kind: "seam" },
      ),
    `translate(${x} ${y}) rotate(${lean}) scale(${size})`,
  );
};
