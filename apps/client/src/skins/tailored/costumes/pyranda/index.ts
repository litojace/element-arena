import type { TailoredCostume } from "../../types";
import { gown } from "./gown";
import { headwear } from "./headwear";
import { load } from "./load";
import { sleeves } from "./sleeves";

/**
 * Pyranda "Hạt Dẻ Phố Cổ": a street seller of old Hanoi in a cream four-panel
 * gown and a black crow's-beak scarf, hot chestnuts on a carrying pole.
 */
export const PYRANDA: TailoredCostume = {
  headdress: true,
  dress(view) {
    const { body, ...rest } = load(view);
    return {
      ...headwear(view),
      ...rest,
      ...sleeves(view),
      body: {
        ...body,
        over: (k) => gown[view.dir](k) + (body?.over?.(k) ?? ""),
      },
    };
  },
};
