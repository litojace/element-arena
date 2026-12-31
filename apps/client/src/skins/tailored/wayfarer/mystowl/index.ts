import { line } from "../../../../champion-redesign/kit";
import type { TailoredCostume } from "../../types";
import { wingCaps } from "../../wing-caps";
import { hipSatchel } from "../kit/at-the-hip";
import { cape, type Cape } from "../kit/cape";
import { MOSS, MOSS_DARK } from "../kit/cloth";
import { neckerchief } from "../kit/neckerchief";
import { rolledMap } from "./rolled-map";

const INK = "#4f2916";
const CAPE: Cape = {
  ink: INK,
  cut: { hem: 133, front: 38, side: [31, 35], parted: 4 },
};
const CAPS = {
  cloth: MOSS,
  ink: INK,
  shade: [110, 126],
  edged: (hem: string) =>
    line(hem, MOSS.deep, 10, 0.4) + line(hem, MOSS_DARK.base, 7.4),
} as const;

/**
 * Mystowl "Dusk Cartographer": it draws the paths before it is too dark to see
 * them, the last map rolled up in its satchel.
 */
export const MYSTOWL: TailoredCostume = {
  dress: ({ dir }) => ({
    wings: { over: wingCaps(dir, CAPS) },
    body: {
      over: (k) =>
        hipSatchel(k, dir, {
          ink: INK,
          size: 0.86,
          by: dir === "down" ? [-16, 1] : dir === "left" ? [-24, 1] : [-14, 1],
          inside: rolledMap,
        }) +
        cape(k, dir, CAPE) +
        neckerchief(k, dir, INK),
    },
  }),
};
