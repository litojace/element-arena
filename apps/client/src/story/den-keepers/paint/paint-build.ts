/**
 * The Keepers' and their perches' pictures (docs/den-keepers.md, "Painted
 * once"): each part is painted from its boss's rig at PX px a drawing unit,
 * trimmed to what it shows, and packed with its Keeper's other parts on one
 * sheet. scripts/keeper-paint runs this in a browser page and saves the
 * sheets and their boxes into `keepers/painted/`; the game only shows them.
 */
import type { PaintedPart } from "../parts";
import type { Ctx } from "../../../lobby-dens/paint-kit";
import { KEEPER_SIZE } from "../spots/size";
import { LOOKS } from "./looks";
import { FURNITURE, PERCHES } from "./furniture";
import type { KeeperPart } from "./looks";

/** Sheet px a drawing unit: sharp on a 3x phone (1.6) and a 2x desktop (2.5). */
export const PX = 2;
/** The room a part is painted in, round the feet (drawing units). */
const ROOM = { x: 130, up: 190, down: 120 };
const GAP = 2;

export interface PaintedSheet {
  id: string;
  /** The sheet as a PNG data URL. */
  png: string;
  w: number;
  h: number;
  parts: PaintedPart[];
}

function canvasOf(w: number, h: number) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error(`keeper paint: no canvas ${w}×${h}`);
  return { canvas, ctx };
}

interface SheetPart {
  name: string;
  /** Drawing units a unit of its painter: a Keeper is drawn KEEPER_SIZE. */
  size: number;
  paint(c: Ctx): void;
}
const sized =
  (size: number) =>
  ({ name, paint }: { name: string; paint(c: Ctx): void }): SheetPart => ({
    name,
    size,
    paint,
  });

/** Paint one part and cut it to its own pixels. */
function cut(sheet: string, { name, size, paint }: SheetPart) {
  const W = ROOM.x * 2 * PX,
    H = (ROOM.up + ROOM.down) * PX;
  const { canvas, ctx } = canvasOf(W, H);
  const k = PX * size;
  ctx.setTransform(k, 0, 0, k, ROOM.x * PX, ROOM.up * PX);
  paint(ctx);
  const { data } = ctx.getImageData(0, 0, W, H);
  let x0 = W,
    y0 = H,
    x1 = -1,
    y1 = -1;
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++)
      if (data[(y * W + x) * 4 + 3] > 2) {
        x0 = Math.min(x0, x);
        x1 = Math.max(x1, x);
        y0 = Math.min(y0, y);
        y1 = Math.max(y1, y);
      }
  if (x1 < 0) throw new Error(`keeper paint: ${sheet} ${name} is empty`);
  if (x0 === 0 || y0 === 0 || x1 === W - 1 || y1 === H - 1)
    throw new Error(`keeper paint: ${sheet} ${name} is cut by its room`);
  // Whole drawing units, so a part's box is never half a pixel off.
  x0 -= x0 % PX;
  y0 -= y0 % PX;
  const w = Math.ceil((x1 + 1 - x0) / PX) * PX,
    h = Math.ceil((y1 + 1 - y0) / PX) * PX;
  return { name, canvas, x0, y0, w, h };
}

function sheetOf(id: string, parts: readonly SheetPart[]): PaintedSheet {
  const cuts = parts.map((p) => cut(id, p));
  const width = Math.max(520, ...cuts.map((c) => c.w + GAP * 2));
  let x = GAP,
    y = GAP,
    row = 0;
  // Tallest first keeps the rows tight; the list itself keeps its order.
  const at = new Map<string, { u: number; v: number }>();
  for (const c of [...cuts].sort((a, b) => b.h - a.h)) {
    if (x + c.w + GAP > width) {
      x = GAP;
      y += row + GAP;
      row = 0;
    }
    at.set(c.name, { u: x, v: y });
    x += c.w + GAP;
    row = Math.max(row, c.h);
  }
  const { canvas, ctx } = canvasOf(width, y + row + GAP);
  const placed = cuts.map((c) => {
    const { u, v } = at.get(c.name)!;
    ctx.drawImage(c.canvas, c.x0, c.y0, c.w, c.h, u, v, c.w, c.h);
    return {
      name: c.name,
      x: c.x0 / PX - ROOM.x,
      y: c.y0 / PX - ROOM.up,
      w: c.w / PX,
      h: c.h / PX,
      u: u / PX,
      v: v / PX,
    };
  });
  return {
    id,
    png: canvas.toDataURL("image/png"),
    w: canvas.width / PX,
    h: canvas.height / PX,
    parts: placed,
  };
}

/** Not in a Keeper's shade: faces over the one at rest, light, its seat. */
const NO_SHADE = /blink|tap|halo|zz|glints|puddle|^back$|^front$|^paw$/;
/** Its shade on the wall behind it: its outline, soft (place.ts sets it off). */
function shadeOf(look: readonly KeeperPart[]): KeeperPart {
  return {
    name: "shade",
    paint(c) {
      const { width, height } = c.canvas;
      const { canvas, ctx } = canvasOf(width, height);
      ctx.setTransform(c.getTransform());
      for (const part of look) if (!NO_SHADE.test(part.name)) part.paint(ctx);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalCompositeOperation = "source-in";
      ctx.fillStyle = "rgba(24,12,20,.34)";
      ctx.fillRect(0, 0, width, height);
      c.save();
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.filter = `blur(${1.6 * PX}px)`;
      c.drawImage(canvas, 0, 0);
      c.restore();
    },
  };
}

const named = (painters: Record<string, (c: Ctx) => void>) =>
  Object.entries(painters).map(([name, paint]) => ({ name, paint }));

export function paintKeepers(): PaintedSheet[] {
  return [
    ...Object.entries(LOOKS).map(([id, look]) => {
      const parts = look();
      return sheetOf(id, [...parts, shadeOf(parts)].map(sized(KEEPER_SIZE)));
    }),
    sheetOf("perches", [
      ...named(PERCHES).map(sized(KEEPER_SIZE)),
      ...named(FURNITURE).map(sized(1)),
    ]),
  ];
}
