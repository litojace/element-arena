// A story room's English words in the player's language (story/
// story-lines.ts, story/story-names.ts): every line the server sends, an
// Echo's name, an ally's title; and an ally's line mid-fight stays in the
// callout for a few seconds, then gives the row back.
import { beforeEach, describe, expect, it } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import {
  recentStoryLine,
  resetStoryLines,
  storyLine,
} from "../../apps/client/src/story/story-lines";
import { localizeStoryNames } from "../../apps/client/src/story/story-names";
import { setLocale } from "../../apps/client/src/i18n";
import { LOCALES } from "../../apps/client/src/i18n/all";
import {
  STORY_LINES,
  STORY_LINES_BY_CHAPTER,
  STORY_LINE_SECONDS,
} from "../../packages/shared/src/story/lines";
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

  it("share no key and no words between chapters", () => {
    // A line is known by its words, and its translation by its key.
    const entries = STORY_LINES_BY_CHAPTER.flatMap((c) => Object.entries(c));
    const keys = entries.map(([key]) => key);
    const words = entries.map(([, line]) => line);
    expect(keys.filter((k, i) => keys.indexOf(k) !== i)).toEqual([]);
    expect(words.filter((w, i) => words.indexOf(w) !== i)).toEqual([]);
  });

  it("are the words the server sends (no line written out by hand)", () => {
    const files = ["keepers", "floor"].flatMap((name) => {
      const folder = join(__dirname, "../../apps/server/src/story", name);
      return readdirSync(folder, { recursive: true, encoding: "utf8" })
        .filter((file) => file.endsWith(".ts"))
        .map((file) => readFileSync(join(folder, file), "utf8"));
    });
    // What an escort says when it is lost: a row of its shared data.
    files.push(
      readFileSync(
        join(__dirname, "../../packages/shared/src/story/escort.ts"),
        "utf8",
      ),
    );
    // Every message a Keeper, its allies, a floor game or an escort sends
    // comes from STORY_LINES.
    for (const server of files) {
      expect(server).not.toMatch(/message = ["`](?!["`])/);
      expect(server).not.toMatch(/say\([^;]*["`][^"`]*: [^"`]*["`]\);/);
    }
    const all = files.join("\n");
    for (const key of Object.keys(STORY_LINES))
      expect(all, key).toContain(`STORY_LINES.${key}`);
  });

  it("stay in the callout a few seconds after an ally says one, then give it back", async () => {
    await setLocale("es");
    const line = STORY_LINES.wombolderRams;
    expect(recentStoryLine(line, 10)).toBe("Wombolder: ¡Ese pilar es mío!");
    expect(recentStoryLine(line, 10 + STORY_LINE_SECONDS - 0.1)).toBe(
      "Wombolder: ¡Ese pilar es mío!",
    );
    expect(recentStoryLine(line, 10 + STORY_LINE_SECONDS)).toBeUndefined();
    // Another line starts its own time.
    expect(recentStoryLine(STORY_LINES.terradonBlocks, 20)).toBe(
      "Terradon: Mm. Déjamelo a mí.",
    );
    // A raid's own message is never held there.
    expect(recentStoryLine("Wake the mountain", 30)).toBeUndefined();
    // Said again after it, a line has its time again.
    expect(recentStoryLine(STORY_LINES.terradonBlocks, 31)).toBe(
      "Terradon: Mm. Déjamelo a mí.",
    );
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

  it("knows an Echo that fights as another champion", async () => {
    await setLocale("vi");
    const s = snapshot();
    // Random fighters: the seat keeps its name, and plays someone else.
    s.players[2].character = "mystowl";
    localizeStoryNames(s);
    expect(s.players[2].name).toBe("Echo Pangrove");
  });
});
