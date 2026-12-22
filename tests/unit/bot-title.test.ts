// A bot's title ("AI · Easy") in the player's language (packages/shared/
// src/bot-title.ts; cosmetic-names.ts titleName): the server writes it in
// English from one helper, and every screen shows it translated.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { beforeEach, describe, expect, it } from "vitest";
import {
  BOT_LABELS,
  botTitle,
  botTitleLevel,
} from "../../packages/shared/src/bot-title";
import { titleName } from "../../apps/client/src/cosmetic-names";
import { setLocale } from "../../apps/client/src/i18n";

beforeEach(async () => await setLocale("en"));

describe("a bot's title", () => {
  it("is known by its words, for every level", () => {
    for (const level of Object.keys(BOT_LABELS) as (keyof typeof BOT_LABELS)[])
      expect(botTitleLevel(botTitle(level))).toBe(level);
    expect(botTitle("easy")).toBe("AI · Easy");
    expect(botTitleLevel("Founder")).toBeUndefined();
  });

  it("is shown in the player's language, other titles as before", async () => {
    expect(titleName("AI · Hard")).toBe("AI · Hard");
    await setLocale("vi");
    expect(titleName("AI · Easy")).toBe("AI · Dễ");
    expect(titleName("AI · Hard")).toBe("AI · Khó");
    await setLocale("es");
    expect(titleName("AI · Normal")).toBe("IA · Normal");
    expect(titleName("AI · Easy")).toBe("IA · Fácil");
    // A title that isn't a bot's goes the way it went.
    expect(titleName("Some Admin Title")).toBe("Some Admin Title");
  });

  it("is written by the server from the one helper, never by hand", () => {
    for (const file of [
      "apps/server/src/server.ts",
      "apps/server/src/handlers/new-room.ts",
      "apps/server/src/story/story-room.ts",
    ]) {
      const src = readFileSync(join(__dirname, "../..", file), "utf8");
      expect(src, file).not.toContain("`AI · ");
      expect(src, file).toContain("botTitle(");
    }
  });
});
