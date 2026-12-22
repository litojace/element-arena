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
 * A scene that notes how wide and how strongly each ellipse is stroked, how
 * far each arc reaches, each line's ends, each filled ellipse and each filled outline. Its
 * tweens run through at once, at three moments, or never where they are
 * `held`: only what a frame draws is noted.
 */
export function fakeScene({ held = false } = {}) {
  const widths: number[] = [],
    strengths: number[] = [],
    arcs: number[] = [],
    lines: number[][] = [],
    ellipses: number[][] = [],
    outlines: { x: number; y: number }[][] = [];
  const graphics = () => {
    let strength = 0;
    const g: any = new Proxy(
      {},
      {
        get: (_t, key) =>
          key === "scene"
            ? scene
            : (...a: any[]) => {
                if (key === "lineStyle") strength = a[2];
                if (key === "strokeEllipse") {
                  widths.push(a[2]);
                  strengths.push(strength);
                }
                if (key === "fillEllipse") ellipses.push(a);
                if (key === "fillPoints") outlines.push(a[0]);
                if (key === "arc") arcs.push(a[2]);
                if (key === "lineBetween") lines.push(a);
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
        if (held) return;
        for (const v of [0, 0.5, 1]) cfg.onUpdate({ getValue: () => v });
        cfg.onComplete();
      },
    },
  });
  return {
    scene,
    graphics,
    widths,
    strengths,
    arcs,
    lines,
    ellipses,
    outlines,
  };
}
