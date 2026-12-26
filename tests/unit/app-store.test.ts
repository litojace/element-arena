import { describe, expect, it } from "vitest";
import {
  APP_STORE_URL,
  appStoreLookup,
  versionFromLookup,
} from "../../apps/server/src/app-store";

// The server asks Apple's public lookup which version of the iPhone app is
// on the App Store, for app-outdated.ts (owner, 1 Dec 2026).
describe("versionFromLookup", () => {
  it("reads the version on sale", () => {
    expect(
      versionFromLookup({ resultCount: 1, results: [{ version: "1.2.3" }] }),
    ).toBe("1.2.3");
  });
  it("is null before the game is on the store, or for anything odd", () => {
    for (const body of [
      { resultCount: 0, results: [] },
      null,
      {},
      { results: [{ version: 12 }] },
      { results: [{ version: "1.0<script>" }] },
    ])
      expect(versionFromLookup(body)).toBeNull();
  });
});

describe("appStoreLookup", () => {
  const answer = (version: string) =>
    new Response(JSON.stringify({ resultCount: 1, results: [{ version }] }));

  it("asks Apple about this app, once at a time, and keeps the answer", async () => {
    let clock = 0,
      calls = 0,
      asked = "";
    const lookup = appStoreLookup(
      async (url) => {
        calls++;
        asked = url;
        return answer("1.1");
      },
      () => clock,
    );
    const [a, b] = await Promise.all([lookup(), lookup()]);
    expect([a, b]).toEqual(["1.1", "1.1"]);
    expect(calls).toBe(1);
    expect(asked).toBe(
      "https://itunes.apple.com/lookup?id=6834571864&country=us",
    );
    clock += 10 * 60_000;
    await lookup();
    expect(calls).toBe(1);
    clock += 6 * 60_000;
    await lookup();
    expect(calls).toBe(2);
  });

  it("keeps the last answer when Apple can't be reached, and tries again soon", async () => {
    let clock = 0,
      fail = false;
    const lookup = appStoreLookup(
      async () => {
        if (fail) throw new Error("offline");
        return answer("1.1");
      },
      () => clock,
    );
    expect(await lookup()).toBe("1.1");
    fail = true;
    clock += 16 * 60_000;
    expect(await lookup()).toBe("1.1");
    fail = false;
    clock += 3 * 60_000;
    expect(await lookup()).toBe("1.1");
  });

  it("links to the game's App Store page", () => {
    expect(APP_STORE_URL).toBe("https://apps.apple.com/app/id6834571864");
  });
});
