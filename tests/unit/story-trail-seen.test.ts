import { describe, expect, it } from "vitest";
import { trailNews } from "../../apps/client/src/story/world/trail/trail-seen";

// What the trail plays as news since the player's last look
// (story/world/trail/trail-seen.ts).
describe("the story trail's news", () => {
  const ids = ["opening", "t1", "bump", "t2", "evening"];
  const now = { reach: 4, token: "evening", stars: { t1: 7, t2: 1 } };

  it("starts from the furthest stop open at the last look", () => {
    const seen = { reach: 3, token: "t2", stars: { t1: 7, t2: 0 } };
    expect(trailNews(seen, now, ids)).toEqual({
      from: 3,
      to: 4,
      token: "t2",
      stars: { t2: 1 },
    });
  });

  it("is none when nothing changed, or at the first look", () => {
    expect(trailNews(now, now, ids)).toBeNull();
    expect(trailNews(null, now, ids)).toBeNull();
  });

  // Seen when the trail was only t1 and t2: an update set comics round them.
  // Its old reach (1) named t1, so t2 and the comic before it were hidden and
  // never brought back: the show starts past the token (23 Dec).
  it("hides nothing up to the token's stop when stops were added since", () => {
    const seen = { reach: 1, token: "t2", stars: { t1: 7, t2: 0 } };
    expect(trailNews(seen, now, ids)?.from).toBe(3);
  });
});
