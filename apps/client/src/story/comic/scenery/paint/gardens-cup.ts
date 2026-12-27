/**
 * Mystowl's cup on its table (chapter 3, panel 14), seen from above:
 *
 * - `gardens-cup`: standing, the lamp's light a ring in the tea;
 * - `gardens-cup-spilt`: lying on its side in what ran out of it.
 */
import { FRAME } from "../vale-frame";
import {
  bloom,
  clamp01,
  css,
  fbm,
  ink,
  mix,
  pen,
  rng,
  texture,
  tone,
  type Ctx,
} from "./brush";
import { GARDEN } from "./gardens-palette";
import { DEN_SCALE, type ScenePicture } from "./scene-picture";

type Pt = readonly [number, number];

const CUP = { x: FRAME.w / 2, y: 452, r: 300 };
/** The table's lamp, up and to the left of the cup. */
const LAMP: Pt = [CUP.x - 760, -120];

/** Boards seen from above, lit from the lamp's side. */
function tableTop(c: Ctx) {
  texture(c, 0, 0, FRAME.w, FRAME.h, 2, (x, y) => {
    const board = Math.floor((y + 40) / 236),
      along = x / 90 + board * 37;
    const streak = fbm(along, (y + 40) / 3.4, 31 + board, 3);
    const ring = fbm(x / 210 + board * 9, y / 26, 60 + board, 3);
    let col = mix(
      GARDEN.timberLit,
      GARDEN.timberDeep,
      streak * 0.8 + ring * 0.25,
    );
    const seam = Math.abs(((y + 40) % 236) - 1.5);
    if (seam < 4) col = tone(col, -0.55 + seam * 0.1);
    const far = Math.hypot(x - LAMP[0], (y - LAMP[1]) * 1.2) / 2100;
    col = mix(col, [30, 18, 40], clamp01(far - 0.08) * 0.9);
    return mix(col, GARDEN.amber, clamp01(0.42 - far) * 0.55);
  });
}

function cupAbove(c: Ctx) {
  tableTop(c);
  const { x, y, r } = CUP;
  const circle = (k: number, dx = 0, dy = 0) => {
    c.beginPath();
    c.arc(x + dx, y + dy, r * k, 0, Math.PI * 2);
  };
  // Its shade, away from the lamp.
  bloom(c, x + 74, y + 60, r * 1.34, r * 1.28, [18, 8, 20], 0.72);
  // The glaze: a thick rim that turns over, and its wall going down.
  const glaze = c.createLinearGradient(x - r, y - r, x + r, y + r);
  glaze.addColorStop(0, css(mix(GARDEN.paper, GARDEN.amber, 0.2)));
  glaze.addColorStop(0.5, css(GARDEN.paperShade));
  glaze.addColorStop(1, css(tone(GARDEN.paperShade, -0.5)));
  circle(1);
  c.fillStyle = glaze;
  c.fill();
  ink(c, 3.4, 0.8);
  const wall = c.createLinearGradient(x - r, y - r, x + r, y + r);
  wall.addColorStop(0, css(tone(GARDEN.paperShade, -0.62)));
  wall.addColorStop(1, css(mix(GARDEN.paper, GARDEN.amber, 0.12)));
  circle(0.9);
  c.fillStyle = wall;
  c.fill();
  ink(c, 2, 0.6);
  // Specks the kiln left in the rim.
  const s = rng(21);
  for (let i = 0; i < 46; i++) {
    const a = s() * Math.PI * 2,
      out = r * (0.92 + s() * 0.065);
    c.beginPath();
    c.arc(x + Math.cos(a) * out, y + Math.sin(a) * out, 1 + s() * 2.6, 0, 7);
    c.fillStyle = css(GARDEN.timber, 0.35);
    c.fill();
  }
  // The tea: deep in the middle, clear and golden where it thins.
  circle(0.79, 6, 6);
  const tea = c.createRadialGradient(
    x - 30,
    y - 40,
    20,
    x + 6,
    y + 6,
    r * 0.79,
  );
  tea.addColorStop(0, css([92, 48, 22]));
  tea.addColorStop(0.72, css([138, 76, 28]));
  tea.addColorStop(0.94, css([204, 134, 54]));
  tea.addColorStop(1, css([236, 184, 98]));
  c.fillStyle = tea;
  c.fill();
  ink(c, 1.8, 0.55);
  c.save();
  circle(0.79, 6, 6);
  c.clip();
  // The lamp's light lying on it, a broken ring; and the rim's own shade.
  bloom(c, x - r * 0.62, y - r * 0.62, r * 0.6, r * 0.6, [30, 12, 10], 0.5);
  for (const [k, from, to, w, a] of [
    [0.52, 0.55, 2.7, 15, 0.8],
    [0.52, 3.1, 4.15, 9, 0.6],
    [0.6, 0.9, 1.9, 5, 0.5],
    [0.43, 4.6, 5.5, 6, 0.42],
  ] as const) {
    c.beginPath();
    c.arc(x + 6, y + 6, r * k, from, to);
    c.lineWidth = pen(w);
    c.lineCap = "round";
    c.strokeStyle = css(GARDEN.flame, a);
    c.stroke();
    c.lineWidth = pen(w * 2.6);
    c.strokeStyle = css(GARDEN.amber, a * 0.28);
    c.stroke();
  }
  bloom(c, x + 40, y + 96, 54, 40, GARDEN.flame, 0.6);
  c.restore();
}

// ── the same cup, lying on its side ──
/**
 * Its outline, from its mouth to its foot: how far along it, and how wide.
 * It lies on its rim and its belly, which sets how far it leans.
 */
const RIM = 276,
  BELLY = { along: 236, wide: 214 },
  FOOT = { along: 322, wide: 126, deep: 20 };
const LEAN = Math.atan((RIM - BELLY.wide) / BELLY.along);
/** Where its rim touches the boards, and which way it rolled. */
const NIGHT: [number, number, number] = [14, 6, 18];
const TOUCH: Pt = [CUP.x - 70, 664];
const ROLL = -0.1;
/** How open its mouth looks from up here. */
const MOUTH = 0.36;

/** Draw along the cup: x from its mouth to its foot, y across it, the
 *  boards on the side of +y. */
function alongCup(c: Ctx, draw: () => void) {
  c.save();
  c.translate(...TOUCH);
  c.rotate(ROLL + LEAN);
  c.translate(0, -RIM);
  draw();
  c.restore();
}

/** Draw on the boards along the line it lies on, from where its rim is. */
function onBoards(c: Ctx, draw: () => void) {
  c.save();
  c.translate(...TOUCH);
  c.rotate(ROLL);
  draw();
  c.restore();
}

/** The outline of its wall and foot, behind its mouth. */
function cupBody(c: Ctx) {
  const { along, wide } = BELLY;
  c.beginPath();
  c.moveTo(0, -RIM);
  for (const side of [-1, 1]) {
    const to = (x: number, y: number): Pt => [x, y * side];
    if (side < 0) {
      c.bezierCurveTo(...to(90, 262), ...to(170, 240), ...to(along, wide));
      c.quadraticCurveTo(...to(304, 180), ...to(FOOT.along, FOOT.wide));
      // The foot turns away from us: only the bow of its far edge.
      const end = FOOT.along + FOOT.deep,
        r = FOOT.wide - 5;
      c.ellipse(end, 0, r * MOUTH, r, 0, -Math.PI / 2, Math.PI / 2);
      c.lineTo(...to(FOOT.along, -FOOT.wide));
    } else {
      c.quadraticCurveTo(...to(304, 180), ...to(along, wide));
      c.bezierCurveTo(...to(170, 240), ...to(90, 262), ...to(0, RIM));
    }
  }
  c.closePath();
}

const mouth = (c: Ctx, k: number, dx = 0) => {
  c.beginPath();
  c.ellipse(dx, 0, RIM * MOUTH * k, RIM * k, 0, 0, Math.PI * 2);
};

/** What ran out: from under the rim's lowest point, away over the boards. */
function puddle(c: Ctx, grow: number) {
  const [x, y] = [TOUCH[0] - 372, TOUCH[1] + 24];
  c.beginPath();
  for (let i = 0; i <= 120; i++) {
    const a = (i / 120) * Math.PI * 2;
    const n = fbm(Math.cos(a) * 1.7 + 9, Math.sin(a) * 1.7 + 4, 63, 2) - 0.5;
    // Steady where it leaves the cup, wandering at its far side.
    const loose = clamp01((1 - Math.cos(a)) * 0.9);
    const k = 1 + n * 0.62 * loose;
    c.lineTo(
      x + Math.cos(a) * (424 * k + grow),
      y + Math.sin(a) * (172 * k + grow),
    );
  }
  c.closePath();
}

function spill(c: Ctx) {
  // A drop thick, so it throws a little shade of its own.
  c.save();
  c.translate(7, 9);
  puddle(c, 3);
  c.fillStyle = css([18, 8, 14], 0.5);
  c.fill();
  c.restore();
  puddle(c, 0);
  const [x, y] = [TOUCH[0] - 372, TOUCH[1] + 24];
  const tea = c.createLinearGradient(x - 400, y - 150, x + 420, y + 120);
  tea.addColorStop(0, css([206, 132, 52], 0.8));
  tea.addColorStop(0.45, css([146, 80, 30], 0.86));
  tea.addColorStop(1, css([88, 44, 22], 0.94));
  c.fillStyle = tea;
  c.fill();
  c.save();
  c.clip();
  // Its rounded edge: bright toward the lamp, deep on the other side.
  puddle(c, -5);
  c.lineWidth = pen(12);
  c.strokeStyle = css(GARDEN.amber, 0.5);
  c.stroke();
  c.translate(-9, -9);
  puddle(c, 0);
  c.lineWidth = pen(13);
  c.strokeStyle = css([60, 26, 18], 0.4);
  c.stroke();
  c.translate(9, 9);
  // The dark of the cup standing over it, lying in the tea.
  bloom(c, TOUCH[0] - 60, TOUCH[1] - 40, 190, 120, [40, 16, 14], 0.7);
  // The lamp, broken up on it.
  for (const [dx, dy, rx, ry, a] of [
    [-190, -78, 120, 17, 0.75],
    [-60, -52, 54, 8, 0.6],
    [-250, -34, 40, 7, 0.5],
    [30, 88, 110, 11, 0.28],
  ] as const)
    bloom(c, x + dx, y + dy, rx, ry, GARDEN.flame, a);
  c.restore();
}

function cupSpilt(c: Ctx) {
  tableTop(c);
  // Its shade: long and soft away from the lamp, black where it touches.
  const { along } = BELLY;
  onBoards(c, () => {
    bloom(c, 330, 26, 330, 92, NIGHT, 0.75);
    bloom(c, 230, 14, 250, 54, NIGHT, 0.85);
  });
  spill(c);
  onBoards(c, () => {
    bloom(c, along * 0.62, 8, along * 0.95, 30, NIGHT, 0.95);
    bloom(c, along * 0.55, 3, along * 0.72, 13, [6, 3, 10], 1);
  });
  alongCup(c, () => {
    cupBody(c);
    const round = c.createLinearGradient(0, -RIM, 0, RIM);
    round.addColorStop(0, css(mix(GARDEN.paper, GARDEN.amber, 0.12)));
    round.addColorStop(0.2, css(mix(GARDEN.paper, GARDEN.flame, 0.2)));
    round.addColorStop(0.5, css(GARDEN.paperShade));
    round.addColorStop(0.84, css(tone(GARDEN.paperShade, -0.56)));
    // The boards throw a little of the light back up.
    round.addColorStop(
      1,
      css(mix(tone(GARDEN.paperShade, -0.5), GARDEN.timberLit, 0.4)),
    );
    c.fillStyle = round;
    c.fill();
    c.save();
    c.clip();
    // Two rings the potter's thumb left round it, and the kiln's specks.
    for (const [t, r, w, a] of [
      [62, 268, 4, 0.34],
      [80, 265, 2, 0.24],
      [FOOT.along - 2, FOOT.wide + 2, 5, 0.55],
    ] as const) {
      c.beginPath();
      c.ellipse(t, 0, r * MOUTH, r, 0, -Math.PI / 2, Math.PI / 2);
      c.lineWidth = pen(w);
      c.strokeStyle = css(GARDEN.timber, a);
      c.stroke();
    }
    const s = rng(33);
    for (let i = 0; i < 70; i++) {
      c.beginPath();
      c.arc(90 + s() * 240, (s() * 2 - 1) * 250, 0.9 + s() * 2.2, 0, 7);
      c.fillStyle = css(GARDEN.timber, 0.32);
      c.fill();
    }
    // The end that turns away from the lamp.
    const far = c.createLinearGradient(170, 0, FOOT.along + FOOT.deep, 0);
    far.addColorStop(0, css([40, 20, 44], 0));
    far.addColorStop(1, css([40, 20, 44], 0.46));
    c.fillStyle = far;
    c.fillRect(0, -RIM, 420, RIM * 2);
    bloom(c, 150, -176, 96, 17, GARDEN.flame, 0.7);
    c.restore();
    cupBody(c);
    ink(c, 3.2, 0.8);
    // Its mouth: the thick rim, then in under it.
    mouth(c, 1);
    const lip = c.createLinearGradient(0, -RIM, 0, RIM);
    lip.addColorStop(0, css(mix(GARDEN.paper, GARDEN.flame, 0.25)));
    lip.addColorStop(0.7, css(mix(GARDEN.paper, GARDEN.amber, 0.2)));
    lip.addColorStop(1, css(tone(GARDEN.paperShade, -0.3)));
    c.fillStyle = lip;
    c.fill();
    ink(c, 3, 0.8);
    mouth(c, 0.88, 6);
    // The lamp looks in from above: its light on the wall below.
    const inside = c.createLinearGradient(0, -RIM, 0, RIM);
    inside.addColorStop(0, css(tone(GARDEN.paperShade, -0.78)));
    inside.addColorStop(0.5, css(tone(GARDEN.paperShade, -0.5)));
    inside.addColorStop(1, css(mix(GARDEN.paperShade, GARDEN.amber, 0.3)));
    c.fillStyle = inside;
    c.fill();
    c.save();
    c.clip();
    bloom(c, 40, -190, 130, 210, [26, 12, 26], 0.75);
    // What is left in it, lying level along the wall it rests on.
    c.beginPath();
    c.ellipse(14, RIM * 0.98, 118, 92, -0.2, 0, Math.PI * 2);
    c.fillStyle = css([122, 66, 26]);
    c.fill();
    ink(c, 1.6, 0.4);
    bloom(c, -8, RIM * 0.72, 44, 7, GARDEN.flame, 0.7);
    c.restore();
    mouth(c, 0.88, 6);
    ink(c, 2, 0.55);
    // Over the rim at its lowest point, spreading as it meets the rest.
    c.beginPath();
    c.moveTo(-30, RIM * 0.82);
    c.quadraticCurveTo(6, RIM * 0.88, 40, RIM * 0.83);
    c.bezierCurveTo(34, RIM * 0.92, 24, RIM * 0.99, -4, RIM + 6);
    c.bezierCurveTo(-44, RIM + 24, -90, RIM + 52, -150, RIM + 58);
    c.bezierCurveTo(-96, RIM * 1.04, -48, RIM * 0.98, -30, RIM * 0.82);
    const run = c.createLinearGradient(20, RIM * 0.84, -70, RIM + 56);
    run.addColorStop(0, css([122, 66, 26]));
    run.addColorStop(0.45, css([104, 54, 24], 0.96));
    run.addColorStop(0.8, css([88, 44, 22], 0));
    c.fillStyle = run;
    c.fill();
    c.beginPath();
    c.moveTo(-16, RIM * 0.86);
    c.quadraticCurveTo(-26, RIM * 0.97, -56, RIM + 12);
    c.lineWidth = pen(8);
    c.lineCap = "round";
    c.strokeStyle = css(GARDEN.flame, 0.6);
    c.stroke();
  });
}

const picture = (paint: ScenePicture["paint"]): ScenePicture => ({
  ...FRAME,
  scale: DEN_SCALE,
  opaque: true,
  paint,
});

export const CUPS: Record<string, ScenePicture> = {
  "gardens-cup": picture(cupAbove),
  "gardens-cup-spilt": picture(cupSpilt),
};
