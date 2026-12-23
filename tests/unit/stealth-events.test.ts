import { describe, expect, it, vi } from "vitest";
import { PET_POWERS, type GameEvent, type PetPower } from "@arena/shared";
import { Arena } from "../../apps/server/src/simulation.js";

/*
 * What a battle event draws while its owner is in stealth: nothing on its
 * enemies' screens, everything on its own and its partner's (battle/stealth.ts).
 */
const PET_POWER = Object.keys(PET_POWERS)[0] as PetPower;
const drawn: string[] = [];
const shape = (what: string) => {
  drawn.push(what);
  const it: object = new Proxy({}, { get: () => () => it });
  return it;
};
vi.mock("../../apps/client/src/phaser-runtime", () => ({
  phaser: () => undefined,
  whenPhaser: () => undefined,
  kit: {
    noteCloudDeckEvent: () => false,
    isMirrorTurnImpact: () => false,
    addBattleText: () => shape("words"),
    surfaceBurst: () => drawn.push("dust"),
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
const { setMyId, setState } =
  await import("../../apps/client/src/app/app-state");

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
