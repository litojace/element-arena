/** A scene the owner has said yes to stays as it was seen. */
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  addLock,
  lockFaults,
  planStamp,
  readLocks,
} from "../../scripts/series/scene-locks";

let folder: string, file: string;
const PLAN = planStamp([{ number: 1, lasts: 2 }]),
  LOCK = {
    ...{ scene: 3, commit: "abc", video: "scene-03.mp4", frames: 48 },
    ...{ plan: PLAN, yes: "2026-12-30" },
  };
beforeEach(() => {
  folder = mkdtempSync(join(tmpdir(), "scene-locks-"));
  file = join(folder, "locks.json");
  writeFileSync(join(folder, LOCK.video), "frames");
});
afterEach(() => rmSync(folder, { recursive: true }));

describe("a locked scene", () => {
  it("is fine as long as its video and its plan are the ones seen", () => {
    addLock(file, folder, LOCK);
    const [lock] = readLocks(file);
    expect(lockFaults(lock, folder, PLAN)).toEqual([]);
  });
  it("tells of a swapped or lost video, and of a changed plan", () => {
    addLock(file, folder, LOCK);
    const [lock] = readLocks(file);
    writeFileSync(join(folder, LOCK.video), "others");
    expect(lockFaults(lock, folder, PLAN)[0]).toMatch(/said yes to/);
    rmSync(join(folder, LOCK.video));
    expect(
      lockFaults(lock, folder, planStamp([{ number: 1, lasts: 3 }])),
    ).toHaveLength(2);
  });
  it("is locked once, with the day of the yes", () => {
    expect(() => addLock(file, folder, { ...LOCK, yes: "today" })).toThrow();
    addLock(file, folder, LOCK);
    expect(() => addLock(file, folder, LOCK)).toThrow(/already/);
  });
});
