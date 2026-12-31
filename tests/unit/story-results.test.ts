// A story stage's end (results/end/story-end.ts) and its star goals in words
// (story/story-goal-words.ts): every goal kind has its line in every
// language; the server's `story-result` is checked at the edge and kept for
// its own room; the screen lights the stars you hold, marks the new ones,
// says what was paid and whether the stars are saved.
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Fighter, Snapshot } from "../../packages/shared/src/index";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import type { StoryStage } from "../../packages/shared/src/story/types";
import { RAID_BOSS_ORDER } from "../../packages/shared/src/raid-roster";
import { ANSWERED_MECHANICS } from "../../packages/shared/src/story/goal-fit";
import { STORY_ESCORTS } from "../../packages/shared/src/story/escort";
import {
  FRIENDSHIP_REWARDS,
  friendRef,
} from "../../packages/shared/src/story/friendship";
import { STORY_LINES } from "../../packages/shared/src/story/lines";
import { payoutOf, stageRef } from "../../packages/shared/src/story/rewards";
import type { StarGoal } from "../../packages/shared/src/story/star-goals";
import { setLocale, t } from "../../apps/client/src/i18n";
import { LOCALES } from "../../apps/client/src/i18n/all";
import { esc } from "../../apps/client/src/ui/components";
import { titleName } from "../../apps/client/src/cosmetic-names";
import { C1_KEEPER_TITLE } from "../../packages/shared/src/story/chapters/c1";

vi.mock("../../apps/client/src/room/leave", () => ({ leave: vi.fn() }));
vi.mock("../../apps/client/src/story/story-start", () => ({
  askStoryStage: vi.fn(),
}));
vi.mock("../../apps/client/src/overlay", () => ({
  setOverlayMarks: vi.fn(),
  setOverlayMarkup: vi.fn(),
}));

const words = () => import("../../apps/client/src/story/story-goal-words");
const store = () => import("../../apps/client/src/story/story-result-store");

beforeEach(async () => {
  await setLocale("en");
  (await store()).forgetStoryResult();
});

/** One of every goal kind, as a stage would set it. */
const EVERY_GOAL: StarGoal[] = [
  { kind: "clear" },
  { kind: "under", seconds: 90 },
  { kind: "last-wave-under", seconds: 25 },
  { kind: "each-wave-under", seconds: 30 },
  { kind: "no-down" },
  { kind: "team-no-down" },
  { kind: "ally-no-down", allies: ["terradon", "pangrove"] },
  { kind: "every-round" },
  { kind: "round-above", health: 0.5 },
  { kind: "round-from-below", health: 0.7 },
  { kind: "all-kos-in-round" },
  { kind: "rounds-on-circle" },
  { kind: "ultimate", times: 2 },
  { kind: "team-ultimates-in-round" },
  { kind: "no-ultimate" },
  { kind: "hazard-hits", most: 1 },
  { kind: "hazard-hits", most: 0 },
  { kind: "hazard-on-enemy", times: 3 },
  { kind: "pillars", times: 2 },
  { kind: "dodge-borrowed" },
  { kind: "champion-of", ids: ["terradon", "wombolder", "pangrove"] },
  { kind: "skill-hits", skill: "ghostfire", most: 0 },
  { kind: "skill-hits", skill: "ghostfire", most: 1 },
  { kind: "skill-hits", skill: "ghostfire", most: 3 },
  { kind: "skill-hits", skill: "ghostfire", most: 0, inRound: true },
  { kind: "skill-hits", skill: "ghostfire", most: 1, inRound: true },
  { kind: "skill-hits", skill: "ghostfire", most: 3, inRound: true },
  { kind: "bank-gems", times: 3 },
  { kind: "bank-gems", times: 3, kept: true },
  { kind: "orbs-taken", times: 10 },
  { kind: "orbs-taken", times: 3, inRound: true },
  { kind: "no-dash" },
  { kind: "no-dash", inRound: true },
  { kind: "kos-within", kos: 2, seconds: 5 },
  { kind: "round-elements", times: 2 },
  { kind: "answer-borrowed", times: 3 },
  { kind: "keeper-feat" },
  { kind: "first-try" },
  { kind: "escort-above", health: 0.5 },
  { kind: "no-note-missed" },
  { kind: "lands-under", seconds: 45 },
  { kind: "bump-back", seconds: 0.5 },
] as StarGoal[];

/** A stage to say a goal of: a Keeper whose captain borrows, so any goal fits. */
const STAGE = {
  id: "c9-t1",
  place: { raid: "grumblecrag" },
  foes: [{ level: "normal", borrows: "bubbles" }],
  rules: [{ kind: "escort", body: "mortar" }],
} as unknown as StoryStage;

describe("star goals in words", () => {
  it("has every kind's line in every language, its numbers filled in", async () => {
    const { goalText } = await words();
    for (const { id } of LOCALES) {
      await setLocale(id);
      for (const goal of EVERY_GOAL) {
        const line = goalText(goal, STAGE);
        expect(line, `${id} ${goal.kind}`).not.toMatch(/story\.goal|\{|\}/);
        expect(line.trim().length, `${id} ${goal.kind}`).toBeGreaterThan(1);
      }
    }
  });

  it("never leaves a number's unit alone on the next row", async () => {
    const { goalText } = await words();
    for (const { id } of LOCALES) {
      await setLocale(id);
      const stages = STORY_CHAPTERS.flatMap((chapter) => chapter.stages);
      const lines = [
        ...EVERY_GOAL.map((goal) => goalText(goal, STAGE)),
        ...RAID_BOSS_ORDER.map((raid) =>
          goalText({ kind: "keeper-feat" }, { ...STAGE, place: { raid } }),
        ),
        ...stages.flatMap((s) => s.goals.map((goal) => goalText(goal, s))),
      ];
      for (const line of lines) expect(line, id).not.toMatch(/\d \S/);
    }
    await setLocale("es");
    expect(goalText({ kind: "each-wave-under", seconds: 40 }, STAGE)).toMatch(
      /40\u00a0s$/,
    );
  });

  it("says each goal of chapter 1's stages", async () => {
    const { goalText } = await words();
    const kinds = new Set(EVERY_GOAL.map((g) => g.kind));
    for (const chapter of STORY_CHAPTERS)
      for (const stage of chapter.stages)
        for (const goal of stage.goals) {
          expect(kinds.has(goal.kind), `${stage.id} ${goal.kind}`).toBe(true);
          expect(goalText(goal, stage)).not.toMatch(/\{/);
        }
  });

  it("reads health as the share you win from, and names champions as a list", async () => {
    const { goalText } = await words();
    expect(goalText({ kind: "round-above", health: 0.5 }, STAGE)).toBe(
      "Win a round above 50% health",
    );
    // 0.7 lost is under 30% left.
    expect(goalText({ kind: "round-from-below", health: 0.7 }, STAGE)).toBe(
      "Win a round from under 30% health",
    );
    expect(
      goalText(
        {
          kind: "champion-of",
          ids: ["terradon", "wombolder", "pangrove"],
        } as StarGoal,
        STAGE,
      ),
    ).toBe("Win as Terradon, Wombolder, or Pangrove");
    expect(goalText({ kind: "hazard-hits", most: 0 }, STAGE)).toBe(
      "Never get hit by the hazard",
    );
  });

  it('says one hit in the singular (c1-t5: never "1 times")', async () => {
    const { goalText } = await words();
    const one = { kind: "hazard-hits", most: 1 } as StarGoal;
    const two = { kind: "hazard-hits", most: 2 } as StarGoal;
    expect(goalText(one, STAGE)).toBe("Get hit by the hazard once at most");
    expect(goalText(two, STAGE)).toBe(
      "Get hit by the hazard 2\u00a0times at most",
    );
    await setLocale("es");
    expect(goalText(one, STAGE)).toBe("Que la trampa te dé una vez como mucho");
    expect(goalText(two, STAGE)).toBe(
      "Que la trampa te dé 2\u00a0veces como mucho",
    );
    // No line of any stage counts one in the plural, in any language.
    for (const { id } of LOCALES) {
      await setLocale(id);
      for (const chapter of STORY_CHAPTERS)
        for (const stage of chapter.stages)
          for (const goal of stage.goals)
            expect(goalText(goal, stage), `${id} ${stage.id}`).not.toMatch(
              /\b1\s(times|veces|pillars|pilares)\b/,
            );
    }
  });

  it("says a Keeper's goals in its own words, and a borrowed move's own answer", async () => {
    const { goalText } = await words();
    for (const { id } of LOCALES) {
      await setLocale(id);
      for (const kind of ["pillars", "keeper-feat"] as const) {
        const lines = RAID_BOSS_ORDER.map((raid) =>
          goalText({ kind, times: 3 } as StarGoal, {
            ...STAGE,
            place: { raid },
          }),
        );
        expect(new Set(lines).size, `${id} ${kind}`).toBe(
          RAID_BOSS_ORDER.length,
        );
        for (const line of lines) expect(line).not.toMatch(/story\.goal|\{/);
      }
      const answers = ANSWERED_MECHANICS.map((borrows) =>
        goalText(
          { kind: "answer-borrowed", times: 3 },
          { ...STAGE, foes: [{ level: "normal", borrows }] },
        ),
      );
      expect(new Set(answers).size, id).toBe(ANSWERED_MECHANICS.length);
    }
  });

  it("names a skill as the player's language does", async () => {
    const { goalText } = await words();
    const goal: StarGoal = { kind: "skill-hits", skill: "ghostfire", most: 1 };
    expect(goalText(goal, STAGE)).toBe("Get hit by Ghostfire once at most");
    await setLocale("vi");
    expect(goalText(goal, STAGE)).toContain(t("skills.name.ghostfire"));
  });
});

describe("the stage's name", () => {
  it("counts main and side stages apart, and names an Encore", async () => {
    const { stageLabel } =
      await import("../../apps/client/src/story/stage-label");
    expect(stageLabel("c1-t2", false)).toBe("Stage 2");
    const side = STORY_CHAPTERS[0]!.stages.find((s) => s.trail === "side");
    if (side) expect(stageLabel(side.id, false)).toBe("Side stage 1");
    // T7 and T8 read 6 and 7: T6 was cut in the trim, the ids stayed.
    expect(stageLabel("c1-t7", false)).toBe("Stage 6");
    expect(stageLabel("c1-t8", true)).toBe("Stage 7 · Encore");
    expect(stageLabel("nope", false)).toBe("nope");
  });
});

const T2_PAY = payoutOf(
  stageRef("c1-t2"),
  STORY_CHAPTERS[0]!.stages.find((s) => s.id === "c1-t2")!.firstClear,
);
const ROOM = (story: Snapshot["story"]) =>
  ({
    code: "ROOM1",
    phase: "finished",
    mode: "ffa",
    winner: "me",
    time: 83,
    players: [],
    story,
  }) as unknown as Snapshot;
const ME = { id: "me", team: 0 } as unknown as Fighter;
const SAVED = {
  stageId: "c1-t2",
  encore: false,
  status: "saved",
  stars: 0b011,
  seconds: 83,
  recorded: { stars: 0b111, added: 0b010, encore: false, paid: [T2_PAY] },
};

describe("the server's result", () => {
  it("is kept for the room it came in, and only a well-formed one", async () => {
    const { noteStoryResult, storyResultOf } = await store();
    const state = ROOM({ stageId: "c1-t2", encore: false });
    expect(noteStoryResult("ROOM1", { ...SAVED, stars: "three" })).toBe(false);
    expect(noteStoryResult(undefined, SAVED)).toBe(false);
    expect(storyResultOf(state)).toBeUndefined();
    expect(noteStoryResult("ROOM1", SAVED)).toBe(true);
    expect(storyResultOf(state)?.status).toBe("saved");
    // Another room, another stage or its Encore: not this result.
    expect(storyResultOf({ ...state, code: "ROOM2" })).toBeUndefined();
    expect(
      storyResultOf(ROOM({ stageId: "c1-t2", encore: true })),
    ).toBeUndefined();
  });
});

describe("the end of a stage", () => {
  // The screen keeps a line's last two words together (words-markup.ts).
  const plain = (text: string) => text.replaceAll("\u00a0", " ");
  const drawn = async (
    result?: unknown,
    won = true,
    raid?: object,
    stageId = "c1-t2",
  ) => {
    const { storyEnd } =
        await import("../../apps/client/src/results/end/story-end"),
      { wordsMarkup } =
        await import("../../apps/client/src/results/screen/words-markup"),
      state = {
        ...ROOM({ stageId, encore: false }),
        winner: won ? "me" : "p2",
        players: [ME, { id: "p2", team: 1 }],
        ...(raid ? { raid } : {}),
      } as unknown as Snapshot,
      view = storyEnd({ state, myId: "me", result: result as never }),
      html = plain(wordsMarkup(view));
    return {
      view,
      html,
      count: (re: RegExp) => (html.match(re) ?? []).length,
    };
  };
  const paid = (...payouts: unknown[]) => ({
    ...SAVED,
    recorded: { ...SAVED.recorded, paid: payouts },
  });

  it("lights the stars you now hold and marks this fight's new one", async () => {
    const { html, count, view } = await drawn(SAVED);
    expect(count(/<li class="is-met"/g)).toBe(3);
    expect(count(/class="story-star-won"/g)).toBe(3);
    expect(count(/ui-tag is-new/g)).toBe(1);
    expect(html).toContain(plain(esc(t("story.result.stars", { n: 3 }))));
    expect(html).toContain(plain(t("story.result.saved")));
    expect(html).toContain(plain(t("story.result.cleared")));
    expect(html).toContain(
      t("story.result.kicker", { chapter: 1, stage: "Stage 2" }),
    );
    expect(view.rewards.map((r) => [r.id, r.gain])).toEqual([
      ["coins", `+${T2_PAY.coins}`],
      ["shards", `+${T2_PAY.shards}`],
      ["xp", `+${T2_PAY.xp} XP`],
    ]);
  });

  it("gives a chest this win opened its own row, after the first clear", async () => {
    const chest = payoutOf("chest:c1:6", { coins: 60, shards: 10 });
    const { html, count, view } = await drawn(paid(T2_PAY, chest));
    expect(count(/class="rx-chest"/g)).toBe(1);
    // Its two lines stand on the row's one.
    expect(html).toContain(
      plain(t("storymap.chest.opening", { n: 6 })).replace("\n", " · "),
    );
    // The chest's coins in its own row, not summed into the first clear.
    expect(view.rewards[0]!.gain).toBe(`+${T2_PAY.coins}`);
    expect(html.slice(html.indexOf('class="rx-chest"'))).toContain(">60<");
    // Drawn ready and open, one over the other.
    expect(count(/class="chest-art is-ready"/g)).toBe(1);
    expect(count(/class="chest-art is-open"/g)).toBe(1);
  });

  it("names a title won in the player's language", async () => {
    await setLocale("vi");
    const titles = [{ id: C1_KEEPER_TITLE, since: 1 }];
    const { html } = await drawn(
      paid(
        payoutOf("stage:c1-t8", { titles }),
        payoutOf("chest:c1:6", { titles }),
      ),
    );
    expect(titleName(C1_KEEPER_TITLE)).not.toBe(C1_KEEPER_TITLE);
    expect(html.split(esc(titleName(C1_KEEPER_TITLE)))).toHaveLength(3);
    expect(html).not.toContain(C1_KEEPER_TITLE);
  });

  it("says the stars are saving until the server answers, the first one lit", async () => {
    // A win always earns the first star: it shows before the server says.
    const { html, count, view } = await drawn(undefined);
    expect(count(/class="story-star-won"/g)).toBe(1);
    expect(html).toContain(plain(t("story.result.saving")));
    expect(view.rewards).toEqual([]);
  });

  it("lights this fight's stars while they save, with nothing new yet", async () => {
    const { html, count } = await drawn({
      ...SAVED,
      status: "saving",
      recorded: undefined,
    });
    expect(count(/class="story-star-won"/g)).toBe(2);
    expect(count(/is-new/g)).toBe(0);
    expect(html).toContain(plain(t("story.result.saving")));
  });

  it("says when they couldn't be saved", async () => {
    const { html } = await drawn({
      ...SAVED,
      status: "unavailable",
      recorded: undefined,
    });
    expect(html).toContain("rx-status is-error");
    expect(html).toContain(plain(esc(t("story.result.unavailable"))));
  });

  it("after a loss: its own heading, a note, no pay", async () => {
    const { html, count, view } = await drawn(
      {
        stageId: "c1-t2",
        encore: false,
        status: "lost",
        stars: 0,
        seconds: 40,
      },
      false,
    );
    expect(view.mood).toBe("loss");
    expect(view.status).toBeUndefined();
    expect(html).toContain(plain(t("story.result.lost")));
    expect(html).toContain(plain(esc(t("story.result.lostNote"))));
    expect(count(/class="story-star-won"/g)).toBe(0);
    expect(count(/rx-reward |rx-chest/g)).toBe(0);
  });

  it("after a loss with somebody to look after: a friend's words, not the note", async () => {
    const lost = {
      stageId: "c1-t2",
      encore: false,
      status: "lost",
      stars: 0,
      seconds: 40,
    };
    const ended = async (message: string) =>
      (await drawn(lost, false, { message, elapsed: 40 })).view.note?.text;
    expect(await ended(STORY_ESCORTS.fawnfare.lost!)).toBe(
      STORY_ESCORTS.fawnfare.lost,
    );
    // Any other line the fight ended on isn't one.
    expect(await ended(STORY_LINES.finaleDraw)).toBe(
      t("story.result.lostNote"),
    );
  });

  it("ends First Tussle on its own line: nobody won it", async () => {
    const title = async (stageId: string, message: string) =>
      (await drawn({ ...SAVED, stageId }, true, { message }, stageId)).view
        .title;
    expect(await title("finale-t5", STORY_LINES.finaleDraw)).toBe(
      t("story.line.finaleDraw"),
    );
    // The Octave has no line of its own; a bark in a fight is no ending.
    expect(await title("finale-t4", "")).toBe(t("story.result.cleared"));
    expect(await title("finale-t3", STORY_LINES.finaleHid)).toBe(
      t("story.result.cleared"),
    );
  });

  it("shows the Keeper's note a first clear gave and the friendships raised", async () => {
    const { html, count, view } = await drawn(
      {
        ...paid(
          payoutOf("stage:c1-t8", {}),
          payoutOf(friendRef("wombolder", 3), FRIENDSHIP_REWARDS[3]),
        ),
        stageId: "c1-t8",
      },
      true,
      undefined,
      "c1-t8",
    );
    expect(count(/class="note-prize"/g)).toBe(1);
    expect(count(/class="friend-row"/g)).toBe(1);
    expect(html).toContain("Wombolder");
    // Its shards stand in its row, not in the first clear's.
    expect(view.rewards).toEqual([]);
    // Short of room: its name beside the stars, its words in Details.
    const { WHOLE, wordsMarkup } =
        await import("../../apps/client/src/results/screen/words-markup"),
      { detailsMarkup } =
        await import("../../apps/client/src/results/screen/details-markup"),
      moved = { ...WHOLE, goals: true, keeperNote: true },
      front = wordsMarkup(view, moved);
    expect(front).toMatch(/class="rx-under".*class="note-chip"/);
    expect(front).not.toContain("note-prize");
    expect(detailsMarkup(view, moved)).toContain('class="note-prize"');
    // Won before, or with no Keeper: no note.
    expect((await drawn(SAVED)).count(/note-prize/g)).toBe(0);
  });

  it("a win goes on along the road; a loss is tried again or left", async () => {
    const { footMarkup } =
      await import("../../apps/client/src/results/screen/words-markup");
    const buttons = async (won: boolean, result?: unknown) => {
      const { view } = await drawn(result, won),
        foot = footMarkup(view, false);
      return (id: string) =>
        foot.match(new RegExp(`<button[^>]*id="${id}"[^>]*>`))?.[0] ?? "";
    };
    // Saving, saved, or not saved at all: a win is never a way out in red.
    for (const result of [
      undefined,
      SAVED,
      { ...SAVED, status: "unavailable" },
    ]) {
      const won = await buttons(true, result);
      expect(won("story-continue")).toContain("is-primary");
      expect(won("story-again")).not.toMatch(/^$|is-primary|is-leave/);
      expect(won("story-leave")).toBe("");
    }
    const lost = await buttons(false);
    expect(lost("story-continue")).toBe("");
    expect(lost("story-again")).toContain("is-primary");
    expect(lost("story-leave")).toContain("is-leave");
  });
});
