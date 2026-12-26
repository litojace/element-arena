// Where the marks' places live (docs/pattern-marks.md).
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import type { MarkSpots } from "../../apps/client/src/skins/mark-spots";

const SPOTS_FILE = fileURLToPath(
  new URL("../../apps/client/src/skins/mark-spots.data.ts", import.meta.url),
);
export const PLACE_COMMAND =
  "npx playwright test --config scripts/mark-spots/playwright.config.ts";
const HEAD = `// Made by scripts/mark-spots (docs/pattern-marks.md). Don't edit: change the
// art and place them again.
import type { MarkSpots } from "./mark-spots";
export const MARK_SPOTS: MarkSpots = JSON.parse(
  '`;
const TAIL = `',
);
`;

export function readSpots(): MarkSpots {
  const text = readFileSync(SPOTS_FILE, "utf8");
  if (!text.startsWith(HEAD) || !text.endsWith(TAIL))
    throw new Error(`${SPOTS_FILE} isn't as place.spec.ts writes it`);
  return JSON.parse(text.slice(HEAD.length, -TAIL.length));
}
/** Save them, skins in order, so a rerun with nothing changed writes the same. */
export function writeSpots(spots: MarkSpots) {
  const sorted = Object.fromEntries(
    Object.keys(spots)
      .sort()
      .map((skin) => [skin, spots[skin]]),
  );
  writeFileSync(SPOTS_FILE, HEAD + JSON.stringify(sorted) + TAIL);
}
