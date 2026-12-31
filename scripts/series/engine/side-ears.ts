/**
 * Pyranda's ears from the side. The game turns the layer they are on as one
 * thing about one point in the head: a small sway looks right so, but an ear
 * that is laid back comes off the skull in front, with its cut root in the
 * air. In the film each ear folds about its own root (ear-fold.ts), so the
 * layer never turns on the head.
 */
import type Phaser from "phaser";
import {
  artOrigins,
  artWidths,
  type RigAsset,
} from "../../../apps/client/src/animation/assets";
import { showTexture } from "../../../apps/client/src/animation/rig-textures";
import { drawingOf } from "./drawn-on";
import { foldEar } from "./ear-fold";
import { pathPoints } from "./path-points";

/** From the left; from the right the rig mirrors this picture. */
const KEY = "rig-pyranda-left-earFar";
const FOLDED = `${KEY}-folded`;
/** Art units more toward its back: a folded ear reaches further than one that
 *  stands. */
const ROOM = 44;

/** One ear: its edge, then its inside in two coats, all in art units. */
interface Ear {
  edge: string;
  fill: string;
  inside: { d: string; fill: string; opacity: number }[];
}
interface EarsArt {
  ears: Ear[];
  corner: [number, number];
  matrices: number[][];
  ink: { color: string; wide: number };
}
const numbers = (text: string) =>
  text
    .trim()
    .split(/[\s,]+/)
    .map(Number);
const attribute = (tag: string, name: string) =>
  new RegExp(`\\b${name}="([^"]*)"`).exec(tag)?.[1];
/** What the game's picture of them is made of. */
export function readEars(drawing: string): EarsArt {
  const paths = [
      ...drawing.replace(/<defs>.*?<\/defs>/s, "").matchAll(/<path [^>]*>/g),
    ].map(([tag]) => tag),
    // Each ear is its edge filled, two coats inside it, and its edge in ink.
    ears = [0, 4].map((at): Ear => {
      const [edge, ...inside] = paths.slice(at, at + 3);
      return {
        ...{ edge: attribute(edge, "d")!, fill: attribute(edge, "fill")! },
        inside: inside.map((tag) => ({
          ...{ d: attribute(tag, "d")!, fill: attribute(tag, "fill")! },
          opacity: Number(attribute(tag, "opacity") ?? 1),
        })),
      };
    });
  if (
    paths.length !== 8 ||
    [3, 7].some((i) => attribute(paths[i], "fill") !== "none")
  )
    throw new Error(`${KEY}: its ears are drawn another way now`);
  const [left, top] = numbers(attribute(drawing, "viewBox")!);
  return {
    ears,
    corner: [left, top],
    matrices: [...drawing.matchAll(/matrix\(([^)]*)\)/g)].map(([, m]) =>
      numbers(m),
    ),
    ink: {
      color: attribute(drawing, "stroke")!,
      wide: Number(attribute(drawing, "stroke-width")),
    },
  };
}

function drawFolded(
  c: CanvasRenderingContext2D,
  art: EarsArt,
  by: number,
  dense: number,
) {
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.clearRect(0, 0, c.canvas.width, c.canvas.height);
  c.scale(dense, dense);
  c.translate(-art.corner[0], -art.corner[1]);
  for (const [a, b, d, e, x, y] of art.matrices) c.transform(a, b, d, e, x, y);
  c.lineJoin = c.lineCap = "round";
  c.lineWidth = art.ink.wide;
  c.strokeStyle = art.ink.color;
  for (const { edge, fill, inside } of art.ears) {
    const stands = pathPoints(edge),
      folded = (d: string) => {
        const path = new Path2D();
        for (const { x, y } of foldEar(pathPoints(d), stands, by))
          path.lineTo(x, y);
        path.closePath();
        return path;
      },
      outline = folded(edge);
    c.fillStyle = fill;
    c.fill(outline);
    c.save();
    c.clip(outline);
    for (const { d, fill, opacity } of inside) {
      c.globalAlpha = opacity;
      c.fillStyle = fill;
      c.fill(folded(d));
    }
    c.restore();
    c.stroke(outline);
  }
}

/** Folds them on the rig; nothing for a champion with other ears. */
export function sideEars(
  textures: Phaser.Textures.TextureManager,
  parts: readonly RigAsset[],
) {
  const asset = parts.find(({ key }) => key === KEY);
  if (!asset) return undefined;
  const art = readEars(drawingOf(asset)),
    wide = asset.width + ROOM,
    origin = (asset.originX * asset.width) / wide,
    still = textures.get(KEY).getSourceImage(),
    dense = still.width / asset.width;
  artWidths.set(FOLDED, wide);
  artOrigins.set(FOLDED, [origin, asset.originY]);
  const { context } = textures.createCanvas(
    FOLDED,
    Math.round(wide * dense),
    still.height,
  )!;
  return {
    /** What the rig turned them by on the head, they fold by: so much, back
     *  or ahead if below 0; nothing from another side. */
    fold(ears: Phaser.GameObjects.Image, head: Phaser.GameObjects.Image) {
      // (The rig keeps the picture it was given until it faces another way.)
      if (![KEY, FOLDED].includes(ears.texture.key)) return undefined;
      const { flipX } = ears,
        turned = ears.rotation - head.rotation,
        by = flipX ? -turned : turned;
      drawFolded(context, art, by, dense);
      showTexture(
        ears,
        FOLDED,
        [flipX ? 1 - origin : origin, asset.originY],
        flipX,
      );
      ears.setRotation(head.rotation);
      return by;
    },
  };
}
