import { describe, expect, it } from "vitest";
import {
  PlayOfDayFeed,
  samePlayOfDay,
} from "../../apps/server/src/play-of-day";
import {
  PLAY_OF_DAY,
  playOfDayHeading,
  playOfDayMode,
  playOfDaySchema,
} from "../../packages/shared/src/play-of-day";

// The Plaza's play of the day (migration 20261202160000): the game server
// asks the database at most every few minutes, and a failure is "none".
const best = (kos: number) => ({
  name: "Cy",
  character: "voltkit",
  kos,
  dealt: 1500,
  mode: "teams",
  at: "2026-12-02T01:00:00Z",
  span: "day" as const,
});

describe("the play of the day feed", () => {
  it("asks once per refresh, sharing a request in flight", async () => {
    let asked = 0;
    const feed = new PlayOfDayFeed(async () => {
      asked++;
      return best(asked);
    });
    const [a, b] = await Promise.all([feed.get(0), feed.get(0)]);
    expect(asked).toBe(1);
    expect(a).toEqual(best(1));
    expect(b).toEqual(best(1));
    expect(await feed.get(PLAY_OF_DAY.refreshMs - 1)).toEqual(best(1));
    expect(asked).toBe(1);
    expect(await feed.get(PLAY_OF_DAY.refreshMs)).toEqual(best(2));
    expect(feed.current).toEqual(best(2));
  });
  it("treats a failure, nothing or a bad answer as none", async () => {
    for (const load of [
      async () => {
        throw new Error("down");
      },
      async () => null,
      async () => ({ ...best(3), kos: 0 }),
      async () => ({ name: "" }),
    ]) {
      const feed = new PlayOfDayFeed(load);
      expect(await feed.get(0)).toBeNull();
    }
  });
  it("tells a change apart from the same answer", () => {
    expect(samePlayOfDay(best(3), best(3))).toBe(true);
    expect(samePlayOfDay(best(3), best(4))).toBe(false);
    expect(samePlayOfDay(null, best(3))).toBe(false);
    expect(samePlayOfDay(null, null)).toBe(true);
  });
  it("calls the week's best the play of the week", () => {
    // An answer from before the week's fallback reads as the day's.
    const { span, ...older } = best(2);
    expect(span).toBe("day");
    const parsed = playOfDaySchema.parse(older);
    expect(parsed.span).toBe("day");
    expect(playOfDayHeading(parsed.span)).toBe("PLAY OF THE DAY");
    const week = playOfDaySchema.parse({ ...older, span: "week" });
    expect(playOfDayHeading(week.span)).toBe("PLAY OF THE WEEK");
    expect(playOfDaySchema.safeParse({ ...older, span: "year" }).success).toBe(
      false,
    );
  });
  it("words each mode", () => {
    expect(playOfDayMode("duel")).toBe("Duel");
    expect(playOfDayMode("teams")).toBe("2v2");
    expect(playOfDayMode("ffa")).toBe("Free-for-all");
  });
});
