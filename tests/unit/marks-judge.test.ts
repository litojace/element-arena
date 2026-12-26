import { describe, expect, it } from "vitest";
import { judgeMarks, type MarksShots } from "../visual/marks-judge";
import { decodePng, type Picture } from "../visual/png";

// The verdict on the marks check's five screenshots (tests/visual/
// marks-judge.ts): a box at 10,20 whose words lost ink in the strip over it.
const [WIDTH, HEIGHT, STRIP] = [60, 60, 7];
const strips = [
  {
    x: 10,
    y: 13,
    w: 30,
    box: [10, 20, 40, 32] as [number, number, number, number],
    words: "small.note: Ế",
  },
];
const clip = { x: 0, y: 0, width: WIDTH, height: HEIGHT };

/** A cream picture with ink at these pixels. */
function screen(ink: [number, number][] = [], level = 0): Picture {
  const data = new Uint8Array(WIDTH * HEIGHT * 4).fill(255);
  for (const [x, y] of ink)
    data.set([level, level, level], (y * WIDTH + x) * 4);
  return { width: WIDTH, height: HEIGHT, data };
}
const words: [number, number][] = [
  [20, 24],
  [21, 24],
];
const mark: [number, number][] = [
  [20, 16],
  [21, 16],
];
const shots = (over: Partial<MarksShots> = {}): MarksShots => ({
  cut: screen(words),
  inked: screen([...words, ...mark]),
  inkedAgain: screen([...words, ...mark]),
  cleared: screen(),
  cutAgain: screen(words),
  ...over,
});
const judge = (over?: Partial<MarksShots>) =>
  judgeMarks(shots(over), strips, clip, STRIP);

describe("judgeMarks", () => {
  it("finds the ink a box cut, with its three pictures for the log", () => {
    const { found, seen } = judge();
    expect(found).toEqual(["small.note: Ế (ink 4 over 30x7)"]);
    const pictures = seen[0].split(" ");
    expect(pictures).toHaveLength(3);
    const inked = decodePng(Buffer.from(pictures[1].split(",")[1], "base64"));
    // The log's picture starts 4 px left of and above the strip.
    const at = ((16 - 9) * inked.width + (20 - 6)) * 4;
    expect([...inked.data.subarray(at, at + 3)]).toEqual([0, 0, 0]);
  });

  it("counts one solid pixel, but not one pixel of smoothing", () => {
    const one = (level: number) => {
      const lifted = screen(words);
      lifted.data.fill(level, (16 * WIDTH + 20) * 4, (16 * WIDTH + 20) * 4 + 3);
      return judge({ inked: lifted, inkedAgain: lifted }).found;
    };
    expect(one(0)).toHaveLength(1);
    expect(one(150)).toEqual([]);
  });

  it("passes a box that lost nothing, and skips a strip that moves", () => {
    expect(
      judge({ inked: screen(words), inkedAgain: screen(words) }).found,
    ).toEqual([]);
    expect(judge({ cutAgain: screen([[30, 15]]) }).found).toEqual([]);
  });

  it("leaves ink that stays once the words clear: it isn't theirs", () => {
    expect(judge({ cleared: screen(mark) }).found).toEqual([]);
  });
});
