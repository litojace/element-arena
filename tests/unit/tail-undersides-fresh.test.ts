import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import {
  lookFingerprint,
  rigLooks,
} from "../../apps/client/src/animation/rig-drawings";
import { MEASURE_COMMAND, PRINTS } from "../../scripts/ground-line/files";

// A tail is laid on the ground by the outline it was measured to have
// (animation/on-ground.ts, docs/figures-on-ground.md): a drawing changed
// since would float over it or sink in.
it("every look's tail was measured as it is drawn now", () => {
  const now = Object.fromEntries(
    rigLooks().map((look) => [look.key, lookFingerprint(look, "tail")]),
  );
  expect(
    JSON.parse(readFileSync(PRINTS, "utf8")),
    `Measure the tails again with \`${MEASURE_COMMAND}\` and commit animation/tail-undersides.data.ts and scripts/ground-line/tail-undersides.inputs.json`,
  ).toEqual(now);
}, 120_000);
