/**
 * Chapter 3's lines (lines.ts): what Inkpurr's fight and its phase, "Lights
 * On", say (apps/server/src/story/keepers/inkpurr.ts and inkpurr/).
 */
export const C3_LINES = {
  /** The allies' raid tricks, on cue: Haunted Lantern and Ink Cloud. */
  c3LanternUp: "Duskveil: Lantern's up. Look for the shadow.",
  c3Gone: "Shadopus: Now you see me. Now you don't.",
  /** The lanterns go out: the copies, one after the other. */
  c3WhichOne: "Inkpurr: Which one—",
  c3WhichOneIs: "Inkpurr: —which one is—",
  c3Me: "Inkpurr: —me?",
  /** What the shadow meant all fight long turns around, before the light comes. */
  c3StopHitting:
    "Shadopus: Every lantern's out. Stop hitting. Bring the light!",
  /** Duskveil's lantern, for the player to carry. */
  c3YouCarry: "Duskveil: You carry it. I'll do the scary part.",
  /** The player hit the one with the shadow: the count starts again. */
  c3RealOne: "Shadopus: Shh. That's the real one.",
  /** The lantern went out: the next go. */
  c3Another: "Duskveil: I've got another. I always have another.",
  /** The stage is won. */
  c3StepsIn: "Inkpurr steps into the light.",
} as const;
