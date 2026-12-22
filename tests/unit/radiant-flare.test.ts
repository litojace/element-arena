import { expect, it } from "vitest";
import { CHARACTERS } from "@arena/shared";
import { drawZone, playImpact } from "../../apps/client/src/skill-effects";

const FLARE = CHARACTERS.lumoth.skills.find((a) => a.id === "radiant-flare")!;

/** Anything callable, chainable and readable: a stand-in for Phaser objects. */
function deep(overrides: Record<string | symbol, unknown> = {}): any {
  return new Proxy(function () {}, {
    get: (_t, key) =>
      key in overrides ? overrides[key] : key === "then" ? undefined : deep(),
    apply: () => deep(),
  });
}
/** A scene that notes how wide each ellipse is stroked. */
function fakeScene() {
  const widths: number[] = [];
  const graphics = () => {
    const g: any = new Proxy(
      {},
      {
        get: (_t, key) =>
          key === "scene"
            ? scene
            : (...a: number[]) => {
                if (key === "strokeEllipse") widths.push(a[2]);
                return g;
              },
      },
    );
    return g;
  };
  const scene: any = deep({
    events: {
      on: () => undefined,
      once: () => undefined,
      off: () => undefined,
    },
    add: deep({ graphics, image: () => deep() }),
    cameras: {
      main: { width: 1280, height: 720, zoom: 1, shake: () => undefined },
    },
    tweens: {
      addCounter: (cfg: {
        onUpdate: (t: { getValue(): number }) => void;
        onComplete: () => void;
      }) => {
        for (const v of [0, 0.5, 1]) cfg.onUpdate({ getValue: () => v });
        cfg.onComplete();
      },
    },
  });
  return { scene, graphics, widths };
}
/** The widest edge drawn as a flare hung at (500, 300) goes off. */
function burstWidth(wide: number) {
  const { scene, graphics, widths } = fakeScene();
  const zone: any = {
    id: 1,
    owner: "me",
    x: 500.4,
    y: 300,
    radius: FLARE.radius * wide,
    until: 2,
    color: 0x86f0c0,
    ability: { ...FLARE, explosion: FLARE.explosion! * wide },
  };
  drawZone(graphics(), zone, 1, 1000, false);
  widths.length = 0;
  // The event names the ability only, at its usual size.
  playImpact(scene, FLARE, 500, 300, 0x86f0c0, false);
  return Math.max(...widths);
}

it("bursts over the floor its zone hits: 25% wider when Kindled", () => {
  expect(burstWidth(1)).toBeCloseTo(2 * FLARE.explosion!, 0);
  expect(burstWidth(1.25)).toBeCloseTo(2 * FLARE.explosion! * 1.25, 0);
});
