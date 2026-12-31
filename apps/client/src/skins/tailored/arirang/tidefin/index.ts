import { trousersOf } from "../../trousers";
import type { TailoredCostume } from "../../types";
import { arms } from "./arms";
import { SUIT } from "./cloth";
import { headCloth } from "./head-cloth";
import { clothes } from "./suit";

/**
 * Tidefin "Haenyeo": a sea diver of Jeju in the old cotton suit and a white
 * head cloth, goggles pushed up, holding its orange float with the net.
 */
export const TIDEFIN: TailoredCostume = {
  overTail: { hem: [157.4, 162.6], longer: 4 },
  ownRight: true,
  dress: (view) => ({
    ...arms(view),
    ...trousersOf(view.dir, SUIT, true),
    body: { over: clothes(view) },
    head: { over: headCloth(view.dir) },
  }),
};
