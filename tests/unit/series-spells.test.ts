/** What the film's checks saw frame by frame, told as spells. */
import { expect, test } from "vitest";
import { spellsOf } from "../../scripts/series/spells";

const seen = (frame: number, name: string, much = 1) => ({
  ...{ frame, name, much, what: String(much) },
});

test("the same fault in frame after frame is one spell, told by its worst", () => {
  const [spell, ...more] = spellsOf([
    seen(12, "a", 2),
    seen(10, "a"),
    seen(11, "a", 5),
  ]);
  expect(more).toEqual([]);
  expect(spell).toMatchObject({ from: 10, to: 12, worst: { frame: 11 } });
});
test("a gap, or another name, begins another", () => {
  expect(
    spellsOf([seen(1, "a"), seen(3, "a"), seen(1, "b")]).map(
      ({ name, from, to }) => [name, from, to],
    ),
  ).toEqual([
    ["a", 1, 1],
    ["b", 1, 1],
    ["a", 3, 3],
  ]);
});
