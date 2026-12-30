/** The film's shots: each says what it is about (scripts/series). */
import { expect, test } from "vitest";
import { FPS } from "../../scripts/series/engine/scene";
import { EPISODE_1 } from "../../scripts/series/episodes/ep1/episode";
import {
  leastShown,
  SUBJECTS,
} from "../../scripts/series/episodes/ep1/subjects";

test("every cut of episode 1 says what the shot after it is about", () => {
  const marked = SUBJECTS.map(({ at }) => Math.round(at * FPS));
  const silent = (EPISODE_1.script.cuts ?? []).filter(
    (cut) => !marked.includes(Math.round(cut * FPS)),
  );
  expect(silent).toEqual([]);
});
test("a shot with nothing marked says what is there instead", () => {
  expect(SUBJECTS.filter((it) => !it.shows.length && !it.instead)).toEqual([]);
});
test("the marks stand in the film's order", () => {
  const at = SUBJECTS.map((it) => it.at);
  expect(at).toEqual([...at].sort((a, b) => a - b));
});

test("lets the number be a hair less than whole in one place alone", () => {
  expect(leastShown("the number", 50)).toBe(0.88);
  expect(leastShown("the label", 50)).toBe(0.9);
  expect(leastShown("the number", 60)).toBe(0.9);
});
