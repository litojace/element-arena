/** The films' mouths say the words: which mouth each sound has, and how a line
 *  becomes a mouth for every frame (scripts/series/engine/lip-*.ts). */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  between,
  FORMS,
  LIP_SHAPES,
  shapesOf,
  type LipShape,
} from "../../scripts/series/engine/lip-shapes";
import {
  LEAST,
  lipFrames,
  type LipFrames,
  type SpokenSound,
} from "../../scripts/series/engine/lip-sync";
import { inMood } from "../../scripts/series/engine/mood-mouths";
import { placeAt } from "../../scripts/series/engine/svg-place";

const TABLE: Record<LipShape, string> = {
  closed: "M B P",
  bite: "F V",
  teeth: "S Z T D N K G NG Y SH ZH CH JH IY1 IY0",
  half: "EH1 IH1 IH0 AH0 ER0 EY1",
  wide: "AA1 AE1 AH1 AY1 AW1",
  round: "AO1 OW1 OY1",
  pucker: "UW1 UH1 W R",
  tongue: "L TH DH",
};
/** The shapes a line goes through, and how long each is held. */
function held(frames: LipFrames) {
  const row: { shape: LipShape; frames: number }[] = [];
  let last = NaN;
  for (const [frame, { shape }] of [...frames].sort(([a], [b]) => a - b)) {
    const now = row.at(-1);
    if (now?.shape === shape && frame === last + 1) now.frames++;
    else row.push({ shape, frames: 1 });
    last = frame;
  }
  return row;
}
/** Sounds one after the other, each `seconds` long. */
const said = (sounds: string, seconds = 0.1): SpokenSound[] =>
  sounds
    .split(" ")
    .map((sound, i) => [sound, i * seconds, (i + 1) * seconds, 1]);

describe("the mouth of each sound", () => {
  it.each(LIP_SHAPES)("%s", (shape) => {
    for (const sound of TABLE[shape].split(" "))
      expect(shapesOf(sound)[0], sound).toBe(shape);
  });
  it("two vowels in one end on the second", () => {
    expect(shapesOf("OW1")).toEqual(["round", "pucker"]);
    expect(shapesOf("AY1")).toEqual(["wide", "teeth"]);
  });
  it("a breath has none, and a sound nobody knows is an error", () => {
    expect(shapesOf("HH")).toEqual([]);
    expect(() => shapesOf("QQ")).toThrow('"QQ"');
  });
  it("knows every sound of the takes", () => {
    const file = "scripts/series/episodes/ep1/takes/sounds.json";
    const lines = JSON.parse(readFileSync(file, "utf8")) as Record<
      string,
      { sounds: SpokenSound[] }
    >;
    for (const { sounds } of Object.values(lines))
      for (const [sound] of sounds) expect(() => shapesOf(sound)).not.toThrow();
  });
});

describe("the mouth of each frame", () => {
  it('"Me" and "Oh" are not alike', () => {
    const me = held(lipFrames(said("M IY1", 0.2))).map((it) => it.shape),
      oh = held(lipFrames(said("OW1", 0.4))).map((it) => it.shape);
    expect(me).toEqual(["closed", "teeth"]);
    expect(oh).toEqual(["round", "pucker"]);
  });
  it("is there before the sound, by one or two frames", () => {
    const frames = lipFrames([["AA1", 1, 1.5, 1]]);
    expect(Math.min(...frames.keys())).toBeGreaterThanOrEqual(28);
    expect(Math.min(...frames.keys())).toBeLessThan(30);
  });
  it("holds every shape two frames, and lips close however fast it is said", () => {
    const fast = lipFrames(said("B AA1 K S IH0 M AE1 P T", 0.04));
    for (const it of held(fast))
      expect(it.frames).toBeGreaterThanOrEqual(LEAST);
    expect(held(fast).filter((it) => it.shape === "closed")).toHaveLength(3);
    expect(held(fast).filter((it) => it.shape === "wide")).toHaveLength(2);
  });
  it("keeps lips closed until the sound bursts out", () => {
    // ("customer": the M is heard from frame 3 to 5.4.)
    const frames = lipFrames([
      ["AH0", 0, 0.1, 1],
      ["M", 0.1, 0.18, 1],
      ["ER0", 0.18, 0.4, 1],
    ]);
    expect(frames.get(3)?.shape).toBe("closed");
    expect(frames.get(4)?.shape).toBe("closed");
    expect(frames.get(6)?.shape).toBe("half");
  });
  it("opens for a big vowel no sooner for a small sound that was dropped", () => {
    // ("do not": the N is too brief to be seen.)
    const frames = lipFrames([
      ["UW1", 0, 0.2, 1],
      ["N", 0.2, 0.28, 1],
      ["AA1", 0.28, 0.5, 1],
    ]);
    expect(frames.get(6)?.shape).toBe("pucker");
    expect(frames.get(7)?.shape).toBe("wide");
  });
  it("closes in a pause, and not between two words", () => {
    const talk = (gap: number) =>
      lipFrames([
        ["AA1", 0, 0.3, 1],
        ["AA1", 0.3 + gap, 0.6 + gap, 1],
      ]);
    expect(talk(0.1).has(10)).toBe(true);
    expect(talk(0.4).has(14)).toBe(false);
  });
  it("opens less for soft words, and lips that close are shut at once", () => {
    const openest = (loud: number) =>
      Math.max(
        ...[...lipFrames([["AA1", 0, 0.4, loud]]).values()].map(
          (it) => it.form.open,
        ),
      );
    expect(openest(0.1)).toBeLessThan(openest(1) * 0.8);
    for (const it of lipFrames(said("AA1 M AA1")).values())
      if (it.shape === "closed") expect(it.form.open).toBe(0);
  });
});

it("a mood keeps its corners on a mouth that speaks", () => {
  const mouth = { shape: "half", form: FORMS.half } as const;
  const cornersIn = (mood: "happy" | "sad") => {
    const it = inMood(mouth, mood);
    return typeof it === "string" ? NaN : it.form.corners;
  };
  expect(cornersIn("happy")).toBeGreaterThan(0);
  expect(cornersIn("sad")).toBeLessThan(0);
});
it("a mouth halfway is halfway in every part", () => {
  const half = between(FORMS.closed, FORMS.wide, 0.5);
  expect(half.open).toBeCloseTo(FORMS.wide.open / 2);
  expect(half.wide).toBeCloseTo((FORMS.closed.wide + FORMS.wide.wide) / 2);
});
it("finds where a drawing in nested groups is, whatever closed before it", () => {
  const svg =
    '<svg><g transform="rotate(9)"></g><g transform="matrix(2 0 0 2 5 6)"><g transform="translate(200 0) scale(-1 1)"><path/></g></g></svg>';
  expect(placeAt(svg, svg.indexOf("<path"))).toEqual([-2, 0, 0, 2, 405, 6]);
});
