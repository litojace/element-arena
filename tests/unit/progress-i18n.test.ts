import { beforeEach, describe, expect, it, vi } from "vitest";
import { CHARACTERS } from "@arena/shared";
import { MESSAGES } from "../../apps/client/src/i18n/all";
import { missionHelp } from "../../apps/client/src/mission-help";
import { MISSIONS, type Economy } from "../../packages/shared/src/shop";
import { WEEKLY_GOALS } from "../../packages/shared/src/journey";
import { ARCADE_EVENTS } from "../../packages/shared/src/arcade";
import { PET_FAIR_NOTE, PET_POWERS } from "../../packages/shared/src/pets";

// Missions, the Journey and Pets in six languages (i18n/areas/progress/).
// Their data (mission titles, how to complete them, weekly goals, the
// arcade, pet powers) lives in packages/shared and is translated here by
// id: each English line must still be the data's own words, or a player in
// another language reads a mission that no longer exists.
const en = MESSAGES.en as Record<string, string>;
const keys = (prefix: string) =>
  Object.keys(en).filter((k) => k.startsWith(prefix));

describe("progress lines follow the shared data", () => {
  it("has every daily mission's title, word for word", () => {
    expect(keys("progress.mission.").sort()).toEqual(
      MISSIONS.map((m) => `progress.mission.${m.id}`).sort(),
    );
    for (const m of MISSIONS)
      expect(en[`progress.mission.${m.id}`]).toBe(m.text);
  });

  it("says how to complete each mission as mission-help.ts does", () => {
    for (const m of MISSIONS) {
      const names = m.champions?.map((c) => CHARACTERS[c].name);
      const champions = names?.reduce((a, b) =>
        en["progress.missionHelp.or"].replace("{a}", a).replace("{b}", b),
      );
      const key =
        m.metric === "raid-clear" && champions
          ? "progress.missionHelp.raid-clear.as"
          : `progress.missionHelp.${m.metric}`;
      expect(en[key], key).toBeDefined();
      expect(en[key].replace("{champions}", champions ?? ""), m.id).toBe(
        missionHelp(m.id),
      );
    }
    expect(en["progress.missionHelp.unknown"]).toBe(missionHelp("no-such"));
  });

  it("has the weekly goals, the arcade and the pets' powers word for word", () => {
    for (const g of WEEKLY_GOALS)
      expect(en[`progress.journey.goal.${g.id}`]).toBe(g.text);
    for (const [id, a] of Object.entries(ARCADE_EVENTS)) {
      expect(en[`progress.journey.arcade.${id}.text`]).toBe(a.text);
      expect(en[`progress.journey.arcade.${id}.tip`]).toBe(a.tip);
      expect(en[`progress.journey.arcade.motto.${id}`]).toBeDefined();
    }
    for (const [id, p] of Object.entries(PET_POWERS)) {
      expect(en[`progress.pets.power.${id}`]).toBe(p.name);
      expect(en[`progress.pets.power.${id}.text`]).toBe(p.text);
    }
    expect(en["progress.pets.fair"].startsWith(PET_FAIR_NOTE)).toBe(true);
  });
});

describe("the screens in another language", () => {
  const store = new Map<string, string>();
  beforeEach(() => {
    store.clear();
    vi.resetModules();
    vi.stubGlobal("localStorage", {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => void store.set(k, v),
      removeItem: (k: string) => void store.delete(k),
    });
  });
  const economy = (): Economy =>
    ({
      balance: 2000,
      owned: [],
      picks: { day: "2026-10-21", items: [], deal: null },
      trialWins: {},
      awakening: {},
      looks: {},
      rerolled: false,
      rerollsUsed: 0,
      rerollLimit: 1,
      streak: 1,
      today: { raidClears: 0, pvpMatches: 0 },
      missions: [
        {
          day: "2026-10-21",
          slot: 0,
          id: "earth-water",
          text: "Win a match as Terradon or Tidefin",
          tier: "medium",
          progress: 0,
          target: 1,
          coins: 70,
          done: false,
        },
        {
          day: "2026-10-21",
          slot: 1,
          id: "raid-p3",
          // An older day's wording: the server's words stay.
          text: "Clear any raid on Peril 3",
          tier: "hard",
          progress: 0,
          target: 1,
          coins: 120,
          done: false,
        },
      ],
    }) as Economy;

  it("translates Missions by id and keeps words it doesn't know", async () => {
    store.set("ea-locale", "vi");
    // The game's start (boot.ts) loads the language.
    await (await import("../../apps/client/src/i18n")).languageReady();
    const { missionsMarkup, missionsView, missionGuide } =
      await import("../../apps/client/src/screens/missions-view");
    const s = missionsMarkup(missionsView(), { economy: economy() });
    expect(s).toContain("Nhiệm vụ");
    expect(s).toContain("Thắng 1 trận bằng Terradon hoặc Tidefin");
    expect(s).toContain("Clear any raid on Peril 3");
    expect(s).toContain("Còn 1 lượt đổi");
    expect(s).not.toMatch(/undefined|NaN|\{\w+\}/);
    expect(missionGuide("daily-1")).toContain("Voltkit hoặc Auralynx");
    expect(missionGuide("earth-water")).toContain("Terradon hoặc Tidefin");
  });

  it("translates the Journey's three tabs", async () => {
    store.set("ea-locale", "ja");
    // The game's start (boot.ts) loads the language.
    await (await import("../../apps/client/src/i18n")).languageReady();
    const { journeyMarkup, journeyView } =
      await import("../../apps/client/src/screens/journey-view");
    const look = {} as never;
    for (const tab of ["season", "levels", "arcade"] as const) {
      const s = journeyMarkup(journeyView(tab), {
        economy: economy(),
        look,
        champion: "voltkit",
      });
      expect(s).toContain("旅路");
      expect(s).not.toMatch(/undefined|NaN|\{\w+\}/);
    }
  });

  it("words a pet's time left in the player's language", async () => {
    store.set("ea-locale", "ko");
    // The game's start (boot.ts) loads the language.
    await (await import("../../apps/client/src/i18n")).languageReady();
    const { petTimeWords } =
      await import("../../apps/client/src/screens/pets-view");
    expect(petTimeWords(6 * 86_400_000 + 23 * 3_600_000)).toBe("6일 23시간");
    expect(petTimeWords(5 * 3_600_000 + 12 * 60_000)).toBe("5시간 12분");
    expect(petTimeWords(30_000)).toBe("<1분");
  });

  it("keeps English exactly as it was", async () => {
    const { petTimeWords } =
      await import("../../apps/client/src/screens/pets-view");
    const { picksCountdown, countdownWords } =
      await import("../../apps/client/src/shop-ui");
    const { countdownText } =
      await import("../../apps/client/src/ui/countdown");
    expect(petTimeWords(6 * 86_400_000 + 23 * 3_600_000)).toBe("6d 23h");
    expect(petTimeWords(30_000)).toBe("<1m");
    expect(picksCountdown(Date.parse("2026-10-18T04:30:00Z"))).toBe(
      "2 h 30 min",
    );
    for (const ms of [30_000, 5 * 60_000, 7 * 3_600_000, 28.3 * 86_400_000])
      expect(countdownWords(ms)).toBe(countdownText(ms));
  });
});
