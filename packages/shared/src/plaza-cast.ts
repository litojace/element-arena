/**
 * The Plaza's own people: who they are and what they wear. The game server
 * walks them (apps/server/src/plaza.ts); the client paints them before you
 * meet them (plaza-rig.ts, paintRigsAhead) and names them in your language
 * (plaza-words.ts).
 */
/** What a townsperson does all day (the prototype's NPC brains). */
export type FolkAi = "wander" | "runway" | "track" | "dance" | "cafe" | "photo";

/** The pitch bots, named as the townsfolk are: a role, not "Blue Bot" ("Red
 * Bot scored a goal" read as a test). Two a side for good, blue (0) and red
 * (1), one of them in goal with a 1 on their back. */
export const PITCH_BOTS = [
  { name: "Striker", character: "voltkit", number: 9, side: 0, keeper: false },
  { name: "Captain", character: "cindrake", number: 1, side: 0, keeper: true },
  { name: "Winger", character: "tidefin", number: 7, side: 1, keeper: false },
  { name: "Goalie", character: "duskveil", number: 1, side: 1, keeper: true },
] as const;

/**
 * Townsfolk: NPCs who keep a quiet Plaza lively, as in the approved
 * prototype (docs/hub-redesign/prototype/app/plaza.js). They are marked as
 * bots (role names, not player names; no card, no Add friend), wear Shop
 * skins (Rare and Epic only: Legendary and Mythical skins are what players
 * earn, owner 22 Nov), and step aside as players arrive. They never count for anything:
 * no population, laps, cheers, orbs, goals, gift boxes or news. They walk no
 * pets (owner, 4 Dec 2026: fewer things moving keeps the Plaza clear): the
 * pets there are players'.
 */
export const TOWNSFOLK: readonly {
  name: string;
  character: string;
  skin: { skin: string; stage: number } | null;
  ai: FolkAi;
  /** Runway: which side of the catwalk they come and go (-1 left, 1 right). */
  side?: -1 | 1;
  /** Track: their lane (0 inner, 1 outer) and pace (radians a second). */
  lane?: number;
  pace?: number;
}[] = [
  {
    name: "Stroller",
    character: "mystowl",
    skin: { skin: "mystowl-clockwork", stage: 1 },
    ai: "wander",
  },
  {
    name: "Runway Model",
    character: "lumoth",
    skin: { skin: "lumoth-aurora", stage: 1 },
    ai: "runway",
    side: -1,
  },
  {
    name: "Jogger",
    character: "terradon",
    skin: { skin: "terradon-geode", stage: 1 },
    ai: "track",
    lane: 0.3,
    pace: 0.62,
  },
  {
    name: "Dancer",
    character: "voltkit",
    skin: { skin: "voltkit-neon-arcade", stage: 1 },
    ai: "dance",
  },
  {
    name: "Café Regular",
    character: "lumoth",
    skin: { skin: "lumoth-rosy-maple", stage: 1 },
    ai: "cafe",
  },
  {
    name: "Photographer",
    character: "halcyra",
    skin: { skin: "halcyra-paper-crane", stage: 1 },
    ai: "photo",
  },
  {
    name: "Sightseer",
    character: "pyranda",
    skin: { skin: "pyranda-street-vendor", stage: 1 },
    ai: "wander",
  },
  {
    name: "Runway Model",
    character: "tidefin",
    skin: { skin: "tidefin-glacier", stage: 1 },
    ai: "runway",
    side: 1,
  },
  {
    name: "Sprinter",
    character: "auralynx",
    skin: { skin: "auralynx-stained-glass", stage: 1 },
    ai: "track",
    lane: 0.72,
    pace: 0.52,
  },
];
/** How each of them looks: the townsfolk, then the pitch bots in their
 *  kits. */
export const PLAZA_CAST_LOOKS: readonly {
  character: string;
  skin: { skin: string; stage: number } | null;
  kit?: { side: 0 | 1; number: number };
}[] = [
  ...TOWNSFOLK.map(({ character, skin }) => ({ character, skin })),
  ...PITCH_BOTS.map(({ character, side, number }) => ({
    character,
    skin: null,
    kit: { side, number },
  })),
];
