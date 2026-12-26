import { line } from "../../../../champion-redesign/kit";
import { COVERT, halcyraWings, HUNG, type Seen } from "../../halcyra-wings";
import type { Kit, TailorView } from "../../types";
import { fringe } from "../../vestment/feathers";
import { goldLine, tile } from "../../vestment/porcelain";
import { WARE } from "./ware";

/** Its own wings in white ware, dipped at the tips in the color of dawn. */
const wing = (k: Kit, name: string, seen: Seen, stage: number) => {
  const { joint, turns, long } = HUNG[seen],
    x = joint[0];
  return (
    fringe(k, name, WARE, {
      joint,
      turns: [...turns].reverse().slice(stage > 1 ? 0 : 1),
      long: long + (stage - 1) * 3,
      half: 6.4,
    }) +
    tile(k, `${name}c`, COVERT[seen], WARE, {
      span: [x - 12, 112, x + 20, 142],
      colored: true,
      rim: 1.4,
      inner:
        goldLine(`M${x - 10} 125Q${x + 6} 120 ${x + 20} 131`, 1.5) +
        line(`M${x - 6} 118Q${x + 4} 114 ${x + 13} 120`, "#ffffff", 2.2, 0.85),
    })
  );
};
export const wings = (view: TailorView) =>
  halcyraWings(view, (k, name, seen) => wing(k, name, seen, view.stage));
