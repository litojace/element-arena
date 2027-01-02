/** A champion in a comic: the game's own rig (animation/rig.ts). */
import type Phaser from "phaser";
import type { CharacterId } from "@arena/shared";
import {
  litPartOf,
  partLayout,
  raisedArt,
  rigAssets,
  toldFaceAssets,
  type RigAsset,
} from "../../../animation/assets";
import { borrowedBy } from "../../../animation/mirrored-art";
import { FighterRig } from "../../../animation/rig";
import { huggingAssets, huggingKeys } from "../../../animation/hugging-arms";
import { seatedAssets, seatedKey } from "../../../animation/seat-cloth";
import type { RigPixels } from "../../../animation/rig-raster";
import { bareHeadedAssets } from "./bare-head";
import { bentSproutAssets } from "./bent-sprout";
import { facingsOf, poseFor, type PoseOrder } from "../comic-actors";
import { glassesOnChampion } from "./champion-glasses";
import { emptied, emptyHandedAssets } from "./empty-hands";
import { singedAssets } from "./singed-yuzu";
import {
  ART_PER_RIG_UNIT,
  FIGURE_MIDDLE,
  tiltOf,
  type ComicRig,
  type RigMaker,
} from "./guest";

/** Longer than sitting down takes (animation/champion-sits.ts). */
const SEATED_MS = 1000;

/** The arm nearest the reader, in its parts' keys (rigKey in assets.ts). */
const NEAR_ARM = /^rig-[a-z]+-(down|left|right|up)-armR\b/;

/** Its parts' pixels, and how many of them an art unit is. */
export interface ChampionArt {
  pixels: RigPixels;
  zoom: number;
}

/** What of a pose decides which textures its champion is drawn with. */
type Look = Pick<
  PoseOrder,
  "skin" | "emptyHands" | "singed" | "bareHead" | "crestBent" | "has"
>;

/** Its own look, or its skin, with what a comic changes in the drawing. */
function drawnAssets(champion: CharacterId, look: Look) {
  if (look.emptyHands) return emptyHandedAssets(champion);
  if (look.singed) return singedAssets(champion);
  if (look.bareHead) return bareHeadedAssets(champion);
  if (look.crestBent) return bentSproutAssets();
  return rigAssets(champion, look.skin);
}
/** The textures a pose's champion is drawn with. */
export const championAssets = (champion: CharacterId, look: Look) => {
  const own = drawnAssets(champion, look);
  return [
    ...own,
    ...seatedAssets(own),
    ...(look.has?.hugged ? huggingAssets(own) : []),
  ];
};

/** The story faces a pose has in its panel, in every way it looks there. */
export const faceAssets = (champion: CharacterId, order: PoseOrder) =>
  facingsOf(order).flatMap((facing) => {
    const own = toldFaceAssets(champion, order.skin, facing, order.faces ?? []);
    return order.emptyHands ? own.map((a) => emptied(a)) : own;
  });

/** Of a champion's textures, those the rig draws facing `facings`. */
export const facingAssets = (
  assets: readonly RigAsset[],
  champion: CharacterId,
  facings: ReadonlySet<PoseOrder["facing"]>,
) => {
  const starts = [...facings].map((f) => facingKey(champion, f)),
    seen = (key: string) => starts.some((start) => key.startsWith(start)),
    lent = borrowedBy(seen),
    // (A costume's right view raises the left one's arm, turned over.)
    raised = [...raisedArt].flatMap(([own, { key }]) => (seen(own) ? key : [])),
    borrowed = new Set([
      ...raised,
      ...[...lent].flatMap((key) => [key, seatedKey(key), ...huggingKeys(key)]),
    ]);
  // (A light layer goes with its part: drawn from another size than the
  // part's, and left out where nothing else loads it.)
  return assets.filter(({ key }) => seen(key) || borrowed.has(litPartOf(key)));
};
/** How its textures' keys start, facing one way (assets.ts, rigKey). */
const facingKey = (champion: CharacterId, facing: string) =>
  `rig-${champion}-${facing}-`;

/** The rig keeps the drawing it was given: a pose has no skin for that. */
class RedrawnRig extends FighterRig {
  override wear() {}
}

export const championRig =
  (
    champion: CharacterId,
    look: Look,
    { pixels, zoom }: ChampionArt,
  ): RigMaker =>
  (scene, depth, order): ComicRig => {
    const assets = championAssets(champion, look);
    const redrawn =
      look.emptyHands || look.singed || look.bareHead || look.crestBent;
    const Rig = redrawn ? RedrawnRig : FighterRig;
    const rig = new Rig(scene, champion, assets);
    rig.setDepth(depth);
    let drawn = false;
    const seen = new Set(facingsOf(order));
    /** Where glasses lie on it, whichever way it looks. */
    const worn = new Map(
      facingsOf(order).map((f) => [
        f,
        glassesOnChampion(champion, f, look.skin),
      ]),
    );
    let { facing } = order;
    const head = partLayout(champion, "head", order.facing, look.skin);
    /** From the joint its head turns on up to its top, rig units. */
    const crown = (head.originY * head.box[3]) / ART_PER_RIG_UNIT;
    return {
      parts: [
        ...facingAssets(assets, champion, seen),
        ...faceAssets(champion, order),
      ].map(({ key }) => ({
        key,
        painted: zoom * ART_PER_RIG_UNIT,
        setShare: (share) => pixels.setShare(key, share),
      })),
      get lift() {
        return rig.lift;
      },
      trigger: (move, now, ms) => {
        rig.trigger(move, now, ms);
      },
      render(frame, x, y, now, scale, alpha) {
        const { order, held, speed } = frame;
        // Seated as the panel opens: it sits already, it doesn't sit down.
        if (!drawn && held === "sit")
          rig.controller.trigger("sit", now - SEATED_MS, 0);
        drawn = true;
        ({ facing } = order);
        rig.root.setScale(order.mirrored ? -scale : scale, scale);
        // Not come in yet: what would fly off it would fly off nobody
        // (Wombolder's cheer sparkled over its hole before it leapt out).
        // Going away, what flew off it would hang where it was, as big as it
        // was: bubbles rolled at Tidefin's feet like wheels.
        const noSparks = frame.noSparks || alpha === 0 || !!frame.treads;
        const pose = poseFor(order, held, speed, { ...frame, noSparks });
        // (A rig turns once: about its middle, which goes round the foot it
        // rocks on.)
        const { by, foot } = frame.rocks ?? { by: 0, foot: 0 },
          reach = (FIGURE_MIDDLE + foot) * scale,
          [dx, dy] = [reach * Math.sin(by), reach * (1 - Math.cos(by))];
        rig.render(pose, x + dx, y + dy, now, alpha, false);
        const turned = tiltOf(order) + by;
        if (turned)
          rig.turn({ x: x + dx, y: y + dy - FIGURE_MIDDLE * scale }, turned);
      },
      leadsLeft: () => rig.leadsLeft(),
      glassesOn() {
        const on = worn.get(facing);
        const over = on && rig.picture(on.part);
        if (!over) return [];
        const c = Math.cos(over.rotation),
          s = Math.sin(over.rotation);
        return on.at.map(({ x, y, flip, turn }) => ({
          over,
          x: over.x + c * x - s * y,
          y: over.y + s * x + c * y,
          rotation: over.rotation + turn,
          width: on.width,
          flip,
        }));
      },
      crownOn() {
        const head = rig.picture("head");
        if (!head) return undefined;
        const turn = head.rotation;
        return {
          root: head.parentContainer,
          x: head.x + Math.sin(turn) * crown,
          y: head.y - Math.cos(turn) * crown,
        };
      },
      crestOn: () => rig.picture("flame"),
      underArm(image) {
        const { list } = rig.root;
        const isArm = (part: Phaser.GameObjects.GameObject) =>
          (part as Phaser.GameObjects.Image).visible &&
          (part as Phaser.GameObjects.Image).alpha > 0 &&
          NEAR_ARM.test((part as Phaser.GameObjects.Image).texture?.key);
        const arm = list.findIndex(isArm);
        if (arm < 0) return false;
        // (Turning puts its parts in another order: each frame.)
        const at = list.indexOf(image);
        if (at < 0) rig.root.addAt(image, arm);
        else if (at !== arm - 1)
          rig.root.moveTo(image, at < arm ? arm - 1 : arm);
        return true;
      },
      destroy: () => rig.destroy(),
    };
  };
