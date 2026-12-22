/**
 * The game's sounds the launch Reel keeps (README.md here). The song leads
 * (owner, 22 Dec: with every sound of four fights over it, the mix was
 * messy), so each shot has one or two, for what the eye is on. An
 * ultimate's sound swells, then booms: its peak is what lands on the frame.
 */
import { FADE_FRAMES, type ShotName } from "./plan";

/** One of the game's sounds, as the battle event that plays it (battle-sounds.ts). */
export type Clip = {
  kind: "cast" | "hit" | "hazard" | "dash" | "round";
  abilityId?: string;
  value?: number;
  ko?: boolean;
};
export const CLIPS = {
  "full-moon": { kind: "cast", abilityId: "full-moon" },
  "sunfire-pillar": { kind: "cast", abilityId: "sunfire-pillar" },
  "kraken-grasp": { kind: "cast", abilityId: "kraken-grasp" },
  "chestnut-storm": { kind: "cast", abilityId: "chestnut-storm" },
  electromagnet: { kind: "cast", abilityId: "electromagnet" },
  slam: { kind: "hit", abilityId: "kraken-grasp", value: 48 },
  flames: { kind: "hazard", abilityId: "hazard-vent" },
  knockout: { kind: "hit", abilityId: "kraken-grasp", value: 48, ko: true },
  whoosh: { kind: "dash" },
  bell: { kind: "round" },
} satisfies Record<string, Clip>;
export type ClipName = keyof typeof CLIPS;

export type Hit = {
  what: string;
  shot: ShotName;
  /** The frame of the shot's film the sound peaks on. */
  at: number;
  /** Each sound in it, its loudest moment against the song's level (dB). */
  sounds: Partial<Record<ClipName, number>>;
  /** Small enough that the song stays as it is under it (mix.ts). */
  soft?: true;
};

/** Halfway through a shot's crossfade in: the cut, on the beat. */
const ON_THE_CUT = FADE_FRAMES / 2;

const FULL_MOON: Hit = {
  what: "Full Moon lands",
  shot: "hook",
  at: 19,
  sounds: { "full-moon": 0, slam: -3 },
};
const LOGO: Hit = {
  what: "the logo",
  shot: "end",
  at: ON_THE_CUT,
  sounds: { bell: 0, knockout: -2 },
};

export const VERSIONS = {
  /** The song leads; one or two of the game's sounds a shot. */
  a: [
    FULL_MOON,
    {
      what: "Sunfire Pillar erupts",
      shot: "hook",
      at: 108,
      sounds: { "sunfire-pillar": -2 },
    },
    {
      what: "Kraken Grasp, into WALL SLAM!",
      shot: "duel",
      at: 87,
      sounds: { "kraken-grasp": -1, slam: -2 },
    },
    {
      what: "the three braziers light",
      shot: "raid",
      at: 50,
      sounds: { flames: -4, slam: -5 },
    },
    {
      what: "Chestnut Storm's first blast",
      shot: "raid",
      at: 91,
      sounds: { "chestnut-storm": -1, slam: -3 },
    },
    {
      what: "Electromagnet's first bolts",
      shot: "spire",
      at: 78,
      sounds: { electromagnet: -1 },
    },
    {
      what: "the cards come in",
      shot: "fighters",
      at: ON_THE_CUT,
      sounds: { whoosh: -5 },
      soft: true,
    },
    LOGO,
  ],
  /** The song alone, with one hit at the start and one on the logo. */
  b: [FULL_MOON, LOGO],
} satisfies Record<string, Hit[]>;
export type Version = keyof typeof VERSIONS;
export const VERSION_NAMES = Object.keys(VERSIONS) as Version[];
