import type { RaidBossId } from "../../../../packages/shared/src/raid-roster";
import type { BossCast } from "../boss-performance";
import { STORM } from "../boss-skills/storm-twins/palette";
import type { Flash } from "./move-light";
import type { LightSource } from "./tones";

/**
 * The light of a boss's attacks: only where one has struck. A wind-up gives
 * none, so that light never says "danger here", and nor does what stays and
 * still hurts. An attack where light is part of the rules (Inkpurr's
 * moonlight, Prismell's relay, Lumiwick's braziers) is never listed: a pool
 * there would read as a safe place.
 */
export interface StrikeLight {
  source: LightSource;
  /** The boss's own, or each body's where it has two. */
  colors: readonly number[];
  /** Its size a share of the circle it strikes. */
  strike: Required<Pick<Flash, "share">> & Pick<Flash, "ms" | "power" | "runs">;
}
/** The hot seams a slam opens. */
const SEAMS = 0xffa040;

export const BOSS_LIGHTS: Partial<
  Record<RaidBossId, Partial<Record<BossCast["kind"], StrikeLight>>>
> = {
  grumblecrag: {
    slam: {
      source: "molten",
      colors: [SEAMS],
      strike: { share: 0.62, ms: 900, power: 1.6, runs: true },
    },
  },
  "storm-twins": {
    thunderclap: {
      source: "lightning",
      colors: [STORM.gold[2], STORM.blue[2]],
      strike: { share: 0.95, ms: 760, power: 0.85, runs: true },
    },
  },
};
