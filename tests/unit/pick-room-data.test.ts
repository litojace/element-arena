import { describe, expect, it } from "vitest";
import type { Fighter, Snapshot } from "@arena/shared";
import {
  pickLocked,
  pickMates,
  pickPetSeats,
  raidPickMates,
  seatPickOf,
  seatTeam,
} from "../../apps/client/src/room/pick-room-data";

/*
 * The pick room's rules (apps/client/src/room/pick-room-data.ts,
 * code-health plan step C0): what you may see of each seat's pick, your
 * teammates' picks on the tiles, and which pets come along.
 */
const seat = (id: string, more: Partial<Fighter> = {}) =>
  ({
    id,
    name: id.toUpperCase(),
    character: "voltkit",
    connected: true,
    ready: false,
    ...more,
  }) as Fighter;
const room = (players: Fighter[], more: Partial<Snapshot> = {}) =>
  ({ mode: "teams", phase: "lobby", players, ...more }) as Snapshot;

describe("pick room data", () => {
  it("sides: a team when set, else seat order (Free-for-all: each alone)", () => {
    const [a, b, c] = [seat("a"), seat("b"), seat("c", { team: 0 })];
    const duel = room([a, b, c], { mode: "duel" });
    expect([a, b, c].map((p) => seatTeam(duel, p))).toEqual([0, 1, 0]);
    const ffa = room([a, b], { mode: "ffa" });
    expect([a, b].map((p) => seatTeam(ffa, p))).toEqual([0, 1]);
  });

  it("your pick is locked only when the server locked the fighter on show", () => {
    const s = room([seat("me", { locked: true, character: "pyranda" })]);
    expect(pickLocked(s, "me", "pyranda")).toBe(true);
    expect(pickLocked(s, "me", "voltkit")).toBe(false);
    expect(pickLocked(undefined, "me", "pyranda")).toBe(false);
  });

  it("shows your teammate's pick on the tiles, never the other side's or a veiled one", () => {
    const s = room([
      seat("me", { team: 0 }),
      seat("mate", { team: 0, browse: "pyranda" }),
      seat("foe", { team: 1, locked: true, character: "astrabun" }),
      seat("veiled", { team: 0, veiled: true, browse: "coilemur" }),
    ]);
    expect(pickMates(s, "me")).toEqual({
      pyranda: { name: "MATE", locked: false },
    });
    // A locked teammate shows their fighter, locked.
    s.players[1] = seat("mate", {
      team: 0,
      locked: true,
      character: "voltkit",
    });
    expect(pickMates(s, "me")).toEqual({
      voltkit: { name: "MATE", locked: true },
    });
    // Only a 2v2 lobby.
    expect(pickMates({ ...s, mode: "duel" }, "me")).toBeUndefined();
    expect(pickMates({ ...s, phase: "playing" }, "me")).toBeUndefined();
    expect(pickMates(s, "nobody")).toBeUndefined();
  });

  it("a raid shows every other raider's fighter, never as taken", () => {
    const s = room(
      [
        seat("me"),
        seat("ally", { character: "pyranda" }),
        seat("boss", { raidBoss: true, character: "astrabun" }),
      ],
      { mode: "raid", raid: {} as Snapshot["raid"] },
    );
    expect(raidPickMates(s, "me")).toEqual({
      pyranda: { name: "ALLY", locked: false },
    });
    expect(raidPickMates({ ...s, raid: undefined }, "me")).toBeUndefined();
  });

  it("a seat's pick: yours as the picker shows it, a teammate's, another side's hidden", () => {
    const art = (c: string) => `<art ${c}>`;
    const mine = { shown: "pyranda" as const, locked: true };
    expect(seatPickOf(seat("me"), "me", mine, art)).toEqual({
      locked: true,
      character: "pyranda",
      art: "<art pyranda>",
    });
    expect(
      seatPickOf(seat("x", { veiled: true, locked: true }), "me", mine, art),
    ).toEqual({ hidden: true, locked: true });
    expect(
      seatPickOf(seat("x", { browse: "astrabun" }), "me", mine, art),
    ).toEqual({ locked: false, character: "astrabun", art: "<art astrabun>" });
    // Locked: the fighter itself, whatever they look at.
    expect(
      seatPickOf(
        seat("x", { locked: true, character: "coilemur", browse: "astrabun" }),
        "me",
        mine,
        art,
      ),
    ).toMatchObject({ locked: true, character: "coilemur" });
    // Nothing picked yet.
    expect(seatPickOf(seat("x"), "me", mine, art)).toEqual({ locked: false });
  });

  it("brings your pet and a teammate's; its power sleeps, works, or keeps company", () => {
    const pet = (power: boolean, until?: number) => ({
      species: "sproutling" as const,
      skin: "pet-sproutling-classic",
      power,
      until,
    });
    const s = room([
      seat("me", { team: 0, pet: pet(true) }),
      seat("mate", { team: 0, pet: pet(false) }),
      seat("foe", { team: 1, pet: pet(true) }),
    ]);
    const seats = pickPetSeats(s, "me", 1000);
    expect(seats.map((x) => [x.seat.id, x.state])).toEqual([
      // A person on the other side: company, not its power.
      ["me", "company"],
      ["mate", "asleep"],
    ]);
    // No person against you yet (empty seats fill with bots): power on.
    expect(
      pickPetSeats(room([s.players[0], s.players[1]]), "me", 1000).map(
        (x) => x.state,
      ),
    ).toEqual(["on", "asleep"]);
    // Its power ran out.
    s.players[0] = seat("me", { team: 0, pet: pet(true, 500) });
    expect(pickPetSeats(s, "me", 1000)[0].state).toBe("asleep");
    // A skin that isn't its species', a raid, or no seat: none.
    s.players[0] = seat("me", {
      team: 0,
      pet: { ...pet(true), skin: "pet-quillpup-classic" },
    });
    expect(pickPetSeats(s, "me", 1000).map((x) => x.seat.id)).toEqual(["mate"]);
    expect(
      pickPetSeats({ ...s, raid: {} as Snapshot["raid"] }, "me", 1000),
    ).toEqual([]);
    expect(pickPetSeats(s, "nobody", 1000)).toEqual([]);
  });
});
