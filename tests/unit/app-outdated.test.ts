import { describe, expect, it } from "vitest";
import {
  APP_OUTDATED_MARKUP,
  AppOutdated,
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

describe("AppOutdated", () => {
  const make = (native = true) => {
    const shown: string[] = [];
    let hub = true;
    const notice = new AppOutdated({
      native: () => native,
      known: new Set(["a", "b"]),
      canShow: () => hub,
      show: (m) => shown.push(m),
    });
    return { notice, shown, setHub: (v: boolean) => (hub = v) };
  };
  it("asks once when the server has a skill this app lacks", () => {
    const { notice, shown } = make();
    notice.heard({ abilities: ["a", "b", "c"] });
    expect(shown).toEqual([APP_OUTDATED_MARKUP]);
    // Every reconnect sends it again: still once a launch.
    notice.heard({ abilities: ["a", "b", "c"] });
    notice.sync();
    expect(shown).toHaveLength(1);
  });
  it("waits for the Lobby, not over a match or a dialog", () => {
    const { notice, shown, setHub } = make();
    setHub(false);
    notice.heard({ abilities: ["c"] });
    notice.sync();
    expect(shown).toEqual([]);
    setHub(true);
    notice.sync();
    expect(shown).toHaveLength(1);
  });
  it("says nothing when up to date, or in a browser", () => {
    const current = make();
    current.notice.heard({ abilities: ["a", "b"] });
    expect(current.shown).toEqual([]);
    const browser = make(false);
    browser.notice.heard({ abilities: ["c"] });
    expect(browser.shown).toEqual([]);
  });
});
