import { afterEach, beforeEach, expect, it, vi } from "vitest";

// A plain line that waits for a Lobby with nothing in front
// (apps/client/src/app/lobby-note.ts).
const lobby = { free: true, said: [] as string[] };
import {
  maybeSayLobbyNote,
  noteForLobby,
} from "../../apps/client/src/app/lobby-note";

/** The Lobby asks what waits, and stays as it is a while. */
const asks = () =>
  maybeSayLobbyNote(
    () => lobby.free,
    (message) => lobby.said.push(message),
  );
const lobbyAsks = () => {
  asks();
  vi.advanceTimersByTime(5000);
};
beforeEach(() => {
  vi.useFakeTimers();
  Object.assign(lobby, { free: true, said: [] });
});
afterEach(() => vi.useRealTimers());

it("is said on the next free Lobby, once", () => {
  noteForLobby("lowered");
  vi.advanceTimersByTime(60_000);
  expect(lobby.said).toEqual([]);
  lobbyAsks();
  lobbyAsks();
  expect(lobby.said).toEqual(["lowered"]);
});
it("waits while something is in front or on its way", () => {
  noteForLobby("lowered");
  lobby.free = false;
  lobbyAsks();
  expect(lobby.said).toEqual([]);
  lobby.free = true;
  lobbyAsks();
  expect(lobby.said).toEqual(["lowered"]);
});
it("is not said over what comes up a moment after the Lobby is free", () => {
  noteForLobby("lowered");
  asks();
  vi.advanceTimersByTime(800);
  lobby.free = false;
  vi.advanceTimersByTime(5000);
  expect(lobby.said).toEqual([]);
});
