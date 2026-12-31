/**
 * One round of a duel as a moment finder reads it (cast-moments.ts): where
 * both stand and their health each tick, every event once, and the seedlings
 * on the ground.
 */
import type { Arena } from "../../../apps/server/src/simulation.ts";
import {
  CHARACTERS,
  RULES,
  ULT_SLOT,
  type CharacterId,
  type GameEvent,
} from "../../../packages/shared/src/index.ts";

import { holds } from "./portrait.ts";

export type Seat = 0 | 1;
export type Tick = {
  /** By seat. */
  at: { x: number; y: number }[];
  hp: number[];
  events: GameEvent[];
  /** Who has a shot in the air: an id for each shot. */
  shots: string[];
  seeds: { id: number; x: number; y: number; born: number }[];
  /** The arena's clock (s). */
  time: number;
};
export type Round = {
  round: number;
  /** The match's tick the round's play begins on. */
  startTick: number;
  ids: string[];
  picks: CharacterId[];
  full: number[];
  winner: Seat | null;
  ticks: Tick[];
};

/** What a finder found: the ticks of the round it is about, and its facts. */
export type Found = {
  /** Better films score higher. */
  score: number;
  /** Ticks into the round, by name (the plant, the swap, the knockout). */
  marks: Record<string, number>;
  facts: Record<string, number | string | number[]>;
};
export type Finder = {
  /** One of these is always in the duel, in seat 0 or 1. */
  heroes: CharacterId[];
  /** Who it may meet; any other champion when left out. */
  rivals?: CharacterId[];
  find: (round: Round) => Found | null;
};

export const seconds = (n: number) => Math.round(n * RULES.tick);
export const apart = ({ at: [a, b] }: Tick) => Math.hypot(a.x - b.x, a.y - b.y);
export const other = (seat: Seat): Seat => (seat ? 0 : 1);
export const seatOf = (round: Round, who: CharacterId) =>
  round.picks.indexOf(who) as Seat;
/** A seat's health share at a tick. */
export const share = (round: Round, tick: number, seat: Seat) =>
  round.ticks[tick].hp[seat] / round.full[seat];

/** Every event with its tick. */
export const eventsOf = (round: Round) =>
  round.ticks.flatMap((t, tick) => t.events.map((e) => ({ ...e, tick })));

/** The blow that knocked the loser out, or null (a hazard, a draw). */
export const lastBlow = (round: Round) =>
  eventsOf(round).find((e) => e.kind === "hit" && e.ko) ?? null;

/** Whether an ultimate is cast or lands between two ticks. */
export function ultBetween(round: Round, from: number, to: number, by?: Seat) {
  const seats: Seat[] = by === undefined ? [0, 1] : [by];
  return seats.some((seat) => {
    const ult = CHARACTERS[round.picks[seat]].skills[ULT_SLOT].id;
    return eventsOf(round).some(
      (e) =>
        (e.kind === "cast" || e.kind === "hit") &&
        e.abilityId === ult &&
        e.tick >= from &&
        e.tick <= to,
    );
  });
}

/** Seconds between the two ultimates cast nearest each other between two ticks;
 * null with fewer than two. */
export function ultsApart(round: Round, from: number, to: number) {
  const ults = round.picks.map((who) => CHARACTERS[who].skills[ULT_SLOT].id);
  const casts = eventsOf(round).filter(
    (e) =>
      e.kind === "cast" &&
      ults.includes(e.abilityId ?? "") &&
      e.tick >= from &&
      e.tick <= to,
  );
  const gaps = casts.slice(1).map((e, i) => e.tick - casts[i].tick);
  return gaps.length ? Math.min(...gaps) / RULES.tick : null;
}

/** World units across an upright picture of both (portrait.ts): on average
 * between two ticks. */
export function viewOf(round: Round, from: number, to: number) {
  const span = round.ticks.slice(Math.max(0, from), to + 1);
  return Math.round(
    span.reduce((sum, t) => sum + holds(t.at).wide, 0) / span.length,
  );
}

/** Points off for a picture so wide that the fighters read small. */
export const tooWide = (view: number) => Math.max(0, view - 340) / 4;

/** Records a round as it is played. */
export class Tape {
  private readonly round: Round;
  /** `seen`: the last event of before the round (the arena keeps old ones). */
  constructor(
    arena: Arena,
    startTick: number,
    picks: CharacterId[],
    private seen: number,
  ) {
    this.round = {
      round: arena.round,
      startTick,
      ids: arena.players.map((p) => p.id),
      picks,
      full: arena.players.map((p) => p.hp),
      winner: null,
      ticks: [],
    };
  }
  add(arena: Arena) {
    const events = arena.events.filter((e) => e.id > this.seen);
    this.seen = Math.max(this.seen, ...events.map((e) => e.id));
    this.round.ticks.push({
      at: arena.players.map(({ x, y }) => ({ x, y })),
      hp: arena.players.map((p) => (p.out ? 0 : Math.max(0, p.hp))),
      events: events.map((e) => ({ ...e })),
      shots: arena.projectiles.map((p) => p.owner),
      seeds: arena.zones
        .filter((z) => z.ability.kind === "seedling" && z.until > arena.time)
        .map((z) => ({ id: z.id, x: z.x, y: z.y, born: z.born ?? 0 })),
      time: arena.time,
    });
  }
  done(winner: number | null): Round {
    return { ...this.round, winner: winner as Seat | null };
  }
}
