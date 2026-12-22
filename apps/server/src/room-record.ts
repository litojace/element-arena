import type {
  MetaTracker,
  SnapshotDeltaEncoder,
} from "../../../packages/shared/src/index.js";
import type { BotDifficulty } from "./bot.js";
import type { RoomListingState } from "./room-lock.js";
import type { Arena } from "./simulation.js";

/*
 * What the server keeps about a room beside its `Arena` object, in one
 * record per room (docs/code-health-plan.md, step S8). These were 16
 * separate `WeakMap`s and `WeakSet`s in server.ts; each is now a field of
 * `RoomRecord`, under the table's old name, so `roomRecord(a)` shows all
 * of a room's state there at once, and room-lifetimes.ts says when each
 * field is reset (`Record<keyof RoomRecord, …>`, checked by the compiler).
 *
 * The code that used a table still does: `RoomRecords.map` and
 * `RoomRecords.set` give it the same `WeakMap`/`WeakSet` it had, reading
 * and writing that one field. A field holds a value only after it was set
 * (or added), exactly as a table held its key, and the record lives as
 * long as the room does.
 */
export interface RoomRecord {
  /** Rooms Quick Match made: "human" (two searchers) or "bot" (fallback). */
  quickRooms: "human" | "bot";
  /** A searched room's bot level, for the seats bots take. */
  fillLevels: BotDifficulty;
  /** A listed room's password hash and the players its host removed. */
  listings: RoomListingState;
  /** A room a player made for themselves: pays as any, never moves rank. */
  customRooms: true;
  /** A party's own 2v2 or Free-for-all that bots complete at Ready. */
  partyFills: true;
  /** Roulette with friends, "Just us": no bots ever take a seat. */
  noBots: true;
  /** Which account holds each seat (fighter id → account id). */
  fighterAccounts: Map<string, string>;
  /** When the first pick after matchmaking runs out (epoch ms). */
  pickClocks: number;
  /** The raid or Spire result last saved: a sentinel against saving twice. */
  raidSaves: string;
  /** How far each room's events were sent. */
  eventCursors: number;
  /** What the room's snapshots last told about its players. */
  metaTrackers: MetaTracker;
  /** The idle room's last snapshot, so an unchanged one isn't sent. */
  idleSent: { key: string; tick: number };
  /** The room's snapshot deltas: their count, encoder and who is synced. */
  deltaRooms: {
    n: number;
    encoder: SnapshotDeltaEncoder;
    synced: Set<string>;
  };
  /** A full snapshot is wanted next (a player asked to catch up). */
  fullWanted: true;
  /** The room's player details are wanted with the next snapshot. */
  metaWanted: true;
  /** A Spire climb being checked against storage (one at a time). */
  spireChecks: true;
}

/** The fields kept as a value (a `WeakMap` before). */
type ValueField = {
  [K in keyof RoomRecord]: RoomRecord[K] extends true ? never : K;
}[keyof RoomRecord];
/** The fields kept as present or not (a `WeakSet` before). */
type FlagField = {
  [K in keyof RoomRecord]: RoomRecord[K] extends true ? K : never;
}[keyof RoomRecord];

export class RoomRecords {
  private readonly records = new WeakMap<Arena, Partial<RoomRecord>>();

  /** The room's record, empty until something is kept about the room. */
  of(arena: Arena): Readonly<Partial<RoomRecord>> {
    return this.records.get(arena) ?? {};
  }

  private writable(arena: Arena): Partial<RoomRecord> {
    let record = this.records.get(arena);
    if (!record) this.records.set(arena, (record = {}));
    return record;
  }

  /** One value field, used as the `WeakMap` it was. */
  map<K extends ValueField, A extends Arena = Arena>(
    field: K,
  ): WeakMap<A, RoomRecord[K]> {
    const records = this.records;
    const writable = (a: A) => this.writable(a);
    const view: WeakMap<A, RoomRecord[K]> = {
      get: (a) => records.get(a)?.[field] as RoomRecord[K] | undefined,
      has: (a) => {
        const record = records.get(a);
        return !!record && field in record;
      },
      set: (a, value) => {
        writable(a)[field] = value;
        return view;
      },
      delete: (a) => {
        const record = records.get(a);
        if (!record || !(field in record)) return false;
        delete record[field];
        return true;
      },
      [Symbol.toStringTag]: "WeakMap",
    };
    return view;
  }

  /** One flag field, used as the `WeakSet` it was. */
  set<K extends FlagField, A extends Arena = Arena>(field: K): WeakSet<A> {
    const records = this.records;
    const writable = (a: A) => this.writable(a);
    const view: WeakSet<A> = {
      has: (a) => records.get(a)?.[field] === true,
      add: (a) => {
        (writable(a) as Record<FlagField, true>)[field] = true;
        return view;
      },
      delete: (a) => {
        const record = records.get(a);
        if (record?.[field] !== true) return false;
        delete record[field];
        return true;
      },
      [Symbol.toStringTag]: "WeakSet",
    };
    return view;
  }
}
