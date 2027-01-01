/** Where the measured undersides of the tails live, and how they are kept. */
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import type { Undersides } from "../../apps/client/src/animation/on-ground";

const file = (path: string) => fileURLToPath(new URL(path, import.meta.url));
/** What the game reads. */
const DATA = file("../../apps/client/src/animation/tail-undersides.data.ts");
/** Each look's fingerprint when it was measured (not loaded by the game). */
export const PRINTS = file("./tail-undersides.inputs.json");
export const MEASURE_COMMAND =
  "npx playwright test --config scripts/ground-line/playwright.config.ts undersides";

const same = (a: unknown, b: unknown) =>
  JSON.stringify(a) === JSON.stringify(b);
/** A skin keeps only the views its tail isn't its champion's own in. */
function compact(looks: Undersides): Undersides {
  return Object.fromEntries(
    Object.entries(looks).flatMap(([key, views]) => {
      const own = looks[key.split("~")[0]];
      if (own === views) return [[key, views]];
      const kept = Object.entries(views).filter(
        ([view, points]) => !same(points, own[view as keyof typeof own]),
      );
      return kept.length ? [[key, Object.fromEntries(kept)]] : [];
    }),
  );
}
export function writeUndersides(
  looks: Undersides,
  prints: Record<string, string>,
) {
  writeFileSync(
    DATA,
    `// Measured by scripts/ground-line. Don't edit: change the art, measure again.
import type { Undersides } from "./on-ground";
export const UNDERSIDES: Undersides = JSON.parse(
  '${JSON.stringify(compact(looks))}',
);
`,
  );
  writeFileSync(PRINTS, JSON.stringify(prints, null, 1) + "\n");
}
