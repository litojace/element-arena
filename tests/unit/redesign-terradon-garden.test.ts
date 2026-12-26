import { afterEach, expect, it } from "vitest";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";
import {
  markShift,
  type MarkName,
} from "../../apps/client/src/champion-redesign/back-mark";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import { useRedesign } from "../../apps/client/src/champion-redesign/registry";
import { creatureSvg } from "../../apps/client/src/creature-design";
import { isRedrawn } from "./redrawn-mythicals";

afterEach(() => useRedesign("terradon", null));

/** The champion's middle, across the drawing. */
const MIDDLE = 100;
/** One drawn anew as a whole costume wears a shell with no garden on it. */
const SKINS = CHAMPION_SKINS.filter(
  (s) => s.champion === "terradon" && !isRedrawn(s.id),
).map((s) => s.id);

/** Where a mark starts across the drawing, or null where it is left out. */
function startOf(mark: MarkName, skin: string | null) {
  const look = skin ? ({ skin, stage: 3 } as const) : null,
    svg = creatureSvg("terradon", "up", undefined, undefined, "normal", look);
  const at = svg.match(
      new RegExp(`data-back-mark="${mark}">.*?d="M(-?[\\d.]+)`, "s"),
    ),
    shift = markShift(mark, skin);
  expect(Boolean(at), `${mark} drawn`).toBe(Boolean(shift));
  return at && shift ? Number(at[1]) + shift[0] : null;
}

// With a mushroom and a crystal level on either side and a pink flower
// between them, the shell read as a face: two eyes and a nose, on the back of
// a Void Knight with horns for ears.
it.each([null, ...SKINS])(
  "the garden on the redesigned Terradon's shell makes no face (%s)",
  (skin) => {
    useRedesign("terradon", POLISHED.terradon!);
    const sides = (["crystal", "mushroom"] as const)
      .map((mark) => startOf(mark, skin))
      .filter((x) => x !== null)
      .map((x) => Math.sign(x - MIDDLE));
    expect(sides.length).toBeGreaterThan(0);
    expect(new Set(sides).size).toBe(1);
  },
);
