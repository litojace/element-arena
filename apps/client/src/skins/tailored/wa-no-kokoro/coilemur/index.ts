import type { TailoredCostume } from "../../types";
import { sleeves } from "./arms";
import { cap } from "./cap";
import { dress, key } from "./haori";

/**
 * Coilemur "Karakuri": a wind-up doll of old Edo in a bamboo-green haori and a
 * striped hakama, brass wheels on its cap and the key in its back.
 */
export const COILEMUR: TailoredCostume = {
  overTail: { hem: [169, 173.2] },
  ownRight: true,
  dress: (view) => ({
    ...sleeves(view),
    body: {
      ...(view.dir === "left" && { under: key(view.dir) }),
      over: dress(view),
    },
    head: { over: cap(view.dir) },
  }),
};
