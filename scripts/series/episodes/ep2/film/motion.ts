/**
 * What moves in a shot, laid over its still: who does what from moment to
 * moment, and where the camera goes. The still (shots/) stays the pose that
 * was looked at; a motion says how one comes into it and goes on from it.
 */
import type { CharacterId } from "@arena/shared";
import type { AnyMood } from "../../../../../apps/client/src/creature-design";
import type { Actor } from "../cast/actors";
import type { Clip, Ready } from "../clips/clip";
import type { Lens } from "../kitchen/lens";
import type { Shown } from "../kitchen-stage";
import type { Moment } from "./moment";

/** What changes on one of the cast. Its `act` comes on top of the pose's own;
 *  with `anew`, in its place. */
export type Change = Partial<Omit<Actor, "id">> & { anew?: boolean };
export interface Motion {
  who?(
    m: Moment,
    still: (id: CharacterId) => Actor,
  ): Partial<Record<CharacterId, Change>>;
  /** Whatever else changes in the picture. */
  scene?(m: Moment, still: Shown, ready: Ready): Partial<Shown>;
  /** Over the picture, in place of the still's own. */
  over?: Clip["over"];
  /** Words over it that nobody says. */
  words?: Clip["words"];
  /** Time stands still in it: its first frame, all the way. */
  frozen?: boolean;
  /** Moods and looks somebody has beside the still's: their rigs load them. */
  faces?: Partial<
    Record<
      CharacterId,
      readonly {
        mood?: AnyMood;
        gaze?: Actor["gaze"];
        plain?: boolean;
        afraid?: boolean;
      }[]
    >
  >;
  /** So much nearer at the end than at the start, 0.03 if it says nothing. */
  nears?: number;
}

/** The same view `k` times as near, about a place in the picture. */
export const nearer = (
  lens: Lens,
  k: number,
  about = { x: 540, y: 900 },
): Lens => ({
  ...lens,
  focal: lens.focal * k,
  middle: {
    x: about.x + (lens.middle.x - about.x) * k,
    y: about.y + (lens.middle.y - about.y) * k,
  },
});
/** The picture shoved by so many pixels. */
export const shoved = (lens: Lens, x: number, y: number): Lens => ({
  ...lens,
  middle: { x: lens.middle.x + x, y: lens.middle.y + y },
});

export function changed(it: Actor, change: Change | undefined): Actor {
  if (!change) return it;
  const { anew, act, ...rest } = change,
    before = anew ? undefined : it.act;
  return {
    ...{ ...it, ...rest },
    act(s) {
      before?.(s);
      act?.(s);
    },
  };
}
