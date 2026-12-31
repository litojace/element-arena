// The allies' teamwork before chapter 6's phase (apps/server/src/story/
// keepers/lumiwick.ts): they leave you the brazier you are on or walking to,
// Pyranda's mortar lights the last one, and Cindrake's Heat Cracks its own.
import { describe, expect, it } from "vitest";
import { RULES } from "../../packages/shared/src/index";
import { EMBERWING } from "../../packages/shared/src/raid";
import { STORY_LINES } from "../../packages/shared/src/story/lines";
import { gap, openLumiwick, type Spot } from "../helpers/lumiwick-room";

const FIRE = EMBERWING.braziers;
/** The fight's second chapter, Lumiwick just up, its attacks held off. */
function flying() {
  const room = openLumiwick();
  const { arena, raid, me, tick } = room;
  raid.phase = 2;
  // The raid draws one a fight; Updraft keeps it up 2 s whatever burns.
  raid.trait = undefined;
  const calm = arena as unknown as { nextAttack: number };
  /** You, healthy at `at`, with nothing thrown at anyone. */
  const stand = (at: Spot, keys = {}) => {
    room.play(() => keys);
    calm.nextAttack = Infinity;
    room.put(me, at);
    me.hp = 100;
    tick();
  };
  for (let i = 0; i < 5 && !raid.airborne; i++) stand({ x: 300, y: 780 });
  expect(raid.airborne).toBe(true);
  const lit = (i: number) => raid.braziers![i]!.litUntil > arena.time;
  return { ...room, stand, lit };
}

describe("the braziers", () => {
  it.each([0, 1, 2])(
    "you stand at brazier %i: the allies take the other two",
    (mine) => {
      const { raid, pyranda, cindrake, stand } = flying();
      for (let i = 0; i < 15 * RULES.tick && raid.airborne; i++)
        stand(FIRE[mine]!);
      expect(raid.airborne).toBe(false);
      // One each, and yours was yours.
      for (const p of ["me", pyranda.id, cindrake.id])
        expect(raid.contributions![p]!.pillars, p).toBe(1);
    },
  );

  it("you walk toward one: the allies light the others, and leave it dark", () => {
    const { stand, lit } = flying();
    // On your way to the left one, still well short of it.
    const walking = () => stand({ x: 330, y: 560 }, { dx: 1, dy: 0 });
    for (let i = 0; i < 9 * RULES.tick && !(lit(0) && lit(2)); i++) {
      walking();
      expect(lit(1)).toBe(false);
    }
    expect([lit(0), lit(2)]).toEqual([true, true]);
    for (let i = 0; i < 3 * RULES.tick; i++) walking();
    expect(lit(1)).toBe(false);
  });
});

describe("their tricks", () => {
  it("Pyranda's mortar lights the last brazier when nobody is at it", () => {
    const { raid, said, stand, pyranda } = flying();
    pyranda.cooldowns = pyranda.cooldowns.map(() => 0);
    for (let i = 0; i < 14 * RULES.tick && raid.airborne; i++)
      stand({ x: 250, y: 790 });
    expect(raid.airborne).toBe(false);
    expect(said).toContain(STORY_LINES.c6Delivery);
    expect(raid.contributions!.me!.pillars).toBe(0);
  });

  it("it never takes the brazier you are lighting", () => {
    const { raid, said, stand, pyranda, lit } = flying();
    let lastWasMine = false;
    for (let i = 0; i < 14 * RULES.tick && raid.airborne; i++) {
      pyranda.cooldowns = pyranda.cooldowns.map(() => 0);
      const mine = lit(0) && lit(2);
      lastWasMine ||= mine;
      // You come to yours only once the other two burn.
      stand(mine ? FIRE[1]! : { x: 470, y: 560 }, mine ? {} : { dx: 1 });
    }
    expect(lastWasMine).toBe(true);
    expect(raid.contributions!.me!.pillars).toBe(1);
    expect(said).not.toContain(STORY_LINES.c6Delivery);
  });

  it("Cindrake's Heat Cracks light its own brazier when the others burn", () => {
    const { arena, raid, said, stand, put, cindrake } = flying();
    cindrake.cooldowns = cindrake.cooldowns.map(() => 0);
    for (const i of [0, 1]) raid.braziers![i]!.litUntil = arena.time + 12;
    put(cindrake, FIRE[2]!);
    const from = arena.time;
    for (let i = 0; i < 3 * RULES.tick && raid.airborne; i++)
      stand({ x: 250, y: 790 });
    expect(raid.airborne).toBe(false);
    // Sooner than standing in it would have.
    expect(arena.time - from).toBeLessThan(EMBERWING.lightSeconds);
    expect(said).toContain(STORY_LINES.c6Lit);
  });
});
