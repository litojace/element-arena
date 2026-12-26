import { flat, group, line, path } from "../../../../champion-redesign/kit";
import { INK, LEAF } from "./cloth";

/** One waxed leaf hanging from (0, 0), broad, with a midrib and one lit half. */
export const leafPanel = (long: number, wide: number, turn = 0) =>
  group(
    path(
      `M0 ${-long * 0.08}Q${-wide * 1.15} ${long * 0.12} ${-wide * 0.86} ${long * 0.52}Q${-wide * 0.5} ${long * 0.86} 0 ${long}Q${wide * 0.5} ${long * 0.86} ${wide * 0.86} ${long * 0.52}Q${wide * 1.15} ${long * 0.12} 0 ${-long * 0.08}Z`,
      LEAF.mid,
      ` stroke="${INK}" stroke-width="1.8"`,
    ) +
      flat(
        `M0 0Q${-wide * 0.96} ${long * 0.16} ${-wide * 0.7} ${long * 0.5}Q${-wide * 0.4} ${long * 0.8} 0 ${long * 0.9}Z`,
        LEAF.lit,
        0.7,
      ) +
      line(
        `M0 ${long * 0.06}V${long * 0.84}M0 ${long * 0.34}L${wide * 0.46} ${long * 0.2}M0 ${long * 0.58}L${wide * 0.44} ${long * 0.44}`,
        LEAF.deep,
        1.2,
      ),
    `rotate(${turn})`,
  );
