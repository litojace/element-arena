import { canvasGraphics } from "../../apps/client/src/skins/fx-canvas";

/**
 * Phaser reads a shape's first point without looking: a shape of no points
 * throws there, and an error in a frame ends the game's frame loop. The
 * catalogue's canvas lets one through, so the recorder must not.
 */
function asStrictAsPhaser<T extends object>(g: T): T {
  const own = g as Record<string, (...a: unknown[]) => unknown>;
  for (const name of ["strokePoints", "fillPoints"]) {
    const draw = own[name];
    own[name] = (points, ...rest) => {
      if (!(points as unknown[]).length)
        throw new Error(`${name}: a shape of no points (Phaser throws)`);
      return draw(points, ...rest);
    };
  }
  return g;
}

/** A gradient that reads as its first stop's color: a round of light
 * (fx-canvas.ts, `softCircle`) is as strong as its middle. */
function gradient() {
  const stops: string[] = [];
  return {
    addColorStop: (_at: number, color: string) => void stops.push(color),
    toString: () => stops[0] ?? "rgba(0,0,0,0)",
  };
}

/**
 * A 2D context that records what is drawn and where. `faintest`: paint
 * weaker than this alpha is left out of the bounds (a halo nobody sees).
 */
export function recorder(faintest = 0) {
  const calls: string[] = [];
  let minX = Infinity,
    maxX = -Infinity,
    minY = Infinity,
    maxY = -Infinity,
    line = 0,
    strongest = 0;
  const points: [number, number, number][] = [];
  // The current path's shapes, counted once it is filled (as drawn) or
  // stroked (half the line's width further out).
  let path: [number, number, number, number][] = [];
  const paint = (pad: number, style: unknown) => {
    const alpha = Number(/([\d.eE+-]+)\)$/.exec(String(style))?.[1] ?? 1);
    strongest = Math.max(strongest, alpha);
    if (alpha > 0.02)
      for (const [x0, y0, x1, y1] of path)
        points.push([(x0 + x1) / 2, (y0 + y1) / 2, alpha]);
    if (alpha < faintest) path = [];
    for (const [x0, y0, x1, y1] of path) {
      minX = Math.min(minX, x0 - pad);
      maxX = Math.max(maxX, x1 + pad);
      minY = Math.min(minY, y0 - pad);
      maxY = Math.max(maxY, y1 + pad);
    }
    path = [];
  };
  const ctx = new Proxy({} as Record<string, unknown>, {
    get(target, key: string) {
      if (key in target) return target[key];
      if (key === "createLinearGradient" || key === "createRadialGradient")
        return gradient;
      return (...a: number[]) => {
        calls.push(key);
        if (key === "beginPath") path = [];
        else if (key === "fill") paint(0, target.fillStyle);
        else if (key === "stroke") paint(line / 2, target.strokeStyle);
        else if (key === "arc") {
          const [x, y, r, start, end] = a;
          // A rainbow band is part of an upper half (π..2π); a circle
          // (fillCircle) is a whole turn.
          if (start >= Math.PI - 1e-9 && end <= 2 * Math.PI + 1e-9)
            calls[calls.length - 1] = "arch";
          for (let i = 0; i <= 64; i++) {
            const t = start + ((end - start) * i) / 64;
            const px = x + Math.cos(t) * r,
              py = y + Math.sin(t) * r;
            path.push([px, py, px, py]);
          }
        } else if (key === "ellipse") {
          const [x, y, rx, ry] = a;
          path.push([x - rx, y - ry, x + rx, y + ry]);
        } else if (key === "fillRect") {
          const [x, y, w, h] = a;
          path = [[x, y, x + w, y + h]];
          paint(0, target.fillStyle);
        } else if (key === "moveTo" || key === "lineTo") {
          const [x, y] = a;
          path.push([x, y, x, y]);
        }
      };
    },
    set(target, key: string, v) {
      target[key] = v;
      if (key === "lineWidth") line = v as number;
      return true;
    },
  });
  return {
    ctx: ctx as unknown as CanvasRenderingContext2D,
    g: asStrictAsPhaser(
      canvasGraphics(ctx as unknown as CanvasRenderingContext2D),
    ),
    calls,
    bounds: () => ({ minX, maxX, minY, maxY }),
    /** Points of every shape that can be seen (an ellipse: its middle), and
     * how strongly it was painted. */
    points: () => points,
    /** The strongest alpha anything was painted at. */
    strongest: () => strongest,
  };
}

/**
 * Counts the corners of every shape drawn, as Phaser makes them: it cuts
 * each into triangles again every frame, which is what a drawing costs an
 * older phone. A circle has 100 corners however small, an ellipse 32 unless
 * it asks for another number (GraphicsWebGLRenderer.js, Graphics.js, 3.90).
 */
export function cornerCounter() {
  let corners = 0;
  const g: unknown = new Proxy(
    {},
    {
      get:
        (_t, name: string) =>
        (...a: unknown[]) => {
          if (name.endsWith("Points")) corners += (a[0] as unknown[]).length;
          else if (name.endsWith("Circle") || name === "arc") corners += 100;
          else if (name.endsWith("Ellipse")) corners += (a[4] as number) ?? 32;
          else if (name.endsWith("Triangle")) corners += 3;
          else if (name.endsWith("Rect") || name === "lineBetween")
            corners += 4;
          return g;
        },
    },
  );
  return { g, corners: () => corners };
}
