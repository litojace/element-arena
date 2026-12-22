// A story room's English words in the player's language (story/
// story-lines.ts, story/story-names.ts): every line the server sends, an
// Echo's name, an ally's title; and an ally's line mid-fight stays in the
// callout for a few seconds, then gives the row back.
import { beforeEach, describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  recentStoryLine,
  resetStoryLines,
  STORY_LINE_SECONDS,
  storyLine,
} from "../../apps/client/src/story/story-lines";
import { localizeStoryNames } from "../../apps/client/src/story/story-names";
import { setLocale } from "../../apps/client/src/i18n";
import { LOCALES } from "../../apps/client/src/i18n/all";
import { STORY_LINES } from "../../packages/shared/src/story/lines";
import {
  STORY_ALLY_TITLE,
  storyEchoName,
} from "../../packages/shared/src/story/names";
import type { Snapshot } from "../../packages/shared/src/index";

beforeEach(async () => {
  await setLocale("en");
  resetStoryLines();
});

describe("the story's lines", () => {
  it("each has its words in every language", async () => {
    for (const { id: locale } of LOCALES) {
      await setLocale(locale);
      for (const words of Object.values(STORY_LINES)) {
        const shown = storyLine(words);
        expect(shown, `${locale}: ${words}`).toBeTruthy();
        if (locale !== "en")
          expect(shown, `${locale}: ${words}`).not.toBe(words);
      }
    }
  });

  it("are the words the server sends (no line written out by hand)", () => {
    const server = readFileSync(
      join(__dirname, "../../apps/server/src/story/keepers/cragmuff.ts"),
      "utf8",
    );
    // Every message the phase and the allies send comes from STORY_LINES.
    expect(server).not.toMatch(/message = ["`]/);
    expect(server).not.toMatch(/say\([^;]*["`][^"`]*: [^"`]*["`]\);/);
    for (const key of Object.keys(STORY_LINES))
      expect(server, key).toContain(`STORY_LINES.${key}`);
  });

  it("stay in the callout a few seconds after an ally says one, then give it back", async () => {
    await setLocale("es");
    const line = STORY_LINES.wombolderRams;
    expect(recentStoryLine(line, 10)).toBe("Wombolder: ¡Pilar! ¡Mío!");
    expect(recentStoryLine(line, 10 + STORY_LINE_SECONDS - 0.1)).toBe(
      "Wombolder: ¡Pilar! ¡Mío!",
    );
    expect(recentStoryLine(line, 10 + STORY_LINE_SECONDS)).toBeUndefined();
    // Another line starts its own time.
    expect(recentStoryLine(STORY_LINES.terradonBlocks, 20)).toBe(
      "Terradon: Mm. Entendido.",
    );
    // A raid's own message is never held there.
    expect(recentStoryLine("Wake the mountain", 30)).toBeUndefined();
  });
});

describe("a story room's names", () => {
  const snapshot = () =>
    ({
      players: [
        { id: "me", name: "Tester", character: "voltkit" },
        {
          id: "a",
          name: "Wombolder",
          character: "wombolder",
          title: STORY_ALLY_TITLE,
        },
        {
          id: "e",
          name: storyEchoName("Pangrove"),
          character: "pangrove",
          echo: true,
          title: "AI · Easy",
        },
        // A Spire Echo is named the Spire's way: left as it is.
        { id: "s", name: "Echo Cindrake", character: "cindrake", echo: true },
      ],
    }) as unknown as Snapshot;

  it("shows an Echo's name and an ally's title in the player's language", async () => {
    await setLocale("vi");
    const s = snapshot();
    localizeStoryNames(s);
    expect(s.players.map((p) => [p.name, p.title])).toEqual([
      ["Tester", undefined],
      ["Wombolder", "Đồng minh"],
      ["Echo Pangrove", "AI · Easy"],
      ["Echo Cindrake", undefined],
    ]);
    await setLocale("es");
    const e = snapshot();
    localizeStoryNames(e);
    expect(e.players[1].title).toBe("Aliado");
    expect(e.players[2].name).toBe("Eco de Pangrove");
  });
});
