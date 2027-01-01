import { group } from "../../../../champion-redesign/kit";
import { slungProp } from "../../../modern-designs";
import { foldedSleeves } from "../../folded-sleeves";
import { holding } from "../../holding";
import { hugged } from "../../hugged";
import type { Kit, TailoredCostume } from "../../types";
import { boots, robotSleeve } from "../props/limbs";
import { HEAT_SHIELD, mechanicBody } from "./boosters";
import { CREAM, RUST } from "./cloth";
import { engineBell } from "./engine-bell";
import { noseCone } from "./nose-cone";

const sleeves = foldedSleeves({
  cut: robotSleeve(RUST),
  wrist: 0.64,
  span: [70, 122, 132, 148],
  shade: [112, 130],
});
const bell = (place: string) => (k: Kit) =>
  slungProp("engine-bell", group(engineBell(k), place));
const BELL = {
  down: bell("translate(100 142)"),
  left: bell("translate(76 142) rotate(-6) scale(.88 .94)"),
};

/**
 * Pyranda "Afterburner": a rocket's mechanic under its own nose cone, warming
 * its paws on a small engine bell.
 */
export const PYRANDA: TailoredCostume = {
  overTail: HEAT_SHIELD,
  whole: true,
  // The bell is what it hugs, in place of its chestnut.
  heldOff: true,
  earThrough: false,
  dress: (view) => {
    const { dir } = view;
    return {
      ...boots(dir, CREAM),
      ...holding(sleeves(view), hugged(view, BELL)),
      body: {
        over: (k) => mechanicBody(k, dir),
      },
      flame: { keep: "", over: (k) => noseCone(k, dir) },
    };
  },
};
