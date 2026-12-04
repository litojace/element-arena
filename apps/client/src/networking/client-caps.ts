import { SNAPSHOT_AUTH } from "./snapshot-stream";

/**
 * What this build can read, sent with the connection's auth so the server
 * can keep older builds (an iPhone app carries its own copy of the client)
 * on what they understand.
 *
 * - `courts`: draws and predicts a PvP court from the match state's
 *   `court` (docs/superpowers/specs/2026-12-04-pvp-courts-redesign-design.md).
 *   A room with a seat that can't plays the courts as old builds know them.
 *   1 = the four courts this build draws (classic, tide-pools, ember-forge,
 *   shifting-ruins), whatever layout the server sends. A build that can draw
 *   a new court raises it; the server draws a court only for rooms whose
 *   every seat covers it (the design doc, "court capability").
 */
export const CLIENT_CAPS = { courts: 1 } as const;

/**
 * The connection's whole auth: the session's token, the delta ask and what
 * this build can read. Every `socket.auth` is built here, so signing in
 * never drops a capability (tests/unit/client-caps.test.ts).
 */
export const socketAuth = (accessToken: string | null) => ({
  accessToken,
  ...SNAPSHOT_AUTH,
  ...CLIENT_CAPS,
});
