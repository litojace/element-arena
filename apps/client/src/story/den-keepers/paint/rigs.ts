/**
 * The seven Keepers' own battle rigs, behind one shape, for the script that
 * paints the small Keepers (scripts/keeper-paint, docs/den-keepers.md).
 * Each raid boss's rig answers a pose with named placements (which piece,
 * where, how turned) and its painter draws the pieces: this only turns
 * those seven answers into one list and one way to draw it, so a Keeper in
 * a den is the boss as the raid draws it, never a second drawing of it.
 *
 * Never loaded by the game (tests/unit/den-keepers-painted.test.ts).
 */
import type { RaidBossId } from "../../../../../../packages/shared/src/raid-roster";
import { buildAtlas as cragmuffAtlas } from "../../../boss-cragmuff-art";
import {
  cragmuffPlacements,
  cragmuffPose,
  type CragmuffPose,
} from "../../../boss-cragmuff";
import {
  paintPieceFull,
  tidelotlIdle,
  tidelotlPieces,
  tidelotlPlacements,
  type LotlPose,
} from "../../../boss-tidelotl";
import {
  inkPlacements,
  inkPose,
  paintInkAtlas,
  type InkPose,
} from "../../../boss-inkpurr";
import { buildAtlas as snoozakuAtlas } from "../../../boss-snoozaku-art";
import {
  snoozakuPlacements,
  snoozakuPose,
  type SnoozakuPose,
} from "../../../boss-snoozaku";
import {
  prismellPlacements,
  prismellPose,
  prismellRestCue,
  type PrismellPose,
} from "../../../boss-prismell";
import { paintPrismellPieces } from "../../../boss-prismell-paint";
import {
  lumiwickPieces,
  paintLumiwickPiece,
} from "../../../boss-lumiwick-paint";
import {
  lumiwickPlacements,
  lumiwickPose,
  type LumiPose,
} from "../../../boss-lumiwick";
import {
  packTwinPieces,
  paintTwinPieces,
  twinIdle,
  twinPlacements,
  type TwinPose,
} from "../../../boss-vector-twins";

/** One piece of a posed boss, back to front (rig px round its floor point). */
export interface RigPiece {
  /** The rig's own name for the part ("head", "tail", "eyes"…). */
  key: string;
  piece: string;
  x: number;
  y: number;
  rot: number;
  sx: number;
  sy: number;
  alpha: number;
  glow?: boolean;
}
/** A painted piece: where it lies on its canvas, its px per rig px and its pivot (in its own px). */
interface Frame {
  canvas: CanvasImageSource;
  x: number;
  y: number;
  w: number;
  h: number;
  q: number;
  ox: number;
  oy: number;
}
export interface KeeperRig<Pose> {
  /** The pose at rest, for a drawing to change. */
  rest(): Pose;
  /** Walking, `stride` (radians) of a round of its legs along. */
  walk?(stride: number): Pose;
  /** Every piece of a pose at a facing (0 to the viewer, 1 turned, 2 side on). */
  pieces(pose: Pose, facing: number): RigPiece[];
  frame(piece: string): Frame | undefined;
}

const once = <T>(make: () => T) => {
  let made: T | undefined;
  return () => (made ??= make());
};

/** Cragmuff's and Snoozaku's atlases share a shape: one page, pivots in rig px. */
type PageAtlas = {
  pages: HTMLCanvasElement[];
  pieces: Record<
    string,
    {
      sx: number;
      sy: number;
      w: number;
      h: number;
      q: number;
      ox: number;
      oy: number;
    } | null
  >;
};
const fromPage = (atlas: () => PageAtlas) => (piece: string) => {
  const a = atlas(),
    p = a.pieces[piece];
  return p
    ? {
        canvas: a.pages[0],
        x: p.sx,
        y: p.sy,
        w: p.w,
        h: p.h,
        q: p.q,
        ox: p.ox * p.q,
        oy: p.oy * p.q,
      }
    : undefined;
};

/** Fast enough for a rig's whole step, slow enough for a walk. */
const WALKING = 60;
const cragmuffAt = (stride: number, speed: number) =>
  cragmuffPose({
    time: 0,
    breath: 0,
    phase: 1,
    reduced: !speed,
    charge: 0,
    charging: false,
    slam: 0,
    impact: 0,
    debris: 0,
    transform: 0,
    crash: 0,
    windup: 0,
    castAge: 99,
    stagger: false,
    exposed: false,
    dazed: false,
    hurt: 0,
    dead: false,
    deathAge: 0,
    stride,
    speed,
  });
const cragmuff: KeeperRig<CragmuffPose> = {
  rest: () => cragmuffAt(0, 0),
  walk: (stride) => cragmuffAt(stride, WALKING),
  pieces: (pose, facing) => cragmuffPlacements(pose, facing, 1, 0, true).images,
  frame: fromPage(once(() => cragmuffAtlas(1.5) as unknown as PageAtlas)),
};

const snoozakuAt = (stride: number, speed: number) =>
  snoozakuPose({
    time: 0,
    phase: 1,
    reduced: !speed,
    windup: 0,
    castAge: 99,
    roarAge: 99,
    nightmareAge: 99,
    exposed: false,
    stagger: false,
    hurt: 0,
    dead: false,
    deadAge: 0,
    stride,
    speed,
  });
const snoozaku: KeeperRig<SnoozakuPose> = {
  rest: () => snoozakuAt(0, 0),
  walk: (stride) => snoozakuAt(stride, WALKING),
  pieces: (pose, facing) => snoozakuPlacements(pose, facing, 1, 0, true).images,
  frame: fromPage(once(() => snoozakuAtlas(1.5) as unknown as PageAtlas)),
};

const tidelotl: KeeperRig<LotlPose> = {
  rest: () => tidelotlIdle(0, true),
  pieces: (pose, facing) =>
    tidelotlPlacements(pose, facing, 1, false).placements,
  frame: (() => {
    const specs = once(
      () => new Map(tidelotlPieces().map((p) => [p.name, p] as const)),
    );
    const kept = new Map<string, Frame | undefined>();
    return (piece: string) => {
      if (!kept.has(piece)) {
        const spec = specs().get(piece);
        const made = spec && paintPieceFull(spec, 1);
        kept.set(
          piece,
          made
            ? {
                canvas: made.canvas,
                x: 0,
                y: 0,
                w: made.canvas.width,
                h: made.canvas.height,
                q: made.q,
                ox: made.ox,
                oy: made.oy,
              }
            : undefined,
        );
      }
      return kept.get(piece);
    };
  })(),
};

const inkpurr: KeeperRig<InkPose> = {
  rest: () =>
    inkPose({
      clock: 0,
      phase: 1,
      reduced: true,
      windup: 0,
      castAge: 99,
      stagger: false,
      exposed: false,
      hurt: 0,
      dead: false,
      deadAge: 0,
      roarAge: 99,
      flicker: false,
    }),
  pieces: (pose, facing) =>
    [
      ...inkPlacements(pose, { facing, phase: 1, clock: 0, cheap: true })
        .placements,
    ].sort((a, b) => a.z - b.z),
  frame: (() => {
    const atlas = once(paintInkAtlas);
    return (piece: string) => {
      const a = atlas(),
        f = a.frames[piece];
      return f
        ? { ...f, canvas: a.canvas, ox: f.ox * f.q, oy: f.oy * f.q }
        : undefined;
    };
  })(),
};

const prismell: KeeperRig<PrismellPose> = {
  rest: () => prismellPose(prismellRestCue()),
  pieces: (pose, facing) => {
    const placed = prismellPlacements(pose, facing, 1);
    return [...placed.images, ...placed.glows];
  },
  frame: (() => {
    const kept = new Map<string, Frame | undefined>();
    return (piece: string) => {
      if (!kept.has(piece)) {
        const f = paintPrismellPieces([piece], 1.6)[piece] as
          (Frame & { canvas: HTMLCanvasElement }) | undefined;
        kept.set(piece, f && { ...f, ox: f.ox * f.q, oy: f.oy * f.q });
      }
      return kept.get(piece);
    };
  })(),
};

const lumiwick: KeeperRig<LumiPose> = {
  rest: () =>
    lumiwickPose({
      clock: 1.3,
      phase: 1,
      reduced: true,
      flight: 1,
      windup: 0,
      castAge: 99,
      exposed: false,
      groundAge: 3,
      takeoffAge: 99,
      stagger: false,
      hurt: 0,
      dead: false,
      deadAge: 0,
      roarAge: 99,
    }),
  pieces: (pose, facing) =>
    lumiwickPlacements(pose, facing).placements.map((p) => ({
      ...p,
      glow: p.add,
    })),
  frame: (() => {
    const specs = once(
      () => new Map(lumiwickPieces().map((p) => [p.name, p] as const)),
    );
    const kept = new Map<string, Frame | undefined>();
    return (piece: string) => {
      if (!kept.has(piece)) {
        const spec = specs().get(piece);
        const made = spec && paintLumiwickPiece(spec, 1.5, true);
        kept.set(
          piece,
          made && {
            canvas: made.canvas,
            x: 0,
            y: 0,
            w: made.canvas.width,
            h: made.canvas.height,
            q: made.q,
            ox: made.ox,
            oy: made.oy,
          },
        );
      }
      return kept.get(piece);
    };
  })(),
};

/** One of the Storm Twins: 0 Fizz, 1 Crackle. */
export const TWIN_K = 2;
const twin = (which: 0 | 1): KeeperRig<TwinPose> => ({
  rest: () => twinIdle(which, 1.3, 1, true),
  pieces: (pose, facing) =>
    twinPlacements(pose, (facing * Math.PI) / 4, which).placements,
  frame: twinFrame,
});
const twinSheet = once(() => {
  const packed = packTwinPieces(1, TWIN_K);
  const canvas = document.createElement("canvas");
  canvas.width = packed.width;
  canvas.height = Math.max(1, packed.height);
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("keeper paint: no canvas for the Storm Twins");
  paintTwinPieces(ctx, packed.spots, TWIN_K);
  return { canvas, at: new Map(packed.spots.map((s) => [s.piece.name, s])) };
});
function twinFrame(piece: string): Frame | undefined {
  const { canvas, at } = twinSheet(),
    s = at.get(piece);
  if (!s) return undefined;
  const w = s.piece.w * TWIN_K,
    h = s.piece.h * TWIN_K;
  return {
    canvas,
    x: s.x + 1,
    y: s.y + 1,
    w,
    h,
    q: TWIN_K,
    ox: s.piece.ox * w,
    oy: s.piece.oy * h,
  };
}

export const RIGS = {
  cragmuff,
  tidelotl,
  inkpurr,
  snoozaku,
  prismell,
  lumiwick,
  fizz: twin(0),
  crackle: twin(1),
};
/** Which rigs a Keeper is drawn from. */
export const KEEPER_RIGS: Record<RaidBossId, (keyof typeof RIGS)[]> = {
  grumblecrag: ["cragmuff"],
  tidewyrm: ["tidelotl"],
  gloomshade: ["inkpurr"],
  somnara: ["snoozaku"],
  prismatail: ["prismell"],
  emberwing: ["lumiwick"],
  "storm-twins": ["fizz", "crackle"],
};

/** Draw pieces with the rig's floor point at (x, y), `k` canvas px a rig px. */
export function drawPieces(
  ctx: CanvasRenderingContext2D,
  rig: Pick<KeeperRig<never>, "frame">,
  pieces: readonly RigPiece[],
  x: number,
  y: number,
  k: number,
) {
  for (const p of pieces) {
    const f = rig.frame(p.piece);
    if (!f) throw new Error(`keeper paint: no piece ${p.piece} (${p.key})`);
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, p.alpha));
    if (p.glow) ctx.globalCompositeOperation = "lighter";
    ctx.translate(x + p.x * k, y + p.y * k);
    ctx.rotate(p.rot);
    ctx.scale((p.sx * k) / f.q, (p.sy * k) / f.q);
    ctx.drawImage(f.canvas, f.x, f.y, f.w, f.h, -f.ox, -f.oy, f.w, f.h);
    ctx.restore();
  }
}
