/**
 * A small Keeper changing its shape (docs/den-keepers.md, "One picture at a
 * time"): the picture on show squashes, folds or grows as moves/swaps.ts
 * says, and holds that until the next one is there. In a tub or on a cloud
 * only the Keeper itself does, never the place it keeps.
 */
import type { KeeperHabit } from "./habits/kit";
import { WHOLE_SHAPE, type Stand } from "./moves/swaps";
import type { Point } from "./moves/paths";
import { turnsAt } from "./pictures";
import type { View } from "./views";
import type { BodyId } from "./who";

const px = (v: number) => Math.round(v * 100) / 100;

export interface PosingOf {
  id: BodyId;
  habit: KeeperHabit;
  /** All of it but its place in the room. */
  hop: HTMLElement;
  viewOf: (view: View) => HTMLElement;
  /** How high it stands now. */
  lift: () => number;
  /** Played for its trip: held with it. */
  ride: (target: HTMLElement, frames: Keyframe[], ms: number) => Animation;
}
export interface Posing {
  /** Which way it looks in the place it keeps: the place doesn't turn. */
  looks?: 1 | -1;
  /** In or out of sight behind the rim: what lies over it fades with it. */
  under?: "goes" | "comes";
}

export function createPosing({ id, habit, hop, viewOf, lift, ride }: PosingOf) {
  const { seat } = habit;
  /** What changes shape in this view, each about its feet. */
  const changing = (
    view: View,
  ): { body: HTMLElement; about: Point; overRim: boolean }[] =>
    seat && view === "rest"
      ? seat.rises.map((name) => {
          const body = viewOf(view).querySelector<HTMLElement>(
            `[data-part="${name}"]`,
          );
          if (!body) throw new Error(`den keepers: ${id} has no ${name}`);
          return {
            body,
            about: turnsAt(id, name, habit.pivots?.[name]),
            overRim: seat.overRim?.includes(name) ?? false,
          };
        })
      : [{ body: hop, about: [0, 0], overRim: false }];
  const shaped = ({ sx, sy, y = 0 }: Stand, [ax, ay]: Point, looks: number) =>
    `translate(${px((sx * looks - 1) * ax)}px, ${px((sy - 1) * ay + y - lift())}px) scale(${px(sx * looks * 100) / 100}, ${px(sy * 100) / 100})`;

  /** Plays it through `stands`; returns, at its end, how to let go of it. */
  return async function pose(
    view: View,
    stands: readonly Stand[],
    ms: number,
    { looks = 1, under }: Posing = {},
  ) {
    const last = stands.length - 1;
    const played = changing(view).map(({ body, about, overRim }) => {
      const a = ride(
        body,
        stands.map((s, i) => ({
          offset: s.at ?? i / last,
          // Over the rim it only fades: under it, the rest is out of sight.
          transform: shaped(overRim && under ? WHOLE_SHAPE : s, about, looks),
          ...(s.ease && { easing: s.ease }),
          ...(overRim &&
            under && { opacity: Number(under === "goes" ? i < last : i > 0) }),
        })),
        ms,
      );
      // It holds what it has come to until the next picture is there.
      a.effect!.updateTiming({ fill: "forwards" });
      return a;
    });
    await Promise.all(played.map((a) => a.finished));
    return () => played.forEach((a) => a.cancel());
  };
}
