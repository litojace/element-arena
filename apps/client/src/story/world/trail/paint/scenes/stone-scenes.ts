/**
 * The Vale's old stonework on the trail, in the Coliseum's sandstone
 * (story/comic/scenery/paint/palette.ts): the Old Columns on the high
 * ground, the Coliseum Gate with its one unbroken pillar and the ring
 * round it, and the Keeper's set piece, the Coliseum itself, large at the
 * trail's end with the road climbing to it.
 */
import {
  css,
  ink,
  pen,
  tone,
  type Ctx,
} from "../../../../comic/scenery/paint/brush";
import { VALE } from "../../../../comic/scenery/paint/palette";
import { coliseum as farColiseum } from "../../../../comic/scenery/paint/vale-land";
import {
  bush,
  pineShade,
  pineTree,
  rock,
} from "../../../../comic/scenery/paint/vale-props";
import { FRAME, HORIZON } from "../../../../comic/scenery/vale-frame";
import {
  STOP_CLEAR,
  groundShade,
  planks,
  stoneFace,
  type ScenePainter,
} from "./scene-kit";

/**
 * A column standing on (x, foot), `h` tall and `w` wide, broken at its top
 * (a jagged snap) or crowned with its capital.
 */
function column(
  c: Ctx,
  x: number,
  foot: number,
  w: number,
  h: number,
  seed: number,
  broken: boolean,
) {
  groundShade(c, x, foot, w * 1.2);
  // Its plinth.
  stoneFace(
    c,
    [
      [x - w * 0.7, foot],
      [x - w * 0.7, foot - 12],
      [x + w * 0.7, foot - 12],
      [x + w * 0.7, foot],
    ],
    { seed, lit: 0.6, course: 12 },
  );
  const top = foot - 12 - h;
  const snap = broken
    ? [
        [x + w / 2, top + 10],
        [x + w * 0.2, top + 2],
        [x - w * 0.05, top + 14],
        [x - w * 0.3, top - 2],
        [x - w / 2, top + 6],
      ]
    : [
        [x + w / 2, top],
        [x - w / 2, top],
      ];
  stoneFace(
    c,
    [[x - w / 2, foot - 12], [x + w / 2, foot - 12], ...snap] as [
      number,
      number,
    ][],
    { seed: seed + 1, lit: 0.55, course: 22 },
  );
  // Flutes: lit on the west of each, shade on the east.
  for (let k = 1; k < 4; k++) {
    const fx = x - w / 2 + (k * w) / 4;
    c.beginPath();
    c.moveTo(fx, foot - 14);
    c.lineTo(fx, top + (broken ? 14 : 2));
    c.strokeStyle = css(VALE.stoneShade, 0.55);
    c.lineWidth = pen(3);
    c.stroke();
  }
  if (!broken)
    stoneFace(
      c,
      [
        [x - w * 0.78, top],
        [x - w * 0.6, top - 16],
        [x + w * 0.6, top - 16],
        [x + w * 0.78, top],
      ],
      { seed: seed + 2, lit: 0.7, course: 16 },
    );
}

/** A column drum fallen on its side, east of where it stood. */
function drum(c: Ctx, x: number, y: number, r: number, seed: number) {
  groundShade(c, x, y, r * 1.6);
  stoneFace(
    c,
    [
      [x - r * 1.3, y],
      [x - r * 1.3, y - r * 1.6],
      [x + r * 0.9, y - r * 1.6],
      [x + r * 0.9, y],
    ],
    { seed, lit: 0.5, course: 30 },
  );
  c.beginPath();
  c.ellipse(x + r * 0.9, y - r * 0.8, r * 0.4, r * 0.8, 0, 0, Math.PI * 2);
  c.fillStyle = css(tone(VALE.stone, 0.15));
  c.fill();
  ink(c, 2.2);
}

export const columns: ScenePainter = {
  back(c, s) {
    for (const [dx, h, seed, broken] of [
      [-210, 200, 61, false],
      [-130, 150, 62, true],
      [130, 120, 63, true],
      [205, 210, 64, false],
    ] as const)
      column(c, s.x + dx, s.roadY(s.x + dx) - 40, 36, h, seed, broken);
  },
  front(c, s) {
    drum(c, s.x + STOP_CLEAR + 40, s.roadY(s.x + 140) + 70, 18, 65);
    rock(c, s.x - STOP_CLEAR - 30, s.roadY(s.x - 130) + 60, 12, 66);
  },
};

/** The great gate: a stretch of the Coliseum's wall, its arch, shut. */
function greatGate(c: Ctx, x: number, foot: number) {
  const w = 240,
    h = 210;
  stoneFace(
    c,
    [
      [x - w / 2, foot],
      [x - w / 2, foot - h],
      [x + w / 2, foot - h],
      [x + w / 2, foot],
    ],
    { seed: 71, lit: 0.55, course: 20 },
  );
  // Battlements along its top.
  for (let k = 0; k < 7; k++) {
    const bx = x - w / 2 + 8 + k * 42;
    stoneFace(
      c,
      [
        [bx, foot - h],
        [bx, foot - h - 22],
        [bx + 26, foot - h - 22],
        [bx + 26, foot - h],
      ],
      { seed: 72 + k, lit: 0.6, course: 11 },
    );
  }
  // The arch and its doors, shut.
  const aw = 120,
    ah = 160;
  const arch = () => {
    c.beginPath();
    c.moveTo(x - aw / 2, foot);
    c.lineTo(x - aw / 2, foot - ah * 0.6);
    c.arc(x, foot - ah * 0.6, aw / 2, Math.PI, 0);
    c.lineTo(x + aw / 2, foot);
    c.closePath();
  };
  arch();
  c.fillStyle = css(VALE.stoneDeep);
  c.fill();
  arch();
  c.save();
  c.clip();
  planks(
    c,
    [
      [x - aw / 2 + 6, foot],
      [x - aw / 2 + 6, foot - ah],
      [x + aw / 2 - 6, foot - ah],
      [x + aw / 2 - 6, foot],
    ],
    { seed: 79, vertical: true, base: tone(VALE.wood, -0.05) },
  );
  c.restore();
  // Iron bands across the doors, and the seam where they meet.
  for (const by of [foot - 40, foot - 100]) {
    c.fillStyle = css(VALE.stoneDeep);
    c.fillRect(x - aw / 2 + 6, by, aw - 12, 7);
  }
  c.beginPath();
  c.moveTo(x, foot);
  c.lineTo(x, foot - ah + 6);
  ink(c, 2.6);
  arch();
  ink(c, 3.2);
}

export const gate: ScenePainter = {
  back(c, s) {
    // The gate behind the road, east of the stop; the one pillar west,
    // the ring round it that the old knock rings.
    greatGate(c, s.x - STOP_CLEAR - 80, s.roadY(s.x - 160) - 40);
    const px = s.x + STOP_CLEAR + 60;
    const foot = s.roadY(px) - 40;
    column(c, px, foot, 40, 210, 81, false);
    c.beginPath();
    c.ellipse(px, foot - 120, 34, 9, 0, 0, Math.PI * 2);
    c.lineWidth = pen(6);
    c.strokeStyle = css(VALE.stoneDeep);
    c.stroke();
  },
  front(c, s) {
    bush(c, s.x - STOP_CLEAR - 120, s.roadY(s.x - 210) + 66, 18, 82);
    rock(c, s.x + STOP_CLEAR + 40, s.roadY(s.x + 130) + 60, 14, 83);
  },
};

/**
 * The Coliseum, the comic's own painter (vale-land.ts) drawn large: its
 * drum and arches, its flags, its great gate shut, standing on a rise
 * behind the Keeper's stop.
 */
export const coliseumScene: ScenePainter = {
  back(c, s) {
    // East of the stop, filling the trail's end: the stop at its foot.
    const cx = s.x + 170;
    const foot = s.roadY(s.x) - 70;
    // A rise for it to stand on, stone steps up from the road.
    for (let k = 0; k < 4; k++)
      stoneFace(
        c,
        [
          [cx - 200 + k * 18, foot + 70 - k * 18],
          [cx - 200 + k * 18, foot + 52 - k * 18],
          [cx + 200 - k * 18, foot + 52 - k * 18],
          [cx + 200 - k * 18, foot + 70 - k * 18],
        ],
        { seed: 90 + k, lit: 0.6, course: 9 },
      );
    const k = 1.8;
    const horizon = FRAME.h * HORIZON;
    c.save();
    c.translate(cx, foot);
    c.scale(k, k);
    c.translate(-cx, -horizon);
    farColiseum(c, cx);
    c.restore();
  },
  front(c, s) {
    // Past the Coliseum, under the card: pines and fallen rock, so the
    // painting runs on to the trail's end.
    const far = s.x + 700;
    for (const [dx, h, seed] of [
      [0, 190, 97],
      [70, 240, 98],
      [150, 170, 99],
    ] as const) {
      pineShade(c, far + dx, s.roadY(s.x) - 30, h);
      pineTree(c, far + dx, s.roadY(s.x) - 30, h, seed);
    }
    rock(c, far - 80, s.roadY(s.x) + 40, 24, 100);
    rock(c, s.x - STOP_CLEAR - 60, s.roadY(s.x - 160) + 60, 22, 95);
    rock(c, s.x + STOP_CLEAR + 50, s.roadY(s.x + 150) + 56, 16, 96);
  },
};
