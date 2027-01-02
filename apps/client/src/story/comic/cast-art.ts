/**
 * What a comic's figures are made of, in its rig game's scene: the
 * champions' parts as pixels, the guests' own art, what they wear and what
 * they have in hand. Loaded for the poses it is asked for, page by page as
 * the comic is got ready (comic-stage.ts); each thing once, at the size the
 * whole comic needs it.
 */
import type Phaser from "phaser";
import type { RigPixels } from "../../animation/rig-raster";
import { uniquePoses, type PoseOrder } from "./comic-actors";
import { GUESTS, isGuest } from "./cast";
import { championRig } from "./cast/champion";
import { ART_PER_RIG_UNIT, type ComicRig, type RigMaker } from "./cast/guest";
import { PartsHeld } from "./cast/parts-held";
import { withStars } from "./cast/seeing-stars";
import { stonePictures, withStone } from "./cast/stone-coat";
import { glassesPictures, withGlasses } from "./cast/sunglasses";
import { withThing } from "./cast/thing-in-hand";
import type { Pace } from "./pace";
import { paintedSizes } from "./painted-size";
import { canvasOf } from "./scenery/picture-canvas";
import { loadPictures } from "./scenery/pictures";

/** Px a rig unit the poses others are measured by are painted at. */
export const OWN_LOOK_ZOOM = 2;

/** Depth between two figures: more than a champion rig's own tiers span. */
export const CAST_DEPTH = 10;

export class CastArt {
  /** Every pose of the comic, once. */
  readonly poses: readonly PoseOrder[];
  /** Px a rig unit each figure is painted at (painted-size.ts). */
  readonly sizes: ReadonlyMap<string, number>;
  /** The champions' parts painted so far. */
  readonly parts: PartsHeld;
  private readonly makers = new Map<string, RigMaker>();
  /** What they wear, by its picture's name. */
  private readonly worn = new Map<string, HTMLImageElement>();
  /** What they have in hand and what covers them, by its picture's name. */
  private readonly things = new Map<string, HTMLCanvasElement>();

  /** `orders`: all of the comic's; figures are painted at most `zoom` px a
   *  rig unit; `sharpGuests`: sharpness.ts; `playedAt`: of a figure that
   *  stands `perUnit` of its panel's height a rig unit, how much its parts,
   *  `painted` px a rig unit, are drawn from there. */
  constructor(
    private readonly scene: Phaser.Scene,
    private readonly pixels: RigPixels,
    orders: readonly PoseOrder[],
    zoom: number,
    private readonly sharpGuests: boolean,
    playedAt: (perUnit: number, painted: number) => number,
  ) {
    const poses = (this.poses = uniquePoses(orders));
    const sizes = (this.sizes = paintedSizes(orders, zoom));
    this.parts = new PartsHeld(pixels, {
      orders,
      poses,
      sizes,
      ownLookSize: OWN_LOOK_ZOOM,
      playedAt: (who, perUnit) =>
        playedAt(perUnit, sizes.get(who)! * ART_PER_RIG_UNIT),
    });
  }

  /** The poses `seen`, some at a time, each time with what they are drawn
   *  with here (cast/parts-held.ts). */
  async *loaded(seen: readonly PoseOrder[], pace: Pace) {
    const others = Promise.all([
      this.loadGuests(seen, pace),
      this.loadWorn(seen),
      this.loadThings(seen),
    ]);
    // (Awaited below, once the first parts are here: it may fail before.)
    others.catch(() => undefined);
    for await (const some of this.parts.loaded(seen, pace)) {
      await others;
      yield some;
    }
  }

  /** (With all the comic shows of each: a guest is painted once.) */
  private async loadGuests(seen: readonly PoseOrder[], pace: Pace) {
    const { makers, poses, sizes, sharpGuests } = this;
    const guests = new Set(seen.map((o) => o.who));
    await Promise.all(
      [...guests].filter(isGuest).map(async (id) => {
        if (makers.has(id)) return;
        await pace.pause();
        const shown = poses.filter((o) => o.who === id);
        makers.set(
          id,
          await GUESTS[id].prepare(
            shown,
            pace.rest,
            sharpGuests ? sizes.get(id) : undefined,
          ),
        );
      }),
    );
  }

  private async loadWorn(seen: readonly PoseOrder[]) {
    const names = seen.flatMap((o) =>
      o.glasses ? glassesPictures(o.glasses) : [],
    );
    const { worn } = this;
    const loaded = await loadPictures(names.filter((name) => !worn.has(name)));
    for (const [name, picture] of loaded) worn.set(name, picture);
  }

  private async loadThings(seen: readonly PoseOrder[]) {
    const names = seen.flatMap((o) => [
      ...(o.has ? [o.has.picture] : []),
      ...(o.stone ? stonePictures : []),
    ]);
    const { things } = this;
    const loaded = await loadPictures(
      names.filter((name) => !things.has(name)),
    );
    for (const [name, picture] of loaded) things.set(name, canvasOf(picture));
  }

  /** A figure for `order`, drawn over the `index` before it. */
  rig(order: PoseOrder, index: number): ComicRig {
    const maker = isGuest(order.who)
      ? this.makers.get(order.who)
      : championRig(order.who, order, {
          pixels: this.pixels,
          zoom: this.sizes.get(order.who)!,
        });
    if (!maker) throw new Error(`cast-art: ${order.who}'s art isn't loaded`);
    const thing = order.has && this.things.get(order.has.picture);
    const holding = thing ? withThing(maker, order.has!, thing) : maker;
    const dressed = order.glasses
      ? withGlasses(holding, order.glasses, this.worn)
      : holding;
    const starry = order.stars ? withStars(dressed) : dressed;
    const whole = order.stone
      ? withStone(starry, order.stone, this.things)
      : starry;
    return whole(this.scene, index * CAST_DEPTH, order);
  }
}
