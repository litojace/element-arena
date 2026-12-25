import {
  maskAt,
  maskBehind,
  ribbonBow,
  RIBBON_RED,
} from "../../props/ong-dia-mask";
import { type Kit, type TailorView } from "../../types";

export const mask =
  ({ dir, small }: TailorView) =>
  (k: Kit) => {
    if (dir === "up")
      return (
        maskBehind(k, [100, 53], 0, 0.86) +
        k.form(
          "M58.6 77Q100 62 141.4 77L142.4 84.4Q100 69.4 57.6 84.4Z",
          k.linear(
            "band",
            [58, 70, 142, 76],
            [
              [0, "#ff6a55"],
              [0.4, RIBBON_RED],
              [1, "#8f1717"],
            ],
          ),
          "",
        ) +
        ribbonBow([100, 74], 1.05)
      );
    if (dir === "left")
      return (
        k.form(
          "M72 58Q104 56 138 82L139 89Q104 64 72 65Z",
          k.linear(
            "band",
            [72, 58, 138, 84],
            [
              [0, "#ff6a55"],
              [0.4, RIBBON_RED],
              [1, "#8f1717"],
            ],
          ),
          "",
        ) + maskAt(k, [76, 56], { turn: -20, narrow: 0.74, size: 0.86, small })
      );
    return (
      k.form(
        "M61.6 73.4Q100 55 138.4 73.4L140 80.4Q100 62 60 80.4Z",
        k.linear(
          "band",
          [60, 66, 140, 74],
          [
            [0, "#ff6a55"],
            [0.4, RIBBON_RED],
            [1, "#8f1717"],
          ],
        ),
        "",
      ) + maskAt(k, [100, 55], { size: 0.86, small })
    );
  };
