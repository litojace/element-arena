import { WORLD_ART } from "../../../../packages/shared/src/world-art";
import {
  drawMotif,
  EPIC_SIGNATURES,
  signatureFrame,
} from "./epic-signature-fx";
import { legendMoments } from "./legend-moments";
import { ownScene } from "./own-scene";
import { isMythicArt, SKIN_ART } from "./skin-art";
import type { FxContext } from "./skin-fx";
import {
  drawShed,
  kept,
  NONE,
  shedUntil,
  stillPiece,
  type PieceSlot,
  type Shed,
  type StillPiece,
  type StillView,
  type StillWearer,
} from "./still-piece";

/**
 * What a skin brings as its fighter arrives or wins, as one still moment of
 * its own drawing, for Reduce motion: its own scene, unless the fighter wears
 * an Entrance or a Victory (`worn`), which is the scene then (own-scene.ts); or
 * a Legendary's landing (legend-moments/), round its feet beside either. In the
 * Plaza's `crowd` the scene stays out, worn or not.
 */
export function stillSkinPiece(
  slot: PieceSlot,
  skin?: string | null,
  worn?: string | null,
  crowd = false,
): StillPiece | undefined {
  if (!skin) return undefined;
  const own = crowd ? undefined : ownScene(slot, skin, worn);
  if (own)
    return kept(`skin-${slot}:${skin}`, () => ({
      lift: 0,
      ...(isMythicArt(SKIN_ART[skin]) && { behindHalo: true }),
      ...(own.overPlate && { overPlate: true as const }),
      draw: (under, front, { flat = WORLD_ART.groundY, plain = false }) =>
        own.draw(under, front, own.still, flat, plain),
    }));
  if (slot === "victory") return undefined;
  return legendMoments(skin) && EPIC_SIGNATURES[skin]
    ? kept(`skin-landing:${skin}`, () => stillLanding(skin))
    : undefined;
}

/**
 * All a fighter shows as it arrives or wins, back to front: what its skin
 * brings beside the Entrance or Victory `id` it wears, then that.
 */
export const playedPieces = (
  slot: PieceSlot,
  skin?: string | null,
  id?: string | null,
  crowd = false,
): StillPiece[] =>
  [
    stillSkinPiece(slot, skin, id, crowd),
    id ? stillPiece(slot, id) : undefined,
  ].filter((piece) => !!piece);

/** The motifs' clock where each is drawn whole (as in still-skin.ts). */
const MOTIF_AT_MS = 79_800;
/** A fighter of the usual size, where the caller gives none. */
const USUAL: StillWearer = { standing: 64, headX: 0, angle: Math.PI / 2 };

/** One step of a landing round the origin at scale 1, `t` seconds in. */
const landingStep = (
  layers: Pick<FxContext, "g" | "under">,
  t: number,
  dt: number,
  { flat, plain, wearer = USUAL }: StillView,
  emit: FxContext["emit"] = () => {},
): FxContext => ({
  ...layers,
  emit,
  chance: (rate, d) => Math.random() < rate * d,
  x: 0,
  y: 0,
  headX: wearer.headX,
  headY: WORLD_ART.fighterFeet - wearer.standing,
  standing: wearer.standing,
  sc: 1,
  now: MOTIF_AT_MS + t * 1000,
  dt,
  angle: wearer.angle,
  flat,
  plain,
  ambient: !plain,
  moving: false,
  dashing: false,
  hurt: false,
  defeated: false,
  greeting: t === 0,
  celebrating: false,
  knockedOut: false,
  ultimate: false,
});

function stillLanding(skin: string): StillPiece {
  const sig = EPIC_SIGNATURES[skin],
    { land, summonsMotif } = legendMoments(skin)!,
    at = land.still ?? land.ms / 2000;
  const step = (ctx: FxContext, t: number) => {
    const f = signatureFrame(ctx, sig);
    if (ctx.greeting) land.burst?.(ctx, f.ground, sig);
    land.draw?.(f, (t * 1000) / land.ms);
    return f;
  };
  /** What it has thrown by then, with fewer of it at Low. */
  const thrown = new Map<boolean, Shed>();
  const shedOf = (view: StillView) => {
    const plain = !!view.plain;
    let shed = thrown.get(plain);
    if (!shed) {
      shed = shedUntil(at, (t, emit) =>
        step(landingStep({ g: NONE, under: NONE }, t, 0.05, view, emit), t),
      );
      thrown.set(plain, shed);
    }
    return shed;
  };
  return {
    lift: 0,
    draw(under, front, view) {
      const f = step(landingStep({ g: front, under }, at, 0, view), at);
      if (summonsMotif) drawMotif(sig, f, 1);
      drawShed(shedOf(view), under, front);
    },
  };
}
