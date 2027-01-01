/**
 * The Android app (docs/android-app.md): what it offers, and the native
 * project's settings that keep it the same game as on iPhone without
 * selling anything or holding a key.
 */
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import type { Phase, Snapshot } from "@arena/shared";
import { describe, expect, it, vi } from "vitest";
import config from "../../apps/client/capacitor.config";
import { onStateChange, setState } from "../../apps/client/src/app/app-state";
import {
  matchNetworkFollower,
  matchWantsNetwork,
} from "../../apps/client/src/native-app/match-network";
import { signInWithGoogleNatively } from "../../apps/client/src/native-app/google-sign-in";
import { answerBack } from "../../apps/client/src/native-app/android-back";
import {
  appleSignInHere,
  googleSignInHere,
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
  it("offers Google in Apple's place on Android only, once it is set up", () => {
    const id = "1-a.apps.googleusercontent.com";
    expect(googleSignInHere("android", id)).toBe(true);
    expect(googleSignInHere("android", "")).toBe(false);
    expect(googleSignInHere("ios", id)).toBe(false);
    expect(googleSignInHere(undefined, id)).toBe(false);
  });
});

describe("Google's sign-in sheet", () => {
  it("gives Google the nonce's SHA-256 and Supabase the nonce", async () => {
    let asked = "";
    const google = await signInWithGoogleNatively({
      authorize: ({ nonce }) => {
        asked = nonce;
        return Promise.resolve({ identityToken: "token" });
      },
    });
    expect(google?.identityToken).toBe("token");
    expect(google?.nonce).toMatch(/^[0-9a-f]{64}$/);
    expect(asked).toBe(
      createHash("sha256").update(google!.nonce).digest("hex"),
    );
  });
  it("is quiet when closed, and passes on a real failure", async () => {
    const failing = (code: string) => ({
      authorize: () =>
        Promise.reject(Object.assign(new Error("sheet"), { code })),
    });
    expect(await signInWithGoogleNatively(failing("cancelled"))).toBeNull();
    await expect(signInWithGoogleNatively(failing("failed"))).rejects.toThrow(
      "sheet",
    );
  });
  it("is registered in the app before its bridge starts", () => {
    const java = `${android}app/src/main/java/com/litojace/elementarena/`;
    expect(read(`${java}GoogleSignInPlugin.java`)).toContain(
      '@CapacitorPlugin(name = "GoogleSignIn")',
    );
    expect(read(`${java}MainActivity.java`)).toMatch(
      /registerPlugin\(GoogleSignInPlugin\.class\);[\s\S]*super\.onCreate/,
    );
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

  it("targets the Android version Google Play asks of new apps", () => {
    // Android 16 (API 36) since 31 Aug 2026: Play refuses an upload below it.
    const variables = read(`${android}variables.gradle`);
    for (const name of ["compileSdkVersion", "targetSdkVersion"]) {
      const api = Number(variables.match(new RegExp(`${name} = (\\d+)`))?.[1]);
      expect(api, name).toBeGreaterThanOrEqual(36);
    }
    expect(gradle).toContain(
      "targetSdkVersion rootProject.ext.targetSdkVersion",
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

describe("low-latency Wi-Fi during a match", () => {
  it("wants it from the briefing to the last intermission only", () => {
    for (const phase of ["briefing", "countdown", "playing", "intermission"])
      expect(matchWantsNetwork(phase as Phase)).toBe(true);
    for (const phase of ["lobby", "paused", "finished", undefined])
      expect(matchWantsNetwork(phase as Phase | undefined)).toBe(false);
  });

  it("asks the plugin once per change, and never throws", async () => {
    const calls: string[] = [];
    const follow = matchNetworkFollower({
      hold: () => (calls.push("hold"), Promise.resolve()),
      release: () => (
        calls.push("release"),
        Promise.reject(new Error("no plugin"))
      ),
    });
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    for (const phase of [
      undefined,
      "lobby",
      "briefing",
      "countdown",
      "playing",
      "playing",
      "intermission",
      "playing",
      "finished",
      "lobby",
      undefined,
    ] as (Phase | undefined)[])
      follow(phase);
    await Promise.resolve();
    expect(calls).toEqual(["hold", "release"]);
    expect(warn).toHaveBeenCalledOnce();
    warn.mockRestore();
  });

  it("hears every write of the room's state", () => {
    const heard: (string | undefined)[] = [];
    const stop = onStateChange((next) => heard.push(next?.phase));
    setState({ phase: "playing" } as Snapshot);
    setState(undefined);
    stop();
    setState({ phase: "lobby" } as Snapshot);
    expect(heard).toEqual(["playing", undefined]);
  });

  it("holds Android's low-latency lock, only in the foreground", () => {
    const plugin = read(
      `${android}app/src/main/java/com/litojace/elementarena/MatchNetworkPlugin.java`,
    );
    expect(plugin).toContain("WIFI_MODE_FULL_LOW_LATENCY");
    expect(plugin).toContain('LOCK_TAG = "arena-match"');
    expect(plugin).toMatch(/handleOnPause\(\)[\s\S]*?drop\(\)/);
    expect(plugin).toMatch(
      /handleOnResume\(\)[\s\S]*?if \(wanted\) acquire\(\)/,
    );
    expect(manifest).toContain("android.permission.WAKE_LOCK");
    const activity = read(
      `${android}app/src/main/java/com/litojace/elementarena/MainActivity.java`,
    );
    expect(activity).toMatch(
      /registerPlugin\(MatchNetworkPlugin\.class\);\s*super\.onCreate/,
    );
  });
});
