/**
 * A comic sticker over a fighter's head in a fight (docs/story-stickers.md,
 * "Where they show"). Drawn in the arena, on the court's floor and under all
 * else there (fighters and their rings, the closing ring, danger zones,
 * warnings and effects), so a sticker never hides any of them:
 * the page's own bubbles (chat/battle-chat.ts) lie over the whole canvas.
 * It stands on the fighter's nameplate, the same size at any zoom, and shows
 * only while that plate does.
 *
 * Its textures are made behind the loading screen (`warm`), never in the
 * fight (docs/match-preload.md).
 */
import type Phaser from "phaser";
import { reducedMotion } from "../app/app-state";
import { fadeInOut } from "../animation/fade-curves";
import { addCanvasTexture } from "../canvas-texture";
import {
  stickerIds,
  stickerPicture,
  stickersWarm,
} from "../story/stickers/sticker-pictures";

/** Over the floor's own pictures (-9 and under) and nothing else: marks left on
 * the floor are at -5 (fx-engine.ts), danger zones and rings at 0. */
export const STICKER_DEPTH = -6;
/** How long one stays, its fades included (s). */
export const STICKER_STAYS = { in: 0.15, out: 0.35, all: 2 };
/** Its size and its gap over the plate, on the page (px). */
const SIZE = 44,
  GAP = 4;
/** How fast it slides over a signal that comes up under it (ms). */
const SLIDE_MS = 60;
/** A texture's side: enough for a sharp 44 px on a phone's screen. */
const TEXTURE = 128;

const keyOf = (id: string) => `sticker:${id}`;

/** Where a plate is on the page: nameplates' own boxes (arena-scene.ts). */
export interface PlateSpot {
  x: number;
  bottom: number;
  w: number;
  h: number;
}
/** The page's pixels back to the arena's. */
export type ToArena = (x: number, y: number) => { x: number; y: number };

interface Pop {
  sticker: string;
  /** Null until its picture is in (someone who came back mid-fight, with no
   * loading screen to wait behind). */
  image: Phaser.GameObjects.Image | null;
  /** How far over its place a signal there has moved it (px); null: not yet
   * placed. */
  lift: number | null;
  born: number;
}

export class StickerPops {
  private pops = new Map<string, Pop>();
  constructor(private scene: Phaser.Scene) {}

  /** Make every sticker's texture; true once all are in. */
  warm() {
    if (!stickersWarm()) return false;
    for (const id of stickerIds()) this.texture(id);
    return true;
  }
  private texture(id: string) {
    const key = keyOf(id),
      textures = this.scene.textures;
    if (textures.exists(key)) return key;
    const picture = stickerPicture(id);
    if (!picture?.complete || !picture.naturalWidth) return null;
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = TEXTURE;
    const c = canvas.getContext("2d")!;
    c.imageSmoothingQuality = "high";
    c.drawImage(picture, 0, 0, TEXTURE, TEXTURE);
    addCanvasTexture(textures, key, canvas);
    return key;
  }

  private image(id: string) {
    const key = this.texture(id);
    if (!key) return null;
    return this.scene.add
      .image(0, 0, key)
      .setDepth(STICKER_DEPTH)
      .setVisible(false);
  }

  /** Over this fighter now, in place of the one there. */
  show(fighter: string, sticker: string) {
    this.drop(fighter);
    const image = this.image(sticker);
    this.pops.set(fighter, {
      sticker,
      image,
      lift: null,
      born: this.scene.time.now,
    });
  }
  drop(fighter: string) {
    this.pops.get(fighter)?.image?.destroy();
    this.pops.delete(fighter);
  }

  /** Each frame, once the plates are placed; `perPx`: arena units a page px;
   * `lifted`: how much of the place over a plate is taken (px). */
  step(
    plates: ReadonlyMap<string, PlateSpot>,
    toArena: ToArena,
    perPx: number,
    lifted: (fighter: string) => number,
  ) {
    for (const [fighter, pop] of this.pops) {
      const age = (this.scene.time.now - pop.born) / 1000,
        plate = plates.get(fighter);
      if (!plate || age >= STICKER_STAYS.all) {
        this.drop(fighter);
        continue;
      }
      pop.image ??= this.image(pop.sticker);
      if (!pop.image) continue;
      // A plate off screen or behind stealth has no width: nor has this.
      pop.image.setVisible(plate.w > 0);
      if (!plate.w) continue;
      const { all, in: rise, out: fall } = STICKER_STAYS;
      const seen = fadeInOut(age / all, rise / all, fall / all);
      const grown = reducedMotion
        ? 1
        : 0.7 + 0.3 * Math.min(1, age / STICKER_STAYS.in);
      // It slides out of a signal's way, and is in its place from the start.
      const lift = lifted(fighter),
        slide = 1 - Math.exp(-this.scene.game.loop.delta / SLIDE_MS);
      pop.lift =
        pop.lift === null || reducedMotion
          ? lift
          : pop.lift + (lift - pop.lift) * slide;
      const at = toArena(
        plate.x,
        plate.bottom - plate.h - GAP - pop.lift - SIZE / 2,
      );
      pop.image
        .setPosition(at.x, at.y)
        .setDisplaySize(SIZE * perPx * grown, SIZE * perPx * grown)
        .setAlpha(seen);
    }
  }
}
