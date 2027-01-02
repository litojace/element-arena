import { beforeEach, describe, expect, it, vi } from "vitest";

// When the story's premiere comes up (apps/client/src/app/
// story-intro-wiring.ts): on a free Lobby, once it is due to the account,
// whatever brought them there; and made ahead or not, it stars who they are.
const game = vi.hoisted(() => ({
  account: "",
  due: true,
  scene: "lobby",
  fighter: "voltkit",
  story: undefined as (() => void) | undefined,
  told: [] as string[],
  made: [] as { star: string; shown: boolean; closed: boolean }[],
}));
vi.mock("../../apps/client/src/lobby/hub", () => ({
  lobby: {},
  hubOpen: () => true,
  get hubScene() {
    return game.scene;
  },
  lobbyBusy: () => false,
  lobbyNewsUp: () => false,
  refreshLobby: () => {},
}));
vi.mock("../../apps/client/src/lobby/menu", () => ({
  openStoryFromLobby: () => {},
}));
vi.mock("../../apps/client/src/play-modes", () => ({
  playModesOpen: () => undefined,
}));
vi.mock("../../apps/client/src/party/party", () => ({ party: undefined }));
vi.mock("../../apps/client/src/app/app-state", () => ({
  get accountsUI() {
    return { account: { id: game.account } };
  },
  friendToOpen: null,
  myId: "",
  quickSearch: undefined,
  watching: null,
}));
vi.mock("../../apps/client/src/invite", () => ({
  cameByLink: false,
  pendingInvite: () => null,
}));
vi.mock("../../apps/client/src/story/my-story", () => ({
  onMyStory: (heard: () => void) => (game.story = heard),
  onStoryVisit: () => {},
}));
vi.mock("../../apps/client/src/story/intro/my-moment", () => ({
  noteStoryVisit: () => {},
  premiereDue: () =>
    game.due
      ? () => {
          game.due = false;
          return true;
        }
      : undefined,
}));
vi.mock("../../apps/client/src/story/premiere/premiere", () => ({
  makePremiere: async () => {
    const film = { star: game.fighter, shown: false, closed: false };
    game.made.push(film);
    return {
      fits: () => film.star === game.fighter,
      show: async () => {
        film.shown = true;
        return "back";
      },
      close: () => (film.closed = true),
    };
  },
}));
vi.stubGlobal("document", {
  querySelector: () => null,
  dispatchEvent: (event: Event) => game.told.push(event.type),
});
import { PANEL_EVENT } from "../../apps/client/src/ui/hub-panel";
import { FEATURE_UNLOCKS } from "../../apps/client/src/feature-unlocks";
import {
  bindStoryIntro,
  dropReadyPremiere,
  makePremiereReady,
  maybeShowPremiere,
  putOffPremiere,
} from "../../apps/client/src/app/story-intro-wiring";

const settled = () => new Promise((resolve) => setTimeout(resolve, 20));
let players = 0;
beforeEach(() => {
  dropReadyPremiere();
  // (Later is kept for the visit: each test is another player.)
  game.account = `player-${++players}`;
  Object.assign(game, { due: true, scene: "lobby", fighter: "voltkit" });
  game.made = [];
  game.told = [];
  bindStoryIntro({ audio: {} as never });
});

describe("the premiere comes up", () => {
  it("once, on a free Lobby, when it is due", async () => {
    game.story!();
    maybeShowPremiere();
    await settled();
    expect(game.made).toEqual([
      { star: "voltkit", shown: true, closed: false },
    ]);
    maybeShowPremiere();
    await settled();
    expect(game.made).toHaveLength(1);
  });
  it("never before it is due, by any way in", async () => {
    game.due = false;
    game.story!();
    maybeShowPremiere();
    makePremiereReady();
    await settled();
    expect(game.made).toEqual([]);
  });
  it("not when they went elsewhere while it was made: later", async () => {
    maybeShowPremiere();
    game.scene = "plaza";
    await settled();
    expect(game.made[0]).toMatchObject({ shown: false, closed: true });
    expect(game.due).toBe(true);
  });
  it("not this visit once they said Later, and its pictures are let go", async () => {
    makePremiereReady();
    await settled();
    putOffPremiere();
    game.story!();
    expect(maybeShowPremiere()).toBe(false);
    await settled();
    expect(game.made).toMatchObject([{ shown: false, closed: true }]);
    // Still due: another visit tells them.
    expect(game.due).toBe(true);
  });
  it("not even one that was being made when they said Later", async () => {
    maybeShowPremiere();
    putOffPremiere();
    await settled();
    expect(game.made).toMatchObject([{ shown: false, closed: true }]);
    expect(game.due).toBe(true);
  });
  it("to whoever signs in after one who said Later", async () => {
    putOffPremiere();
    game.account = "somebody else";
    maybeShowPremiere();
    await settled();
    expect(game.made).toMatchObject([{ shown: true }]);
  });
  it("and tells the Lobby as it closes, for what waited behind it", async () => {
    maybeShowPremiere();
    expect(game.told).toEqual([]);
    await settled();
    expect(game.told).toEqual([PANEL_EVENT]);
  });
  it("from level 7", () => {
    // (That below it nothing is due: story-told.test.ts.)
    expect(FEATURE_UNLOCKS.find(({ id }) => id === "story")?.level).toBe(7);
  });
});

describe("the premiere made ahead", () => {
  it("is the one they see, made once", async () => {
    makePremiereReady();
    makePremiereReady();
    await settled();
    expect(game.made).toMatchObject([{ shown: false, closed: false }]);
    maybeShowPremiere();
    await settled();
    expect(game.made).toMatchObject([{ shown: true }]);
  });
  it("is made again for a fighter chosen since", async () => {
    makePremiereReady();
    await settled();
    game.fighter = "sunbara";
    maybeShowPremiere();
    await settled();
    expect(game.made).toEqual([
      { star: "voltkit", shown: false, closed: true },
      { star: "sunbara", shown: true, closed: false },
    ]);
  });
  it("doesn't wait in memory once they said later", async () => {
    makePremiereReady();
    dropReadyPremiere();
    await settled();
    expect(game.made).toMatchObject([{ shown: false, closed: true }]);
  });
});
