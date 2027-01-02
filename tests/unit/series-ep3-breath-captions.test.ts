/** Words stand on the picture when they are said, not with the breath before. */
import { expect, test } from "vitest";
import { wordsOn } from "../../scripts/series/episodes/ep3/film/words";
import { BY_THE_TOWER } from "../../scripts/series/episodes/ep3/plan/climb";
import { cutShot } from "../../scripts/series/episodes/ep3/plan/cut";
import { linesIn } from "../../scripts/series/episodes/ep3/film/lines";

test.each(["3b", BY_THE_TOWER ? "3c" : "4"])(
  "shot %s: its word waits for the breath",
  (name) => {
    const shot = cutShot(name),
      [line] = linesIn(shot),
      [words] = wordsOn(shot),
      first = line.take!.spoken!.sounds[0][1];
    // (What is heard before the word's first sound is breath.)
    expect(words.from).toBeGreaterThan(line.at + first - 0.12);
    expect(words.from).toBeLessThanOrEqual(line.at + first);
  },
);
