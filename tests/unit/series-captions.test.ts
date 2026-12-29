/** The film's words: said piece by piece, and clear of what an app writes over
 *  the picture (scripts/series). */
import { expect, test } from "vitest";
import { SAFE } from "../../scripts/series/engine/captions";
import type { Line } from "../../scripts/series/engine/scene";
import { piecesOf } from "../../scripts/series/engine/speech";
import { EPISODE_1 } from "../../scripts/series/episodes/ep1/episode";

const { lines, soundWords } = EPISODE_1.script;
const flat = (text: string) => text.replace(/\s+/g, " ").trim();
const line = (text: string, phrases: [number, number][], seconds: number) =>
  ({
    ...{ id: "x", who: "voltkit", text, at: 0, until: seconds + 1 },
    take: { phrases, seconds },
  }) as unknown as Line;

test("the pieces of every line are the whole line, in order", () => {
  for (const it of lines) {
    const pieces = piecesOf(it),
      at = pieces.map((piece) => piece.at);
    expect(flat(pieces.map((piece) => piece.text).join(" "))).toBe(
      flat(it.text),
    );
    expect(at[0]).toBe(0);
    expect(at).toEqual([...new Set(at)].sort((a, b) => a - b));
    // The last of it is up while it is said, and to be read.
    expect(it.at + at.at(-1)!).toBeLessThan(it.until - 0.5);
  }
});
test("each sentence waits for its own phrase", () => {
  const said = line(
    "Rule one. Never open it.",
    [
      [0, 0.6],
      [1.1, 2],
    ],
    2,
  );
  expect(piecesOf(said)).toEqual([
    { text: "Rule one.", at: 0 },
    { text: "Never open it.", at: 1.1 },
  ]);
});
test("a line said in one breath is broken where its letters fall", () => {
  const [, second] = piecesOf(line("Abcd. Efgh.", [[0, 2]], 2));
  expect(second).toEqual({ text: "Efgh.", at: 1 });
});

/** How high it stands on its line, of its size: a dot hardly does. */
const highOf = (text: string) => (text === "." ? 0.2 : 1);
/** As wide as one letter is, of its size: "Did you see it?" measured. */
const LETTER = 0.41;
test("no sound word and no card is where an app writes", () => {
  const out = soundWords.filter(({ text, y, sound }) => {
    if (!sound) return true;
    const half = (text.length * LETTER * sound.size) / 2;
    return (
      y - sound.size * highOf(text) < SAFE.top ||
      y + sound.size * 0.2 > SAFE.bottom ||
      sound.x - half < SAFE.left ||
      sound.x + half > SAFE.right
    );
  });
  expect(out.map((it) => `${it.text} at ${it.from}`)).toEqual([]);
});
