/**
 * The fight's own drawings, on a tile. A skill's effect draws its thing with
 * a Phaser layer (`g`); this pen takes the same calls and writes them down as
 * SVG, so a tile shows the very shape, colours and layers players see in the
 * battle, drawn by the same code. Painter only.
 */
import type { Vec } from "@arena/shared";
import type { Fx } from "../fx-engine";
import type { G } from "../fx-kits";
import { mixColour } from "../animation/colour-cycle";
import { lin } from "./paint";

interface Place {
  x: number;
  y: number;
}
export const hex = (color: number) => `#${color.toString(16).padStart(6, "0")}`;
const n = (value: number) => Number(value.toFixed(2));

/** The near-black the effects outline with: a tile's outline is the thing's
 * own dark shade instead. */
const INKS = new Set([0x17132b, 0x14122b, 0x3c2350]);
/** How far a tone is lit at its top and shaded at its foot. */
const LIT = 0.12,
  SHADED = 0.1;

/** An outline of this many points is a round one. */
const ROUND = 18;

class FightPen {
  private art = "";
  /** Lines drawn one after another, by their pen: each run is one path, so a
   * thread laid in short pieces has no seams. */
  private lines = new Map<string, Place[][]>();
  private fill = "";
  private pen = "";

  constructor(private readonly ink: string) {}

  private tone(color: number) {
    return INKS.has(color) ? this.ink : hex(color);
  }
  fillStyle(color: number, alpha = 1) {
    const paint =
      INKS.has(color) || alpha < 1
        ? this.tone(color)
        : lin(
            [
              hex(mixColour(color, 0xffffff, LIT)),
              hex(color),
              hex(mixColour(color, 0x17132b, SHADED)),
            ],
            [0.2, 0, 0.6, 1],
          );
    this.fill = `fill="${paint}"${alpha < 1 ? ` fill-opacity="${n(alpha)}"` : ""}`;
    return this;
  }
  lineStyle(width: number, color: number, alpha = 1) {
    this.pen = `fill="none" stroke="${this.tone(color)}" stroke-width="${n(width)}" stroke-linejoin="round" stroke-linecap="round"${alpha < 1 ? ` stroke-opacity="${n(alpha)}"` : ""}`;
    return this;
  }
  private outline(points: readonly Place[], closed: boolean) {
    if (closed && points.length >= ROUND) return this.round(points);
    return `M${points.map(({ x, y }) => `${n(x)} ${n(y)}`).join("L")}${closed ? "Z" : ""}`;
  }
  /** A round outline given in short straight steps, its corners smoothed. */
  private round(points: readonly Place[]) {
    const middle = (i: number) => {
      const [a, b] = [points[i]!, points[(i + 1) % points.length]!];
      return `${n((a.x + b.x) / 2)} ${n((a.y + b.y) / 2)}`;
    };
    const turns = points
      .slice(1)
      .map(({ x, y }, i) => `Q${n(x)} ${n(y)} ${middle(i + 1)}`);
    const { x, y } = points[0]!;
    return `M${middle(0)}${turns.join("")}Q${n(x)} ${n(y)} ${middle(0)}Z`;
  }
  fillPoints(points: readonly Place[]) {
    return this.add(`<path d="${this.outline(points, true)}" ${this.fill}/>`);
  }
  strokePoints(points: readonly Place[], closed = false, end = false) {
    return this.add(
      `<path d="${this.outline(points, closed || end)}" ${this.pen}/>`,
    );
  }
  fillTriangle(...[ax, ay, bx, by, cx, cy]: number[]) {
    return this.fillPoints([
      { x: ax!, y: ay! },
      { x: bx!, y: by! },
      { x: cx!, y: cy! },
    ]);
  }
  lineBetween(ax: number, ay: number, bx: number, by: number) {
    const runs = this.lines.get(this.pen) ?? [];
    this.lines.set(this.pen, runs);
    const end = runs.at(-1)?.at(-1);
    if (end?.x === ax && end.y === ay) runs.at(-1)!.push({ x: bx, y: by });
    else
      runs.push([
        { x: ax, y: ay },
        { x: bx, y: by },
      ]);
    return this;
  }
  private add(shape: string) {
    const lines = [...this.lines].map(
      ([pen, runs]) =>
        `<path d="${runs.map((run) => this.outline(run, false)).join("")}" ${pen}/>`,
    );
    this.lines.clear();
    this.art += lines.join("") + shape;
    return this;
  }
  /** A still drawing put elsewhere, wider or higher (still-drawings.ts):
   * groups open inside `save` and close at `restore`. */
  private groups: number[] = [];
  save() {
    this.groups.push(0);
    return this.add("");
  }
  private group(transform: string) {
    this.groups.push((this.groups.pop() ?? 0) + 1);
    return this.add(`<g transform="${transform}">`);
  }
  translateCanvas(x: number, y: number) {
    return this.group(`translate(${n(x)} ${n(y)})`);
  }
  scaleCanvas(x: number, y: number) {
    return this.group(`scale(${n(x)} ${n(y)})`);
  }
  restore() {
    return this.add("</g>".repeat(this.groups.pop() ?? 0));
  }
  /** All it has drawn. */
  svg() {
    return this.add("").art;
  }
  private oval(x: number, y: number, wide: number, high: number) {
    return `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(wide / 2)}" ry="${n(high / 2)}"`;
  }
  fillEllipse(x: number, y: number, wide: number, high: number) {
    return this.add(`${this.oval(x, y, wide, high)} ${this.fill}/>`);
  }
  strokeEllipse(x: number, y: number, wide: number, high: number) {
    return this.add(`${this.oval(x, y, wide, high)} ${this.pen}/>`);
  }
  fillCircle(x: number, y: number, r: number) {
    return this.fillEllipse(x, y, r * 2, r * 2);
  }
  strokeCircle(x: number, y: number, r: number) {
    return this.strokeEllipse(x, y, r * 2, r * 2);
  }
  fillRect(x: number, y: number, wide: number, high: number) {
    return this.fillPoints([
      { x, y },
      { x: x + wide, y },
      { x: x + wide, y: y + high },
      { x, y: y + high },
    ]);
  }
  /** A path laid step by step, as Phaser keeps one between begin and stroke. */
  private laid: Place[] = [];
  private shut = false;
  beginPath() {
    this.laid = [];
    this.shut = false;
    return this;
  }
  moveTo(x: number, y: number) {
    this.laid = [{ x, y }];
    return this;
  }
  lineTo(x: number, y: number) {
    this.laid.push({ x, y });
    return this;
  }
  arc(x: number, y: number, r: number, from: number, to: number, back = false) {
    const turn = Math.PI * 2;
    let sweep = to - from;
    if (Math.abs(sweep) < turn)
      sweep = back
        ? -(((-sweep % turn) + turn) % turn)
        : ((sweep % turn) + turn) % turn;
    for (let i = 0; i <= 32; i++) {
      const a = from + (sweep * i) / 32;
      this.laid.push({ x: x + Math.cos(a) * r, y: y + Math.sin(a) * r });
    }
    return this;
  }
  slice(...[x, y, r, from, to, back]: Parameters<FightPen["arc"]>) {
    return this.moveTo(x, y).arc(x, y, r, from, to, back).closePath();
  }
  closePath() {
    this.shut = true;
    return this;
  }
  strokePath() {
    return this.add(
      `<path d="${this.outline(this.laid, this.shut)}" ${this.pen}/>`,
    );
  }
  fillPath() {
    return this.fillPoints(this.laid);
  }
}

/** What an effect draws, in world units, its outlines in `ink`. */
export function fought(ink: string, draw: (g: G, fx: Fx) => void) {
  const pen = new FightPen(ink),
    g = pen as unknown as G,
    // One layer for every height, at the High level, standing still.
    fx = {
      lavish: true,
      reduced: false,
      time: 0,
      solid: g,
      ground: g,
      floorSolid: g,
      stand: () => g,
      resting: ({ x, y }: Vec) => ({ x, y, ground: y, up: 0 }),
      restLayer: () => g,
      shadeLayer: () => g,
      hidesShots: () => {},
      essential: (art: () => void) => art(),
    } as unknown as Fx;
  draw(g, fx);
  return pen.svg();
}
