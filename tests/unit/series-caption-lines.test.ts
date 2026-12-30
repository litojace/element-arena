/** Where a caption of the films breaks (scripts/series/engine/captions.ts). */
import { expect, test } from "vitest";
import { linesOf, shownAs } from "../../scripts/series/engine/captions";

/** Every letter as wide as Anton's are at a caption's size, about. */
const wide = (text: string) => text.length * 34;
const said = (...pieces: string[]) => ({
  text: pieces.join(" "),
  pieces: pieces.map((text, from) => ({ text, from })),
});

/** Broken evenly, "now." stood alone at the left until the rest was said. */
test("a caption breaks between its pieces, if they fit", () => {
  expect(
    linesOf(wide, said("You're gonna leave now.", "Everybody does.")),
  ).toEqual(["You're gonna leave now.", "Everybody does."]);
});
test("a caption with a piece too long for a line comes piece by piece", () => {
  const it = {
    ...said("Not even a little tiny bit now.", "Never."),
    ...{ from: 0, to: 3, y: 300 },
  };
  const shown = shownAs(wide, it);
  expect(shown.map(({ text, from, to }) => [text, from, to])).toEqual([
    ["Not even a little tiny bit now.", 0, 1],
    ["Never.", 1, 3],
  ]);
  expect(linesOf(wide, shown[0])).toEqual([
    "Not even a little",
    "tiny bit now.",
  ]);
});
test("a caption that fits one line stays on it", () => {
  expect(linesOf(wide, said("Rule one.", "Never."))).toEqual([
    "Rule one. Never.",
  ]);
});
