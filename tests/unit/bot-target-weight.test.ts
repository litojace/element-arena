import { describe, expect, it } from "vitest";
import type { Fighter } from "@arena/shared";
import { BotBrain } from "../../apps/server/src/bot";
import { Arena } from "../../apps/server/src/simulation";

/**
 * A room can ask bots to pick a fighter less (`botTargetWeight`, a story
 * ally: story-arena.ts). A 2v2 with two bots against A and B, B weighted.
 */
function teams(weightOfB: number, n = 0) {
  class Weighted extends Arena {
    override botTargetWeight(p: Fighter) {
      return p.id === "B" ? weightOfB : 1;
    }
  }
  const arena = new Weighted("T", "teams");
  for (const id of ["A", "X", "B", "Y"]) arena.add(id, id, "voltkit");
  arena.start();
  arena.phase = "playing";
  arena.deadline = 999;
  // A and B side by side, the bots nearer one or the other by turns.
  const shift = ((n * 37) % 200) - 100;
  const at = {
    A: [700, 450],
    B: [900, 450],
    X: [800 + shift, 250],
    Y: [800 - shift, 650],
  };
  for (const p of arena.players)
    Object.assign(p, { x: at[p.id as "A"][0], y: at[p.id as "A"][1] });
  const bots = ["X", "Y"].map((id, i) => new BotBrain(id, "hard", 11 + i));
  return { arena, bots };
}

/** How often the bots pick each target over many fresh decisions. */
function picks(weightOfB: number) {
  const count = { A: 0, B: 0 };
  for (let n = 0; n < 200; n++) {
    const { arena, bots } = teams(weightOfB, n);
    for (const bot of bots) {
      bot.think(
        arena,
        arena.players.find((p) => p.id === bot.id)!,
      );
      count[bot.target as "A" | "B"]++;
    }
  }
  return count;
}

describe("bot target weight", () => {
  it("never picks a fighter weighted 0 while another can be picked", () => {
    expect(picks(0).B).toBe(0);
  });
  it("picks a weighted fighter less than the others", () => {
    const even = picks(1),
      third = picks(1 / 3);
    expect(even.B).toBeGreaterThan(0);
    expect(third.B).toBeLessThan(even.B);
  });
  it("still picks the weighted fighter when it is the only one up", () => {
    const { arena, bots } = teams(0);
    arena.players.find((p) => p.id === "A")!.hp = 0;
    bots[0].think(
      arena,
      arena.players.find((p) => p.id === "X")!,
    );
    expect(bots[0].target).toBe("B");
  });
});
