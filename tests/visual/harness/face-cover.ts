// How much of a champion's bare face its costume covers
// (tests/visual/face-clear.spec.ts).
import type { CharacterId } from "@arena/shared";
import {
  CREATURE_VIEWBOX,
  creatureSvg,
  creatureSvgRenderer,
  type SkinLook,
} from "../../../apps/client/src/creature-design";
import { FACE } from "../../../apps/client/src/art/creature-scale";
import { DUSKVEIL_FACE } from "../../../apps/client/src/champion-redesign/plush/duskveil";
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
/** In profile the face ends this far behind the eye (art units): past it a
 * helm, a hood or a veil (`HEADDRESS`) goes round the cheek. */
const CHEEK = 12;
const HEADDRESS = "[data-headdress]";
/** A champion whose head is a hood has its face in the dark of it: on the
 * hood's cloth no face is covered. */
const inTheHood = (id: CharacterId, view: Facing, x: number, y: number) => {
  if (id !== "duskveil") return true;
  const [cx, cy, rx, ry] = DUSKVEIL_FACE[view === "left" ? "side" : "front"],
    // Where the art's (x, y) is before a head is drawn larger.
    [u, v] = [
      (x - FACE.cx) / FACE.s + FACE.cx,
      (y - FACE.cy) / FACE.s + FACE.cy,
    ];
  return ((u - cx) / rx) ** 2 + ((v - cy) / ry) ** 2 <= 1;
};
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
/** Where the bare champion's muzzle (1) and eyes (2) are, clear of edges, and
 * in profile (it looks left) the cheek behind the eye (3); and the cloth of a
 * head that is a hood (4), which a headdress takes the place of. */
async function faceOf(id: CharacterId, view: Facing) {
  const draw = creatureSvgRenderer(id, view, "normal", null);
  const head = await pixels(draw("head", CREATURE_VIEWBOX)),
    eyes = await pixels(draw("eyes", CREATURE_VIEWBOX));
  const reach = HEAD_EDGE * SCALE;
  const ofHead = ring(reach),
    ofEyes = ring(EYE_EDGE * SCALE);
  const face = new Uint8Array(PX_W * PX_H);
  let faceEnd = PX_W;
  if (view === "left") {
    let back = 0;
    for (let i = 0; i < PX_W * PX_H; i++)
      if (eyes[i * 4 + 3] > 200) back = Math.max(back, i % PX_W);
    faceEnd = back + CHEEK * SCALE;
  }
  for (let y = reach; y < PX_H - reach; y++)
    for (let x = reach; x < PX_W - reach; x++) {
      const solid = (data: Uint8ClampedArray, around: number[][]) =>
        around.every(([u, v]) => data[((y + v) * PX_W + x + u) * 4 + 3] > 200);
      if (y >= (LOWER_FACE - Y) * SCALE && solid(head, ofHead))
        face[y * PX_W + x] = !inTheHood(id, view, x / SCALE, y / SCALE + Y)
          ? 4
          : x > faceEnd
            ? 3
            : 1;
      else if (solid(eyes, ofEyes)) face[y * PX_W + x] = 2;
    }
  return face;
}
const faces = new Map<string, ReturnType<typeof faceOf>>();

/** How far the three colors of pixel `i` are apart in two pictures. */
const apart = (a: Uint8ClampedArray, b: Uint8ClampedArray, i: number) =>
  Math.abs(a[i * 4] - b[i * 4]) +
  Math.abs(a[i * 4 + 1] - b[i * 4 + 1]) +
  Math.abs(a[i * 4 + 2] - b[i * 4 + 2]);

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
  const hides = svg.includes("data-headdress"),
    worn = await pixels(svg),
    // Everything but the headdress, for the cheek behind the eye.
    others = hides
      ? await pixels(svg, `${HEADDRESS}{display:none!important}`)
      : worn,
    bare = await pixels(svg, `${wornPieces}{display:none!important}`);
  let muzzle = 0,
    onEyes = 0;
  for (let i = 0; i < face.length; i++) {
    if (!face[i] || (hides && face[i] === 4)) continue;
    if (apart(face[i] === 3 ? others : worn, bare, i) <= CHANGED) continue;
    if (face[i] === 2) onEyes++;
    else muzzle++;
  }
  const area = (n: number) => n / SCALE ** 2;
  return { muzzle: area(muzzle), eyes: area(onEyes) };
}
