/**
 * Where a stand-in waits out the Storm Twins' Link Beam: off its line, still
 * in reach of a twin. One jump is shorter than the beam burns, so a
 * close-range fighter that only jumped came down on it every time.
 */
import { RULES } from "../../../packages/shared/src/index.js";
import type { RaidState } from "../../../packages/shared/src/raid.js";
import {
  STORM_TWINS,
  stormBeamPoints,
  stormSegmentDistance,
} from "../../../packages/shared/src/raid-storm-twins.js";

type Point = { x: number; y: number };

/** From the beam's middle, where it all but touches a fighter's. */
const TOUCHES = STORM_TWINS.link.width + RULES.radius + 10;
/** The room a stand-in looks for (the twins drift, and the beam with them). */
const ROOM = TOUCHES + 18;
/** How many places round a twin are tried. */
const SPOTS = 24;
/** The farthest from a twin a ranged stand-in waits. */
const FARTHEST = 400;

/** The beam as it burns, or as it is drawn before it does. */
export function linkBeamLine(
  r: Pick<RaidState, "stormBeam" | "warnings">,
  posts: readonly Point[],
): readonly Point[] | undefined {
  if (r.stormBeam) return r.stormBeam.points;
  const w = r.warnings.find((q) => q.kind === "link-beam");
  return w && stormBeamPoints(w, { x: w.tx, y: w.ty }, w.beamPost, posts);
}

const clearOf = (line: readonly Point[], p: Point, room: number) =>
  line.slice(1).every((q, i) => stormSegmentDistance(p, line[i], q) > room);

/** Is a stand-in here on the beam? (Not asked without one.) */
export const beamDanger = (line: readonly Point[] | undefined) =>
  line && ((x: number, y: number) => !clearOf(line, { x, y }, TOUCHES));

/**
 * Where to wait while the beam is drawn or burns: where it stands if that is
 * off the beam within `reach` of a twin, else the nearest free spot that is.
 */
export function besideBeam(
  bot: Point,
  line: readonly Point[] | undefined,
  twins: readonly Point[],
  reach: number,
  free: (p: Point) => boolean,
): Point | undefined {
  if (!line) return undefined;
  const away = (p: Point, q: Point = bot) => Math.hypot(p.x - q.x, p.y - q.y);
  if (clearOf(line, bot, TOUCHES) && twins.some((t) => away(t) <= reach))
    return { x: bot.x, y: bot.y };
  const ring = Math.min(reach, FARTHEST) * 0.9;
  return twins
    .flatMap((t) =>
      Array.from({ length: SPOTS }, (_, i) => {
        const turn = (i / SPOTS) * Math.PI * 2;
        return {
          x: t.x + Math.cos(turn) * ring,
          y: t.y + Math.sin(turn) * ring,
        };
      }),
    )
    .filter((p) => clearOf(line, p, ROOM) && free(p))
    .sort((p, q) => away(p) - away(q))[0];
}
