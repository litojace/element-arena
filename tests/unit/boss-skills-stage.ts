// A stand-in stage for the unit tests of the bosses' redrawn attacks: what an
// attack draws, without Phaser.
import type { Snapshot } from "@arena/shared";
import type { BossCast } from "../../apps/client/src/boss-performance";
import { Stage } from "../../apps/client/src/boss-skills/kit/stage";
import type { RedrawnBoss } from "../../apps/client/src/boss-skills/switch";
import type { PicturePlace } from "../../apps/client/src/battle/fx-pictures";

export const cast = (kind: BossCast["kind"], more: Partial<BossCast> = {}) =>
  ({
    id: 7,
    kind,
    age: 0,
    angle: 0,
    x: 800,
    y: 450,
    tx: 800,
    ty: 450,
    radius: 240,
    ...more,
  }) as BossCast;
export const state = (time: number, more: object = {}) =>
  ({ time, phase: "playing", raid: { seed: 1 }, ...more }) as Snapshot;

export const depthAt = (y: number) => 2 + y / 10000;
/** What a flat drawing on the floor covered (three-cornered panes if asked for). */
export interface Flat {
  circles: { x: number; y: number; r: number }[];
  /** Filled ovals, if asked for (a round one is a circle too). */
  ovals?: { w: number; h: number }[];
  boxes: { x: number; y: number; w: number; h: number }[];
  /** Those of them on fx.ground, under every mark on the floor, if asked for. */
  ground?: { x: number; y: number; r: number }[];
  /** Circles' lines, if asked for. */
  rings?: { x: number; y: number; r: number }[];
  /** The pen each line round was drawn with, if asked for. */
  pens?: { r: number; width: number; color: number }[];
  /** Lines through points, and how strong, if asked for. */
  lines?: { points: { x: number; y: number }[]; alpha: number }[];
  /** Pieces of circles, if asked for. */
  arcs?: { x: number; y: number; r: number }[];
  triangles?: { x: number; y: number }[][];
  /** Those triangles with their paint, if asked for. */
  panes?: Pane[];
  /** Filled shapes, if asked for. */
  shapes?: { x: number; y: number }[][];
}
export interface Pane {
  corners: Place[];
  color: number;
  /** Where it is strongest, if it fades. */
  alpha: number;
}
type Place = { x: number; y: number };
/** The bands and rounds of triangles laid about (x, y), as they were painted. */
export function bandsAbout(panes: readonly Pane[], x: number, y: number) {
  const bands: { color: number; alpha: number; from: number; to: number }[] =
    [];
  for (const { corners, color, alpha } of panes) {
    const far = corners.map((p) => Math.hypot(p.x - x, p.y - y)),
      last = bands.at(-1);
    if (last?.color !== color || last.alpha !== alpha)
      bands.push({ color, alpha, from: Infinity, to: 0 });
    const band = bands.at(-1)!;
    band.from = Math.min(band.from, ...far);
    band.to = Math.max(band.to, ...far);
  }
  return bands;
}
/** The circle that three places on it make. */
function circleThrough(a: Place, b: Place, c: Place) {
  const bx = b.x - a.x,
    by = b.y - a.y,
    cx = c.x - a.x,
    cy = c.y - a.y,
    d = 2 * (bx * cy - by * cx),
    ux = (cy * (bx * bx + by * by) - by * (cx * cx + cy * cy)) / d,
    uy = (bx * (cx * cx + cy * cy) - cx * (bx * bx + by * by)) / d;
  return { x: a.x + ux, y: a.y + uy, r: Math.round(Math.hypot(ux, uy)) };
}
/** The pictures `draw` puts up, with a raider (`me`) and warnings about. */
export function pictured(
  low: boolean,
  {
    me = { x: 0, y: 0 },
    warnings = [] as object[],
    pillars = [] as object[],
    boss: sheet = "grumblecrag" as RedrawnBoss,
    flat = { circles: [], boxes: [] } as Flat,
    raid = {} as object,
    /** Reduce motion. */
    calm = false,
    time = 10,
    /** More bodies in the fight. */
    others = [] as object[],
    /** How strong each light it puts up is, if asked for. */
    glows = [] as number[],
    /** What the camera shows; all of the court without it. */
    view = undefined as
      { x: number; y: number; width: number; height: number } | undefined,
  },
  draw: (stage: Stage) => void,
) {
  /** The line being drawn point by point. */
  let path: Place[] = [];
  const placed: PicturePlace[] = [],
    boss = { id: "raid-boss", raidBoss: true, hp: 1, x: 800, y: 450, angle: 0 },
    pen = { width: 0, color: 0, alpha: 1 },
    fill = { color: 0, alpha: 1 },
    strokeCircle = (x: number, y: number, r: number) => {
      flat.rings?.push({ x, y, r });
      flat.pens?.push({ r, width: pen.width, color: pen.color });
    },
    marks: Record<string, (...at: never[]) => void> = {
      lineStyle: (width: number, color: number, alpha = 1) =>
        void Object.assign(pen, { width, color, alpha }),
      fillStyle: (color: number, alpha = 1) =>
        void Object.assign(fill, { color, alpha }),
      fillGradientStyle: (color: number, ...more: number[]) =>
        void Object.assign(fill, { color, alpha: Math.max(...more.slice(3)) }),
      strokePoints: (points: { x: number; y: number }[]) =>
        flat.lines?.push({ points, alpha: pen.alpha }),
      fillPoints: (points: { x: number; y: number }[]) =>
        flat.shapes?.push(points),
      fillCircle: (x: number, y: number, r: number) =>
        flat.circles.push({ x, y, r }),
      strokeCircle,
      // A dot or a ring of kit/round.ts; anything longer one way is no circle.
      fillEllipse: (x: number, y: number, w: number, h: number) => {
        flat.ovals?.push({ w, h });
        if (w === h) flat.circles.push({ x, y, r: w / 2 });
      },
      strokeEllipse: (x: number, y: number, w: number, h: number) =>
        void (w === h && strokeCircle(x, y, w / 2)),
      beginPath: () => void (path = []),
      moveTo: (x: number, y: number) => void path.push({ x, y }),
      lineTo: (x: number, y: number) => void path.push({ x, y }),
      strokePath: () => {
        if (path.length > 2)
          flat.arcs?.push(
            circleThrough(path[0], path[path.length >> 1], path.at(-1)!),
          );
      },
      fillRect: (x: number, y: number, w: number, h: number) =>
        flat.boxes.push({ x, y, w, h }),
      fillTriangle: (...[ax, ay, bx, by, cx, cy]: number[]) => {
        const corners = [
          { x: ax, y: ay },
          { x: bx, y: by },
          { x: cx, y: cy },
        ];
        flat.triangles?.push(corners);
        flat.panes?.push({ corners, ...fill });
      },
    },
    penOf = (does: typeof marks) => {
      const pens: object = new Proxy(
        {},
        {
          get:
            (_, name) =>
            (...at: never[]) => {
              does[String(name)]?.(...at);
              return pens;
            },
        },
      );
      return pens;
    },
    ink = penOf(marks),
    ground = penOf({
      ...marks,
      fillCircle: (x: number, y: number, r: number) => {
        flat.circles.push({ x, y, r });
        flat.ground?.push({ x, y, r });
      },
    }),
    fx = {
      scene: {
        cameras: { main: { worldView: view } },
        game: { loop: { frame: 1 } },
      },
      lavish: !low && !calm,
      reduced: calm,
      floorSolid: ink,
      floor: ink,
      ground,
      g: ink,
      solid: ink,
      stand: () => ink,
      essential: (warn: () => void) => warn(),
      depthAt,
      standDepth: (ground: number) => depthAt(ground - 21),
      picture: (p: PicturePlace) => placed.push(p),
    };
  draw(
    new Stage(
      fx as never,
      (_x, _y, _r, _color, alpha) => void glows.push(alpha),
      state(time, {
        events: [],
        raid: { seed: 1, phase: 3, pillars, warnings, ...raid },
        players: [boss, { id: "me", hp: 100, ...me }, ...others],
      }),
      boss as never,
      sheet,
      low,
      {
        transformPoint: (px: number, py: number) => ({ x: px, y: py }),
        scaleX: 1,
        scaleY: 1,
      } as never,
    ),
  );
  return placed;
}
