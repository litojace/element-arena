import { beforeEach, describe, expect, it, vi } from "vitest";
import type { CharacterId } from "@arena/shared";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";
import { FighterRig } from "../../apps/client/src/animation/rig";
import { rigAssets } from "../../apps/client/src/animation/assets";
import { paintStillCosmetics } from "../../apps/client/src/art/still-cosmetics-paint";
import {
  PLAZA_PX_PER_ART,
  PLAZA_SPRITE_PX,
  PLAZA_SPRITE_TOP,
  drawWornBehind,
  drawWornFront,
} from "../../apps/client/src/plaza/plaza-cosmetics";
import { faceOf } from "../../apps/client/src/skins/face-guard";
import type { FxParticle } from "../../apps/client/src/skins/skin-fx";
import { restOffFace } from "../../apps/client/src/skins/still-skin";
import { recorder } from "./fx-recorder";
import { RigImage } from "./rig-stage";

vi.mock("phaser", () => ({ default: {} }));

/** Every spark a path draws, as it hands it over. */
const drawn = vi.hoisted(() => [] as FxParticle[]);
vi.mock("../../apps/client/src/skins/skin-fx", async (load) => {
  const real =
    await load<typeof import("../../apps/client/src/skins/skin-fx")>();
  return {
    ...real,
    drawAnyParticle: (...a: Parameters<typeof real.drawAnyParticle>) => {
      drawn.push(a[1]);
      real.drawAnyParticle(...a);
    },
  };
});

/**
 * Reduce motion, and Low's still fighters, hold what a skin sheds at one
 * moment. A Stage III Mythical held about three sparks over its face, on an
 * eye or the mouth, for as long as it stood. They rest behind the head.
 */
type Area = { x: number; y: number; w: number; h: number };
/** The eyes and the mouth in the art (its head's middle at x 100). */
const FACE: Area = { x: 80, y: 92, w: 40, h: 26 };
const inside = (p: FxParticle, a: Area) =>
  p.x > a.x && p.x < a.x + a.w && p.y > a.y && p.y < a.y + a.h;

const MYTHICALS = CHAMPION_SKINS.filter((s) => s.rarity === "mythical");

/** What `draw` puts over the face and behind it: enough times that some spark meets the face. */
function sparksOnFace(face: Area, draw: () => void, times = 12) {
  for (let i = 0; i < times; i++) draw();
  const met = drawn.filter((p) => inside(p, face));
  return {
    over: met.filter((p) => !p.behind).length,
    behind: met.filter((p) => p.behind).length,
  };
}

beforeEach(() => void (drawn.length = 0));

describe("a spark held still", () => {
  const face = { x0: 10, x1: 30, y0: 10, y1: 20 };
  const spark = (x: number, y: number, more: Partial<FxParticle> = {}) =>
    ({
      x,
      y,
      vx: 0,
      vy: 0,
      life: 1,
      size: 2,
      color: 0,
      shape: "dot",
      ...more,
    }) as FxParticle;

  it("goes behind the head where it would rest on the face", () => {
    const [on, edge, clear, back] = restOffFace(
      [
        spark(20, 15),
        spark(31, 15),
        spark(40, 15),
        spark(20, 15, { behind: true }),
      ],
      face,
    );
    expect([on.behind, edge.behind, back.behind]).toEqual([true, true, true]);
    expect(clear.behind).toBeUndefined();
  });

  it("stays where it is over the back of a head", () => {
    const seen = { headX: 0, headY: 0, standing: 100, angle: 0 };
    expect(faceOf({ ...seen, facing: "up" })).toBeUndefined();
    expect(faceOf({ ...seen, facing: "down" })).toBeDefined();
    const shed = [spark(20, 15)];
    expect(restOffFace(shed, undefined)).toBe(shed);
  });
});

describe("no spark rests on the face of a still fighter", () => {
  it("in a fight and on a stage (Reduce motion)", () => {
    // The body's pivot, art (100, 130), stands at (200, 200); a rig unit is
    // two art units.
    const face = { x: 190, y: 181, w: 20, h: 11 };
    const g: any = new Proxy({}, { get: () => () => g });
    const at = sparksOnFace(face, () => {
      const scene = {
        time: { now: 0 },
        cameras: { main: { zoomX: 1, zoomY: 1 } },
        textures: { exists: () => true },
        add: {
          container: () => new RigImage(),
          graphics: () => g,
          image: (x: number, y: number, key: string) =>
            new RigImage().setPosition(x, y).setTexture(key),
        },
      };
      const kept = drawn.length;
      const champion: CharacterId = "voltkit";
      const rig = new FighterRig(scene as any, champion, rigAssets(champion));
      const pose = {
        hp: 100,
        speed: 0,
        angle: Math.PI / 2,
        dash: false,
        jump: false,
        skin: { skin: "voltkit-stormcrown", stage: 3 },
      };
      // The first frame runs up to the moment held; the next only holds it.
      rig.render(pose, 200, 200, 16, 1, true);
      drawn.splice(kept);
      rig.render(pose, 200, 200, 32, 1, true);
    });
    expect(at.behind).toBeGreaterThan(0);
    expect(at.over).toBe(0);
  });

  it("in a menu at Low", () => {
    const at = sparksOnFace(FACE, () => {
      const painting = paintStillCosmetics(recorder().ctx, recorder().ctx, {
        champion: "tidefin",
        skin: { skin: "tidefin-glacier", stage: 1 },
      });
      while (!painting.next().done);
    });
    expect(at.behind).toBeGreaterThan(0);
    expect(at.over).toBe(0);
  });

  it("on the Plaza (Reduce motion)", () => {
    // The art's (100, 130) and a spark's place in it, by the sprite's size.
    const feet = 600,
      px = PLAZA_PX_PER_ART;
    const top = feet - PLAZA_SPRITE_PX * PLAZA_SPRITE_TOP;
    const face = {
      x: 500 + (FACE.x - 100) * px,
      y: top + FACE.y * px,
      w: FACE.w * px,
      h: FACE.h * px,
    };
    // A look is held once for the page's life, so many looks, not many times.
    const at = sparksOnFace(
      face,
      () => {
        for (const { id, champion } of MYTHICALS) {
          const wearer = {
            x: 500,
            y: feet,
            z: 0,
            character: champion,
            skin: { skin: id, stage: 3 },
          };
          const o = { now: 100, reduced: true, low: false, full: true };
          drawWornBehind(recorder().ctx, wearer, o);
          drawWornFront(recorder().ctx, wearer, o);
        }
      },
      1,
    );
    expect(at.behind).toBeGreaterThan(0);
    expect(at.over).toBe(0);
  });
});
