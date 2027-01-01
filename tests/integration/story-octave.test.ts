// The Octave (the finale's T4) in its own room, as the server plays it
// (apps/server/src/story/floor/octave/): the seven notes, what misses one,
// and that nobody can lose (docs/story/finale.md, section 8).
import { describe, expect, it } from "vitest";
import {
  FIGHTER_IDS,
  RULES,
  blankInput,
  blocked,
  type CharacterId,
  type Input,
} from "../../packages/shared/src/index";
import { FINALE_T4 } from "../../packages/shared/src/story/chapters/finale";
import { goalMet } from "../../packages/shared/src/story/fight-facts";
import { goalProblems } from "../../packages/shared/src/story/goal-fit";
import { noteSpot } from "../../packages/shared/src/story/octave";
import {
  OCTAVE as O,
  OCTAVE_BUBBLE_ID,
  OCTAVE_FIZZ_ID,
  lanternSpots,
  octaveSeconds,
  runePads,
} from "../../packages/shared/src/story/octave-game";
import { octaveDancer } from "../helpers/octave-dancer";
import { openStage } from "../helpers/story-room";

function octave(pick: CharacterId = "voltkit") {
  const { arena, me, run } = openStage(FINALE_T4, { pick });
  let seq = 0;
  const view = () => arena.snapshot().story!.octave!;
  const tick = (input: Partial<Input> = {}) => {
    arena.submit(me, {
      ...blankInput(),
      aimX: me.x,
      aimY: me.y - 100,
      ...input,
      seq: ++seq,
    });
    arena.tick();
  };
  const over = () => arena.phase !== "playing";
  /** Tick until `done`, with the player's hands from `act`. */
  const until = (
    done: () => boolean,
    act: () => Partial<Input> = () => ({}),
    most = 90,
  ) => {
    for (let t = 0; t < most; t += 1 / RULES.tick) {
      if (done()) return;
      tick(act());
    }
    throw new Error(`not reached in ${most}s: ${JSON.stringify(view())}`);
  };
  const dancer = octaveDancer();
  const dance = () => dancer(view(), me, arena.players, arena.time);
  /** The room as this note's move begins, the ones before it danced. */
  const at = (note: number) =>
    until(() => view().note === note && view().step === "do", dance);
  return { arena, me, run, view, tick, until, dance, at, over };
}
type Room = ReturnType<typeof octave>;
const stands = (r: Room, step: string) => () => r.view().step === step;
const put = (r: Room, at: { x: number; y: number }) =>
  Object.assign(r.me, { x: at.x, y: at.y });

describe("The Octave", () => {
  it("is danced clean by every fighter, in the time the design says", () => {
    for (const id of FIGHTER_IDS) {
      const r = octave(id);
      const from = r.arena.time;
      r.until(r.over, r.dance);
      expect(r.run.facts.notesMissed, id).toBe(0);
      expect(r.arena.time - from, id).toBeLessThanOrEqual(octaveSeconds() + 1);
      expect(r.run.facts.won, id).toBe(true);
      for (const goal of FINALE_T4.goals)
        expect(goalMet(goal, r.run.facts), `${id}: ${goal.kind}`).toBe(true);
    }
  });

  it("starts every note on the beat, and never leaves less than a second to hear one", () => {
    const r = octave();
    let was = { note: 0, step: "see" },
      began = r.arena.time,
      rang = 0;
    r.until(r.over, () => {
      const now = r.view();
      if (now.step === "ring" && was.step === "do") rang = r.arena.time;
      if (now.note !== was.note) {
        const beats = (r.arena.time - began) / O.beat;
        expect(Math.abs(beats - Math.round(beats)), `${now.note}`).toBeLessThan(
          0.06,
        );
        expect(r.arena.time - rang).toBeGreaterThanOrEqual(O.hear - 0.05);
        began = r.arena.time;
      }
      was = now;
      return r.dance();
    });
  });

  it("can't be lost: with your hands still, the first note comes again", () => {
    const r = octave();
    const full = r.me.hp;
    for (let i = 0; i < 40 * RULES.tick; i++) r.tick();
    expect(r.over()).toBe(false);
    expect(r.view().note).toBe(0);
    expect(r.view().misses).toBeGreaterThan(3);
    expect(r.me.hp).toBe(full);
    expect(
      goalMet({ kind: "no-note-missed" }, { ...r.run.facts, won: true }),
    ).toBe(false);
  });

  it("keeps what you played: a miss replays its own note only", () => {
    const r = octave();
    r.at(2);
    const wrong = (r.view().pick! + 1) % 3;
    put(r, lanternSpots()[wrong]);
    r.until(stands(r, "sour"));
    expect(r.view()).toMatchObject({ note: 2, misses: 1 });
    r.until(stands(r, "see"));
    expect(r.view().note).toBe(2);
    r.until(() => r.view().note === 3, r.dance);
    expect(r.view().misses).toBe(0);
    expect(r.run.facts.notesMissed).toBe(1);
  });

  it("widens a note from its second miss", () => {
    const r = octave();
    const off = O.meteor.radius * 1.2;
    const spot = noteSpot(0);
    const play = () => {
      put(r, { x: spot.x + off, y: spot.y });
      return {};
    };
    r.until(() => r.view().misses === 2, play);
    r.until(stands(r, "ring"), play, 12);
    expect(r.run.facts.notesMissed).toBe(2);
  });

  it("asks for three of your hits on the bubble, and nobody can push it away", () => {
    const r = octave("cindrake");
    r.at(1);
    const bubble = r.arena.players.find((p) => p.id === OCTAVE_BUBBLE_ID)!;
    const from = { x: bubble.x, y: bubble.y };
    r.until(() => (r.view().done ?? 0) > 0, r.dance, 4);
    const age = r.arena.time - r.view().since;
    expect(
      Math.hypot(bubble.x - from.x, bubble.y - from.y),
    ).toBeLessThanOrEqual(O.bubble.drift * age + 3);
    expect(r.view().done).toBeLessThan(1);
    r.until(stands(r, "ring"), r.dance, 4);
    expect(r.arena.players.some((p) => p.id === OCTAVE_BUBBLE_ID)).toBe(false);
  });

  it("shows the rune only while you watch, and chooses the pad you stop on", () => {
    const r = octave();
    r.until(() => r.view().note === 3, r.dance);
    const right = r.view().pick!;
    expect(right).toBeGreaterThanOrEqual(0);
    r.until(stands(r, "do"));
    expect(r.view().pick).toBeUndefined();
    const pads = runePads();
    put(r, pads[(right + 1) % 4]);
    r.tick();
    r.tick();
    put(r, noteSpot(3));
    for (let i = 0; i < 12; i++) r.tick();
    expect(r.view().step).toBe("do");
    put(r, pads[right]);
    r.until(stands(r, "ring"), undefined, 1);
  });

  it("never takes a pad you run across for the one you choose, whoever you are", () => {
    for (const id of FIGHTER_IDS)
      for (const misses of [1, O.wide.from]) {
        const r = octave(id);
        r.at(3);
        // Missed until its pads are as wide as they get.
        while (r.view().misses < misses) r.tick();
        r.until(() => r.view().step === "see", undefined, 5);
        const wrong = (r.view().pick! + 1) % 4;
        r.until(stands(r, "do"));
        // Straight over the middle of a wrong one, from side to side.
        const pad = runePads()[wrong];
        put(r, { x: pad.x, y: pad.y - 90 });
        r.until(
          () => r.me.y > pad.y + 90,
          () => ({ dy: 1 }),
          2,
        );
        expect(r.view().step, `${id}, ${misses} missed`).toBe("do");
      }
  });

  it("wants the light held on Lumoth without a break", () => {
    const r = octave();
    r.at(4);
    put(r, noteSpot(4));
    const { lumoth } = O.light;
    const hold = (seconds: number, aim: { x: number; y: number }) => {
      for (let t = 0; t < seconds; t += 1 / RULES.tick)
        r.tick({ aimX: aim.x, aimY: aim.y });
    };
    hold(0.7, lumoth);
    expect(r.view().done).toBeGreaterThan(0.5);
    hold(0.2, { x: r.me.x, y: r.me.y - 100 });
    expect(r.view().done).toBe(0);
    hold(1.1, lumoth);
    expect(r.view().step).toBe("ring");
  });

  it("blows the gale at you: stand and it moves you, walk into it and you hold", () => {
    for (const id of FIGHTER_IDS) {
      const r = octave(id);
      r.at(5);
      const spot = noteSpot(5);
      put(r, spot);
      r.until(() => r.arena.time - r.view().since > O.gale.from - 0.05);
      const still = octave(id);
      still.at(5);
      put(still, spot);
      still.until(stands(still, "do"));
      for (let t = 0; t < O.gale.from + O.gale.seconds; t += 1 / RULES.tick)
        still.tick();
      expect(
        Math.hypot(still.me.x - spot.x, still.me.y - spot.y),
        id,
      ).toBeGreaterThan(O.gale.push * 0.9);
      r.until(stands(r, "ring"), r.dance, 4);
      expect(r.run.facts.notesMissed, id).toBe(0);
    }
  });

  it("wants Fizz hit on the beat: too early sours it, and so does never", () => {
    const early = octave();
    early.at(6);
    early.until(stands(early, "sour"), () => ({
      ...early.dance(),
      basic: true,
    }));
    expect(early.arena.time - early.view().since).toBeLessThan(0.1);
    const never = octave();
    never.at(6);
    never.until(stands(never, "sour"), undefined, 4);
    expect(never.arena.players.some((p) => p.id === OCTAVE_FIZZ_ID)).toBe(
      false,
    );
  });

  it("rests your skills, and Fawnfare keeps to your heel, unhurt", () => {
    const r = octave();
    const fawn = r.arena.players.find((p) => p.body === "fawnfare")!;
    expect(r.arena.teamOf(fawn)).toBe(r.arena.teamOf(r.me));
    let most = 0;
    r.until(r.over, () => {
      most = Math.max(most, Math.hypot(fawn.x - r.me.x, fawn.y - r.me.y));
      return { ...r.dance(), skill: 0 };
    });
    expect(r.run.facts.ultimatesCast).toBe(0);
    expect(r.me.cooldowns.every((c) => !c)).toBe(true);
    expect(most).toBeLessThan(260);
  });

  it("has every place it sends you to on open floor, and goals that fit it", () => {
    const places = [
      ...Array.from({ length: 7 }, (_, i) => noteSpot(i)),
      ...lanternSpots(),
      ...runePads(),
      O.light.lumoth,
      O.start,
    ];
    octave();
    for (const p of places)
      expect(blocked(p.x, p.y), JSON.stringify(p)).toBe(false);
    expect(goalProblems(FINALE_T4)).toEqual([]);
  });
});
