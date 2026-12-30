/**
 * Where the film changes shots under a camera that stands still. The eye takes
 * no cut there, so nobody may change how they hold themselves from one frame to
 * the next (the owner, 30 Dec: a head that sat tilted was upright at once).
 */
import { cameraAt, type View } from "./engine/camera";
import { partAt, type Episode } from "./engine/episode";
import type { Stand } from "./engine/measure-stands";
import { FPS } from "./engine/scene";

/** Nearly the same lens: so many pixels aside, and so much nearer or further. */
const ASIDE_PX = 120,
  NEARER = 1.15;

function lensAt({ parts }: Episode, frame: number): View | undefined {
  const { index, local } = partAt(parts, frame / FPS),
    { camera } = parts[index].scene;
  return camera.length ? cameraAt(local, camera) : undefined;
}
function isSameLens(episode: Episode, frame: number) {
  const [a, b] = [lensAt(episode, frame - 1), lensAt(episode, frame)];
  if (!a || !b) return false;
  const nearer = Math.max(a.zoom / b.zoom, b.zoom / a.zoom),
    aside = Math.hypot(b.x - a.x, b.y - a.y) * b.zoom;
  return nearer < NEARER && aside < ASIDE_PX;
}
/** The first frame of each shot: `cuts`, where the picture is another one, and
 *  `seams`, where only the scene is. */
export function changesOf(episode: Episode) {
  const { script, parts } = episode,
    starts = parts.map(({ start }) => start),
    all = [...new Set([...(script.cuts ?? []), ...starts])]
      .map((at) => Math.round(at * FPS))
      .filter((frame) => frame > 0)
      .sort((a, b) => a - b);
  return {
    cuts: all.filter((frame) => !isSameLens(episode, frame)),
    seams: all.filter((frame) => isSameLens(episode, frame)),
  };
}
/** Pixels a unit just after a change of shots. */
export const zoomAt = (episode: Episode, frame: number) =>
  lensAt(episode, frame)?.zoom ?? 1;
/** So far aside at once, in pixels, the whole picture ticks. */
const TICKS = 0.5;
/** Does the whole picture jump over that seam? */
export function lensJumpAt(episode: Episode, frame: number): SeamJump[] {
  const [a, b] = [lensAt(episode, frame - 1), lensAt(episode, frame)];
  if (!a || !b) return [];
  const aside = Math.hypot(b.x - a.x, b.y - a.y) * b.zoom;
  return aside < TICKS
    ? []
    : [
        {
          name: "the whole picture",
          what: `${aside.toFixed(1)} px in one frame`,
        },
      ];
}

/** Frames looked at on each side of a seam. */
export const BESIDE = 4;
/** Further than this over the seam, in pixels or degrees, and so many times as
 *  far as in any frame beside it: a jump. */
const LIMITS = { far: 2, turned: 1 } as const,
  AS_FAR = 2.5;

export interface SeamJump {
  name: string;
  what: string;
}
const nameOf = ({ who, spot }: Stand) => `${who}'s ${spot}`;
/** What jumps over a seam: `before` and `after` are the frames on each side of
 *  it, in their order; `zoom` the pixels a unit. */
export function jumpsOver(
  before: readonly (readonly Stand[])[],
  after: readonly (readonly Stand[])[],
  zoom: number,
): SeamJump[] {
  const frames = [...before, ...after].map(
      (stands) => new Map(stands.map((it) => [nameOf(it), it])),
    ),
    seam = before.length,
    names = new Set([...frames[seam - 1].keys(), ...frames[seam].keys()]);
  return [...names].flatMap((name) => {
    const [a, b] = [frames[seam - 1].get(name), frames[seam].get(name)];
    if (!a || !b)
      return [
        { name, what: a ? "is gone after it" : "is not there before it" },
      ];
    if (a.facing !== b.facing)
      return [{ name, what: `faces ${a.facing}, then ${b.facing}` }];
    const steps = frames.slice(1).map((now, i) => {
      const [from, to] = [frames[i].get(name), now.get(name)];
      return from && to && from.facing === to.facing
        ? {
            far: Math.hypot(to.x - from.x, to.y - from.y) * zoom,
            turned: Math.abs((to.turn ?? 0) - (from.turn ?? 0)),
          }
        : { far: 0, turned: 0 };
    });
    return (["far", "turned"] as const).flatMap((kind) => {
      const over = steps[seam - 1][kind],
        beside = Math.max(
          ...steps.filter((_, i) => i !== seam - 1).map((it) => it[kind]),
        );
      if (over < LIMITS[kind] || over < AS_FAR * beside) return [];
      const unit = kind === "far" ? "px" : "degrees";
      return [
        {
          name,
          what: `${over.toFixed(1)} ${unit} in one frame, ${beside.toFixed(1)} beside it`,
        },
      ];
    });
  });
}
