import { expect, test } from "vitest";
import { unnamedInClip } from "../../scripts/series/episodes/ep3/clips/named-faces";

const TABLE = {
  pyranda: [
    { from: 0, mood: "surprised", plain: true },
    { from: 4, mood: "worried", gaze: "left" },
  ],
} as const;

/** Shot 50 stopped at its frame 117: worried from 3.9 s, looking left from 4. */
test("a face that is missing for three frames is found before filming", () => {
  const whoAt = (turnsWorried: number) => (t: number) =>
    [
      {
        id: "pyranda",
        mood: t < turnsWorried ? "surprised" : "worried",
        gaze: t < 4 ? undefined : "left",
      },
    ] as const;
  expect(unnamedInClip(6.3, whoAt(4), TABLE)).toEqual([]);
  expect(unnamedInClip(6.3, whoAt(3.9), TABLE)).toEqual([
    `pyranda has no face "worried": the clip's faces must name it (from 3.90 s)`,
  ]);
});
test("eyes without their sparkle must be named as plain", () => {
  const plainly = (mood: "surprised" | "worried", gaze?: "left") => () =>
    [{ id: "pyranda", mood, gaze, plain: true }] as const;
  expect(unnamedInClip(0.1, plainly("surprised"), TABLE)).toEqual([]);
  expect(unnamedInClip(0.1, plainly("worried", "left"), TABLE)[0]).toContain(
    "with plain: true",
  );
});
