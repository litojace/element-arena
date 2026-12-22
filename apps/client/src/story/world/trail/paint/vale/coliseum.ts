/**
 * The Keeper's Coliseum at the trail's end (owner, 21 Dec: the last one
 * "rời rạc và thấy ghê quá"): one solid building in the trail's own
 * three-quarter camera (trail-camera.ts), seen a little from above. An oval
 * arena on a stone podium: its near wall lower, its far wall rising behind
 * with the tiers inside, one grand gate in the curve east of the front,
 * where the road coming in from the west runs on to it, steps as wide as
 * the gate climbing the podium to it, banners on the rim. The low western sun lights the west of its outer
 * wall and the east of its inner one.
 *
 * Geometry is pure (`coliseumParts`), so the painter, the paved apron in
 * front of it (trail-road.ts) and the placement read the same shape.
 */
import {
  clamp01,
  css,
  fbm,
  grain,
  hazed,
  ink,
  mix,
  tone,
  trace,
  valueNoise,
  type Ctx,
  type RGB,
} from "../../../../comic/scenery/paint/brush";
import { VALE } from "../../../../comic/scenery/paint/palette";
import type { Stand } from "../stand";

type Pt = readonly [number, number];

/** The building at size 1, in painting units. */
export const COLISEUM = {
  /** The arena wall's half-width and its depth on the ground (seen from above). */
  rx: 220,
  ry: 56,
  /** The near wall's height, and the far wall's. */
  nearH: 62,
  farH: 100,
  /** The podium: its height and how far it reaches past the wall. */
  podium: 22,
  podiumPad: 16,
  /** The rim's inner edge, against the wall's outer one. */
  inner: 0.88,
  /**
   * Where the gate stands round the curve (cos of its angle): east of the
   * front, where the road, coming in from the west, runs on to it.
   */
  gateCos: 0.6,
  /** The gate's width at size 1, before the curve narrows it. */
  gateW: 78,
  /** How far the steps reach out in front of the podium. */
  stepsOut: 26,
  steps: 4,
} as const;

/** The podium's half-width and depth (its ground footprint). */
export const PODIUM_RX = COLISEUM.rx + COLISEUM.podiumPad;
export const PODIUM_RY =
  COLISEUM.ry + COLISEUM.podiumPad * (COLISEUM.ry / COLISEUM.rx);

/** Its shape at a stand, in painting units. */
export function coliseumParts(x: number, footY: number, k: number) {
  const C = COLISEUM;
  const cy = footY - PODIUM_RY * k;
  const lift = C.podium * k;
  /** A point on an oval round the centre at angle t (π/2 is the front). */
  const on = (t: number, rx: number, ry: number, up = 0): Pt => [
    x + Math.cos(t) * rx * k,
    cy + Math.sin(t) * ry * k - up,
  ];
  /** The wall's height at angle t: low at the front, tall at the back. */
  const wallH = (t: number) =>
    (C.nearH + ((C.farH - C.nearH) * (1 - Math.sin(t))) / 2) * k;
  const gateT = Math.acos(C.gateCos);
  const gateHalf = (C.gateW / 2) * Math.sin(gateT) * k;
  const gateFoot = on(gateT, C.rx, C.ry, lift);
  const podiumAtGate = on(gateT, PODIUM_RX, PODIUM_RY);
  return {
    cy,
    lift,
    on,
    wallH,
    gateT,
    gateHalf,
    gateFoot,
    /** The foot of the lowest step, where the apron meets the steps. */
    stepsFoot: [podiumAtGate[0], podiumAtGate[1] + C.stepsOut * k * 0.35] as Pt,
    /** The steps' half-width: a little wider than the gate. */
    stepsHalf: gateHalf * 1.25,
  };
}

const samples = (from: number, to: number, n = 48) =>
  Array.from({ length: n + 1 }, (_, i) => from + ((to - from) * i) / n);

/**
 * Curved sandstone: blocks in courses, lit by how the wall turns to the
 * west (`litAt(x)`, 0..1), mortar joints darker.
 */
function curvedStone(
  c: Ctx,
  pts: readonly Pt[],
  o: {
    seed: number;
    course: number;
    haze: number;
    litAt: (x: number) => number;
  },
) {
  const xs = pts.map(([x]) => x);
  const ys = pts.map(([, y]) => y);
  const box = {
    x: Math.min(...xs) - 2,
    y: Math.min(...ys) - 2,
    w: Math.max(...xs) - Math.min(...xs) + 4,
    h: Math.max(...ys) - Math.min(...ys) + 4,
  };
  trace(c, pts);
  c.fillStyle = css(hazed(VALE.stone, o.haze, VALE.haze));
  c.fill();
  trace(c, pts);
  grain(c, box, 1.2, (px, py) => {
    const row = Math.floor(py / o.course);
    const off = (row % 2) * o.course;
    const bw = o.course * 2;
    const block = Math.floor((px + off) / bw);
    let col = mix(VALE.stoneShade, VALE.stone, o.litAt(px));
    col = tone(col, (o.litAt(px) - 0.5) * 0.3);
    col = tone(col, (valueNoise(block, row, o.seed) - 0.5) * 0.16);
    col = tone(col, (fbm(px / 6, py / 6, o.seed + 1, 2) - 0.5) * 0.14);
    if (py % o.course < 1.1 || (px + off) % bw < 1.1) col = tone(col, -0.28);
    return [...hazed(col, o.haze, VALE.haze), 255] as [
      number,
      number,
      number,
      number,
    ];
  });
}

/** An arched opening: a dark recess with its east jamb catching the light. */
function arch(
  c: Ctx,
  x: number,
  foot: number,
  w: number,
  h: number,
  haze: number,
  deep: RGB = [44, 28, 20],
) {
  const r = w / 2;
  c.beginPath();
  c.moveTo(x - r, foot);
  c.lineTo(x - r, foot - h + r);
  c.arc(x, foot - h + r, r, Math.PI, 0);
  c.lineTo(x + r, foot);
  c.closePath();
  c.fillStyle = css(hazed(mix(VALE.stoneDeep, deep, 0.5), haze, VALE.haze));
  c.fill();
  // The low western sun reaches in onto the east jamb.
  c.fillStyle = css(hazed(VALE.stoneShade, haze, VALE.haze), 0.8);
  c.fillRect(x + r * 0.35, foot - h + r * 1.1, r * 0.5, h - r * 1.1);
}

/** The banner colours: the Coliseum's blue and gold, as in the comic. */
export const BANNERS: readonly RGB[] = [
  [78, 95, 136],
  [255, 214, 91],
];

function banner(c: Ctx, at: Pt, k: number, i: number, haze: number) {
  const [x, y] = at;
  const pole = 30 * k;
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(x, y - pole);
  ink(c, 1.6, 0.8);
  // A hanging banner with a swallowtail, from a short crossbar.
  const w = 9 * k,
    h = 17 * k,
    top = y - pole + 2 * k;
  trace(c, [
    [x, top],
    [x + w, top],
    [x + w, top + h],
    [x + w / 2, top + h - 4 * k],
    [x, top + h],
  ]);
  c.fillStyle = css(hazed(BANNERS[i % 2], haze * 0.8, VALE.haze));
  c.fill();
  c.fillStyle = css(hazed(tone(BANNERS[i % 2], -0.3), haze, VALE.haze));
  c.fillRect(x + w * 0.62, top, w * 0.38, h - 2 * k);
  trace(c, [
    [x, top],
    [x + w, top],
    [x + w, top + h],
    [x + w / 2, top + h - 4 * k],
    [x, top + h],
  ]);
  ink(c, 1.2, 0.7);
}

export function coliseum(c: Ctx, s: Stand) {
  const C = COLISEUM;
  const { x, k, haze, seed } = s;
  const g = coliseumParts(x, s.y, k);
  const { on, wallH, lift } = g;
  const front = samples(0, Math.PI);
  const back = samples(Math.PI, Math.PI * 2);
  const all = samples(0, Math.PI * 2, 96);
  /** How lit the outer wall is at x: its west turns to the sun. */
  const outerLit = (px: number) =>
    clamp01(0.55 - ((px - x) / (C.rx * k)) * 0.45);

  // The podium: its front face, then its paved top.
  const podiumTop = (t: number) => on(t, PODIUM_RX, PODIUM_RY, lift);
  curvedStone(
    c,
    [
      ...front.map((t) => on(t, PODIUM_RX, PODIUM_RY)),
      ...[...front].reverse().map(podiumTop),
    ],
    { seed, course: 7 * k, haze, litAt: outerLit },
  );
  trace(c, all.map(podiumTop));
  c.fillStyle = css(hazed(tone(VALE.stone, 0.18), haze, VALE.haze));
  c.fill();
  trace(c, [
    ...front.map((t) => on(t, PODIUM_RX, PODIUM_RY)),
    ...back.map(podiumTop),
  ]);
  ink(c, 2.2, 0.75);

  // Inside: the far wall's tiers, lit on the east, then the sand floor.
  const innerTop = (t: number) =>
    on(t, C.rx * C.inner, C.ry * C.inner, lift + wallH(t));
  const rimOuter = (t: number) => on(t, C.rx, C.ry, lift + wallH(t));
  trace(c, all.map(innerTop));
  const inside = c.createLinearGradient(x - C.rx * k, 0, x + C.rx * k, 0);
  inside.addColorStop(0, css(hazed(VALE.stoneDeep, haze, VALE.haze)));
  inside.addColorStop(0.55, css(hazed(VALE.stoneShade, haze, VALE.haze)));
  inside.addColorStop(1, css(hazed(tone(VALE.stone, 0.1), haze, VALE.haze)));
  c.fillStyle = inside;
  c.fill();
  c.save();
  trace(c, all.map(innerTop));
  c.clip();
  // The tiers step down toward the floor.
  for (let i = 1; i <= 5; i++) {
    const f = i / 6;
    const r = C.inner - f * 0.14;
    c.beginPath();
    back.forEach((t, n) => {
      const [px, py] = on(t, C.rx * r, C.ry * r, lift + wallH(t) * (1 - f));
      if (n) c.lineTo(px, py);
      else c.moveTo(px, py);
    });
    ink(c, 1.1, 0.35);
  }
  // The sand floor; the west wall's shadow across its west side.
  const floorR = C.inner - 0.16;
  trace(
    c,
    all.map((t) => on(t, C.rx * floorR, C.ry * floorR, lift)),
  );
  const sand = c.createLinearGradient(
    x - C.rx * k * floorR,
    0,
    x + C.rx * k * floorR,
    0,
  );
  sand.addColorStop(0, css(hazed(tone(VALE.road, -0.35), haze, VALE.haze)));
  sand.addColorStop(0.4, css(hazed(VALE.road, haze, VALE.haze)));
  sand.addColorStop(1, css(hazed(VALE.roadLit, haze, VALE.haze)));
  c.fillStyle = sand;
  c.fill();
  c.restore();

  // The rim's top all round: lit stone, its inner edge inked.
  c.beginPath();
  all.forEach((t, n) => {
    const [px, py] = rimOuter(t);
    if (n) c.lineTo(px, py);
    else c.moveTo(px, py);
  });
  c.closePath();
  all.forEach((t, n) => {
    const [px, py] = innerTop(t);
    if (n) c.lineTo(px, py);
    else c.moveTo(px, py);
  });
  c.closePath();
  c.fillStyle = css(hazed(tone(VALE.stone, 0.22), haze, VALE.haze));
  c.fill("evenodd");
  trace(c, all.map(innerTop));
  ink(c, 1.4, 0.6);

  // Banners on the far rim, behind the near wall's top.
  [1.22, 1.4, 1.6, 1.78].forEach((f, i) =>
    banner(c, rimOuter(Math.PI * f), k, i, haze),
  );

  // The near wall's outer face, its arches, and its cornice.
  const wallFoot = (t: number) => on(t, C.rx, C.ry, lift);
  const face = [...front.map(wallFoot), ...[...front].reverse().map(rimOuter)];
  curvedStone(c, face, {
    seed: seed + 5,
    course: 6 * k,
    haze,
    litAt: outerLit,
  });
  c.save();
  trace(c, face);
  c.clip();
  const arches = 13;
  for (let i = 0; i < arches; i++) {
    const t = (Math.PI * (i + 0.5)) / arches;
    if (Math.abs(t - g.gateT) < 0.24) continue;
    const [ax, foot] = wallFoot(t);
    const span = Math.sin(t);
    if (span < 0.3) continue;
    const h = wallH(t);
    arch(c, ax, foot - h * 0.1, 14 * k * span, h * 0.6, haze);
  }
  // The cornice: a shaded band under the rim.
  c.beginPath();
  front.forEach((t, n) => {
    const [px, py] = rimOuter(t);
    if (n) c.lineTo(px, py + 5 * k);
    else c.moveTo(px, py + 5 * k);
  });
  [...front].reverse().forEach((t) => {
    const [px, py] = rimOuter(t);
    c.lineTo(px, py);
  });
  c.closePath();
  c.fillStyle = css(hazed(VALE.stoneDeep, haze, VALE.haze), 0.35);
  c.fill();
  c.restore();
  trace(c, face);
  ink(c, 2.2, 0.8);

  // The grand gate, shut, in a stone frame.
  const [gx, gFoot] = g.gateFoot;
  const gh = wallH(g.gateT) * 0.86;
  const gw = g.gateHalf * 2;
  arch(c, gx, gFoot, gw * 1.22, gh * 1.06, haze);
  c.beginPath();
  c.moveTo(gx - gw / 2, gFoot);
  c.lineTo(gx - gw / 2, gFoot - gh + gw / 2);
  c.arc(gx, gFoot - gh + gw / 2, gw / 2, Math.PI, 0);
  c.lineTo(gx + gw / 2, gFoot);
  c.closePath();
  const doors = c.createLinearGradient(gx - gw / 2, 0, gx + gw / 2, 0);
  doors.addColorStop(0, css(hazed(VALE.woodLit, haze, VALE.haze)));
  doors.addColorStop(1, css(hazed(VALE.woodShade, haze, VALE.haze)));
  c.fillStyle = doors;
  c.fill();
  ink(c, 2, 0.85);
  c.beginPath();
  c.moveTo(gx, gFoot - gh);
  c.lineTo(gx, gFoot);
  ink(c, 1.4, 0.8);
  // Studs on the leaves.
  c.fillStyle = css(hazed(VALE.stoneDeep, haze, VALE.haze));
  for (let row = 1; row <= 3; row++)
    for (const side of [-1, 1]) {
      c.beginPath();
      c.arc(
        gx + side * gw * 0.24,
        gFoot - (gh * row) / 4.2,
        1.6 * k,
        0,
        Math.PI * 2,
      );
      c.fill();
    }

  // The steps, as wide as the gate's frame, from the podium's top down to
  // the apron, nearer ones lower and lighter on their treads.
  const half = g.stepsHalf;
  const [, topY] = podiumTop(g.gateT);
  const [, footY] = g.stepsFoot;
  for (let i = 0; i < C.steps; i++) {
    const y0 = topY + ((footY - topY) * i) / C.steps;
    const y1 = topY + ((footY - topY) * (i + 1)) / C.steps;
    const w = half * (1 + i * 0.04);
    const tread = y0 + (y1 - y0) * 0.4;
    trace(c, [
      [gx - w, y0],
      [gx + w, y0],
      [gx + w, tread],
      [gx - w, tread],
    ]);
    c.fillStyle = css(hazed(tone(VALE.stone, 0.25), haze, VALE.haze));
    c.fill();
    trace(c, [
      [gx - w, tread],
      [gx + w, tread],
      [gx + w, y1],
      [gx - w, y1],
    ]);
    const riser = c.createLinearGradient(gx - w, 0, gx + w, 0);
    riser.addColorStop(0, css(hazed(VALE.stone, haze, VALE.haze)));
    riser.addColorStop(1, css(hazed(VALE.stoneShade, haze, VALE.haze)));
    c.fillStyle = riser;
    c.fill();
    trace(c, [
      [gx - w, y0],
      [gx + w, y0],
      [gx + w, y1],
      [gx - w, y1],
    ]);
    ink(c, 1.3, 0.6);
  }

  // Banners on the near rim, either side of the gate.
  [0.1, 0.55, 0.82].forEach((f, i) =>
    banner(c, rimOuter(Math.PI * f), k, i + 1, haze),
  );
}
