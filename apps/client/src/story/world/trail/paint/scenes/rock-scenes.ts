/**
 * The Vale's red-rock scenes on the trail: the Amber Dig (Wombolder's
 * tunnel mouth in a rocky hill, its timber frame, the cart on its rails,
 * amber in the walls) and the canyon path (red cliffs both sides, the
 * rocks they have dropped across the ground).
 */
import {
  css,
  ink,
  pen,
  tone,
  type Ctx,
} from "../../../../comic/scenery/paint/brush";
import { VALE } from "../../../../comic/scenery/paint/palette";
import { bush, rock } from "../../../../comic/scenery/paint/vale-props";
import {
  STOP_CLEAR,
  amber,
  groundShade,
  planks,
  redRock,
  type ScenePainter,
} from "./scene-kit";

/** A low, rocky hill with a tunnel cut into its face. */
function tunnelHill(c: Ctx, x: number, foot: number) {
  const w = 240,
    h = 150;
  redRock(
    c,
    [
      [x - w / 2, foot],
      [x - w * 0.42, foot - h * 0.55],
      [x - w * 0.22, foot - h * 0.9],
      [x + w * 0.05, foot - h],
      [x + w * 0.3, foot - h * 0.78],
      [x + w * 0.48, foot - h * 0.3],
      [x + w / 2, foot],
    ],
    31,
  );
  // The tunnel: a dark mouth, deeper at its heart.
  const mw = 74,
    mh = 92;
  c.beginPath();
  c.moveTo(x - mw / 2, foot);
  c.lineTo(x - mw / 2, foot - mh * 0.6);
  c.quadraticCurveTo(x, foot - mh * 1.2, x + mw / 2, foot - mh * 0.6);
  c.lineTo(x + mw / 2, foot);
  c.closePath();
  const g = c.createRadialGradient(
    x,
    foot - mh * 0.3,
    4,
    x,
    foot - mh * 0.3,
    mh,
  );
  g.addColorStop(0, css([26, 16, 10]));
  g.addColorStop(1, css(VALE.soilDeep));
  c.fillStyle = g;
  c.fill();
  // Its timber frame: two posts and a lintel, lit west.
  for (const px of [x - mw / 2 - 6, x + mw / 2 - 6])
    planks(
      c,
      [
        [px, foot],
        [px, foot - mh * 0.78],
        [px + 12, foot - mh * 0.78],
        [px + 12, foot],
      ],
      { seed: 33, vertical: true },
    );
  planks(
    c,
    [
      [x - mw / 2 - 14, foot - mh * 0.78 - 13],
      [x + mw / 2 + 14, foot - mh * 0.78 - 13],
      [x + mw / 2 + 14, foot - mh * 0.78],
      [x - mw / 2 - 14, foot - mh * 0.78],
    ],
    { seed: 34 },
  );
  amber(c, x - w * 0.3, foot - h * 0.42, 22, 35);
  amber(c, x + w * 0.3, foot - h * 0.36, 18, 36);
}

/** A mine cart on two short rails, out of the tunnel, east. */
function cart(c: Ctx, x: number, y: number) {
  c.lineWidth = pen(4);
  c.strokeStyle = css(VALE.stoneDeep);
  for (const dy of [0, 8]) {
    c.beginPath();
    c.moveTo(x - 70, y + dy);
    c.lineTo(x + 60, y + dy - 6);
    c.stroke();
  }
  groundShade(c, x, y + 6, 40);
  const body: [number, number][] = [
    [x - 34, y - 42],
    [x + 34, y - 44],
    [x + 26, y - 8],
    [x - 26, y - 6],
  ];
  planks(c, body, { seed: 37, base: tone(VALE.wood, -0.1) });
  // Amber heaped in it, catching the light.
  amber(c, x, y - 40, 14, 38);
  for (const wx of [x - 18, x + 18]) {
    c.beginPath();
    c.arc(wx, y - 4, 8, 0, Math.PI * 2);
    c.fillStyle = css(VALE.stoneDeep);
    c.fill();
    ink(c, 1.8);
  }
}

export const dig: ScenePainter = {
  back(c, s) {
    const x = s.x - STOP_CLEAR - 90;
    tunnelHill(c, x, s.roadY(x) - 34);
    cart(c, s.x + STOP_CLEAR + 60, s.roadY(s.x + 140) - 34);
  },
  front(c, s) {
    rock(c, s.x - STOP_CLEAR - 20, s.roadY(s.x - 110) + 60, 16, 39);
    amber(c, s.x + STOP_CLEAR + 30, s.roadY(s.x + 120) + 70, 16, 40);
  },
};

/** A red cliff rising behind, `w` wide, its top ragged. */
function cliff(
  c: Ctx,
  x: number,
  foot: number,
  w: number,
  h: number,
  seed: number,
) {
  const pts: [number, number][] = [[x - w / 2, foot]];
  const steps = 16;
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    // A ragged top: ledges and notches, not a smooth dome.
    const ragged = Math.sin(u * 23 + seed) * 0.06 + ((i * 7 + seed) % 3) * 0.05;
    const shoulder = Math.min(1, Math.sin(Math.PI * u) * 1.6);
    pts.push([x - w / 2 + u * w, foot - h * (0.78 + ragged) * shoulder]);
  }
  pts.push([x + w / 2, foot]);
  redRock(c, pts, seed);
}

export const canyon: ScenePainter = {
  back(c, s) {
    // The cut the path runs down: cliffs both sides, behind the road.
    cliff(c, s.x - STOP_CLEAR - 90, s.roadY(s.x - 170) - 30, 200, 240, 51);
    cliff(c, s.x + STOP_CLEAR + 90, s.roadY(s.x + 170) - 30, 190, 210, 52);
    // Rockfall at the cliffs' feet.
    for (const [dx, size, seed] of [
      [-140, 22, 53],
      [-95, 14, 54],
      [110, 20, 55],
      [190, 12, 56],
    ] as const)
      rock(c, s.x + dx, s.roadY(s.x + dx) - 30, size, seed);
  },
  front(c, s) {
    for (const [dx, size, seed] of [
      [-STOP_CLEAR - 40, 20, 57],
      [STOP_CLEAR + 20, 26, 58],
      [STOP_CLEAR + 90, 12, 59],
    ] as const)
      rock(c, s.x + dx, s.roadY(s.x + dx) + 58, size, seed);
    bush(c, s.x - STOP_CLEAR - 110, s.roadY(s.x - 200) + 70, 16, 60);
  },
};
