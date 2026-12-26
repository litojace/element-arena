import type { TailoredCostume } from "../../types";
import { wingCaps } from "../../wing-caps";
import { headdress, tufts } from "./headdress";
import { robe, SLEEVES } from "./robe";

/**
 * Mystowl "Jingju": a heroine of the Peking opera in a crimson robe with a
 * cloud collar and white water sleeves, pom-poms and pheasant plumes on its
 * headdress.
 */
export const MYSTOWL: TailoredCostume = {
  headdress: true,
  dress: ({ dir }) => ({
    wings: { over: wingCaps(dir, SLEEVES) },
    body: { over: robe(dir) },
    earFar: { keep: tufts(dir) },
    flame: { over: headdress(dir) },
  }),
};
