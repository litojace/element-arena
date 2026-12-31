/**
 * The bot fights Cinder Snap is judged in. record.ts plays them in Node and
 * keeps the most crowded moment of each; film.spec.ts shows that recording.
 */
import type { ArenaId, CharacterId, MatchMode } from "@arena/shared";

export interface BotFight {
  name: string;
  mode: MatchMode;
  court: ArenaId;
  /** "me" first; in teams the arena seats them Blue, Red, Blue, Red… */
  picks: CharacterId[];
}
/** What record.ts writes for each. */
export interface Recording {
  fight: BotFight;
  seed: number;
  /** One packed snapshot a tick. */
  snaps: unknown[];
  /** The tick of `snaps` the crowd's attacks begin at. */
  at: number;
}
const FFA: CharacterId[] = [
    "cindrake",
    "cindrake",
    "auralynx",
    "voltkit",
    "terradon",
    "lumoth",
  ],
  /** Blue: two Cindrakes and a Sunbara. */
  TEAMS: CharacterId[] = [
    "cindrake",
    "pangrove",
    "cindrake",
    "astrabun",
    "sunbara",
    "coilemur",
  ];
export const COURTS: ArenaId[] = ["sandstorm-canyon", "neon-rooftop"];
export const FIGHTS: BotFight[] = COURTS.flatMap((court): BotFight[] => [
  { name: `ffa-${court}`, mode: "ffa", court, picks: FFA },
  { name: `3v3-${court}`, mode: "teams", court, picks: TEAMS },
]);
