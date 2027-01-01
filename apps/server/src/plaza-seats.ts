/**
 * Who stands in which copy of the Plaza (docs/plaza-party.md). A party is
 * always in one and the same copy: you walk in where your party is, and when
 * it doesn't fit there, or forms while its members are in different ones, it
 * goes whole to one that has room. Each copy keeps a few places that only
 * parties and friends of those inside may take.
 */
import { PLAZA, type PlazaGift } from "../../../packages/shared/src/plaza.js";
import type { Party } from "./party.js";
import type { PlazaWorld } from "./plaza.js";

/** Places in each copy a stranger can't take. */
export const PLACES_KEPT = 6;

type Roll = Pick<Party, "code" | "members">;
export interface SeatsContext {
  partyOf: (accountId: string) => Roll | undefined;
  friendsOf: (accountId: string) => Iterable<string>;
  /** `key` now stands in another copy; `left`: the gift boxes lying in the
   * one they left. */
  moved: (key: string, left: PlazaGift[]) => void;
}
interface Visit {
  key: string;
  accountId: string;
  plaza: number;
}

/** The copies as they are now, for one decision. */
class Copies {
  constructor(
    private visits: Visit[],
    private partyOf: SeatsContext["partyOf"],
    /** The party being seated: its own places aren't held against it. */
    private own?: Roll,
  ) {}
  /** Those of these accounts who are here. */
  of(accounts: Iterable<string>) {
    const wanted = new Set(accounts);
    return this.visits.filter((v) => wanted.has(v.accountId));
  }
  /** Members still to come, of the other parties with someone in `copy`. */
  private awaited(copy: number) {
    const parties = new Map<string, Roll>();
    for (const v of this.visits) {
      const party = v.plaza === copy && this.partyOf(v.accountId);
      if (party && party.code !== this.own?.code)
        parties.set(party.code, party);
    }
    const here = new Set(this.visits.map((v) => v.accountId));
    return [...parties.values()]
      .flatMap((p) => p.members)
      .filter((m) => !here.has(m.id)).length;
  }
  free(copy: number) {
    return PLAZA.capacity - this.visits.filter((v) => v.plaza === copy).length;
  }
  /** Places for a party or a friend, and for a stranger. */
  forCompany = (copy: number) => this.free(copy) - this.awaited(copy);
  forStrangers = (copy: number) =>
    this.free(copy) - Math.max(PLACES_KEPT, this.awaited(copy));
  /** The first copy with `places` by `count` (a new one has them all). */
  first(places: number, count: (copy: number) => number) {
    let copy = 1;
    while (count(copy) < places) copy++;
    return copy;
  }
}
/** The copies these visits are in, the one with most of them first. */
const copiesOf = (visits: Visit[]) => {
  const n = new Map<number, number>();
  for (const { plaza } of visits) n.set(plaza, (n.get(plaza) ?? 0) + 1);
  return [...n].sort((a, b) => b[1] - a[1] || a[0] - b[0]).map(([c]) => c);
};

export class PlazaSeats {
  constructor(
    private world: PlazaWorld,
    private context: SeatsContext,
  ) {}
  /** The copy this account walks into now. Where their party is; should it
   * not fit there, the party is moved first. */
  seatFor(accountId: string) {
    const others = this.world
        .everyone()
        .filter((v) => v.accountId !== accountId),
      party = this.context.partyOf(accountId),
      copies = new Copies(others, this.context.partyOf, party);
    if (party) {
      const here = copies.of(party.members.map((m) => m.id));
      return here.length
        ? this.bring(copies, here, 1)
        : copies.first(party.members.length, copies.forCompany);
    }
    const friends = copies.of(this.context.friendsOf(accountId));
    return (
      copiesOf(friends).find((copy) => copies.forCompany(copy) > 0) ??
      copies.first(1, copies.forStrangers)
    );
  }
  /** A party formed or grew: those of it who are here, in one copy. */
  gather(party: Roll) {
    const copies = new Copies(
        this.world.everyone(),
        this.context.partyOf,
        party,
      ),
      here = copies.of(party.members.map((m) => m.id));
    if (copiesOf(here).length > 1) this.bring(copies, here, 0);
  }
  /** Brings `here` together, in one of their copies when that has room for
   * the rest and for `more`, else in the first that has room for all. */
  private bring(copies: Copies, here: Visit[], more: number) {
    const inCopy = (copy: number) => here.filter((v) => v.plaza === copy);
    const copy =
      copiesOf(here).find(
        (c) =>
          // (Places other parties wait for aren't this one's reason to move.)
          copies.free(c) >= here.length - inCopy(c).length + more,
      ) ?? copies.first(here.length + more, copies.forCompany);
    for (const { key } of here) {
      const left = this.world.giftsFor(key);
      if (this.world.move(key, copy)) this.context.moved(key, left);
    }
    return copy;
  }
}
