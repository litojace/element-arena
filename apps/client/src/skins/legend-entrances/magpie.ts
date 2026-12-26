import { mix } from "../fx-timing";
import {
  curveAt,
  disc,
  limb,
  solidShape,
  turned,
  type G,
  type Pt,
  type Stage,
} from "../signature/shapes";

/** A magpie's own colours: black with a blue sheen, white, a green tail. */
const BLACK = { ink: 0x0b0f22, base: 0x27304f, lit: 0x53649a };
const BLUE = { base: 0x2f7fe0, lit: 0x9ad4ff };
const WHITE = 0xf8f6ff;
const TAIL = { base: 0x1f8f94, lit: 0x6fe0cf };

export interface Perch {
  at: Pt;
  /** Its size, 1 whole. */
  size: number;
  /** Which way it flies on the screen, in radians. */
  heading: number;
  /** Its wings: 0 folded down past the body, 1 raised high. */
  beat: number;
}

/** A magpie from the side, wings out, its long tail streaming behind. */
export function drawMagpie(g: G, s: Stage, bird: Perch, plain: boolean) {
  const u = s.u * bird.size,
    // It never flies on its back: heading left, it is mirrored.
    way = Math.cos(bird.heading) < 0 ? -1 : 1,
    o = s.at(bird.at),
    own = turned(o, way > 0 ? bird.heading : bird.heading + Math.PI, u),
    p = (x: number, y: number) => own(x * way, y),
    line = 1.2 * s.u * Math.max(0.6, bird.size),
    /** A wing from the shoulder, raised `lift`, swept back to five feathers. */
    wing = (lift: number, far: boolean) => {
      const x = far ? 4 : 0,
        tip = { x: x - 9, y: -lift },
        root = { x: x + 7, y: -2 },
        back = { x: x - 8, y: 0 },
        lead = { x: x + 5, y: -lift * 0.66 },
        up = Math.sign(lift) || 1,
        /** The feathers' ends, from the tip in to the body. */
        ends = [0, 1, 2, 3, 4].map((i) => ({
          x: mix(tip.x, back.x, i / 5) - 7 * Math.sin((i + 1) * 0.55) - 1,
          y: mix(tip.y, back.y, i / 5) + 1.5 * up,
        })),
        edge = ends.flatMap((e, i) => [
          e,
          {
            x: mix(e.x, (ends[i + 1] ?? back).x, 0.5) + 2.6,
            y: mix(e.y, (ends[i + 1] ?? back).y, 0.5),
          },
        ]),
        on = (o: Pt) => p(o.x, o.y),
        shape = [root, lead, tip, ...edge, back].map(on);
      solidShape(g, shape, far ? BLACK.ink : BLACK.base, BLACK.ink, line);
      if (far) return;
      // The blue of its flight feathers, the white bar at the shoulder.
      const inner = (k: number) => ({
        x: mix(lead.x, back.x + 6, k),
        y: mix(lead.y, back.y, k) * 0.94,
      });
      g.fillStyle(BLUE.base).fillPoints(
        [inner(0.1), tip, ...edge.slice(0, 9), inner(0.86)].map(on),
        true,
      );
      if (plain) return;
      g.lineStyle(1.1 * u, BLACK.ink, 0.8);
      for (const i of [0, 1, 2, 3])
        g.strokePoints([inner(0.2 + 0.18 * i), edge[i * 2 + 1]!].map(on));
      g.lineStyle(1.2 * u, BLUE.lit).strokePoints(
        [inner(0.02), { x: tip.x + 1.4, y: tip.y * 0.95 }].map(on),
      );
      g.fillStyle(WHITE).fillPoints(
        [
          { x: root.x - 2, y: root.y - 1 },
          { x: mix(root.x, lead.x, 0.5), y: mix(root.y, lead.y, 0.5) },
          { x: mix(root.x, lead.x, 0.5) - 6, y: mix(root.y, lead.y, 0.42) },
          { x: back.x + 5, y: -1 },
        ].map(on),
        true,
      );
    },
    lift = mix(-11, 23, bird.beat);
  wing(lift * 1.05 + 1, true);
  // The tail, longer than the bird, runs out to a blunt point.
  const sway = 2.4 * (bird.beat - 0.5),
    tail = [
      p(-5, -2),
      p(-17, -2.6 + sway * 0.5),
      p(-26, -0.8 + sway),
      p(-29, 1.4 + sway),
      p(-24, 3 + sway),
      p(-14, 3 + sway * 0.5),
      p(-5, 2.4),
    ];
  solidShape(g, tail, TAIL.base, BLACK.ink, line);
  if (!plain) {
    g.lineStyle(1.3 * u, TAIL.lit).strokePoints([p(-8, -1), p(-24, 0 + sway)]);
    g.lineStyle(1 * u, BLACK.ink, 0.7).strokePoints([
      p(-8, 1),
      p(-26, 1.4 + sway),
    ]);
  }
  const body = [p(-8, 0.4), p(-2, 0.8), p(4.4, 0), p(9.4, -2.6)],
    belly = limb(
      body,
      (k) => mix(2, 5, Math.sin(Math.PI * (0.2 + 0.7 * k))) * u,
      8,
    );
  solidShape(g, belly, WHITE, BLACK.ink, line);
  // Its black hood and back.
  solidShape(
    g,
    [
      p(-8.4, -1.4),
      p(-1, -4.2),
      p(5, -6),
      p(10, -7.2),
      p(13.6, -4.4),
      p(12.6, -0.6),
      p(8, 1.2),
      p(4.6, -1),
      p(-2, -1.6),
    ],
    BLACK.base,
    BLACK.ink,
    0.5 * line,
  );
  g.fillStyle(BLACK.ink).fillPoints(
    [p(12.8, -4.8), p(18, -2.6), p(12.8, -1.4)],
    true,
  );
  const eye = p(10.6, -4);
  disc(g.fillStyle(0xffffff), eye.x, eye.y, 1.5 * u);
  disc(g.fillStyle(BLACK.ink), eye.x + 0.3 * u * way, eye.y, 0.9 * u);
  wing(lift, false);
}

/** A dropped flight feather, black to blue, on a white quill. */
export function drawFeather(g: G, o: Pt, a: number, u: number) {
  const p = turned(o, a, u),
    line = [p(-7, 0), p(0, -1), p(7, 0)],
    vane = limb(
      line,
      (k) => 2.3 * Math.sin(Math.PI * (0.12 + 0.84 * k)) * u,
      7,
    ),
    end = curveAt(line, 0.9);
  solidShape(g, vane, BLUE.base, BLACK.ink, 0.9 * u);
  g.lineStyle(0.9 * u, WHITE).strokePoints([p(-9, 0.4), p(0, -1), end]);
}
