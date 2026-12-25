import { WORLD_ART } from "../../../../packages/shared/src/world-art";
import {
  drawMotif,
  EPIC_SIGNATURES,
  signatureFrame,
} from "./epic-signature-fx";
import { legendMoments } from "./legend-moments";
import { LEGEND_VICTORIES, skinVictory } from "./legend-victories";
import { mythicScene } from "./mythic-moments";
import { SKIN_ART } from "./skin-art";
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
 * The landing or the victory a Legendary skin (legend-moments/) or a
 * Mythical (mythic-moments/) brings, as one still moment of its own drawing,
 * for Reduce motion. Shown beside the Entrance or Victory the fighter wears
 * (still-piece.ts), as when they move.
 *
 * Victories: the ones that are a scene (legend-victories/). The others get
 * theirs with their new drawings.
 */
export function stillSkinPiece(
  slot: PieceSlot,
  skin?: string | null,
): StillPiece | undefined {
  if (!skin) return undefined;
  const mythic = mythicScene(slot, SKIN_ART[skin]);
  if (mythic)
    return kept(`skin-${slot}:${skin}`, () => ({
      lift: 0,
      behindHalo: true,
      draw: (under, front, { flat = WORLD_ART.groundY, plain = false }) =>
        mythic.draw(under, front, mythic.still, flat, plain),
    }));
  if (slot === "victory") {
    const id = skinVictory(skin);
    return id && kept(`skin-victory:${id}`, () => stillScene(id));
  }
  return legendMoments(skin) && EPIC_SIGNATURES[skin]
    ? kept(`skin-landing:${skin}`, () => stillLanding(skin))
    : undefined;
}

/**
 * All a fighter shows as it arrives or wins, back to front: what its skin
 * brings, then the Entrance or Victory `id` it wears.
 */
export const playedPieces = (
  slot: PieceSlot,
  skin?: string | null,
  id?: string | null,
): StillPiece[] =>
  [stillSkinPiece(slot, skin), id ? stillPiece(slot, id) : undefined].filter(
    (piece) => !!piece,
  );

const stillScene = (id: keyof typeof LEGEND_VICTORIES): StillPiece => ({
  lift: 0,
  draw: (under, _front, { flat, plain }) => {
    const scene = LEGEND_VICTORIES[id];
    scene.draw(under, 0, 0, 1, scene.still, flat, plain);
  },
});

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
