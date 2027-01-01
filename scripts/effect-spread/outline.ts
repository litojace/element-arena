import { canvasGraphics } from "../../apps/client/src/skins/fx-canvas";

type Point = readonly [x: number, y: number];
/** How far left and right of the middle something is painted. */
export interface Reach {
  left: number;
  right: number;
}

/** The box round what is painted: how far it goes each way from the middle. */
export interface InkBox extends Reach {
  up: number;
  down: number;
}

/** Points on a whole circle. */
const ROUND = 48;

/**
 * A 2D context that keeps the outline of what is painted at `faintest`
 * alpha or more, and says how far to each side it goes at given heights.
 */
export function outlineRecorder(faintest: number) {
  const painted: { lines: Point[][]; pad: number }[] = [];
  let lines: Point[][] = [];
  const curve = (
    [x, y, rx, ry]: number[],
    start: number,
    end: number,
  ): Point[] => {
    const n = Math.max(2, Math.ceil((Math.abs(end - start) / 6.283) * ROUND));
    return Array.from({ length: n + 1 }, (_, i) => {
      const angle = start + ((end - start) * i) / n;
      return [x + Math.cos(angle) * rx, y + Math.sin(angle) * ry] as const;
    });
  };
  const paint = (pad: number, style: unknown) => {
    const alpha = Number(/([\d.eE+-]+)\)$/.exec(String(style))?.[1] ?? 1);
    if (alpha >= faintest) painted.push({ lines, pad });
  };
  const draw: Record<string, (...a: number[]) => void> = {
    beginPath: () => void (lines = []),
    moveTo: (x, y) => void lines.push([[x, y]]),
    lineTo: (x, y) => {
      if (lines.length) lines.at(-1)!.push([x, y]);
      else lines.push([[x, y]]);
    },
    closePath: () => {
      const line = lines.at(-1);
      if (line?.length) line.push(line[0]);
    },
    arc: (x, y, r, start, end) =>
      void lines.push(curve([x, y, r, r], start, end)),
    ellipse: (x, y, rx, ry) =>
      void lines.push(curve([x, y, rx, ry], 0, Math.PI * 2)),
    fillRect: (x, y, w, h) => {
      lines = [
        [
          [x, y],
          [x + w, y],
          [x + w, y + h],
          [x, y + h],
          [x, y],
        ],
      ];
      paint(0, state.fillStyle);
    },
    fill: () => paint(0, state.fillStyle),
    stroke: () => paint(Number(state.lineWidth) / 2, state.strokeStyle),
  };
  const state: Record<string, unknown> = { lineWidth: 1 };
  const ctx = new Proxy(state, {
    get: (target, key: string) => draw[key] ?? target[key] ?? (() => {}),
  });
  return {
    g: canvasGraphics(ctx as unknown as CanvasRenderingContext2D),
    /** The reach of all that is painted from `top` down to `bottom` (y). */
    reach(top: number, bottom: number): Reach {
      const reach = { left: 0, right: 0 };
      const see = (x: number, pad: number) => {
        reach.left = Math.max(reach.left, pad - x);
        reach.right = Math.max(reach.right, x + pad);
      };
      for (const { lines, pad } of painted)
        for (const line of lines)
          for (let i = 0; i < line.length; i++) {
            const a = line[i],
              b = line[i + 1] ?? a;
            // The part of this side between the two heights.
            const y0 = Math.max(top - pad, Math.min(a[1], b[1])),
              y1 = Math.min(bottom + pad, Math.max(a[1], b[1]));
            if (y0 > y1) continue;
            const at = (y: number) =>
              a[1] === b[1]
                ? undefined
                : a[0] + ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]);
            see(at(y0) ?? a[0], pad);
            see(at(y1) ?? b[0], pad);
          }
      return reach;
    },
    /** The box round all that is painted. */
    box(): InkBox {
      const box = { left: 0, right: 0, up: 0, down: 0 };
      for (const { lines, pad } of painted)
        for (const line of lines)
          for (const [x, y] of line) {
            box.left = Math.max(box.left, pad - x);
            box.right = Math.max(box.right, x + pad);
            box.up = Math.max(box.up, pad - y);
            box.down = Math.max(box.down, y + pad);
          }
      return box;
    },
  };
}
