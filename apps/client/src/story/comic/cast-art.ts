/**
 * What a comic's figures are made of, in its rig game's scene: the
 * champions' parts as pixels, the guests' own art, what they wear and what
 * they have in hand. Loaded for the poses it is asked for, page by page as
 * the comic is got ready (comic-stage.ts); each thing once, at the size the
 * whole comic needs it.
 */
import type Phaser from "phaser";
import {
  partSheetsInSteps,
  sheetImage,
  type SizedPart,
} from "../../animation/part-sheet";
import type { RigPixels } from "../../animation/rig-raster";
import { uniquePoses, type PoseOrder } from "./comic-actors";
import { GUESTS, isGuest } from "./cast";
import { championRig } from "./cast/champion";
import { championParts } from "./cast/champion-parts";
import type { ComicRig, RigMaker } from "./cast/guest";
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

/** Paint the champions' `parts` from their sheets, each sheet as it loads. */
async function paintParts(
  parts: readonly SizedPart[],
  pixels: RigPixels,
  pace: Pace,
) {
  const sheets = await pace.all(partSheetsInSteps(parts));
  await Promise.all(
    sheets.map(async (sheet) => {
      await pace.pause();
      const image = await sheetImage(sheet);
      for (const [key, cell] of sheet.cells) {
        await pace.pause();
        pixels.add(key, image, cell);
      }
    }),
  );
}

export class CastArt {
  /** Every pose of the comic, once. */
  readonly poses: readonly PoseOrder[];
  /** Px a rig unit each figure is painted at (painted-size.ts). */
  readonly sizes: ReadonlyMap<string, number>;
  /** The champions' parts already painted, by their textures' keys. */
  private readonly parts = new Set<string>();
  private readonly makers = new Map<string, RigMaker>();
  /** What they wear, by its picture's name. */
  private readonly worn = new Map<string, HTMLImageElement>();
  /** What they have in hand and what covers them, by its picture's name. */
  private readonly things = new Map<string, HTMLCanvasElement>();

  /** `orders`: all of the comic's; figures are painted at most `zoom` px a
   *  rig unit; `sharpGuests`: sharpness.ts. */
  constructor(
    private readonly scene: Phaser.Scene,
    private readonly pixels: RigPixels,
    orders: readonly PoseOrder[],
    zoom: number,
    private readonly sharpGuests = false,
  ) {
    this.poses = uniquePoses(orders);
    this.sizes = paintedSizes(orders, zoom);
  }

  /** Load what the poses `seen` are drawn with, but for what is here. */
  async load(seen: readonly PoseOrder[], pace: Pace) {
    await Promise.all([
      this.loadParts(seen, pace),
      this.loadGuests(seen, pace),
      this.loadWorn(seen),
      this.loadThings(seen),
    ]);
  }

  /** The champions' parts the poses `seen` are drawn with. */
  private partsOf(seen: readonly PoseOrder[], pace: Pace) {
    const { poses, sizes } = this;
    const whole = { poses, sizes, ownLookSize: OWN_LOOK_ZOOM };
    return championParts(seen, whole, pace);
  }

  private async loadParts(seen: readonly PoseOrder[], pace: Pace) {
    const { parts, pixels } = this;
    const missing = (await this.partsOf(seen, pace)).filter(
      ({ asset }) => !parts.has(asset.key),
    );
    await paintParts(missing, pixels, pace);
    for (const { asset } of missing) parts.add(asset.key);
  }

  /** Paint the champions' parts here again, those the poses `first` are drawn
   *  with before the others: the phone may have let their pixels go. */
  async repaint(first: readonly PoseOrder[], pace: Pace) {
    for (const seen of [first, this.poses]) {
      const again = (await this.partsOf(seen, pace)).filter(({ asset }) =>
        this.parts.has(asset.key),
      );
      await paintParts(again, this.pixels, pace);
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
