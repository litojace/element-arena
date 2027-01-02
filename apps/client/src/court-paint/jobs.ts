import {
  ARENAS,
  RULES,
  type ArenaId,
  type CourtLayout,
  type Rect,
} from "@arena/shared";
import {
  COURT_APRON,
  COURT_BEYOND,
  STANDS,
  SURROUND_DENSITY,
  SURROUND_RECT,
  courtBlockFrame,
  isCourt,
  paintedFrom,
  paintCourtApron,
  paintCourtBeyond,
  paintCourtBlock,
  prepareCourtFloor,
  prepareCourtSurround,
  paintCourtStands,
  type CourtId,
} from "../arena-courts";
import { finish } from "../courts/kit";
import { paintSheet, sheetSize } from "../courts/modeled-pieces";
import {
  raidPaintedFrom,
  raidSheet,
  raidSheetJobs,
  type RaidSheetJob,
} from "../courts/modeled-raid";
import {
  spirePaintedFrom,
  spireSheet,
  spireSheetJobs,
  type SpireSheetJob,
} from "../courts/modeled-spire";
import type { Prepare } from "../courts/types";
import { COURT_ART } from "../courts";
import {
  swellFrameAt,
  waterPictureSize,
  type CourtWater,
} from "../courts/court-water";
import {
  CRISP_RAIDS,
  crispPieces,
  type CrispPiece,
} from "../courts/raid-crisp";
import {
  isIllustratedRaidFloor,
  paintIllustratedRaidFloor,
  paintIllustratedRaidWorld,
  raidWorldEdge,
  raidWorldRect,
} from "../raid-arena-art";
import {
  hasSpireSummitArena,
  isSpireFloorId,
  isSpireSummitFloorId,
  paintSpireFloorId,
  spireFloorId,
  spireSummitArt,
  spireSummitFloorOf,
  type SpireCourtView,
} from "../spire-court-rig";
import { drawCourtPicture } from "../story/court/court-pictures";
import {
  STORY_COURTS,
  storyCourtOfFloor,
  type StoryCourtId,
} from "../story/court/story-courts";
import { WORLD, WORLD_DENSITY } from "../world-art";
import type { RaidWorldId } from "../world-art";

/**
 * One baked picture of a match's ground (docs/match-preload.md, "The
 * court is painted across frames"): a court's floor and the pieces round
 * it, a raid's or the Spire's floor, a raid's world, a court's block. One
 * picture is painted a frame (ground-textures.ts).
 */
export type PaintJob =
  | {
      kind: "floor";
      /** The floor's id as floorTexture names it (`court-<layout>`, `spire-z1`, ...). */
      id: string;
      /** A court's layout (court floors only). */
      layout?: CourtLayout;
      bake: number;
    }
  | { kind: "stands" | "apron"; court: CourtId; bake: number }
  | { kind: "beyond" | "surround"; court: CourtId }
  | {
      kind: "block";
      court: CourtId;
      /** The court's layout key (courtLayoutKey): one set of blocks per layout. */
      layoutKey: string;
      index: number;
      /** The block's solid footprint, world px. */
      foot: Rect;
      shifting: boolean;
      bake: number;
    }
  | {
      kind: "water";
      /** The court's layout key: its ponds are the layout's own. */
      layoutKey: string;
      water: CourtWater;
    }
  | { kind: "raid-world"; world: RaidWorldId }
  /** A Spire zone modeled in Blender: its stones, their shade, its sky. */
  | SpireSheetJob
  /** A raid arena's modeled pillars, or their shade. */
  | RaidSheetJob
  /** Round a story court: a painted picture (story/court/). */
  | { kind: "story-world"; court: StoryCourtId };
/** The painted world round a court, out to WORLD's edges. */
export type WorldJob = Extract<
  PaintJob,
  { kind: "raid-world" | "story-world" }
>;
/** The ground a match shows (arena-scene.ts showArena). */
export interface ShownGround {
  arena: ArenaId;
  raid: boolean;
  /** A raid fought on a duel court (the Coliseum). */
  courtRaid: boolean;
  /** A duel court's layout key; "" in a raid and where there is no court. */
  laid: string;
  /** On the Spire, or in a story room built like it. */
  spire: boolean;
  /** The Spire's or the story's own court, where the room has one. */
  spireCourt?: SpireCourtView;
}
/** The floor it stands on (floorTexture's id). */
export function floorIdOf(on: ShownGround): string {
  const { arena, courtRaid, laid, spireCourt } = on;
  if (spireCourt) return spireFloorId(spireCourt);
  if (on.spire && (courtRaid || hasSpireSummitArena(arena)))
    return spireSummitFloorOf(arena);
  if (courtRaid) return "raid-coliseum";
  return laid ? `court-${laid}` : arena;
}
/** The world round it: a story court's own, a raid's, or none (the Spire
 *  keeps its sky). */
export function worldRound(on: ShownGround): WorldJob | undefined {
  const { arena, spireCourt } = on;
  if (spireCourt?.look) return { kind: "story-world", court: spireCourt.look };
  if (!on.raid || on.spire) return undefined;
  if (on.courtRaid) return { kind: "raid-world", world: "raid-coliseum" };
  return isIllustratedRaidFloor(arena)
    ? { kind: "raid-world", world: arena }
    : undefined;
}
/** Its modeled cover that comes and goes, piece by piece. A boss floor of the
 * climb keeps its raid's court under the zone's sky. */
export const sheetJobs = (
  on: ShownGround,
  spire?: SpireCourtView,
): (SpireSheetJob | RaidSheetJob)[] => [
  ...spireSheetJobs(spire),
  ...(on.courtRaid ? raidSheetJobs("raid-coliseum") : []),
];
const sheetOf = (job: SpireSheetJob | RaidSheetJob) =>
  job.kind === "spire-sheet" ? spireSheet(job) : raidSheet(job);

/** The raid arena a floor is a picture of, a summit's under its grade. */
const raidUnder = (floor: string) =>
  isIllustratedRaidFloor(floor)
    ? floor
    : isSpireSummitFloorId(floor)
      ? spireSummitArt(floor)?.picture
      : undefined;
/** The pictures the battle's ground is painted from, where its court, its
 * Spire zone or its raid arena is modeled in Blender (GroundTextures.ready):
 * all of them, on a boss floor. */
export function groundFrom(on: ShownGround, spire?: SpireCourtView) {
  const arena = raidUnder(floorIdOf(on));
  const all = [
    paintedFrom(on.laid && isCourt(on.arena) ? on.arena : undefined, "battle"),
    spirePaintedFrom(spire, "battle"),
    arena &&
      raidPaintedFrom(
        arena,
        { world: !!worldRound(on), pillars: on.courtRaid },
        "battle",
      ),
  ].filter((from) => !!from);
  if (!all.length) return undefined;
  return {
    // Every one is asked for at once, whichever is here first.
    here: () => all.map((from) => from.here()).every(Boolean),
    drop: () => all.forEach((from) => from.drop()),
  };
}
/** The colour a world ends in: the camera's background past it. */
export const worldEdge = (job: WorldJob) =>
  job.kind === "raid-world"
    ? raidWorldEdge(job.world)
    : STORY_COURTS[job.court].edge;
/** How far a world is painted (world px). */
export const worldRect = (job: WorldJob): Rect =>
  job.kind === "raid-world"
    ? raidWorldRect(job.world)
    : { x: WORLD.x, y: WORLD.y, w: WORLD.width, h: WORLD.height };

/** The crisp strips in a world's picture, and where each shows. */
export const worldCrisp = (job: WorldJob): CrispPiece[] =>
  job.kind === "raid-world" && CRISP_RAIDS.has(job.world) ? crispPieces() : [];

/** A court's moving water, painted once per layout (courts/court-water.ts);
 * undefined for a court without any. */
export function waterJob(
  court: CourtId,
  layoutKey: string,
  layout: CourtLayout,
): Extract<PaintJob, { kind: "water" }> | undefined {
  const water = COURT_ART[court].water?.(layout);
  return water && { kind: "water", layoutKey, water };
}

/** The texture a job's picture is added as (the keys arena-scene.ts has always used). */
export function paintJobKey(job: PaintJob) {
  switch (job.kind) {
    case "floor":
      return `arena-floor-${job.id}`;
    case "stands":
      return `court-stands-${job.court}`;
    case "apron":
      return `court-apron-${job.court}`;
    case "beyond":
      return `court-beyond-${job.court}`;
    case "surround":
      return `court-surround-${job.court}`;
    case "water":
      return `court-water-${job.layoutKey}`;
    case "raid-world":
      return `raid-world-${job.world}`;
    case "spire-sheet":
    case "raid-sheet":
      return sheetOf(job).key;
    case "story-world":
      return `story-world-${job.court}`;
    case "block":
      return `court-block-${job.layoutKey}-${job.index}`;
  }
}

/** Canvas pixels per world px of a job's picture. */
export function paintJobDensity(job: PaintJob) {
  switch (job.kind) {
    case "floor":
    case "stands":
    case "apron":
    case "block":
      return job.bake;
    case "beyond":
    case "water":
      return 1;
    case "surround":
      return SURROUND_DENSITY;
    case "raid-world":
      return WORLD_DENSITY;
    case "spire-sheet":
    case "raid-sheet":
      return sheetOf(job).k;
    case "story-world":
      return STORY_COURTS[job.court].worldDensity;
  }
}

/** A job's canvas size in pixels. */
export function paintJobSize(job: PaintJob) {
  const d = paintJobDensity(job);
  switch (job.kind) {
    case "floor":
      return { width: RULES.width * d, height: RULES.height * d };
    case "stands":
      return { width: RULES.width * d, height: STANDS * d };
    case "apron":
      return { width: RULES.width * d, height: COURT_APRON * d };
    case "beyond":
      return { width: RULES.width, height: COURT_BEYOND };
    case "surround":
      return {
        width: Math.ceil(SURROUND_RECT.w * d),
        height: Math.ceil(SURROUND_RECT.h * d),
      };
    case "water":
      return waterPictureSize(job.water);
    case "spire-sheet":
    case "raid-sheet":
      return sheetSize(sheetOf(job));
    case "raid-world":
    case "story-world": {
      const { w, h } = worldRect(job);
      return { width: Math.round(w * d), height: Math.round(h * d) };
    }
    case "block": {
      const frame = courtBlockFrame(job.foot);
      return { width: Math.ceil(frame.w * d), height: Math.ceil(frame.h * d) };
    }
  }
}

/** The court a floor id paints (`court-<layout key>`), or "" for any other floor. */
export function courtOfFloor(id: string): CourtId | "" {
  const court = id.startsWith("court-") ? id.slice(6).split("~")[0] : "";
  return isCourt(court) ? court : "";
}

/**
 * Can this floor be painted here (a court, a Spire floor, a raid's or a
 * summit's picture)? Any other id is an old Graphics floor, which only the
 * scene can bake.
 */
export function isPaintedFloor(id: string) {
  return (
    !!courtOfFloor(id) ||
    isSpireFloorId(id) ||
    isIllustratedRaidFloor(id) ||
    isSpireSummitFloorId(id) ||
    !!storyCourtOfFloor(id)
  );
}

/** A raid's picture as a floor (a raid court, or the Spire's summit over one). */
export function isRaidArtwork(id: string) {
  return isIllustratedRaidFloor(id) || isSpireSummitFloorId(id);
}

/** Paint a job into a 2D context already sized by paintJobSize: all of it, now. */
export function paintJob(ctx: CanvasRenderingContext2D, job: PaintJob) {
  finish(paintJobStages(ctx, job));
}

/**
 * The same picture over frames: its pure work a part a step (Prepare,
 * courts/types.ts), then, in the last step, every canvas call in the order
 * painting it in one go makes them. Only a court's big floor or surround
 * has parts; every other picture is one step.
 */
export function* paintJobStages(
  ctx: CanvasRenderingContext2D,
  job: PaintJob,
): Generator<void, void, undefined> {
  const draw = yield* prepareJob(job);
  const d = paintJobDensity(job);
  if (job.kind === "raid-world" || job.kind === "story-world") {
    const { x, y } = worldRect(job);
    ctx.setTransform(d, 0, 0, d, -x * d, -y * d);
  }
  // A sheet sets each piece at its own place and scale (paintSpireAtlas).
  else if (job.kind !== "spire-sheet" && job.kind !== "raid-sheet")
    ctx.scale(d, d);
  draw(ctx);
}

/** A job's pure work over frames, then its drawing (Prepare). */
function* prepareJob(job: PaintJob): Prepare {
  switch (job.kind) {
    case "raid-world":
      return (c) => paintIllustratedRaidWorld(c, job.world);
    case "spire-sheet":
    case "raid-sheet":
      return (c) => paintSheet(c, sheetOf(job));
    case "story-world": {
      const { world, edge } = STORY_COURTS[job.court];
      const all = worldRect(job);
      return (c) => drawCourtPicture(c, world, all, edge);
    }
    case "stands":
      return (c) => paintCourtStands(c, job.court);
    case "apron":
      return (c) => paintCourtApron(c, job.court);
    case "beyond":
      return (c) => paintCourtBeyond(c, job.court);
    case "surround":
      return yield* prepareCourtSurround(job.court);
    case "water":
      return (c) => paintWater(c, job.water);
    case "floor": {
      const court = courtOfFloor(job.id);
      if (court)
        return yield* prepareCourtFloor(court, job.layout ?? ARENAS[court]);
      return (c) => paintFloor(c, job.id);
    }
    case "block":
      return (c) =>
        paintCourtBlock(c, job.foot, job.index, job.court, job.shifting);
  }
}

/** Every frame of a court's moving water, each in its own place. */
function paintWater(c: CanvasRenderingContext2D, water: CourtWater) {
  for (let i = 0; i < water.frames; i++) {
    const { x, y } = swellFrameAt(water, i);
    c.save();
    c.translate(x, y);
    water.paint(c, i);
    c.restore();
  }
}

/** Any floor but a court's (prepareCourtFloor). */
function paintFloor(ctx: CanvasRenderingContext2D, id: string) {
  if (isSpireFloorId(id)) return paintSpireFloorId(ctx, id);
  const story = storyCourtOfFloor(id);
  if (story) {
    const { floor, ground } = STORY_COURTS[story];
    const court = { x: 0, y: 0, w: RULES.width, h: RULES.height };
    return drawCourtPicture(ctx, floor, court, ground);
  }
  // The Spire's boss floor: its raid's court with the summit grade.
  const summit = isSpireSummitFloorId(id) ? spireSummitArt(id) : null;
  if (summit) {
    paintIllustratedRaidFloor(ctx, summit.picture);
    summit.grade(ctx);
    return;
  }
  if (isIllustratedRaidFloor(id)) return paintIllustratedRaidFloor(ctx, id);
  throw new Error(`court-paint: no painter for floor "${id}"`);
}
