import { dot, line, smooth } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import type { Drape } from "../../drape";
import { twistedCord } from "../../edging";
import type { Kit } from "../../types";
import { crossedJacket } from "../crossed-jacket";
import { LONG } from "../middle-jacket";
import { INK, JADE, MOSS, OCHRE, PINE, SHADE, WHITE } from "./cloth";

/**
 * A scholar at home: a wide robe to the feet with a broad dark binding, crossed
 * left over right and tied with a cord, a piece of jade hanging from it.
 */
const TIED: Record<RedesignView, number> = { down: 0.2, left: -0.3, up: 0 };
const cord = (k: Kit, on: Drape, dir: RedesignView) => {
  const round = twistedCord(
    on.along(143, -1, 1),
    4.4,
    [OCHRE.light, OCHRE.deep, INK],
    17,
  );
  if (dir === "up") return round;
  const { x, y } = on.spot(TIED[dir], 143),
    ends = `M${x} ${y}Q${x - 3} ${y + 8} ${x - 3} ${y + 15}M${x + 1} ${y}Q${x + 4.4} ${y + 6} ${x + 4.4} ${y + 9}`;
  return (
    round +
    line(ends, INK, 3.8) +
    line(ends, OCHRE.base, 2) +
    line(
      `M${x - 4.4} ${y + 15}v4M${x - 3} ${y + 15}v4.6M${x - 1.6} ${y + 15}v4`,
      OCHRE.deep,
      1.2,
    ) +
    dot(x + 4.4, y + 12.4, 4.6, 4.6, INK) +
    dot(x + 4.4, y + 12.4, 3.4, 3.4, JADE) +
    dot(x + 4.4, y + 12.4, 1.3, 1.3, INK) +
    k.form(
      `M${x - 4.4} ${y - 3}Q${x} ${y - 5} ${x + 4.4} ${y - 3}Q${x + 5.6} ${y} ${x + 4.4} ${y + 3}Q${x} ${y + 5} ${x - 4.4} ${y + 3}Q${x - 5.6} ${y} ${x - 4.4} ${y - 3}Z`,
      OCHRE.base,
      line(
        `M${x - 1} ${y - 4}Q${x + 1} ${y} ${x - 1} ${y + 4}`,
        OCHRE.deep,
        1.1,
      ),
    )
  );
};
export const robe = crossedJacket({
  cloth: MOSS,
  collar: PINE,
  neck: WHITE.base,
  ink: INK,
  cut: LONG,
  foot: 166,
  shade: SHADE,
  worked: (lineAt) => line(lineAt(0.86), WHITE.base, 1.2),
  worn: (_, on, dir) => {
    const foot = on.level(164.4);
    // The over front's edge, from under the cord to the hem.
    const edge =
      dir === "up"
        ? ""
        : smooth(on.down(dir === "left" ? -0.6 : -0.3, 145, 168), false);
    return (
      line(foot + edge, PINE.deep, 6.4) +
      line(foot + edge, PINE.base, 5) +
      line(on.level(161.2), PINE.light, 0.9, 0.7)
    );
  },
  over: cord,
});
