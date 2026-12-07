import { describe, expect, it } from "vitest";
import { createRaidArena } from "../../apps/server/src/raid-bosses";
import { SpireArena } from "../../apps/server/src/spire";
import { FILL_BOT_LEVEL } from "../../apps/server/src/bot";
import type { RaidArena } from "../../apps/server/src/raid";

const ready = (a: RaidArena) => {
  a.add("p1", "One", "voltkit");
  a.add("p2", "Two", "tidefin");
  a.configure(3);
  a.start();
  return a;
};
const levelOf = (a: RaidArena, id: string) =>
  (a.bots.get(id) as unknown as { difficulty: string }).difficulty;

describe("the bot that plays a disconnected raider", () => {
  it("is Hard in a raid, as every fill bot (owner, 7 Dec 2026)", () => {
    expect(FILL_BOT_LEVEL).toBe("hard");
    const a = ready(createRaidArena("RSTAND", "grumblecrag"));
    expect(a.standIn("p1")).toBe(true);
    expect(levelOf(a, "p1")).toBe("hard");
  });

  it("stays Normal in the Spire, whose floors are tuned on it", () => {
    const a = ready(new SpireArena("SSTAND"));
    expect(a.standIn("p1")).toBe(true);
    expect(levelOf(a, "p1")).toBe("normal");
  });
});
