import { dot, group, line, path } from "../../../../champion-redesign/kit";
import type { Kit } from "../../types";
import { CHROME, INK } from "../props/paint";
import { softLight } from "../../neon-campus/props/soft-light";
import { LILAC, PHOSPHOR, VIOLET } from "./cloth";

/** The little screen where its lantern hangs: somebody looks out of it too. */
export const screen = (k: Kit) =>
  group(
    softLight(k, [0, 20, 27], PHOSPHOR) +
      line("M0 -3V7", INK, 4.6) +
      line("M0 -3V7", CHROME.base, 2.4) +
      path(
        "M-13 6Q0 3.4 13 6Q16 6.4 16 9.4V31Q16 34 13 34.4Q0 36.6 -13 34.4Q-16 34 -16 31V9.4Q-16 6.4 -13 6Z",
        VIOLET.base,
        "",
      ) +
      line("M-13 9Q0 6.6 13 9", VIOLET.edge, 1.6, 0.9) +
      path(
        "M-10 10.4Q0 8.8 10 10.4Q11.6 10.6 11.6 12.4V25Q11.6 26.8 10 27Q0 28.4 -10 27Q-11.6 26.8 -11.6 25V12.4Q-11.6 10.6 -10 10.4Z",
        k.radial(
          "tube",
          [0, 18, 15],
          [
            [0, "#1f6a4a"],
            [1, "#0b2a26"],
          ],
        ),
        ' stroke-width="1.8"',
      ) +
      dot(-4.4, 17.4, 2.3, 3, PHOSPHOR) +
      dot(4.4, 17.4, 2.3, 3, PHOSPHOR) +
      line("M-2.6 22.6Q0 24.6 2.6 22.6", PHOSPHOR, 1.6) +
      line("M-9 13.4Q-6.6 12 -4 11.8", "#ffffff", 1.2, 0.7) +
      dot(-9, 31, 1.5, 1.3, LILAC.base) +
      dot(-4.6, 31.4, 1.5, 1.3, LILAC.base) +
      line("M2 31.6H9.6", INK, 1.6),
    "translate(179 98)",
  );
