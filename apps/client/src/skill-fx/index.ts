/**
 * The basic attacks and skills redrawn one by one, a folder for each
 * champion and a file for each move. A move listed by its champion here is
 * drawn by it alone: its drawing by element (skill-fx-<element>.ts,
 * skill-fx-signatures.ts) is deleted in the same change, and the shared
 * physics (fx-physics.ts) leave it be. docs/signature-effects.md, "A move of
 * its own".
 */
import type { Ability, CharacterId } from "@arena/shared";
import type Phaser from "phaser";
import { fxFor } from "../fx-engine";
import { mergeKits, type FxKit } from "../fx-kits";
import { lit, litLasting } from "../skill-light/lit";
import type { ChampionFx, HitFx, Lasting, MoveFx } from "./move";
import { astrabunFx } from "./astrabun";
import { auralynxFx } from "./auralynx";
import { cindrakeFx } from "./cindrake";
import { coilemurFx } from "./coilemur";
import { duskveilFx } from "./duskveil";
import { glacelleFx } from "./glacelle";
import { halcyraFx } from "./halcyra";
import { lumothFx } from "./lumoth";
import { mosslothFx } from "./mossloth";
import { mystowlFx } from "./mystowl";
import { pangroveFx } from "./pangrove";
import { pyrandaFx } from "./pyranda";
import { shadopusFx } from "./shadopus";
import { sunbaraFx } from "./sunbara";
import { terradonFx } from "./terradon";
import { tidefinFx } from "./tidefin";
import { voltkitFx } from "./voltkit";
import { wombolderFx } from "./wombolder";

export const CHAMPION_FX: Record<CharacterId, ChampionFx> = {
  voltkit: voltkitFx,
  coilemur: coilemurFx,
  cindrake: cindrakeFx,
  pyranda: pyrandaFx,
  lumoth: lumothFx,
  sunbara: sunbaraFx,
  tidefin: tidefinFx,
  glacelle: glacelleFx,
  auralynx: auralynxFx,
  halcyra: halcyraFx,
  mystowl: mystowlFx,
  astrabun: astrabunFx,
  terradon: terradonFx,
  wombolder: wombolderFx,
  duskveil: duskveilFx,
  shadopus: shadopusFx,
  pangrove: pangroveFx,
  mossloth: mosslothFx,
};

const MOVES: [string, MoveFx][] = Object.values(CHAMPION_FX).flatMap((fx) =>
  Object.entries(fx),
);
/** The moves drawn here, by ability id. */
export const REDRAWN: ReadonlySet<string> = new Set(MOVES.map(([id]) => id));

/** A move's own hit, by ability id (an FxKit's hits go by element). */
export const moveHits: Readonly<Record<string, HitFx>> = Object.fromEntries(
  MOVES.flatMap(([id, { hit }]) => (hit ? [[id, hit]] : [])),
);

const lastings = litLasting(
  Object.fromEntries(
    MOVES.flatMap(([id, { lasting }]) => (lasting ? [[id, lasting]] : [])),
  ),
);
/** Draws a move that lasts on its caster. False: it has no drawing of its own. */
export function drawLasting(
  scene: Phaser.Scene,
  move: Ability | undefined,
  on: Lasting,
): boolean {
  const draw = move && lastings[move.id];
  if (draw)
    fxFor(scene).from(
      () => on,
      () => draw(scene, on),
    );
  return !!draw;
}

const kitOf = (
  id: string,
  { hit: _hit, lasting: _lasting, ...moments }: MoveFx,
): FxKit =>
  Object.fromEntries(
    Object.entries(moments).map(([moment, draw]) => [moment, { [id]: draw }]),
  );
export const skillFxKit = lit(
  mergeKits(MOVES.map(([id, fx]) => kitOf(id, fx))),
);
