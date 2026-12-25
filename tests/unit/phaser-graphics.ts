import { createRequire } from "node:module";
import { TransformMatrix } from "./phaser-pipeline";

/**
 * Phaser's own Graphics (3.90) in Node, on layers without a screen: what it
 * writes and what its Canvas renderer paints can then be read back.
 */
const require = createRequire(import.meta.url);

/** Phaser looks at the browser as it loads: as much of one as it reads. */
function loadGraphics() {
  const context = {
      drawImage() {},
      fillRect() {},
      putImageData() {},
      getImageData: () => ({ data: [0, 0, 0, 0] }),
    },
    element = () => ({
      style: {},
      getContext: (kind: string) => (kind === "2d" ? context : null),
      canPlayType: () => "",
    });
  const browser: Record<string, unknown> = {
    window: {},
    document: { documentElement: {}, createElement: element },
    HTMLCanvasElement: class {},
    Image: class {},
    WEBGL_RENDERER: true,
    CANVAS_RENDERER: true,
  };
  const before = Object.keys(browser).map(
    (name) =>
      [name, Object.getOwnPropertyDescriptor(globalThis, name)] as const,
  );
  Object.assign(globalThis, browser);
  try {
    return require("phaser/src/gameobjects/graphics/Graphics");
  } finally {
    for (const [name, was] of before)
      if (was) Object.defineProperty(globalThis, name, was);
      else delete (globalThis as Record<string, unknown>)[name];
  }
}
export const PhaserGraphics = loadGraphics();
/** Phaser.CANVAS and Phaser.WEBGL. */
export type RendererType = 1 | 2;

/** An empty layer of a game that draws with `type`. */
export function layerOf(type: RendererType) {
  const g = Object.create(PhaserGraphics.prototype);
  return Object.assign(g, {
    scene: { sys: { game: { renderer: { type } } } },
    commandBuffer: [] as number[],
    alpha: 1,
  });
}

/** What Phaser's Canvas renderer does with a layer's list, call by call. */
export function canvasCalls(g: ReturnType<typeof layerOf>) {
  const calls: unknown[][] = [],
    ctx = new Proxy({} as Record<string, unknown>, {
      get:
        (_, name) =>
        (...args: unknown[]) =>
          void calls.push([name, ...args]),
      set: (_, name, value) => {
        calls.push([name, "=", value]);
        return true;
      },
    });
  const camera = {
    alpha: 1,
    scrollX: 0,
    scrollY: 0,
    matrix: new TransformMatrix(),
    addToRenderList() {},
  };
  g.renderCanvas({ blendModes: [] }, g, camera, null, ctx, false);
  return calls;
}
