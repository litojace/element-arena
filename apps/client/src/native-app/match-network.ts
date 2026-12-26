/**
 * Low-latency Wi-Fi during a match, in the Android app (docs/android-app.md,
 * "Wi-Fi in a match"; MatchNetworkPlugin.java). On the owner's Moto the
 * round trip doubled during play only (LEAD, 21 Dec 2026: rttP50 / ping
 * 1.8–2.1 there, 0.95–1.04 on every other device type over 14 days),
 * Android's Wi-Fi power saving holding packets between beacons.
 *
 * The lock follows the room's phase (app-state.ts onStateChange): held
 * from the briefing to the last intermission, released in the room's
 * lobby, at the finish, on a pause and when the player leaves the room.
 * The native side also drops it whenever the app goes to the background.
 * Nothing happens in a browser or on iPhone.
 */
import type { Phase } from "@arena/shared";
import { registerPlugin } from "@capacitor/core";

interface MatchNetworkPlugin {
  hold(): Promise<void>;
  release(): Promise<void>;
}
const MatchNetwork = registerPlugin<MatchNetworkPlugin>("MatchNetwork");

/** The phases a match is played in, where the round trip counts. */
const MATCH_PHASES: ReadonlySet<Phase> = new Set([
  "briefing",
  "countdown",
  "playing",
  "intermission",
]);

/** Whether the room's phase wants low-latency Wi-Fi (undefined: no room). */
export const matchWantsNetwork = (phase: Phase | undefined) =>
  !!phase && MATCH_PHASES.has(phase);

/**
 * Follows the phase, asking the plugin only when the answer changes. Returns
 * the listener to hand to onStateChange.
 */
export function matchNetworkFollower(plugin: MatchNetworkPlugin) {
  let held = false;
  return (phase: Phase | undefined) => {
    const want = matchWantsNetwork(phase);
    if (want === held) return;
    held = want;
    (want ? plugin.hold() : plugin.release()).catch((error: unknown) => {
      // An app built before the plugin, or no Wi-Fi service: play on.
      console.warn(
        `[match-network] ${want ? "hold" : "release"} failed:`,
        error,
      );
    });
  };
}

/** The Android app's follower, on the real plugin. */
export const followMatchNetwork = () => matchNetworkFollower(MatchNetwork);
