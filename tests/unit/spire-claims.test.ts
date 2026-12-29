import { expect, it } from "vitest";
import { roomClaims } from "../../apps/server/src/spire-claims";

const owners = new Map([["seat-1", "account-1"]]);
const paid = { floor: 10, coins: 120, titles: [] };

it("tells the room who won what by fighter, never by account", () => {
  const claims = roomClaims(
    {
      newClaims: [
        { ...paid, accountId: "account-1", items: ["spire-stairwell-frame"] },
        { ...paid, accountId: "gone" },
      ],
    },
    owners,
  );
  expect(claims).toEqual([
    {
      playerId: "seat-1",
      coins: 120,
      titles: [],
      items: ["spire-stairwell-frame"],
    },
  ]);
});

it("sends what apps before 2.0 know when no prize was won", () => {
  // A database before the prizes names none; a closed prize is an empty list.
  for (const items of [undefined, []])
    expect(
      roomClaims(
        { newClaims: [{ ...paid, accountId: "account-1", items }] },
        owners,
      ),
    ).toEqual([{ playerId: "seat-1", coins: 120, titles: [] }]);
  expect(roomClaims({ newClaims: [] }, undefined)).toEqual([]);
});
