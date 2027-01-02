import { beforeEach, describe, expect, it, vi } from "vitest";
import { FIGHTER_IDS, type CharacterId } from "@arena/shared";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";
import type { AnimationPose } from "../../apps/client/src/animation/controller";
import {
  creatureSvg,
  type SkinLook,
} from "../../apps/client/src/creature-design";
import { stackedRig, VIEWS } from "./stacked-rig";

/**
 * A tail never covers a face: from the front and from the sides it is behind
 * the head, with its light and its wash, and from behind, where it is nearer
 * to us, in front of it (owner, 14 Dec). On a trial of a tail in two pieces
 * the far one lay on top of the whole body, and its flame over the eye
 * (1 Jan).
 */

vi.mock("phaser", () => ({ default: {} }));

const LOOKS: [name: string, id: CharacterId, look: SkinLook | null][] = [
  ...FIGHTER_IDS.map((id) => [id, id, null] as [string, CharacterId, null]),
  ...CHAMPION_SKINS.map(
    ({ id, champion }) =>
      [id, champion, { skin: id, stage: 3 }] as [string, CharacterId, SkinLook],
  ),
];
const POSES: Partial<AnimationPose>[] = [
  {},
  { speed: 200 },
  { wash: { color: 0xffffff, alpha: 0.5 } },
  { hp: 0 },
];

/** The pictures of its tail in a rig, its light and its wash too, that show
 *  where the view doesn't want them: over the head, or from behind under it. */
function misplaced(
  { rig, list }: ReturnType<typeof stackedRig>,
  view: string,
): string[] {
  const tail: string = rig.picture("tail")!.texture.key,
    head = list.indexOf(rig.picture("head"));
  return list.flatMap(({ visible, texture }, at) => {
    const key: string = texture?.key ?? "",
      ofTail = key === tail || key.startsWith(`${tail}~lume-`);
    return visible && ofTail && at > head !== (view === "back") ? [key] : [];
  });
}

describe("a tail is behind the head, except from behind", () => {
  beforeEach(() => void vi.spyOn(Math, "random").mockReturnValue(0.5));

  it.each(FIGHTER_IDS)("on %s's rig and in all it wears", (id) => {
    for (const [name, , look] of LOOKS.filter(([, who]) => who === id)) {
      const r = stackedRig(id, look);
      for (const [view, angle] of Object.entries(VIEWS))
        for (const pose of POSES) {
          r.draw({ angle, ...pose });
          expect(
            misplaced(r, view),
            `${name}, ${view}, ${JSON.stringify(pose)}`,
          ).toEqual([]);
        }
    }
  });

  // The Lobby's cards, the comics and the posters draw it in one picture.
  it.each(FIGHTER_IDS)("in %s's whole picture, whatever it wears", (id) => {
    for (const [name, , look] of LOOKS.filter(([, who]) => who === id))
      for (const dir of ["down", "left", "right", "up"] as const) {
        const svg = creatureSvg(id, dir, undefined, undefined, "normal", look),
          tail = svg.indexOf('<g class="fighter-tail">'),
          head = svg.indexOf('<g class="fighter-head">');
        expect(Math.min(tail, head), `${name}, ${dir}`).toBeGreaterThan(-1);
        expect(tail > head, `${name}, ${dir}`).toBe(dir === "up");
      }
  });
});
