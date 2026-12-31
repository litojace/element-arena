import { fireBox } from "./fire-boxes";

/** A picture of painted fire as the effects engine placed it. */
export interface Placed {
  texture: string;
  frame: string;
  x: number;
  y: number;
  alpha: number;
  depth: number;
  corners: { x: number; y: number }[];
  colors: number[];
}

/**
 * A stand-in for the images the effects engine keeps, its glows' too: anything
 * they are told is taken. `place` is told of each picture of fire
 * (battle/fx-pictures.ts) as it is shown.
 */
export function fakeImage(place: (placed: Placed) => void): any {
  const now = {
    ...{ texture: "", frame: "", x: 0, y: 0, alpha: 1, rotation: 0 },
    ...{ originX: 0, originY: 0, scaleX: 1, scaleY: 1 },
  };
  /** The engine sets its depth last: what was told of then has it too. */
  let shown: Placed | undefined;
  const show = () => {
    const box = fireBox(now);
    if (box) place((shown = { ...now, ...box, depth: own.depth as number }));
  };
  const set = (more: Partial<typeof now>) => (Object.assign(now, more), image);
  const own: Record<string | symbol, unknown> = {
    depth: 0,
    displayWidth: 0,
    displayHeight: 0,
    setTexture: (texture: string, frame?: string) =>
      set({ texture: String(texture), frame: String(frame) }),
    setOrigin: (originX: number, originY: number) => set({ originX, originY }),
    setPosition: (x: number, y: number) => set({ x, y }),
    setScale: (scaleX: number, scaleY: number) => set({ scaleX, scaleY }),
    setRotation: (rotation: number) => set({ rotation }),
    setAlpha: (alpha: number) => set({ alpha }),
    setDepth: (depth: number) => {
      own.depth = depth;
      if (shown) shown.depth = depth;
      return image;
    },
    setVisible: (visible: boolean) => {
      if (visible) show();
      return image;
    },
  };
  const image: any = new Proxy(own, {
    get: (_t, key) => (key in own ? own[key] : () => image),
  });
  return image;
}
