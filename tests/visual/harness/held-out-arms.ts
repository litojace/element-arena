// How long an arm a story comic holds out is drawn (its joint to its furthest
// drawn point, in rig units), beside that champion's longest arm at rest. The
// comics' own game paints both; what the rig drew is read off its images.
import type Phaser from "phaser";
import { FIGHTER_IDS, type CharacterId } from "@arena/shared";
import type { Facing } from "../../../apps/client/src/animation/controller";
import { FighterRig } from "../../../apps/client/src/animation/rig";
import { isGuest } from "../../../apps/client/src/story/comic/cast";
import type { PoseOrder } from "../../../apps/client/src/story/comic/comic-actors";
import { ComicRigGame } from "../../../apps/client/src/story/comic/comic-rig-game";
import { orderFor } from "../../../apps/client/src/story/comic/comic-stage";
import {
  actorFrame,
  type Arms,
} from "../../../apps/client/src/story/comic/comic-timing";
import type { ComicActor } from "../../../apps/client/src/story/comic/comic-types";
import { COMICS } from "../../../apps/client/src/story/comic/comics";

export interface HeldOut {
  who: CharacterId;
  /** The panel's page that holds it out so: the first, if there are more. */
  page: string;
  facing: Facing;
  arms: Arms;
  long: number;
  /** Its champion's longest arm at rest, from any side. */
  rest: number;
}

const VIEWS: readonly Facing[] = ["down", "left", "right", "up"];
/** The rig's images of arms: `<look>-<facing>-armR`, `-armL-raised`, … */
const ARM = /-(down|up|left|right)-arm(L|R|Far)/;
/** This much of a pixel (of 255) is drawn. */
const DRAWN = 128;
/** How often a panel is looked at for how far its arms are out (ms). */
const STEP = 50;

/** From an image's joint to its furthest drawn pixel, in its own pixels. */
function drawnReach(image: Phaser.GameObjects.Image): number {
  const source = image.texture.getSourceImage() as HTMLCanvasElement;
  const copy = document.createElement("canvas");
  copy.width = source.width;
  copy.height = source.height;
  const g = copy.getContext("2d", { willReadFrequently: true })!;
  g.drawImage(source, 0, 0);
  const { data } = g.getImageData(0, 0, copy.width, copy.height);
  const x0 = image.originX * copy.width,
    y0 = image.originY * copy.height;
  let far = 0;
  for (let i = 3; i < data.length; i += 4)
    if (data[i] > DRAWN) {
      const at = (i - 3) / 4;
      const x = at % copy.width,
        y = Math.floor(at / copy.width);
      far = Math.max(far, Math.hypot(x - x0, y - y0));
    }
  return far;
}

/** The longest arm the comics' game draws while it paints `orders`. */
async function longestArm(orders: PoseOrder[]): Promise<number> {
  const reaches = new Map<string, number>();
  let longest = 0;
  const look = (rig: FighterRig) => {
    for (const part of rig.root.list) {
      const image = part as Phaser.GameObjects.Image;
      const key = image.texture?.key;
      if (!key || !ARM.test(key) || !image.visible || !image.alpha) continue;
      if (!reaches.has(key)) reaches.set(key, drawnReach(image));
      const size = Math.max(Math.abs(image.scaleX), Math.abs(image.scaleY));
      longest = Math.max(longest, reaches.get(key)! * size);
    }
  };
  const own = FighterRig.prototype.render;
  FighterRig.prototype.render = function (...args) {
    own.apply(this, args);
    look(this);
  };
  const game = await ComicRigGame.boot(orders, 1);
  try {
    await game.paintStills();
  } finally {
    FighterRig.prototype.render = own;
    game.destroy();
  }
  return longest;
}

/** Each way an actor's arms are furthest out, in a panel of `ms`. */
function furthestOut(a: ComicActor, ms: number) {
  const out: { facing: Facing; arms: Arms }[] = [];
  for (const arm of ["near", "free"] as const) {
    let most: (typeof out)[number] | undefined;
    for (let at = 0; at <= ms; at += STEP) {
      const { arms, facing } = actorFrame(a, at, at, () => true);
      if (arms && Math.abs(arms[arm]) > Math.abs(most?.arms[arm] ?? 0))
        most = { facing, arms };
    }
    if (most) out.push(most);
  }
  return out;
}

/** Every arm a comic holds out, on whoever may be drawn doing it. */
export async function heldOutArms(): Promise<HeldOut[]> {
  const asked = new Map<
    string,
    Omit<HeldOut, "long" | "rest"> & { order: PoseOrder }
  >();
  for (const comic of COMICS)
    for (const page of comic.pages)
      for (const panel of page.panels)
        for (const a of panel.actors ?? []) {
          if (isGuest(a.who) || !(a.reach || a.pounds)) continue;
          for (const { facing, arms } of furthestOut(a, panel.ms))
            for (const who of a.who === "you" ? FIGHTER_IDS : [a.who]) {
              const order = {
                ...orderFor(a, { champion: who as CharacterId, skin: null }),
                turnsFrom: undefined,
                facing,
                arms,
              };
              const key = [who, facing, arms.near, arms.free, order.pose];
              if (!asked.has(key.join()))
                asked.set(key.join(), {
                  who: who as CharacterId,
                  page: `${comic.id}/${page.id}`,
                  facing,
                  arms,
                  order,
                });
            }
        }
  const rest = new Map<CharacterId, number>();
  const all: HeldOut[] = [];
  for (const { order, ...seen } of asked.values()) {
    if (!rest.has(seen.who))
      rest.set(
        seen.who,
        await longestArm(
          VIEWS.map((facing) => ({
            ...order,
            pose: "idle",
            facing,
            arms: undefined,
          })),
        ),
      );
    const long = await longestArm([order]);
    all.push({ ...seen, long, rest: rest.get(seen.who)! });
  }
  return all;
}
