/**
 * Who faces, looks, reaches and goes which way, held to a table of what each
 * one means by it: everybody in a shot knows the same place. A delivery offered
 * away from its customer, or a paw that points from the oven at "the oven",
 * is right by itself and wrong in the room (the owner on episode 2's 17 to 19).
 * An episode gives its table (`MeantWay`) and what its frames stage.
 */
export type Side = "left" | "right";
export type Does = "faces" | "looks" | "reaches" | "goes";
export interface MeantWay {
  shot: string;
  who: string;
  does: Does;
  /** Somebody, a thing, or a place by its name. */
  toward: string;
  /** Which arm reaches. */
  arm?: "armL" | "armR";
  /** It goes backward on purpose: it faces what it backs away from. */
  backs?: true;
  /** Right as it is, though it is not toward that in the picture: why. */
  meant?: string;
}
/** Somebody in one frame. */
export interface Turned {
  who: string;
  facing: "down" | "up" | Side;
  gaze?: string;
  shut?: boolean;
  /** How far from hanging each arm's forearm is bent, in degrees. */
  arms: Readonly<Partial<Record<"armL" | "armR", number>>>;
}
export interface WaysFrame {
  /** The camera: only pictures through the same one are compared by sides. */
  camera: string;
  who: readonly Turned[];
  /** Where in the picture everybody, each thing and each named place is. */
  x: Readonly<Record<string, number>>;
  /** Where they would be had the camera stood still since the shot began. */
  stillX: Readonly<Record<string, number>>;
}
export interface WaysShot {
  shot: string;
  frames: readonly WaysFrame[];
}
export interface WayFound {
  shot: string;
  who: string;
  what: string;
}

/** Nearer than this to straight above or below it, no side is wrong. */
const BESIDE = 40,
  /** So far it must go to be going. */
  GONE = 30,
  /** A forearm bent less far than this hangs. */
  REACHES = 45;
/** So much of somebody's middle may be outside the picture, 1080 wide. */
const SEEN = [-120, 1200] as const;

const sideOf = (by: number, least: number): Side | undefined =>
  Math.abs(by) < least ? undefined : by < 0 ? "left" : "right";
const isSide = (v: string): v is Side => v === "left" || v === "right";
const gazeSide = ({ gaze = "", shut }: Turned): Side | undefined =>
  shut ? undefined : gaze.split("-").find(isSide);
/** `armL` is the picture's left from the front and from behind; from the side
 *  both go where it faces. */
function armSide({ facing, arms }: Turned, arm: "armL" | "armR") {
  if ((arms[arm] ?? 0) < REACHES) return undefined;
  return isSide(facing) ? facing : arm === "armL" ? "left" : "right";
}
const inPicture = (frame: WaysFrame, who: string) =>
  frame.x[who] > SEEN[0] && frame.x[who] < SEEN[1];

/** Which way it does that in this frame, if it does. */
function drawnWay(
  way: Pick<MeantWay, "does" | "who" | "arm">,
  frame: WaysFrame,
  first: WaysFrame,
): Side | undefined {
  const it = frame.who.find(({ who }) => who === way.who);
  if (way.does === "goes")
    return sideOf(
      (frame.stillX[way.who] ?? NaN) - (first.stillX[way.who] ?? NaN),
      GONE,
    );
  if (!it) return undefined;
  if (way.does === "faces") return isSide(it.facing) ? it.facing : undefined;
  if (way.does === "looks") return gazeSide(it);
  return way.arm && armSide(it, way.arm);
}
/** (Who goes somewhere may pass it at the end: from where it set out.) */
function towardSide(way: MeantWay, frame: WaysFrame, first: WaysFrame) {
  const { x } = way.does === "goes" ? first : frame;
  return sideOf((x[way.toward] ?? NaN) - (x[way.who] ?? NaN), BESIDE);
}

/** Each row of the table: is it ever drawn, and toward what it says? */
function rowWrong(
  rows: readonly MeantWay[],
  way: MeantWay,
  { frames }: WaysShot,
): string | undefined {
  const named = `${way.does} ${way.arm ? `(${way.arm}) ` : ""}toward ${way.toward}`;
  if (!frames.some(({ x }) => way.toward in x))
    return `${named}: there is no such thing or place`;
  const drawn = frames.flatMap((frame) => {
    const side = inPicture(frame, way.who)
      ? drawnWay(way, frame, frames[0])
      : undefined;
    return side ? [{ side, to: towardSide(way, frame, frames[0]) }] : [];
  });
  if (!drawn.length) return `${named}: no frame shows it`;
  // (With more rows of the kind, and for a paw that comes up and goes down,
  // each needs its moment; else every frame.)
  const alone =
    way.does !== "reaches" &&
    rows.filter(
      (it) =>
        it.shot === way.shot &&
        it.who === way.who &&
        it.does === way.does &&
        it.arm === way.arm,
    ).length === 1;
  const fits = ({ side, to }: (typeof drawn)[number]) => !to || side === to;
  if (alone ? drawn.every(fits) : drawn.some(fits)) return undefined;
  const { side, to } = drawn.find((it) => !fits(it))!;
  return `${named}: it is to the ${to}, drawn to the ${side}`;
}
/** Somebody turned to a side of whom the table says nothing. */
const unsaid = (
  rows: readonly MeantWay[],
  { shot, frames }: WaysShot,
): WayFound[] => {
  const found = new Map<string, WayFound>();
  for (const frame of frames)
    for (const { who } of frame.who)
      for (const does of ["faces", "looks"] as const) {
        const side = inPicture(frame, who)
          ? drawnWay({ who, does }, frame, frames[0])
          : undefined;
        const said = rows.some(
          (it) => it.shot === shot && it.who === who && it.does === does,
        );
        if (side && !said)
          found.set(`${who} ${does} ${side}`, {
            ...{ shot, who },
            what: `${does} to the ${side}: toward what? The table has no word`,
          });
      }
  return [...found.values()];
};
/** Who goes one way and is drawn facing the other. */
const goesBackward = (
  rows: readonly MeantWay[],
  { shot, frames }: WaysShot,
): WayFound[] => {
  const found = new Map<string, WayFound>();
  frames.slice(1).forEach((frame, i) => {
    for (const { who } of frame.who) {
      const meant = rows.some(
          (it) => it.shot === shot && it.who === who && it.backs,
        ),
        step = sideOf(
          (frame.stillX[who] ?? NaN) - (frames[i].stillX[who] ?? NaN),
          GONE / 2,
        ),
        faces = drawnWay({ who, does: "faces" }, frame, frames[0]);
      if (step && faces && faces !== step && !meant && inPicture(frame, who))
        found.set(who, {
          ...{ shot, who },
          what: `faces to the ${faces} and goes to the ${step}`,
        });
    }
  });
  return [...found.values()];
};
/** Two that stand one way round before a cut and the other way after it. */
function sidesChanged(before: WaysShot, after: WaysShot): WayFound[] {
  const from = before.frames.at(-1),
    to = after.frames[0];
  if (!from || !to || from.camera !== to.camera) return [];
  const both = from.who
    .map(({ who }) => who)
    .filter((who) => inPicture(from, who) && to.x[who] && inPicture(to, who));
  return both.flatMap((one, i) =>
    both.slice(i + 1).flatMap((other) => {
      const was = sideOf(from.x[other] - from.x[one], BESIDE),
        is = sideOf(to.x[other] - to.x[one], BESIDE);
      return was && is && was !== is
        ? [
            {
              shot: after.shot,
              who: `${one} and ${other}`,
              what: `change sides over the cut from ${before.shot}`,
            },
          ]
        : [];
    }),
  );
}
/** `later`: the shots before which so much time has gone by that everybody has
 *  moved, each with why. */
export function wrongWays(
  rows: readonly MeantWay[],
  shots: readonly WaysShot[],
  later: Readonly<Record<string, string>> = {},
): WayFound[] {
  return shots.flatMap((it, i) => [
    ...rows
      .filter(({ shot, meant }) => shot === it.shot && !meant)
      .flatMap((way) => {
        const what = rowWrong(rows, way, it);
        return what ? [{ shot: it.shot, who: way.who, what }] : [];
      }),
    ...unsaid(rows, it),
    ...goesBackward(rows, it),
    ...(i && !(it.shot in later) ? sidesChanged(shots[i - 1], it) : []),
  ]);
}
