// "Give the captain's borrowed move its own answer" (the star goal
// `answer-borrowed`): what the Spire's elite rooms count for each raider,
// and what the player's story run reads of it.
import { describe, expect, it } from "vitest";
import {
  CHARACTERS,
  RULES,
  type Fighter,
} from "../../packages/shared/src/index";
import type { RaidAttack, RaidWarning } from "../../packages/shared/src/index";
import { ANSWERED_MECHANICS } from "../../packages/shared/src/story/goal-fit";
import type { RaidArena } from "../../apps/server/src/raid";
import { openStage } from "../helpers/story-room";

/** The captain's dive, flown by hand instead of by its deck. */
type Captain = RaidArena & {
  resolveWarning(w: RaidWarning, boss: Fighter): void;
};

/** An elite stage whose captain borrows `move`, you and Voltkit against it. */
function elite(
  move: (typeof ANSWERED_MECHANICS)[number],
  spireZone: 2 | 6 | 7,
) {
  const room = openStage(
    {
      kind: "elite",
      place: { spireZone },
      foes: [
        {
          champion: "coilemur",
          level: "normal",
          echo: true,
          borrows: move,
        },
      ],
      allies: ["voltkit"],
    },
    { pick: "tidefin" },
  );
  const arena = room.arena as unknown as Captain;
  // The captain walks on a moment after the floor starts.
  const onCourt = () => arena.players.find((p) => p.elite);
  for (let i = 0; i < 10 * RULES.tick && !onCourt(); i++) arena.tick();
  const captain = onCourt()!;
  room.stand();
  arena.nextAttack = Infinity;
  arena.raid.warnings = [];
  const ally = arena.players.find((p) => p.id === room.run.allyIds[0])!;
  const answers = () => {
    arena.tick();
    return arena.attackAnswers[room.me.id] ?? 0;
  };
  return { ...room, arena, captain, ally, answers };
}

describe("answering a captain's borrowed move", () => {
  it("bubbles: the one whose shot pops it, once a bubble", () => {
    const { arena, me, ally, answers } = elite("bubbles", 2);
    const bubble = (id: number, y: number) => ({
      id,
      x: 800,
      y,
      vx: 0,
      vy: 0,
      until: arena.time + 9,
    });
    const shot = (owner: Fighter, y: number) =>
      ({
        id: 900 + y,
        owner: owner.id,
        x: 800,
        y,
        vx: 0,
        vy: 0,
        ability: CHARACTERS.tidefin.basic,
        until: arena.time + 9,
        hit: [],
      }) as unknown as (typeof arena.projectiles)[number];
    arena.raid.bubbles = [bubble(1, 200), bubble(2, 500), bubble(3, 700)];
    arena.projectiles = [shot(me, 200), shot(ally, 700)];
    expect(answers()).toBe(1);
    // The one nobody shot is still there.
    expect(arena.raid.bubbles.map((b) => b.id)).toEqual([2]);
    expect(arena.attackAnswers[ally.id]).toBe(1);
  });

  it("polarity: beside an ally counts, the pad alone doesn't", () => {
    const { arena, me, ally, answers } = elite("polarity", 7);
    const mark = (p: Fighter, sign: 1 | -1) => ({
      playerId: p.id,
      sign,
      until: arena.time + 3,
      cancelled: false,
    });
    Object.assign(me, { x: 400, y: 450 });
    Object.assign(ally, { x: 1200, y: 450 });
    arena.raid.polarities = [mark(me, 1), mark(ally, -1)];
    arena.raid.polarityPad = {
      x: 400,
      y: 450,
      sign: -1,
      until: arena.time + 3,
    };
    expect(answers()).toBe(0);
    expect(arena.raid.polarities[0].cancelled).toBe(true);
    arena.raid.polarityPad = undefined;
    arena.raid.polarities = [mark(me, 1), mark(ally, -1)];
    Object.assign(ally, { x: 440, y: 450 });
    expect(answers()).toBe(1);
    // A cancelled mark is not cancelled again.
    expect(answers()).toBe(1);
  });

  it("dive: one hit each landing, within two seconds of it", () => {
    const { arena, me, captain, answers } = elite("dive", 6);
    const land = () => {
      const w = { kind: "dive-bomb", x: 800, y: 300, tx: 800, ty: 700 };
      Object.assign(captain, { x: 800, y: 300 });
      arena.resolveWarning(w as RaidWarning, captain);
      const landings = () =>
        arena.events.filter((e) => e.kind === "raid-impact").length;
      const before = landings();
      for (let i = 0; i < RULES.tick && landings() === before; i++)
        arena.tick();
      expect(landings()).toBe(before + 1);
    };
    const hit = () => arena.damage(captain, 5, me.id);
    hit();
    expect(answers()).toBe(0);
    land();
    hit();
    hit();
    expect(answers()).toBe(1);
    land();
    for (let i = 0; i < 2.2 * RULES.tick; i++) arena.tick();
    hit();
    expect(answers()).toBe(1);
  });

  it("reaches the stage's facts when the room finishes", () => {
    const { arena, run, me, captain, answers } = elite("dive", 6);
    arena.attackAnswers[me.id] = 2;
    answers();
    arena.damage(captain, 99999, me.id);
    for (let i = 0; i < 20 * RULES.tick && run.status === "fighting"; i++)
      arena.tick();
    expect(run.status).toBe("won");
    expect(run.facts.borrowedAnswers).toBe(2);
  });
});
