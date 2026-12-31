import { flat, group, line } from "../../../../champion-redesign/kit";
import type { Kit } from "../../types";
import { goldFill, goldLine, goldwork, tile } from "../../vestment/porcelain";
import { INK, WARE } from "./ware";

/**
 * Stage III: the great wind rose, round (0, 0). Eight winds, all nearly as
 * long as each other, each half white and half glazed as on an old chart, on
 * a ring of ware marked off in gold.
 */
const at = (angle: number, r: number) => {
  const a = (angle * Math.PI) / 180;
  return `${(Math.sin(a) * r).toFixed(1)} ${(-Math.cos(a) * r).toFixed(1)}`;
};
const RING = 47;
const ring = (r: number) =>
  `M${-r} 0A${r} ${r} 0 1 1 ${r} 0A${r} ${r} 0 1 1 ${-r} 0Z`;
const wind = (k: Kit, i: number) => {
  const long = i % 2 ? 62 : 68,
    half = 12;
  return group(
    tile(k, `w${i}`, `M0 ${-long}L${half} -30L0 -12L${-half} -30Z`, WARE, {
      span: [-half, -long, half, -20],
      rim: 1.3,
      inner: flat(`M0 ${-long}L${half} -30L0 -12Z`, WARE.glaze),
    }) + line(`M0 ${-long + 6}V-16`, WARE.pool, 1.4, 0.7),
    `rotate(${i * 45})`,
  );
};
/** Below, the body hides the winds: they are not drawn. */
const SEEN = [5, 3, 6, 2, 7, 1, 0];
export const windRose = (k: Kit) =>
  line(ring(RING), INK, 15) +
  line(ring(RING), WARE.white, 11) +
  line(ring(RING + 4.4), goldFill(k, "rim", [-50, -50, 50, 50]), 2.6) +
  goldLine(ring(RING - 4.4), 1.4) +
  line(
    Array.from({ length: 24 }, (_, i) =>
      i % 3 ? `M${at(i * 15, RING - 2)}L${at(i * 15, RING + 3)}` : "",
    ).join(""),
    WARE.pool,
    1.8,
  ) +
  SEEN.map((i) => wind(k, i)).join("") +
  tile(k, "hub", ring(17), WARE, {
    span: [-12, -12, 12, 12],
    rim: 2.4,
    inner: flat(ring(8), WARE.glaze),
  }) +
  SEEN.map((i) =>
    group(
      goldwork(
        k,
        `b${i}`,
        "M-4 0A4 4 0 1 1 4 0A4 4 0 1 1 -4 0Z",
        [-3, -3, 3, 3],
      ),
      `translate(${at(i * 45, i % 2 ? 64 : 70)})`,
    ),
  ).join("");
