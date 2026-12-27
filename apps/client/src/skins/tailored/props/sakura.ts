import {
  dot,
  flat,
  group,
  line,
  path,
  type Pt,
} from "../../../champion-redesign/kit";
import type { Kit } from "../types";

/** Cherry blossom: five petals, each notched at its tip, on a dark twig. */
const PETAL =
  "M0 1C-5 -1.6 -8.6 -6.4 -7.2 -10.6Q-5.6 -14 -2 -13.6L0 -12L2 -13.6Q5.6 -14 7.2 -10.6C8.6 -6.4 5 -1.6 0 1Z";
const TURNS = [0, 72, 144, 216, 288] as const;
const INK = "#8c3a5c";
const placed = (svg: string, [x, y]: Pt, turn: number, size: number) =>
  group(
    svg,
    `translate(${+x.toFixed(1)} ${+y.toFixed(1)}) rotate(${turn}) scale(${size})`,
  );
export const sakura = (k: Kit, at: Pt, size: number, turn = 0) => {
  const petal = path(
    PETAL,
    k.radial(
      "sakura",
      [0, 0, 14],
      [
        [0, "#ee7fa6"],
        [0.4, "#ffc3d6"],
        [1, "#fff4f7"],
      ],
    ),
    ` stroke="${INK}" stroke-width="1.6"`,
  );
  const stamens = TURNS.map((a) => {
    const r = ((a + 36) * Math.PI) / 180;
    return [Math.sin(r) * 4.2, -Math.cos(r) * 4.2] as const;
  });
  return placed(
    TURNS.map((a) => group(petal, `rotate(${a})`)).join("") +
      line(
        stamens
          .map(([x, y]) => `M0 0L${x.toFixed(1)} ${y.toFixed(1)}`)
          .join(""),
        "#d6457c",
        1,
      ) +
      stamens
        .map(([x, y]) => dot(+x.toFixed(1), +y.toFixed(1), 1.1, 1.1, "#ffd75e"))
        .join("") +
      dot(0, 0, 1.4, 1.4, "#d6457c"),
    at,
    turn,
    size,
  );
};
export const sakuraBud = (at: Pt, turn: number, size = 1) =>
  placed(
    line("M0 6V0", "#7a4a3a", 1.6) +
      path(
        "M0 1Q-4.4 -1.4 -3.6 -5.6Q-2 -9.4 0 -9.8Q2 -9.4 3.6 -5.6Q4.4 -1.4 0 1Z",
        "#ff9dbd",
        ` stroke="${INK}" stroke-width="1.5"`,
      ) +
      flat("M0 1.4Q-3.8 .4 -3 -2.6Q0 -1 3 -2.6Q3.8 .4 0 1.4Z", "#8a4a4a"),
    at,
    turn,
    size,
  );
export const sakuraTwig = (d: string, ink: string) =>
  line(d, ink, 5) + line(d, "#7a4636", 2.8) + line(d, "#b9785a", 0.9, 0.8);

/** A blossom dyed on cloth, squeezed as the cloth turns away. */
export const paintedSakura = (
  { x, y, narrow }: { x: number; y: number; narrow: number },
  size: number,
  turn: number,
  { petal, heart }: { petal: string; heart: string },
) =>
  group(
    TURNS.map((a) => group(flat(PETAL, petal), `rotate(${a + turn})`)).join(
      "",
    ) + dot(0, 0, 3.4, 3.4, heart),
    `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(size * Math.max(0.35, narrow)).toFixed(2)} ${size})`,
  );
