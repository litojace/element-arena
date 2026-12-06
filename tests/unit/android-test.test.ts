import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  ANDROID_TEST,
  ANDROID_TEST_MARKUP,
  androidTestDue,
} from "../../apps/client/src/android-test";

// The Android test on Google Play is offered once in a browser on an
// Android phone, from level 2, never in the app itself, and only once the
// website's /android/ page holds the tester list's real link
// (android-test.ts; owner, 6 Dec 2026).
const SITE = path.resolve(__dirname, "../../apps/site");
const page = readFileSync(path.join(SITE, "android/index.html"), "utf8");
const home = readFileSync(path.join(SITE, "index.html"), "utf8");

describe("Android test offer", () => {
  const due = (o: Partial<Parameters<typeof androidTestDue>[0]>) =>
    androidTestDue({
      android: true,
      native: false,
      answered: false,
      level: 3,
      open: true,
      ...o,
    });
  it("is offered in a browser on an Android phone from level 2", () => {
    expect(due({})).toBe(true);
    expect(due({ level: ANDROID_TEST.fromLevel })).toBe(true);
  });
  it("waits for a new player's first match", () => {
    expect(due({ level: 1 })).toBe(false);
    expect(due({ level: undefined })).toBe(false);
  });
  it("is never offered in the app, elsewhere, twice, or while the list is closed", () => {
    expect(due({ native: true })).toBe(false);
    expect(due({ android: false })).toBe(false);
    expect(due({ answered: true })).toBe(false);
    expect(due({ open: false })).toBe(false);
    expect(due({ automated: true })).toBe(false);
  });
  it("sends players through the website's short link, which counts them", () => {
    expect(ANDROID_TEST.url).toBe("https://tussletails.com/android/");
    expect(ANDROID_TEST_MARKUP()).toContain('id="android-test-join"');
    expect(ANDROID_TEST_MARKUP()).toContain('id="android-test-later"');
  });
});

describe("the tester list's one link", () => {
  const state = page.match(/data-android-test="(soon|open)"/)?.[1];
  const groupLinks = [
    ...page.matchAll(/https:\/\/groups\.google\.com\/[^"<\s]+/g),
  ].map((m) => m[0]);
  const homeNote = home.match(/<div class="app-android"[^>]*>/)?.[0] ?? "";

  it("lives only on the website's /android/ page", () => {
    expect(state).toBeDefined();
    // The game and the home page link the page, never the group.
    expect(
      readFileSync(
        path.resolve(__dirname, "../../apps/client/src/android-test.ts"),
        "utf8",
      ),
    ).not.toMatch(/https:\/\/groups\.google\.com\//);
    expect(home).not.toMatch(/https:\/\/groups\.google\.com\//);
    expect(homeNote).toContain("data-android-test");
    expect(home).toContain('href="/android/"');
  });

  it("is a real Google Group link once open, and nothing before (no stand-in link)", () => {
    if (state === "open") {
      expect(groupLinks.length).toBeGreaterThan(0);
      for (const u of groupLinks)
        expect(u).toMatch(/^https:\/\/groups\.google\.com\/g\/[a-z0-9-]+/);
      expect(page).not.toMatch(/example|placeholder|todo|xxx/i);
    } else {
      expect(groupLinks).toEqual([]);
    }
  });

  it("the game's offer and the home page's note open together with it", () => {
    const open = state === "open";
    expect(ANDROID_TEST.open).toBe(open);
    expect(/\shidden[\s>]/.test(homeNote)).toBe(!open);
  });
});
