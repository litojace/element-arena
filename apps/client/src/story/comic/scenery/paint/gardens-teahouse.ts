/**
 * Inside Inkwell Gardens' teahouse (docs/story/chapter-3.md on
 * claude/story-design, panels 6 and 14): a long low room of paper screens
 * and mats, one lamp burning by the best table, the kettle over its hearth,
 * the open doorway to the dark garden. The tables the guests sit at are
 * props in front of them (gardens-props.ts), not painted here.
 */
import { FRAME } from "../vale-frame";
import {
  clamp01,
  css,
  fbm,
  grain,
  ink,
  mix,
  texture,
  tone,
  valueNoise,
  type Ctx,
} from "./brush";
import { paperScreen, timber, rod } from "./gardens-build";
import {
  cup,
  cushion,
  doorStone,
  hearth,
  lowTable,
  standingLamp,
  tableShade,
  teaShelf,
  teapot,
} from "./gardens-indoors";
import { cobbleAt } from "./gardens-hill";
import { GARDEN } from "./gardens-palette";
import { CHERRY, cloudTree, verge } from "./gardens-plants";
import { crescentMoon, farHills, nightSky } from "./gardens-sky";
import { paintMoonlit, type Lamps, type NightScene } from "./night";

const { w: W, h: H } = FRAME;

/** The wall's foot, the lintel over its screens, the ceiling's edge. */
const FLOOR = 640,
  LINTEL = 214,
  CEILING = 74;
const BAY = 300;

type Bay = "screen" | "shelf" | "alcove" | "door";
const BAYS: readonly Bay[] = [
  "screen",
  "screen",
  "screen",
  "shelf",
  "alcove",
  "screen",
  "screen",
  "screen",
  "door",
  "screen",
  "screen",
  "screen",
];

/** Straw mats in rows, each edged with a band of cloth. */
function mats(c: Ctx) {
  const eye = 360;
  texture(c, 0, FLOOR, W, H - FLOOR, 1, (px, py) => {
    const z = 290 / (py - eye),
      x = (px - W / 2) * z,
      d = z * 640;
    const row = Math.floor(d / 150),
      along = x / 480 + (row % 2) * 0.5;
    const u = along - Math.floor(along),
      v = d / 150 - row;
    const weave = valueNoise(x / 26, d / 1.7, 5) - 0.5;
    let col = tone(
      mix(GARDEN.paperShade, GARDEN.grass, 0.3),
      weave * 0.3 + (fbm(x / 120, d / 60, 7, 3) - 0.5) * 0.24 - 0.06,
    );
    const band = Math.min(u, 1 - u) * 480;
    const cloth = tone(mix(GARDEN.hedgeDeep, GARDEN.water, 0.4), weave * 0.2);
    col = mix(cloth, col, clamp01((band - 10) / (3 * z)));
    if (v < 0.03) col = tone(col, -0.45);
    // The wall's shade lies along the far edge.
    const near = clamp01((py - FLOOR) / 26);
    return [...tone(col, -0.35 * (1 - near)), 255];
  });
}

/** Plaster in the current rect, dim and warm with years of steam. */
function wallPlaster(c: Ctx, x: number, y: number, w: number, h: number) {
  c.beginPath();
  c.rect(x, y, w, h);
  grain(c, { x, y, w, h }, 1.5, (px, py) =>
    tone(
      GARDEN.plasterShade,
      (fbm(px / 70, py / 50, 33, 3) - 0.5) * 0.3 - 0.04,
    ),
  );
}

/** An alcove with a hanging scroll: a moon, and a small round cat under it. */
function alcove(c: Ctx, x: number) {
  const w = BAY - 30,
    sill = FLOOR - 44;
  c.fillStyle = css(tone(GARDEN.plasterShade, -0.3));
  c.fillRect(x, LINTEL, w, sill - LINTEL);
  const shade = c.createLinearGradient(x, 0, x + w, 0);
  shade.addColorStop(0, css(GARDEN.timberDeep, 0.5));
  shade.addColorStop(0.3, css(GARDEN.timberDeep, 0));
  c.fillStyle = shade;
  c.fillRect(x, LINTEL, w, sill - LINTEL);
  const sx = x + w * 0.5 - 56,
    sy = LINTEL + 34;
  c.fillStyle = css(mix(GARDEN.water, GARDEN.plasterShade, 0.35));
  c.fillRect(sx - 12, sy, 136, 270);
  c.fillStyle = css(GARDEN.paper);
  c.fillRect(sx, sy + 34, 112, 192);
  c.beginPath();
  c.rect(sx - 12, sy, 136, 270);
  ink(c, 1.8, 0.75);
  for (const ry of [sy - 6, sy + 266])
    timber(c, [
      [sx - 22, ry],
      [sx + 134, ry],
      [sx + 134, ry + 10],
      [sx - 22, ry + 10],
    ]);
  // Brushed in one wet sweep each: the moon's ring, the cat, its tail.
  c.lineCap = "round";
  c.beginPath();
  c.arc(sx + 70, sy + 92, 27, 0.5, 6);
  rod(c, 7, css(GARDEN.stoneDeep, 0.85));
  c.fillStyle = css(GARDEN.stoneDeep, 0.9);
  c.beginPath();
  c.ellipse(sx + 46, sy + 188, 25, 21, 0, 0, Math.PI * 2);
  c.moveTo(sx + 25, sy + 180);
  c.lineTo(sx + 24, sy + 158);
  c.lineTo(sx + 42, sy + 170);
  c.moveTo(sx + 50, sy + 170);
  c.lineTo(sx + 67, sy + 158);
  c.lineTo(sx + 67, sy + 180);
  c.fill();
  c.beginPath();
  c.moveTo(sx + 68, sy + 196);
  c.quadraticCurveTo(sx + 96, sy + 194, sx + 88, sy + 166);
  rod(c, 6, css(GARDEN.stoneDeep, 0.85));
  timber(c, [
    [x, sill],
    [x + w, sill],
    [x + w, FLOOR],
    [x, FLOOR],
  ]);
}

/** The garden outside the doorway: it keeps its own night colours. */
const outside = (x: number, w: number) => (c: Ctx) => {
  c.save();
  c.beginPath();
  c.rect(x, LINTEL, w, FLOOR - LINTEL);
  c.clip();
  c.save();
  c.translate(x - 900, LINTEL - 40);
  nightSky(c, 330, 14);
  crescentMoon(c, 900 + w * 0.7, 150, 22);
  farHills(c, 330, 8);
  c.restore();
  // The street's paving, up to the step; the grass across it.
  const kerb = FLOOR - 66;
  verge(c, x, x + w, kerb + 4, 34, 61);
  cloudTree(c, x + w * 0.24, kerb - 8, 230, 5, CHERRY, 1);
  texture(c, x, kerb, w, FLOOR - kerb, 1, (px, py) => {
    const z = 60 / (py - kerb + 34);
    const { edge, id } = cobbleAt((px - x - w / 2) * z, z * 190, 24);
    const stone = tone(GARDEN.cobble, (id - 0.5) * 0.4);
    const col = mix(GARDEN.cobbleJoint, stone, clamp01(edge / 0.16));
    return [...mix(col, GARDEN.skyMid, 0.52), 255];
  });
  c.fillStyle = css(GARDEN.zenith, 0.35);
  c.fillRect(x, LINTEL, w, FLOOR - LINTEL);
  c.restore();
};

/** The short cloth over the way in, in three hangings. */
function doorCloth(c: Ctx, x: number, w: number) {
  for (let i = 0; i < 3; i++) {
    const a = x + (w * i) / 3,
      b = x + (w * (i + 1)) / 3 - 3;
    c.beginPath();
    c.moveTo(a, LINTEL + 4);
    c.lineTo(b, LINTEL + 4);
    c.lineTo(b + (i - 1) * 4, LINTEL + 92);
    c.quadraticCurveTo((a + b) / 2, LINTEL + 100, a + (i - 1) * 4, LINTEL + 92);
    c.closePath();
    c.fillStyle = css(tone(GARDEN.maple, i % 2 ? -0.16 : 0));
    c.fill();
    ink(c, 1.8, 0.75);
  }
}

function wall(c: Ctx, lamps: Lamps<"lamp">) {
  c.fillStyle = css(GARDEN.timberDeep);
  c.fillRect(0, 0, W, FLOOR);
  wallPlaster(c, 0, CEILING, W, LINTEL - CEILING);
  BAYS.forEach((kind, i) => {
    const x = i * BAY + 15,
      w = BAY - 30;
    if (kind === "screen") {
      paperScreen(c, x, LINTEL, w, FLOOR - LINTEL - 96, 4, 4);
      timber(
        c,
        [
          [x, FLOOR - 94],
          [x + w, FLOOR - 94],
          [x + w, FLOOR],
          [x, FLOOR],
        ],
        1.8,
      );
    } else if (kind === "shelf") {
      wallPlaster(c, x, LINTEL, w, FLOOR - LINTEL);
      teaShelf(c, x + 8, LINTEL + 118, w - 16, 3);
      teaShelf(c, x + 8, LINTEL + 232, w - 16, 8);
    } else if (kind === "alcove") alcove(c, x);
    else {
      lamps.add("lamp", {
        x,
        y: LINTEL,
        reach: 0,
        power: 0,
        halo: 0,
        shine: outside(x, w),
      });
      doorCloth(c, x, w);
    }
  });
  // Posts between the bays, the lintel and the ceiling's beam over them.
  for (let i = 0; i <= BAYS.length; i++)
    timber(
      c,
      [
        [i * BAY - 15, CEILING],
        [i * BAY + 15, CEILING],
        [i * BAY + 15, FLOOR + 4],
        [i * BAY - 15, FLOOR + 4],
      ],
      2,
    );
  for (const [y, h] of [
    [LINTEL - 20, 22],
    [CEILING - 26, 32],
  ] as const)
    timber(
      c,
      [
        [-10, y],
        [W + 10, y],
        [W + 10, y + h],
        [-10, y + h],
      ],
      2,
    );
  // The ceiling's boards, dark above the beam.
  for (let i = 0; i < 24; i++)
    timber(
      c,
      [
        [i * 156 - 30, -10],
        [i * 156 + 120, -10],
        [i * 156 + 122, CEILING - 26],
        [i * 156 - 32, CEILING - 26],
      ],
      1.4,
      -0.4,
    );
}

/** A table nobody sits at tonight, its cushions tucked in. */
function idleTable(c: Ctx, x: number, y: number, seed: number) {
  cushion(c, x - 190, y - 16, 130, GARDEN.lanterns[seed % 5]);
  cushion(c, x + 190, y - 12, 130, GARDEN.maple);
  tableShade(c, x, y, 250);
  lowTable(c, x, y, 250, 62);
  teapot(c, x - 34, y - 78, 21, GARDEN.water);
  cup(c, x + 38, y - 74, 12, GARDEN.paper, false);
}

function daylight(c: Ctx, lamps: Lamps<"lamp">) {
  wall(c, lamps);
  mats(c);
  doorStone(c, 2420, 2680, FLOOR + 10);
  lamps.add("lamp", hearth(c, 1050, FLOOR + 74, 250));
  idleTable(c, 420, FLOOR + 110, 2);
  idleTable(c, 3120, FLOOR + 104, 4);
  lamps.add("lamp", standingLamp(c, 1965, FLOOR + 44, 226));
}

const SCENE: NightScene<"lamp"> = {
  w: W,
  h: H,
  daylight,
  always: ["lamp"],
  // Indoors the moon comes only through paper: dim, and dimmest on high.
  moon: (_, y) => 0.62 + 0.26 * clamp01((y - CEILING) / 200),
};

export const teahouseRoom = (c: Ctx) => paintMoonlit(c, SCENE);
