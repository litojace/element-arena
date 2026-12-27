/**
 * What a round was like, tick by tick, in few numbers (cast.ts writes it,
 * choose.ts reads it): where everybody stood, their health, the ultimates
 * and the knockouts.
 */
import { CHARACTERS, ULT_SLOT } from "../../../packages/shared/src/index";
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
    };
  }

  add(arena: Arena) {
    const { hp, at, ults, kos } = this.log;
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
    hp.push(now);
    at.push(arena.players.map((p) => [Math.round(p.x), Math.round(p.y)]));
  }

  done(arena: Arena): LoggedRound {
    return { ...this.log, winner: arena.winnerTeam ?? null };
  }
}
