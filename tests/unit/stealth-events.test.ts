import { describe, expect, it, vi } from "vitest";
import {
  CHARACTERS,
  PET_POWERS,
  type GameEvent,
  type PetPower,
} from "@arena/shared";
import { Arena } from "../../apps/server/src/simulation.js";
import { fxFor } from "../../apps/client/src/fx-engine";
import { hiddenFrom } from "../../apps/client/src/battle/stealth";
import { fakeScene } from "./ultimate-scene";

/*
 * What a battle event draws while its owner is in stealth: nothing on its
 * enemies' screens, everything on its own and its partner's (battle/stealth.ts).
 */
const PET_POWER = Object.keys(PET_POWERS)[0] as PetPower;
const drawn: string[] = [];
/** Where the last cast's drawing puts its caster, asked on every frame. */
let castAt: (() => { x: number; y: number } | undefined) | undefined;
const shape = (what: string) => {
  drawn.push(what);
  const it: object = new Proxy({}, { get: () => () => it });
  return it;
};
vi.mock("../../apps/client/src/phaser-runtime", () => ({
  phaser: () => undefined,
  whenPhaser: () => undefined,
  kit: {
    fxFor,
    noteCloudDeckEvent: () => false,
    isMirrorTurnImpact: () => false,
    addBattleText: () => shape("words"),
    surfaceBurst: () => drawn.push("dust"),
    playCast: (...cast: unknown[]) => {
      castAt = cast[7] as typeof castAt;
    },
    PET_POWER_COLORS: new Proxy({}, { get: () => 0xffffff }),
  },
}));
vi.mock("../../apps/client/src/battle/arena-scene", () => ({ Ph: {} }));
vi.mock("../../apps/client/src/battle/scene-deps", () => ({
  audio: { event: () => drawn.push("sound") },
  battlePerf: { moment: () => undefined },
  renderScale: () => 1,
}));

const { effect, petPowerText, surfaceEffect } =
  await import("../../apps/client/src/battle/scene-events");
const { struckBody } = await import("../../apps/client/src/battle/ride-slide");
const { setMyId, setState } =
  await import("../../apps/client/src/app/app-state");
const { thisScreen } = await import("../../apps/client/src/battle/this-screen");

const scene = {
  animationLive: false,
  activeCourt: {},
  positions: new Map(),
  pets: new Map(),
  comboShown: new Map(),
  add: { circle: () => shape("ring") },
  tweens: { add: () => undefined },
  predictedEcho: () => false,
  petPowerText(event: GameEvent) {
    this.comboShown.clear();
    petPowerText.call(this as never, event);
  },
  surfaceEffect(event: GameEvent) {
    surfaceEffect.call(this as never, event);
  },
};

/** What `viewer`'s screen draws of the hidden (or seen) fighter's event. */
function shown(viewer: string, hidden: boolean, event: Partial<GameEvent>) {
  const arena = new Arena("HIDE", "teams"),
    hider = arena.add("hider", "Hider", "shadopus");
  arena.add("mate", "Mate", "sunbara");
  arena.add("foe", "Foe", "glacelle");
  arena.add("foe2", "Foe Two", "terradon");
  arena.players.forEach((p, i) => (p.team = i < 2 ? 0 : 1));
  if (hidden) hider.statuses.push({ kind: "stealth", until: 99 });
  setMyId(viewer);
  setState(arena.snapshot());
  drawn.length = 0;
  effect.call(
    scene as never,
    { id: 1, color: 0, x: 0, y: 0, owner: "hider", ...event } as GameEvent,
  );
  return [...drawn].sort();
}

describe("an event of a fighter in stealth", () => {
  it.each([
    ["dash", { kind: "dash" }, ["dust", "ring"]],
    ["jump", { kind: "jump" }, ["ring"]],
    ["landing", { kind: "land" }, ["dust", "ring"]],
    ["healing", { kind: "heal", value: 30 }, ["words"]],
    ["pet's power", { kind: "pet", power: PET_POWER }, ["ring", "words"]],
  ] as [string, Partial<GameEvent>, string[]][])(
    "its %s is drawn for its side only, and heard as before",
    (_name, event, marks) => {
      const all = [...marks, "sound"].sort();
      expect(shown("foe", true, event)).toEqual(["sound"]);
      for (const side of ["hider", "mate"])
        expect(shown(side, true, event)).toEqual(all);
      expect(shown("foe", false, event)).toEqual(all);
    },
  );
});

describe("a strike still playing when its caster goes into stealth", () => {
  /** Where `viewer`'s screen draws it: seen, hidden and walking off, seen again. */
  function strike(viewer: string) {
    const arena = new Arena("HIDE", "teams"),
      hider = arena.add("hider", "Hider", "shadopus");
    arena.add("mate", "Mate", "sunbara");
    arena.add("foe", "Foe", "glacelle");
    arena.players.forEach((p, i) => (p.team = i < 2 ? 0 : 1));
    const place = { x: 300, y: 300 },
      positions = new Map([["hider", place]]),
      /** Who this screen hides: the scene keeps it as it draws them. */
      unseen = new Set<string>(),
      // Its layers are the stand-in's own.
      { add: _rings, ...parts } = scene,
      its: Record<string | symbol, unknown> = { ...parts, positions },
      onScene = new Proxy(fakeScene().scene, {
        get: (bare, key) => (key in its ? its[key] : bare[key]),
      }),
      /** One frame: the scene moves the fighter's own place, seen or not. */
      frame = (x: number) => {
        place.x = x;
        setState(arena.snapshot());
        if (hiddenFrom(thisScreen(), hider)) unseen.add(hider.id);
        else unseen.delete(hider.id);
        return castAt?.()?.x;
      };
    fxFor(onScene).setFighters(positions, undefined, unseen);
    setMyId(viewer);
    setState(arena.snapshot());
    effect.call(onScene, {
      id: 1,
      kind: "cast",
      color: 0,
      x: 300,
      y: 300,
      owner: "hider",
      abilityId: CHARACTERS.shadopus.basic.id,
    } as GameEvent);
    const seen = [frame(300), frame(310)];
    hider.statuses.push({ kind: "stealth", until: 99 });
    const hidden = [frame(320), frame(380)];
    hider.statuses = [];
    return { seen, hidden, after: frame(400) };
  }

  it("stays where an enemy last saw its caster", () => {
    expect(strike("foe")).toEqual({
      seen: [300, 310],
      hidden: [310, 310],
      after: 400,
    });
  });

  it("stays with its caster on its own side's screens", () => {
    for (const side of ["hider", "mate"])
      expect(strike(side).hidden).toEqual([320, 380]);
  });
});

describe("a damage number on a pushed fighter that goes into stealth", () => {
  /** How far along a 200 px push it stands, hiding half way. */
  function rides(viewer: string) {
    const arena = new Arena("HIDE", "duel"),
      hider = arena.add("hider", "Hider", "shadopus");
    arena.add("foe", "Foe", "glacelle");
    setMyId(viewer);
    setState(arena.snapshot());
    const slid = { x: 0, y: 0 },
      body = struckBody(
        { slidBy: () => slid, slidAt: () => ({ ...slid }) },
        {
          id: 1,
          at: 0,
          kind: "hit",
          target: "hider",
          x: 500,
          y: 300,
          color: 0,
        },
      );
    slid.x = 90;
    const seen = body();
    hider.statuses.push({ kind: "stealth", until: 99 });
    setState(arena.snapshot());
    slid.x = 200;
    return [seen, body()];
  }
  it("stays where the enemy last saw them", () =>
    expect(rides("foe")).toEqual([
      { x: 590, y: 300 },
      { x: 590, y: 300 },
    ]));
  it("goes with them on their own screen", () =>
    expect(rides("hider")).toEqual([
      { x: 590, y: 300 },
      { x: 700, y: 300 },
    ]));
});
