import { group, line, path, type Pt } from "../../../champion-redesign/kit";
import { fabric } from "../fabric";
import { fading } from "../folds";
import type { Kit } from "../types";
import { yuzu } from "./yuzu";

/**
 * A bath pail (oke): staves of pale wood held by two copper hoops, warm water
 * and two yuzu in it. Drawn round the middle of its mouth, (0, 0).
 */
const WOOD = fabric("cotton", "#d9a866", { light: "#ffe3ad", deep: "#8a5a2a" });
const SIDE = "M-17 0Q0 6.6 17 0L14.6 16.4Q0 22 -14.6 16.4Z",
  MOUTH = { rx: 17, ry: 5 };
const hoop = (y: number, half: number) => {
  const d = `M${-half} ${y}Q0 ${y + 6} ${half} ${y}`;
  return (
    line(d, "#7c3a1c", 3.6) +
    line(d, "#d98044", 2.2) +
    line(d, "#ffcf9c", 0.8, 0.9)
  );
};
/** Steam, thin and only just there. */
const steam = (k: Kit) =>
  ["M-8 -6Q-11 -11 -7.4 -15T-9 -23", "M9 -7Q6 -12 9.6 -16T8 -24"]
    .map((d, i) =>
      line(
        d,
        k.linear(
          `steam${i}`,
          [0, -24, 0, -5],
          [
            [0, "#ffffff", 0],
            [0.5, "#ffffff", 0.8],
            [1, "#ffffff", 0],
          ],
        ),
        2,
      ),
    )
    .join("");
export const bathPail = (
  k: Kit,
  { at, size = 1, ink }: { at: Pt; size?: number; ink: string },
) =>
  group(
    path(
      `M${-MOUTH.rx} 0A${MOUTH.rx} ${MOUTH.ry} 0 0 1 ${MOUTH.rx} 0A${MOUTH.rx} ${MOUTH.ry} 0 0 1 ${-MOUTH.rx} 0Z`,
      "#8fd8de",
      ` stroke="${ink}" stroke-width="2"`,
    ) +
      yuzu(k, "yuzua", { at: [-5.4, -2.4], size: 0.62, ink }) +
      yuzu(k, "yuzub", { at: [6.4, -1.6], size: 0.56, ink }) +
      k.form(
        SIDE,
        k.linear(
          "pail",
          [-16, 6, 16, 12],
          [
            [0, WOOD.base],
            [0.32, WOOD.light],
            [0.62, WOOD.base],
            [1, WOOD.deep],
          ],
        ),
        line(
          "M-11.6 3L-10 20M-5.8 4L-5 21M0 4V21M5.8 4L5 21M11.6 3L10 20",
          WOOD.deep,
          1.1,
          0.75,
        ) +
          hoop(4.6, 17) +
          hoop(12, 15.6) +
          fading(
            k,
            "pailside",
            [
              [15, 0],
              [13, 10],
              [12, 20],
            ],
            8,
            WOOD.deep,
            0.45,
            true,
          ),
      ) +
      // The rim's own thickness catches the light.
      line("M-16 0.6Q0 6.8 16 0.6", "#fff0cf", 1.4, 0.95) +
      steam(k),
    `translate(${at.join(" ")}) scale(${size})`,
  );
