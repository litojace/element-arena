/**
 * The launch Reel's fights (README.md here): the line-ups tried for each
 * shot. Every seat is the Expert bot (steadied for film), at natural
 * health and with no ultimate forced: casting (cast.ts) looks for a moment
 * where an ultimate lands by itself, not for one staged on cue.
 */
import names from "../../pvp-video/names.json";
import type { Battle } from "../../app-store/preview/battle-sim";
import type { FightName } from "./plan";

/** Every seat's name, as players name themselves (docs/instagram.md, "Bot names in Reels"). */
const PLAYERS: string[] = names.pool;
const named = (from: number, champions: string[]): [string, string][] =>
  champions.map((c, i) => [PLAYERS[(from + i) % PLAYERS.length], c]);

/**
 * Ultimate charge at the start, by seat: one comes in the first half
 * minute, and not everyone's at once, so each has the picture to itself.
 */
const CHARGE = [70, 10, 40, 0];
const expert = { level: "expert", charge: CHARGE } as const;

/** Health is never held up: a knockout is part of the fight. */
const NATURAL = [0, 0, 0, 0];
/** A raid's and the Spire's party stays on its feet (nobody kneels mid-shot). */
const STANDING = [0.35, 0.35, 0.35, 0.35];

const pvp = (
  mode: "duel" | "teams" | "ffa",
  arena: string,
  from: number,
  champions: string[],
): Battle => ({
  kind: "pvp",
  mode,
  arena,
  fighters: named(from, champions),
  floors: NATURAL,
  ...expert,
});
const raid = (boss: string, from: number, champions: string[]): Battle => ({
  kind: "raid",
  boss,
  fighters: named(from, champions),
  floors: STANDING,
  ...expert,
});
const spire = (floor: number, from: number, champions: string[]): Battle => ({
  kind: "spire",
  floor,
  fighters: named(from, champions),
  floors: STANDING,
  ...expert,
});

/** Champions whose ultimate reads at a glance: big, and it hits where you look. */
const SHOWY = [
  "pyranda",
  "astrabun",
  "wombolder",
  "shadopus",
  "tidefin",
  "voltkit",
  "cindrake",
  "glacelle",
  "terradon",
  "pangrove",
];
/** Courts by turn, so each line-up is tried on another one. */
const COURTS = [
  "classic",
  "crystal-hollow",
  "neon-rooftop",
  "frostbite-lake",
  "sandstorm-canyon",
  "tide-pools",
];
const court = (n: number) => COURTS[n % COURTS.length];

export const LINE_UPS: Record<FightName, Battle[]> = {
  hook: SHOWY.flatMap((_, i) => {
    const four = [0, 3, 5, 8].map((k) => SHOWY[(i + k) % SHOWY.length]);
    return [pvp("ffa", court(i), 0, four), pvp("teams", court(i + 3), 0, four)];
  }),
  duel: SHOWY.flatMap((a, i) =>
    SHOWY.filter((b) => b !== a).map((b, k) =>
      pvp("duel", court(i + k), 4, [a, b]),
    ),
  ),
  raid: ["emberwing", "tidewyrm", "somnara", "prismatail"].flatMap((boss) => [
    raid(boss, 8, ["astrabun", "voltkit", "wombolder"]),
    raid(boss, 8, ["tidefin", "terradon", "cindrake"]),
    raid(boss, 8, ["pyranda", "glacelle", "pangrove"]),
  ]),
  spire: [18, 12, 16, 33, 36, 43, 46, 63, 66].flatMap((floor) => [
    spire(floor, 12, ["wombolder", "voltkit", "lumoth"]),
    spire(floor, 12, ["terradon", "halcyra", "auralynx"]),
    spire(floor, 12, ["coilemur", "mystowl", "wombolder"]),
  ]),
};
