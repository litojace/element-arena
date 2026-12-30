/**
 * Pyranda's raincoat in the film's own hand: cloth between two edges and a hem
 * that go where its shape sends them (cast/coat-shapes.ts), over its body and
 * its legs, under its near sleeve and its head. The game's red, its toggles and
 * the hood on its shoulders; no fur is ever cut by it, and it by no fur.
 */
import { CHAMPION_OUTLINE } from "../../../../../apps/client/src/art-outline";
import { mixHex } from "../../../../../apps/client/src/champion-markings";
import { smooth } from "../../../../../apps/client/src/champion-redesign/kit";
import { placeOf } from "../../../engine/arms";
import { onTorso } from "../../../engine/on-torso";
import type { Placed } from "../../../engine/stage";
import type { Studio } from "../../../engine/studio";
import type { Draw } from "../../../engine/within";
import type { Cloth } from "../../../props/sleeve";
import type { CoatShape } from "../cast/coat-shapes";

export interface CoatCloth {
  cloth: Cloth;
  /** The hood's lining, and the toggles. */
  lining: Cloth;
  ink: string;
}
type At = readonly [number, number];
/** How wide a fold is where it is deepest: its shade, its line, and the light
 *  on its upper side. */
const FOLD = { soft: 6.5, line: 2, lit: 1.3 } as const,
  /** The turned hem: how high, and where the flap is from the first edge to
   *  the last, from the side and from us. */
  TURNED = 2.6,
  FLAP = { side: 0.2, front: 0.6 } as const,
  TOGGLES = { side: [0.9], front: [0.48, 0.9] } as const;

/** The pen in the body's own art units, as its torso is just now. */
function penOnTorso(
  c: CanvasRenderingContext2D,
  studio: Studio,
  p: Placed,
): void {
  const at = (x: number, y: number) =>
      placeOf(studio, p, onTorso(studio.figures, p.id, { x, y })),
    LONG = 100,
    o = at(0, 0),
    x = at(LONG, 0),
    y = at(0, LONG);
  c.transform(
    ...([(x.x - o.x) / LONG, (x.y - o.y) / LONG] as const),
    ...([(y.x - o.x) / LONG, (y.y - o.y) / LONG] as const),
    ...([o.x, o.y] as const),
  );
}
const line = (points: readonly At[]) =>
  smooth(
    points.map(([x, y]) => [x, y]),
    false,
  );
/** A fold: it comes in fast and runs out slowly, to nothing at both ends. */
function tapered(points: readonly At[], wide: number) {
  const STEPS = 14,
    sides: [At[], At[]] = [[], []];
  const at = (k: number): At => {
    // (Three points: one bend.)
    const [a, by, b] = points,
      m = 1 - k,
      mid = (i: 0 | 1) => 2 * by[i] - (a[i] + b[i]) / 2,
      on = (i: 0 | 1) => m * m * a[i] + 2 * m * k * mid(i) + k * k * b[i];
    return [on(0), on(1)];
  };
  for (let i = 0; i <= STEPS; i++) {
    const k = i / STEPS,
      [x, y] = at(k),
      [nx, ny] = at(Math.min(1, k + 0.01)),
      [px, py] = at(Math.max(0, k - 0.01)),
      long = Math.hypot(nx - px, ny - py) || 1,
      half = (wide / 2) * Math.sin(Math.PI * k ** 0.6);
    sides[0].push([
      x - ((ny - py) / long) * half,
      y + ((nx - px) / long) * half,
    ]);
    sides[1].push([
      x + ((ny - py) / long) * half,
      y - ((nx - px) / long) * half,
    ]);
  }
  const path = new Path2D();
  for (const [x, y] of [...sides[0], ...sides[1].reverse()]) path.lineTo(x, y);
  path.closePath();
  return path;
}
/** Along a line of points, 0 at its first and 1 at its last. */
function along(points: readonly At[], k: number): At {
  const at = Math.min(points.length - 1.001, k * (points.length - 1)),
    i = Math.floor(at),
    [a, b] = [points[i], points[i + 1]];
  return [a[0] + (b[0] - a[0]) * (at - i), a[1] + (b[1] - a[1]) * (at - i)];
}
/** On the cloth: `u` from the first edge to the last, `v` from neck to hem. */
function on({ first, hem, last }: CoatShape, u: number, v: number): At {
  const [a, b] = [along(first, v), along(last, v)],
    low = along(hem, u),
    ends = [first.at(-1)!, last.at(-1)!],
    sags = low[1] - (ends[0][1] + (ends[1][1] - ends[0][1]) * u);
  return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + sags * v];
}
const whole = ({ first, hem, last }: CoatShape) =>
  new Path2D(
    `${line(first)}${line(hem).replace("M", "L")}${line([...last].reverse()).replace("M", "L")}Z`,
  );

function drawCloth(
  c: CanvasRenderingContext2D,
  shape: CoatShape,
  { cloth: { base, light, deep }, ink }: CoatCloth,
  { fromUs, closed }: { fromUs: boolean; closed: boolean },
) {
  const all = whole(shape),
    stroke = (d: string, color: string, wide: number, strong = 1) => {
      c.save();
      c.globalAlpha *= strong;
      c.strokeStyle = color;
      c.lineWidth = wide;
      c.stroke(new Path2D(d));
      c.restore();
    };
  c.save();
  c.lineCap = c.lineJoin = "round";
  // (Its line first, as wide again: only what stands past the cloth shows.)
  c.strokeStyle = ink;
  c.lineWidth = CHAMPION_OUTLINE * 2;
  c.stroke(all);
  const xs = shape.hem.map(([x]) => x),
    fill = c.createLinearGradient(Math.min(...xs), 118, Math.max(...xs), 132);
  for (const [at, color] of [
    [0, mixHex(base, light, 0.42)],
    [0.2, mixHex(base, light, 0.5)],
    [0.48, base],
    [0.85, mixHex(base, deep, 0.6)],
    [1, mixHex(base, deep, 0.75)],
  ] as const)
    fill.addColorStop(at, color);
  c.fillStyle = fill;
  c.fill(all);
  c.save();
  c.clip(all);
  // The head's shade on its shoulders.
  const shade = c.createLinearGradient(0, 108, 0, 128);
  shade.addColorStop(0, `${deep}cc`);
  shade.addColorStop(1, `${deep}00`);
  c.fillStyle = shade;
  c.fillRect(0, 60, 200, 70);
  for (const fold of shape.folds) {
    const lit = fold.map(([x, y]): At => [x - 1.1, y - 1]);
    for (const [path, color, strong] of [
      [tapered(fold, FOLD.soft), deep, 0.35],
      [tapered(fold, FOLD.line), deep, 0.95],
      [tapered(lit, FOLD.lit), light, 0.45],
    ] as const) {
      c.globalAlpha = strong;
      c.fillStyle = color;
      c.fill(path);
      c.globalAlpha = 1;
    }
  }
  if (closed) {
    const u = fromUs ? FLAP.front : FLAP.side,
      flap = [0, 0.25, 0.5, 0.75, 1.02].map((v) => on(shape, u, v));
    stroke(line(flap), deep, 3.2, 0.3);
    stroke(line(flap), deep, 1.2, 0.85);
  }
  const hem = line(shape.hem);
  stroke(hem, deep, (TURNED + 1) * 2, 0.8);
  stroke(hem, mixHex(base, light, 0.22), TURNED * 2);
  c.restore();
  c.restore();
}
function drawToggle(
  c: CanvasRenderingContext2D,
  [x, y]: At,
  { base, light, deep }: Cloth,
) {
  c.save();
  c.translate(x, y);
  c.beginPath();
  c.ellipse(0, 0, 4, 2.2, 0, 0, Math.PI * 2);
  c.fillStyle = base;
  c.strokeStyle = deep;
  c.lineWidth = 2;
  c.stroke();
  c.fill();
  c.beginPath();
  c.ellipse(-0.8, -0.7, 1.8, 0.6, 0, 0, Math.PI * 2);
  c.fillStyle = light;
  c.fill();
  c.restore();
}
/** The hood, thrown back: one soft roll on each side of the neck, as the game
 *  cuts it (rainy-day/props/hood-down.ts). */
const NECK = { side: 84, front: 100 } as const,
  FAR = 0.6,
  NEAR = 0.78;
function drawHood(
  c: CanvasRenderingContext2D,
  { cloth, lining, ink }: CoatCloth,
  fromUs: boolean,
) {
  const x = fromUs ? NECK.front : NECK.side;
  for (const way of [-1, 1] as const) {
    const s = way * (fromUs ? 1 : way < 0 ? FAR : NEAR),
      at = (dx: number, y: number) => `${x + s * dx} ${y}`,
      roll = new Path2D(
        `M${at(1, 125)}Q${at(3, 113)} ${at(16, 106)}L${at(31, 107)}Q${at(35, 118)} ${at(24, 126)}Q${at(12, 131)} ${at(1, 125)}Z`,
      ),
      inside = new Path2D(
        `M${at(-1, 126)}Q${at(3, 111)} ${at(16, 103)}L${at(26, 103)}Q${at(12, 112)} ${at(7, 127)}Z`,
      ),
      light = c.createLinearGradient(x - 30, 108, x + 32, 129);
    light.addColorStop(0, mixHex(cloth.base, cloth.light, 0.45));
    light.addColorStop(0.55, cloth.base);
    light.addColorStop(1, mixHex(cloth.base, cloth.deep, 0.6));
    c.save();
    c.lineJoin = "round";
    c.strokeStyle = ink;
    c.lineWidth = CHAMPION_OUTLINE * 2;
    c.stroke(roll);
    c.fillStyle = light;
    c.fill(roll);
    c.clip(roll);
    c.fillStyle = lining.base;
    c.fill(inside);
    c.strokeStyle = cloth.deep;
    c.lineWidth = 1.2;
    c.stroke(inside);
    c.restore();
  }
}
/** From behind it hangs in one deep fold. */
function drawHoodBehind(
  c: CanvasRenderingContext2D,
  { cloth, ink }: CoatCloth,
) {
  const hood = new Path2D(
    "M68 107Q100 115 132 107Q137 122 122 133Q110 143 100 143Q90 143 78 133Q63 122 68 107Z",
  );
  c.save();
  c.lineJoin = "round";
  c.strokeStyle = ink;
  c.lineWidth = CHAMPION_OUTLINE * 2;
  c.stroke(hood);
  const light = c.createLinearGradient(70, 110, 130, 140);
  light.addColorStop(0, mixHex(cloth.base, cloth.light, 0.3));
  light.addColorStop(1, mixHex(cloth.base, cloth.deep, 0.5));
  c.fillStyle = light;
  c.fill(hood);
  c.strokeStyle = cloth.deep;
  c.lineWidth = 1.3;
  c.stroke(new Path2D("M100 121V143"));
  c.restore();
}

export const softCoat =
  (studio: Studio, p: Placed, shape: CoatShape, coat: CoatCloth): Draw =>
  (c) => {
    const facing = studio.figures.facing(p.id),
      behind = facing === "up",
      fromUs = facing === "down" || behind;
    c.save();
    penOnTorso(c, studio, p);
    drawCloth(c, shape, coat, { fromUs, closed: !behind });
    if (behind) drawHoodBehind(c, coat);
    else {
      const u = fromUs ? 0.5 : FLAP.side - 0.09;
      for (const v of TOGGLES[fromUs ? "front" : "side"])
        drawToggle(c, on(shape, u, v), coat.lining);
      if (!shape.hoodless) drawHood(c, coat, fromUs);
    }
    c.restore();
  };
