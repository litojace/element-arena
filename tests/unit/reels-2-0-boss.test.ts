import { describe, expect, it } from "vitest";
import {
  bossOnCue,
  type BossCue,
} from "../../scripts/instagram/reels-2-0/boss";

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
});
