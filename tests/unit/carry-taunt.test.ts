import { describe, expect, it } from "vitest";
import { RULES, blankInput } from "../../packages/shared/src/index";
import { Arena } from "../../apps/server/src/simulation";
import {
  carryTaunt,
  predictFighter,
} from "../../apps/client/src/predict-fighter";

/** You (Voltkit) taunted by a Wombolder walking down the court, on the server. */
function taunted() {
  const arena = new Arena("TAUNT");
  const me = arena.add("me", "Me", "voltkit"),
    by = arena.add("them", "Them", "wombolder");
  arena.phase = "playing";
  arena.deadline = arena.time + 60;
  Object.assign(me, { x: 700, y: 370 });
  Object.assign(by, { x: 900, y: 330 });
  arena.status(me, "taunt", 1.1, by.id);
  Object.assign(
    me.statuses.find((s) => s.kind === "taunt")!,
    {
      tx: by.x,
      ty: by.y,
    },
  );
  const tick = () => {
    arena.submit(by, { ...blankInput(), seq: by.ack + 1, dx: 0, dy: 1 });
    arena.submit(me, { ...blankInput(), seq: me.ack + 1 });
    arena.tick();
  };
  return { arena, me, by, tick };
}

describe("a taunt in the phone's replay", () => {
  /** How far off the server the replay ends, `steps` past the snapshot. */
  function off(carry: boolean, steps = 6) {
    const { arena, me, tick } = taunted();
    for (let i = 0; i < 6; i++) tick(); // the taunter is up to speed
    const seen = structuredClone(arena.players),
      at = arena.time;
    const mine = structuredClone(me);
    if (carry) carryTaunt(mine, seen, at);
    for (let i = 1; i <= steps; i++) {
      tick();
      predictFighter(mine, blankInput(), at + i / RULES.tick, false);
    }
    return Math.hypot(mine.x - me.x, mine.y - me.y);
  }
  it("ends where the server does while the taunter walks on", () => {
    expect(off(true)).toBeLessThan(0.6);
    // Walking at where the snapshot saw it does not.
    expect(off(false)).toBeGreaterThan(3);
  });
  it("leaves the snapshot's own fighter alone, and one with no taunter", () => {
    const { arena, me } = taunted();
    const before = structuredClone(me);
    const mine = structuredClone(me);
    carryTaunt(mine, [], arena.time);
    predictFighter(mine, blankInput(), arena.time + 1 / RULES.tick, false);
    expect(mine.statuses[0].tx).toBe(before.statuses[0].tx);
    expect(me).toEqual(before);
  });
});
