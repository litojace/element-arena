import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  lookFingerprint,
  rigLooks,
  canonicalIds,
  RIG_DIRS,
} from "../../apps/client/src/animation/rig-drawings";
import { partsFor } from "../../apps/client/src/animation/assets";
import {
  BOUNDS_FILE,
  INPUTS_FILE,
  MEASURE_COMMAND,
} from "../../scripts/rig-bounds/files";

// Each rig part is cropped to the box its drawings were measured to reach
// (animation/rig-bounds.ts, docs/rig-bounds.md). A drawing changed since it
// was measured could reach further and be cut, so every look's drawings must
// be the ones measured.
const bounds = JSON.parse(readFileSync(BOUNDS_FILE, "utf8"));
const noted: Record<string, string> = JSON.parse(
  readFileSync(INPUTS_FILE, "utf8"),
).looks;
const looks = rigLooks();
const AGAIN = `Measure the rig again with \`${MEASURE_COMMAND}\` (CHAMPIONS=<ids> for some) and commit animation/rig-bounds.json and scripts/rig-bounds/rig-bounds.inputs.json`;

describe("the rig's measured crop boxes", () => {
  it("cover every look the game draws, and no other", () => {
    const keys = looks.map((l) => l.key).sort();
    expect(Object.keys(bounds.looks).sort(), AGAIN).toEqual(keys);
    expect(Object.keys(noted).sort(), AGAIN).toEqual(keys);
  });

  it("hold every part of each champion's own look in every view", () => {
    // A skin keeps only the boxes that differ from its champion's own look.
    const missing = looks
      .filter((l) => !l.look)
      .flatMap((l) =>
        RIG_DIRS.flatMap((dir) =>
          partsFor(l.id)
            .filter((p) => !(p in (bounds.looks[l.key]?.[dir] ?? {})))
            .map((p) => `${l.key} ${dir} ${p}`),
        ),
      );
    expect(missing, AGAIN).toEqual([]);
  });

  it("were measured from the drawings as they are now", () => {
    const stale = looks
      .filter((l) => noted[l.key] !== lookFingerprint(l))
      .map((l) => l.key);
    expect(stale, AGAIN).toEqual([]);
  }, 120_000);
});

describe("canonicalIds", () => {
  it("names ids by their order, so a running count doesn't count as a change", () => {
    const drawn = (n: number) =>
      `<svg><defs><clipPath id="c-${n}"/><clipPath id="c-${n}0"/></defs><g clip-path="url(#c-${n})"/><use href="#c-${n}0"/></svg>`;
    expect(canonicalIds(drawn(1))).toBe(canonicalIds(drawn(7)));
    expect(canonicalIds(drawn(1))).toBe(
      '<svg><defs><clipPath id="i0"/><clipPath id="i1"/></defs><g clip-path="url(#i0)"/><use href="#i1"/></svg>',
    );
  });
});
