import { describe, expect, it } from "vitest";
import { PlazaWorld } from "../../apps/server/src/plaza";
import { PLACES_KEPT, PlazaSeats } from "../../apps/server/src/plaza-seats";
import { PLAZA } from "../../packages/shared/src/plaza";

// Who stands in which copy of the Plaza (docs/plaza-party.md): a party in
// one and the same, a few places kept for parties and friends.
const NOW = Date.UTC(2026, 10, 4, 3, 30);
const LOOK = {
  title: null,
  titleColor: null,
  level: 1,
  character: "voltkit",
  skin: null,
} as const;
const STRANGERS = PLAZA.capacity - PLACES_KEPT;

function plaza() {
  const world = new PlazaWorld(),
    parties: { code: string; members: string[] }[] = [],
    friends = new Map<string, string[]>(),
    moved: string[] = [];
  const roll = (p: { code: string; members: string[] }) => ({
    code: p.code,
    members: p.members.map((id) => ({ id, name: id, character: "voltkit" })),
  });
  const seats = new PlazaSeats(world, {
    partyOf: (id) => {
      const p = parties.find((p) => p.members.includes(id));
      return p && roll(p);
    },
    friendsOf: (id) => friends.get(id) ?? [],
    moved: (key) => moved.push(key),
  });
  return {
    world,
    friends,
    moved,
    /** `id` walks in by the door; the copy they come to. */
    enter: (id: string) =>
      world.join(
        `key-${id}`,
        id,
        { ...LOOK, name: id },
        NOW,
        undefined,
        undefined,
        seats.seatFor(id),
      ).plaza,
    /** Straight into a copy (a crowd for the test). */
    crowd: (copy: number, n: number, from = 0) => {
      for (let i = from; i < from + n; i++)
        world.join(
          `crowd-${copy}-${i}`,
          `crowd-${copy}-${i}`,
          { ...LOOK, name: "x" },
          NOW,
          undefined,
          undefined,
          copy,
        );
    },
    party: (...members: string[]) => {
      const p = { code: `P${parties.length}`, members };
      parties.push(p);
      return {
        gather: () => seats.gather(roll(p)),
        add: (id: string) => {
          p.members.push(id);
          seats.gather(roll(p));
        },
      };
    },
    where: (...ids: string[]) =>
      ids.map((id) => world.whereIs(`key-${id}`)?.plaza),
  };
}

describe("a stranger", () => {
  it("fills a copy up to the places kept, then the next", () => {
    const p = plaza();
    p.crowd(1, STRANGERS - 1);
    expect(p.enter("ann")).toBe(1);
    expect(p.enter("ben")).toBe(2);
  });

  it("with a friend inside takes a kept place, to the last one", () => {
    const p = plaza();
    p.crowd(1, PLAZA.capacity - 2);
    p.crowd(2, 1);
    p.friends.set("ann", ["crowd-1-0"]);
    p.friends.set("ben", ["crowd-1-0"]);
    p.world.leave("crowd-1-5", NOW);
    expect(p.enter("ann")).toBe(1);
    expect(p.enter("ben")).toBe(1);
    // Full: the friend's copy has no more, kept or not.
    p.friends.set("cy", ["crowd-1-0"]);
    expect(p.enter("cy")).toBe(1);
    p.friends.set("dee", ["crowd-1-0"]);
    expect(p.enter("dee")).toBe(2);
    expect(p.world.population(1)).toBe(PLAZA.capacity);
  });
});

describe("a party", () => {
  it("comes to one and the same copy, one after the other", () => {
    const p = plaza();
    p.crowd(1, STRANGERS - 1);
    p.party("ann", "ben", "cy", "dee");
    expect(["ann", "ben", "cy", "dee"].map(p.enter)).toEqual([1, 1, 1, 1]);
  });

  it("starts in a copy with room for all of it", () => {
    const p = plaza();
    p.crowd(1, PLAZA.capacity - 2);
    p.party("ann", "ben", "cy");
    expect(p.enter("ann")).toBe(2);
    expect(p.enter("ben")).toBe(2);
  });

  it("keeps the places of those still to come", () => {
    const p = plaza();
    p.crowd(1, PLAZA.capacity - 4);
    p.party("ann", "ben", "cy", "dee");
    expect(p.enter("ann")).toBe(1);
    // Another pair, and a friend of somebody inside: not in their places.
    p.party("eve", "fay");
    expect(p.enter("eve")).toBe(2);
    p.friends.set("gus", ["crowd-1-0"]);
    expect(p.enter("gus")).toBe(2);
    expect(["ben", "cy", "dee"].map(p.enter)).toEqual([1, 1, 1]);
  });

  it("goes whole to another copy when one of it can't fit", () => {
    const p = plaza();
    p.party("ann", "ben");
    p.enter("ann");
    p.crowd(1, PLAZA.capacity - 1);
    expect(p.enter("ben")).toBe(2);
    expect(p.where("ann", "ben")).toEqual([2, 2]);
    expect(p.moved).toEqual(["key-ann"]);
  });

  it("comes together when it forms with its members in two copies", () => {
    const p = plaza();
    p.enter("ann");
    p.crowd(1, STRANGERS - 1);
    p.enter("ben");
    expect(p.where("ann", "ben")).toEqual([1, 2]);
    const party = p.party("ann", "ben");
    party.gather();
    expect(p.where("ann", "ben")).toEqual([1, 1]);
    // Once is enough: together, nobody moves again.
    party.gather();
    expect(p.moved).toEqual(["key-ben"]);
  });

  it("goes where most of it is, or whole elsewhere if that is full", () => {
    const p = plaza();
    p.enter("ann");
    p.crowd(1, PLAZA.capacity - 1);
    p.crowd(2, PLAZA.capacity - 1);
    p.enter("ben");
    p.friends.set("cy", ["ben"]);
    const party = p.party("ann", "ben");
    party.gather();
    expect(new Set(p.where("ann", "ben")).size).toBe(1);
    for (const copy of [1, 2, 3])
      expect(p.world.population(copy)).toBeLessThanOrEqual(PLAZA.capacity);
    expect(p.enter("cy")).toBe(p.where("ben")[0]);
    party.add("cy");
    expect(new Set(p.where("ann", "ben", "cy")).size).toBe(1);
  });

  it("is together and no copy past its places, in whatever order they come", () => {
    const p = plaza();
    let seed = 42;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const names = Array.from({ length: 160 }, (_, i) => `p${i}`);
    const parties = Array.from({ length: 25 }, (_, i) =>
      names.slice(i * 4, i * 4 + 1 + Math.floor(random() * 4)),
    );
    for (const members of parties) p.party(...members);
    for (const id of [...names].sort(() => random() - 0.5)) p.enter(id);
    for (let copy = 1; copy <= 6; copy++)
      expect(p.world.population(copy)).toBeLessThanOrEqual(PLAZA.capacity);
    for (const members of parties)
      expect(new Set(p.where(...members)).size).toBe(1);
  });
});

it("a move: where they stood, in the new copy's crowd, no longer in the old", () => {
  const p = plaza();
  p.enter("ann");
  p.crowd(1, 1);
  p.crowd(2, 1);
  const before = { ...p.world.bodyOf("key-ann")! };
  expect(p.world.move("key-ann", 2, NOW)).toBe(true);
  expect(p.world.move("key-ann", 2, NOW)).toBe(false);
  expect(p.world.move("key-nobody", 2, NOW)).toBe(false);
  expect(p.world.bodyOf("key-ann")).toMatchObject({ x: before.x, y: before.y });
  expect(
    p.world
      .mates("key-ann")
      .map((m) => m.accountId)
      .sort(),
  ).toEqual(["ann", "crowd-2-0"]);
  expect(p.world.population(1)).toBe(1);
});
