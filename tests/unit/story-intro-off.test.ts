import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";

// While story mode is off for a player, the game is as it was before the
// story had a card, a premiere and its two signs: the same Lobby, the same
// PLAY screen, no request, and none of the premiere's code fetched
// (apps/client/src/story/intro/, story/premiere/).
const app = vi.hoisted(() => ({
  api: vi.fn(() => Promise.reject(new Error("not asked for"))),
}));
vi.mock("../../apps/client/src/app/app-state", () => ({
  accountsUI: { account: { id: "one" }, api: app.api },
  onStateChange: () => () => undefined,
}));
import { refreshFinishedChapters } from "../../apps/client/src/app/story-finished-wiring";
import {
  playModesBody,
  type PlayModesOptions,
} from "../../apps/client/src/play-modes";
import { syncStoryCard } from "../../apps/client/src/story/intro/lobby-card";
import { storyUntold } from "../../apps/client/src/story/intro/story-now";
import { myStory } from "../../apps/client/src/story/my-story";
import { STORY_MODE_ON } from "../../apps/client/src/story/story-flag";

const src = join(__dirname, "../../apps/client/src");
afterEach(() => vi.unstubAllEnvs());

describe("with story mode off", () => {
  it("nothing is asked of the server in a production build", async () => {
    vi.stubEnv("DEV", false);
    if (STORY_MODE_ON) return;
    await refreshFinishedChapters();
    expect(app.api).not.toHaveBeenCalled();
    expect(myStory()).toBeUndefined();
  });

  const play: PlayModesOptions = {
    fighter: "voltkit",
    partySize: 0,
    blocked: () => undefined,
    onPick() {},
    onInvite() {},
    onFindPlayers() {},
    onLeaveParty() {},
  };
  it("PLAY is the screen it was: only the story's card tells them apart", () => {
    for (const tab of ["solo", "party"] as const)
      for (const partySize of [0, 2, 4]) {
        const off = playModesBody({ ...play, partySize }, tab);
        const on = playModesBody(
          { ...play, partySize, story: storyUntold() },
          tab,
        );
        expect(off).not.toMatch(/story/i);
        const withoutCard = on
          .replace(' has-story"', '"')
          // Beside it the cards are narrower: their dots don't start a line.
          .replaceAll("\u00a0· ", " · ")
          .replace(/<button[^>]*pm-card is-story.*?<\/button>/s, "");
        expect(withoutCard, `${tab}, a party of ${partySize}`).toBe(off);
      }
  });

  it("the Lobby's corner is left alone", () => {
    const layer = { classList: { toggle: vi.fn() } };
    const column = { querySelector: () => null, append: vi.fn() };
    const changed = syncStoryCard(
      layer as unknown as HTMLElement,
      column as unknown as HTMLElement,
      undefined,
    );
    expect(changed).toBe(false);
    expect(column.append).not.toHaveBeenCalled();
    expect(layer.classList.toggle).toHaveBeenCalledWith(
      "has-story-card",
      false,
    );
  });

  it("the premiere's code is fetched only to play it", () => {
    const files: string[] = [];
    const walk = (dir: string) => {
      for (const name of readdirSync(dir)) {
        const path = join(dir, name);
        if (statSync(path).isDirectory()) walk(path);
        else if (/\.ts$/.test(name)) files.push(path);
      }
    };
    walk(src);
    const naming = files.filter(
      (f) =>
        !f.includes(join("story", "premiere")) &&
        /(?:from |import\()["'][^"'\n]*story\/premiere\//.test(
          readFileSync(f, "utf8"),
        ),
    );
    expect(naming.map((f) => f.slice(src.length + 1))).toEqual([
      join("app", "story-intro-wiring.ts"),
    ]);
    const wiring = readFileSync(naming[0], "utf8");
    expect(wiring).toMatch(/await import\("\.\.\/story\/premiere\/premiere"\)/);
    expect(wiring).not.toMatch(/from "\.\.\/story\/premiere\//);
  });
});
