import type { Snapshot } from "@arena/shared";
import {
  RaidTracker,
  type RaidCue,
} from "../../apps/client/src/game-audio/raid-tracker";

/** Made-up raids, for the tests of what sounds in them. */

export const LONGEST = 1.5;
export interface Warning {
  id: number;
  kind: string;
  at: number;
  targetId?: string;
  shiftAt?: number;
}
/** A raid as its snapshots tell it; what matters to a test is set over it. */
export function raid(
  time: number,
  o: {
    warnings?: Warning[];
    boss?: object;
    raid?: object;
    me?: object;
  } = {},
) {
  return {
    time,
    phase: "playing",
    players: [
      { id: "boss", x: 800, y: 400, hp: 900, ...o.boss },
      { id: "me", x: 500, y: 400, hp: 100, ...o.me },
    ],
    raid: {
      boss: "grumblecrag",
      bossId: "boss",
      seed: 1,
      phase: 1,
      result: null,
      staggerUntil: 0,
      exposedUntil: 0,
      pillars: [],
      downed: {},
      warnings: (o.warnings ?? []).map((w) => ({ x: 1, y: 2, ...w })),
      ...o.raid,
    },
  } as unknown as Snapshot;
}
export const listen = (...snapshots: Snapshot[]) => {
  const tracker = new RaidTracker(() => LONGEST);
  return snapshots.flatMap((s) => tracker.observe(s));
};
export const said = (cues: RaidCue[]) =>
  cues.map((c) =>
    [
      c.what,
      "attack" in c ? c.attack : "prop" in c ? c.prop : "",
      "nth" in c ? c.nth : "",
    ]
      .filter((v) => v !== "")
      .join(" "),
  );
