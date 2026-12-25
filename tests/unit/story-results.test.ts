// A story stage's own results (story/story-results.ts) and its star goals
// in words (story/story-goal-words.ts): every goal kind has its line in
// every language; the server's `story-result` is checked at the edge and
// kept for its own room; the sheet lights the stars you hold, marks the
// new ones, sums what was paid and says whether the stars are saved.
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Fighter, Snapshot } from "../../packages/shared/src/index";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import type { StoryStage } from "../../packages/shared/src/story/types";
import { RAID_BOSS_ORDER } from "../../packages/shared/src/raid-roster";
import { ANSWERED_MECHANICS } from "../../packages/shared/src/story/goal-fit";
import { STORY_ESCORTS } from "../../packages/shared/src/story/escort";
import { STORY_LINES } from "../../packages/shared/src/story/lines";
import { payoutOf, stageRef } from "../../packages/shared/src/story/rewards";
import type { StarGoal } from "../../packages/shared/src/story/star-goals";
import { setLocale, t } from "../../apps/client/src/i18n";
import { LOCALES } from "../../apps/client/src/i18n/all";
import { esc } from "../../apps/client/src/ui/components";
import { titleName } from "../../apps/client/src/cosmetic-names";
import { titleTier } from "../../packages/shared/src/title-tier";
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
const results = () => import("../../apps/client/src/story/story-results");

beforeEach(async () => {
  await setLocale("en");
  (await results()).forgetStoryResult();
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
    const { noteStoryResult, storyResultOf } = await results();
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

describe("the sheet", () => {
  const markup = async (
    result?: unknown,
    won = true,
    raid?: object,
    stageId = "c1-t2",
  ) => {
    const { storyResultsMarkup } = await results();
    const state = ROOM({ stageId, encore: false });
    if (!won) state.winner = "p2";
    if (raid) state.raid = raid as never;
    const html = storyResultsMarkup(state, ME, result as never, true);
    const count = (re: RegExp) => (html.match(re) ?? []).length;
    return { html, count };
  };

  it("lights the stars you now hold and marks this fight's new one", async () => {
    const { html, count } = await markup(SAVED);
    expect(count(/<i class="is-lit/g)).toBe(3);
    expect(count(/is-new/g)).toBe(2); // the star and its goal's tag
    expect(count(/<li class="is-met"/g)).toBe(3);
    expect(html).toContain(t("story.result.saved"));
    expect(html).toContain(t("story.result.firstClear"));
    expect(html).toContain(T2_PAY.coins.toLocaleString("en-US"));
    expect(html).toContain(t("story.result.cleared"));
    expect(html).toContain(
      t("story.result.kicker", { chapter: 1, stage: "Stage 2" }),
    );
  });

  it("gives a chest this win opened its own card, after the first clear", async () => {
    const chest = {
      ...payoutOf("chest:c1:6", { coins: 60, shards: 10 }),
    };
    const { html, count } = await markup({
      ...SAVED,
      recorded: { ...SAVED.recorded, paid: [T2_PAY, chest] },
    });
    expect(count(/class="story-pay"/g)).toBe(1);
    expect(count(/class="story-pay is-chest"/g)).toBe(1);
    expect(html.indexOf(t("story.result.firstClear"))).toBeLessThan(
      html.indexOf(t("storymap.chest.opening", { n: 6 })),
    );
    // The chest's coins on its own card, not summed into the first clear.
    const first = html.slice(0, html.indexOf("is-chest"));
    expect(first).toContain(">50<");
    expect(first).not.toContain(">110<");
    // Drawn ready and open, one over the other.
    expect(count(/class="chest-art is-ready"/g)).toBe(1);
    expect(count(/class="chest-art is-open"/g)).toBe(1);
  });

  // The title comes by its English name; titleTag reads its tier from that
  // name and puts it in the player's language itself. Translated first,
  // the tier was lost outside English (and the name translated twice).
  it("shows a title won in the player's language, at its own tier", async () => {
    await setLocale("vi");
    const keeper = payoutOf("stage:c1-t8", {
      titles: [{ id: C1_KEEPER_TITLE, since: 1 }],
    });
    const { html } = await markup({
      ...SAVED,
      recorded: { ...SAVED.recorded, paid: [keeper] },
    });
    expect(html).toContain(`data-tier="${titleTier(C1_KEEPER_TITLE)}"`);
    expect(titleTier(C1_KEEPER_TITLE)).toBe("rare");
    expect(html).toContain(esc(titleName(C1_KEEPER_TITLE)));
    expect(titleName(C1_KEEPER_TITLE)).not.toBe(C1_KEEPER_TITLE);
  });

  it("says the stars are saving until the server answers, the first one lit", async () => {
    // A win always earns the first star: it shows before the server says.
    const { html, count } = await markup(undefined);
    expect(count(/<i class="is-lit/g)).toBe(1);
    expect(html).toContain(t("story.result.saving"));
    expect(html).not.toContain(t("story.result.firstClear"));
  });

  it("lights this fight's stars while they save, with nothing new yet", async () => {
    const { html, count } = await markup({
      ...SAVED,
      status: "saving",
      recorded: undefined,
    });
    expect(count(/<i class="is-lit/g)).toBe(2);
    expect(count(/is-new/g)).toBe(0);
    expect(html).toContain(t("story.result.saving"));
  });

  it("says when they couldn't be saved", async () => {
    const { html } = await markup({
      ...SAVED,
      status: "unavailable",
      recorded: undefined,
    });
    expect(html).toContain('class="story-save is-error"');
    expect(html).toContain(esc(t("story.result.unavailable")));
  });

  it("after a loss: its own heading, a note, no pay, on the defeat sheet", async () => {
    const { html, count } = await markup(
      {
        stageId: "c1-t2",
        encore: false,
        status: "lost",
        stars: 0,
        seconds: 40,
      },
      false,
    );
    expect(html).toContain("is-defeat");
    expect(html).toContain(t("story.result.lost"));
    expect(html).toContain(esc(t("story.result.lostNote")));
    expect(count(/<i class="is-lit/g)).toBe(0);
    expect(html).not.toContain("story-pay");
  });

  it("after a loss with somebody to look after: a friend's words, not the note", async () => {
    const lost = {
      stageId: "c1-t2",
      encore: false,
      status: "lost",
      stars: 0,
      seconds: 40,
    };
    const said = STORY_ESCORTS.fawnfare.lost!;
    const { html } = await markup(lost, false, { message: said, elapsed: 40 });
    expect(html).toContain(esc(said));
    expect(html).not.toContain(esc(t("story.result.lostNote")));
    // Any other line the fight ended on isn't one.
    const other = { message: STORY_LINES.finaleDraw, elapsed: 40 };
    expect((await markup(lost, false, other)).html).toContain(
      esc(t("story.result.lostNote")),
    );
  });

  it("ends First Tussle on its own line: nobody won it", async () => {
    const tussle = { ...SAVED, stageId: "finale-t5" };
    const drawn = { message: STORY_LINES.finaleDraw, elapsed: 4 };
    const { html } = await markup(tussle, true, drawn, "finale-t5");
    expect(html).toContain(`<h2>${t("story.line.finaleDraw")}</h2>`);
    expect(html).not.toContain(t("story.result.cleared"));
    // The Octave has no line of its own; a bark in a fight is no ending.
    for (const [stageId, message] of [
      ["finale-t4", ""],
      ["finale-t3", STORY_LINES.finaleHid],
    ] as const)
      expect(
        (await markup({ ...SAVED, stageId }, true, { message }, stageId)).html,
      ).toContain(`<h2>${t("story.result.cleared")}</h2>`);
  });

  /** The sheet's buttons, first to last: each id and its look. */
  const buttonsOf = (html: string) =>
    [...html.matchAll(/<button class="([^"]*)" id="([^"]*)"/g)].map(
      ([, look, id]) => [id, look],
    );

  it("goes on after a win: Continue is gold, Play again quiet, no Leave", async () => {
    // Saving, saved, or not saved at all: a win is never a way out in red.
    for (const result of [
      undefined,
      SAVED,
      { ...SAVED, status: "unavailable" },
    ])
      expect(buttonsOf((await markup(result)).html)).toEqual([
        ["story-continue", "primary btn-primary"],
        ["story-again", "secondary btn-secondary result-again"],
      ]);
  });

  it("tries again after a loss: Play again is gold, Leave red", async () => {
    const { html } = await markup({ ...SAVED, status: "lost" }, false);
    expect(buttonsOf(html)).toEqual([
      ["story-again", "primary btn-primary result-again"],
      ["story-leave", "secondary btn-secondary leave-button"],
    ]);
  });
});
