import { line } from "../../../../champion-redesign/kit";
import type { TailoredLayers, TailorView } from "../../types";
import { wraithCrook } from "../../wraith";
import { gourdLantern } from "../props/gourd-lantern";
import { INK, WOOD } from "./cloth";

/** The goblin fire in its gourd, on its own crook in its own lamp's place. */
export const lantern = ({ dir }: TailorView): TailoredLayers => {
  const crook = wraithCrook(dir);
  return {
    tail: {
      keep: "",
      over: (k) =>
        line(crook, INK, 7.4) +
        line(crook, WOOD.base, 4.2) +
        line("M155 124Q159 101 169 95", WOOD.lit, 1.6) +
        gourdLantern(k, { from: [179, 99], ink: INK, back: dir === "up" }),
    },
  };
};
