import { describe, expect, it } from "vitest";
import { LOCALES, MESSAGES, type Locale } from "../../apps/client/src/i18n/all";

// Help text names controls a player can see today, in that language's own
// words. On 16 Dec 2026 two Missions lines still sent players to "Battle an
// AI bot" on the home screen, a button that has been hidden since PLAY's
// mode screen took over (lobby/menu.ts, `.play-engine`), and Settings said
// touch buttons could be moved and resized, which ended on 22 Nov 2026.
const IDS = LOCALES.map((l) => l.id);
const line = (locale: Locale, key: string) =>
  (MESSAGES[locale] as Record<string, string>)[key];

describe("help text names the controls players can see", () => {
  it.each(IDS)("the bot missions walk PLAY → Solo → Vs AI in %s", (locale) => {
    const path = ["hub.play", "hub.modes.tab.solo", "hub.modes.bots"].map(
      (key) => line(locale, key),
    );
    const hard = line(locale, "progress.missionHelp.hard-bot-win");
    const any = line(locale, "progress.missionHelp.bot-wins");
    for (const word of [...path, line(locale, "hub.ai.hard")])
      expect(hard, `${locale} hard-bot-win names "${word}"`).toContain(word);
    for (const word of [
      ...path,
      ...["easy", "normal", "hard"].map((l) => line(locale, `hub.ai.${l}`)),
    ])
      expect(any, `${locale} bot-wins names "${word}"`).toContain(word);
  });

  it.each(IDS)(
    "no line but the hidden button's own sends players to it in %s",
    (locale) => {
      const hidden = line(locale, "hub.drawer.bot");
      const sending = Object.entries(MESSAGES[locale])
        .filter(
          ([key, text]) => key !== "hub.drawer.bot" && text.includes(hidden),
        )
        .map(([key]) => key);
      expect(sending).toEqual([]);
    },
  );

  it("Settings doesn't offer to move or resize the touch buttons", () => {
    expect(line("en", "settings.controls.touchNote")).not.toMatch(
      /\b(move|resize|size|drag|opacity)\b/i,
    );
  });
});
