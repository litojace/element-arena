import { describe, expect, it } from "vitest";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

// The Android app (docs/android-app.md). Its build runs in GitHub Actions
// (.github/workflows/android.yml); these read the project files it builds.
const android = "apps/client/android/";
const read = (path: string) => readFileSync(android + path, "utf8");
const manifest = read("app/src/main/AndroidManifest.xml");
const variables = read("variables.gradle");
const sdk = (name: string) =>
  Number(variables.match(new RegExp(`${name} = (\\d+)`))?.[1]);

describe("the Android app", () => {
  it("targets the API level Google Play requires (36 since 31 Aug 2026)", () => {
    expect(sdk("targetSdkVersion")).toBeGreaterThanOrEqual(36);
    expect(sdk("compileSdkVersion")).toBeGreaterThanOrEqual(
      sdk("targetSdkVersion"),
    );
    expect(sdk("minSdkVersion")).toBeGreaterThanOrEqual(24);
  });

  it("uses the same Capacitor as the iPhone app", () => {
    const pkg = JSON.parse(readFileSync("apps/client/package.json", "utf8"));
    expect(pkg.dependencies["@capacitor/android"]).toBe(
      pkg.dependencies["@capacitor/core"],
    );
    expect(pkg.dependencies["@capacitor/ios"]).toBe(
      pkg.dependencies["@capacitor/core"],
    );
  });

  it("stays landscape, as a game, on phones, tablets and foldables", () => {
    expect(manifest).toContain('android:screenOrientation="sensorLandscape"');
    // Android 16+ ignores the orientation of apps on large screens, except
    // games (docs/android-app.md, "Tablets and foldables").
    expect(manifest).toContain('android:appCategory="game"');
  });

  it("keeps the package name the iPhone app's bundle ID", () => {
    const config = readFileSync("apps/client/capacitor.config.ts", "utf8");
    const id = config.match(/appId: "([^"]+)"/)?.[1];
    expect(id).toBe("com.litojace.elementarena");
    expect(read("app/build.gradle")).toContain(`applicationId "${id}"`);
  });

  it("keeps the screen on and the bars hidden", () => {
    const activity = read(
      "app/src/main/java/com/litojace/elementarena/MainActivity.java",
    );
    expect(activity).toContain("FLAG_KEEP_SCREEN_ON");
    expect(activity).toContain("WindowInsetsCompat.Type.systemBars()");
    expect(activity).toContain("onWindowFocusChanged");
  });

  it("never commits the upload key or its passwords", () => {
    const ignore = read(".gitignore");
    for (const pattern of ["*.jks", "*.keystore", "keystore.properties"])
      expect(ignore).toContain(pattern);
    const tracked = execFileSync("git", ["ls-files", android], {
      encoding: "utf8",
    });
    expect(tracked).not.toMatch(/\.(jks|keystore)$/m);
    // Release signing reads the key from the environment only.
    const gradle = read("app/build.gradle");
    expect(gradle).not.toMatch(/storePassword\s+["']/);
    expect(gradle).toContain("ANDROID_KEYSTORE_PATH");
  });

  it("has the game's icon, not Capacitor's", () => {
    // scripts/generate-icons.mjs draws them; the template's defaults are gone.
    expect(
      read("app/src/main/res/values/ic_launcher_background.xml"),
    ).toContain("#0B1020");
    const tracked = execFileSync("git", ["ls-files", android], {
      encoding: "utf8",
    });
    expect(tracked).toContain("res/mipmap-xxxhdpi/ic_launcher_foreground.png");
    expect(tracked).not.toContain("drawable-v24/ic_launcher_foreground.xml");
  });
});
