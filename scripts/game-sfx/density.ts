/**
 * How many sounds a fight plays, and which: a minute of a real 2v2 or raid
 * in the simulation (Hard bots), through the client's own rules for what
 * sounds (battle-sounds.ts, raid-boss-motion.ts) with each sound's own gap.
 * The cap on voices is not applied: this is what asks to be heard.
 *
 *   npx tsx scripts/game-sfx/density.ts [teams|<raid boss id>]... [seconds=60]
 */
import {
  CHARACTERS,
  unpackSnapshot,
  packSnapshot,
  type GameEvent,
  type Snapshot,
} from "../../packages/shared/src/index";
import { eventSound } from "../../apps/client/src/battle-sounds";
import { RaidBossMotion } from "../../apps/client/src/raid-boss-motion";
import { buildBattle, type Battle } from "../app-store/preview/battle-sim";

const args = process.argv.slice(2);
const seconds = Number(args.find((a) => /^\d+$/.test(a)) ?? 60);
const fights = args.filter((a) => !/^\d+$/.test(a));
const FIGHTERS: [string, string][] = [
  ["a", "pyranda"],
  ["b", "voltkit"],
  ["c", "mossloth"],
  ["d", "wombolder"],
];
const RAID_GAPS: Record<string, number> = { chip: 0.12, core: 0.12, step: 0.2 };

/** Whose sound, and what: the table's rows. */
function nameOf(e: GameEvent) {
  const mine = e.owner === "me" ? "your" : "others'";
  if (e.kind === "hit") {
    const who =
      e.target === "me"
        ? "hit taken"
        : e.source === "me"
          ? "hit dealt"
          : "others' hit";
    const what = e.ko
      ? " KO"
      : e.miss
        ? " miss"
        : (e.value ?? 0) < 4
          ? " tick"
          : "";
    return who + what;
  }
  if (e.kind === "cast" || e.kind === "beam")
    return `${mine} ${Object.values(CHARACTERS).some((c) => c.basic.id === e.abilityId) ? "basic" : "skill"}`;
  return `${mine} ${e.kind}${e.kind === "hazard" ? ` ${e.abilityId}` : ""}`;
}
for (const fight of fights.length ? fights : ["teams", "grumblecrag"]) {
  const battle: Battle =
    fight === "teams"
      ? {
          kind: "pvp",
          mode: "teams",
          arena: "frostbite-lake",
          fighters: FIGHTERS,
        }
      : { kind: "raid", boss: fight, fighters: FIGHTERS };
  const { arena, tick } = buildBattle(battle, 7);
  const motion = new RaidBossMotion();
  const heard = new Map<string, number>(),
    last = new Map<string, number>(),
    warnings = new Map<string, number[]>(),
    seen = new Set<number>();
  let event = 0,
    played = 0;
  const bins = new Map<number, number>();
  const count = (name: string, key: string, gap: number, t: number) => {
    if (t - (last.get(key) ?? -10) < gap) return;
    last.set(key, t);
    heard.set(name, (heard.get(name) ?? 0) + 1);
    played++;
    bins.set(Math.floor(t), (bins.get(Math.floor(t)) ?? 0) + 1);
  };
  for (let i = 0; i < seconds * 30 && arena.phase === "playing"; i++) {
    tick();
    const s = unpackSnapshot(
      JSON.parse(JSON.stringify(packSnapshot(arena.snapshot()))),
    ) as Snapshot;
    const me = s.players.find((p) => p.id === "me")!;
    const t = i / 30;
    for (const e of s.events) {
      if (e.id <= event) continue;
      event = e.id;
      const call = eventSound(e, { me: "me", x: me.x, y: me.y });
      if (call) count(nameOf(e), call.key, call.gap, t);
      else
        heard.set(
          `(silent) ${e.kind}`,
          (heard.get(`(silent) ${e.kind}`) ?? 0) + 1,
        );
    }
    for (const w of s.raid?.warnings ?? [])
      if (!seen.has(w.id)) {
        seen.add(w.id);
        warnings.set(w.kind, [...(warnings.get(w.kind) ?? []), w.at - s.time]);
      }
    if (s.raid)
      for (const cue of motion.sample(s, t)?.cues ?? [])
        count(`raid ${cue}`, `raid ${cue}`, RAID_GAPS[cue] ?? 0.5, t);
  }
  const each = [...bins.values()].sort((a, b) => a - b);
  console.log(
    `\n${fight}: ${played} sounds; a second's median ${each[Math.floor(each.length / 2)]}, most ${each.at(-1)} (${each.length} s of fight)`,
  );
  for (const [name, n] of [...heard].sort((a, b) => b[1] - a[1]))
    console.log(`  ${String(n).padStart(4)}  ${name}`);
  for (const [kind, leads] of warnings)
    console.log(
      `  warning ${kind}: ${leads.length}, ${Math.min(...leads).toFixed(2)}–${Math.max(...leads).toFixed(2)} s ahead`,
    );
}
