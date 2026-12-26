import { line, path } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill, type Fabric } from "../../fabric";
import type { Kit } from "../../types";
import { inked } from "./inked";

/** The middle of the neck, in each view. */
export const neckOf = (dir: RedesignView) => (dir === "left" ? 84 : 100);
/** In profile the far half is seen turned away. */
const FAR = 0.6;

/** A shirt's collar: two points turned down over the neck, a band behind. */
export const shirtCollar = (k: Kit, dir: RedesignView, cloth: Fabric) => {
  if (dir === "up")
    return k.form(
      "M75 108Q100 118 125 108L127 116Q100 127 73 116Z",
      clothFill(k, "collar", cloth, [74, 110, 126, 122]),
      line("M75 114.4Q100 124.6 125 114.4", cloth.deep, 1, 0.7),
    );
  const x = neckOf(dir);
  const point = (way: 1 | -1) => {
    const s = way * (way < 0 && dir === "left" ? FAR : 1);
    return k.form(
      `M${x} 117.6L${x + s * 20} 107L${x + s * 23} 115.6L${x + s * 11.4} 128Q${x + s * 3} 124 ${x} 117.6Z`,
      clothFill(k, way < 0 ? "pointl" : "pointr", cloth, [
        x - 16,
        110,
        x + 18,
        126,
      ]),
      line(
        `M${x + s * 1.6} 119Q${x + s * 5} 124 ${x + s * 11} 126L${x + s * 21} 115.4`,
        cloth.deep,
        1,
        0.7,
      ),
      { extra: ' stroke-width="1.9"' },
    );
  };
  return point(-1) + point(1);
};
/** A school tie: its knot, then the blade down to `to`. */
export const tie = (
  k: Kit,
  dir: RedesignView,
  cloth: Fabric,
  to: number,
  stripe?: string,
) => {
  const x = neckOf(dir),
    w = dir === "left" ? 0.8 : 1;
  const at = (dx: number, y: number) => `${(x + dx * w).toFixed(1)} ${y}`;
  return inked(
    k.form(
      `M${at(-2.6, 122)}L${at(2.6, 122)}L${at(5.4, to - 5)}L${at(0, to)}L${at(-5.4, to - 5)}Z`,
      clothFill(k, "tie", cloth, [x - 5, 124, x + 5, to]),
      stripe
        ? line(
            [128, 135, 142]
              .map((y) => `M${at(-7, y + 5)}L${at(7, y - 1)}`)
              .join(""),
            stripe,
            2,
          )
        : "",
    ) +
      path(
        `M${at(-4.4, 117)}Q${at(0, 115.6)} ${at(4.4, 117)}L${at(3, 124)}Q${at(0, 125.4)} ${at(-3, 124)}Z`,
        cloth.base,
      ) +
      line(`M${at(-2.4, 119)}L${at(-1.4, 122.6)}`, cloth.light, 1.1, 0.8),
    cloth.deep,
    1.7,
  );
};
