/**
 * One preview fight as the server simulates it (README.md here): the
 * arena, every fighter played by the game's own bot at Hard, health held
 * over a floor (nobody is knocked out mid-shot, no round card covers the
 * fight), and ultimates on cue. cast.ts plays it in Node and dumps the
 * chosen fight's snapshots, which the recorder replays (battles.ts).
 */
import { Arena } from "../../../apps/server/src/simulation";
import { createRaidArena } from "../../../apps/server/src/raid-bosses";
import { BotBrain } from "../../../apps/server/src/bot";
import { ULT_SLOT, blankInput } from "../../../packages/shared/src/index";

export type Battle = {
  kind: "pvp" | "raid";
  /** pvp: duel, teams or ffa. */
  mode?: "duel" | "teams" | "ffa";
  /** pvp: the court (packages/shared ARENAS). */
  arena?: string;
  /** raid: the boss id (packages/shared/src/raid-roster.ts). */
  boss?: string;
  /** [name, champion] by seat; the first is "me", whom the camera follows. */
  fighters: [string, string][];
  /** Health floor as a share of full, by seat (default 0.3). */
  floors?: number[];
};

export const SEATS = ["me", "p2", "p3", "p4"];

/** Damage each fighter took in the last tick, before the floor lifted it. */
export type TickDamage = Map<string, number>;

export function buildBattle(b: Battle, seed: number, serial = 0) {
  const a: any =
    b.kind === "raid"
      ? createRaidArena("RAID42", b.boss as any)
      : new Arena("PVP123", b.mode as any);
  // Carry on the event numbering, or the client skips the casts.
  a.serial = serial;
  if (b.arena) a.arenaId = b.arena;
  b.fighters.forEach(([name, champion], i) => {
    a.add(SEATS[i], name, champion);
    a.bots.set(SEATS[i], new BotBrain(SEATS[i], "hard", seed * 1009 + i));
  });
  if (b.kind === "raid") a.configure(1);
  a.start();
  a.phase = "playing";
  if (b.kind === "raid") a.raid.gilded = false;
  const heroes: any[] = a.players.filter((p: any) => !p.raidBoss);
  const full = heroes.map((p) => p.hp);

  /** One tick; `ultFor` seats cast their ultimate at the nearest foe. */
  function tick(ultFor: string[] = []): TickDamage {
    // A forced ultimate: that seat's bot steps aside for one tick.
    const forced: [string, unknown][] = [];
    for (const id of ultFor) {
      const p = a.players.find((q: any) => q.id === id);
      forced.push([id, a.bots.get(id)]);
      a.bots.delete(id);
      const foe = a.players
        .filter((q: any) => q !== p && q.team !== p.team && q.hp > 0)
        .sort(
          (x: any, y: any) =>
            Math.hypot(x.x - p.x, x.y - p.y) - Math.hypot(y.x - p.x, y.y - p.y),
        )[0];
      p.ult = 100;
      a.submit(p, {
        ...blankInput(),
        seq: p.ack + 1,
        aimX: foe?.x ?? p.x,
        aimY: foe?.y ?? p.y,
        skill: ULT_SLOT,
      });
    }
    const before = new Map(a.players.map((p: any) => [p.id, p.hp]));
    a.tick();
    for (const [id, brain] of forced) a.bots.set(id, brain);
    const damage: TickDamage = new Map();
    for (const p of a.players)
      damage.set(p.id, Math.max(0, (before.get(p.id) as number) - p.hp));
    for (const [i, h] of heroes.entries())
      h.hp = Math.max(h.hp, full[i] * (b.floors?.[i] ?? 0.3));
    if (a.deadline !== undefined) a.deadline = a.time + 84;
    return damage;
  }
  return { arena: a, tick };
}
