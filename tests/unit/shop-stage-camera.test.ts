import { describe, expect, it } from "vitest";
import { SHOP_PREVIEW } from "../../apps/client/src/shop-preview-layout";
import {
  STAGE_MOVE_MS,
  cameraBetween,
  cameraViewBox,
  restCamera,
  stageCamera,
  stagePlace,
  widerThanStage,
  type StageCamera,
} from "../../apps/client/src/shop-stage/camera";
import {
  roundAll,
  sceneBoxOf,
  type SceneBox,
  type StageBox,
} from "../../apps/client/src/shop-stage/held-box";
import { STAGE_RINGS } from "../../apps/client/src/stage-light";
import { EFFECT_BOXES } from "../../apps/client/src/skins/effect-boxes";
import { fitStageEl } from "./fit-stage-el";

/**
 * The Shop's stage camera (shop-stage/camera.ts). Owner, 1 Jan 2027: while an
 * entrance or a victory played, its fighter stood on the stage's bottom edge,
 * with the scene's floor cut and half the stage empty over it.
 */
const { width, x, y, scale, cameraY } = SHOP_PREVIEW;
/** Where a point, in rig units from the fighter's middle, is on the canvas. */
const at = (cam: StageCamera, height: number, dx: number, dy: number) => ({
  x: width / 2 + (x + dx * scale - cam.centerX) * cam.zoom,
  y: height / 2 + (y + dy * scale - cam.centerY) * cam.zoom,
});
/** A phone's stage at 667×375, alone and grown over the list, and a
 *  desktop's: the room round a canvas 400 units wide. */
const VIEWS = {
  narrow: {
    height: 363,
    band: 43,
    free: { left: 66, right: 334, top: 64, bottom: 350 },
  },
  rail: {
    height: 363,
    band: 43,
    free: { left: 97, right: 303, top: 64, bottom: 350 },
  },
  wide: {
    height: 210,
    band: 0,
    free: { left: 0, right: 400, top: 0, bottom: 210 },
  },
  desktop: {
    height: 440,
    band: 0,
    free: { left: 44, right: 356, top: 72, bottom: 440 },
  },
};
/** A scene that holds all of its room. */
const steady = (box: StageBox): SceneBox => ({ ...box, held: box });
const BOXES: [string, SceneBox][] = [
  ...Object.entries(EFFECT_BOXES),
  [
    "a tall tower to one side",
    steady({ left: 20, right: 150, up: 220, down: 30 }),
  ],
];

describe("the Shop's stage camera", () => {
  it("leaves a fighter at rest exactly where it stood", () => {
    for (const height of [260, 300, 320, 363, 420])
      for (const band of [0, 20, 41.5]) {
        const below = height - band,
          zoom = Math.min(1, below / 320),
          cam = restCamera(height, band);
        expect(cam.zoom).toBeCloseTo(zoom, 9);
        expect(at(cam, height, 0, 0).x).toBeCloseTo(x, 9);
        expect(at(cam, height, 0, 0).y).toBeCloseTo(
          band + below / 2 + (y - cameraY) * zoom,
          6,
        );
      }
  });

  it.each(Object.entries(VIEWS))(
    "holds every scene whole in the middle of the %s stage's free room",
    (_, view) => {
      const { free, height } = view;
      for (const [id, box] of BOXES) {
        const cam = stageCamera(view, box),
          from = at(cam, height, -box.left, -box.up),
          to = at(cam, height, box.right, box.down);
        expect(from.x, id).toBeGreaterThan(free.left);
        expect(to.x, id).toBeLessThan(free.right);
        expect(from.y, id).toBeGreaterThan(free.top);
        expect(to.y, id).toBeLessThan(free.bottom);
        // What it holds is in the middle, as far as the rest lets it be.
        const held = [
            at(cam, height, -box.held.left, -box.held.up),
            at(cam, height, box.held.right, box.held.down),
          ],
          side = Math.min(free.right - free.left, free.bottom - free.top),
          nearX = Math.min(from.x - free.left, free.right - to.x),
          nearY = Math.min(from.y - free.top, free.bottom - to.y),
          dx = (held[0].x + held[1].x - free.left - free.right) / 2,
          dy = (held[0].y + held[1].y - free.top - free.bottom) / 2;
        if (nearX > 0.0151 * side) expect(dx, id).toBeCloseTo(0, 6);
        if (nearY > 0.0151 * side) expect(dy, id).toBeCloseTo(0, 6);
      }
    },
  );

  it("shows a scene as large as the room lets it be", () => {
    const view = VIEWS.wide,
      air = 0.04 * 210;
    const wide = steady({ left: 180, right: 180, up: 60, down: 30 }),
      cam = stageCamera(view, wide);
    expect(at(cam, 210, -180, 0).x).toBeCloseTo(air, 6);
    const tall = steady({ left: 60, right: 60, up: 170, down: 40 }),
      up = stageCamera(view, tall);
    expect(at(up, 210, 0, -170).y).toBeCloseTo(air, 6);
  });

  // LEAD, 1 Jan 2027: Riptide's wave crests for a moment, and for the rest of
  // the scene the fighter stood low for it.
  it("leaves a moment at the edge, and puts what lasts in the middle", () => {
    const low = { left: 60, right: 60, up: 60, down: 30 },
      crest = { ...low, up: 100 },
      frames = (n: number) => [
        ...Array<StageBox>(40).fill(low),
        ...Array<StageBox>(n).fill(crest),
      ],
      brief = sceneBoxOf(frames(3), 0.1),
      long = sceneBoxOf(frames(4), 0.1);
    expect(brief).toEqual({ ...crest, held: low });
    expect(long).toEqual(steady(crest));
    const view = VIEWS.desktop,
      middle = (view.free.top + view.free.bottom) / 2,
      held = (box: SceneBox) => {
        const cam = stageCamera(view, box);
        return (
          (at(cam, view.height, 0, -60).y + at(cam, view.height, 0, 30).y) / 2
        );
      };
    expect(held(brief)).toBeCloseTo(middle, 6);
    expect(held(long)).toBeGreaterThan(middle + 20);
  });

  // LEAD, 1 Jan 2027: a one-sided scene (Trophy, High Five) never pushes its
  // fighter oddly far to the other side.
  it("keeps the fighter within a quarter of the room's width of its middle", () => {
    for (const view of Object.values(VIEWS))
      for (const [id, box] of Object.entries(EFFECT_BOXES)) {
        // The fighter's rings are always there (scene-box.ts).
        const scene = {
            ...roundAll([STAGE_RINGS, box]),
            held: roundAll([STAGE_RINGS, box.held]),
          },
          { left, right } = view.free,
          stands = at(stageCamera(view, scene), view.height, 0, 0).x;
        expect(Math.abs(stands - (left + right) / 2), id).toBeLessThan(
          (right - left) / 4,
        );
      }
  });

  it("doesn't blow a fighter up for a small scene", () => {
    const small = steady({ left: 52, right: 52, up: 50, down: 30 }),
      { height, band } = VIEWS.desktop;
    expect(stageCamera(VIEWS.desktop, small).zoom).toBe(
      restCamera(height, band).zoom,
    );
  });

  it("gives the still art the live fighter's own frame", () => {
    for (const [, box] of BOXES) {
      const view = VIEWS.narrow,
        cam = stageCamera(view, box),
        [left, top, wide, tall] = cameraViewBox(cam, view.height)
          .split(" ")
          .map(Number),
        // The rig's middle in the art (100, 130).
        middle = at(cam, view.height, 0, 0);
      expect(((100 - left) / wide) * width).toBeCloseTo(middle.x, 6);
      expect(((130 - top) / tall) * view.height).toBeCloseTo(middle.y, 6);
    }
  });
});

describe("the camera's way from one framing to another", () => {
  const view = VIEWS.narrow,
    rest = restCamera(view.height, view.band),
    scene = stageCamera(
      view,
      steady({ left: 120, right: 90, up: 120, down: 40 }),
    );
  it("starts at the one and ends at the other", () => {
    const close = (a: StageCamera, b: StageCamera) => {
      for (const k of ["zoom", "centerX", "centerY"] as const)
        expect(a[k]).toBeCloseTo(b[k], 6);
    };
    close(cameraBetween(rest, scene, 0), rest);
    close(cameraBetween(rest, scene, STAGE_MOVE_MS), scene);
    close(cameraBetween(rest, scene, 9999), scene);
  });
  it("goes straight there, never past it or back", () => {
    let last = at(rest, view.height, 0, 21),
      zoom = rest.zoom;
    const end = at(scene, view.height, 0, 21);
    for (let t = 0; t <= STAGE_MOVE_MS; t += 10) {
      const cam = cameraBetween(rest, scene, t),
        now = at(cam, view.height, 0, 21);
      for (const k of ["x", "y"] as const)
        expect(Math.abs(end[k] - now[k])).toBeLessThanOrEqual(
          Math.abs(end[k] - last[k]) + 1e-6,
        );
      expect(cam.zoom).toBeLessThanOrEqual(zoom + 1e-9);
      last = now;
      zoom = cam.zoom;
    }
  });
});

describe("a stage too narrow for a scene", () => {
  const gate = steady({ left: 170, right: 170, up: 170, down: 30 });
  it("is a phone's own stage, not its whole panel", () => {
    expect(widerThanStage(fitStageEl(210, 314, 285), gate)).toBe(true);
    expect(widerThanStage(fitStageEl(561, 561, 295), gate)).toBe(false);
  });
  it("isn't one a small scene already fills", () => {
    const small = steady({ left: 60, right: 60, up: 100, down: 35 });
    expect(widerThanStage(fitStageEl(210, 314, 285), small)).toBe(false);
  });
  it("shows the gate's fighter far larger once it is wide", () => {
    const narrow = stagePlace(fitStageEl(210, 314, 285), gate)!,
      wide = stagePlace(fitStageEl(561, 561, 295), gate)!;
    expect(wide.unit / narrow.unit).toBeGreaterThan(2);
  });
});
