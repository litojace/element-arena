import { plate, rivets, rune } from "../../armor/steel";
import { COVERT, halcyraWings, HUNG, type Seen } from "../../halcyra-wings";
import type { Kit, TailorView } from "../../types";
import { blade, DUSK } from "./steel";

/**
 * Its wings, each feather a blade: the long ones ground thin so that they pass
 * through the air without a sound, a plate over the shoulder they hang from.
 */
const wing = (k: Kit, name: string, seen: Seen, stage: number) => {
  const {
      joint: [x, y],
      turns,
      long,
    } = HUNG[seen],
    reach = long + (stage - 1) * 3;
  return (
    // The outer blades first: each lies under the one nearer the body.
    [...turns]
      .reverse()
      .slice(stage > 1 ? 0 : 1)
      .map((turn, i, all) =>
        blade(
          k,
          `${name}${i}`,
          {
            at: [x, y],
            turn,
            long: reach - Math.abs(i - (all.length - 1) / 2) * 3,
            half: 6.8,
          },
          i % 2 === 0,
        ),
      )
      .join("") +
    plate(k, `${name}c`, COVERT[seen], DUSK, {
      span: [x - 12, 112, x + 20, 142],
      rim: 1.4,
    }) +
    rune(DUSK, `M${x - 5} 121Q${x + 8} 119 ${x + 15} 130`, 1.3) +
    rivets(DUSK, [[x - 6, 127]], 1.4)
  );
};
export const wings = (view: TailorView) =>
  halcyraWings(view, (k, name, seen) => wing(k, name, seen, view.stage));
