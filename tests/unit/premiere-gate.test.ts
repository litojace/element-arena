import { beforeEach, describe, expect, it, vi } from "vitest";

// When the story's premiere comes up (apps/client/src/app/
// story-intro-wiring.ts): on a free Lobby, once it is due to the account,
// but not on a visit that taught them something; and it stars who they are.
const game = vi.hoisted(() => ({
  account: "",
  due: true,
  canKeep: true,
  scene: "lobby",
  fighter: "voltkit",
  story: undefined as (() => void) | undefined,
  told: [] as string[],
  whileMade: () => {},
  /** What "Start chapter 1" leads to is on the device. */
  atHand: async () => {},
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
vi.mock("../../apps/client/src/story/story-ahead", () => ({
  storyAtHand: () => game.atHand(),
}));
vi.mock("../../apps/client/src/story/intro/my-moment", () => ({
  noteStoryVisit: () => {},
  premiereDue: () =>
    game.due
      ? {
          begins: () => game.canKeep,
          ended: () => {
            game.due = false;
          },
        }
      : undefined,
}));
vi.mock("../../apps/client/src/story/premiere/premiere", () => ({
  makePremiere: async () => {
    const film = { star: game.fighter, shown: false, closed: false };
    game.made.push(film);
    game.whileMade();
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
import { PANEL_EVENT } from "../../apps/client/src/ui/panel-event";
import {
  lobbyVisitBegins,
  noteTourShown,
} from "../../apps/client/src/app/lobby-visit";
import {
  bindStoryIntro,
  maybeShowPremiere,
} from "../../apps/client/src/app/story-intro-wiring";

const settled = () => new Promise((resolve) => setTimeout(resolve, 20));
beforeEach(() => {
  game.account = "one";
  Object.assign(game, {
    due: true,
    canKeep: true,
    scene: "lobby",
    fighter: "voltkit",
  });
  game.made = [];
  game.told = [];
  game.whileMade = () => {};
  game.atHand = async () => {};
  lobbyVisitBegins(false);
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
    await settled();
    expect(game.made).toEqual([]);
  });
  it("not when they went elsewhere while it was made: later", async () => {
    game.whileMade = () => (game.scene = "plaza");
    maybeShowPremiere();
    await settled();
    expect(game.made[0]).toMatchObject({ shown: false, closed: true });
    expect(game.due).toBe(true);
  });
  it("only once what its button leads to is here; nothing is made before", async () => {
    let here = () => {};
    game.atHand = () => new Promise((come) => (here = come));
    maybeShowPremiere();
    await settled();
    expect(game.made).toEqual([]);
    here();
    await settled();
    expect(game.made).toMatchObject([{ shown: true }]);
  });
  it("not made for somebody who left for a match while that came", async () => {
    let here = () => {};
    game.atHand = () => new Promise((come) => (here = come));
    maybeShowPremiere();
    game.scene = "plaza";
    here();
    await settled();
    expect(game.made).toEqual([]);
    expect(game.due).toBe(true);
  });
  it("not where it can't be kept that it showed: it would come every time", async () => {
    game.canKeep = false;
    maybeShowPremiere();
    await settled();
    expect(game.made).toMatchObject([{ shown: false, closed: true }]);
  });
  it("not with another fighter than the one they have by then", async () => {
    game.whileMade = () => (game.fighter = "sunbara");
    maybeShowPremiere();
    await settled();
    expect(game.made).toMatchObject([{ star: "voltkit", shown: false }]);
    maybeShowPremiere();
    await settled();
    expect(game.made[1]).toMatchObject({ star: "sunbara", shown: true });
  });
  it.each([
    ["the training", () => lobbyVisitBegins(true)],
    ["the tour", noteTourShown],
  ])("never straight on from %s: on the next visit", async (_, lesson) => {
    lesson();
    game.story!();
    await settled();
    expect(game.made).toEqual([]);
    lobbyVisitBegins(false);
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
});
