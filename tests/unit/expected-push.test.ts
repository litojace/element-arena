import { describe, expect, it } from "vitest";
import {
  CHARACTERS,
  RULES,
  type Fighter,
} from "../../packages/shared/src/index";
import { Arena } from "../../apps/server/src/simulation";
import {
  expectedPush,
  pushResidual,
  withoutPush,
} from "../../apps/client/src/networking/expected-push";

/**
 * A duel, `me` hit by `source`'s `abilityId`, standing `meX` across (near
 * the right edge, the court's wall stops the push).
 */
function hitOn(abilityId: string, meX = 700) {
  const arena = new Arena("PUSH");
  const source = arena.add("them", "Them", "tidefin");
  const me = arena.add("me", "Me", "pyranda");
  arena.phase = "playing";
  source.x = meX - 300;
  source.y = 450;
  me.x = meX;
  me.y = 450;
  const was = structuredClone(me);
  const ability = Object.values(CHARACTERS)
    .flatMap((c) => [c.basic, ...c.skills])
    .find((a) => a.id === abilityId)!;
  const from = { x: me.x, y: me.y };
  arena.damage(me, 1, source.id, ability);
  const fresh = arena.events.filter((e) => e.kind === "hit");
  return { arena, me, was, source, fresh, from };
}

describe("the push a hit on you was designed to give", () => {
  it("is the server's own knockback, straight away from the attacker", () => {
    const { me, was, fresh, from, arena } = hitOn("tide-needle");
    const push = expectedPush(me, was, fresh, arena.players)!;
    expect(push.x).toBeCloseTo(me.x - from.x, 6);
    expect(push.y).toBeCloseTo(me.y - from.y, 6);
    expect(push.x).toBeCloseTo(CHARACTERS.tidefin.basic.knockback, 6);
  });

  it("stops at the court's wall as the server's does", () => {
    const { me, was, fresh, from, arena } = hitOn(
      "tide-needle",
      RULES.width - RULES.radius - 5,
    );
    expect(me.x - from.x).toBeLessThan(CHARACTERS.tidefin.basic.knockback);
    const push = expectedPush(me, was, fresh, arena.players)!;
    expect(push.x).toBeCloseTo(me.x - from.x, 6);
    expect(push.y).toBeCloseTo(0, 6);
  });

  it("is nothing for a hit that does not push", () => {
    const { me, was, fresh, arena } = hitOn("gill-siphon");
    expect(expectedPush(me, was, fresh, arena.players)).toEqual({ x: 0, y: 0 });
  });

  it("is unknown for a pull, a combo, an unknown ability or a missing attacker", () => {
    const { me, was, fresh, arena } = hitOn("tide-needle");
    const others = (patch: object) =>
      expectedPush(
        me,
        was,
        fresh.map((e) => ({ ...e, ...patch })),
        arena.players,
      );
    expect(others({ combo: "Soaked" })).toBeUndefined();
    expect(others({ abilityId: "a-raid-boss-slam" })).toBeUndefined();
    expect(others({ source: "gone" })).toBeUndefined();
    const pull = Object.values(CHARACTERS)
      .flatMap((c) => [c.basic, ...c.skills])
      .find((a) => a.knockback < 0)!;
    expect(others({ abilityId: pull.id })).toBeUndefined();
  });
});

describe("what a correction leaves once the push is taken out", () => {
  const walkRight = (ghost: Fighter) => {
    ghost.x += 30;
  };
  it("is nothing when the jump was the push", () => {
    const { me } = hitOn("tide-needle");
    // The phone had you 30 px on from where the server hit you, unpushed.
    const predicted = { x: me.x - 20 + 30, y: me.y };
    expect(
      pushResidual(withoutPush(me, { x: 20, y: 0 }, walkRight), predicted),
    ).toBeCloseTo(0, 6);
  });

  it("is what the phone got wrong beside the push", () => {
    const { me } = hitOn("tide-needle");
    const predicted = { x: me.x - 20 + 30, y: me.y + 9 };
    expect(
      pushResidual(withoutPush(me, { x: 20, y: 0 }, walkRight), predicted),
    ).toBeCloseTo(9, 6);
  });

  it("leaves your fighter in the snapshot as it was", () => {
    const { me } = hitOn("tide-needle");
    const at = { x: me.x, y: me.y };
    const ghost = withoutPush(me, { x: 20, y: 0 }, walkRight)!;
    expect(ghost.x).toBeCloseTo(at.x - 20 + 30, 6);
    expect({ x: me.x, y: me.y }).toEqual(at);
  });

  it("is unknown when the push is", () => {
    const { me } = hitOn("tide-needle");
    expect(
      pushResidual(withoutPush(me, undefined, walkRight), me),
    ).toBeUndefined();
  });
});
