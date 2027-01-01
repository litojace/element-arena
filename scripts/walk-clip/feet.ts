/**
 * Where a rig's feet are in the world, read off the game's own rig after each
 * frame it draws: what walk-numbers.ts judges a walk by. Runs in the page.
 */
import { FighterRig } from "../../apps/client/src/animation/rig";
import { rigAssets, rigKey } from "../../apps/client/src/animation/assets";
import type Phaser from "phaser";

/** One rig in one frame. Heights grow downward, as on the screen; lengths
 *  are in rig units, of the size it is drawn at. */
export interface Frame {
  who: string;
  now: number;
  dir: string;
  state: string;
  /** Where it was asked to stand. */
  x: number;
  y: number;
  /** Its body's root over that, and its head's joint over the root. */
  root: number;
  head: number;
  headTurn: number;
  armL: number;
  armR: number;
  /** Each sole's middle, in the world, and whether the walk has it planted
   *  (unknown in a build from before walk.ts). */
  feet: { x: number; y: number; down?: boolean }[];
}

const seen = new WeakMap<FighterRig, Frame[]>();
export const framesOf = (rig: FighterRig) => seen.get(rig) ?? [];

/** How far a sole's heel and toes are from its middle. */
const SOLE = 4.2;
type BareLeg = Pick<
  ReturnType<typeof rigAssets>[number],
  "width" | "height" | "originX" | "originY"
>;
/** One that hovers can have no legs at all: its feet are where they'd hang. */
const NO_LEG: BareLeg = { width: 0, height: 0, originX: 0.5, originY: 0 };
const bare = new Map<string, BareLeg>();
/** A champion's own leg, without a costume: that one's picture has room round
 *  it, so it doesn't say where the sole is. */
function bareLeg(rig: any, part: string) {
  const key = rigKey(rig.character, rig.dir, part as any);
  if (!bare.has(key))
    for (const a of rigAssets(rig.character, null)) bare.set(a.key, a);
  return bare.get(key) ?? NO_LEG;
}
/** The middle of a leg at its lowest, in the world's px. */
function sole(
  image: Phaser.GameObjects.Image,
  root: Phaser.GameObjects.Container,
  { width, height, originX, originY }: BareLeg,
) {
  const dx = (width / 2) * (0.5 - originX),
    dy = (height / 2) * (1 - originY),
    c = Math.cos(image.rotation),
    s = Math.sin(image.rotation),
    x = image.x + c * dx - s * dy,
    // (A sole that tips stands on its heel or its toes.)
    y = image.y + s * dx + c * dy + Math.abs(s) * SOLE,
    C = Math.cos(root.rotation),
    S = Math.sin(root.rotation);
  return {
    x: root.x + root.scaleX * (C * x - S * y),
    y: root.y + root.scaleY * (S * x + C * y),
  };
}

/** Everything every rig draws from now on, kept. `each` hears of it too. */
export function watchRigs(each?: (rig: FighterRig, frame: Frame) => void) {
  const proto = FighterRig.prototype as any;
  if (proto.watched) return;
  proto.watched = true;
  const render = proto.render;
  proto.render = function (this: any, ...args: any[]) {
    const [, x, y, now] = args,
      scale = this.root.scaleY;
    const base = this.root.scaleY === this.setY ? this.baseY : scale;
    render.apply(this, args);
    const image = (part: string) => this.images.get(part);
    const frame: Frame = {
      who: this.character,
      now,
      dir: this.dir,
      state: this.controller.state,
      x: x / base,
      y: y / base,
      root: (this.root.y - y) / base,
      head: image("head").y,
      headTurn: image("head").rotation,
      armL: image("armL").rotation,
      armR: image("armR").rotation,
      feet: ["legL", "legR"].map((leg, i) => {
        const at = sole(image(leg), this.root, bareLeg(this, leg));
        return {
          x: at.x / base,
          y: at.y / base,
          down: this.walk?.feet[i].down,
        };
      }),
    };
    const list = seen.get(this) ?? [];
    list.push(frame);
    seen.set(this, list);
    each?.(this, frame);
  };
}
export { rigKey };
