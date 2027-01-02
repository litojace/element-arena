import { describe, expect, it } from "vitest";
import { COURTS_VERSION } from "@arena/shared";
import { RAID_DOORS_VERSION } from "../../packages/shared/src/raid-doors";
import { SPIRE_RARES_VERSION } from "../../packages/shared/src/spire-rares";
import { socketAuth } from "../../apps/client/src/networking/client-caps";
import { SNAPSHOT_AUTH } from "../../apps/client/src/networking/snapshot-stream";
import { mainSourceText } from "./source-files";

/*
 * The connection's auth carries what this build can read (client-caps.ts).
 * Signing in replaces the auth with the new token: a copy written by hand
 * once dropped the capabilities, so every real player counted as an old
 * build and every room played the old courts (review, 4 Dec).
 */
describe("the connection's auth", () => {
  it("carries the token, the delta ask and every capability", () => {
    expect(socketAuth("tok")).toEqual({
      accessToken: "tok",
      ...SNAPSHOT_AUTH,
      courts: COURTS_VERSION,
      rares: SPIRE_RARES_VERSION,
      doors: RAID_DOORS_VERSION,
    });
    expect(socketAuth(null).courts).toBe(COURTS_VERSION);
  });

  it("is only ever built by socketAuth in the client", () => {
    // main.ts and the folders its code moves to (source-files.ts).
    const main = mainSourceText();
    const sets = [...main.matchAll(/socket\.auth\s*=\s*([^;]+);/g)].map((m) =>
      m[1].trim(),
    );
    expect(sets.length).toBeGreaterThan(0);
    for (const set of sets) expect(set).toMatch(/^socketAuth\(/);
    // The socket's first auth too.
    expect(main).toMatch(/auth:\s*socketAuth\(null\)/);
  });
});
