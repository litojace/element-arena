import { readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";

/*
 * A picture's pure work over frames (Prepare, apps/client/src/courts/types.ts)
 * is a generator: called as a plain statement it does nothing, silently (a
 * raid world's `paint` calling a generator `court(c)` so left a floor blank
 * while #1412 was reworked). So a generator here is only ever called through
 * `yield*` or `finish(`, or kept to be stepped (GroundTextures keeps a
 * picture's steps and runs them a frame at a time).
 */
const SRC = "apps/client/src";
const FILES = [
  ...readdirSync(`${SRC}/courts`).map((f) => `${SRC}/courts/${f}`),
  ...readdirSync(`${SRC}/court-paint`).map((f) => `${SRC}/court-paint/${f}`),
  `${SRC}/arena-courts.ts`,
].filter((f) => f.endsWith(".ts"));

const source = new Map(FILES.map((f) => [f, readFileSync(f, "utf8")]));
const generators = (text: string) =>
  [...text.matchAll(/function\*\s+(\w+)\s*\(/g)].map((m) => m[1]);
/** Exported generators are checked in every file; the others in their own. */
const exported = [...source.values()].flatMap((text) =>
  [...text.matchAll(/export function\*\s+(\w+)\s*\(/g)].map((m) => m[1]),
);
const ALLOWED = /(yield\*\s*|finish\(|function\*\s*|\w\s*[:=]\s*)$/;

describe("pure work over frames", () => {
  it("there is some, and each file's is found", () => {
    expect(exported).toEqual(
      expect.arrayContaining([
        "texelStages",
        "prepareCourtFloor",
        "prepareCourtSurround",
        "paintJobStages",
      ]),
    );
    expect(
      generators(source.get(`${SRC}/courts/sandstorm-canyon.ts`)!),
    ).toEqual(expect.arrayContaining(["prepareFloor", "prepareSandField"]));
  });

  it("is never called as a plain statement, which would do nothing", () => {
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
