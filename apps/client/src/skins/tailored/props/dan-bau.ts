import {
  dot,
  flat,
  group,
  line,
  path,
  type Pt,
} from "../../../champion-redesign/kit";
import type { Kit } from "../types";

/**
 * The đàn bầu, seen from its player's side: a long lacquered sound box that
 * narrows to one end, the limber rod (vòi đàn) standing in that narrow end
 * through a gourd, and one string from the gourd to the bridge at the wide end.
 * Drawn with the foot of the rod at 0 0 and the box running to the right.
 */
export interface DanBau {
  foot: Pt;
  /** Degrees. */
  lean?: number;
  /** How much of its length is seen: 1 side on, less when it points away. */
  seen?: number;
  /** How much further out the rod leans, in degrees, to stand clear of a face. */
  rodOut?: number;
  /** The rod to the viewer's right. */
  turned?: boolean;
}
const LONG = 72,
  SIZE = 1.24;
const LACQUER = { lit: "#c4683a", base: "#7f2f1c", deep: "#3f120e" },
  PEARL = "#dff4ee",
  INK = "#2a0d0a";

/** Where the string leaves the gourd, and what the rod turns round. */
const MOUTH: Pt = [-3.6, -10.4],
  ROOT: Pt = [-4, 0];
const turnedRound = ([x, y]: Pt, [cx, cy]: Pt, degrees: number): Pt => {
  const a = (degrees * Math.PI) / 180,
    dx = x - cx,
    dy = y - cy;
  return [
    +(cx + dx * Math.cos(a) - dy * Math.sin(a)).toFixed(1),
    +(cy + dx * Math.sin(a) + dy * Math.cos(a)).toFixed(1),
  ];
};

export function danBau(
  k: Kit,
  { foot, lean = 0, seen = 1, rodOut = 0, turned }: DanBau,
) {
  const out = (art: string) =>
    rodOut ? group(art, `rotate(${-rodOut} ${ROOT.join(" ")})`) : art;
  const [mx, my] = turnedRound(MOUTH, ROOT, -rodOut);
  const end = LONG * seen,
    at = (t: number) => (end * t).toFixed(1);
  const box = `M-6 .6Q-6.6 -.6 -5 -.8Q${at(0.5)} -4.4 ${at(1)} -2.6Q${end + 2} -2.4 ${end + 2} -.6L${end + 1.4} 9Q${end + 1} 10.6 ${end - 1} 10.6L-3.6 7.6Q-5.4 7.4 -5.6 5.8Z`;
  // A spray of mother-of-pearl along the side.
  const spray = [0.24, 0.4, 0.56, 0.72]
    .map((t) => {
      const x = end * t;
      return (
        flat(
          `M${(x - 4 * seen).toFixed(1)} 5.4q${(2 * seen).toFixed(1)} -3.4 ${(4 * seen).toFixed(1)} 0q${(-2 * seen).toFixed(1)} 2.6 ${(-4 * seen).toFixed(1)} 0Z`,
          PEARL,
          0.9,
        ) +
        dot(+(x + 3.4 * seen).toFixed(1), 3.8, 1 * seen + 0.2, 1, PEARL, 0.8)
      );
    })
    .join("");
  const art =
    // Rod: springy, thick at its foot, thrown back at the tip.
    out(
      path(
        "M-2.6 -1Q-2.6 -20 -5.6 -31Q-9 -42 -19 -46.6Q-21.4 -47.4 -21 -45.6Q-20.6 -44.4 -19 -43.6Q-10.6 -39.4 -7.8 -29.6Q-5.4 -19 -6 -1Z",
        k.linear(
          "rod",
          [-9, 0, -2, 0],
          [
            [0, "#f3d08a"],
            [0.5, "#c98d3e"],
            [1, "#7a4a1c"],
          ],
        ),
        ' stroke-width="1.7"',
      ),
    ) +
    k.form(
      box,
      k.linear(
        "box",
        [0, -4, 0, 11],
        [
          [0, LACQUER.lit],
          [0.24, LACQUER.base],
          [1, LACQUER.deep],
        ],
      ),
      // The soundboard's pale edge along the top.
      line(`M-5 .4Q${at(0.5)} -3.2 ${at(1)} -1.4`, "#e9b872", 2.2) +
        line(`M-4 6.4L${at(1)} 9.2`, "#e0a23f", 1, 0.9) +
        spray,
    ) +
    // Its bridge, and the peg behind it.
    path(
      `M${(end - 8 * seen).toFixed(1)} -2.6l${1.4 * seen} -3.4h${(2 * seen).toFixed(1)}l${1.4 * seen} 3.4Z`,
      "#f2e3c2",
      ' stroke-width="1.2"',
    ) +
    line(`M${mx} ${my}L${(end - 6 * seen).toFixed(1)} -5.8`, "#fff4cf", 1.1) +
    // The gourd: a bell round the rod, its mouth to the string.
    out(
      k.form(
        "M-4.4 -17.4Q-9.6 -16 -10 -10.6Q-10 -4.8 -4.4 -4.6Q1.4 -4.8 1.6 -10.2Q1.2 -16 -4.4 -17.4Z",
        k.radial(
          "gourd",
          [-6.6, -13.4, 11],
          [
            [0, "#fff0bd"],
            [0.5, "#e3a94b"],
            [1, "#94591f"],
          ],
        ),
        dot(-0.2, -10.4, 1.7, 3.4, INK, 0.75),
      ),
    );
  return group(
    art,
    `translate(${foot.join(" ")}) scale(${turned ? -SIZE : SIZE} ${SIZE * 1.12}) rotate(${lean})`,
  );
}
