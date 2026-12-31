import { setSelected } from "../app/app-state";
import { lastHomeFighter } from "../home-screen";
import type { LobbySelection } from "../lobby-selection";

/**
 * Out of a room, you are the fighter you picked last again.
 *
 * In a room the fighter shown is the one the server gave you
 * (net/snapshot-intake.ts), and a room may deal one you never picked:
 * Fighter Roulette, or a story stage that picks for you. It stayed yours in
 * the Lobby, the Plaza and the next matches until the game was opened again
 * (24 Dec 2026). Every way out of a room goes through here.
 */
export function backToYourFighter(lobbySelection: LobbySelection) {
  lobbySelection.reset();
  setSelected(lastHomeFighter());
}
