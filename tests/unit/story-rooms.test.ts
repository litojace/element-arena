// What a story room adds for chapters 2–7, on the real rooms: a champion
// beside you in a Spire room, bots that play Orb Rush, captains, and what
// the player's own play counts toward (docs/story-server.md).
import { describe, expect, it } from "vitest";
import { cloneArena } from "../../apps/server/src/bot-lookahead";
import { objectiveHint } from "../../apps/server/src/story/objective-hints";
import { isSpireArena, type SpireRoom } from "../../apps/server/src/spire";
import type { StoryRoom } from "../../apps/server/src/story/story-room";
import {
  CHARACTERS,
  RULES,
  roundsNeeded,
  RUSH,
  blankInput,
  rushGoals,
  type Fighter,
} from "../../packages/shared/src/index";
import { SPIRE_PARTY } from "../../packages/shared/src/spire";
import { STORY_ALLY } from "../../packages/shared/src/story/allies";
import { STORY_CAPTAIN } from "../../packages/shared/src/story/captain";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import type { StoryStage } from "../../packages/shared/src/story/types";
import { openStage } from "../helpers/story-room";

const seconds = (arena: StoryRoom, s: number) => {
  for (let i = 0; i < Math.round(s * RULES.tick); i++) arena.tick();
};
const put = (p: Fighter, x: number, y: number) =>
  Object.assign(p, { x, y, vx: 0, vy: 0 });
const byId = (arena: StoryRoom, id: string) =>
  arena.players.find((p) => p.id === id)!;

// The client loads a Spire room's roster behind the loading screen; one it
// doesn't name has its art made in the fight.
describe("who a Spire room says is coming", () => {
  const stages = STORY_CHAPTERS.flatMap((c) => c.stages).filter(
    (s) => s.kind === "waves" || s.kind === "elite",
  );
  it.each(stages.map((s) => [s.id, s.kind, s] as const))(
    "%s (%s): exactly the foes it brings, a captain and its escorts too",
    (_id, _kind, stage) => {
      let briefed: string[] = [];
      const { arena, plan } = openStage(stage, {
        atBriefing: (room) => {
          if (isSpireArena(room)) briefed = [...room.spire.state.roster];
        },
      });
      if (!isSpireArena(arena)) throw new Error("not a Spire room");
      const foes = [...new Set(plan.foes.map((f) => f.champion))].sort();
      expect(briefed.sort()).toEqual(foes);
      expect([...arena.spire.state.roster].sort()).toEqual(foes);
    },
  );
});

const RUSH_TEAMS: Partial<StoryStage> = {
  kind: "teams",
  allies: ["glacelle"],
  foes: [
    { champion: "tidefin", level: "normal", echo: true },
    { champion: "mossloth", level: "normal", echo: true },
  ],
  rules: [{ kind: "mutator", id: "rush" }],
};

describe("a champion beside you in a Spire room", () => {
  const stage: Partial<StoryStage> = {
    kind: "waves",
    place: { spireZone: 2 },
    foes: [
      { champion: "glacelle", level: "easy", echo: true, wave: 0 },
      { champion: "mossloth", level: "easy", echo: true, wave: 1 },
    ],
    rules: [{ kind: "mutator", id: "speed" }],
  };

  it("is company: the floor stays a solo player's, with the stage's rules", () => {
    const alone = openStage(stage).arena as StoryRoom & SpireRoom;
    const { arena, run } = openStage({ ...stage, allies: ["tidefin"] });
    if (!isSpireArena(arena)) throw new Error("not a Spire room");
    expect(alone.players.filter((p) => !p.echo)).toHaveLength(1);
    expect(arena.players.filter((p) => !p.echo)).toHaveLength(2);
    expect(run.allyIds).toHaveLength(1);
    expect(arena.raid.partySize).toBe(1);
    expect(arena.spire.state.limit).toBe(alone.spire.state.limit);
    expect(arena.spire.state.waves).toBe(2);
    expect(arena.rule("speed")).toBe(true);
    expect(alone.partyRule).toBeUndefined();
  });

  it("tells the client the Echoes it brings, to load before the fight", () => {
    const { arena, stand } = openStage(stage);
    if (!isSpireArena(arena)) throw new Error("not a Spire room");
    expect(arena.spire.state.roster).toEqual(["glacelle", "mossloth"]);
    stand();
    expect(arena.spire.state.roster).toEqual(["glacelle", "mossloth"]);
  });

  it("stands up again on its own, and its fall never ends the stage", () => {
    const { arena, run, stand } = openStage({ ...stage, allies: ["tidefin"] });
    stand();
    const ally = byId(arena, run.allyIds[0]);
    const foe = arena.players.find((p) => p.echo);
    arena.damage(ally, 9999, foe?.id ?? "");
    seconds(arena, 1);
    expect(ally.hp).toBeLessThanOrEqual(0);
    expect(run.facts.allyDowns).toEqual({ tidefin: 1 });
    seconds(arena, STORY_ALLY.dizzySeconds);
    expect(ally.hp).toBeGreaterThan(0);
    expect(arena.phase).toBe("playing");
  });
});

describe("Orb Rush's bots", () => {
  const open = () => {
    const room = openStage(RUSH_TEAMS);
    room.stand();
    const ally = byId(room.arena, room.run.allyIds[0]);
    const [a, b] = [...room.run.foeIds].map((id) => byId(room.arena, id));
    room.arena.courtGoals = undefined;
    return { ...room, ally, a, b };
  };
  const heading = (arena: StoryRoom, p: Fighter) => {
    const { dx, dy } = objectiveHint(arena, p, blankInput());
    return { dx: Math.round(dx), dy: Math.round(dy) };
  };
  const goTo = (from: Fighter, to: { x: number; y: number }) => {
    const d = Math.hypot(to.x - from.x, to.y - from.y);
    return {
      dx: Math.round((to.x - from.x) / d),
      dy: Math.round((to.y - from.y) / d),
    };
  };

  it("split the loose gems, one each", () => {
    const { arena, a, b } = open();
    put(a, 800, 200);
    put(b, 800, 250);
    // Both are nearer the top gem; only the nearest of them takes it.
    arena.gems = [
      { id: 1, x: 800, y: 100 },
      { id: 2, x: 800, y: 800 },
    ];
    expect(heading(arena, a)).toEqual({ dx: 0, dy: -1 });
    expect(heading(arena, b).dy).toBe(1);
  });

  it("carry home at two, or with enough to win, and fight with nothing to fetch", () => {
    const { arena, a } = open();
    const home = rushGoals("teams")[arena.teamOf(a)];
    put(a, 800, 130);
    arena.gems = [{ id: 1, x: 760, y: 130 }];
    a.gems = 1;
    expect(heading(arena, a)).toEqual({ dx: -1, dy: 0 });
    a.gems = 2;
    expect(heading(arena, a)).toEqual(goTo(a, home));
    a.gems = 1;
    arena.banked[arena.teamOf(a)] = RUSH.target - 1;
    expect(heading(arena, a)).toEqual(goTo(a, home));
    a.gems = 0;
    arena.gems = [];
    const fight = { ...blankInput(), dx: 0.6, dy: -0.8, basic: true };
    expect(objectiveHint(arena, a, { ...fight })).toEqual(fight);
  });

  it("an ally leaves you the gem you are nearer to", () => {
    const { arena, ally, me } = open();
    put(me, 700, 130);
    put(ally, 800, 130);
    arena.gems = [{ id: 1, x: 690, y: 130 }];
    const fight = { ...blankInput(), dx: 1 };
    expect(objectiveHint(arena, ally, { ...fight })).toEqual(fight);
    put(me, 200, 800);
    expect(heading(arena, ally)).toEqual({ dx: -1, dy: 0 });
  });
});

describe("an Echo Captain in a match room", () => {
  it("is bigger and tougher than the same Echo without it", () => {
    const room = openStage({
      kind: "teams",
      allies: ["coilemur"],
      foes: [
        { champion: "voltkit", level: "normal", echo: true, captain: true },
        { champion: "voltkit", level: "normal", echo: true },
      ],
    });
    room.stand();
    const { arena } = room;
    const [captain, plain] = [...room.run.foeIds].map((id) => byId(arena, id));
    expect(captain.elite).toBe(true);
    expect(plain.elite).toBeUndefined();
    expect(arena.hitRadius(captain)).toBe(
      RULES.radius * SPIRE_PARTY.eliteScale,
    );
    expect(arena.hitRadius(plain)).toBe(RULES.radius);
    const lost = (p: Fighter) => {
      const before = p.hp;
      arena.damage(p, 20, "");
      return before - p.hp;
    };
    expect(lost(captain) / lost(plain)).toBeCloseTo(STORY_CAPTAIN.takes);
  });
});

describe("what the player's own play counts", () => {
  it("counts the court's own hazard on you and on your foes, and no one's ring", () => {
    const { arena, run, me, stand } = openStage({
      place: { court: "tide-pools" },
    });
    stand();
    const foe = byId(arena, [...run.foeIds][0]);
    const pond = arena.layout().hazards.find((h) => h.damage > 0)!;
    put(me, pond.x, pond.y);
    put(foe, pond.x, pond.y);
    for (let i = 0; i < 60 * RULES.tick && !run.facts.hazardHits; i++)
      arena.tick();
    expect(run.facts).toMatchObject({ hazardHits: 1, hazardOnFoes: 1 });
    // Out of the closing ring, no one is credited: not the court's hazard.
    arena.damage(me, 1, "");
    arena.tick();
    expect(run.facts.hazardHits).toBe(1);
  });

  it("counts a foe's skill by its id, by round and for the stage", () => {
    const { arena, run, me, stand } = openStage({
      foes: [{ champion: "duskveil", level: "normal" }],
    });
    stand();
    const foe = [...run.foeIds][0];
    const skill = CHARACTERS.duskveil.skills[0];
    arena.damage(me, 5, foe, skill);
    arena.damage(me, 5, foe, skill);
    // Your own skill on them is not a hit you took.
    arena.damage(byId(arena, foe), 5, "me", CHARACTERS.voltkit.skills[0]);
    arena.tick();
    expect(run.deeds.stage.skillHits).toEqual({ [skill.id]: 2 });
    arena.damage(me, 9999, foe, CHARACTERS.duskveil.basic);
    seconds(arena, 0.5);
    expect(run.facts.rounds).toHaveLength(1);
    expect(run.facts.rounds[0].deeds.skillHits[skill.id]).toBe(2);
    expect(run.facts.rounds[0].champion).toBe("voltkit");
    // The next round starts from nothing; the stage keeps its count.
    expect(run.deeds.endRound().skillHits).toEqual({});
    expect(run.deeds.stage.skillHits[skill.id]).toBe(2);
  });

  it("counts your dashes and your orbs, not your ally's", () => {
    const { arena, run, me, stand } = openStage({
      kind: "teams",
      allies: ["glacelle"],
      foes: [
        { champion: "tidefin", level: "normal" },
        { champion: "mossloth", level: "normal" },
      ],
    });
    stand();
    const ally = byId(arena, run.allyIds[0]);
    for (const p of [me, ally]) {
      p.lastInput = { ...blankInput(), dx: 1, dash: true };
      p.hp -= 50;
    }
    arena.tick();
    for (const p of [me, ally]) p.lastInput = blankInput();
    seconds(arena, 1);
    arena.orbs = [me, ally].map((p, i) => ({
      id: 900 + i,
      x: p.x,
      y: p.y,
      kind: "heal" as const,
    }));
    arena.tick();
    expect(arena.orbs).toHaveLength(0);
    expect(run.deeds.stage).toMatchObject({ dashes: 1, orbs: 1 });
  });

  it("counts gems you bank and gems knocked out of you", () => {
    const { arena, run, me, stand } = openStage(RUSH_TEAMS);
    stand();
    const goals = arena.courtGoals ?? rushGoals("teams");
    me.gems = 3;
    arena.damage(me, RUSH.dropDamage + 5, [...run.foeIds][0]);
    expect(me.gems).toBe(2);
    arena.gems = [];
    put(me, goals[0].x, goals[0].y);
    arena.tick();
    expect(run.deeds.stage).toMatchObject({ gemsBanked: 2, gemsLost: 1 });
  });

  it("times each foe your side takes down", () => {
    const { arena, run, stand } = openStage({
      kind: "teams",
      allies: ["coilemur"],
      foes: [
        { champion: "voltkit", level: "normal", echo: true },
        { champion: "auralynx", level: "normal", echo: true },
      ],
    });
    stand();
    const [a, b] = [...run.foeIds].map((id) => byId(arena, id));
    arena.damage(a, 9999, "me");
    seconds(arena, 2);
    arena.damage(b, 9999, run.allyIds[0]);
    arena.tick();
    const [first, second] = run.facts.foeDowns;
    expect(run.facts.foeDowns).toHaveLength(2);
    expect(second - first).toBeCloseTo(2, 1);
  });

  it("counts nothing in the copy a bot looks ahead with", () => {
    const { arena, run, me, stand } = openStage(RUSH_TEAMS);
    stand();
    const copy = cloneArena(arena, 1);
    const mine = copy.players.find((p) => p.id === "me")!;
    mine.gems = 1;
    copy.orbTaken(mine);
    copy.dropGems(mine, 1);
    copy.tick();
    expect(run.deeds.stage).toMatchObject({ orbs: 0, gemsLost: 0 });
    expect(me.gems ?? 0).toBe(0);
  });
});

describe("a stage's length", () => {
  const needed = (rounds?: number) => {
    const { arena } = openStage({ rounds });
    const s = arena.snapshot();
    // What every screen counts from (the bar's "BO3", the briefing's goal).
    return {
      room: arena.roundsToWin,
      screens: roundsNeeded(s.mutators, s.introRounds),
      intro: arena.introRounds,
    };
  };
  it("is the same on every screen as in the room", () => {
    expect(needed(2)).toMatchObject({ room: 2, screens: 2 });
    expect(needed()).toMatchObject({ room: 3, screens: 3 });
  });
  it("is never a new player's short match, which pays the First Win XP", () => {
    expect(needed(2).intro).toBeUndefined();
  });
  it("is a match's usual length at most", () => {
    expect(() => needed(4)).toThrow(/first to 3/);
  });
});
