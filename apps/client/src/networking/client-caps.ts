import { COURTS_VERSION } from "@arena/shared";
import { RAID_DOORS_VERSION } from "../../../../packages/shared/src/raid-doors";
import { SPIRE_RARES_VERSION } from "../../../../packages/shared/src/spire-rares";
import { SNAPSHOT_AUTH } from "./snapshot-stream";

/**
 * What this build can read, sent with the connection's auth so the server
 * can keep older builds (an iPhone app carries its own copy of the client)
 * on what they understand.
 *
 * - `courts`: draws and predicts a PvP court from the match state's
 *   `court` (docs/superpowers/specs/2026-12-04-pvp-courts-redesign-design.md).
 *   A room with a seat that can't plays the courts as old builds know them.
 *   It is the version of the court data and art this build carries
 *   (COURTS_VERSION in the shared rules): 1 drew the four courts as first
 *   laid out, 2 draws the redesigned four (Bamboo Dojo, Lily Marsh, Sweet
 *   Kitchen, Toy Box). A build that can draw a new court raises it; the
 *   server plays a court only for rooms whose every seat covers it (the
 *   design doc, "court capability").
 * - `rares`: shows the Spire's rare blessings (spire-rares.ts). A seat whose
 *   build doesn't say so is only dealt ordinary cards.
 * - `doors`: shows raid bosses by their two doors (raid-doors.ts). For a
 *   build that doesn't, the server keeps what its older rule has open.
 */
export const CLIENT_CAPS = {
  courts: COURTS_VERSION,
  rares: SPIRE_RARES_VERSION,
  doors: RAID_DOORS_VERSION,
} as const;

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
