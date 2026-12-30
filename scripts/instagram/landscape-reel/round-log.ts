/**
 * What a round was like, tick by tick, in few numbers (cast.ts writes it,
 * choose.ts reads it): where everybody stood, their health, the ultimates
 * and the knockouts.
 */
import {
  CHARACTERS,
  RULES,
  ULT_SLOT,
} from "../../../packages/shared/src/index";
import type { Arena } from "../../../apps/server/src/simulation";

export type LoggedRound = {
  round: number;
  /** Rounds won before it, by seat. */
  scores: number[];
  /** The match's tick its first playing tick is. */
  startTick: number;
  /** By tick, by seat: health as a share of full, and the place (world). */
  hp: number[][];
  at: [x: number, y: number][][];
  /** The tick of the round, and the seat. */
  ults: [tick: number, seat: number][];
  kos: [tick: number, seat: number][];
  /** Ticks somebody hurt had a healing zone of their own standing: were they
   * in it? */
  springs: [tick: number, seat: number, inside: boolean][];
  winner: number | null;
};

export class RoundLog {
  private readonly log: Omit<LoggedRound, "winner">;
  private readonly full: number[];
  private last: number;
  constructor(arena: Arena, startTick: number) {
    this.full = arena.players.map((p) => p.hp);
    this.last = arena.serial;
    this.log = {
      round: arena.round,
      scores: [...arena.teamScores],
      startTick,
      hp: [],
      at: [],
      ults: [],
      kos: [],
      springs: [],
    };
  }

  add(arena: Arena) {
    const { hp, at, ults, kos, springs } = this.log;
    const tick = hp.length;
    for (const e of arena.events) {
      if (e.id <= this.last) continue;
      if (e.kind !== "cast") continue;
      const seat = arena.players.findIndex((p) => p.id === e.owner);
      const kit =
        arena.players[seat] && CHARACTERS[arena.players[seat].character];
      if (kit && e.abilityId === kit.skills[ULT_SLOT].id)
        ults.push([tick, seat]);
    }
    this.last = arena.serial;
    const now = arena.players.map((p, i) =>
      p.out || p.hp <= 0 ? 0 : +(p.hp / this.full[i]).toFixed(3),
    );
    now.forEach((share, i) => {
      if (!share && !kos.some(([, seat]) => seat === i)) kos.push([tick, i]);
    });
    for (const z of arena.zones) {
      const seat = arena.players.findIndex((p) => p.id === z.owner);
      if (!z.ability.heal || !now[seat] || now[seat] >= 1) continue;
      const { x, y } = arena.players[seat];
      const inside = Math.hypot(z.x - x, z.y - y) < z.radius + RULES.radius;
      springs.push([tick, seat, inside]);
    }
    hp.push(now);
    at.push(arena.players.map((p) => [Math.round(p.x), Math.round(p.y)]));
  }

  done(arena: Arena): LoggedRound {
    return { ...this.log, winner: arena.winnerTeam ?? null };
  }
}
