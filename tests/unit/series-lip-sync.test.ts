/** The films' mouths say the words: which mouth each sound has, and how a line
 *  becomes a mouth for every frame (scripts/series/engine/lip-*.ts). */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  between,
  FORMS,
  LIP_SHAPES,
  type MouthForm,
  shapesOf,
  type LipShape,
} from "../../scripts/series/engine/lip-shapes";
import {
  LEAST,
  lipFrames,
  type LipFrames,
  type SpokenSound,
} from "../../scripts/series/engine/lip-sync";
import { fangIn } from "../../scripts/series/engine/fang";
import { lipAt, mouthEdge } from "../../scripts/series/engine/mouth-edge";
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
const plan = (sounds: readonly SpokenSound[], level: readonly number[] = []) =>
  lipFrames({ sounds, level });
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
    const me = held(plan(said("M IY1", 0.2))).map((it) => it.shape),
      oh = held(plan(said("OW1", 0.4))).map((it) => it.shape);
    expect(me).toEqual(["closed", "teeth"]);
    expect(oh).toEqual(["round", "pucker"]);
  });
  it("is there before the sound, by one or two frames", () => {
    const frames = plan([["AA1", 1, 1.5, 1]]);
    expect(Math.min(...frames.keys())).toBeGreaterThanOrEqual(28);
    expect(Math.min(...frames.keys())).toBeLessThan(30);
  });
  it("holds every shape two frames, and lips close however fast it is said", () => {
    const fast = plan(said("B AA1 K S IH0 M AE1 P T", 0.04));
    for (const it of held(fast))
      expect(it.frames).toBeGreaterThanOrEqual(LEAST);
    expect(held(fast).filter((it) => it.shape === "closed")).toHaveLength(3);
    expect(held(fast).filter((it) => it.shape === "wide")).toHaveLength(2);
  });
  it("keeps lips closed until the sound bursts out", () => {
    // ("customer": the M is heard from frame 3 to 5.4.)
    const frames = plan([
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
    const frames = plan([
      ["UW1", 0, 0.2, 1],
      ["N", 0.2, 0.28, 1],
      ["AA1", 0.28, 0.5, 1],
    ]);
    expect(frames.get(6)?.shape).toBe("pucker");
    expect(frames.get(7)?.shape).toBe("wide");
  });
  it("closes in a pause, and not between two words", () => {
    const talk = (gap: number) =>
      plan([
        ["AA1", 0, 0.3, 1],
        ["AA1", 0.3 + gap, 0.6 + gap, 1],
      ]);
    expect(talk(0.1).has(10)).toBe(true);
    expect(talk(0.4).has(14)).toBe(false);
    // (Between two sentences the lips only meet.)
    expect(talk(0.14).get(10)?.shape).toBe("closed");
    for (const it of held(talk(0.14)))
      expect(it.frames).toBeGreaterThanOrEqual(LEAST);
  });
  it("puckers for a W, however short, before its vowel", () => {
    // ("one" in "A real one!": the W is heard for 1.8 frames.)
    const shapes = held(
      plan([
        ["L", 0, 0.15, 1],
        ["W", 0.15, 0.21, 1],
        ["AH1", 0.21, 0.35, 1],
      ]),
    );
    expect(shapes.map((it) => it.shape)).toEqual(["tongue", "pucker", "wide"]);
  });
  it("moves a long vowel with the voice, softly", () => {
    const swell = Array.from({ length: 40 }, (_, i) => Math.sin(i / 6) ** 2);
    const opens = [...plan([["AA1", 0, 1, 1]], swell).values()]
      .slice(1, -1)
      .map((it) => it.form.open);
    const top = Math.max(...opens),
      low = Math.min(...opens);
    expect(top / low).toBeGreaterThan(1.2);
    expect(top / low).toBeLessThan(1.5);
    opens
      .slice(1)
      .forEach((open, i) =>
        expect(Math.abs(open - opens[i]) / top).toBeLessThan(0.1),
      );
  });
  it("opens less for soft words, and lips that close are shut at once", () => {
    const openest = (loud: number) =>
      Math.max(
        ...[...plan([["AA1", 0, 0.4, loud]]).values()].map(
          (it) => it.form.open,
        ),
      );
    expect(openest(0.1)).toBeLessThan(openest(1) * 0.8);
    for (const it of plan(said("AA1 M AA1")).values())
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
it("breathes a long H at a phrase's start through its vowel's mouth", () => {
  const frames = plan([
    ["HH", 0, 0.3, 0.2],
    ["AW1", 0.3, 0.5, 1],
  ]);
  expect(frames.get(3)?.shape).toBe("wide");
});

describe("a fang beside the teeth", () => {
  // As Cindrake's, in the units mouth-drawing.ts sizes them to.
  const sizedTo = (form: MouthForm) => ({ ...form, wide: form.wide * 9 }),
    fangOf = (form: MouthForm) => {
      const m = sizedTo(form),
        edge = mouthEdge(m);
      return { edge, fang: fangIn(m, m.wide * -0.36, edge) };
    };

  it("starts on the lower lip, never up in the row, where teeth fill the mouth", () => {
    for (const shape of ["teeth", "bite"] as const) {
      const { edge, fang } = fangOf(FORMS[shape]);
      for (const [x, y] of [fang.left, fang.right])
        expect(y, shape).toBeCloseTo(lipAt(edge.lower, x), 3);
    }
  });

  it("grows out of the upper lip of an open mouth, both its roots on it", () => {
    for (const shape of ["half", "wide", "round", "pucker"] as const) {
      const { edge, fang } = fangOf(FORMS[shape]);
      for (const [x, y] of [fang.left, fang.right])
        expect(y, shape).toBeCloseTo(lipAt(edge.upper, x), 3);
    }
  });

  it("glides from one mouth to the next, without a jump", () => {
    const STEPS = 100;
    for (const a of LIP_SHAPES.filter((it) => it !== "closed"))
      for (const b of LIP_SHAPES.filter((it) => it !== "closed")) {
        let before = fangOf(FORMS[a]).fang.point;
        for (let i = 1; i <= STEPS; i++) {
          const { point } = fangOf(between(FORMS[a], FORMS[b], i / STEPS)).fang;
          expect(
            Math.hypot(point[0] - before[0], point[1] - before[1]),
            `${a} to ${b}`,
          ).toBeLessThan(0.4);
          before = point;
        }
      }
  });
});
