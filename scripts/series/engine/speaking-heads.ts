/**
 * Heads that speak: a champion's own head without its mouth, on which each
 * frame draws the mouth of its line, the jaw going down with it. It is drawn
 * new every time, so a mouth eases from one shape into the next, where
 * talking-heads.ts has one picture for each it knows.
 */
import type Phaser from "phaser";
import {
  artOrigins,
  artWidths,
  rigKey,
  type RigAsset,
} from "../../../apps/client/src/animation/assets";
import type { Facing } from "../../../apps/client/src/animation/controller";
import type { MouthForm } from "./lip-shapes";
import { drawMouthForm, sized, type MouthOwner } from "./mouth-drawing";
import type { Matrix } from "./svg-place";

/** A head without a mouth, and where its mouth goes. */
export interface BareHead extends MouthOwner {
  dir: Facing;
  asset: RigAsset;
  /** The left and the top of the picture, in art units. */
  box: { x: number; y: number };
  /** The mouth's middle, where the head draws it, */
  x: number;
  y: number;
  /** and from there to the picture: a head seen from the right is the left one
   *  turned over. */
  place: Matrix;
}
/** Room under the chin for a jaw that goes down, in art units. */
const ROOM = 8;

/** What a jaw does in a view. */
interface Jaw {
  /** How far it goes down, of how far the mouth is open. */
  drops: number;
  /** How far to each side of the mouth it is felt, in art units. */
  reach: number;
  /** How far toward the nose it goes down the most, in art units. */
  ahead: number;
  /** How far in from the smile's place an open mouth sits: from the side the
   *  smile ends at the muzzle's edge. */
  inward: number;
  /** How wide a mouth is, seen from there. */
  wide: number;
}
/** From the side the mouth is right over the edge of the jaw: it goes down
 *  nearly as far as the mouth opens, or the mouth would cut through it. */
const JAW: Record<"front" | "side", Jaw> = {
  front: { drops: 0.22, reach: 32, ahead: 0, inward: 0, wide: 1 },
  side: { drops: 0.92, reach: 20, ahead: 4, inward: 3.4, wide: 0.86 },
};

/** The room a lip tucked under the teeth takes, in art units. */
const TUCKED = 1.6;

/** Draws `head` with its jaw `down` so far: each column of it from the mouth
 *  down is drawn longer, most of all under the mouth. */
function drawJaw(
  c: CanvasRenderingContext2D,
  picture: CanvasImageSource,
  size: { width: number; height: number },
  at: { x: number; y: number },
  { reach, down }: { reach: number; down: number },
) {
  const { width, height } = size,
    above = Math.round(at.y);
  c.drawImage(picture, 0, 0, width, above, 0, 0, width, above);
  for (let x = 0; x < width; x++) {
    const off = Math.abs(x + 0.5 - at.x) / reach,
      more = off < 1 ? down * (0.5 + 0.5 * Math.cos(Math.PI * off)) : 0;
    c.drawImage(
      picture,
      ...([x, above, 1, height - above] as const),
      ...([x, above, 1, height - above + more] as const),
    );
  }
}

export function speakingHeads(heads: readonly BareHead[]) {
  const headOf = (id: MouthOwner["id"], dir: Facing) =>
    heads.find((h) => h.id === id && h.dir === dir);
  /** Its canvas, made when it first speaks. */
  function canvasOf(textures: Phaser.Textures.TextureManager, head: BareHead) {
    const key = `${rigKey(head.id, head.dir, "head")}~speaking`,
      known = textures.exists(key);
    const picture = textures
      .get(head.asset.key)
      .getSourceImage() as HTMLImageElement;
    const scale = picture.width / head.asset.width;
    if (!known) {
      const { width, height, originX, originY } = head.asset;
      artWidths.set(key, width);
      artOrigins.set(key, [originX, (originY * height) / (height + ROOM)]);
      textures.createCanvas(
        key,
        picture.width,
        picture.height + Math.round(ROOM * scale),
      );
    }
    const canvas = textures.get(key).getSourceImage() as HTMLCanvasElement;
    return { key, picture, scale, canvas };
  }
  return {
    /** The head of `id` seen from `dir` with that mouth: its texture's name;
     *  none if that view shows no mouth. */
    speak(
      textures: Phaser.Textures.TextureManager,
      id: MouthOwner["id"],
      dir: Facing,
      form: MouthForm,
    ): string | undefined {
      const head = headOf(id, dir);
      if (!head) return undefined;
      const { key, picture, scale, canvas } = canvasOf(textures, head),
        side = dir === "down" ? "front" : "side",
        { drops, reach, ahead, inward, wide } = JAW[side],
        seen = { ...form, wide: form.wide * wide },
        open = sized(seen, head).open + TUCKED * seen.tucked,
        [a, b, across, down, e, f] = head.place,
        x = head.x + inward * Math.min(1, open / 3),
        // The mouth's middle in the picture.
        at = {
          x: (a * x + across * head.y + e - head.box.x) * scale,
          y: (b * x + down * head.y + f - head.box.y) * scale,
        };
      const c = canvas.getContext("2d")!;
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.clearRect(0, 0, canvas.width, canvas.height);
      drawJaw(
        c,
        picture,
        picture,
        { x: at.x - Math.sign(a) * ahead * scale, y: at.y },
        { reach: reach * scale, down: open * drops * down * scale },
      );
      c.setTransform(
        a * scale,
        b * scale,
        across * scale,
        down * scale,
        at.x,
        at.y,
      );
      drawMouthForm(c, seen, head);
      return key;
    },
  };
}
export type SpeakingHeads = ReturnType<typeof speakingHeads>;
