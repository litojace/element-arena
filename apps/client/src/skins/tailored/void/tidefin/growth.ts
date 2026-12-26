import { dot, group, type Pt } from "../../../../champion-redesign/kit";
import type { Kit } from "../../types";
import { INK, SHELL } from "./iron";

/** A cluster of barnacles, grown where the plate was left longest: [x, y, size]. */
export const barnacles = (
  k: Kit,
  name: string,
  spots: readonly (readonly [...Pt, number])[],
) =>
  spots
    .map(([x, y, size], i) =>
      group(
        k.form(
          "M-5.4 2.6Q-4.4 -3 -2.4 -4Q0 -5 2.4 -4Q4.4 -3 5.4 2.6Q0 5.4 -5.4 2.6Z",
          k.linear(
            `${name}${i}`,
            [-5, -4, 5, 4],
            [
              [0, SHELL.light],
              [0.55, SHELL.mid],
              [1, SHELL.deep],
            ],
          ),
          "",
          { kind: "lobe" },
        ) + dot(0, -3.2, 1.9, 1.2, INK),
        `translate(${x} ${y}) scale(${size})`,
      ),
    )
    .join("");
