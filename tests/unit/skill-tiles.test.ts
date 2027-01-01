import { existsSync, readFileSync, readdirSync } from "node:fs";
import { expect, it } from "vitest";
import { PAINTED, printOf, tiles } from "../../scripts/skill-tiles/tiles";

// The skill and rite tiles are painted once, by scripts/skill-tiles, and
// shipped as pictures (docs/skill-tiles.md).
const RUN = "npx tsx scripts/skill-tiles/paint.mts";
const all = tiles();

it("are painted from the drawings as they are now", () => {
  const prints = JSON.parse(readFileSync(`${PAINTED}prints.json`, "utf8"));
  const now = Object.fromEntries(
    [...all].map(([id, svg]) => [id, printOf(svg)]),
  );
  expect(
    prints,
    `A tile's drawing, or an effect it calls, changed: run \`${RUN}\` and commit skill-things/painted/`,
  ).toEqual(now);
});

it("has one picture for each of the ninety skills, twelve raid rites, fifteen blessings and fifty-six boss attacks", () => {
  expect(all.size).toBe(173);
  expect(
    readdirSync(PAINTED)
      .filter((f) => f.endsWith(".webp"))
      .sort(),
  ).toEqual([...all.keys()].map((id) => `tile-${id}.webp`).sort());
  expect(new Set(all.values()).size).toBe(all.size);
});

it("keeps the drawings out of the game: it loads the pictures only", () => {
  const src = new URL("../../apps/client/src/", import.meta.url).pathname;
  const users = readdirSync(src, { recursive: true, encoding: "utf8" })
    .filter((f) => f.endsWith(".ts") && !f.startsWith("skill-things/"))
    .filter((f) =>
      /from "[^"]*skill-things\//.test(readFileSync(src + f, "utf8")),
    );
  expect(users).toEqual([]);
  expect(existsSync(`${src}skill-things/tile.ts`)).toBe(true);
});
