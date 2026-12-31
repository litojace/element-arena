/** A scene the owner has said yes to stays as it was seen. */
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  addLock,
  keepsShot,
  lockFaults,
  planStamp,
  readLocks,
  writeShown,
} from "../../scripts/series/scene-locks";

let folder: string, file: string;
const PLAN = planStamp([{ number: 1, lasts: 2 }]),
  YES = "2026-12-30",
  SHOWN = {
    ...{ scene: 3, commit: "abc", video: "scene-03.mp4", frames: 48 },
    ...{ plan: PLAN },
  };
beforeEach(() => {
  folder = mkdtempSync(join(tmpdir(), "scene-locks-"));
  file = join(folder, "locks.json");
  writeFileSync(join(folder, SHOWN.video), "frames");
  writeShown(folder, SHOWN);
});
afterEach(() => rmSync(folder, { recursive: true }));

describe("a locked scene", () => {
  it("is fine as long as its video and its plan are the ones seen", () => {
    addLock(file, folder, 3, YES);
    const [lock] = readLocks(file);
    expect(lockFaults(lock, folder, PLAN)).toEqual([]);
  });
  it("tells of a swapped or lost video, and of a changed plan", () => {
    addLock(file, folder, 3, YES);
    const [lock] = readLocks(file);
    writeFileSync(join(folder, SHOWN.video), "others");
    expect(lockFaults(lock, folder, PLAN)[0]).toMatch(/was shown/);
    rmSync(join(folder, SHOWN.video));
    expect(
      lockFaults(lock, folder, planStamp([{ number: 1, lasts: 3 }])),
    ).toHaveLength(2);
  });
  it("is locked as it was shown, or not at all", () => {
    writeFileSync(join(folder, SHOWN.video), "others");
    expect(() => addLock(file, folder, 3, YES)).toThrow(/was shown/);
    expect(readLocks(file)).toEqual([]);
  });
  it("is locked once, with the day of the yes", () => {
    expect(() => addLock(file, folder, 3, "today")).toThrow();
    addLock(file, folder, 3, YES);
    expect(() => addLock(file, folder, 3, YES)).toThrow(/already/);
  });
  it("keeps every shot of it, but for those that are opened again", () => {
    addLock(file, folder, 3, YES);
    const [lock] = readLocks(file);
    expect(keepsShot([lock], 3, 16)).toBe(true);
    expect(keepsShot([lock], 4, 21)).toBe(false);
    const opened = [{ ...lock, opened: [16] }];
    expect(keepsShot(opened, 3, 16)).toBe(false);
    expect(keepsShot(opened, 3, 17)).toBe(true);
  });
  it("waits for the owner without a day, and takes the yes for that video only", () => {
    addLock(file, folder, 3);
    expect(readLocks(file)[0].yes).toBeUndefined();
    expect(() => addLock(file, folder, 3)).toThrow(/already/);
    addLock(file, folder, 3, YES);
    expect(readLocks(file)).toHaveLength(1);
    expect(readLocks(file)[0].yes).toBe(YES);
  });
  it("takes no yes for another video than the one that waits", () => {
    addLock(file, folder, 3);
    writeFileSync(join(folder, SHOWN.video), "others");
    writeShown(folder, SHOWN);
    expect(() => addLock(file, folder, 3, YES)).toThrow(/another video/);
    expect(readLocks(file)[0].yes).toBeUndefined();
  });
  it("takes the video with new shots in the old one's place, after a yes", () => {
    addLock(file, folder, 3, YES);
    const [lock] = readLocks(file);
    writeFileSync(file, JSON.stringify([{ ...lock, opened: [16] }]));
    expect(() => addLock(file, folder, 3, "2026-12-31")).toThrow(/still has/);
    writeFileSync(join(folder, SHOWN.video), "with new ears");
    writeShown(folder, SHOWN);
    expect(() => addLock(file, folder, 3)).toThrow(/already/);
    addLock(file, folder, 3, "2026-12-31");
    const [now] = readLocks(file);
    expect(now).toMatchObject({ yes: "2026-12-31" });
    expect(now.opened).toBeUndefined();
    expect(now.sha256).not.toBe(lock.sha256);
  });
});
