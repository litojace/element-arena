// The stage's escort (packages/shared/src/story/escort.ts, apps/server/src/
// story/escort.ts): someone on the player's side to keep alive. Some of the
// foes go for it, nothing moves it but its own rules, and the stage is lost
// with it.
import { describe, expect, it } from "vitest";
import {
  CHARACTERS,
  RULES,
  type CharacterId,
  type Fighter,
} from "../../packages/shared/src/index";
import {
  escortLostLine,
  STORY_ESCORTS,
  type StoryEscortId,
} from "../../packages/shared/src/story/escort";
import { storyRoomPlan } from "../../packages/shared/src/story/room-plan";
import {
  ESCORT_OPENINGS,
  type EscortOpening,
} from "../../apps/server/src/story/escort-openings";
import type { SpireArena } from "../../apps/server/src/spire";
import { openStage, testStage } from "../helpers/story-room";

const echo = (champion: CharacterId, wave = 0) => ({
  champion,
  level: "normal" as const,
  echo: true,
  wave,
});

/** A wave stage with an escort, its first wave on the court. */
function guard(
  body: StoryEscortId,
  over: Parameters<typeof openStage>[0] = {},
  waveIn = true,
) {
  const room = openStage({
    kind: "waves",
    place: { spireZone: body === "mortar" ? 4 : 1 },
    foes: [echo("glacelle"), echo("mystowl"), echo("sunbara")],
    rules: [{ kind: "escort", body }],
    ...over,
  });
  const arena = room.arena as unknown as SpireArena;
  const escort = arena.players.find((p) => p.body)!;
  const echoes = () => arena.players.filter((p) => p.echo);
  const wait = (seconds: number) => {
    for (let i = 0; i < seconds * RULES.tick; i++) arena.tick();
  };
  for (let i = 0; waveIn && i < 600 && echoes().length < 3; i++) arena.tick();
  return { ...room, arena, escort, echoes, wait };
}
const apart = (a: Fighter, b: { x: number; y: number }) =>
  Math.hypot(a.x - b.x, a.y - b.y);
const thump = {
  ...CHARACTERS.wombolder.skills[0],
  knockback: 200,
  status: undefined,
};

describe.each(["mortar", "fawnfare"] as const)("%s", (body) => {
  it("stands on the player's side with its own health, and is no raider", () => {
    const { arena, run, me, escort } = guard(body);
    expect(escort.hp).toBe(STORY_ESCORTS[body].health);
    expect(arena.teamOf(escort)).toBe(arena.teamOf(me));
    expect(arena.heroes()).toEqual([me]);
    expect(arena.isPerson(escort)).toBe(false);
    expect(arena.snapshot().story?.escort).toMatchObject({
      id: escort.id,
      body,
      health: STORY_ESCORTS[body].health,
    });
    expect(run.facts.escortLowest).toBe(1);
  });

  it("is hunted by its share of the foes, and by nobody else", () => {
    const { arena, me, escort, echoes } = guard(body);
    const { hunted } = STORY_ESCORTS[body];
    const hunts = echoes().map((foe) => {
      const weights = [escort, me].map((p) => arena.botTargetWeight(p, foe));
      // Each goes for one side or the other, never both.
      expect([...weights].sort()).toEqual([0, 1]);
      return weights[0] === 1;
    });
    expect(hunts).toEqual(hunts.map((_, i) => hunted[i % hunted.length]));
    // The player's own side never looks at it.
    expect(arena.botTargetWeight(escort, me)).toBe(1);
  });

  it("isn't pushed, slowed or healed past its own health", () => {
    const { arena, escort, echoes, stand } = guard(body);
    stand();
    const at = { x: escort.x, y: escort.y };
    arena.damage(escort, 10, echoes()[0].id, thump);
    expect(apart(escort, at)).toBe(0);
    arena.status(escort, "slow", 5);
    expect(escort.statuses).toEqual([]);
    // Not capped at the full health of the kit its fighter has.
    const hurt = escort.hp;
    arena.heal(escort, 4);
    expect(escort.hp).toBeGreaterThan(hurt);
    arena.heal(escort, 1e6);
    expect(escort.hp).toBe(STORY_ESCORTS[body].health);
  });

  it("loses the stage at no health left", () => {
    const { arena, run, escort, echoes } = guard(body);
    arena.damage(escort, 1e6, echoes()[0].id);
    arena.tick();
    expect(arena.phase).toBe("finished");
    expect(run.status).toBe("lost");
    expect(run.facts.escortLowest).toBe(0);
    const { lost } = STORY_ESCORTS[body];
    if (lost) expect(arena.raid.message).toBe(lost);
    expect(escortLostLine(arena.raid.message)).toBe(lost);
  });

  it("remembers its lowest health, and can't be hurt once the floor is won", () => {
    const { arena, run, me, escort, echoes, stand, wait } = guard(body);
    // No Echo lands a hit of its own in the ticks measured here.
    stand();
    const foe = echoes()[0].id;
    const { health } = STORY_ESCORTS[body];
    // Whatever the zone's strength does to it, what it lost is what counts.
    arena.damage(escort, 20, foe);
    const lowest = escort.hp / health;
    arena.tick();
    arena.heal(escort, 1e6);
    arena.tick();
    expect(lowest).toBeLessThan(1);
    expect(run.facts.escortLowest).toBeCloseTo(lowest, 6);
    for (const p of echoes()) arena.damage(p, 1e6, me.id);
    arena.tick();
    expect(arena.spire.state.clearedAt).toBeDefined();
    arena.damage(escort, 1e6, foe);
    wait(4);
    expect(run.status).toBe("won");
  });
});

describe("the mortar", () => {
  it("never moves from the middle of the court", () => {
    const { escort, me, wait } = guard("mortar");
    me.x = 300;
    wait(3);
    expect(escort).toMatchObject(STORY_ESCORTS.mortar.at!);
  });
});

describe("Fawnfare", () => {
  const { follows, squeak, guard: by } = STORY_ESCORTS.fawnfare;
  /** Alone with the player: the foes far off and still. */
  const quiet = () => {
    const room = guard("fawnfare");
    room.stand();
    room.echoes().forEach((p, i) => Object.assign(p, { x: 1400, y: 200 + i }));
    return room;
  };

  it("follows behind the player, away from the nearest foe", () => {
    const { me, escort, wait } = quiet();
    Object.assign(me, { x: 700, y: 450 });
    wait(4);
    expect(apart(escort, me)).toBeLessThanOrEqual(follows!.behind + 5);
    expect(escort.x).toBeLessThan(me.x);
    const from = { x: escort.x, y: escort.y };
    me.x = 1000;
    wait(0.5);
    // Never faster than its catching up.
    expect(apart(escort, from)).toBeGreaterThan(50);
    expect(apart(escort, from)).toBeLessThanOrEqual(follows!.hurry * 0.5 + 20);
  });

  it("isn't left behind a wall: it comes back beside the player", () => {
    const { me, escort, wait } = quiet();
    // Each side of every stone of the zone's court.
    for (const x of [300, 640, 1000, 400, 1200])
      for (const y of [200, 450, 700]) {
        Object.assign(me, { x, y });
        wait(5);
        expect(apart(escort, me), `${x},${y}`).toBeLessThanOrEqual(
          follows!.behind * 1.7,
        );
      }
  });

  it("calms and mends beside a player who stands still in the quiet", () => {
    const { arena, me, escort, echoes, wait } = quiet();
    Object.assign(me, { x: 700, y: 450 });
    wait(2);
    arena.damage(escort, 100, echoes()[0].id);
    const hurt = escort.hp;
    const seen = () => arena.snapshot().story!.escort!;
    expect(seen().hitAt).toBeUndefined();
    arena.tick();
    const hitAt = arena.time;
    expect(seen().hitAt).toBe(hitAt);
    const calm = () => seen().step === "calm";
    wait(follows!.calm.quiet - 0.2);
    expect(calm()).toBe(false);
    expect(escort.hp).toBe(hurt);
    wait(1.2);
    expect(calm()).toBe(true);
    // It calmed when the quiet was long enough, and says since when.
    expect(seen().since).toBeCloseTo(hitAt + follows!.calm.quiet, 1);
    expect(escort.hp).toBeGreaterThan(hurt);
    expect(escort.hp - hurt).toBeLessThanOrEqual(follows!.calm.heals * 1.2);
    // The player walks: it stops humming.
    me.x += 30;
    arena.tick();
    expect(calm()).toBe(false);
    expect(seen().hitAt).toBe(hitAt);
  });

  it("says it follows while it walks, and stands beside a player who stops", () => {
    const { arena, me, wait } = quiet();
    const step = () => arena.snapshot().story!.escort!.step;
    Object.assign(me, { x: 700, y: 450 });
    wait(2);
    me.x = 1000;
    wait(0.3);
    expect(step()).toBe("follow");
    arena.damage(me, 1, "nobody");
    wait(1.7);
    expect(step()).toBe("stand");
  });

  it("holds the first wave back until its opening is done", () => {
    const steps: number[] = [];
    const held = 2;
    ESCORT_OPENINGS.fawnfare = (fawn, player, now) => {
      Object.assign(fawn, { x: player.x + 200, y: player.y });
      let began = now;
      return {
        step(dt, at) {
          if (!steps.length) began = at;
          steps.push(dt);
          fawn.x -= 10 * dt;
          this.done = at - began >= held;
        },
        done: false,
        snapshot: () => ({ encore: true }),
      } as EscortOpening;
    };
    try {
      const { arena, escort, echoes } = guard("fawnfare", {}, false);
      const from = escort.x;
      const bell = arena.time;
      while (!echoes().length && arena.time < bell + 10) arena.tick();
      expect(arena.time - bell).toBeGreaterThanOrEqual(held - 0.1);
      expect(arena.time - bell).toBeLessThan(held + 2);
      // The scene alone moved it, and spoke in the snapshot.
      expect(steps.length).toBeGreaterThan(30);
      // Its time runs from the bell: the countdown is in none of its steps.
      expect(Math.max(...steps)).toBeLessThanOrEqual(1 / RULES.tick + 1e-6);
      expect(from - escort.x).toBeGreaterThan(held * 8);
      expect(arena.snapshot().story).toMatchObject({
        encore: true,
        escort: { body: "fawnfare" },
      });
      expect(arena.phase).toBe("playing");
    } finally {
      delete ESCORT_OPENINGS.fawnfare;
    }
  });

  it("squeaks when it is hit, and every foe wobbles", () => {
    const { arena, me, escort, echoes } = quiet();
    arena.damage(escort, 5, echoes()[0].id);
    arena.tick();
    for (const p of echoes())
      expect(
        p.statuses.some(
          (s) => s.kind === "slow" && s.until <= arena.time + squeak! + 0.05,
        ),
      ).toBe(true);
    expect(me.statuses).toEqual([]);
  });

  it("has its guard stay by it, and only that ally", () => {
    const { arena, run, escort, brains } = guard("fawnfare", {
      allies: ["cindrake", "auralynx"],
    });
    expect(brains.size).toBeGreaterThan(0);
    const still = { ...escort.lastInput, dx: 0, dy: 0 };
    const [cindrake, auralynx] = run.allyIds.map((id) =>
      arena.players.find((p) => p.id === id)!,
    );
    expect(auralynx.character).toBe(by!.champion);
    for (const p of [cindrake, auralynx])
      Object.assign(p, { x: escort.x + 400, y: escort.y });
    expect(arena.botInput(auralynx, { ...still }).dx).toBeLessThan(-0.9);
    expect(arena.botInput(cindrake, { ...still }).dx).not.toBeLessThan(-0.9);
  });
});

describe("a stage with an escort", () => {
  it("is fought in a Spire room", () => {
    const stage = testStage({ rules: [{ kind: "escort", body: "mortar" }] });
    expect(() => storyRoomPlan(stage, false)).toThrow(/Spire room/);
  });
  it("without one, a wave stage seats and says nothing of it", () => {
    const { arena, run } = guard("mortar", { rules: [] });
    expect(arena.players.some((p) => p.body)).toBe(false);
    expect(arena.snapshot().story).not.toHaveProperty("escort");
    expect(run.facts.escortLowest).toBe(1);
  });
});
