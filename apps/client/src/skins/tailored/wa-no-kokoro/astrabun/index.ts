import type { TailoredCostume } from "../../types";
import { arms } from "./arms";
import { hairpin } from "./hairpin";
import { bow, robe } from "./kimono";

/**
 * Astrabun "Tsukimi Usagi": the rabbit that pounds rice in the moon, on the
 * night people come out to look up at it, in a kimono of pampas grass and with
 * a stand of white dumplings.
 */
export const ASTRABUN: TailoredCostume = {
  ownRight: true,
  dress: (view) => ({
    ...arms(view),
    body: {
      ...(view.dir === "left" && { under: bow("left") }),
      over: (k) => robe(view)(k) + (view.dir === "up" ? bow("up")(k) : ""),
    },
    head: { over: hairpin(view.dir) },
  }),
};
