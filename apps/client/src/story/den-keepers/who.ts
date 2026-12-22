/**
 * The bodies that live in a den (docs/den-keepers.md, "Who can be where").
 * A Keeper is one friend, one prize and one square in the den sheet; the
 * Storm Twins are two bodies, each with a mind, a place and a voice of its
 * own.
 */
import {
  RAID_BOSSES,
  type RaidBossId,
} from "../../../../../packages/shared/src/raid-roster";

export type BodyId =
  | Exclude<RaidBossId, "storm-twins">
  | "fizz" // the yellow twin: cheerful and bold
  | "crackle"; // the blue one: grumpy and careful

const TWINS = ["fizz", "crackle"] as const;
export type Twin = (typeof TWINS)[number];
const isTwin = (id: BodyId): id is Twin =>
  (TWINS as readonly BodyId[]).includes(id);

/** Who comes in with a Keeper. */
export const bodiesOf = (id: RaidBossId): readonly BodyId[] =>
  id === "storm-twins" ? TWINS : [id];
/** What a screen reader calls it. */
export const nameOf = (id: BodyId): string =>
  isTwin(id) ? (id === "fizz" ? "Fizz" : "Crackle") : RAID_BOSSES[id].name;
/** The other twin, for whoever is one. */
export const twinOf = (id: BodyId): Twin | undefined =>
  id === "fizz" ? "crackle" : id === "crackle" ? "fizz" : undefined;
