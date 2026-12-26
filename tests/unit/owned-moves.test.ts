import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  blankInput,
  CHARACTERS,
  kitAbility,
  RITES,
  RULES,
  ULT_SLOT,
  type Ability,
  type CharacterId,
} from "@arena/shared";
import { Arena } from "../../apps/server/src/simulation.js";

/*
 * What the battle draws of a move is the move its owner has, rites and all
 * (battle/owned-moves.ts). The events and the wind-up used the champion's
 * plain kit: a Harvest Moon hit 204 px round it and drew 170.
 */
const drawn: { how: string; move: Ability }[] = [];
vi.mock("../../apps/client/src/phaser-runtime", () => ({
  phaser: () => undefined,
  whenPhaser: () => undefined,
  kit: {
    fxFor: () => ({ follow: () => () => undefined }),
    noteCloudDeckEvent: () => false,
    isMirrorTurnImpact: () => false,
    noteUnseenFlight: () => undefined,
    playImpact: (_s: unknown, move: Ability) =>
      drawn.push({ how: "impact", move }),
    playCast: (_s: unknown, move: Ability) => drawn.push({ how: "cast", move }),
    playRewindDive: () => undefined,
    playBeam: (_s: unknown, move: Ability) => drawn.push({ how: "beam", move }),
  },
}));
vi.mock("../../apps/client/src/battle/arena-scene", () => ({ Ph: {} }));
vi.mock("../../apps/client/src/battle/scene-deps", () => ({
  audio: { event: () => undefined },
  battlePerf: { moment: () => undefined },
  impacts: { confirm: () => false },
  castPredictor: { confirm: () => false },
}));

const { effect } = await import("../../apps/client/src/battle/scene-events");
const { skillInSlot } =
  await import("../../apps/client/src/battle/owned-moves");
const { setState } = await import("../../apps/client/src/app/app-state");

const scene = {
  animationLive: false,
  positions: new Map(),
  feelHit: () => undefined,
  comboText: () => undefined,
  ultimateMoment: () => undefined,
  effectShown: () => false,
  surfaceEffect: () => undefined,
} as never;
/** What `character` with `rites` shows of `id` as each kind of event. */
function shown(character: CharacterId, rites: string[], id: string) {
  const arena = new Arena("RITES", "duel");
  const me = arena.add("me", "Me", character);
  me.rites = rites;
  setState(arena.snapshot());
  drawn.length = 0;
  for (const kind of ["cast", "beam", "burst", "impact"] as const)
    effect.call(scene, {
      id: 1,
      kind,
      owner: me.id,
      abilityId: id,
      color: 0,
      x: 0,
      y: 0,
      tx: 9,
      ty: 9,
    });
  return drawn.map((d) => d.move);
}

describe("a rite that changes a move", () => {
  beforeEach(() => void (drawn.length = 0));

  it.each(RITES.map((r) => [r.id, r] as const))(
    "%s: every event draws the owner's move",
    (_id, rite) => {
      const mine = kitAbility(rite.fighter, [rite.id], rite.skill)!;
      const moves = shown(rite.fighter, [rite.id], rite.skill);
      expect(moves.length).toBeGreaterThan(0);
      for (const move of moves) expect(move).toEqual(mine);
    },
  );

  it("warns of the floor and the time the server winds up for", () => {
    for (const rite of RITES) {
      const slot = CHARACTERS[rite.fighter].skills.findIndex(
        (a) => a.id === rite.skill,
      );
      if (slot < 0) continue;
      const p = { character: rite.fighter, rites: [rite.id] };
      expect(skillInSlot(p, slot)).toEqual(
        kitAbility(rite.fighter, [rite.id], rite.skill),
      );
    }
  });

  it("leaves everyone else's moves as they are", () => {
    const plain = CHARACTERS.wombolder.skills[ULT_SLOT];
    for (const move of shown("wombolder", [], plain.id))
      expect(move).toBe(plain);
  });
});

it("a Harvest Moon draws the wider floor it hits", () => {
  const moon = CHARACTERS.astrabun.skills[ULT_SLOT],
    rite = RITES.find((r) => r.skill === moon.id && r.mul?.radius)!,
    wide = moon.radius * rite.mul!.radius!;
  /** Health lost by a foe just outside the plain moon's edge. */
  const hurt = (rites: string[]) => {
    const arena = new Arena("MOON", "duel");
    const me = arena.add("me", "Me", "astrabun"),
      foe = arena.add("foe", "Foe", "terradon");
    arena.start();
    arena.phase = "playing";
    arena.deadline = 999;
    me.rites = rites;
    me.ult = RULES.ultMax;
    Object.assign(me, { x: 300, y: 200 });
    const out = arena.hitRadius(foe) + (moon.radius + wide) / 2;
    Object.assign(foe, { x: 500 + out, y: 200 });
    me.lastInput = { ...blankInput(), aimX: 500, aimY: 200, skill: ULT_SLOT };
    const before = foe.hp;
    for (let i = 0; i < RULES.tick; i++) arena.tick();
    return before - foe.hp;
  };
  expect(hurt([])).toBe(0);
  expect(hurt([rite.id])).toBeGreaterThan(0);
  for (const move of shown("astrabun", [rite.id], moon.id))
    expect(move.radius).toBeCloseTo(wide, 5);
});
