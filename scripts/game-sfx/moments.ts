/**
 * When the sounds that must be heard are asked for in a dump (scenes.ts), for
 * compare.py to measure how far each stands out:
 *
 *   npx tsx scripts/game-sfx/moments.ts <dump.json> <out.json>
 *
 * A warning is timed twice: as the raid gives it (when today's roar plays)
 * and as the new sound starts, which may wait so it ends on the blow.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { RULES, unpackSnapshot } from "../../packages/shared/src/index";
import type { GameEvent } from "../../packages/shared/src/index";
import type { RaidAttack, RaidBossId } from "../../packages/shared/src/raid";
import { RaidTracker } from "../../apps/client/src/game-audio/raid-tracker";

const ME = "me";
/** A burn's ticks are not hits. */
const TICK = 3;
/** The next one of its kind counts after this (s): before, it is the same. */
const APART = 0.3;

const [dumpFile, out] = process.argv.slice(2);
if (!out) throw new Error("moments.ts <dump.json> <out.json>");
const { snaps, round } = JSON.parse(readFileSync(dumpFile, "utf8"));

/** How long before its blow each attack's new warning can start (s). */
async function reaches(boss?: RaidBossId) {
  // The sheets import their recordings, which Vite serves: here, their names.
  registerHooks({
    load: (url, context, next) =>
      url.endsWith(".m4a")
        ? {
            format: "commonjs",
            source: `module.exports = ${JSON.stringify(url)}`,
            shortCircuit: true,
          }
        : next(url, context),
  });
  const { BOSS_SOUNDS } =
    await import("../../apps/client/src/game-audio/bosses");
  const { longestWarning } =
    await import("../../apps/client/src/game-audio/game-audio");
  return (attack: RaidAttack) => {
    const warning = boss && BOSS_SOUNDS[boss]?.attacks[attack]?.warning;
    return warning ? longestWarning(boss, warning.clips) : 0;
  };
}

const given = new RaidTracker(() => Infinity),
  sounded = new RaidTracker(await reaches(round.boss));
const seen = new Set<number>();
const times = {
  warning: { today: [] as number[], new: [] as number[] },
  taken: [] as number[],
  dealt: [] as number[],
};
const note = (list: number[], at: number) => {
  if (!list.length || at - list[list.length - 1] >= APART) list.push(at);
};
snaps.forEach((packed: unknown, i: number) => {
  const snapshot = unpackSnapshot(packed as never),
    at = i / RULES.tick;
  for (const cue of given.observe(snapshot))
    if (cue.what === "warning") note(times.warning.today, at);
  for (const cue of sounded.observe(snapshot))
    if (cue.what === "warning") note(times.warning.new, at);
  for (const e of (snapshot.events ?? []) as GameEvent[]) {
    if (seen.has(e.id)) continue;
    seen.add(e.id);
    if (e.kind !== "hit" || (e.value ?? 0) < TICK) continue;
    if (e.target === ME) note(times.taken, at);
    else if (e.source === ME) note(times.dealt, at);
  }
});
writeFileSync(
  out,
  JSON.stringify({
    today: {
      warning: times.warning.today,
      taken: times.taken,
      dealt: times.dealt,
    },
    new: { warning: times.warning.new, taken: times.taken, dealt: times.dealt },
  }),
);
console.log(
  out,
  `${times.warning.new.length} warnings, ${times.taken.length} hits on you, ${times.dealt.length} yours`,
);
