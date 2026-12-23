import type Phaser from "phaser";
import type { Ability } from "@arena/shared";
import { smoothstep } from "../../animation/fade-curves";
import { fxFor, type Fx } from "../../fx-engine";
import type { Follow, G, Shot } from "../../fx-kits";
import { floorCone } from "../../fx-bits/floor-cone";
import { fireTones, type FireTones } from "../../ultimate-fx/flames";
import type { Pt } from "../../ultimate-fx/lightning";
import type { MoveFx } from "../move";
import { scorched } from "../scorched";

/**
 * Cindrake · Cinder Snap: a jaw of ember teeth, coal at the root and white at
 * the point, snaps shut on everything in reach. Its two rows are the reach's
 * own near and far side, and they meet between.
 */
const BITES = 320,
  /** The crack is at the very start: shut within 50 ms. */
  SHUT = 0.15;
const COAL = 0x46221a,
  COAL_LIT = 0x8a4a34;

/** One of the jaw's two rows, as shares of the reach. */
interface Row {
  teeth: number;
  /** Where its gum lies when shut, and how far it opens. */
  gum: number;
  opens: number;
  /** Its teeth's length; below 0 they point back at Cindrake. */
  long: number;
}
const ROWS: Row[] = [
  { teeth: 6, gum: 0.93, opens: 0.06, long: -0.31 },
  { teeth: 5, gum: 0.46, opens: -0.16, long: 0.29 },
];

interface Fang {
  root: Pt;
  tip: Pt;
  half: number;
  /** How far its point curves aside. */
  hook: number;
}
/**
 * A fang from its root to its point; `heat` lights it from the point down.
 * `fine` adds the tone and the light that Low goes without.
 */
function fang(
  g: G,
  { root, tip, half, hook }: Fang,
  heat: number,
  tones: FireTones,
  alpha: number,
  fine: boolean,
) {
  const dx = tip.x - root.x,
    dy = tip.y - root.y,
    long = Math.hypot(dx, dy) || 1,
    at = (along: number, side: number): Pt => {
      const off = side * half + hook * along * along;
      return {
        x: root.x + dx * along - (dy / long) * off,
        y: root.y + dy * along + (dx / long) * off,
      };
    },
    // Its half width `u` of the way out: full at the root, then to a point.
    width = (u: number) => (1 - u) ** 0.72 * (1 + 0.25 * u),
    // The part that glows starts in a point too, like fire up a coal.
    part = (from: number, thin: number) => {
      const steps = [0, 0.25, 0.5, 0.75].map((k) => from + (1 - from) * k),
        w = (u: number) => width(u) * thin;
      return [
        at(Math.max(0, from - (from > 0 ? 0.22 : 0)), 0),
        ...steps.map((u) => at(u, -w(u))),
        at(1, 0),
        ...steps.reverse().map((u) => at(u, w(u))),
      ];
    };
  g.lineStyle(4.4, tones.ink, alpha).strokePoints(part(0, 1), true, true);
  g.fillStyle(COAL, alpha).fillPoints(part(0, 1), true);
  if (fine)
    g.fillStyle(tones.deep, alpha).fillPoints(
      part(0.5 - 0.3 * heat, 0.86),
      true,
    );
  for (const [from, thin, tone] of [
    [0.62 - 0.28 * heat, 0.72, tones.body],
    [0.76 - 0.26 * heat, 0.56, tones.gold],
    [0.88 - 0.22 * heat, 0.36, tones.pale],
  ])
    g.fillStyle(tone, alpha).fillPoints(part(from, thin), true);
  if (!fine) return;
  // The light falls from the upper left, on the side turned to it.
  const lit = dy - dx > 0 ? 1 : -1;
  g.lineStyle(1.8, COAL_LIT, alpha).strokePoints(
    [0.04, 0.22, 0.42].map((u) => at(u, lit * width(u) * 0.8)),
    false,
  );
}

/** How the jaw stands now. */
interface Bite {
  /** 1 wide open, 0 shut. */
  open: number;
  heat: number;
  alpha: number;
}
function jaw(
  fx: Fx,
  me: Pt,
  a: Ability,
  angle: number,
  { open, heat, alpha }: Bite,
  tones: FireTones,
) {
  const wide = Math.acos(a.arc ?? 0.35) * 0.9,
    at = (r: number, way: number): Pt => ({
      x: me.x + Math.cos(way) * r,
      y: me.y + Math.sin(way) * r,
    });
  for (const row of ROWS) {
    const gum = a.range * (row.gum + row.opens * open),
      share = wide / row.teeth;
    for (let i = 0; i < row.teeth; i++) {
      const u = ((i + 0.5) / row.teeth) * 2 - 1,
        way = angle + u * wide,
        root = at(gum, way),
        // The eye teeth are the longest.
        eye = Math.abs(Math.abs(u) - 0.45) < 0.25 ? 1.12 : 0.88,
        // Standing in their place, so whoever is bitten stays in sight.
        g = fx.stand(root.y),
        ridge = [-1, -0.5, 0, 0.5, 1].map((k) =>
          at(gum, way + k * share * 1.04),
        );
      fang(
        g,
        {
          root,
          tip: at(gum + a.range * row.long * eye, way),
          half: Math.min(gum * share * 0.8, 17),
          // They curve in toward the middle of the bite.
          hook: Math.sign(u) * Math.sign(row.long) * -9,
        },
        heat,
        tones,
        alpha,
        fx.lavish,
      );
      // The gum they grow from: one ridge of coal, fire along its crack.
      for (const [across, tone] of [
        [9.5, tones.ink],
        [5.6, COAL],
        [1.8, heat > 0.4 ? tones.body : tones.deep],
      ])
        g.lineStyle(across, tone, alpha).strokePoints(ridge, false);
    }
  }
}

function snap(
  scene: Phaser.Scene,
  a: Ability,
  x: number,
  y: number,
  angle: number,
  color: number,
  shot: Shot,
  at?: Follow,
) {
  const fx = fxFor(scene),
    tones = fireTones(color),
    meet = a.range * 0.66,
    spread = Math.acos(a.arc ?? 0.35);
  for (const off of [-0.5, 0, 0.5])
    fx.burst({
      x: x + Math.cos(angle + off * spread) * meet,
      y: y + Math.sin(angle + off * spread) * meet,
      z: 8,
      count: fx.lavish ? 4 : 2,
      kind: "ember",
      color: [tones.gold, tones.pale, tones.body],
      speed: [60, 170],
      up: [70, 200],
      life: [0.25, 0.5],
      size: [1.3, 2.2],
      grav: 420,
    });
  shot(BITES, (k) => {
    const me = at?.() ?? { x, y },
      shut = fx.reduced ? 1 : smoothstep(0, SHUT, k),
      goes = smoothstep(0.42, 1, k),
      flash = smoothstep(0.04, SHUT, k) * (1 - smoothstep(SHUT, 0.6, k));
    floorCone(
      fx,
      {
        ...me,
        range: a.range,
        angle,
        spread,
        color: tones.body,
        ink: tones.ink,
      },
      0.15 * (1 - goes),
      0,
    );
    fx.glow(
      me.x + Math.cos(angle) * meet,
      me.y + Math.sin(angle) * meet,
      46,
      tones.gold,
      0.6 * flash,
    );
    jaw(
      fx,
      me,
      a,
      angle,
      {
        open: 1 - shut,
        heat: 1 - goes,
        alpha: smoothstep(0, 0.08, k) * (1 - goes * goes),
      },
      tones,
    );
  });
}

export const cinderSnap: MoveFx = { cast: snap, hit: scorched(2) };
