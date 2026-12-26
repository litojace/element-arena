import { trousersOf } from "../../trousers";
import type { TailoredCostume } from "../../types";
import { armor } from "./armor";
import { arms } from "./arms";
import { CLAY } from "./cloth";
import { topknot } from "./topknot";

/**
 * Terradon "Bingmayong": a soldier of the clay army in armor of small plates
 * over a padded robe, traces of paint on both, his topknot to one side and a
 * little clay horse on his palm.
 */
export const TERRADON: TailoredCostume = {
  dress: (view) => ({
    ...arms(view),
    ...trousersOf(view.dir, CLAY),
    body: { over: armor(view.dir) },
    head: { over: topknot(view.dir) },
  }),
};
