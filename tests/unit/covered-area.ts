import { canvasGraphics } from "../../apps/client/src/skins/fx-canvas";

/** One cell of the grid, world units; and the room it covers round the
 *  fighter: across, over its middle and under it. */
const CELL = 3,
  ROOM = { across: 240, up: 222, down: 60 };
const WIDE = Math.ceil((ROOM.across * 2) / CELL),
  TALL = Math.ceil((ROOM.up + ROOM.down) / CELL);

type Pt = [number, number];

/**
 * How much of the picture a drawing hides, in square world units: a small
 * canvas that fills cells instead of pixels, in plain Node. A cell counts once
 * what lies on it is more than half solid, so light in the air doesn't.
 */
export function coverage(draw: (g: ReturnType<typeof canvasGraphics>) => void) {
  const solid = new Float32Array(WIDE * TALL);
  let paths: Pt[][] = [];
  const last = () => paths.at(-1) ?? (paths.push([]), paths.at(-1)!);
  const round = (
    x: number,
    y: number,
    rx: number,
    ry: number,
    from: number,
    to: number,
  ) => {
    for (let i = 0; i <= 32; i++) {
      const a = from + ((to - from) * i) / 32;
      last().push([x + Math.cos(a) * rx, y + Math.sin(a) * ry]);
    }
  };
  /** Fills every cell whose middle is inside the shapes, a row at a time. */
  const fill = (shapes: Pt[][], style: unknown) => {
    const alpha = Number(/([\d.eE+-]+)\)$/.exec(String(style))?.[1] ?? 1),
      ys = shapes.flat().map(([, y]) => y);
    if (!ys.length || alpha <= 0) return;
    const row = (y: number) => (y + ROOM.up) / CELL - 0.5,
      from = Math.max(0, Math.ceil(row(Math.min(...ys)))),
      to = Math.min(TALL - 1, Math.floor(row(Math.max(...ys))));
    for (let r = from; r <= to; r++) {
      const y = (r + 0.5) * CELL - ROOM.up,
        hits: { x: number; turn: number }[] = [];
      for (const shape of shapes)
        shape.forEach(([x1, y1], i) => {
          const [x0, y0] = shape[(i || shape.length) - 1];
          if (y0 > y !== y1 > y)
            hits.push({
              x: x0 + ((x1 - x0) * (y - y0)) / (y1 - y0),
              turn: y1 > y0 ? 1 : -1,
            });
        });
      hits.sort((a, b) => a.x - b.x);
      let turns = 0;
      hits.forEach(({ x, turn }, i) => {
        turns += turn;
        const next = hits[i + 1];
        if (!turns || !next) return;
        const col = (at: number) => (at + ROOM.across) / CELL - 0.5,
          end = Math.min(WIDE - 1, Math.floor(col(next.x)));
        for (let c = Math.max(0, Math.ceil(col(x))); c <= end; c++) {
          const cell = r * WIDE + c;
          solid[cell] = 1 - (1 - solid[cell]) * (1 - alpha);
        }
      });
    }
  };
  /** A line as the strip it covers, each of its pieces a box. */
  const stroke = (wide: number, style: unknown) =>
    fill(
      paths.flatMap((line) =>
        line.slice(1).map(([x1, y1], i): Pt[] => {
          const [x0, y0] = line[i],
            long = Math.hypot(x1 - x0, y1 - y0) || 1,
            dx = (-(y1 - y0) / long) * (wide / 2),
            dy = ((x1 - x0) / long) * (wide / 2);
          return [
            [x0 + dx, y0 + dy],
            [x1 + dx, y1 + dy],
            [x1 - dx, y1 - dy],
            [x0 - dx, y0 - dy],
          ];
        }),
      ),
      style,
    );
  const box = (x: number, y: number, w: number, h: number): Pt[] => [
    [x, y],
    [x + w, y],
    [x + w, y + h],
    [x, y + h],
  ];
  const ctx = {
    fillStyle: "",
    strokeStyle: "",
    lineWidth: 1,
    beginPath: () => void (paths = []),
    moveTo: (x: number, y: number) => void paths.push([[x, y]]),
    lineTo: (x: number, y: number) => void last().push([x, y]),
    closePath: () => {
      const shape = last();
      if (shape.length) shape.push(shape[0]);
    },
    arc: (x: number, y: number, r: number, from: number, to: number) =>
      round(x, y, r, r, from, to),
    ellipse(
      x: number,
      y: number,
      rx: number,
      ry: number,
      _turn: number,
      from: number,
      to: number,
    ) {
      round(x, y, rx, ry, from, to);
    },
    roundRect: (x: number, y: number, w: number, h: number) =>
      void paths.push(box(x, y, w, h)),
    fillRect: (x: number, y: number, w: number, h: number) =>
      fill([box(x, y, w, h)], ctx.fillStyle),
    fill: () => fill(paths, ctx.fillStyle),
    stroke: () => stroke(ctx.lineWidth, ctx.strokeStyle),
  };
  draw(canvasGraphics(ctx as unknown as CanvasRenderingContext2D));
  return solid.reduce((n, a) => n + (a > 0.5 ? 1 : 0), 0) * CELL * CELL;
}

/** The most a scene hides at any moment of its life. */
export function grandest(
  length: number,
  draw: (g: ReturnType<typeof canvasGraphics>, t: number) => void,
) {
  let area = 0,
    at = 0;
  for (let t = 0; t <= length; t += 0.1) {
    const now = coverage((g) => draw(g, t));
    if (now > area) [area, at] = [now, t];
  }
  return { area, at };
}
