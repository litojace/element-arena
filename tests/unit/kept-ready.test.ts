import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { Snapshot } from "../../packages/shared/src/index";

const sayReady = vi.hoisted(() => vi.fn<() => Promise<boolean>>());
vi.mock("../../apps/client/src/battle/say-ready", () => ({ sayReady }));

import { setMyId, setState } from "../../apps/client/src/app/app-state";
import {
  dropKeptReady,
  othersNotReady,
  readyState,
} from "../../apps/client/src/battle/kept-ready";
import {
  pressReady,
  tellKeptReady,
} from "../../apps/client/src/battle/press-ready";
import { DOUBLE_TAP_MS } from "../../apps/client/src/story/press-guard";

const briefing = (over: Partial<Snapshot> = {}) =>
  ({
    code: "ROOM",
    matchId: "first",
    phase: "briefing",
    instructionsReady: [],
    ...over,
  }) as unknown as Snapshot;
/** A tap, long enough after the last to be one of its own. */
let clock = 1_000_000;
const tap = (held: boolean) => {
  clock += DOUBLE_TAP_MS + 1;
  pressReady(held);
};
/** The briefing drawn again, as each snapshot does. */
const draw = (held: boolean) => tellKeptReady(held);

beforeEach(() => {
  vi.spyOn(performance, "now").mockImplementation(() => clock);
  sayReady.mockReset().mockResolvedValue(true);
  setMyId("me");
  setState(briefing());
});
afterEach(() => {
  dropKeptReady();
  setState(undefined);
  vi.restoreAllMocks();
});

it("tells the room once, and only when everything is in", () => {
  tap(true);
  expect(readyState(true)).toBe("kept");
  for (let i = 0; i < 5; i++) draw(true);
  expect(sayReady).not.toHaveBeenCalled();
  for (let i = 0; i < 5; i++) draw(false);
  tap(false);
  expect(sayReady).toHaveBeenCalledTimes(1);
  // Still the kept look until the room says it knows.
  expect(readyState(false)).toBe("kept");
  setState(briefing({ instructionsReady: ["me"] }));
  expect(readyState(false)).toBe("sent");
});
it("a press between the last piece and the next drawing tells it once too", () => {
  tap(true);
  tap(false);
  draw(false);
  expect(sayReady).toHaveBeenCalledTimes(1);
});
it("a second tap takes it back; a quick double tap does not", () => {
  tap(true);
  pressReady(true);
  expect(readyState(true)).toBe("kept");
  tap(true);
  expect(readyState(true)).toBe("loading");
  draw(false);
  expect(sayReady).not.toHaveBeenCalled();
});
it("nothing is told for a player who tapped nothing", () => {
  draw(true);
  draw(false);
  expect(sayReady).not.toHaveBeenCalled();
  expect(readyState(false)).toBe("ready");
});
it.each([
  ["leaving", () => setState(undefined)],
  ["a lost connection", () => dropKeptReady()],
  ["a rematch", () => setState(briefing({ matchId: "second" }))],
  ["another room", () => setState(briefing({ code: "OTHER" }))],
  ["the briefing's end", () => setState(briefing({ phase: "lobby" }))],
])("%s clears it", (_why, happens) => {
  tap(true);
  expect(readyState(true)).toBe("kept");
  happens();
  setState(briefing());
  draw(false);
  expect(sayReady).not.toHaveBeenCalled();
});
it("the button comes back when the room did not take it", async () => {
  sayReady.mockResolvedValue(false);
  tap(true);
  draw(false);
  await Promise.resolve();
  expect(readyState(false)).toBe("ready");
  tap(false);
  expect(sayReady).toHaveBeenCalledTimes(2);
});
it("the fight waits for others only while one who is in has not said ready", () => {
  const players = [{ id: "me" }, { id: "bot" }, { id: "friend" }];
  const room = (instructionsReady: string[], friendOut = false) => {
    setState(
      briefing({
        instructionsReady,
        players: players.map((p) => ({
          ...p,
          out: p.id === "friend" && friendOut,
        })) as unknown as Snapshot["players"],
      }),
    );
    return othersNotReady();
  };
  expect(room(["bot"])).toBe(true);
  expect(room(["bot", "friend"])).toBe(false);
  expect(room(["bot"], true)).toBe(false);
});
