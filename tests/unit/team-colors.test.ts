import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  TEAM_COLOR,
  teamColor,
} from "../../apps/client/src/battle/team-colors";

const css = (file: string) =>
  readFileSync(
    new URL(`../../apps/client/src/${file}`, import.meta.url),
    "utf8",
  );

describe("one colour per team, everywhere (owner, 16 Dec 2026)", () => {
  it("the canvas reads the same values as Poster's tokens", () => {
    const tokens = css("themes/poster/tokens.css");
    const token = (name: string) =>
      parseInt(
        tokens.match(new RegExp(`--${name}:\\s*#([0-9a-f]{6})`, "i"))![1],
        16,
      );
    expect(TEAM_COLOR[0]).toBe(token("team-blue"));
    expect(TEAM_COLOR[1]).toBe(token("team-red"));
    expect(teamColor(0)).toBe(TEAM_COLOR[0]);
    expect(teamColor(1)).toBe(TEAM_COLOR[1]);
  });

  it("the room, the pick room and the results read the tokens, not a pair of their own", () => {
    for (const file of [
      "screens/room.css",
      "themes/poster/pick-room.css",
      "match-sheet.css",
    ]) {
      const text = css(file);
      expect(text, file).toMatch(/var\(--team-blue\)/);
      expect(text, file).toMatch(/var\(--team-red\)/);
      // The old pairs, gone.
      expect(text, file).not.toMatch(/#7cc4ff|#ff8a96|#5fb8ff|#ff5268/i);
    }
  });
});
