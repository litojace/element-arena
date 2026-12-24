// Chapter 7's phase, "One Beat" (apps/server/src/story/keepers/
// storm-twins*.ts; docs/story/chapter-7.md on claude/story-design, section
// 8): Coilemur strikes Crackle on every beat, the player's strike on Fizz
// counts when it lands within the window, a button held down never wins it,
// three misses start it again, and three in sync end the fight. Before it,
// Coilemur and Voltkit help the player as only they do.
import { describe, expect, it } from "vitest";
import { blankInput, type Fighter } from "../../packages/shared/src/index";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import { STORY_LINES } from "../../packages/shared/src/story/lines";
import {
  ONE_BEAT,
  ribbonGlow,
  ribbonPoints,
  ribbonSag,
  ribbonSweeps,
  type OneBeatState,
} from "../../packages/shared/src/story/one-beat";
import type { StormTwinsArena } from "../../apps/server/src/raid-storm-twins";
import { strikesOn } from "../../apps/server/src/story/keepers/storm-twins-beat";
import { STORM_TWINS_VIEW } from "../../apps/client/src/story/keepers/storm-twins";
import {
  RIBBON_ART,
  beatRing,
  drawOneBeat,
  ringLight,
} from "../../apps/client/src/story/keepers/storm-twins-fx";
import { openStage } from "../helpers/story-room";

const TICK = 1 / 30;
const T8 = STORY_CHAPTERS.find((c) => c.id === "c7")!.stages.find(
  (s) => s.id === "c7-t8",
)!;

/** T8's room at its phase, the player beside Fizz and doing only what `play` says. */
function phase({ encore = false } = {}) {
  const { arena, me, run, brains } = openStage(T8, { encore });
  const room = arena as unknown as StormTwinsArena;
  room.raid.phase = 3;
  for (const twin of room.twins())
    twin.hp = (room.raid.maxHp * ONE_BEAT.at) / 2;
  const story = () => room.raid.story!;
  const beat = () => story().beat!;
  /** Ticks until `done`, the player striking Fizz whenever `strike` says so. */
  const play = (
    done: () => boolean,
    strike: () => boolean = () => false,
    limit = 60,
  ) => {
    for (let t = 0; t < limit; t += TICK) {
      if (done() || room.phase !== "playing") return;
      const [fizz] = room.twins();
      Object.assign(me, { x: fizz.x - 95, y: fizz.y, vx: 0, vy: 0 });
      me.lastInput = {
        ...blankInput(),
        aimX: fizz.x,
        aimY: fizz.y,
        basic: strike(),
      };
      room.tick(TICK);
    }
    throw new Error(`not done in ${limit} s: ${JSON.stringify(story())}`);
  };
  play(() => story().holding && !!story().beat);
  /** One strike, this long after the beat (before it: negative), then on to the next. */
  const strikeAt = (off: number) => {
    const { at } = beat();
    const sent = { done: false };
    play(
      () => beat().at > at || beat().rangAt !== undefined,
      () => {
        if (sent.done || room.time < at + off) return false;
        return (sent.done = true);
      },
    );
  };
  return { room, me, run, brains, story, beat, play, strikeAt };
}

describe("One Beat", () => {
  it("is won by three strikes on the beat, at the first go", () => {
    const { room, run, story, strikeAt } = phase();
    expect(story()).toMatchObject({ done: 0, of: 3 });
    for (let n = 1; n < 3; n++) {
      strikeAt(-0.1);
      expect(story().done).toBe(n);
    }
    strikeAt(0.1);
    expect(room.raid.message).toBe(STORY_LINES.c7RingTogether);
    for (let t = 0; t < 4 && room.phase === "playing"; t += TICK)
      room.tick(TICK);
    expect(room.raid.result).toBe("victory");
    expect(run.facts.phaseMisses).toBe(0);
  });

  it("has Coilemur strike Crackle on every beat", () => {
    const { room, beat, play } = phase();
    const crackle = room.twins()[1];
    const coilemur = room.players.find(
      (p) => p.character === "coilemur" && !p.raidBoss,
    )!;
    for (let n = 0; n < 2; n++) {
      const { at } = beat();
      let landed: number | undefined;
      play(() => {
        const hit = room.events.find(
          (e) =>
            e.kind === "hit" &&
            e.source === coilemur.id &&
            e.target === crackle.id &&
            (e.at ?? 0) > at - 1,
        );
        landed ??= hit?.at;
        return room.time > at + 0.5;
      });
      expect(Math.abs(landed! - at), `beat ${n + 1}`).toBeLessThan(0.15);
      play(() => beat().at > at);
    }
  });

  it("spends the beat on a strike too soon, and misses one too late", () => {
    const early = phase();
    early.strikeAt(-1.2);
    expect(early.beat().misses).toBe(1);
    expect(early.story().done).toBe(0);
    const late = phase();
    late.strikeAt(ONE_BEAT.window + 0.2);
    expect(late.beat().misses).toBe(1);
  });

  it("is never won by holding the button down", () => {
    const { story, play } = phase();
    let most = 0;
    play(
      () => {
        most = Math.max(most, story().done ?? 0);
        return story().tries === 1;
      },
      () => true,
    );
    expect(most).toBe(0);
  });

  it("starts again after three misses, and eases its window", () => {
    const { room, story, beat, play, strikeAt } = phase();
    play(() => story().tries === 1);
    expect(room.raid.message).toBe(STORY_LINES.c7Again);
    play(
      () => !!story().eased && beat().snappedAt === undefined,
      undefined,
      90,
    );
    expect(beat().window).toBe(ONE_BEAT.easedWindow);
    // Eased, a strike too soon costs nothing.
    strikeAt(-1.5);
    expect(beat().spentAt).toBeUndefined();
    strikeAt(-0.8);
    expect(story().done).toBe(1);
  });

  it("keeps its half second in the Encore, however many goes", () => {
    const { story, beat, play } = phase({ encore: true });
    play(() => story().tries === 4, undefined, 120);
    play(() => beat().snappedAt === undefined);
    expect(story().eased).toBeUndefined();
    expect(beat().window).toBe(ONE_BEAT.window);
  });

  it("downs nobody: the player stops at 1 health, the allies are never hurt", () => {
    const { room, me, run, play } = phase();
    const allies = run.allyIds.map((id) =>
      room.players.find((p) => p.id === id)!,
    );
    const before = allies.map((p) => p.hp);
    for (const p of [me, ...allies]) room.damage(p, 9999, room.twins()[0].id);
    expect(me.hp).toBeGreaterThan(0);
    expect(allies.map((p) => p.hp)).toEqual(before);
    play(() => room.raid.story!.tries === 1);
    expect(me.hp).toBeGreaterThan(0);
  });

  it("keeps both twins in the middle of the Ring, apart, and never jumps them", () => {
    const { room, story, play } = phase();
    let was = room.twins().map((t) => ({ x: t.x, y: t.y }));
    const settled = room.time + 4;
    play(
      () => {
        const [fizz, crackle] = room.twins();
        for (const [i, t] of [fizz, crackle].entries()) {
          // A Twin Rush is the fastest they go.
          expect(Math.hypot(t.x - was[i].x, t.y - was[i].y)).toBeLessThan(75);
          if (room.time < settled) continue;
          expect(t.x).toBeGreaterThanOrEqual(400);
          expect(t.x).toBeLessThanOrEqual(1200);
          expect(t.y).toBeGreaterThanOrEqual(310);
          expect(t.y).toBeLessThanOrEqual(630);
        }
        if (room.time > settled)
          expect(
            Math.hypot(fizz.x - crackle.x, fizz.y - crackle.y),
          ).toBeGreaterThan(200);
        was = room.twins().map((t) => ({ x: t.x, y: t.y }));
        return story().tries === 2;
      },
      undefined,
      90,
    );
  });
});

describe("a strike", () => {
  const event = (id: number, kind: string, over = {}) =>
    ({
      id,
      kind,
      x: 0,
      y: 0,
      color: 0,
      owner: "me",
      source: "me",
      target: "fizz",
      abilityId: "zap",
      at: id / 10,
      ...over,
    }) as never;
  it("is a cast's first hit on Fizz: no burn, no miss, no second hit", () => {
    const strikes = strikesOn("fizz", "me", 0);
    expect(
      strikes(
        [
          event(1, "hit"),
          event(2, "cast"),
          event(3, "hit", { target: "crackle" }),
          event(4, "hit", { miss: true }),
          event(5, "hit"),
          event(6, "hit"),
        ],
        9,
      ),
    ).toEqual([0.5]);
    // Events already read are not read again.
    expect(strikes([event(5, "hit"), event(7, "hit")], 9)).toEqual([]);
  });
});

describe("the ribbon", () => {
  const beat: OneBeatState = {
    fizz: "a",
    crackle: "b",
    fizzAt: { x: 0, y: 0 },
    from: 10,
    at: 12,
    window: 0.5,
    lit: [],
    misses: 0,
  };
  const jumps = (value: (time: number) => number, from: number, to: number) => {
    let most = 0;
    for (let t = from; t < to; t += TICK)
      most = Math.max(most, Math.abs(value(t + TICK) - value(t)));
    return most;
  };
  it("brightens to the beat, and never blinks", () => {
    expect(ribbonGlow(beat, 10)).toBe(0);
    expect(ribbonGlow(beat, 12)).toBe(1);
    expect(ribbonGlow(beat, 13)).toBe(0);
    for (const over of [
      {},
      { spentAt: 11 },
      { rangAt: 11.6 },
      { rangAt: 12.4 },
    ])
      expect(
        jumps((t) => ribbonGlow({ ...beat, ...over }, t), 9, 15),
        JSON.stringify(over),
      ).toBeLessThan(0.15);
  });
  it("sweeps from one side to the other, and is back in the middle after", () => {
    const swing = { from: 20, sweeps: 1.1, reach: 210, side: 1 as const };
    expect(ribbonSag(swing, 20)).toBe(0);
    expect(ribbonSag(swing, 20.55)).toBeCloseTo(210);
    expect(ribbonSag(swing, 21.65)).toBeCloseTo(-210);
    expect(ribbonSag(swing, 22.1)).toBeCloseTo(0);
    expect(ribbonSweeps(swing, 20.3)).toBe(false);
    expect(ribbonSweeps(swing, 21)).toBe(true);
    expect(jumps((t) => ribbonSag(swing, t), 19.9, 22.2)).toBeLessThan(45);
    const points = ribbonPoints({ x: 0, y: 0 }, { x: 400, y: 0 }, 100);
    expect(points[0]).toEqual({ x: 0, y: 0 });
    expect(points[5].y).toBeCloseTo(100);
  });
});

describe("the ring round Fizz", () => {
  const beat = { from: 10, at: 12, window: 0.5 } as OneBeatState;
  const { from, to } = RIBBON_ART.closes;
  it("says when to strike by its size and weight alone, with no color or ribbon", () => {
    let last = Infinity;
    for (let t = 10; t <= 12.001; t += 0.1) {
      const { r } = beatRing(beat, t, false);
      expect(r).toBeLessThan(last);
      last = r;
    }
    expect(beatRing(beat, 10, false).r).toBe(from);
    expect(beatRing(beat, 12, false).r).toBe(to);
    expect(from).toBeGreaterThan(to * 2);
    const thin = beatRing(beat, 11.2, false).width;
    expect(beatRing(beat, 12, false).width).toBeGreaterThan(thin * 2);
    expect(beatRing(beat, 12.45, false).width).toBeGreaterThan(thin * 1.5);
  });
  it("stays still with Reduce motion, and still thickens on the beat", () => {
    const at = (t: number) => beatRing(beat, t, true);
    expect(at(10.5).r).toBe(at(12).r);
    expect(at(12).width).toBeGreaterThan(at(11.2).width * 2);
  });
});

describe("the answer arrow", () => {
  it("points at Fizz once a go is lost, while it is far", () => {
    const { room, story, play } = phase();
    const [fizz] = room.twins();
    const far = { x: fizz.x - 500, y: fizz.y };
    expect(STORM_TWINS_VIEW.answer!(room.raid, far)).toBeUndefined();
    play(() => story().tries === 1);
    const at = story().beat!.fizzAt;
    expect(
      STORM_TWINS_VIEW.answer!(room.raid, { x: at.x - 500, y: at.y }),
    ).toEqual(at);
    expect(
      STORM_TWINS_VIEW.answer!(room.raid, { x: at.x - 90, y: at.y }),
    ).toBeUndefined();
  });
});

describe("Coilemur and Voltkit before the phase", () => {
  function fight() {
    const { arena, me, run } = openStage(T8);
    const room = arena as unknown as StormTwinsArena;
    const ally = (id: string) =>
      room.players.find(
        (p) => run.allyIds.includes(p.id) && p.character === id,
      )!;
    const put = (p: Fighter, x: number, y: number) =>
      Object.assign(p, { x, y, vx: 0, vy: 0 });
    const hint = (p: Fighter) =>
      room.storyHint?.({ arena: room } as never, p, {
        ...blankInput(),
        dx: 0,
        dy: 0,
      });
    room.raid.warnings = [];
    room.raid.polarities = [];
    room.raid.stormFields = [];
    return {
      room,
      me,
      coil: ally("coilemur"),
      volt: ally("voltkit"),
      put,
      hint,
    };
  }
  const mark = (playerId: string, sign: 1 | -1, until: number) =>
    ({ playerId, sign, until }) as never;

  it("walks to the player when marked with the other sign", () => {
    const { room, me, coil, put, hint } = fight();
    put(me, 500, 450);
    put(coil, 900, 450);
    const until = room.time + 5;
    room.raid.polarities = [mark(me.id, 1, until), mark(coil.id, -1, until)];
    expect(hint(coil)!.dx).toBeLessThan(-0.5);
    room.raid.polarities = [mark(me.id, 1, until), mark(coil.id, 1, until)];
    expect(hint(coil)).toBeUndefined();
  });

  it("springs Voltkit off Coilemur when one sign marks both", () => {
    const { room, coil, volt, put, hint } = fight();
    put(coil, 800, 450);
    put(volt, 860, 450);
    const until = room.time + 5;
    room.raid.polarities = [mark(coil.id, 1, until), mark(volt.id, 1, until)];
    expect(hint(volt)!.dx).toBeGreaterThan(0.5);
  });

  it("has Voltkit take a Chain Lightning meant for the player, once beside them", () => {
    const { room, me, volt, put, hint } = fight();
    const bolt = {
      id: "b",
      kind: "chain-lightning",
      targetId: me.id,
      x: 0,
      y: 0,
      tx: 0,
      ty: 0,
      radius: 1,
    };
    room.raid.warnings = [bolt as never];
    put(me, 500, 450);
    put(volt, 900, 450);
    expect(hint(volt)!.dx).toBeLessThan(-0.5);
    expect(bolt.targetId).toBe(me.id);
    put(volt, 560, 450);
    hint(volt);
    expect(bolt.targetId).toBe(volt.id);
  });

  it("keeps Voltkit on Coilemur's tail", () => {
    const { coil, volt, put, hint } = fight();
    put(coil, 500, 450);
    put(volt, 1000, 450);
    expect(hint(volt)!.dx).toBeLessThan(-0.5);
    put(volt, 560, 450);
    expect(hint(volt)).toBeUndefined();
  });
});

// The glow once grew to the ring's end, biggest when it no longer showed:
// 0.46 screens of light in a phone's frame, more than any champion's kit
// draws (effect-budget.spec.ts), where the beats themselves draw 0.16.
describe("the twins' ring at the end", () => {
  const { lasts } = RIBBON_ART.ring;
  // (Fortieths, so one step falls just where the fade begins.)
  const steps = Array.from({ length: 41 }, (_, i) => (i / 40) * lasts);

  it("spreads, but its glow never grows while it fades", () => {
    for (const [i, t] of steps.slice(1).entries()) {
      const before = ringLight(steps[i], false),
        now = ringLight(t, false);
      expect(now.out, `${t} s`).toBeGreaterThanOrEqual(before.out);
      if (now.light < before.light)
        expect(now.glow, `${t} s`).toBeCloseTo(before.glow, 5);
    }
  });

  it("starts and ends at nothing, and stays its size with Reduce motion", () => {
    expect(ringLight(0, false).light).toBe(0);
    expect(ringLight(lasts, false).light).toBe(0);
    const sizes = steps.map((t) => ringLight(t, true).glow);
    expect(new Set(sizes).size).toBe(1);
  });

  it("passes behind the three lit lamps, so they stay whole", () => {
    const { room, beat } = phase();
    const [fizz] = room.twins();
    Object.assign(beat(), { lit: [1, 2, 3], rangAt: room.time - 0.6 });
    // What is drawn, in order: on the light's layer it would cover the lamps.
    const drawn: { layer: string; shape: string; x: number; y: number }[] = [];
    const layer = (name: string) => {
      const pen: unknown = new Proxy(
        {},
        {
          get: (_, shape: string) => (x: number, y: number) => {
            drawn.push({ layer: name, shape, x, y });
            return pen;
          },
        },
      );
      return pen;
    };
    const fx = {
      g: layer("light"),
      solid: layer("solid"),
      glow: () => {},
      essential: (run: () => void) => run(),
    };
    drawOneBeat(fx as never, room.snapshot() as never, 0, false, false);
    const rings = drawn.filter((d) => d.shape === "strokeCircle");
    const lamp = drawn.findIndex(
      (d) => d.shape === "fillCircle" && d.y < fizz.y - 190,
    );
    expect(rings).toHaveLength(6);
    expect(new Set(rings.map((d) => d.layer))).toEqual(new Set(["solid"]));
    expect(lamp).toBeGreaterThan(drawn.lastIndexOf(rings.at(-1)!));
  });
});
