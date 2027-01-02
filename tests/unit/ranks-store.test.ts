import { describe, expect, it } from "vitest";
import { RanksStore } from "../../apps/client/src/screens/rankings/store";

const board = (season: string) => ({ season, rows: [], me: null });
const yes = () => true;

describe("what Ranks was last shown", () => {
  it("keeps the same data while the answer is the same", async () => {
    const answer = board("2026-11");
    const store = new RanksStore(async () => answer);
    await store.load("everyone", yes);
    const shown = store.data;
    expect(shown.board?.season).toBe("2026-11");
    await store.load("everyone", yes);
    expect(store.data).toBe(shown);
  });
  it("keeps the last board when asking again fails, and says so", async () => {
    let down = false;
    const store = new RanksStore(async () => {
      if (down) throw new Error("down");
      return board("2026-11");
    });
    await store.load("everyone", yes);
    down = true;
    await store.load("everyone", yes);
    expect(store.data.board?.season).toBe("2026-11");
    expect(store.data.problem).toBeTruthy();
    down = false;
    await store.load("everyone", yes);
    expect(store.data.problem).toBe("");
  });
  it("drops an answer that comes after another player signed in", async () => {
    const store = new RanksStore(async () => board("2026-11"));
    await store.load("everyone", () => false);
    expect(store.data.board).toBeNull();
  });
  it("forgets one player's boards for the next", async () => {
    const answer = board("2026-11");
    const store = new RanksStore(async () => answer);
    await store.load("everyone", yes);
    store.forget();
    expect(store.data.board).toBeNull();
    // The same answer again is new to a store that forgot.
    await store.load("everyone", yes);
    expect(store.data.board?.season).toBe("2026-11");
  });
});
