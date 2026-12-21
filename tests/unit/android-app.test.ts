/**
 * The Android app (docs/android-app.md): what it offers, and the native
 * project's settings that keep it the same game as on iPhone without
 * selling anything or holding a key.
 */
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import config from "../../apps/client/capacitor.config";
import { answerBack } from "../../apps/client/src/native-app/android-back";
import {
  appleSignInHere,
  storeSellsHere,
} from "../../apps/client/src/native-app/app-platform";

const read = (path: string) => readFileSync(path, "utf8");
const android = "apps/client/android/";
const manifest = read(`${android}app/src/main/AndroidManifest.xml`);
const gradle = read(`${android}app/build.gradle`);

describe("what each build offers", () => {
  it("sells the Founder pack only in the iPhone app", () => {
    expect(storeSellsHere("ios")).toBe(true);
    expect(storeSellsHere("android")).toBe(false);
    expect(storeSellsHere(undefined)).toBe(false);
  });
  it("offers Sign in with Apple on the website and iPhone, not Android", () => {
    expect(appleSignInHere(undefined)).toBe(true);
    expect(appleSignInHere("ios")).toBe(true);
    expect(appleSignInHere("android")).toBe(false);
  });
});

describe("Android's Back", () => {
  const run = (taken: boolean) => {
    const calls: string[] = [];
    answerBack({
      escape: () => (calls.push("escape"), taken),
      closeTopDialog: () => calls.push("dialog"),
    });
    return calls;
  };
  it("is the game's Escape first", () => {
    expect(run(true)).toEqual(["escape"]);
  });
  it("closes the top native dialog when no screen took Escape", () => {
    expect(run(false)).toEqual(["escape", "dialog"]);
  });
});

describe("the Android project", () => {
  it("is the same app id as the iPhone app", () => {
    expect(config.appId).toBe("com.litojace.elementarena");
    expect(gradle).toContain(`applicationId "${config.appId}"`);
    expect(gradle).toContain(`namespace = "${config.appId}"`);
    expect(
      read(
        `${android}app/src/main/java/${config.appId.replaceAll(".", "/")}/MainActivity.java`,
      ),
    ).toContain(`package ${config.appId};`);
  });

  it("takes every native plugin but the store's", () => {
    const deps = Object.keys(
      (
        JSON.parse(read("apps/client/package.json")) as {
          dependencies: Record<string, string>;
        }
      ).dependencies,
    );
    const platformPackages = [
      "@capacitor/core",
      "@capacitor/ios",
      "@capacitor/android",
    ];
    const plugins = deps.filter(
      (d) =>
        (d.startsWith("@capacitor/") || d.startsWith("@capgo/")) &&
        !platformPackages.includes(d),
    );
    expect(plugins).toContain("@capgo/native-purchases");
    expect([...(config.android?.includePlugins ?? [])].sort()).toEqual(
      plugins.filter((p) => p !== "@capgo/native-purchases").sort(),
    );
  });

  it("asks for no billing permission and plays in landscape", () => {
    expect(manifest).not.toMatch(/BILLING/);
    expect(manifest).toContain('android:screenOrientation="sensorLandscape"');
    expect(manifest).toContain("android.permission.INTERNET");
  });

  it("keeps the sign-in out of backups and is a game", () => {
    expect(manifest).toContain('android:allowBackup="false"');
    expect(manifest).toContain(
      'android:dataExtractionRules="@xml/data_extraction_rules"',
    );
    expect(manifest).toContain('android:appCategory="game"');
    const rules = read(
      `${android}app/src/main/res/xml/data_extraction_rules.xml`,
    );
    for (const part of ["cloud-backup", "device-transfer"])
      expect(rules).toMatch(
        new RegExp(`<${part}>[\\s\\S]*sharedpref[\\s\\S]*</${part}>`),
      );
  });

  it("reads the upload key from the environment only", () => {
    expect(gradle).toMatch(/System\.getenv\("ANDROID_KEYSTORE_PATH"\)/);
    for (const field of ["storePassword", "keyAlias", "keyPassword"])
      expect(gradle).toMatch(
        new RegExp(`${field} System\\.getenv\\("ANDROID_[A-Z_]+"\\)`),
      );
    for (const ignore of [".gitignore", `${android}.gitignore`]) {
      const lines = read(ignore).split("\n");
      expect(lines).toContain("*.jks");
      expect(lines).toContain("*.keystore");
    }
    const tracked = execFileSync("git", ["ls-files"], { encoding: "utf8" });
    expect(tracked).not.toMatch(/\.(jks|keystore)$/m);
  });
});
