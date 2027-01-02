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
  atHand: true,
  cameIn: () => {},
  /** A plain note lies on the Lobby. */
  note: false,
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
vi.mock("../../apps/client/src/app/toast", () => ({
  clearPlainToast: () => (game.note = false),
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
  TOO_LONG_MS: 1_000,
  storyAtHand: () => game.atHand,
  onStoryAtHand: (told: () => void) => (game.cameIn = told),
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
/** The player presses something, wherever they are. */
let press = () => {};
vi.stubGlobal("document", {
  querySelector: () => null,
  addEventListener: (type: string, heard: () => void) => {
    if (type === "pointerdown") press = heard;
  },
  dispatchEvent: (event: Event) => game.told.push(event.type),
});
import { PANEL_EVENT } from "../../apps/client/src/ui/panel-event";
import {
  lobbyVisitBegins,
  MOMENT_MS,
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
  game.atHand = true;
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
  it("takes down a plain note that would lie over it", async () => {
    game.note = true;
    game.due = false;
    maybeShowPremiere();
    await settled();
    expect(game.note).toBe(true);
    game.due = true;
    maybeShowPremiere();
    await settled();
    expect(game.made).toMatchObject([{ shown: true }]);
    expect(game.note).toBe(false);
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
  it("once what its button leads to is here, if the Lobby has just come up", async () => {
    game.atHand = false;
    maybeShowPremiere();
    await settled();
    expect(game.made).toEqual([]);
    game.atHand = true;
    game.cameIn();
    await settled();
    expect(game.made).toMatchObject([{ shown: true }]);
  });
  it("never over somebody who has begun something: when the Lobby next comes free", async () => {
    game.atHand = false;
    maybeShowPremiere();
    press();
    game.atHand = true;
    game.cameIn();
    await settled();
    expect(game.made).toEqual([]);
    // A screen of the Lobby's, closed by its ×.
    game.scene = "a screen";
    press();
    game.scene = "lobby";
    maybeShowPremiere();
    await settled();
    expect(game.made).toMatchObject([{ shown: true }]);
  });
  it("nor when they press something while it is being made", async () => {
    game.whileMade = () => press();
    maybeShowPremiere();
    await settled();
    expect(game.made).toMatchObject([{ shown: false, closed: true }]);
    expect(game.due).toBe(true);
  });
  it("nor long after the Lobby came up, though they only looked at it", async () => {
    vi.spyOn(performance, "now").mockReturnValue(
      performance.now() + MOMENT_MS + 1,
    );
    game.cameIn();
    await settled();
    vi.restoreAllMocks();
    expect(game.made).toEqual([]);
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
