/**
 * The Raid Hub's roster: the seven raid bosses. No boss has a day of the
 * week: Cragmuff (`grumblecrag`) is open from the start and one clear of it
 * opens the other six (`raidUnlocked()` in the Raid Hall). Raid of the Day
 * was retired by migration 028.
 * Only bosses marked `playable` can be raided; the rest are shown as
 * "coming soon" until they are built (see docs/raid-roster-design.md).
 */
export type RaidBossId =
  | "grumblecrag"
  | "tidewyrm"
  | "gloomshade"
  | "somnara"
  | "prismatail"
  | "emberwing"
  | "storm-twins";

export interface RaidBossInfo {
  id: RaidBossId;
  name: string;
  epithet: string;
  element: string;
  /** CSS colour for crests and accents. */
  color: string;
  stars: 1 | 2 | 3;
  /** The signature mechanic in one line. */
  signature: string;
  blurb: string;
  playable: boolean;
}

export const RAID_BOSSES: Record<RaidBossId, RaidBossInfo> = {
  grumblecrag: {
    id: "grumblecrag",
    name: "Cragmuff",
    epithet: "King of the broken pillar",
    element: "Earth",
    color: "#d9a35b",
    stars: 1,
    signature: "Bait its charge into a pillar",
    blurb:
      "A grumpy, stubborn ram who hit a pillar so hard the top got stuck between its horns. It says that's a crown. Lead its charges into pillars to bonk it dizzy, then hit the crystal core on its chest.",
    playable: true,
  },
  tidewyrm: {
    id: "tidewyrm",
    // The name apps 1.x show and the server sends. 2.0 shows Crabalot:
    // boss-shown-names.ts says why this one stays.
    name: "Tidelotl",
    epithet: "King of the sandcastle",
    element: "Water",
    color: "#4fd6c8",
    stars: 2,
    signature: "Strand it on an island",
    blurb:
      "A smug hermit crab in a sandcastle who's decided it rules the tides, while the tides keep eating its towers. Lure its dive onto dry land, share the islands when the tide rises, and pop your friends out of bubbles.",
    playable: true,
  },
  gloomshade: {
    id: "gloomshade",
    // The id stays "gloomshade" (stats, progress, database rows); players see Inkpurr.
    name: "Inkpurr",
    epithet: "Lights out",
    element: "Shadow",
    color: "#9c7bff",
    stars: 2,
    signature: "Find the one that casts a shadow",
    blurb:
      "A cat of living ink that moved into an ink pot and wears the lid as a hat. Keep the lanterns lit, spot the real one in the crowd of copies, and spread out when the curse creeps in.",
    playable: true,
  },
  somnara: {
    id: "somnara",
    name: "Snoozaku",
    epithet: "The moon that dozed off on duty",
    element: "Psychic",
    color: "#c9a3ff",
    stars: 2,
    signature: "Step the runes only the Dreamer sees",
    blurb:
      "A chubby crescent moon who fell asleep on the job, with a net full of the dreams it was supposed to guard. One raider sees its dream; the team steps the runes in order to wake it.",
    playable: true,
  },
  prismatail: {
    id: "prismatail",
    name: "Prismell",
    epithet: "The mirror ball snail",
    element: "Light",
    color: "#ffe27a",
    stars: 3,
    signature: "Relay the sunbeam to its heart",
    blurb:
      "A sparkly, main-character snail with a mirror ball for a shell, so dazzling it wears heart sunglasses indoors. Its heart glows on the ball behind a shield: pass the sunbeam raider to raider till it hits the heart and shatters the shield.",
    playable: true,
  },
  emberwing: {
    id: "emberwing",
    name: "Lumiwick",
    epithet: "Ground the sky",
    element: "Fire",
    color: "#ff8a4f",
    stars: 3,
    signature: "Light three braziers at once",
    blurb:
      "A smug hot-air balloon far too busy toasting its marshmallow to come down. Light all three braziers together to pull it out of the sky.",
    playable: true,
  },
  "storm-twins": {
    id: "storm-twins",
    name: "Storm Twins",
    epithet: "Fizz & Crackle",
    element: "Electric",
    color: "#ffd65b",
    stars: 3,
    signature: "Beat both twins together",
    blurb:
      "A giddy umbrella and a grumpy, soggy one, besties with a spark between them. Pair up with opposite charges and bring both down before either can revive the other.",
    playable: true,
  },
};

/** Hub order: the tutorial boss first, then the planned build order. */
export const RAID_BOSS_ORDER: RaidBossId[] = [
  "grumblecrag",
  "tidewyrm",
  "gloomshade",
  "somnara",
  "prismatail",
  "emberwing",
  "storm-twins",
];

/** The group plays on Pacific time; the day changes at midnight there. */
export const RAID_TIME_ZONE = "America/Los_Angeles";

const datePart = new Intl.DateTimeFormat("en-CA", {
  timeZone: RAID_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/** The Pacific calendar date, as YYYY-MM-DD. */
export function pacificDate(date = new Date()) {
  return datePart.format(date);
}

/** When the next Pacific day starts (handles 23- and 25-hour days). */
export function nextPacificDayAt(date = new Date()) {
  const today = pacificDate(date);
  // Step forward by hours to the first instant of the next date, then refine.
  let t = date.getTime();
  while (pacificDate(new Date(t)) === today) t += 3_600_000;
  let lo = t - 3_600_000,
    hi = t;
  while (hi - lo > 1000) {
    const mid = Math.floor((lo + hi) / 2);
    if (pacificDate(new Date(mid)) === today) lo = mid;
    else hi = mid;
  }
  return hi;
}
