import type { RaidBossId } from "../../../../packages/shared/src/raid-roster";
import type { BossCast } from "../boss-performance";
import { diveLands } from "../boss-skills/lumiwick/dive";
import { LANTERN } from "../boss-skills/lumiwick/palette";
import { STORM } from "../boss-skills/storm-twins/palette";
import type { Flash } from "./move-light";
import type { LightSource } from "./tones";

/**
 * The light of a boss's attacks: only where one has struck. A wind-up gives
 * none, so that light never says "danger here", and nor does what stays and
 * still hurts. An attack where light is part of the rules (Inkpurr's
 * moonlight, Prismell's relay, Lumiwick's braziers) is never listed: a pool
 * there would read as a safe place. Nor is one whose light can't be seen on its
 * floor at real speed: see scripts/skill-light/README.md, "Bosses".
 */
export interface StrikeLight {
  source: LightSource;
  /** The boss's own, or each body's where it has two. */
  colors: readonly number[];
  /** Its pool a share of the circle it strikes. No share: the strike breaks
   * the floor, and the light comes up through its cracks (`seamLight`). */
  strike: Pick<Flash, "share" | "ms" | "power" | "runs">;
  /** Its size on Low, a share of that: where the attack's own pictures leave
   * less room in Low's budget (boss-effect-limits.ts). */
  onLow?: number;
  /** The circle it strikes and how long after its cast (s), where that isn't
   * the cast's own circle at once. */
  lands?: (cast: BossCast) => Landed;
}
export interface Landed {
  x: number;
  y: number;
  radius: number;
  after: number;
}
/** How far the light of the wax that Lumiwick's dive splashes up reaches (px):
 * well past the lantern itself, which comes down on top of it. */
const CROWN = 170;
/** The hot seams a slam opens. */
const SEAMS = 0xffa040;

export const BOSS_LIGHTS: Partial<
  Record<RaidBossId, Partial<Record<BossCast["kind"], StrikeLight>>>
> = {
  grumblecrag: {
    slam: {
      source: "molten",
      colors: [SEAMS],
      // Out soon: dark cracks say the floor is safe again.
      strike: { ms: 500, power: 1.2 },
    },
  },
  emberwing: {
    "dive-bomb": {
      source: "coals",
      colors: [LANTERN.flame[1]],
      strike: { share: 1, ms: 760, power: 1.5, runs: true },
      onLow: 0.75,
      lands: (c) => ({ x: c.tx, y: c.ty, radius: CROWN, after: diveLands(c) }),
    },
  },
  "storm-twins": {
    "chain-lightning": {
      source: "lightning",
      colors: [STORM.gold[2], STORM.blue[2]],
      strike: { share: 0.8, ms: 700, power: 0.8, runs: true },
      onLow: 0.6,
    },
    thunderclap: {
      source: "lightning",
      colors: [STORM.gold[2], STORM.blue[2]],
      strike: { share: 0.95, ms: 760, power: 0.85, runs: true },
    },
  },
};
