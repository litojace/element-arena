import { describe, expect, it, vi } from "vitest";
import { FishingAudio } from "../../apps/client/src/game-audio/fishing-audio";
import { FISHING_SOUNDS } from "../../apps/client/src/game-audio/fishing-sounds";
import {
  FishingTracker,
  type FishingMoment,
} from "../../apps/client/src/game-audio/fishing-tracker";
import type { GameAudio } from "../../apps/client/src/game-audio/game-audio";
import { GAME_LEVEL } from "../../apps/client/src/game-audio/levels";
import type { SkillOutput } from "../../apps/client/src/skill-audio/skill-audio";
import {
  createFishing,
  type FishingDeps,
} from "../../apps/client/src/plaza/plaza-fishing";
import { PLAZA_FISH, PLAZA_FISHING } from "../../packages/shared/src/plaza";
import { PLAZA_FIGHT } from "../../packages/shared/src/plaza-fight";

// The leaping fish is a picture; nothing to draw on here.
vi.mock("../../apps/client/src/plaza/plaza-leap-picture", () => ({
  leapPicture: () => {},
}));

/** The longest a fight can be, and the leap after it (s). */
const LONGEST = (PLAZA_FIGHT.maxTicks * PLAZA_FIGHT.tickMs) / 1000 + 2;
const RARITIES = ["common", "uncommon", "rare", "legendary"] as const;
const moment = (over: Partial<FishingMoment> = {}): FishingMoment => ({
  phase: "idle",
  thrown: false,
  nibbling: false,
  thrashing: false,
  reeling: false,
  caught: null,
  ...over,
});
/** What the tracker says of these frames, one after another. */
const told = (...frames: (FishingMoment | null)[]) => {
  const tracker = new FishingTracker();
  return frames.flatMap((f) => tracker.observe(f));
};

describe("what there is to hear", () => {
  it("a catch, from the throw to its card", () => {
    const caught = { rarity: "rare", held: false } as const;
    expect(
      told(
        moment(),
        moment({ phase: "cast" }),
        moment({ phase: "cast", thrown: true }),
        moment({ phase: "cast", thrown: true }),
        moment({ phase: "wait" }),
        moment({ phase: "wait", nibbling: true }),
        moment({ phase: "wait", nibbling: true }),
        moment({ phase: "wait" }),
        moment({ phase: "bite" }),
        moment({ phase: "bite" }),
        moment({ phase: "fight" }),
        moment({ phase: "fight", thrashing: true }),
        moment({ phase: "fight", thrashing: true, reeling: true }),
        moment({ phase: "fight" }),
        moment({ phase: "leap", caught }),
        moment({ phase: "leap", caught: { ...caught, held: true } }),
        moment(),
      ),
    ).toEqual([
      "cast",
      "plop",
      "nibble",
      "bite",
      "thrash",
      "leap",
      "landed",
      "catch-rare",
    ]);
  });
  it("one that gets away, whenever it does", () => {
    for (const phase of ["cast", "wait", "bite", "fight"] as const)
      expect(told(moment({ phase }), moment({ phase: "miss" }))).toEqual([
        "lost",
      ]);
  });
  it("walking off with the line out says nothing", () => {
    for (const phase of ["cast", "wait", "bite", "fight"] as const)
      expect(told(moment({ phase }), moment())).toEqual([]);
  });
  it("what happened while you didn't see it stays unsaid", () => {
    expect(
      told(moment({ phase: "wait" }), null, moment({ phase: "bite" })),
    ).toEqual([]);
  });
});

/** Real fishing (plaza-fishing.ts) at 60 frames a second, listened to; the
 * server is `answer`. */
function atThePond(answer: (act: string) => unknown) {
  let caught = 0;
  const fishing = createFishing({
    socket: {
      timeout: () => ({
        emit: (_event: string, data: unknown, ack: any) =>
          ack(null, answer((data as { act: string }).act)),
      }),
      emit: () => {},
    },
    toast: () => {},
    caught: () => caught++,
    isNew: () => false,
    changed: () => {},
    low: () => false,
  } as FishingDeps);
  const tracker = new FishingTracker(),
    heard: { t: number; part: string }[] = [];
  let clock = 0;
  const run = (seconds: number, each?: () => void) => {
    for (let i = 0; i < Math.round(seconds * 60); i++) {
      clock += 1 / 60;
      each?.();
      fishing.update(1 / 60);
      for (const part of tracker.observe(fishing.moment()))
        heard.push({ t: clock, part });
    }
  };
  fishing.enter();
  run(0.1);
  return { fishing, run, heard, cards: () => caught };
}

describe("fishing as it is played", () => {
  const legendary = PLAZA_FISH.find((f) => f.rarity === "legendary")!;
  const server = (act: string) =>
    act === "cast"
      ? { ok: true }
      : act === "reel"
        ? { ok: true, hooked: true, seed: 7, rarity: "legendary" }
        : { ok: true, fish: legendary.id };

  it("the plop comes as the bobber lands, the pat as the paw has the fish, the fanfare with the card", () => {
    const { fishing, run, heard, cards } = atThePond(server);
    fishing.act();
    run(0.9);
    const [cast, plop] = heard;
    expect([cast.part, plop.part]).toEqual(["cast", "plop"]);
    expect(plop.t - cast.t).toBeCloseTo(0.42, 1);
    fishing.onNote({ state: "bite" } as never);
    run(0.2);
    expect(heard.at(-1)!.part).toBe("bite");
    fishing.act();
    let reeled = 0;
    run(LONGEST, () => {
      const fight = fishing.fightView();
      if (!fight) return;
      fishing.hold(fight.tension < (fight.lo + fight.hi) / 2);
      if (fishing.moment().reeling) reeled++;
    });
    expect(reeled).toBeGreaterThan(30);
    const end = heard.slice(-3);
    expect(end.map((h) => h.part)).toEqual([
      "leap",
      "landed",
      "catch-legendary",
    ]);
    expect(end[1].t - end[0].t).toBeCloseTo(0.7, 1);
    expect(cards()).toBe(1);
    expect(fishing.moment().reeling).toBe(false);
  });
  it("the hand off the reel, or a line that snapped, stops it", () => {
    const { fishing, run } = atThePond((act) =>
      act === "land" ? { ok: false, why: "snap" } : server(act),
    );
    fishing.act();
    run(0.9);
    fishing.onNote({ state: "bite" } as never);
    fishing.act();
    fishing.hold(true);
    run(0.1);
    expect(fishing.moment().reeling).toBe(true);
    fishing.hold(false);
    expect(fishing.moment().reeling).toBe(false);
    fishing.hold(true);
    run(LONGEST);
    expect(fishing.moment().reeling).toBe(false);
  });
});

describe("how it is played", () => {
  /** A Web Audio node that takes anything. */
  const node = (): any => ({
    connect: (next: unknown) => next,
    disconnect: vi.fn(),
    start: vi.fn(),
    stop: vi.fn(),
    gain: param(),
    pan: param(),
  });
  const param = () => ({
    value: 0,
    setValueAtTime: vi.fn(),
    linearRampToValueAtTime: vi.fn(),
    cancelScheduledValues: vi.fn(),
    setTargetAtTime: vi.fn(),
  });
  function listen() {
    const played: { part: string; priority: number }[] = [],
      sources: ReturnType<typeof node>[] = [];
    const ctx = {
      currentTime: 0,
      createBufferSource: () => (sources.push(node()), sources.at(-1)),
      createGain: node,
      createStereoPanner: node,
    };
    let on = true;
    const effects = (() =>
      on
        ? { ctx, lane: node }
        : undefined) as unknown as SkillOutput["effects"];
    const game = {
      play: (s: { part: string }, how: { priority: number }) =>
        played.push({ part: s.part, priority: how.priority }),
      loopOf: () => ({ buffer: {}, from: 1, to: 2.5, gain: 0.1 }),
    } as unknown as GameAudio;
    return {
      audio: new FishingAudio(game, effects),
      played,
      sources,
      mute: () => (on = false),
    };
  }
  const reeling = moment({ phase: "fight", reeling: true });

  it("one reel turns for as long as the hand holds", () => {
    const { audio, sources } = listen();
    for (let i = 0; i < 30; i++) audio.observe(reeling);
    expect(sources).toHaveLength(1);
    expect(sources[0].loop).toBe(true);
    audio.observe(moment({ phase: "fight" }));
    expect(sources[0].stop).toHaveBeenCalledOnce();
    expect(audio.turning).toBe(false);
  });
  it.each([
    ["the Plaza is covered", (a: FishingAudio) => a.observe(null)],
    ["you leave", (a: FishingAudio) => a.quiet()],
  ])("no reel goes on once %s", (_when, then) => {
    const { audio, sources } = listen();
    audio.observe(reeling);
    then(audio);
    expect(sources[0].stop).toHaveBeenCalledOnce();
  });
  it("nor once the effects are off", () => {
    const { audio, sources, mute } = listen();
    audio.observe(reeling);
    mute();
    audio.observe(reeling);
    expect(sources[0].stop).toHaveBeenCalledOnce();
    expect(sources).toHaveLength(1);
  });
  it("the bite and the catch are never the ones left out", () => {
    const { audio, played } = listen();
    audio.observe(moment({ phase: "wait" }));
    audio.observe(moment({ phase: "bite" }));
    audio.observe(moment({ phase: "miss" }));
    expect(played).toEqual([
      { part: "bite", priority: 3 },
      { part: "lost", priority: 2 },
    ]);
  });
});

describe("the mix", () => {
  const { parts, sheet } = FISHING_SOUNDS;
  it("has a fanfare for every rarity, each longer and louder than the last", () => {
    const fanfares = RARITIES.map((r) => {
      const part = parts[`catch-${r}`];
      return { db: part.db, length: sheet.clips[part.clips[0]].length };
    });
    expect(new Set(PLAZA_FISH.map((f) => f.rarity))).toEqual(new Set(RARITIES));
    for (const by of ["db", "length"] as const) {
      const row = fanfares.map((f) => f[by]);
      expect(row).toEqual([...row].sort((a, b) => a - b));
      expect(new Set(row).size).toBe(4);
    }
  });
  it("the bite is the loudest, and nothing is over a boss's warning", () => {
    const loudest = Math.max(...Object.values(parts).map((p) => p.db));
    expect(parts.bite.db).toBe(loudest);
    expect(loudest).toBeLessThanOrEqual(GAME_LEVEL.warning);
  });
  it("a nibble can't be taken for the bite", () => {
    expect(parts.bite.db - parts.nibble.db).toBeGreaterThan(10);
    for (const id of parts.nibble.clips)
      expect(sheet.clips[id].length).toBeLessThan(0.1);
  });
  it("the bite is over well inside the time to answer it", () => {
    const { length } = sheet.clips[parts.bite.clips[0]];
    expect(length).toBeLessThan(PLAZA_FISHING.windowMs / 2000);
  });
  it("only the reel is a loop", () => {
    const loops = Object.entries(sheet.clips).filter(([, c]) => c.loop);
    expect(loops.map(([id]) => id)).toEqual(parts.reel.clips);
  });
});
