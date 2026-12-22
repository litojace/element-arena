import { describe, expect, it } from "vitest";
import {
  createStoryRoom,
  seatStory,
} from "../../apps/server/src/story/story-room";
import { storyRunOf } from "../../apps/server/src/story/story-arena";
import type { FloorRoom } from "../../apps/server/src/story/floor/floor-room";
import {
  FIGHTER_IDS,
  RULES,
  ULT_SLOT,
  blankInput,
  blocked,
  type CharacterId,
  type Input,
} from "../../packages/shared/src/index";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import { FINALE_T5 } from "../../packages/shared/src/story/drafts/finale";
import {
  FAWNFARE_ID,
  FIRST_TUSSLE as T,
  TUSSLE_NOTE,
  stillPlayerSeconds,
} from "../../packages/shared/src/story/first-tussle";
import { STORY_LINES } from "../../packages/shared/src/story/lines";
import { storyRoomPlan } from "../../packages/shared/src/story/room-plan";

// First Tussle's room (apps/server/src/story/floor/first-tussle.ts), played
// tick by tick as the server plays it: Fawnfare's headbutt lands in the end
// whatever you do, nobody can lose, and only your answer sounds the note.
const DT = 1 / RULES.tick;

function tussle(character: CharacterId = "voltkit") {
  const plan = storyRoomPlan(FINALE_T5, false, 7);
  const arena = createStoryRoom("TUSSLE", plan) as FloorRoom;
  const me = arena.add("me", "Tester", character);
  const run = seatStory(
    arena,
    {
      accountId: "demo",
      playerId: me.id,
      chapter: STORY_CHAPTERS[0],
      stage: FINALE_T5,
      plan,
    },
    7,
  );
  arena.start();
  arena.acknowledgeInstructions(me.id);
  const fawn = arena.players.find((p) => p.id === FAWNFARE_ID)!;
  let seq = 0;
  const view = () => arena.snapshot().story!.tussle!;
  /** One tick, with what the player does in it. */
  const tick = (input: Partial<Input> = {}) => {
    arena.submit(me, {
      ...blankInput(),
      aimX: fawn.x,
      aimY: fawn.y,
      ...input,
      seq: ++seq,
    });
    arena.tick(DT);
  };
  /** Tick until `done` (a function of nothing), at most `most` seconds. */
  const until = (
    done: () => boolean,
    act: () => Partial<Input> = () => ({}),
    most = 60,
  ) => {
    for (let t = 0; t < most; t += DT) {
      if (done()) return;
      tick(act());
    }
    throw new Error(`not reached in ${most}s; at ${JSON.stringify(view())}`);
  };
  until(() => arena.phase === "playing", undefined, 10);
  return { arena, me, fawn, run, view, tick, until };
}
type Room = ReturnType<typeof tussle>;
const landed = (r: Room) => () => r.view().step === "bonk";
/** Straight away from Fawnfare, round the court's middle at its edges. */
const flee = (r: Room) => (): Partial<Input> => {
  const { me, fawn } = r;
  const out = Math.atan2(me.y - 450, me.x - 800);
  const near = Math.hypot(me.x - 800, me.y - 450) > 300;
  const a = near ? out + Math.PI / 2 : Math.atan2(me.y - fawn.y, me.x - fawn.x);
  return { dx: Math.cos(a), dy: Math.sin(a) };
};
/** Stand until its aim is locked, then step aside. */
const sidestep = (r: Room) => (): Partial<Input> =>
  r.view().step === "headbutt"
    ? { dx: -Math.sin(r.fawn.angle), dy: Math.cos(r.fawn.angle), dash: true }
    : {};

describe("First Tussle", () => {
  it("opens with Fawnfare across the open floor from you", () => {
    const r = tussle();
    expect(r.arena.courtWalls()).toHaveLength(1); // the stairs
    expect(r.fawn).toMatchObject({ body: "fawnfare", team: 1, hp: T.health });
    expect(r.me.y - r.fawn.y).toBeCloseTo(T.apart, 0);
    expect(r.view().step).toBe("hello");
  });

  it("lands on a player who stands still, on time, for one point, for everyone", () => {
    for (const id of FIGHTER_IDS) {
      const r = tussle(id);
      const full = r.me.hp;
      r.until(landed(r));
      expect(r.arena.playTime, id).toBeCloseTo(stillPlayerSeconds(), 0);
      expect(r.me.hp, id).toBe(full - 1);
      expect(r.view().misses, id).toBe(0);
      // Side by side, touching: the two of you are seen whole.
      expect(Math.abs(r.fawn.x - r.me.x), id).toBeCloseTo(T.headbutt.touch, 0);
      expect(r.fawn.y, id).toBeCloseTo(r.me.y, 0);
    }
  });

  it("reaches you wherever you can stand, walls and stairs included", () => {
    for (let x = 60; x <= 1540; x += 40)
      for (let y = 60; y <= 840; y += 40) {
        const r = tussle();
        r.tick();
        if (blocked(x, y)) continue;
        Object.assign(r.me, { x, y, vx: 0, vy: 0 });
        r.until(landed(r), undefined, 45);
        expect(r.view().misses, `${x},${y}`).toBeLessThan(T.sure.from);
        // Looking at each other.
        const to = Math.atan2(r.fawn.y - r.me.y, r.fawn.x - r.me.x);
        expect(Math.cos(r.me.angle - to), `${x},${y}`).toBeGreaterThan(0.99);
      }
  });

  it("waits for you: no timer sounds the note, one line asks", () => {
    const r = tussle();
    r.until(landed(r));
    const at = { x: r.me.x, y: r.me.y };
    for (let t = 0; t < T.bonk.nudge - 0.2; t += DT)
      r.tick({ dx: 1, dash: true, jump: true });
    expect(r.arena.raid.message).toBe("");
    for (let t = 0; t < 30; t += DT) r.tick({ dx: 1 });
    expect(r.arena.raid.message).toBe(STORY_LINES.finaleTakesTwo);
    expect(r.view().step).toBe("bonk");
    expect(r.arena.phase).toBe("playing");
    // Everything holds: you too.
    expect({ x: r.me.x, y: r.me.y }).toEqual(at);
    expect(r.arena.events.some((e) => e.abilityId === TUSSLE_NOTE)).toBe(false);
  });

  it.each([
    ["the eighth button", { skill: ULT_SLOT }],
    ["your basic", { basic: true }],
  ])("sounds the note at %s, once, then ends as a draw", (_, press) => {
    const r = tussle();
    r.until(landed(r));
    r.tick(press);
    r.until(() => r.view().step === "note", undefined, 1);
    const notes = () =>
      r.arena.events.filter((e) => e.abilityId === TUSSLE_NOTE);
    expect(notes()).toHaveLength(1);
    expect(r.arena.projectiles).toHaveLength(0);
    r.until(
      () => r.arena.phase === "finished",
      undefined,
      T.note + 0.5,
    );
    expect(r.arena.raid.message).toBe(STORY_LINES.finaleDraw);
    expect(notes()).toHaveLength(1);
    expect(storyRunOf(r.arena)).toBe(r.run);
    expect(r.run.status).toBe("won");
    expect(r.run.stars).toBe(0b111);
  });

  it("gives the third star for a hello at once, not for a late one", () => {
    const late = tussle();
    late.until(landed(late));
    for (let t = 0; t < 0.7; t += DT) late.tick();
    late.tick({ basic: true });
    late.until(() => late.arena.phase === "finished");
    expect(late.run.facts.bumpBack).toBeGreaterThan(0.5);
    expect(late.run.stars).toBe(0b011);
  });

  it("stops the stage's clock when the headbutt lands", () => {
    const r = tussle();
    r.until(landed(r));
    const at = r.arena.playTime;
    for (let t = 0; t < 12; t += DT) r.tick();
    r.tick({ skill: ULT_SLOT });
    r.until(() => r.arena.phase === "finished");
    expect(r.run.facts.seconds).toBeCloseTo(at, 2);
    expect(r.run.stars).toBe(0b011);
  });

  it("misses a player who steps aside three times, and the room walks in the fourth", () => {
    const r = tussle();
    const said = new Set<string>();
    r.until(landed(r), () => {
      said.add(r.arena.raid.message);
      return sidestep(r)();
    });
    expect(r.view().misses).toBe(T.sure.from - 1);
    expect(said).toContain(STORY_LINES.finaleAim);
    expect(said).toContain(STORY_LINES.finaleHoldStill);
  });

  it("reaches a player who never stops running, whoever they are", () => {
    for (const id of FIGHTER_IDS) {
      const r = tussle(id);
      r.until(landed(r), flee(r), 45);
      expect(r.view().misses, id).toBeLessThan(T.sure.from);
    }
  });

  it("can't be beaten: it sits down laughing, gets up, and lands its hit", () => {
    const r = tussle();
    r.fawn.hp = 6;
    const steps = new Set<string>();
    r.until(landed(r), () => {
      steps.add(r.view().step);
      expect(r.fawn.hp).toBeGreaterThanOrEqual(1);
      return { basic: true };
    });
    expect(steps).toContain("dizzy");
  });

  it("slides at most a little when it is hit, for every champion's basic", () => {
    for (const id of FIGHTER_IDS) {
      const r = tussle(id);
      r.until(() => r.view().step === "hello" && r.arena.playTime > 0.1);
      const from = { x: r.fawn.x, y: r.fawn.y };
      Object.assign(r.me, { x: 800, y: 300 });
      r.until(
        () => r.view().step !== "hello",
        () => ({ basic: true }),
      );
      expect(
        Math.hypot(r.fawn.x - from.x, r.fawn.y - from.y),
        id,
      ).toBeLessThanOrEqual(T.push.most + T.push.recover * T.hello);
      expect(r.fawn.statuses, id).toEqual([]);
    }
  });

  it("lands on a player who hits it all along, and that hello counts", () => {
    for (const id of FIGHTER_IDS) {
      const r = tussle(id);
      r.until(landed(r), () => ({ basic: true }), 20);
      r.until(
        () => r.arena.phase === "finished",
        () => ({ basic: true }),
        5,
      );
      expect(r.view().misses, id).toBe(0);
      expect(r.run.facts.bumpBack, id).toBeLessThanOrEqual(0.5);
    }
  });

  it("rests the skills and the ultimate until the eighth button lights", () => {
    const r = tussle();
    r.me.ult = RULES.ultMax;
    for (const skill of [0, 1, 2, ULT_SLOT]) r.tick({ skill });
    expect(r.me.stats.skills).toBe(0);
    expect(r.me.cooldowns.every((c) => c === 0)).toBe(true);
  });
});
