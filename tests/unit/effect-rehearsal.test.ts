import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CHARACTERS, FIGHTER_IDS, type CharacterId } from "@arena/shared";
import { phaserLib } from "./phaser-pipeline";
import { fakeScene } from "./ultimate-scene";

/** A layer or sprite that takes every call, and knows when it is destroyed. */
const alive = new Set<object>();
const { graphics } = fakeScene({ held: true });
class Unseen {
  constructor(readonly scene: unknown) {
    const own = this as object,
      gone: (() => void)[] = [],
      paper = graphics(),
      object: object = new Proxy(own, {
        get: (_t, key) => {
          if (key === "scene") return scene;
          if (key === "once")
            return (_event: string, done: () => void) => gone.push(done);
          if (key === "destroy")
            return () => {
              alive.delete(object);
              gone.forEach((done) => done());
            };
          const call = paper[key];
          return typeof call === "function"
            ? (...args: unknown[]) => {
                call(...args);
                return object;
              }
            : call;
        },
      });
    alive.add(object);
    return object as Unseen;
  }
}
class Emitter {
  static open = new Set<Emitter>();
  private heard = new Map<string, [(...a: unknown[]) => void, unknown][]>();
  constructor() {
    Emitter.open.add(this);
  }
  on(event: string, call: (...a: unknown[]) => void, on?: unknown) {
    this.heard.set(event, [...(this.heard.get(event) ?? []), [call, on]]);
  }
  once = this.on;
  off(event: string, call: unknown) {
    this.heard.set(
      event,
      (this.heard.get(event) ?? []).filter(([c]) => c !== call),
    );
  }
  emit(event: string, ...args: unknown[]) {
    for (const [call, on] of this.heard.get(event) ?? []) call.apply(on, args);
  }
  removeAllListeners() {
    Emitter.open.delete(this);
  }
}
vi.mock("../../apps/client/src/phaser-runtime", () => ({
  phaser: () => ({
    GameObjects: { Graphics: Unseen, Image: Unseen, Rectangle: Unseen },
    Events: { EventEmitter: Emitter },
  }),
}));

/** The battle's own scene: nothing of it but what a stand-in may borrow. */
function battle(renderer = 1) {
  const asked: string[] = [];
  const scene = new Proxy(
    {
      sys: { game: { renderer: { type: renderer } } },
      textures: { exists: () => true },
      cameras: { main: { width: 844, height: 390 } },
    } as Record<string, unknown>,
    {
      get: (own, key) => {
        if (!(key in own)) asked.push(String(key));
        return own[key as string];
      },
    },
  );
  return { scene: scene as never, asked };
}

async function fresh() {
  vi.resetModules();
  return import("../../apps/client/src/rehearsal/effect-rehearsal");
}
const all = FIGHTER_IDS.map((champion) => ({
  champion,
  color: CHARACTERS[champion].color,
}));
const HIGH = { particles: 1 };

describe("effects rehearsed behind the loading screen", () => {
  let failed: ReturnType<typeof vi.spyOn>;
  beforeEach(() => {
    alive.clear();
    Emitter.open.clear();
    failed = vi.spyOn(console, "error").mockImplementation(() => undefined);
  });
  afterEach(() => vi.restoreAllMocks());

  it.each([
    ["High", 1],
    ["Low", 0.35],
  ])(
    "plays every move of every champion at %s, and asks nothing else of the battle",
    async (_name, particles) => {
      const { EffectRehearsal } = await fresh(),
        { scene, asked } = battle(),
        rehearsal = new EffectRehearsal(scene);
      expect(rehearsal.ready(all, { particles })).toBe(false);
      while (!rehearsal.ready(all, { particles })) rehearsal.step(1000);
      expect(failed.mock.calls).toEqual([]);
      expect(asked).toEqual([]);
    },
  );

  it("leaves nothing behind: no layer, no listener, no random number taken", async () => {
    const { EffectRehearsal } = await fresh(),
      rehearsal = new EffectRehearsal(battle().scene),
      cast = all.slice(0, 2),
      random = vi.spyOn(Math, "random");
    rehearsal.ready(cast, HIGH);
    rehearsal.step(0);
    expect(alive.size).toBeGreaterThan(0);
    while (!rehearsal.ready(cast, HIGH)) rehearsal.step(1000);
    expect(alive.size).toBe(0);
    expect(Emitter.open.size).toBe(0);
    expect(random).not.toHaveBeenCalled();
    expect(Math.random).toBe(random);
  });

  it("clears away what it was in the middle of when it is stopped", async () => {
    const { EffectRehearsal } = await fresh(),
      rehearsal = new EffectRehearsal(battle().scene);
    rehearsal.ready(all, HIGH);
    rehearsal.step(0);
    rehearsal.close();
    expect(alive.size).toBe(0);
    expect(Emitter.open.size).toBe(0);
  });

  it("plays only who is in the match, and each once", async () => {
    const { EffectRehearsal } = await fresh(),
      rehearsal = new EffectRehearsal(battle().scene),
      frames = (cast: typeof all) => {
        const before = rehearsal.frames;
        while (!rehearsal.ready(cast, HIGH)) rehearsal.step(1000);
        return rehearsal.frames - before;
      };
    const one = frames(all.slice(0, 1));
    expect(one).toBeGreaterThan(0);
    expect(frames(all.slice(0, 1))).toBe(0);
    // Nor when the graphics level steps, as it may in a practice fight.
    expect(rehearsal.ready(all.slice(0, 1), { particles: 0.35 })).toBe(true);
    // One more champion: only theirs.
    expect(frames(all.slice(0, 2))).toBeLessThan(one * 2);
  });

  it.each([
    ["High", 1],
    ["Low", 0.35],
  ])(
    "leaves nothing to cut when a Crystal Cage breaks in the fight, at %s",
    async (_name, particles) => {
      const { EffectRehearsal } = await fresh(),
        { setStillCutter } =
          await import("../../apps/client/src/graphics-list/stills"),
        { commandDrawer } =
          await import("../../apps/client/src/graphics-list/draw-commands"),
        { fxFor } = await import("../../apps/client/src/fx-engine"),
        { CRYSTAL_CAGE } =
          await import("../../apps/client/src/ultimate-fx/crystal-cage"),
        cutUp = vi.fn(commandDrawer(phaserLib)),
        cast = all.filter(({ champion }) => champion === "auralynx"),
        rehearsal = new EffectRehearsal(battle(2).scene);
      setStillCutter(phaserLib, cutUp);
      while (!rehearsal.ready(cast, { particles })) rehearsal.step(1000);
      expect(cutUp).toHaveBeenCalled();
      cutUp.mockClear();

      const { scene, graphics, runFrame, written } = fakeScene({
          held: true,
          webgl: true,
        }),
        fx = fxFor(scene),
        ability = CHARACTERS.auralynx.skills.find((a) => a.cage)!,
        born = 40;
      Object.assign(fx, { density: particles });
      CRYSTAL_CAGE.zone(
        graphics(),
        {
          id: 42,
          owner: "me",
          x: 300,
          y: 250,
          // As last sent: a step short of closed.
          radius: ability.cage!.shrinkTo + 1.6,
          born,
          until: born + ability.duration,
          nextTick: born,
          ability,
          color: cast[0]!.color,
        },
        0.99,
        2000,
      );
      let shapes = 0;
      for (let ms = 0; ms < 1400; ms += 16) {
        fx.time += 16;
        runFrame(16);
        shapes += written();
      }
      expect(shapes).toBeGreaterThan(500);
      expect(cutUp).not.toHaveBeenCalled();
      setStillCutter(phaserLib);
    },
  );

  it("goes on a slice at a time", async () => {
    const { EffectRehearsal } = await fresh(),
      rehearsal = new EffectRehearsal(battle().scene);
    let now = 0;
    // Every look at the clock finds it 3 ms on.
    vi.spyOn(performance, "now").mockImplementation(() => (now += 3));
    rehearsal.ready(all, HIGH);
    rehearsal.step(16);
    expect(rehearsal.frames).toBeGreaterThan(0);
    expect(rehearsal.frames).toBeLessThan(5);
  });

  it("starts the match all the same when an effect fails", async () => {
    const { EffectRehearsal } = await fresh(),
      { effectKit: kit } = await import("../../apps/client/src/skill-effects"),
      cast = all.filter(({ champion }) => champion === "voltkit");
    kit.cast["static-lance"] = () => {
      throw new Error("no such light");
    };
    const rehearsal = new EffectRehearsal(battle().scene);
    while (!rehearsal.ready(cast, HIGH)) rehearsal.step(1000);
    expect(failed).toHaveBeenCalledTimes(1);
    expect(String(failed.mock.calls[0]![0])).toMatch(/voltkit's static-lance/);
    expect(alive.size).toBe(0);
  });

  it("plays every drawing the champions' moves have", async () => {
    const { EffectRehearsal } = await fresh(),
      { effectKit: kit } = await import("../../apps/client/src/skill-effects"),
      { moveHits } = await import("../../apps/client/src/skill-fx"),
      moves = new Set(
        FIGHTER_IDS.flatMap((id) =>
          [CHARACTERS[id].basic, ...CHARACTERS[id].skills].map((a) => a.id),
        ),
      ),
      unplayed = new Set<string>();
    for (const [part, drawings] of Object.entries({ ...kit, hits: moveHits }))
      for (const [id, draw] of Object.entries(drawings)) {
        if (!moves.has(id)) continue;
        unplayed.add(`${part} ${id}`);
        (drawings as Record<string, unknown>)[id] = (...args: never[]) => {
          unplayed.delete(`${part} ${id}`);
          return (draw as (...a: never[]) => unknown)(...args);
        };
      }
    expect(unplayed.size).toBeGreaterThan(200);
    const rehearsal = new EffectRehearsal(battle().scene);
    while (!rehearsal.ready(all, HIGH)) rehearsal.step(1000);
    expect([...unplayed]).toEqual([]);
  });

  it("knows only moves that exist among those that hold on", async () => {
    await fresh();
    const { HOLDS, movesOf } =
      await import("../../apps/client/src/rehearsal/play-move");
    const moves = FIGHTER_IDS.flatMap((id: CharacterId) =>
      movesOf(id).map((a) => a.id),
    );
    expect(Object.keys(HOLDS).filter((id) => !moves.includes(id))).toEqual([]);
  });

  it("has nothing to do with sound", () => {
    const root = "apps/client/src",
      files = (dir: string): string[] =>
        readdirSync(join(root, dir), { recursive: true, encoding: "utf8" })
          .filter((f) => f.endsWith(".ts"))
          .map((f) => join(root, dir, f));
    const loud = [
      ...["rehearsal", "ultimate-fx", "skill-fx", "fx-bits"].flatMap(files),
      ...readdirSync(root)
        .filter((f) => /^(fx-|skill-(fx|effects)).*\.ts$/.test(f))
        .map((f) => join(root, f)),
    ].filter((f) =>
      /from "[^"]*(\/audio|skill-audio|sfx|game-feel)[^"]*"/.test(
        readFileSync(f, "utf8"),
      ),
    );
    expect(loud).toEqual([]);
  });
});

describe("who rehearses, and when", () => {
  const fighter = (character: CharacterId, more = {}) => ({
    id: character,
    character,
    ...more,
  });
  const match = (more: object) =>
    ({ phase: "briefing", players: [], ...more }) as never;

  it("is everyone on the court and a climb's Echoes, each once, not a boss's seat", async () => {
    const { performers } =
      await import("../../apps/client/src/battle/scene-draw");
    const cast = performers(
      match({
        players: [
          fighter("voltkit"),
          fighter("voltkit", { id: "bot" }),
          fighter("terradon", { raidBoss: true }),
        ],
        raid: { spire: { roster: ["voltkit", "lumoth"] } },
      }),
    );
    expect(cast.map((by) => by.champion)).toEqual([
      "voltkit",
      // An Echo's colour is its own, so its moves are too.
      "voltkit",
      "lumoth",
    ]);
    expect(cast[0]!.color).toBe(CHARACTERS.voltkit.color);
    expect(cast[1]!.color).toBe(cast[2]!.color);
  });

  it("is never in a fight, so who comes back to one starts at once", async () => {
    const { rehearses } =
      await import("../../apps/client/src/battle/scene-draw");
    const when = (more: object) => rehearses(match(more));
    expect(when({ phase: "playing" })).toBe(false);
    expect(when({ phase: "finished" })).toBe(false);
    for (const phase of ["briefing", "countdown", "intermission"])
      expect(when({ phase })).toBe(true);
    // Practice opens behind a loading screen of its own while it plays.
    expect(when({ phase: "playing", practice: {} })).toBe(true);
  });
});
