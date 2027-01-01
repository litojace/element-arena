import { beforeEach, describe, expect, it } from "vitest";
import type { Fighter, Snapshot } from "../../packages/shared/src/index";
import { storyStage } from "../../packages/shared/src/story/catalog";
import type { StoryStage } from "../../packages/shared/src/story/types";
import { createSpireArena } from "../../apps/server/src/spire";
import { resetHealthTrails } from "../../apps/client/src/raid-health-trail";
import { spireHudView } from "../../apps/client/src/raid-hud";
import { resetStoryLines } from "../../apps/client/src/story/story-lines";
import { storyFloorLine } from "../../apps/client/src/story/story-floor";
import { briefingMarkup } from "../../apps/client/src/briefing/show";
import { stageWhy } from "../../apps/client/src/story/stage-why";
import { storyFloorCard } from "../../apps/client/src/story/story-floor-card";
import { openStage } from "../helpers/story-room";

const stage = (id: string) => storyStage(id)!.stage;
const hud = (s: Snapshot) => {
  const { title, health, cue, spire } = spireHudView(
    s,
    s.players.find((p) => p.id === "me")!,
  );
  return { title, health, cue, line: spire!.line, bar: spire!.bar };
};
/** The stage's room: its briefing, then the fight with everyone still. */
function room(over: StoryStage) {
  let briefing!: Snapshot;
  const { arena, stand } = openStage(over, {
    atBriefing: (a) => (briefing = structuredClone(a.snapshot())),
  });
  stand();
  const run = (s: number) => {
    for (let i = 0; i < s * 30; i++) arena.tick();
  };
  const beat = (n: number) =>
    [...arena.players.values()]
      .filter((p) => p.echo && p.hp > 0)
      .slice(0, n)
      .forEach((p) => arena.damage(p, 99999, "me"));
  return { arena, briefing, run, beat };
}
beforeEach(() => {
  resetHealthTrails();
  resetStoryLines();
});

describe("a story wave stage's battle HUD", () => {
  it("says the stage and its own waves, never a Spire floor", () => {
    const { arena, briefing, run, beat } = room(stage("c1-t3"));
    expect(hud(briefing)).toEqual({
      title: "STAGE 3",
      health: 0,
      cue: "Beat every Echo!",
      line: "Wave 1/3 · 1 Echo",
      bar: "floor",
    });
    run(2);
    expect(hud(arena.snapshot())).toMatchObject({
      health: 0,
      cue: "Beat every Echo!",
    });
    beat(1);
    run(5);
    // The second wave is this stage's: two Echoes, one of them down.
    expect(hud(arena.snapshot()).line).toBe("Wave 2/3 · 2 Echoes");
    beat(1);
    run(0.1);
    expect(hud(arena.snapshot())).toMatchObject({
      line: "Wave 2/3 · 1 Echo",
      health: 50,
    });
  });
  it("counts what is left where there is one wave", () => {
    const { briefing } = room(stage("c1-t3"));
    const one = { stage: stage("c1-t3"), waves: [3] };
    expect(storyFloorLine(one, briefing)).toBe("3 Echoes left");
  });
});

describe("a stage that is lost with whoever you look after", () => {
  it.each([
    ["c4-t7", "Keep the mortar safe!"],
    ["finale-t3", "Keep it safe!"],
  ])("%s says so in the fight and before it", (id, aim) => {
    const { arena, briefing, run } = room(stage(id));
    expect(hud(briefing).cue).toBe(aim);
    const you = briefing.players.find((p) => p.id === "me") as Fighter;
    expect(storyFloorCard(briefing, you)!.title).toBe(aim);
    run(4);
    expect(hud(arena.snapshot()).cue).toBe(aim);
  });
});

describe("a story elite stage's battle HUD", () => {
  it("names its captain and the move the stage lends it", () => {
    const { arena, briefing, run } = room(stage("c1-s2"));
    expect(hud(briefing)).toMatchObject({
      title: "ECHO CAPTAIN WOMBOLDER",
      line: "Side stage 1",
      health: 100,
      bar: "elite",
    });
    run(2);
    const s = arena.snapshot();
    expect(hud(s)).toMatchObject({
      title: "ECHO CAPTAIN WOMBOLDER",
      cue: "Echo Captain · it borrowed Cragmuff's eruptions",
    });
    // The floor under the room is another captain's: the stage's row decides.
    s.raid!.spire!.floor = 15;
    expect(hud(s).cue).toBe("Echo Captain · it borrowed Cragmuff's eruptions");
  });
});

describe("a story stage's briefing in a Spire room", () => {
  const me = (s: Snapshot) => s.players.find((p) => p.id === "me") as Fighter;
  const page = (s: Snapshot) =>
    briefingMarkup(s, me(s), { guide: "", note: "", ready: "" });
  const textOf = (markup: string, part: string) =>
    new RegExp(`class="${part}[^>]*>([^<]*)<`).exec(markup)?.[1];

  it("tells what comes and the three stars, with no word of a climb", () => {
    const markup = page(room(stage("c1-t3")).briefing);
    expect(textOf(markup, "bf-kicker")).toBe("Story · Chapter 1 · Stage 3");
    expect(textOf(markup, "bf-title")).toBe("Echoes in the Columns");
    expect(textOf(markup, "bf-aim")).toBe("Beat every Echo!");
    expect(markup.match(/aria-label="Wave \d"/g)).toHaveLength(3);
    expect(markup.match(/wm-star/g)).toHaveLength(3);
    // Its reason is its chapter's own words ("climb over").
    const why = textOf(markup, "bf-why")!;
    expect(stageWhy("c1-t3")).toContain(why);
    expect(markup.replaceAll(why, "")).not.toMatch(/floor|bless|climb/i);
  });
  it("asks a floor game's own thing, and counts no Echoes it hasn't", () => {
    for (const [id, goal] of [
      ["finale-t4", "Play all seven notes!"],
      ["finale-t5", "Say hello!"],
    ] as const) {
      const { briefing } = room(stage(id));
      const markup = page(briefing);
      expect(textOf(markup, "bf-aim"), id).toBe(goal);
      expect(markup, id).not.toContain("bf-waves");
      const counting = storyFloorCard(
        { ...briefing, phase: "countdown" },
        me(briefing),
      )!;
      expect(counting.body, id).toContain(goal);
    }
  });
  it("says the stage's rule too", () => {
    expect(page(room(stage("c1-t3")).briefing)).not.toContain("bf-note");
    const row = stage("c1-t3");
    const rules = row.rules;
    row.rules = [{ kind: "mutator", id: "turbo" }];
    try {
      expect(page(room(row).briefing)).toContain(
        "Skills come back twice as fast.",
      );
    } finally {
      row.rules = rules;
    }
  });
  it("names an elite stage's captain and the move it borrows", () => {
    expect(textOf(page(room(stage("c1-s2")).briefing), "bf-note")).toMatch(
      /Wombolder.*Cragmuff/,
    );
  });
});

describe("a climb", () => {
  it("keeps the Spire's words and cards", () => {
    const arena = createSpireArena("ROOM", 1);
    arena.add("me", "Ana", "voltkit");
    arena.start();
    const s = arena.snapshot();
    expect(hud(s).title).toBe("THE SPIRE · FLOOR 1");
    expect(hud(s).line).toMatch(/^Floor 1 · Wave 1\/\d · \d Echoes?$/);
    expect(storyFloorCard(s, s.players[0]!)).toBeUndefined();
  });
});
