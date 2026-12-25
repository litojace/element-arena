// What each raider did, in the results' Details (results/end/raid-table.ts).
import { expect, it } from "vitest";
import { raidTable } from "../../apps/client/src/results/end/raid-table";
import { finishedRaid } from "../helpers/finished-rooms";

const did = (damage: number, revives: number, pillars: number) => ({
  damage,
  revives,
  pillars,
});

it("alone: what you did, with nobody to be best of", () => {
  const { head, rows } = raidTable(
    finishedRaid(true, [0], { contributions: { me: did(1024.4, 2, 3) } }),
    "me",
  );
  expect(head[2]).toEqual({ label: "Pillars", title: "Pillars broken" });
  expect(rows).toHaveLength(1);
  expect(rows[0].cells).toMatchObject([
    { value: 1024, best: false, share: undefined },
    { value: 2, best: false },
    { value: 3, best: false },
  ]);
});

it("you first, each column's best, and the damage's share", () => {
  const { rows } = raidTable(
    finishedRaid(true, [0, 0], {
      contributions: { me: did(300, 0, 2), p2: did(900, 1, 2) },
    }),
    "p2",
  );
  expect(rows.map((r) => r.name)).toEqual(["Kai", "Mimi"]);
  expect(rows[0].cells).toMatchObject([
    { value: 900, best: true, share: 75 },
    { value: 1, best: true },
    // A tie stands out on both rows.
    { value: 2, best: true },
  ]);
  expect(rows[1].cells).toMatchObject([
    { value: 300, best: false, share: 25 },
    { value: 0, best: false },
    { value: 2, best: true },
  ]);
});
