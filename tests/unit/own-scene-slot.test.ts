import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";
import type { Economy } from "../../packages/shared/src/shop";
import {
  fitView,
  fittingRoomParts,
  type FitData,
  type FitView,
} from "../../apps/client/src/screens/fitting-room-view";
import { ownSceneIn } from "../../apps/client/src/screens/own-scene-slot";
import {
  ownSceneKey,
  ownSceneOfKey,
} from "../../apps/client/src/skins/own-scene";
import { fighters as en } from "../../apps/client/src/i18n/areas/fighters/en";
import es from "../../apps/client/src/i18n/areas/fighters/es";
import ja from "../../apps/client/src/i18n/areas/fighters/ja";
import ko from "../../apps/client/src/i18n/areas/fighters/ko";
import vi from "../../apps/client/src/i18n/areas/fighters/vi";
import zh from "../../apps/client/src/i18n/areas/fighters/zh-Hans";

/**
 * With a skin that brings its own Entrance or Victory, the Wardrobe names it
 * where it used to say "No victory", and says whose place a piece picked
 * instead takes: nobody should think the skin lost its scene.
 */
const PIRATE = "voltkit-sky-pirates";
const data = (
  victory?: string,
  owned = [PIRATE, "winter-victory"],
): FitData => ({
  economy: {
    balance: 0,
    owned,
    picks: { day: "2026-12-25", items: [], deal: "" },
    trialWins: {},
    shards: {},
    awakening: {},
    looks: { voltkit: { skin: PIRATE, stage: 1 } },
    missions: [],
    rerolled: false,
    streak: 0,
    today: { raidClears: 0, pvpMatches: 0 },
  } as unknown as Economy,
  progress: null,
  look: victory ? { victory: victory as never } : {},
});
const parts = (d: FitData, extra: Partial<FitView> = {}) =>
  fittingRoomParts(
    fitView("wardrobe", "voltkit", { slot: "victory", ...extra }),
    d,
  );
/** The markup of the "none" tile, and of the Victory slot's button. */
const none = (body: string) =>
  /<button[^>]*data-ui-item="none"[\s\S]*?<\/button>/.exec(body)![0];
const slotButton = (body: string) =>
  /<button[^>]*data-fit-slot="victory"[\s\S]*?<\/button>/.exec(body)![0];

describe("a skin's own scene in the Wardrobe", () => {
  it("is what an empty slot holds, named and pictured", () => {
    const { body } = parts(data());
    for (const html of [none(body), slotButton(body)]) {
      expect(html).toContain("Sky-ship victory");
      expect(html).toContain(`data-cosmetic="own-victory:${PIRATE}"`);
      expect(html).toContain('data-rarity="legendary"');
    }
    expect(none(body)).toContain("Equipped");
    expect(body).not.toContain("No victory");
    expect(body).toContain(en["fighters.wardrobe.own.note"]);
    // The one bought and the skin's own.
    expect(body).toContain("2 owned");
  });

  it("holds a Legendary skin's entrance the same way", () => {
    const { body } = parts(data(), { slot: "entrance" });
    expect(none(body)).toContain("Sky-cannon entrance");
    expect(none(body)).toContain(`data-cosmetic="own-entrance:${PIRATE}"`);
    expect(body).not.toContain("No entrance");
  });

  it("is still there, and yours, while a piece picked takes its place", () => {
    const { body } = parts(data("winter-victory"));
    expect(none(body)).toContain("Sky-ship victory");
    expect(none(body)).toContain("Owned");
    expect(slotButton(body)).toContain("Snow-globe victory");
    expect(body).toContain("skin&#39;s own Sky-ship victory");
    expect(body).not.toContain(en["fighters.wardrobe.own.note"]);
  });

  it("is named in what Equip would change, both ways", () => {
    expect(
      parts(data(), { tryOn: { victory: "winter-victory" } }).foot,
    ).toContain("Victory: Sky-ship victory → Snow-globe victory");
    expect(
      parts(data("winter-victory"), { tryOn: { victory: null } }).foot,
    ).toContain("Victory: Snow-globe victory → Sky-ship victory");
  });

  it("isn't called yours with a skin that is only tried on", () => {
    const { body } = parts(data("winter-victory", ["winter-victory"]), {
      tryOn: { champion: PIRATE },
    });
    expect(none(body)).toContain("Sky-ship victory");
    expect(none(body)).not.toContain("Owned");
    expect(body).toContain("1 owned");
  });

  it("leaves every other slot and skin as it was", () => {
    const { body } = parts(data(), {
      slot: "entrance",
      tryOn: { champion: "voltkit-snowcap" },
    });
    expect(none(body)).toContain("No entrance");
    expect(ownSceneIn("aura", PIRATE)).toBeUndefined();
    expect(ownSceneIn("champion", PIRATE)).toBeUndefined();
    expect(ownSceneIn("victory", "voltkit-snowcap")).toBeUndefined();
    expect(ownSceneIn("victory", null)).toBeUndefined();
    expect(parts(data(), { tryOn: { champion: null } }).body).toContain(
      "No victory",
    );
  });

  it("has its picture's id for every skin that brings one, and no item's", () => {
    for (const { id } of CHAMPION_SKINS)
      for (const slot of ["entrance", "victory"] as const)
        expect(!!ownSceneOfKey(ownSceneKey(slot, id)), id).toBe(
          !!ownSceneIn(slot, id),
        );
    expect(ownSceneOfKey("winter-victory")).toBeUndefined();
  });

  it.each(Object.entries({ en, vi, es, zh, ja, ko }))(
    "has a name of its own in %s, never a sold piece's",
    (lang, words) => {
      const names = Object.entries(words)
        .filter(([key]) => key.startsWith("fighters.scene."))
        .map(([, name]) => name);
      // Two Mythicals and nine Legendary collections, two each.
      expect(names).toHaveLength(22);
      expect(new Set(names).size).toBe(22);
      const shop = readFileSync(
        `apps/client/src/i18n/areas/shop/${lang === "zh" ? "zh-Hans" : lang}.ts`,
        "utf8",
      );
      for (const name of names) expect(shop).not.toContain(`: "${name}"`);
    },
  );
});
