/** One line on the saving, when several things are being saved at once. */
import type { Status, StatusTone } from "./view";

/** What the player should know first. */
const URGENCY: readonly StatusTone[] = ["error", "busy", "plain", "saved"];

export const foremost = (...all: (Status | undefined)[]): Status | undefined =>
  all
    .filter((s): s is Status => !!s)
    .sort((a, b) => URGENCY.indexOf(a.tone) - URGENCY.indexOf(b.tone))[0];
