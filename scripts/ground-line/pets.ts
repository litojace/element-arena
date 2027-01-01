/**
 * Where a pet's tail and feet are against its ground, in its art's units (a
 * picture is 100 tall, its ground at 92), standing and walking. Runs in the
 * page. The story's friends are pets' looks, moved by the same animator.
 */
import { PET_SKIN_BY_ID } from "../../packages/shared/src/pets";
import type { PetView } from "../../apps/client/src/pets/pet-art";
import { paintPetViewParts } from "../../apps/client/src/pets/pet-paint";
import {
  PetAnimator,
  partsInOrder,
  type PetBone,
} from "../../apps/client/src/pets/pet-rig";
import { outlineOfPicture } from "./outline";

const GROUND = 92,
  FPS = 30,
  SECONDS = 4;
const ON_GROUND = ["tail", "footL", "footR", "legBL", "legBR"];
/** Lowest and highest its underside gets, under the ground (+) or over it. */
type Reach = Partial<Record<string, [low: number, high: number]>>;

export async function petsOnGround(ids: string[], views: PetView[]) {
  const all: {
    id: string;
    view: PetView;
    order: string;
    stands: Reach;
    walks: Reach;
  }[] = [];
  for (const id of ids) {
    const skin = PET_SKIN_BY_ID[id],
      painted = await paintPetViewParts(skin, views, 4);
    if (!painted) throw new Error(`${id} didn't paint`);
    for (const view of views) {
      const parts = painted[view].filter((p) => ON_GROUND.includes(p.layer)),
        outlines = parts.map((p) => {
          const { width, height } = p.image,
            unit = p.w / width;
          return outlineOfPicture(p.image, width, height).map(
            ([x, y]) => [p.x + x * unit, p.y + y * unit] as const,
          );
        }),
        anim = new PetAnimator(skin);
      anim.reset(false, view);
      const one = (speed: number) => {
        const reach: Reach = {};
        for (let i = 0; i < SECONDS * FPS; i++) {
          anim.step({
            dt: 1 / FPS,
            t: i / FPS,
            speed,
            flip: false,
            airborne: false,
            trick: null,
            trickP: 0,
            view,
            look: 0,
          });
          const mats = anim.matrices();
          parts.forEach((p, k) => {
            const m = mats[p.layer as PetBone];
            const low =
              Math.max(
                ...outlines[k].map(([x, y]) =>
                  m ? m[1] * x + m[3] * y + m[5] : y,
                ),
              ) - GROUND;
            const was = (reach[p.layer] ??= [low, low]);
            was[0] = Math.max(was[0], low);
            was[1] = Math.min(was[1], low);
          });
        }
        return reach;
      };
      const stands = one(0);
      all.push({
        id,
        view,
        order: partsInOrder(painted[view], anim, [])
          .map((p) => p.layer)
          .join(" "),
        stands,
        walks: one(1),
      });
    }
  }
  return all;
}
