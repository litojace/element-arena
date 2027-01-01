/**
 * Chapter 3's phase, "Lights On", on screen (docs/story/chapter-3.md,
 * section 8; the server's apps/server/src/story/keepers/inkpurr/):
 *
 * - the boss bar's title reads "· HIDING", over the seconds in the light;
 * - once the phase's last line has been read, the callout says what to do
 *   with the lantern: carry it, hang it, stay in its light (on the ground,
 *   fetch it: at once);
 * - an ally's name plate fades out where it would lie on yours, or on the
 *   shadow that tells the real one apart;
 * - after a lost go, the green answer arrow points at the lantern while it
 *   isn't in the player's hands.
 *
 * What it paints on the court, the Lantern Yard draws on its own layers: the
 * lantern and its posts (inkpurr-lantern-art.ts), the bodies
 * (inkpurr-bodies.ts).
 */
import type { Snapshot } from "@arena/shared";
import {
  GLOOMSHADE,
  type RaidState,
} from "../../../../../packages/shared/src/raid";
import { standsIn } from "../../../../../packages/shared/src/raid-safe-place";
import { smoothstep } from "../../animation/fade-curves";
import { t } from "../../i18n";
import type { KeeperView, PlateSpot } from "./keeper-view";

/** The lost goes after which the answer arrow shows. */
export const LANTERN_ARROW_AFTER = 1;
/** The real one's shadow comes up from the light's edge to this far inside (px). */
export const TELL_IN = 28;

/** Once it is found: its copies melt, it wakes and takes a step (inkpurr-ending.ts). */
const ENDING_MS = 1400;

type Point = { x: number; y: number };

/** Whether the lantern lights them, at least `inside` px from its light's edge. */
const lights = (lantern: Point, p?: Point, inside = 0) =>
  !!p &&
  Math.hypot(p.x - lantern.x, p.y - lantern.y) <
    GLOOMSHADE.lightRadius - inside;

/** Its lantern on the ground burns out in seconds: that can't wait. */
const urgent = ({ story }: RaidState) =>
  story?.lantern && !story.lantern.hung && story.lantern.held === undefined
    ? t("story.keeper.light.fetch")
    : undefined;

function cue({ raid, players }: Snapshot, myId: string) {
  const lantern = raid?.story?.lantern;
  if (!raid || !lantern) return undefined;
  if (lantern.hung) {
    const me = players.find((p) => p.id === myId);
    return me && standsIn(me, (x, y) => lights(lantern, { x, y }))
      ? t("story.keeper.light.stay")
      : t("story.keeper.light.back");
  }
  return lights(
    lantern,
    players.find((p) => p.id === raid.bossId),
    // Not before its shadow can be seen.
    TELL_IN / 2,
  )
    ? t("story.keeper.light.hang")
    : t("story.keeper.light.carry");
}

/** The floor is seen from above and in front: up and down are this much shorter. */
export const FLOOR = 0.84;
/** The real one's shadow: how long it falls, away from the light, and from where (px under it). */
export const SHADOW = { long: 205, feet: 16 } as const;

/** Which way the real one's shadow falls, on the floor and as it is seen. */
export function shadowFall(light: Point, real: Point) {
  const a = Math.atan2((real.y - light.y) / FLOOR, real.x - light.x);
  const x = Math.cos(a),
    y = Math.sin(a) * FLOOR;
  return { x, y };
}

/** Half a name plate with its title, in its own pixels; how far over its fighter it sits, on the court. */
const PLATE = { x: 46, y: 27, over: 68 };
/** Fades over the last of the way, from touching to clear. */
const apart = (dx: number, dy: number, halfX: number, halfY: number) =>
  smoothstep(0.95, 1.2, Math.max(Math.abs(dx) / halfX, Math.abs(dy) / halfY));

function plate(
  { raid, players }: Snapshot,
  _id: string,
  { fighter: ally, me, px }: PlateSpot,
) {
  if (!me) return undefined;
  const halfX = PLATE.x * px,
    halfY = PLATE.y * px;
  const clear = apart(ally.x - me.x, ally.y - me.y, 2 * halfX, 2 * halfY);
  const lantern = raid?.story?.lantern;
  const real = players.find((p) => p.id === raid?.bossId);
  if (!lantern || !real || !lights(lantern, real)) return clear;
  const fall = shadowFall(lantern, real);
  // The one with the shadow and the shadow itself, end to end.
  return Math.min(
    clear,
    ...[0, 0.5, 1].map((k) =>
      apart(
        ally.x - (real.x + fall.x * SHADOW.long * k),
        ally.y - PLATE.over - halfY - (real.y - 20 + fall.y * SHADOW.long * k),
        halfX + 50,
        halfY + 50,
      ),
    ),
  );
}

/** The real one curled up, over its feet (px), with a little room round it. */
const FACE = { half: 60, up: 96, down: 14 };

/**
 * Your own plate goes under your feet while the lantern hangs, and whenever
 * it would lie on the real one in the lantern's light: its sleeping face is
 * what you came to see.
 */
function plateBelow(
  { raid, players }: Snapshot,
  _id: string,
  { fighter, me, px }: PlateSpot,
) {
  const lantern = raid?.story?.lantern;
  if (me || !lantern) return false;
  if (lantern.hung) return true;
  const real = players.find((p) => p.id === raid.bossId);
  if (!real || !lights(lantern, real)) return false;
  const bottom = fighter.y - PLATE.over;
  return (
    Math.abs(fighter.x - real.x) < FACE.half + PLATE.x * px &&
    bottom > real.y - FACE.up &&
    bottom - 2 * PLATE.y * px < real.y + FACE.down
  );
}

export const INKPURR_VIEW: KeeperView = {
  holding: "story.keeper.hiding",
  cue,
  urgent,
  plate,
  plateBelow,
  ending: ENDING_MS,
  answer: ({ story }, from) => {
    const lantern = story?.lantern;
    if (!lantern || lantern.hung || lantern.held === from.id) return undefined;
    return (story.tries ?? 0) < LANTERN_ARROW_AFTER
      ? undefined
      : { x: lantern.x, y: lantern.y };
  },
};
