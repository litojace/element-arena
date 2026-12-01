import { describe, expect, it } from "vitest";
import {
  APP_COMING_MARKUP,
  AppOutdated,
  type AppNotice,
  appUpdateMarkup,
  compareVersions,
  storeOffer,
  unknownAbilityIds,
} from "../../apps/client/src/app-outdated";
import { ABILITY_IDS, CHARACTERS } from "../../packages/shared/src/index";

// The iPhone app carries its own client; the server moves on. On 1 Dec 2026
// a 29 Nov app froze on Terradon's new Bedrock Pillar. The app now hears
// every ability id the server knows and, if one is new to it, says once
// that a newer version is out.

describe("unknownAbilityIds", () => {
  const known = new Set(ABILITY_IDS);
  it("is empty when the server knows nothing this build doesn't", () => {
    expect(unknownAbilityIds({ abilities: [...ABILITY_IDS] }, known)).toEqual(
      [],
    );
  });
  it("names the ids this build has never heard of", () => {
    expect(
      unknownAbilityIds(
        { abilities: [ABILITY_IDS[0], "a-skill-from-tomorrow"] },
        known,
      ),
    ).toEqual(["a-skill-from-tomorrow"]);
  });
  it("ignores anything malformed", () => {
    for (const sent of [null, undefined, 5, {}, { abilities: "x" }])
      expect(unknownAbilityIds(sent, known)).toEqual([]);
    expect(
      unknownAbilityIds({ abilities: [7, null, "y".repeat(65)] }, known),
    ).toEqual([]);
  });
  it("lists every champion's skills", () => {
    for (const c of Object.values(CHARACTERS))
      for (const a of [c.basic, ...c.skills])
        expect(ABILITY_IDS, a.id).toContain(a.id);
  });
});

describe("compareVersions", () => {
  it("reads each part as a number", () => {
    expect(compareVersions("1.10", "1.9")).toBeGreaterThan(0);
    expect(compareVersions("1.0", "1.0.1")).toBeLessThan(0);
    expect(compareVersions("1.2", "1.2.0")).toBe(0);
    expect(compareVersions("2", "1.99")).toBeGreaterThan(0);
  });
});

describe("storeOffer", () => {
  const url = "https://apps.apple.com/app/id6834571864";
  it("takes a version and the App Store page", () => {
    expect(storeOffer({ version: "1.2", url })).toEqual({
      version: "1.2",
      url,
    });
  });
  it("takes nothing else", () => {
    for (const sent of [
      null,
      { version: null, url },
      { version: "1.2<b>", url },
      { version: "1.2", url: "https://example.com/app" },
      { version: "1.2" },
    ])
      expect(storeOffer(sent)).toBeNull();
  });
});

describe("AppOutdated", () => {
  const STORE = "https://apps.apple.com/app/id6834571864";
  const make = (
    o: { native?: boolean; ios?: boolean; installed?: string } = {},
  ) => {
    const shown: AppNotice[] = [];
    let hub = true;
    const notice = new AppOutdated({
      native: () => o.native ?? true,
      ios: () => o.ios ?? true,
      installedVersion: async () => o.installed ?? "1.0",
      known: new Set(["a", "b"]),
      canShow: () => hub,
      show: (n) => shown.push(n),
    });
    return { notice, shown, setHub: (v: boolean) => (hub = v) };
  };
  /** Lets the installed version's promise settle. */
  const tick = () => new Promise((r) => setTimeout(r, 0));

  it("offers the App Store's newer version, with its page, once a launch", async () => {
    const { notice, shown } = make({ installed: "1.0" });
    await tick();
    notice.heard({ abilities: ["a", "b"] });
    notice.heardStore({ version: "1.1", url: STORE });
    expect(shown).toEqual([
      { kind: "store", markup: appUpdateMarkup("1.1"), url: STORE },
    ]);
    // Every reconnect sends both again: still once a launch.
    notice.heardStore({ version: "1.1", url: STORE });
    notice.heard({ abilities: ["a", "b", "c"] });
    notice.sync();
    expect(shown).toHaveLength(1);
  });

  it("says an update is on its way when the server is ahead but the store isn't", async () => {
    for (const store of [
      { version: null, url: STORE }, // not on the App Store yet
      { version: "1.0", url: STORE }, // the update is still in review
      { version: "0.9", url: STORE }, // a TestFlight build ahead of the store
    ]) {
      const { notice, shown } = make({ installed: "1.0" });
      await tick();
      notice.heard({ abilities: ["a", "b", "c"] });
      // Not before the store has answered: it might have the update.
      expect(shown).toEqual([]);
      notice.heardStore(store);
      expect(shown).toEqual([{ kind: "coming", markup: APP_COMING_MARKUP }]);
    }
  });

  it("still offers the store's version after saying one is on its way", async () => {
    const { notice, shown } = make({ installed: "1.0" });
    await tick();
    notice.heard({ abilities: ["c"] });
    notice.heardStore({ version: null, url: STORE });
    notice.heardStore({ version: "1.1", url: STORE });
    expect(shown.map((n) => n.kind)).toEqual(["coming", "store"]);
  });

  it("waits for the Lobby, not over a match or a dialog", async () => {
    const { notice, shown, setHub } = make();
    await tick();
    setHub(false);
    notice.heardStore({ version: "2.0", url: STORE });
    notice.sync();
    expect(shown).toEqual([]);
    setHub(true);
    notice.sync();
    expect(shown).toHaveLength(1);
  });

  it("says nothing when up to date, in a browser, or with no store offer off iPhone", async () => {
    const current = make({ installed: "1.1" });
    await tick();
    current.notice.heard({ abilities: ["a", "b"] });
    current.notice.heardStore({ version: "1.1", url: STORE });
    expect(current.shown).toEqual([]);
    const browser = make({ native: false });
    await tick();
    browser.notice.heard({ abilities: ["c"] });
    browser.notice.heardStore({ version: "9.0", url: STORE });
    expect(browser.shown).toEqual([]);
    const android = make({ ios: false });
    await tick();
    android.notice.heardStore({ version: "9.0", url: STORE });
    expect(android.shown).toEqual([]);
  });
});
