import { smoothstep } from "../../animation/fade-curves";
import { easeIn, easeOut, life, mix, pop, span } from "../fx-timing";
import type { DrawnEntrance } from "../raid-entrance-fx";
import { drawCloudBank, type CloudBank } from "../signature/cloud-bank";
import { aboveFloor, faded } from "../signature/pens";
import {
  arc,
  contactShadow,
  cutStar,
  disc,
  roundOff,
  softPool,
  solidShape,
  stageAt,
  TAU,
  turned,
  type G,
  type Pt,
  type Stage,
} from "../signature/shapes";
import { drawCloudShot } from "./cloud-smoke";
import { drawTreasure, HEAP } from "./treasure-heap";

/**
 * Sky Pirates' entrance: the ship's great cannon rolls out from behind the captain,
 * its fuse burns down, and it fires a bank of cloud with the crew's gold in
 * it. The cloud thins, and there is the treasure, their flag on top.
 *
 * Seconds: the cannon stands by 0.36, fires at 0.62, the gold is down by 1.2,
 * the flag up at 1.35, the cloud gone by 1.6. From 2 the cannon rolls back
 * into smoke of its own, and the gold sinks into the floor under its flag.
 */
const LENGTH = 2.5;
const FIRES = 0.62;
const BRASS = {
  ink: 0x4a2608,
  base: 0xd99a35,
  lit: 0xffe39a,
  shade: 0x9c6420,
};
const WOOD = { ink: 0x2c1509, base: 0xa8482c, lit: 0xd97b4a, shade: 0x74301e };
const IRON = 0x3d3a4c;
/** Where the barrel is hung, and how it is aimed (radians, up). */
const PIVOT = { x: -92, y: -48 },
  /** Past the captain's head, not at it. */
  AIM = -0.78;
/** When the cannon rolls back, and when its smoke has hidden it. */
const BACK = [2, 2.2] as const;
/** The smoke it goes into, round its wheels and up over its mouth. */
const SMOKE: CloudBank = {
  puffs: [
    [-25, 4, 22],
    [29, 6, 24],
    [2, 10, 24],
    [2, -14, 26],
    [-20, -26, 25],
    [24, -34, 26],
    [8, -48, 24],
    [38, -62, 24],
    [46, -54, 23],
  ],
  ink: 0x7f93bd,
  base: 0xf4f8ff,
  lit: 0xffffff,
};
/** How far the gold goes down: its flag's whole height. */
const SINKS = 104;
/** How far along the barrel its mouth is. */
const BARREL = 66;

const mouthAt = (dx: number): Pt => ({
  x: PIVOT.x + dx + Math.cos(AIM) * BARREL,
  y: PIVOT.y + Math.sin(AIM) * BARREL,
});

function wheel(g: G, s: Stage, c: Pt, r: number, turn: number, far: boolean) {
  const p = s.at(c),
    rim = (k: number) => arc(p, r * k * s.u, r * k * s.u, 0, TAU, 26);
  g.lineStyle(8.4 * s.u, WOOD.ink).strokePoints(rim(0.86), true, true);
  g.lineStyle(5.4 * s.u, far ? WOOD.shade : WOOD.base).strokePoints(
    rim(0.86),
    true,
    true,
  );
  if (!far)
    g.lineStyle(1.5 * s.u, WOOD.lit).strokePoints(
      arc(p, r * 0.92 * s.u, r * 0.92 * s.u, Math.PI * 1.05, Math.PI * 1.7, 9),
    );
  for (let i = 0; i < 8; i++) {
    const a = turn + (i / 8) * TAU,
      end = {
        x: p.x + Math.cos(a) * r * 0.78 * s.u,
        y: p.y + Math.sin(a) * r * 0.78 * s.u,
      };
    g.lineStyle(4.6 * s.u, WOOD.ink).strokePoints([p, end]);
    g.lineStyle(2.4 * s.u, far ? WOOD.shade : WOOD.lit).strokePoints([p, end]);
  }
  disc(g.fillStyle(BRASS.ink), p.x, p.y, 6.6 * s.u);
  disc(g.fillStyle(BRASS.base), p.x, p.y, 5.2 * s.u);
  disc(g.fillStyle(BRASS.lit), p.x - 1.2 * s.u, p.y - 1.4 * s.u, 2 * s.u);
}

/** The barrel, breech to mouth, in its own space: x along it, y across. */
function barrel(g: G, s: Stage, c: Pt, hot: number, plain: boolean) {
  const p = turned(s.at(c), AIM, s.u),
    half = (x: number) => mix(20, 13.5, (x + 34) / 88),
    band = (x0: number, x1: number, more: number) =>
      solidShape(
        g,
        [
          p(x0, -half(x0) - more),
          p(x1, -half(x1) - more),
          p(x1, half(x1) + more),
          p(x0, half(x0) + more),
        ],
        BRASS.lit,
        BRASS.ink,
        1.4 * s.u,
      );
  // The knob at the breech.
  const knob = p(-46, 0);
  disc(g.fillStyle(BRASS.ink), knob.x, knob.y, 7.6 * s.u);
  disc(g.fillStyle(BRASS.base), knob.x, knob.y, 6 * s.u);
  const tube = [
    p(-40, -12),
    p(-34, -20),
    p(54, -13.5),
    p(58, -18),
    p(66, -18),
    p(66, 18),
    p(58, 18),
    p(54, 13.5),
    p(-34, 20),
    p(-40, 12),
  ];
  solidShape(g, tube, BRASS.base, BRASS.ink, 2 * s.u);
  g.fillStyle(BRASS.shade).fillPoints(
    [
      p(-39, 7),
      p(-34, 8),
      p(64, 7),
      p(64, 17),
      p(58, 17),
      p(54, 13),
      p(-34, 19),
      p(-39, 12),
    ],
    true,
  );
  g.fillStyle(BRASS.lit).fillPoints(
    [p(-34, -16.6), p(54, -10.8), p(54, -7), p(-34, -10)],
    true,
  );
  band(-30, -23, 1.6);
  band(14, 20, 1.6);
  band(57, 66, 4);
  // The mouth, a little toward us.
  const m = p(66, 0),
    mouth = (rx: number, ry: number) =>
      Array.from({ length: 20 }, (_, i) => {
        const a = (i / 20) * TAU;
        return p(66 + Math.cos(a) * rx, Math.sin(a) * ry);
      });
  solidShape(g, mouth(7, 18), BRASS.base, BRASS.ink, 1.6 * s.u);
  g.fillStyle(0x1b0f14).fillPoints(mouth(4.8, 12.6), true);
  if (hot > 0) {
    g.fillStyle(0xff8a3c, 0.9 * hot).fillPoints(mouth(4.4, 11.6), true);
    disc(g.fillStyle(0xffe7a8, 0.8 * hot), m.x, m.y, 5 * s.u);
  }
  if (plain) return;
  // The crew's star on its side.
  const star = Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i / 10) * TAU,
      r = i % 2 ? 4.4 : 10;
    return p(-5 + Math.cos(a) * r, Math.sin(a) * r);
  });
  solidShape(g, star, 0xd8384e, BRASS.ink, 1.2 * s.u);
}

/** The carriage: two stepped cheeks of painted wood. */
function carriage(g: G, s: Stage, dx: number) {
  const p = (x: number, y: number) => s.at({ x: x + dx, y });
  solidShape(
    g,
    roundOff(
      [
        p(-140, -14),
        p(-138, -26),
        p(-122, -28),
        p(-119, -36),
        p(-104, -38),
        p(-100, -48),
        p(-82, -48),
        p(-70, -30),
        p(-58, -24),
        p(-56, -12),
      ],
      2,
    ),
    WOOD.base,
    WOOD.ink,
    1.8 * s.u,
  );
  g.lineStyle(2 * s.u, WOOD.lit).strokePoints([
    p(-137, -23),
    p(-121, -25),
    p(-117, -33),
    p(-103, -35),
  ]);
  for (const x of [-128, -112, -66]) {
    const q = p(x, -19);
    disc(g.fillStyle(IRON), q.x, q.y, 2.4 * s.u);
  }
}

/** The fuse at the breech, a spark running down it. */
function fuse(g: G, s: Stage, dx: number, t: number) {
  const left = 1 - span(t, 0.16, FIRES);
  if (left <= 0) return;
  const p = turned(s.at({ x: PIVOT.x + dx, y: PIVOT.y }), AIM, s.u),
    line = Array.from({ length: 7 }, (_, i) => {
      const k = (i / 6) * left;
      return p(-27 - 4 * k, -20 - 14 * k + 3 * Math.sin(k * 6));
    }),
    tip = line[6];
  g.lineStyle(3.4 * s.u, WOOD.ink).strokePoints(line);
  g.lineStyle(1.7 * s.u, 0xf4e6c8).strokePoints(line);
  const r = (7 + 1.2 * Math.sin(t * 16)) * smoothstep(0.1, 0.2, t);
  g.fillStyle(0xffa63c, 0.3);
  disc(g, tip.x, tip.y, r * 1.5 * s.u);
  cutStar(
    g,
    tip.x,
    tip.y,
    r * 1.3 * s.u,
    { ink: 0xc2541a, lit: 0xfffbe0, shade: 0xffc53a },
    1,
  );
}

/** The flash at the mouth: a burst of points, there and gone. */
function flash(g: G, s: Stage, c: Pt, t: number) {
  const k = span(t, FIRES - 0.03, FIRES + 0.24),
    a = Math.sin(Math.PI * k ** 0.55);
  if (a <= 0.01) return;
  const burst = (r: number) =>
    Array.from({ length: 22 }, (_, i) => {
      const at = AIM + (i / 22) * TAU,
        // Longest the way it fires.
        d =
          r *
          mix(0.5, 1, k) *
          (i % 2 ? 0.52 : 1) *
          (0.75 + 0.6 * Math.max(0, Math.cos(at - AIM)));
      return s.at({
        x: c.x + 5 + Math.cos(at) * d,
        y: Math.max(-112, c.y + Math.sin(at) * d),
      });
    });
  g.fillStyle(0xf0642e, 0.9 * a).fillPoints(burst(40), true);
  g.fillStyle(0xffc53a, a).fillPoints(burst(30), true);
  g.fillStyle(0xfffbe0, a).fillPoints(burst(18), true);
}

/** The cannon on its carriage, its fuse and the shot. */
function cannon(
  under: G,
  s: Stage,
  lifted: Stage,
  dx: number,
  spin: number,
  t: number,
  plain: boolean,
) {
  wheel(under, lifted, { x: -74 + dx, y: -24 }, 21, spin, true);
  carriage(under, lifted, dx);
  barrel(
    under,
    lifted,
    { x: PIVOT.x + dx, y: PIVOT.y },
    life(t, FIRES, FIRES + 0.03, FIRES + 0.2, FIRES + 0.7),
    plain,
  );
  fuse(under, lifted, dx, t);
  wheel(under, lifted, { x: -98 + dx, y: -21 }, 23, spin, false);
  flash(under, s, mouthAt(dx), t);
}

export const SKY_CANNON: DrawnEntrance = {
  length: LENGTH,
  still: 1.55,
  reach: { w: 292, h: 142, feet: 0.68 },
  draw(under, x, y, sc, t, _front, flat = 0.42, plain = false) {
    if (t <= 0 || t >= LENGTH) return;
    const s = stageAt(x, y, sc),
      stay = 1 - smoothstep(BACK[1], 2.4, t),
      // It rolls out, and the shot kicks it back, to creep forward again.
      out = easeOut(span(t, 0, 0.36)),
      roll = 74 * (1 - out),
      kick =
        -13 * life(t, FIRES, FIRES + 0.05, FIRES + 0.09, FIRES + 0.5) +
        0.8 * Math.sin(t * 60) * life(t, 0.4, 0.55, 0.58, FIRES),
      dx = Math.max(2, roll + kick + 12 - 16 * easeIn(span(t, ...BACK))),
      spin = dx / 24,
      since = t - FIRES,
      hop = 5 * pop(life(t, FIRES, FIRES + 0.05, FIRES + 0.07, FIRES + 0.2)),
      // Small and hidden by the captain at first: it comes from behind them.
      size = mix(0.3, 1, out),
      // Its wheels settle in the smoke, its mouth well under the top of it.
      settles = 8 * easeIn(span(t, ...BACK)),
      lifted: Stage = {
        ...s,
        u: s.u * size,
        at: (p) =>
          s.at({
            x: p.x * size,
            y: mix(-30, 0, out) + p.y * size - hop + settles,
          }),
      };
    softPool(
      under,
      s,
      { x: 84, y: 4, w: 104, flat },
      0xffc53a,
      0.55 * smoothstep(1, 1.4, t) * stay,
      plain ? 4 : 9,
    );
    contactShadow(
      under,
      s,
      { x: (-90 + dx) * size, y: mix(-30, 2, out), w: 64 * size },
      0.8 * smoothstep(0.04, 0.3, t) * stay,
    );
    const sunk = SINKS * easeIn(span(t, 2, 2.4));
    if (sunk < SINKS)
      drawTreasure(
        sunk > 0 ? aboveFloor(under, s.at({ x: 0, y: HEAP.y + 5 }).y) : under,
        { ...s, at: (p) => s.at({ x: p.x, y: p.y + sunk }) },
        mouthAt(dx),
        since,
        0.73,
        plain,
      );
    drawCloudShot(under, s, mouthAt(dx), since, 1.05, plain);
    if (t < BACK[1]) cannon(under, s, lifted, dx, spin, t, plain);
    drawCloudBank(
      faded(under, 1 - smoothstep(BACK[1] + 0.06, LENGTH - 0.02, t)),
      s,
      SMOKE,
      { x: -90, y: -18 },
      easeOut(span(t, BACK[0], BACK[1])),
      t * 3,
      plain,
    );
  },
};
