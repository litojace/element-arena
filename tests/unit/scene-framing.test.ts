import { afterEach, describe, expect, it, vi } from "vitest";
import { fighterMoveMs } from "../../apps/client/src/lobby/fighter-move";
import {
  frameScene,
  stepBack,
} from "../../apps/client/src/lobby/scene-framing";
import { ownScene } from "../../apps/client/src/skins/own-scene";

/**
 * How the Lobby shows a scene taller or wider than the room round your
 * fighter (LEAD, 25 Dec 2026: the camera stepped back until the fighter was
 * about half its size): whole, with the fighter at four fifths or more.
 */
const FEET = 21;
/** Your fighter on each screen, as measured in the Lobby (its floor, px). */
const SCREENS = {
  "667×375": { width: 667, x: 333.5, floor: 314.7, unit: 2.33 },
  "844×390": { width: 844, x: 422, floor: 326.4, unit: 2.46 },
  "852×393": { width: 852, x: 426, floor: 336.2, unit: 2.56 },
  "1440×900": { width: 1440, x: 720, floor: 822.2, unit: 6.15 },
};
const SCENES = (["entrance", "victory"] as const).flatMap((slot) =>
  ["voltkit-stormcrown", "voltkit-goldmend", "voltkit-sky-pirates"].flatMap(
    (skin) => {
      const scene = ownScene(slot, skin);
      return scene ? [{ name: `${skin}'s ${slot}`, scene }] : [];
    },
  ),
);
const YOURS = { yours: true, camera: true };

describe("a skin's own scene in the Lobby", () => {
  for (const [screen, { width, x, floor, unit }] of Object.entries(SCREENS)) {
    const at = { x, y: floor - FEET * unit, unit };
    for (const { name, scene } of SCENES)
      it(`${name} is whole at ${screen}, the fighter large`, () => {
        const { w, h, feet } = scene.reach;
        for (const giving of [
          YOURS,
          { yours: true, camera: false },
          { yours: false, camera: false },
        ]) {
          const { back, size, tabsGo } = frameScene(scene, at, {
              screen: width,
              ...giving,
            }),
            shown = back * size * unit,
            top = floor - (h * feet + FEET) * shown;
          expect(back).toBeGreaterThanOrEqual(0.8);
          expect(size).toBeGreaterThan(giving.camera ? 0.8 : 0.5);
          if (!giving.camera) expect(back).toBe(1);
          if (!giving.yours) expect(tabsGo).toBe(false);
          // Under the tabs (they end at 48 px, or 58 on a desktop), or up to
          // the screen's edge once they have gone.
          expect(top).toBeGreaterThan(tabsGo ? 0 : 36);
          expect((w / 2) * shown).toBeLessThan(Math.min(x, width - x));
        }
      });
  }

  it("leaves one that fits alone", () => {
    const small = { reach: { w: 120, h: 80, feet: 0.8 } };
    expect(
      frameScene(
        small,
        { x: 720, y: 600, unit: 2 },
        { screen: 1440, ...YOURS },
      ),
    ).toEqual({
      back: 1,
      size: 1,
      tabsGo: false,
    });
  });

  it("no tap cuts it short: the move lasts as long as the scene", () => {
    const own = ownScene("entrance", "voltkit-goldmend")!;
    expect(fighterMoveMs("wave", null, own)).toBeGreaterThanOrEqual(
      own.length * 1000,
    );
  });
});

describe("the camera's step back", () => {
  afterEach(() => vi.unstubAllGlobals());

  /** A scene of 2 s, on a stage whose clock the test turns. */
  function play() {
    let stage = 5000,
      wall = 0,
      frame: (() => void) | undefined;
    const camera = { currentTime: 0, pause: vi.fn(), cancel: vi.fn() },
      figure = {
        style: {},
        getBoundingClientRect: () => ({ left: 0, top: 0 }),
        animate: () => camera,
      } as unknown as HTMLElement;
    vi.stubGlobal("performance", { now: () => wall });
    vi.stubGlobal("requestAnimationFrame", (next: () => void) => {
      frame = next;
      return 0;
    });
    stepBack(
      figure,
      { x: 100, y: 100, unit: 2 },
      { back: 0.85, size: 1, tabsGo: true },
      2,
      () => stage,
    );
    return {
      camera,
      /** One frame, `stageMs` on by the stage and `wallMs` by the wall. */
      step(stageMs: number, wallMs = stageMs) {
        stage += stageMs;
        wall += wallMs;
        const next = frame;
        frame = undefined;
        next?.();
      },
      waiting: () => frame !== undefined,
    };
  }

  it("keeps to the stage's clock when the phone falls behind", () => {
    const { camera, step } = play();
    expect(camera.pause).toHaveBeenCalled();
    step(1000, 1900);
    expect(camera.currentTime).toBe(1000);
    expect(camera.cancel).not.toHaveBeenCalled();
  });

  it("comes near once the scene has played, and stops", () => {
    const { camera, step, waiting } = play();
    step(2000);
    expect(camera.cancel).toHaveBeenCalledOnce();
    expect(waiting()).toBe(false);
  });

  it("never stays back on a stage that stands still", () => {
    const { camera, step } = play();
    step(0, 4000);
    expect(camera.cancel).toHaveBeenCalledOnce();
  });
});
