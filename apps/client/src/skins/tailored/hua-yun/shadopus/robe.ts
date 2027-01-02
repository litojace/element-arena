import { line } from "../../../../champion-redesign/kit";
import { hem } from "../../folds";
import { CUT, ROUND } from "../../wa-no-kokoro/shadopus/jacket";
import { crossedJacket } from "../crossed-jacket";
import { sash } from "../sash";
import { INK, LINEN, NIGHT, SHADE } from "./cloth";

/** A plain robe crossed left over right, cut short over eight busy arms. */
export const robe = crossedJacket({
  cloth: NIGHT,
  collar: LINEN,
  neck: LINEN.light,
  ink: INK,
  cut: { cut: CUT, on: ROUND },
  foot: 159,
  shade: SHADE,
  worked: (lineAt) => line(lineAt(0.3), NIGHT.base, 1.1),
  worn: (_, on) => hem(on.level(157.4), NIGHT, LINEN.base, "#ffffff", 1.8),
  over: (k, on, dir) =>
    sash(k, on, dir, {
      cloth: LINEN,
      from: 137,
      to: 145,
      tip: LINEN.deep,
      behind: 0.45,
    }),
});
