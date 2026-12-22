/** A stand-in for the battle's scene, for tests of what an ultimate draws. */

/** Anything callable, chainable and readable: a stand-in for Phaser objects. */
export function deep(overrides: Record<string | symbol, unknown> = {}): any {
  return new Proxy(function () {}, {
    get: (_t, key) =>
      key in overrides ? overrides[key] : key === "then" ? undefined : deep(),
    apply: () => deep(),
  });
}
/**
 * A scene that notes how wide each ellipse is stroked and how far each arc
 * reaches. Its tweens run through at once, at three moments.
 */
export function fakeScene() {
  const widths: number[] = [],
    arcs: number[] = [];
  const graphics = () => {
    const g: any = new Proxy(
      {},
      {
        get: (_t, key) =>
          key === "scene"
            ? scene
            : (...a: number[]) => {
                if (key === "strokeEllipse") widths.push(a[2]);
                if (key === "arc") arcs.push(a[2]);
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
  return { scene, graphics, widths, arcs };
}
