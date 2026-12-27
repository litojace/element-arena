import type { TailoredCostume } from "../../types";
import { apron } from "./apron";
import { headband } from "./headband";

/**
 * Astrabun "Mochi Maker": a red work apron and a twisted headband. The mallet
 * that pounds the rice is its own.
 */
export const ASTRABUN: TailoredCostume = {
  ownCrest: true,
  bareArms: true,
  dress: ({ dir }) => ({
    body: { over: (k) => apron(k, dir) },
    head: { over: (k) => headband(k, dir) },
  }),
};
