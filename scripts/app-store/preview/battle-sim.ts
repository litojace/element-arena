/**
 * One preview fight as the server simulates it (README.md here): the
 * arena, every fighter played by the game's own bot at Hard, health held
 * over a floor (nobody is knocked out mid-shot, no round card covers the
 * fight), and ultimates on cue. cast.ts plays it in Node and dumps the
 * chosen fight's snapshots, which the recorder replays (battles.ts).
 */
import { Arena } from "../../../apps/server/src/simulation";
import { createRaidArena } from "../../../apps/server/src/raid-bosses";
import { createSpireArena } from "../../../apps/server/src/spire";
import { spireZoneOf, spireZoneTop } from "../../../packages/shared/src/spire";
import { BotBrain, type BotLevel } from "../../../apps/server/src/bot";
import { SteadyBrain } from "./steady-brain";
import {
  RULES,
  ULT_SLOT,
  blankInput,
} from "../../../packages/shared/src/index";

export type Battle = {
  kind: "pvp" | "raid" | "spire";
  /** pvp: duel, teams or ffa. */
  mode?: "duel" | "teams" | "ffa";
  /** pvp: the court (packages/shared ARENAS). */
  arena?: string;
  /** raid: the boss id (packages/shared/src/raid-roster.ts). */
  boss?: string;
  /** spire: the floor the party fights on (packages/shared/src/spire.ts). */
  floor?: number;
  /** [name, champion] by seat; the first is "me", whom the camera follows. */
  fighters: [string, string][];
  /** Health floor as a share of full, by seat (default 0.3). */
  floors?: number[];
  /** Who plays every seat: the game's bot at this level (default Hard). */
  level?: BotLevel;
  /** The ultimate's charge each seat starts with (default none, 0 to 100). */
  charge?: number[];
  /** teams: each seat's side, 0 or 1; every other seat if unset. */
  sides?: number[];
  /** Where each seat stands as the fight opens; the arena's own spots if unset. */
  starts?: [x: number, y: number][];
};

/**
 * A cast on cue: the seat, its skill (0 to 2, or ULT_SLOT), and whom it aims
 * at: the nearest foe, or the nearest friend.
 */
export type Cue = { seat: string; slot: number; at?: "foe" | "friend" };

export const SEATS = ["me", "p2", "p3", "p4"];

/** Where a fighter stands in a tick, for the director (director.ts). */
export type Spot = {
  id: string;
  x: number;
  y: number;
  alive: boolean;
  boss: boolean;
};

/** Every fighter's spot now. */
export function spots(a: any): Spot[] {
  return a.players.map((p: any) => ({
    id: p.id,
    x: Math.round(p.x),
    y: Math.round(p.y),
    alive: p.hp > 0 && !p.out,
    boss: !!p.raidBoss,
  }));
}

/** Damage each fighter took in the last tick, before the floor lifted it. */
export type TickDamage = Map<string, number>;

export function buildBattle(b: Battle, seed: number, serial = 0) {
  const a: any =
    b.kind === "raid"
      ? createRaidArena("RAID42", b.boss as any)
      : b.kind === "spire"
        ? createSpireArena("SPIRE42", spireZoneOf(b.floor ?? 1))
        : new Arena("PVP123", b.mode as any);
  // Carry on the event numbering, or the client skips the casts.
  a.serial = serial;
  if (b.arena) a.arenaId = b.arena;
  b.fighters.forEach(([name, champion], i) => {
    a.add(SEATS[i], name, champion);
    // The game's bot, steadied for film (steady-brain.ts).
    a.bots.set(
      SEATS[i],
      new SteadyBrain(
        new BotBrain(SEATS[i], b.level ?? "hard", seed * 1009 + i),
      ),
    );
  });
  if (b.kind === "raid") a.configure(1);
  if (b.kind === "spire") {
    // The climb starts on the floor asked for; its Echoes play themselves.
    const floor = b.floor ?? 1;
    a.configureSpire({
      startFloor: floor,
      ceiling: spireZoneTop(spireZoneOf(floor)) - 1,
    });
    a.start();
    b.fighters.forEach((_, i) => a.acknowledgeInstructions(SEATS[i]));
    for (let t = 0; t < 600 && a.phase !== "playing"; t++) a.tick();
  } else {
    a.start();
    a.phase = "playing";
    // A PvP round's clock from the top, as the game starts one; it then
    // runs down live (a raid and the Spire keep their own clocks).
    if (b.kind === "pvp") a.deadline = a.time + RULES.roundSeconds;
  }
  if (b.kind === "raid") a.raid.gilded = false;
  // The fighters the bots play (a Spire's Echoes and a raid's boss are
  // the room's own and may fall).
  const heroes: any[] = a.players.filter((p: any) => SEATS.includes(p.id));
  const full = heroes.map((p) => p.hp);
  for (const [i, h] of heroes.entries()) h.ult = b.charge?.[i] ?? h.ult;
  for (const [i, side] of (b.sides ?? []).entries()) heroes[i].team = side;
  for (const [i, [x, y]] of (b.starts ?? []).entries())
    Object.assign(heroes[i], { x, y });

  /** One tick; each cue's seat casts its skill at its nearest foe (or friend). */
  function tick(cues: Cue[] = []): TickDamage {
    // A forced cast: that seat's bot steps aside for one tick.
    const forced: [string, unknown][] = [];
    for (const { seat: id, slot, at = "foe" } of cues) {
      const p = a.players.find((q: any) => q.id === id);
      forced.push([id, a.bots.get(id)]);
      a.bots.delete(id);
      const target = a.players
        .filter(
          (q: any) =>
            q !== p && (q.team === p.team) === (at === "friend") && q.hp > 0,
        )
        .sort(
          (x: any, y: any) =>
            Math.hypot(x.x - p.x, x.y - p.y) - Math.hypot(y.x - p.x, y.y - p.y),
        )[0];
      if (slot === ULT_SLOT) p.ult = 100;
      else p.cooldowns[slot] = 0;
      a.submit(p, {
        ...blankInput(),
        seq: p.ack + 1,
        aimX: target?.x ?? p.x,
        aimY: target?.y ?? p.y,
        skill: slot,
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
    return damage;
  }
  return { arena: a, tick };
}
