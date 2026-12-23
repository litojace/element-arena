import { describe, expect, it } from "vitest";
import {
  arrivals,
  type LobbyPartyMember,
} from "../../apps/client/src/lobby-screen";

// A friend who joins your party arrives on your Lobby stage with their
// entrance (owner, 5 Dec), once, not on every Lobby update.
const member = (
  id: string,
  extra: Partial<LobbyPartyMember> = {},
): LobbyPartyMember => ({
  id,
  name: id,
  character: "voltkit",
  leader: false,
  ...extra,
});
const names = (list: LobbyPartyMember[]) => list.map((m) => m.name);

describe("arrivals on the Lobby stage", () => {
  it("greets a newcomer with an entrance or a skin once, and again after they leave and come back", () => {
    const sky = member("sky", { look: { entrance: "skyfall-entrance" } });
    const plain = member("plain");
    const dressed = member("dressed", { skin: { skin: "x", stage: 1 } });
    expect(names(arrivals([sky, plain, dressed]))).toEqual(["sky", "dressed"]);
    // The next update (a friend's status, the economy): nobody again.
    expect(arrivals([sky, plain, dressed])).toEqual([]);
    // Sky leaves, then joins again: greeted again.
    expect(arrivals([plain, dressed])).toEqual([]);
    expect(names(arrivals([plain, dressed, sky]))).toEqual(["sky"]);
    arrivals([]);
  });

  it("never greets your own seat, and keys members without an id by name", () => {
    const you = member("you", { look: { entrance: "e" }, you: true });
    const noId = { ...member("x", { look: { entrance: "e" } }), id: undefined };
    expect(names(arrivals([undefined, you, noId]))).toEqual(["x"]);
    expect(arrivals([undefined, you, noId])).toEqual([]);
    arrivals([]);
  });
});
