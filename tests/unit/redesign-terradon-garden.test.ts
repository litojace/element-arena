import { afterEach, expect, it } from "vitest";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import { useRedesign } from "../../apps/client/src/champion-redesign/registry";
import { creatureSvg } from "../../apps/client/src/creature-design";

afterEach(() => useRedesign("terradon", null));

/** The champion's middle, across the drawing. */
const MIDDLE = 100;

// With a mushroom and a crystal level on either side and a pink flower
// between them, the shell read as a face: two eyes and a nose, on the back of
// a Void Knight with horns for ears.
it("the garden on the redesigned Terradon's shell makes no face", () => {
  useRedesign("terradon", POLISHED.terradon!);
  const svg = creatureSvg("terradon", "up");
  const startOf = (mark: string) => {
    const at = svg.match(
      new RegExp(`data-back-mark="${mark}">.*?d="M(-?[\\d.]+)`, "s"),
    );
    expect(at, mark).not.toBeNull();
    return Number(at![1]);
  };
  const side = (x: number) => Math.sign(x - MIDDLE);
  expect(side(startOf("crystal"))).toBe(side(startOf("mushroom")));
});
