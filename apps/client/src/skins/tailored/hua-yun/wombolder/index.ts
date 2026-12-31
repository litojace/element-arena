import type { TailoredCostume } from "../../types";
import { trousersOf } from "../../trousers";
import { arms } from "./arms";
import { WHITE } from "./cloth";
import { coat } from "./coat";
import { headscarf } from "./headscarf";

/**
 * Wombolder "Cuju": a player of the Song dynasty's football, one front of its
 * magenta coat tucked up in the belt, a black headscarf with two tails, the
 * stitched leather ball on its paw.
 */
export const WOMBOLDER: TailoredCostume = {
  dress: (view) => ({
    ...arms(view),
    ...trousersOf(view.dir, WHITE),
    body: { over: coat(view.dir) },
    head: { over: headscarf(view.dir) },
  }),
};
