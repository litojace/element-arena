// How much of a champion's bare face its costume covers
// (tests/visual/face-clear.spec.ts).
import type { CharacterId } from "@arena/shared";
import {
  CREATURE_VIEWBOX,
  creatureSvg,
  creatureSvgRenderer,
  type SkinLook,
} from "../../../apps/client/src/creature-design";
import type { Facing } from "../../../apps/client/src/animation/controller";

const [, Y, W, H] = CREATURE_VIEWBOX.split(" ").map(Number);
/** Pixels per art unit. */
const SCALE = 2;
/** The muzzle and mouth lie below this row in every champion (art units). */
const LOWER_FACE = 104;
/** The head's own outline, left out all round, and the eyes' (art units):
 * a piece on an eye's rim shows, one on the chin's edge hardly does. */
const HEAD_EDGE = 3,
  EYE_EDGE = 1;
/** How far a pixel's three colors must move together to count as covered. */
const CHANGED = 90;
const PX_W = W * SCALE,
  PX_H = H * SCALE;

export interface FaceCover {
  /** Muzzle, mouth, chin and cheeks covered, in square art units. */
  muzzle: number;
  /** The same for the eyes. */
  eyes: number;
}

const canvas = new OffscreenCanvas(PX_W, PX_H);
const pen = canvas.getContext("2d", { willReadFrequently: true })!;

async function pixels(svg: string, css = "") {
  const image = new Image();
  image.src =
    "data:image/svg+xml;charset=utf-8," +
    encodeURIComponent(
      svg.replace(
        /<svg([^>]*)>/,
        `<svg$1 width="${PX_W}" height="${PX_H}"><style>${css}</style>`,
      ),
    );
  await image.decode();
  pen.clearRect(0, 0, PX_W, PX_H);
  pen.drawImage(image, 0, 0, PX_W, PX_H);
  return pen.getImageData(0, 0, PX_W, PX_H).data;
}

/** A pixel and those `reach` away from it, all of which must be solid. */
function ring(reach: number) {
  const slant = Math.floor(reach * Math.SQRT1_2);
  return [
    [0, 0],
    [reach, 0],
    [-reach, 0],
    [0, reach],
    [0, -reach],
    [slant, slant],
    [-slant, slant],
  ];
}
/** Where the bare champion's muzzle (1) and eyes (2) are, clear of edges. */
async function faceOf(id: CharacterId, view: Facing) {
  const draw = creatureSvgRenderer(id, view, "normal", null);
  const head = await pixels(draw("head", CREATURE_VIEWBOX)),
    eyes = await pixels(draw("eyes", CREATURE_VIEWBOX));
  const reach = HEAD_EDGE * SCALE;
  const ofHead = ring(reach),
    ofEyes = ring(EYE_EDGE * SCALE);
  const face = new Uint8Array(PX_W * PX_H);
  for (let y = reach; y < PX_H - reach; y++)
    for (let x = reach; x < PX_W - reach; x++) {
      const solid = (data: Uint8ClampedArray, around: number[][]) =>
        around.every(([u, v]) => data[((y + v) * PX_W + x + u) * 4 + 3] > 200);
      if (y >= (LOWER_FACE - Y) * SCALE && solid(head, ofHead))
        face[y * PX_W + x] = 1;
      else if (solid(eyes, ofEyes)) face[y * PX_W + x] = 2;
    }
  return face;
}
const faces = new Map<string, ReturnType<typeof faceOf>>();

/**
 * The face covered by what `look` wears: its picture against the same one
 * with the worn pieces (a selector) left out, so its colors and patterns don't count.
 */
export async function faceCover(
  id: CharacterId,
  view: Facing,
  look: SkinLook,
  wornPieces: string,
): Promise<FaceCover> {
  const key = `${id} ${view}`;
  if (!faces.has(key)) faces.set(key, faceOf(id, view));
  const face = await faces.get(key)!;
  const svg = creatureSvg(
    id,
    view,
    undefined,
    CREATURE_VIEWBOX,
    "normal",
    look,
  );
  const worn = await pixels(svg),
    bare = await pixels(svg, `${wornPieces}{display:none!important}`);
  const count = [0, 0, 0];
  for (let i = 0; i < face.length; i++) {
    if (!face[i]) continue;
    let moved = 0;
    for (let c = 0; c < 3; c++)
      moved += Math.abs(worn[i * 4 + c] - bare[i * 4 + c]);
    if (moved > CHANGED) count[face[i]]++;
  }
  const area = (n: number) => n / SCALE ** 2;
  return { muzzle: area(count[1]), eyes: area(count[2]) };
}
