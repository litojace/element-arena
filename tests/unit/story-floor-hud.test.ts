import { beforeEach, describe, expect, it } from "vitest";
import type { Fighter, Snapshot } from "../../packages/shared/src/index";
import { storyStage } from "../../packages/shared/src/story/catalog";
import type { StoryStage } from "../../packages/shared/src/story/types";
import { createSpireArena } from "../../apps/server/src/spire";
import { resetHealthTrails } from "../../apps/client/src/raid-health-trail";
import { spireHudView } from "../../apps/client/src/raid-hud";
import { resetStoryLines } from "../../apps/client/src/story/story-lines";
import { storyFloorLine } from "../../apps/client/src/story/story-floor";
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
  const card = (s: Snapshot) =>
    storyFloorCard(s, s.players.find((p) => p.id === "me") as Fighter)!;
  it("tells what comes and the three stars, with no word of a climb", () => {
    const { briefing } = room(stage("c1-t3"));
    const { kicker, title, body } = card(briefing);
    expect([kicker, title]).toEqual([
      "Story · Chapter 1 · Stage 3 · Echoes in the Columns",
      "Beat every Echo!",
    ]);
    expect(body).toContain("3 waves of Echoes");
    expect(body.match(/<li>/g)).toHaveLength(3);
    // Its reason is its chapter's own words ("climb over").
    const why = stageWhy("c1-t3");
    expect(body).toContain(why);
    expect(body.replace(why, "")).not.toMatch(/floor|bless|climb/i);
  });
  it("asks a floor game's own thing, and counts no Echoes it hasn't", () => {
    for (const [id, goal] of [
      ["finale-t4", "Play all seven notes!"],
      ["finale-t5", "Say hello!"],
    ]) {
      const { briefing } = room(stage(id));
      const { title, body } = card(briefing);
      expect(title, id).toBe(goal);
      expect(body, id).not.toMatch(/Echo/);
      const counting = card({ ...briefing, phase: "countdown" });
      expect(counting.body, id).toContain(goal);
    }
  });
  it("says the stage's rule too", () => {
    const { body } = card(room(stage("c1-t3")).briefing);
    expect(body.match(/spire-lead/g)).toHaveLength(1);
    const row = stage("c1-t3");
    const rules = row.rules;
    row.rules = [{ kind: "mutator", id: "turbo" }];
    try {
      expect(card(room(row).briefing).body).toContain(
        "Skills come back twice as fast.",
      );
    } finally {
      row.rules = rules;
    }
  });
  it("names an elite stage's captain", () => {
    const { briefing } = room(stage("c1-s2"));
    expect(card(briefing).title).toBe("Echo Captain Wombolder");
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
