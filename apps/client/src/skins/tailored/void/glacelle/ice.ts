import { group, line, type Pt } from "../../../../champion-redesign/kit";
import { blackSteel } from "../../armor/steel";
import { fabric } from "../../fabric";
import type { Kit } from "../../types";

/** Rimebane's steel, its cold light, the frozen fur and cloak it wears. */
export const IRON = blackSteel("#7fe8ff", "#eefcff");
export const INK = "#08121e";
export const FUR = fabric("cotton", "#b9d6e6", {
    light: "#ffffff",
    deep: "#49708f",
  }),
  CLOAK = fabric("cotton", "#2c5478", { light: "#7db4d6", deep: "#0c1d33" });

type Span = readonly [number, number, number, number];
/** Black ice: clear and pale at its lit edge, the deep in its middle. */
export const blackIce = (
  k: Kit,
  name: string,
  d: string,
  span: Span,
  inner = "",
) =>
  k.form(
    d,
    k.linear(
      name,
      [...span],
      [
        [0, "#d9f7ff"],
        [0.2, "#6fb4da"],
        [0.52, "#24476a"],
        [1, "#0b182b"],
      ],
    ),
    inner,
  );
/** Icicles hanging in a row: [x, y, length]. */
export const icicles = (
  k: Kit,
  name: string,
  spots: readonly (readonly [...Pt, number])[],
) =>
  spots
    .map(([x, y, long], i) =>
      group(
        k.form(
          `M-3.4 -2Q0 -3.4 3.4 -2Q3 ${long * 0.4} 0 ${long}Q-3 ${long * 0.4} -3.4 -2Z`,
          k.linear(
            `${name}${i}`,
            [-3, 0, 3, long],
            [
              [0, "#ffffff"],
              [0.5, "#bfeaff"],
              [1, "#6fb4da"],
            ],
          ),
          line(`M-1.2 0V${long * 0.5}`, "#ffffff", 1),
          { kind: "lobe" },
        ),
        `translate(${x} ${y})`,
      ),
    )
    .join("");
/** Hoarfrost grown along an edge: short needles standing off a line. */
export const rime = (d: string, width = 3) =>
  line(d, "#eefbff", width) +
  `<path d="${d}" fill="none" stroke="#ffffff" stroke-width="${width + 1.8}" stroke-dasharray="2 2.6"/>`;
