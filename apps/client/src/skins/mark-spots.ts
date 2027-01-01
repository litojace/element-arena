import type { CharacterId } from "@arena/shared";
import type { Facing } from "../animation/controller";
import { redesignOf, type Redesign } from "../champion-redesign/registry";
import type { CreaturePart } from "../creature-design";
import {
  PROFILE_FACE_PARTS,
  PROFILE_HEAD_WIDTH,
  REAR_ARMS_MIRRORED,
} from "../creature-profile";
import { MARK_SPOTS } from "./mark-spots.data";
import type { Mark } from "./pattern-marks";

/** Skin → view → part → its marks, four numbers each, in the finished picture. */
export type MarkSpots = Readonly<
  Record<
    string,
    Partial<
      Record<
        MarkView,
        Partial<Record<CreaturePart, readonly number[] | undefined>>
      >
    >
  >
>;
/** Facing right is facing left, mirrored. */
export type MarkView = "down" | "left" | "up";
/** "all": the whole part, to see what of it shows (scripts/mark-spots). */
export type MarksOnPart = readonly Mark[] | "all";
type MarkSource = (
  skin: string,
  view: MarkView,
  part: CreaturePart,
) => MarksOnPart;

const measured: MarkSource = (skin, view, part) => {
  const flat = MARK_SPOTS[skin]?.[view]?.[part] ?? [];
  return Array.from({ length: flat.length / 4 }, (_, i) => [
    flat[4 * i],
    flat[4 * i + 1],
    flat[4 * i + 2],
    flat[4 * i + 3],
  ]);
};
let source = measured;
/** Put other marks on (while they are measured), or the measured ones back. */
export function useMarkSource(other: MarkSource | null) {
  source = other ?? measured;
}

/** The views marks are measured in. */
export const MARK_VIEWS: readonly MarkView[] = ["down", "left", "up"];
/**
 * Whether a part has marks at all. A leg is mostly toes. The arms of a
 * champion that raises one end in paws, are thin and drawn twice, with no
 * room for a whole mark in both; a wing, a sleeve or a tentacle in an arm's
 * place can carry some, and so can a wing that is the same drawing raised. A cotton puff for a tail stays plain.
 */
const PUFF_TAILS: ReadonlySet<CharacterId> = new Set(["astrabun"]);
const drawnTwice = (design: Redesign | undefined) =>
  !!design?.raisedArms?.length && !design.raisedAsResting;
export const takesMarks = (id: CharacterId, part: CreaturePart) =>
  part !== "legL" &&
  part !== "legR" &&
  !(part === "tail" && redesignOf(id) && PUFF_TAILS.has(id)) &&
  !((part === "armL" || part === "armR") && drawnTwice(redesignOf(id)));

/** From behind these layers are turned over whole (creature-design.ts). */
export const turnedWhole = (id: CharacterId, part: CreaturePart) =>
  part === "tail" ||
  (REAR_ARMS_MIRRORED.has(id) && (part === "armL" || part === "armR"));

/**
 * The marks of a part, where its layer is dressed: before the finished
 * picture turns some layers over from behind and widens the head in profile.
 */
export function marksOn(
  id: CharacterId,
  skin: string,
  dir: Facing,
  part: CreaturePart,
): MarksOnPart {
  if (!takesMarks(id, part)) return [];
  const marks = source(skin, dir === "right" ? "left" : dir, part);
  if (marks === "all") return marks;
  const profile = dir === "left" || dir === "right",
    widened = profile && PROFILE_FACE_PARTS.includes(part);
  return marks.map(([x, y, size, variant]) => {
    const own = dir === "right" ? 200 - x : x;
    return [
      dir === "up" && turnedWhole(id, part)
        ? 200 - own
        : widened
          ? 100 + (own - 100) / PROFILE_HEAD_WIDTH
          : own,
      y,
      size,
      variant,
    ];
  });
}
