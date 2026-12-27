import { flat, line, path } from "../../../../champion-redesign/kit";
import { fabric, type Fabric } from "../../fabric";
import { INK } from "./cloth";

/** Young, grown and old leaves. */
export const LEAVES: readonly Fabric[] = [
  fabric("cotton", "#8fc24a", { light: "#dcf2a0", deep: "#4e7a22" }),
  fabric("cotton", "#5fa03e", { light: "#b8e08a", deep: "#2f6020" }),
  fabric("cotton", "#74b044", { light: "#cbeb94", deep: "#3c6c20" }),
];
/** One leaf hanging from (0, 0) to a point, a midrib down it. */
export const leaf = (
  long: number,
  wide: number,
  { base, light, deep }: Fabric,
) =>
  path(
    `M0 -2Q${-wide * 1.3} ${long * 0.2} ${-wide} ${long * 0.5}Q${-wide * 0.6} ${long * 0.84} 0 ${long}Q${wide * 0.6} ${long * 0.84} ${wide} ${long * 0.5}Q${wide * 1.3} ${long * 0.2} 0 -2Z`,
    base,
    ` stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"`,
  ) +
  flat(
    `M0 0Q${-wide * 1.06} ${long * 0.24} ${-wide * 0.76} ${long * 0.5}Q${-wide * 0.44} ${long * 0.76} 0 ${long * 0.88}Z`,
    light,
    0.65,
  ) +
  line(`M0 ${long * 0.1}V${long * 0.84}`, deep, 1.2);
