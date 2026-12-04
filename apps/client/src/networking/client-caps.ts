/**
 * What this build can read, sent with the connection's auth so the server
 * can keep older builds (an iPhone app carries its own copy of the client)
 * on what they understand.
 *
 * - `courts`: draws and predicts a PvP court from the match state's
 *   `court` (docs/superpowers/specs/2026-12-04-pvp-courts-redesign-design.md).
 *   A room with a seat that can't plays the courts as old builds know them.
 */
export const CLIENT_CAPS = { courts: 1 } as const;
