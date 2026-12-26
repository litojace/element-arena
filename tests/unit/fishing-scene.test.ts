import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  FIGHT_DIR,
  PAINTED_DIR,
  inputsHash,
} from "../../scripts/fishing-scene/inputs.mjs";
import { fishAt, mouthOf } from "../../apps/client/src/plaza/fight/fish";
import { PIECES } from "../../apps/client/src/plaza/fight/pieces";
import type { FightView } from "../../apps/client/src/plaza/plaza-fishing";

// The fishing close-up's scene is painted once, by scripts/fishing-scene,
// and shipped as pictures (docs/fishing-scene.md).
const RUN =
  "npx playwright test --config scripts/fishing-scene/paint.config.ts";

describe("the fishing close-up's painted pictures", () => {
  it("are of the painters as they are now", () => {
    const noted = JSON.parse(
      readFileSync(PAINTED_DIR + "inputs.json", "utf8"),
    ).inputs;
    expect(
      noted,
      `A painter of the close-up or a brush it borrows changed (scripts/fishing-scene/inputs.mjs lists them): paint again with \`${RUN}\` and commit plaza/fight/painted/`,
    ).toBe(inputsHash());
  });

  it("has each picture by day and by night, and no other", () => {
    const want = ["sky", "land", "water", ...Object.keys(PIECES)]
      .flatMap((p) => ["day", "night"].map((t) => `plaza-fight-${p}-${t}.webp`))
      .sort();
    const onDisk = readdirSync(PAINTED_DIR).filter((f) => f.endsWith(".webp"));
    expect(onDisk.sort()).toEqual(want);
  });

  it("the game never paints it itself", () => {
    // Only the script loads the painters: no other client file imports them.
    const PAINTERS = FIGHT_DIR + "paint",
      client = join(FIGHT_DIR, "../../"),
      importers = readdirSync(client, { recursive: true, encoding: "utf8" })
        .filter((f) => f.endsWith(".ts"))
        .map((f) => join(client, f))
        .filter((f) => dirname(f) !== PAINTERS)
        .filter((f) =>
          [
            ...readFileSync(f, "utf8").matchAll(
              /(?:from|import\()\s*["'](\.[^"']+)["']/g,
            ),
          ].some(([, to]) => dirname(join(dirname(f), to)) === PAINTERS),
        );
    expect(importers).toEqual([]);
  });
});

describe("the hooked fish", () => {
  const scene = { w: 844, h: 390, calm: false } as Parameters<typeof fishAt>[1];
  const view = { progress: 0.5, thrash: true } as FightView;

  it("faces the rod whenever it breaks out", () => {
    for (let t = 0; t < 12; t += 0.13)
      expect(fishAt(view, scene, t).dir).toBe(1);
  });

  it("keeps the line at its mouth as it tips", () => {
    const f = { x: 100, y: 100, s: 1, dir: 1 },
      level = mouthOf({ ...f, tilt: 0 }),
      up = mouthOf({ ...f, tilt: -0.45 });
    expect(up.y).toBeLessThan(level.y - 15);
    expect(Math.hypot(up.x - f.x, up.y - f.y)).toBeCloseTo(
      Math.hypot(level.x - f.x, level.y - f.y),
    );
  });
});
