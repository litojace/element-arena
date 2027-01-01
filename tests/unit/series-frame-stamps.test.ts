/** A film holds no frame older than the code that draws it. */
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { codeStamp, openStamps } from "../../scripts/series/frame-stamps";

let folder: string;
beforeEach(() => {
  folder = mkdtempSync(join(tmpdir(), "frame-stamps-"));
});
afterEach(() => rmSync(folder, { recursive: true }));

describe("the stamps of filmed frames", () => {
  it("finds the frames filmed before the code changed, and those unknown", () => {
    const stamps = openStamps(folder);
    for (const frame of [0, 1, 2]) stamps.mark(frame, "old");
    for (const frame of [0, 1]) stamps.mark(frame, "new");
    stamps.save();
    const again = openStamps(folder);
    expect(again.isBy(1, "new")).toBe(true);
    expect(again.olderThan("new", 0, 4)).toEqual([2, 3]);
  });

  it("keeps what another take marked in the same folder meanwhile", () => {
    const one = openStamps(folder),
      other = openStamps(folder);
    one.mark(1, "new");
    one.save();
    other.mark(2, "new");
    other.save();
    expect(openStamps(folder).olderThan("new", 1, 3)).toEqual([]);
  });

  it("changes with any drawing file, not with a note or a still beside it", () => {
    const write = (path: string, text: string) =>
      writeFileSync(join(folder, path), text);
    mkdirSync(join(folder, "episode/shots"), { recursive: true });
    write("episode/door.ts", "x = 1");
    const before = codeStamp(folder, ["episode"]);
    write("episode/notes.md", "a note");
    write("episode/shots/01.jpg", "a still");
    expect(codeStamp(folder, ["episode"])).toBe(before);
    write("episode/door.ts", "x = 2");
    expect(codeStamp(folder, ["episode"])).not.toBe(before);
  });
});
