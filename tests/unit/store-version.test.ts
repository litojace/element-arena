import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { compareVersions } from "../../apps/client/src/app-outdated";

/*
 * The version players see in the stores. It is written three times (twice in
 * the Xcode project, for Debug and Release, and once for Android), and the
 * iPhone app compares its own with the App Store's to offer an update: one
 * left behind would ask players to install what they already have.
 */
const all = (path: string, pattern: RegExp) =>
  [...readFileSync(path, "utf8").matchAll(pattern)].map((m) => m[1]);
const ios = all(
  "apps/client/ios/App/App.xcodeproj/project.pbxproj",
  /MARKETING_VERSION = ([^;]+);/g,
);
const android = all(
  "apps/client/android/app/build.gradle",
  /versionName "([^"]+)"/g,
);
/** The last version on the App Store that takes no more builds. */
const RELEASED = "1.2";

describe("the stores' version", () => {
  it("is the same for iPhone, in Debug and Release, and Android", () => {
    expect(ios).toHaveLength(2);
    expect(android).toHaveLength(1);
    expect(new Set([...ios, ...android]).size).toBe(1);
  });
  it("is newer than the one already out", () => {
    expect(compareVersions(ios[0], RELEASED)).toBeGreaterThan(0);
  });
});
