import type { Follow, FxKit, Shot } from "../fx-kits";
import type Phaser from "phaser";

type Drawing<K extends keyof FxKit> = NonNullable<FxKit[K]>[string];
/** What a blow of this move throws off whoever it hits. */
export type HitFx = (
  scene: Phaser.Scene,
  x: number,
  y: number,
  color: number,
  shot: Shot,
  /** Whoever is hit, to stay on them as the blow throws them back. */
  at?: Follow,
) => void;
/**
 * A shot's hit: nothing more. The server tells of the blow twice, as the
 * shot's `impact` where it struck and as the `hit` on whom, and the impact
 * has drawn it.
 */
export const drawnByImpact: HitFx = () => undefined;
/**
 * Everything one move draws, by the moment it is drawn at (fx-kits.ts says
 * what each is called with). A move without its own `hit` shows its
 * element's.
 */
export type MoveFx = {
  [K in Exclude<keyof FxKit, "hit">]?: Drawing<K>;
} & { hit?: HitFx };
/** A champion's redrawn moves, by ability id. */
export type ChampionFx = Record<string, MoveFx>;
