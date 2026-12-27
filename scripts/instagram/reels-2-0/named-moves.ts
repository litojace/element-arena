/**
 * The moves a 2.0 Reel names as they are cast (README.md here): which, and for
 * how long. words.ts draws them, overlays.ts lays them over the picture.
 */
import {
  CHARACTERS,
  type CharacterId,
} from "../../../packages/shared/src/index";
import type { Scene } from "./scene";

export type NamedMove = {
  /** Its English name in the game's data, which its icon goes by as well. */
  move: string;
  /** The shot it is cast in, when in it (s), and how long its name stays (s). */
  shot: number;
  after: number;
  stays: number;
};

/** A name stays till a moment after its blow, and long enough to be read twice. */
const NAMED = { afterBlow: 0.75, least: 1.5 };

/** The moves one seat casts in a shot, which starts `from` seconds into its film. */
export function movesCast(
  { script = [], battle, blow }: Scene,
  seat: number,
  { shot, from }: { shot: number; from: number },
): NamedMove[] {
  const { skills } = CHARACTERS[battle.fighters[seat][1] as CharacterId];
  return (script[seat] ?? []).flatMap((act) => {
    if (!("cast" in act)) return [];
    const landed = blow === undefined ? act.at : Math.max(blow, act.at);
    return [
      {
        move: skills[act.cast].name,
        shot,
        after: act.at - from,
        stays: Math.max(NAMED.least, landed + NAMED.afterBlow - act.at),
      },
    ];
  });
}
