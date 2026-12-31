import { line } from "../../../../champion-redesign/kit";
import { winkingLantern } from "../../props/winking-lantern";
import type { TailoredLayers, TailorView } from "../../types";
import { wraithCrook } from "../../wraith";
import { INK, WOOD } from "./cloth";

/** The winking lantern on its own crook, in its own lamp's place. */
export const lantern = ({ dir }: TailorView): TailoredLayers => {
  const crook = wraithCrook(dir);
  return {
    tail: {
      keep: "",
      over: (k) =>
        line(crook, INK, 7.4) +
        line(crook, WOOD.base, 4.2) +
        line("M155 124Q159 101 169 95", WOOD.lit, 1.6) +
        winkingLantern(k, {
          from: [179, 99],
          size: 1,
          ink: INK,
          back: dir === "up",
        }),
    },
  };
};
