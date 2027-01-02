// The finale's sticker pack gives the story's end away (Fawnfare), so
// whoever hasn't finished the finale never sees it (docs/story-stickers.md,
// "A pack that keeps a secret"): by the viewer's own clear, and unknown is
// not finished. In a real page: tests/visual/secret-stickers.spec.ts.
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  STICKER_PACKS,
  stickersOwned,
} from "../../packages/shared/src/stickers";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import type { StoryState } from "../../packages/shared/src/story/progress";
import { setLocale } from "../../apps/client/src/i18n";
import { MESSAGES, type Locale } from "../../apps/client/src/i18n/all";
import {
  chapterFinished,
  forgetFinishedChapters,
  noteStageWon,
  noteStoryState,
  onFinishedChapters,
} from "../../apps/client/src/story/finished-chapters";
import {
  stickerIds,
  stickerPicture,
  stickerUrl,
} from "../../apps/client/src/story/stickers/sticker-pictures";
import { pickedStickers } from "../../apps/client/src/story/stickers/sticker-picks";
import { cosmeticPicture } from "../../apps/client/src/cosmetic-picture";
import { itemFacts } from "../../apps/client/src/item-preview";
import {
  prizePreview,
  rewardBits,
} from "../../apps/client/src/story/world/reward-view";
import { drawPlazaBubble } from "../../apps/client/src/plaza/plaza-bubble";

const app = vi.hoisted(() => ({
  accountsUI: {
    account: null as { id: string } | null,
    api: vi.fn<(path: string) => Promise<unknown>>(),
  },
}));
vi.mock("../../apps/client/src/app/app-state", () => app);
vi.mock("../../apps/client/src/room/leave", () => ({ leave: vi.fn() }));
vi.mock("../../apps/client/src/story/story-start", () => ({
  askStoryStage: vi.fn(),
}));
vi.mock("../../apps/client/src/overlay", () => ({
  setOverlayMarks: vi.fn(),
  setOverlayMarkup: vi.fn(),
}));
vi.stubGlobal(
  "Image",
  class {
    complete = true;
    naturalWidth = 256;
    src = "";
    decode = async () => {};
  },
);

const FINALE = STICKER_PACKS.find((p) => p.chapter === "finale")!;
const IDS = FINALE.stickers.map((s) => s.id);
const TELLS = /fawnfare|high note|finale-/i;
const stateWith = (chapter: string, done: boolean): StoryState => ({
  content: 1,
  chapters: [
    { id: chapter, open: true, done, stars: 5, stages: [], chests: [] },
  ],
  needsUpdate: [],
  upcoming: [],
});
const finish = () => noteStoryState(stateWith("finale", true));

beforeEach(async () => {
  await setLocale("en");
  forgetFinishedChapters();
});

describe("what a player has finished", () => {
  it("is nothing until something says so, and only what is done", () => {
    expect(chapterFinished("finale")).toBe(false);
    noteStoryState(stateWith("finale", false));
    expect(chapterFinished("finale")).toBe(false);
    finish();
    expect(chapterFinished("finale")).toBe(true);
    expect(chapterFinished("c1")).toBe(false);
    // An older answer that comes late takes nothing back.
    noteStoryState(stateWith("finale", false));
    expect(chapterFinished("finale")).toBe(true);
  });

  it("grows with a chapter's last stage, and no other", () => {
    const c1 = STORY_CHAPTERS[0]!;
    for (const { id } of c1.stages.filter((s) => s.id !== c1.finale))
      noteStageWon(id);
    expect(chapterFinished("c1")).toBe(false);
    noteStageWon(c1.finale);
    expect(chapterFinished("c1")).toBe(true);
  });

  it("hears a win the server saved, not one it didn't", async () => {
    const { noteStoryResult } =
      await import("../../apps/client/src/story/story-result-store");
    const won = {
      stageId: STORY_CHAPTERS[0]!.finale,
      encore: false,
      status: "unavailable",
      stars: 1,
      seconds: 60,
    };
    expect(noteStoryResult("ROOM1", won)).toBe(true);
    expect(chapterFinished("c1")).toBe(false);
    noteStoryResult("ROOM1", {
      ...won,
      status: "saved",
      recorded: { stars: 1, added: 1, encore: false, paid: [] },
    });
    expect(chapterFinished("c1")).toBe(true);
  });

  it("tells whoever draws from it, once a change", () => {
    const told = vi.fn();
    onFinishedChapters(told);
    finish();
    finish();
    expect(told).toHaveBeenCalledTimes(1);
    forgetFinishedChapters();
    forgetFinishedChapters();
    expect(told).toHaveBeenCalledTimes(2);
  });
});

describe("whose chapters they are", () => {
  const signIn = async (id: string | null) => {
    const { refreshFinishedChapters } =
      await import("../../apps/client/src/app/story-finished-wiring");
    app.accountsUI.account = id ? { id } : null;
    await refreshFinishedChapters();
  };

  it("asks once an account, and forgets them with it", async () => {
    app.accountsUI.api.mockResolvedValue(stateWith("finale", true));
    await signIn("ana");
    await signIn("ana");
    expect(app.accountsUI.api).toHaveBeenCalledTimes(1);
    expect(chapterFinished("finale")).toBe(true);
    // Signed out: a guest.
    await signIn(null);
    expect(chapterFinished("finale")).toBe(false);
    expect(app.accountsUI.api).toHaveBeenCalledTimes(1);
  });

  it("keeps an answer that came late from the next account", async () => {
    let answer!: (state: StoryState) => void;
    app.accountsUI.api.mockReturnValueOnce(new Promise((r) => (answer = r)));
    const ana = signIn("ana");
    await vi.waitFor(() => expect(answer).toBeTypeOf("function"));
    app.accountsUI.api.mockResolvedValueOnce(stateWith("finale", false));
    await signIn("bo");
    answer(stateWith("finale", true));
    await ana;
    expect(chapterFinished("finale")).toBe(false);
    await signIn(null);
  });

  it("knows nothing while the story can't be read, and asks again", async () => {
    vi.useFakeTimers();
    try {
      vi.spyOn(console, "warn").mockImplementation(() => {});
      app.accountsUI.api
        .mockRejectedValueOnce(new Error("offline"))
        .mockResolvedValueOnce(stateWith("finale", true));
      const asked = signIn("cy");
      await vi.advanceTimersByTimeAsync(4_900);
      expect(chapterFinished("finale")).toBe(false);
      await vi.advanceTimersByTimeAsync(200);
      await asked;
      expect(chapterFinished("finale")).toBe(true);
      await signIn(null);
    } finally {
      vi.useRealTimers();
    }
  });
});

describe("the stickers", () => {
  it("have no picture for a player who hasn't finished", () => {
    for (const id of IDS) {
      expect(stickerUrl(id), id).toBeNull();
      expect(stickerPicture(id), id).toBeNull();
    }
    expect(stickerIds().filter((id) => TELLS.test(id))).toEqual([]);
    finish();
    for (const id of IDS) {
      expect(stickerUrl(id), id).toContain(id);
      expect(stickerPicture(id), id).not.toBeNull();
    }
    // One already loaded goes too, when another player signs in.
    forgetFinishedChapters();
    for (const id of IDS) expect(stickerPicture(id), id).toBeNull();
  });

  it("aren't at hand for an owner who hasn't finished", () => {
    const owned = stickersOwned(["stickers-c1", FINALE.item]);
    expect(pickedStickers(owned).map((s) => s.id)).toEqual(
      STICKER_PACKS[0]!.stickers.map((s) => s.id),
    );
    finish();
    expect(pickedStickers(owned).map((s) => s.id)).toEqual(IDS);
  });

  it("are the stand-in emote over a head on the Plaza", () => {
    const drawn = () => {
      const c = {
        drawImage: vi.fn(),
        fillText: vi.fn(),
        measureText: () => ({ width: 20 }),
        beginPath() {},
        roundRect() {},
        fill() {},
        moveTo() {},
        lineTo() {},
      };
      const said = {
        x: 0,
        emote: "❤️",
        emoteT: 1.5,
        sticker: "finale-hug",
      };
      drawPlazaBubble(c as never, said as never, 0);
      return {
        pictures: c.drawImage.mock.calls.length,
        words: c.fillText.mock.calls.map(([text]) => text),
      };
    };
    expect(drawn()).toEqual({ pictures: 0, words: ["❤️"] });
    finish();
    expect(drawn()).toEqual({ pictures: 1, words: [] });
  });
});

describe("the pack as a prize", () => {
  const paid = async () => {
    const { storyEnd } =
        await import("../../apps/client/src/results/end/story-end"),
      { wordsMarkup } =
        await import("../../apps/client/src/results/screen/words-markup");
    const state = {
      code: "ROOM1",
      phase: "finished",
      winner: "me",
      players: [{ id: "me" }],
      story: { stageId: "c1-t1", encore: false, goals: [] },
    };
    const view = storyEnd({
      state: state as never,
      myId: "me",
      result: {
        stageId: "c1-t1",
        encore: false,
        status: "saved",
        stars: 1,
        seconds: 60,
        recorded: {
          stars: 1,
          added: 1,
          encore: false,
          paid: [
            {
              ref: "chest:finale:5",
              coins: 80,
              shards: 0,
              xp: 0,
              titles: [],
              items: [FINALE.item],
            },
          ],
        },
      },
    });
    return wordsMarkup(view);
  };
  const shows = async () => ({
    picture: cosmeticPicture(FINALE.item),
    facts: JSON.stringify(itemFacts(FINALE.item)),
    card: rewardBits({ coins: 80, items: [{ id: FINALE.item, since: 1 }] }),
    preview: JSON.stringify(
      prizePreview(
        { item: FINALE.item },
        { kind: "chest", stars: 5, claimed: true },
        "The finale",
        "voltkit",
      ),
    ),
    results: await paid(),
  });

  it("is a secret on every card until the finale is finished", async () => {
    for (const lang of Object.keys(MESSAGES) as Locale[]) {
      await setLocale(lang);
      const words = MESSAGES[lang] as Record<string, string>;
      const name = words[`storystickers.pack.${FINALE.item}`]!;
      forgetFinishedChapters();
      const { preview, card, facts, picture, results } = await shows();
      expect(preview).toContain(words["storystickers.secret"]);
      for (const [place, text] of Object.entries({
        card,
        facts,
        picture,
        results,
        preview,
      })) {
        // (Its item's id is in a card's data, never on the screen.)
        expect(text, `${lang} ${place}`).not.toMatch(TELLS);
        expect(text, `${lang} ${place}`).not.toContain(name);
        expect(text, `${lang} ${place}`).not.toContain("<img");
      }
      for (const place of [picture, card, results])
        expect(place).toContain("is-secret");
      finish();
      const told = await shows();
      expect(told.facts).toContain(name);
      expect(told.card).toContain("finale-hug");
      expect(told.results).toContain("finale-hug");
    }
  });
});
