import { readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";

/*
 * A painter in stages (StagedPaint, apps/client/src/courts/types.ts) is a
 * generator: called as a plain statement it paints nothing, silently (a raid
 * world's `paint` calling its staged `court(c)` so left the raid's floor
 * blank while this was written). So a staged painter is only ever called
 * through `yield*`, `paintEveryStage(` or `stagesOf(`, or kept to be
 * stepped (GroundTextures keeps a picture's stages and steps them a frame at
 * a time).
 */
const SRC = "apps/client/src";
const FILES = [
  ...readdirSync(`${SRC}/courts`).map((f) => `${SRC}/courts/${f}`),
  ...readdirSync(`${SRC}/world-art`).map((f) => `${SRC}/world-art/${f}`),
  ...readdirSync(`${SRC}/court-paint`).map((f) => `${SRC}/court-paint/${f}`),
  `${SRC}/arena-courts.ts`,
  `${SRC}/raid-arena-art.ts`,
].filter((f) => f.endsWith(".ts"));

const source = new Map(FILES.map((f) => [f, readFileSync(f, "utf8")]));
const generators = (text: string) =>
  [...text.matchAll(/function\*\s+(\w+)\s*\(/g)].map((m) => m[1]);
/** Exported staged painters are checked in every file; the others in their own. */
const exported = [...source.values()].flatMap((text) =>
  [...text.matchAll(/export function\*\s+(\w+)\s*\(/g)].map((m) => m[1]),
);
const ALLOWED =
  /(yield\*\s*|paintEveryStage\(|stagesOf\(|function\*\s*|\w\s*[:=]\s*)$/;

describe("staged painters", () => {
  it("there are some, and each file's are found", () => {
    expect(exported).toEqual(
      expect.arrayContaining([
        "textureStages",
        "courtFloorStages",
        "raidWorldStages",
        "illustratedRaidFloorStages",
        "paintJobStages",
      ]),
    );
    expect(
      generators(source.get(`${SRC}/courts/sandstorm-canyon.ts`)!),
    ).toEqual(expect.arrayContaining(["floor", "sandFieldStages"]));
  });

  it("are never called as a plain statement, which would paint nothing", () => {
    const bare: string[] = [];
    for (const [file, text] of source) {
      for (const name of new Set([...generators(text), ...exported])) {
        for (const m of text.matchAll(
          new RegExp(`(?<![\\w.$])${name}\\(`, "g"),
        )) {
          const before = text.slice(Math.max(0, m.index - 40), m.index);
          if (ALLOWED.test(before)) continue;
          const line = text.slice(0, m.index).split("\n").length;
          bare.push(`${file}:${line} ${name}(`);
        }
      }
    }
    expect(bare).toEqual([]);
  });
});
