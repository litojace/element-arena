/** Nobody in a film jumps, turns or changes where no one can see it. */
import { expect, test } from "vitest";
import {
  againstTable,
  type CouncilMap,
} from "../../scripts/series/continuity/against-table";
import { drawnTable } from "../../scripts/series/continuity/drawn-table";
import { HEAD, readRows } from "../../scripts/series/continuity/council-table";
import {
  jumpsIn,
  type StagedShot,
  type Standing,
} from "../../scripts/series/continuity/jumps";

const at = (x: number, more: Partial<Standing> = {}): Standing => ({
  ...{ who: "cindrake", at: { x, y: 1, up: 0 }, faces: 180 },
  ...more,
});
const shot = (
  name: string,
  from: number,
  start: Standing[],
  end = start,
): StagedShot => ({ shot: name, from, to: from + 1, start, end });

test("at a cut nobody jumps, turns, or changes paws", () => {
  const cut = (now: Standing) =>
    jumpsIn([shot("1", 0, [at(0)], [at(2)]), shot("2", 1, [now])]);
  expect(cut(at(2.1))).toEqual([]);
  expect(cut(at(3))).toMatchObject([
    { kind: "impossible", from: "1", to: "2" },
  ]);
  expect(cut(at(2, { faces: 90 }))).toMatchObject([
    { what: "turned 90°: faces left, then us", kind: "impossible" },
  ]);
  // 180 and -150 are 30° apart: the same way, seen a little from aslant.
  expect(cut(at(2, { faces: -150 }))).toEqual([]);
});
test("what both shots tell of a state has to agree", () => {
  const sits = (now: Standing["is"]) =>
    jumpsIn([
      shot("1", 0, [at(0, { is: { sits: "yes" } })]),
      shot("2", 1, [at(0, { is: now })]),
    ]);
  expect(sits({ sits: "no" })).toMatchObject([{ what: "sits: yes, then no" }]);
  expect(sits({ sits: "yes", asleep: "no" })).toEqual([]);
  expect(sits({})).toEqual([]);
});
test("at a cut an arm or the flour on one doesn't change either", () => {
  const cut = (was: Partial<Standing>, now: Partial<Standing>) =>
      jumpsIn([shot("1", 0, [at(0, was)]), shot("2", 1, [at(0, now)])]),
    arm = (fore: number) => ({ arms: { armR: { upper: 60, fore } } });
  expect(cut(arm(10), arm(40))).toEqual([]);
  expect(cut(arm(10), arm(90))).toHaveLength(1);
  // From another side the same arm is drawn otherwise: only the turn is told.
  expect(cut(arm(10), { ...arm(90), faces: 90 })).toHaveLength(1);
  expect(cut({ much: { flour: 1 } }, { much: { flour: 0.9 } })).toEqual([]);
  expect(cut({ much: { flour: 1 } }, {})).toEqual([]);
  expect(cut({ much: { flour: 1 } }, { much: { flour: 0.5 } })).toHaveLength(1);
});
test("unseen for a shot, one gets as far as it can run", () => {
  const away = (x: number) =>
    jumpsIn([shot("1", 0, [at(0)]), shot("2", 1, []), shot("3", 2, [at(x)])]);
  expect(away(1)).toMatchObject([{ kind: "untold", unseen: 1 }]);
  expect(away(5)).toMatchObject([{ kind: "impossible", from: "1", to: "3" }]);
});

const HEADED = HEAD.join("\t"),
  row = (who: string, x: number, on: string, face: string) =>
    ["1", "start", who, x, 0, on, face, ...Array(6).fill("")].join("\t"),
  MAP: CouncilMap = {
    place: (x, y) => ({ x: x / 2, y }),
    under: ({ up }) => (up ? "bench" : "floor"),
    leftEnd: "the oven",
    ways: { door: 0, oven: 180 },
  };
const differs = (rows: string[], start: Standing[]) =>
  againstTable(
    readRows([HEADED, ...rows].join("\n") + "\n"),
    [shot("1", 0, start, [])],
    MAP,
  ).map(({ who, what }) => `${who}: ${what}`);

test("the film is held to the table's places, order, ground and ways", () => {
  // Two of the table's steps are one unit here.
  const told = [
      row("Cindrake", 4, "floor", "oven"),
      row("box", 3, "bench", "number to the sacks side"),
    ],
    box = (x: number) => ({ who: "box", at: { x, y: 0, up: 1 } }),
    cindrake = (x: number, more: Partial<Standing> = {}) =>
      at(x, { at: { x, y: 0, up: 0 }, ...more });
  expect(differs(told, [cindrake(2.3), box(1.5)])).toEqual([]);
  expect(differs(told, [cindrake(1.6), box(1.9)])).toEqual([
    "cindrake and box: the table has box nearer the oven, the film cindrake",
  ]);
  expect(differs(told, [cindrake(3)])).toEqual([
    "cindrake: place: 2.0, 0.0; the film: 3.0, 0.0, 1.0 away",
  ]);
  expect(
    differs(told, [cindrake(2, { at: { x: 2, y: 0, up: 1 }, faces: 10 })]),
  ).toEqual([
    "cindrake: on: floor; the film: bench",
    "cindrake: faces: oven; the film: door",
  ]);
});
test("a thing in the other paw than the table has it is told", () => {
  const spoon = (paw: string) =>
    differs(
      [row("spoon", 2, "Cindrake's right fist", "")],
      [{ who: "spoon", heldBy: "cindrake", is: { paw } }],
    );
  expect(spoon("right")).toEqual([]);
  expect(spoon("left")).toEqual([
    "spoon: on: Cindrake's right fist; the film: its left paw",
  ]);
});
test("what is drawn is told as such a table", () => {
  const spoon = { who: "spoon", heldBy: "cindrake", is: { paw: "left" } };
  expect(
    drawnTable([shot("1", 0, [at(2, { eyes: "happy" }), spoon], [])], MAP),
  ).toBe(
    [
      "shot\tat\twho\tx\ty\ton\tface\teyes",
      "1\tstart\tcindrake\t2.00\t1.00\tfloor\toven\thappy",
      "1\tstart\tspoon\t\t\tcindrake's left paw\t\t",
      "",
    ].join("\n"),
  );
});
test("a table with another head, or a short line, is told by its line", () => {
  expect(() => readRows("shot\twho\n")).toThrow(/its head is/);
  expect(() => readRows(`${HEADED}\n1\tstart\n`)).toThrow(/Line 2: 2 cells/);
});
