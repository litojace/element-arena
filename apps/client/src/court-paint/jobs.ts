import { ARENAS, RULES, type CourtLayout, type Rect } from "@arena/shared";
import {
  COURT_APRON,
  COURT_BEYOND,
  STANDS,
  SURROUND_DENSITY,
  SURROUND_RECT,
  courtBlockFrame,
  isCourt,
  paintCourtApron,
  paintCourtBeyond,
  paintCourtBlock,
  courtFloorStages,
  paintCourtStands,
  courtSurroundStages,
  type CourtId,
} from "../arena-courts";
import { paintEveryStage } from "../courts/kit";
import {
  illustratedRaidFloorStages,
  isIllustratedRaidFloor,
} from "../raid-arena-art";
import {
  isSpireFloorId,
  isSpireSummitFloorId,
  paintSpireFloorId,
  spireSummitArt,
} from "../spire-court-rig";
import { WORLD, WORLD_DENSITY, raidWorldStages } from "../world-art";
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
  | { kind: "raid-world"; world: RaidWorldId };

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
    case "raid-world":
      return `raid-world-${job.world}`;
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
      return 1;
    case "surround":
      return SURROUND_DENSITY;
    case "raid-world":
      return WORLD_DENSITY;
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
    case "raid-world":
      return {
        width: Math.round(WORLD.width * d),
        height: Math.round(WORLD.height * d),
      };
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
    isSpireSummitFloorId(id)
  );
}

/** A raid's picture as a floor (a raid court, or the Spire's summit over one). */
export function isRaidArtwork(id: string) {
  return isIllustratedRaidFloor(id) || isSpireSummitFloorId(id);
}

/** Paint a job into a 2D context already sized by paintJobSize: all of it, now. */
export function paintJob(ctx: CanvasRenderingContext2D, job: PaintJob) {
  paintEveryStage(paintJobStages(ctx, job));
}

/**
 * The same picture, one stage per step (StagedPaint, courts/types.ts): a
 * staged court floor or surround, raid floor or raid world pauses between
 * its stages; every other picture is one step. The steps paint the one context in order, so the picture is the
 * same however many frames they are spread over.
 */
export function* paintJobStages(
  ctx: CanvasRenderingContext2D,
  job: PaintJob,
): Generator<void, void, undefined> {
  const d = paintJobDensity(job);
  if (job.kind === "raid-world") {
    ctx.setTransform(d, 0, 0, d, -WORLD.x * d, -WORLD.y * d);
    return yield* raidWorldStages(ctx, job.world, "all");
  }
  ctx.scale(d, d);
  switch (job.kind) {
    case "stands":
      return paintCourtStands(ctx, job.court);
    case "apron":
      return paintCourtApron(ctx, job.court);
    case "beyond":
      return paintCourtBeyond(ctx, job.court);
    case "surround":
      return yield* courtSurroundStages(ctx, job.court);
    case "floor":
      return yield* floorStages(ctx, job.id, job.layout);
    case "block":
      return paintCourtBlock(ctx, job.foot, job.index, job.court, job.shifting);
  }
}

function* floorStages(
  ctx: CanvasRenderingContext2D,
  id: string,
  layout: CourtLayout | undefined,
): Generator<void, void, undefined> {
  const court = courtOfFloor(id);
  if (court)
    return yield* courtFloorStages(ctx, court, layout ?? ARENAS[court]);
  if (isSpireFloorId(id)) return paintSpireFloorId(ctx, id);
  // The Spire's boss floor: its raid's court with the summit grade.
  const summit = isSpireSummitFloorId(id) ? spireSummitArt(id) : null;
  if (summit) {
    yield* illustratedRaidFloorStages(ctx, summit.picture);
    summit.grade(ctx);
    return;
  }
  if (isIllustratedRaidFloor(id))
    return yield* illustratedRaidFloorStages(ctx, id);
  throw new Error(`court-paint: no painter for floor "${id}"`);
}
