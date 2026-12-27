import { describe, expect, it } from "vitest";
import {
  blowsOf,
  bossOnCue,
  type BossCue,
} from "../../scripts/instagram/reels-2-0/boss";
import { play } from "../../scripts/instagram/reels-2-0/play";

/** A raid of two and their boss that writes down whom it goes for. */
function raid() {
  const went: string[] = [];
  const arena = {
    time: 0,
    nextAttack: 0,
    players: [
      { id: "boss", raidBoss: true, x: 0, y: 0 },
      { id: "me", x: 0, y: 0 },
      { id: "p2", x: 0, y: 0 },
    ],
    raid: { trait: "ancient", phase: 1, peril: 0, warnings: [] as object[] },
    startAttack(kind: string, target: { id: string }) {
      went.push(target.id);
      arena.raid.warnings.push({ kind, at: arena.time + 1 });
    },
  };
  return { arena, went };
}
const cue = (more: Partial<BossCue>): BossCue => ({
  stands: [500, 300],
  attacks: [{ kind: "charge", lands: 2 }],
  ...more,
});

describe("a boss that attacks on cue", () => {
  it("goes for the fighter each attack names, the first if none", () => {
    const { arena, went } = raid();
    const boss = bossOnCue(
      cue({
        attacks: [
          { kind: "charge", lands: 2 },
          { kind: "charge", lands: 4, target: 1 },
        ],
      }),
      () => raid().arena,
    );
    // Each winds up for a second.
    expect(boss.starts).toBe(30);
    for (let frame = 0; frame < 120; frame++) boss.before(arena, frame);
    expect(went).toEqual(["me", "p2"]);
  });

  it("says which fighter is not there", () => {
    const attacks = [{ kind: "charge", lands: 2, target: 4 } as const];
    expect(() => bossOnCue(cue({ attacks }), () => raid().arena)).toThrow(
      'no fighter 4 for its "charge"',
    );
  });

  it("holds the raid's chapter and leaves its trait out where asked", () => {
    const { arena } = raid();
    const chapter = { phase: 2, peril: 3 };
    bossOnCue(cue({ chapter, plain: true }), () => raid().arena).before(
      arena,
      0,
    );
    expect(arena.raid).toMatchObject({ ...chapter, trait: undefined });
  });

  it("wears both twins down once, as the film starts", () => {
    const { arena } = raid();
    const twins = [{ stagger: 0 }, { stagger: 0 }];
    Object.assign(arena.raid, { twins });
    const boss = bossOnCue(cue({ stagger: 90 }), () => raid().arena);
    boss.before(arena, -1);
    expect(twins).toEqual([{ stagger: 0 }, { stagger: 0 }]);
    boss.before(arena, 0);
    expect(twins).toEqual([{ stagger: 90 }, { stagger: 90 }]);
    twins[0].stagger = 100;
    boss.before(arena, 1);
    expect(twins[0].stagger).toBe(100);
  });

  it("leaves it the share of its health asked for, once, from the first", () => {
    const { arena } = raid();
    Object.assign(arena.raid, { maxHp: 1000 });
    const boss = bossOnCue(cue({ health: 0.3 }), () => raid().arena);
    boss.before(arena, -40);
    expect(arena.players[0]).toMatchObject({ hp: 300 });
    Object.assign(arena.players[0], { hp: 120 });
    boss.before(arena, 0);
    expect(arena.players[0]).toMatchObject({ hp: 120 });
  });

  it("leaves each of the twins its own share of its own half", () => {
    const { arena } = raid();
    Object.assign(arena.players[1], { raidBoss: true });
    Object.assign(arena.raid, { maxHp: 1000 });
    bossOnCue(cue({ health: [0.1, 0.4] }), () => raid().arena).before(arena, 0);
    expect(arena.players.slice(0, 2)).toMatchObject([{ hp: 50 }, { hp: 200 }]);
  });

  it("says when the shares are not one for each boss", () => {
    const { arena } = raid();
    const boss = bossOnCue(cue({ health: [0.1, 0.4] }), () => raid().arena);
    expect(() => boss.before(arena, 0)).toThrow("2 shares of health");
  });

  it("says when there are no twins to wear down", () => {
    const { arena } = raid();
    const boss = bossOnCue(cue({ stagger: 90 }), () => raid().arena);
    expect(() => boss.before(arena, 0)).toThrow("no twins to wear");
  });
});

describe("when a blow is felt", () => {
  const charge = (lands: number) => ({ kind: "charge" as const, lands });

  it("is when the ram meets its stone, not when it sets off", () => {
    expect(blowsOf([charge(0.9), charge(5)], [1.07, 6.83])).toEqual([
      1.07, 6.83,
    ]);
  });

  it("is the end of its warning when the game tells of no impact", () => {
    expect(blowsOf([charge(0.86)], [])).toEqual([0.86]);
  });

  it("is told by the game, frame by frame, for a real charge", () => {
    const { blows } = play("cragmuff-charge", 1);
    expect(blows[0]).toBeCloseTo(1.1, 1);
  });
});
