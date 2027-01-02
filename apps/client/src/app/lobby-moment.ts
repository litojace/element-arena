/*
 * The moment something may come up on the Lobby by itself and take the whole
 * screen: just after the Lobby came free (a match left, a sheet closed),
 * while the player has touched nothing on it yet. Later it would jump in
 * front of somebody reading, choosing or about to press PLAY.
 */
import { lobbyFree } from "./lobby-free";
import { lobbyVisitBegan, MOMENT_MS } from "./lobby-visit";

/** Their last press, and whether it was on the free Lobby itself. */
let pressedAt = -Infinity,
  onLobby = false;
function pressed() {
  pressedAt = performance.now();
  onLobby = lobbyFree();
}
/** Hear every press, before the screen it is on does. */
export function watchLobbyMoment() {
  for (const press of ["pointerdown", "keydown"])
    document.addEventListener(press, pressed, true);
}

/** The Lobby is free, and has only just come so. */
export const lobbyJustFree = () => {
  const visit = lobbyVisitBegan();
  const since = Math.max(visit, pressedAt);
  return (
    lobbyFree() &&
    !(onLobby && pressedAt > visit) &&
    performance.now() - since < MOMENT_MS
  );
};
