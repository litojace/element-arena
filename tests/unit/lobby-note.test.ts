import { afterEach, beforeEach, expect, it, vi } from "vitest";

// A plain line that waits for a Lobby with nothing in front
// (apps/client/src/app/lobby-note.ts).
const lobby = vi.hoisted(() => ({
  free: true,
  film: false,
  said: [] as string[],
}));
vi.mock("../../apps/client/src/app/lobby-free", () => ({
  lobbyFree: () => lobby.free,
}));
vi.mock("../../apps/client/src/app/story-intro-wiring", () => ({
  premiereAhead: () => lobby.film,
}));
vi.mock("../../apps/client/src/app/toast", () => ({
  toast: (message: string) => lobby.said.push(message),
}));
import {
  maybeSayLobbyNote,
  noteForLobby,
} from "../../apps/client/src/app/lobby-note";

/** The Lobby asks what waits, and stays as it is a while. */
const lobbyAsks = () => {
  maybeSayLobbyNote();
  vi.advanceTimersByTime(5000);
};
beforeEach(() => {
  vi.useFakeTimers();
  Object.assign(lobby, { free: true, film: false, said: [] });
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
it("waits behind a sheet or a screen, and while the film is being made", () => {
  noteForLobby("lowered");
  lobby.free = false;
  lobbyAsks();
  lobby.free = true;
  lobby.film = true;
  lobbyAsks();
  expect(lobby.said).toEqual([]);
  lobby.film = false;
  lobbyAsks();
  expect(lobby.said).toEqual(["lowered"]);
});
it("is not said over what comes up a moment after the Lobby is free", () => {
  noteForLobby("lowered");
  maybeSayLobbyNote();
  vi.advanceTimersByTime(800);
  lobby.free = false;
  vi.advanceTimersByTime(5000);
  expect(lobby.said).toEqual([]);
});
