/** Episode 2's words: a line that starts over in another mood is a caption of
 *  its own (scripts/series/episodes/ep2/film/lines.ts). */
import { expect, test } from "vitest";
import {
  captionsOf,
  linesIn,
} from "../../scripts/series/episodes/ep2/film/lines";
import { timedShots } from "../../scripts/series/episodes/ep2/plan/timed";

const shots = timedShots();
const captionsIn = (shot: (typeof shots)[number]) => captionsOf(linesIn(shot));

test('"...ooh." comes by itself, after the words before it are gone', () => {
  const found = shots.flatMap((shot) => {
    const captions = captionsIn(shot),
      at = captions.findIndex(({ text }) => text === "...ooh.");
    return at < 0 ? [] : [{ before: captions[at - 1], ooh: captions[at] }];
  });
  expect(found).toHaveLength(1);
  const [{ before, ooh }] = found;
  expect(before.text).not.toContain("...ooh");
  expect(before.to).toBeLessThan(ooh.from - 0.1);
});
test("no two captions of a shot are up at once", () => {
  const together = shots.flatMap((shot) =>
    captionsIn(shot).flatMap((it, i, all) =>
      all[i + 1] && it.to > all[i + 1].from ? [it.text] : [],
    ),
  );
  expect(together).toEqual([]);
});
