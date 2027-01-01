// Do a 2.0 look's pieces stay clear of the face, and on the pet, in every
// view and all through its moves? Measured on the drawings: twelve moments a
// move, the look beside the same body with nothing on.
// (overlap-report.ts prints it;
// tests/visual/pet-look-overlap.spec.ts holds every look to it.)
import type { Page } from "playwright";
import type { PetSkin } from "../../../packages/shared/src/pets";
import { designOf } from "../../../apps/client/src/pet-redesign/in-use";
import type { EyeAt } from "../../../apps/client/src/pet-redesign/lids";
import {
  usePetDesign,
  type PetDesign,
} from "../../../apps/client/src/pet-redesign/registry";
import {
  PET_STAND_DROP,
  petLayers,
  type PetLayerName,
  type PetView,
} from "../../../apps/client/src/pets/pet-art";
import { partsInOrder } from "../../../apps/client/src/pets/pet-rig";
import { actsOf, playAct } from "./move-frames";

const VIEWS: readonly PetView[] = [
  "front",
  "front3q",
  "side",
  "back3q",
  "back",
];
const ACTS: ReadonlySet<string> = new Set([
  ...["stand", "walk", "hop", "cheer", "giggle"],
  ...["dance", "shake", "love", "sniff"],
]);
const MOMENTS = 12;
/** Pixels a unit, and the picture round the pet's 100-unit box. */
const PX = 2;
const BOX = { x: -25, y: -35, w: 150, h: 135 };
/** How much of an eye or the mouth a piece may cover (a hair of its line). */
const FACE_COVERED = 0.03;
/** How much of its hold on the body a piece may lose in a move. */
const HOLD_KEPT = 0.35;
/** The parts a look adds, each with a joint of its own. */
const PIECES: ReadonlySet<string> = new Set([
  ...["accBack", "accFront", "accTop", "hat"],
]);

type Matrix = readonly number[];
interface Moment {
  name: string;
  /** Its parts back to front, as numbers of the look's pictures, moved. */
  look: [number, Matrix][];
  bare: [number, Matrix][];
  /** Its pieces, among `look`. */
  pieces: { name: string; at: number }[];
  /** Its eyes and mouth, as its head moves them. */
  face: { ovals: readonly Oval[]; m: Matrix } | null;
}
export interface Measured {
  name: string;
  /** How much of each eye, then of its mouth, is covered (0-1). */
  face: number[];
  /** Each piece's hold on the body and its hat: how much of it lies over or under (0-1). */
  hold: Record<string, number>;
}

type Oval = readonly [x: number, y: number, rx: number, ry: number];
/** Its mouth (and a Quillpup's nose) in each view that shows it. */
const MOUTHS: Record<PetSkin["species"], Partial<Record<PetView, Oval>>> = {
  quillpup: {
    front: [50, 67.4, 4, 4],
    front3q: [38.6, 67.4, 4, 4],
    side: [26, 68.4, 5, 5],
  },
  sproutling: {
    front: [50, 70, 3.4, 3],
    front3q: [38, 70, 3, 3],
    side: [29, 71, 4, 2.4],
  },
  shellkin: {
    front: [50, 73.8, 4, 2.4],
    front3q: [29.8, 74.4, 3.4, 2.4],
    side: [8.2, 64.2, 4, 2.4],
  },
};
/** Each eye, with its brow, and the mouth. */
const faceOf = (skin: PetSkin, view: PetView, eyes: readonly EyeAt[]) =>
  [
    ...eyes.map(({ x, y, rx, ry, brow }): Oval => {
      const top = y - ry * (brow ? 1.8 : 1.05),
        foot = y + ry * 1.05;
      return [x, (top + foot) / 2, rx * 1.05, (foot - top) / 2];
    }),
    MOUTHS[skin.species][view]!,
  ].map(([x, y, rx, ry]): Oval => [
    x,
    y + PET_STAND_DROP[skin.species],
    rx,
    ry,
  ]);
/** The design with this look's paints on the body, and none of its pieces. */
function undressed(design: PetDesign, id: string): PetDesign {
  const look = design.looks![id]!;
  return {
    ...design,
    looks: {
      [id]: { ...look, draw: (p, v) => ({ body: look.draw(p, v).body }) },
    },
  };
}

/** Every moment of a look in a view, measured in the page. */
export async function measureLook(
  page: Page,
  skin: PetSkin,
  view: PetView,
): Promise<Measured[]> {
  const design = designOf(skin.species, "new")!;
  const pictures: string[] = [];
  const drawn = (which: PetDesign) => {
    usePetDesign(skin.species, which);
    const { defs, layers } = petLayers(skin, "o", view, { moves: true });
    return layers.map(([layer, svg]) => ({
      layer,
      at:
        pictures.push(
          `<svg xmlns="http://www.w3.org/2000/svg" width="${BOX.w * PX}" height="${BOX.h * PX}" viewBox="${BOX.x} ${BOX.y} ${BOX.w} ${BOX.h}"><defs>${defs}</defs>${svg}</svg>`,
        ) - 1,
    }));
  };
  const bare = drawn(undressed(design, skin.id)),
    look = drawn(design);
  const seen = view === "back" || view === "back3q" ? null : design.eyes[view];
  const moments: Moment[] = [];
  for (const act of actsOf(skin).filter((a) => ACTS.has(a.name)))
    playAct(skin, view, act, MOMENTS, ({ anim, q }) => {
      const mats = anim.matrices();
      const moved = (parts: { layer: PetLayerName; at: number }[]) =>
        partsInOrder(parts, anim).map(({ layer, at }): [number, Matrix] => [
          at,
          mats[layer]!,
        ]);
      const now = moved(look);
      const holder = skin.species === "sproutling" ? "body" : "head";
      moments.push({
        name: `${act.name} ${view} at ${q.toFixed(2)}`,
        look: now,
        bare: moved(bare),
        pieces: look
          .filter(({ layer }) => PIECES.has(layer))
          .map(({ layer, at }) => ({ name: layer, at })),
        face: seen && { ovals: faceOf(skin, view, seen), m: mats[holder]! },
      });
    });
  // (tsx names functions through a helper the page lacks.)
  await page.evaluate("globalThis.__name ??= (f) => f");
  return page.evaluate(
    async ({ pictures, moments, BOX, PX }) => {
      const images = await Promise.all(
        pictures.map(async (svg) => {
          const image = new Image();
          image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
          await image.decode();
          // Painted once: a frame then moves pixels, not vectors.
          return createImageBitmap(image);
        }),
      );
      const canvas = () => {
        const c = document.createElement("canvas");
        c.width = BOX.w * PX;
        c.height = BOX.h * PX;
        return c.getContext("2d", { willReadFrequently: true })!;
      };
      const [a, b, one] = [canvas(), canvas(), canvas()];
      const units = (g: CanvasRenderingContext2D, m: readonly number[]) => {
        g.setTransform(PX, 0, 0, PX, -BOX.x * PX, -BOX.y * PX);
        g.transform(...(m as [number, number, number, number, number, number]));
      };
      const paint = (
        g: CanvasRenderingContext2D,
        parts: readonly [number, readonly number[]][],
      ) => {
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.clearRect(0, 0, g.canvas.width, g.canvas.height);
        for (const [at, m] of parts) {
          units(g, m);
          g.drawImage(images[at]!, BOX.x, BOX.y, BOX.w, BOX.h);
        }
        return g.getImageData(0, 0, g.canvas.width, g.canvas.height).data;
      };
      return moments.map(({ name, look, bare, pieces, face }) => {
        const dressed = paint(a, look),
          naked = paint(b, bare);
        const covered: number[] = [];
        for (const [x, y, rx, ry] of face?.ovals ?? []) {
          one.setTransform(1, 0, 0, 1, 0, 0);
          one.clearRect(0, 0, one.canvas.width, one.canvas.height);
          units(one, face!.m);
          one.beginPath();
          one.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
          one.fill();
          const { width, height } = one.canvas;
          const oval = one.getImageData(0, 0, width, height).data;
          let all = 0,
            other = 0;
          for (let i = 0; i < oval.length; i += 4) {
            if (oval[i + 3]! < 128) continue;
            all++;
            const by =
              Math.abs(dressed[i]! - naked[i]!) +
              Math.abs(dressed[i + 1]! - naked[i + 1]!) +
              Math.abs(dressed[i + 2]! - naked[i + 2]!);
            if (by > 60) other++;
          }
          covered.push(other / Math.max(1, all));
        }
        const loose = new Set(
          pieces.filter(({ name }) => name !== "hat").map(({ at }) => at),
        );
        const hold: Record<string, number> = {};
        for (const piece of pieces) {
          const mine = look.filter(([at]) => at === piece.at);
          if (!mine.length) continue;
          // What can hold it up: the rest of it that is no loose piece.
          const firm = paint(
            b,
            look.filter(([at]) => at !== piece.at && !loose.has(at)),
          );
          const alone = paint(one, mine);
          let all = 0,
            on = 0;
          for (let i = 3; i < alone.length; i += 4) {
            if (alone[i]! < 128) continue;
            all++;
            if (firm[i]! >= 128) on++;
          }
          hold[piece.name] = on / Math.max(1, all);
        }
        return { name, face: covered, hold };
      });
    },
    { pictures, moments, BOX, PX },
  );
}

/** What is wrong with a look in a view: the moment, and by how much. */
export async function lookFaults(page: Page, skin: PetSkin, view: PetView) {
  const all = await measureLook(page, skin, view);
  const still = all.find(({ name }) => name.startsWith("stand"))!;
  return all.flatMap(({ name, face, hold }) => [
    ...face.flatMap((share, i) =>
      share > FACE_COVERED
        ? [
            `${name}: ${(share * 100).toFixed(0)}% of ${i === face.length - 1 ? "the mouth" : `eye ${i + 1}`} covered`,
          ]
        : [],
    ),
    ...Object.entries(hold)
      .filter(([piece, on]) => on < still.hold[piece]! * HOLD_KEPT)
      .map(
        ([piece, on]) =>
          `${name}: ${piece} off the body (${on.toFixed(2)}, standing ${still.hold[piece]!.toFixed(2)})`,
      ),
  ]);
}
export const LOOK_VIEWS = VIEWS;
