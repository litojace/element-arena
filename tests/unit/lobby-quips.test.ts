import { afterEach, describe, expect, it, vi } from "vitest";
import { FIGHTER_IDS } from "@arena/shared";
import { LOCALES, MESSAGES } from "../../apps/client/src/i18n/all";
import {
  CHAMPION_QUIPS,
  COMMON_QUIPS,
  FRIEND_QUIPS,
  POKED_QUIPS,
  QUIP_MAX_LENGTH,
  QUIP_MOVE_MS,
  QUIPS_PER_CHAMPION,
  pickQuip,
  quipWidth,
} from "../../apps/client/src/lobby-quips";

const all = [
  ...COMMON_QUIPS,
  ...POKED_QUIPS,
  ...Object.values(CHAMPION_QUIPS).flat(),
  ...Object.values(FRIEND_QUIPS).flat(),
];

describe("Lobby fighter lines", () => {
  it("every champion has 16 lines of its own, in every language", () => {
    expect(QUIPS_PER_CHAMPION).toBe(16);
    for (const id of FIGHTER_IDS) {
      const own = CHAMPION_QUIPS[id] ?? [];
      expect(own.length, id).toBe(QUIPS_PER_CHAMPION);
      for (const quip of own)
        expect(quip.key.startsWith(`quips.${id}.`), quip.key).toBe(true);
      for (const { id: lang } of LOCALES)
        for (const quip of own)
          expect(
            MESSAGES[lang][quip.key]?.trim(),
            `${lang} ${quip.key}`,
          ).toBeTruthy();
    }
  });
  it("each champion's lines show off its skills: all four and its basic", () => {
    for (const id of FIGHTER_IDS) {
      const moves = new Set(CHAMPION_QUIPS[id].map((q) => q.move));
      for (const move of ["basic", "skill0", "skill1", "skill2", "skill3"])
        expect(moves.has(move as never), `${id} ${move}`).toBe(true);
    }
  });
  it("the shared lines and the poked answers are a full set", () => {
    expect(COMMON_QUIPS.length).toBeGreaterThanOrEqual(30);
    expect(POKED_QUIPS.length).toBeGreaterThanOrEqual(12);
  });
  it("every line is short, plain English and has a move", () => {
    for (const quip of all) {
      expect(quip.text.length, quip.text).toBeLessThanOrEqual(QUIP_MAX_LENGTH);
      expect(quip.text, quip.text).toMatch(/^[\x20-\x7e’…—]+$/);
      expect(QUIP_MOVE_MS[quip.move], quip.text).toBeGreaterThan(0);
    }
  });
  it("no line is said twice in the pools", () => {
    const texts = all.map((q) => q.text);
    expect(new Set(texts).size).toBe(texts.length);
    const keys = all.map((q) => q.key);
    expect(new Set(keys).size).toBe(keys.length);
  });
  it("every line is in i18n/areas/quips/ or storyquips/, and every line there is said", () => {
    const quipKeys = Object.keys(MESSAGES.en).filter((k) =>
      /^(story)?quips\./.test(k),
    );
    expect(all.map((q) => q.key).sort()).toEqual(quipKeys.sort());
  });
  it("fits the bubble in every language: 44 wide, a CJK character two", () => {
    // Chinese, Japanese and Korean characters (and their full-width
    // punctuation) are about twice as wide as a Latin letter.
    for (const { id } of LOCALES) {
      const wide = id === "zh-Hans" || id === "ja" || id === "ko";
      const lines = MESSAGES[id];
      for (const quip of all) {
        const line = lines[quip.key];
        expect(
          quipWidth(line, wide),
          `${id} ${quip.key}: ${line}`,
        ).toBeLessThanOrEqual(QUIP_MAX_LENGTH);
      }
      // No two lines alike in one language: "never the same line twice in
      // a row" compares the words said.
      const texts = all.map((q) => lines[q.key]);
      expect(new Set(texts).size, id).toBe(texts.length);
    }
  });
  it("a friend says its two own lines more, and only a friend", () => {
    for (const id of FIGHTER_IDS) {
      const lines = FRIEND_QUIPS[id].map((quip) => quip.text);
      expect(lines).toHaveLength(2);
      const heard = (friend: boolean) => {
        const said = new Set<string>();
        for (let i = 0; i < 200; i++) {
          // Its own voice, then each line of the pool in turn.
          const draws = [0, (i + 0.5) / 200];
          said.add(
            pickQuip(id, undefined, false, () => draws.shift()!, friend).text,
          );
        }
        return lines.filter((line) => said.has(line));
      };
      expect(heard(true), id).toEqual(lines);
      expect(heard(false), id).toEqual([]);
    }
  });
  it("never says the same line twice in a row", () => {
    for (const id of FIGHTER_IDS) {
      let last: string | undefined;
      for (let i = 0; i < 200; i++) {
        const quip = pickQuip(id, last, i % 7 === 0);
        expect(quip.text).not.toBe(last);
        last = quip.text;
      }
    }
  });
  it("answers a poke from the poked lines, else its own or the shared", () => {
    const poked = pickQuip("voltkit", undefined, true, () => 0.5);
    expect(POKED_QUIPS).toContain(poked);
    expect(CHAMPION_QUIPS.voltkit).toContain(
      pickQuip("voltkit", undefined, false, () => 0.1),
    );
    expect(COMMON_QUIPS).toContain(
      pickQuip("voltkit", undefined, false, () => 0.9),
    );
  });

  describe("in the player's language", () => {
    afterEach(() => {
      vi.unstubAllGlobals();
      vi.resetModules();
    });
    it("says each line in it, and never the same one twice in a row", async () => {
      vi.resetModules();
      vi.stubGlobal("localStorage", {
        getItem: (k: string) => (k === "ea-locale" ? "ja" : null),
        setItem: () => {},
      });
      await (await import("../../apps/client/src/i18n")).languageReady();
      const quips = await import("../../apps/client/src/lobby-quips");
      const ja = MESSAGES.ja;
      expect(quips.CHAMPION_QUIPS.voltkit[0].text).toBe(
        ja["quips.voltkit.zap"],
      );
      let last: string | undefined;
      for (let i = 0; i < 200; i++) {
        const quip = quips.pickQuip("mystowl", last, i % 7 === 0);
        expect(quip.text).toBe(ja[quip.key]);
        expect(quip.text).not.toBe(last);
        last = quip.text;
      }
    });
  });
});
