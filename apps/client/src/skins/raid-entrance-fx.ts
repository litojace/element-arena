import type Phaser from "phaser";
import { WORLD_ART } from "../../../../packages/shared/src/world-art";
import { easeIn, easeOut, hash, life, pop, span } from "./fx-timing";
import { sparkle } from "./skin-fx";

/**
 * The raid bosses' entrances, drawn over the greeting (t seconds in) behind
 * the fighter, each in its boss's own look since the bosses were remade
 * (14 Nov; owner, 26 Nov: the old ones were "khá outdated"). Their ids stay
 * the old boss names (CLAUDE.md, raid-roster.ts). The other bosses' are
 * signature scenes (signature/index.ts).
 *
 * `x`, `y`: the effect's origin (as every Look effect gets it); the floor
 * is `WORLD_ART.fighterFeet` lower, where the feet stand.
 *
 * In a match the fighter's name and health bar sit above its head, about
 * 100 to 140 units over the floor and 65 either side: a piece that settles
 * there is hidden on a phone, so what stays (a cloud, a lantern, a prism)
 * settles lower, or beside the fighter.
 */
type G = Phaser.GameObjects.Graphics;
type Pt = { x: number; y: number };
export interface DrawnEntrance {
  /** Seconds it draws for. */
  length: number;
  /**
   * The room it takes in a thumbnail, in entrance units: `w` wide, `h`
   * tall, the origin `feet` of the way down (the usual frame: 104, 92,
   * 0.82).
   */
  reach: { w: number; h: number; feet: number };
  /** The moment a catalogue tile shows. */
  still: number;
  /**
   * Draw it `t` seconds in. `front`: a layer over the fighter, for what
   * lies on the near half of the ground (a match passes it; elsewhere it is
   * `under`). `flat`: the ground plane's flatness where the caller knows it.
   * `plain`: Low graphics: the object itself, without its extras.
   */
  draw: (
    under: G,
    x: number,
    y: number,
    sc: number,
    t: number,
    front?: G,
    flat?: number,
    plain?: boolean,
  ) => void;
}

const floorOf = (y: number, sc: number) => y + WORLD_ART.fighterFeet * sc;

/** A jagged bolt from (x0, y0) to (x1, y1), re-forking with `seed`. */
function bolt(
  g: G,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  seed: number,
  color: number,
  alpha: number,
  sc: number,
) {
  const pts: Pt[] = [];
  for (let i = 0; i <= 7; i++) {
    const k = i / 7,
      jitter = i === 0 || i === 7 ? 0 : (hash(seed + i) - 0.5) * 26 * sc;
    pts.push({ x: x0 + (x1 - x0) * k + jitter, y: y0 + (y1 - y0) * k });
  }
  g.lineStyle(13 * sc, color, 0.22 * alpha).strokePoints(pts);
  g.lineStyle(5 * sc, color, 0.95 * alpha).strokePoints(pts);
  g.lineStyle(2 * sc, 0xffffff, alpha).strokePoints(pts);
  g.fillStyle(0xffffff, 0.5 * alpha).fillCircle(x1, y1, 9 * sc);
}
/** A thunder-jelly: a round bell with two eyes and wavy tentacles. */
function jelly(
  g: G,
  cx: number,
  cy: number,
  s: number,
  color: number,
  t: number,
  alpha: number,
) {
  g.fillStyle(color, 0.22 * alpha).fillCircle(cx, cy, 15 * s);
  g.lineStyle(1.8 * s, color, 0.9 * alpha);
  for (let i = -1; i <= 1; i++) {
    const tx = cx + i * 5 * s,
      w = Math.sin(t * 9 + i * 2) * 2.5 * s;
    g.lineBetween(tx, cy, tx + w, cy + 7 * s).lineBetween(
      tx + w,
      cy + 7 * s,
      tx - w,
      cy + 13 * s,
    );
  }
  g.fillStyle(color, alpha).beginPath();
  g.arc(cx, cy, 9 * s, Math.PI, Math.PI * 2)
    .closePath()
    .fillPath();
  g.fillStyle(0xffffff, 0.75 * alpha).fillEllipse(
    cx - 3.5 * s,
    cy - 5.5 * s,
    4 * s,
    2.4 * s,
  );
  g.fillStyle(0x2b2440, alpha)
    .fillCircle(cx - 3 * s, cy - 2 * s, 1.3 * s)
    .fillCircle(cx + 3 * s, cy - 2 * s, 1.3 * s);
}
/**
 * Storm Twins (Lightning-strike): two bolts strike the spot, one gold, one
 * ice blue (Fizz and Crackle's opposite charges), the floor flashes, then
 * the two little thunder-jellies bob either side of the fighter, their
 * crackling ribbon strung behind its head, and pop into sparks.
 */
function stormTwins(g: G, x: number, y: number, sc: number, t: number) {
  const gy = floorOf(y, sc);
  const strikes: [number, number, number, number][] = [
    [0, -40, -8, 0xffe18b],
    [0.16, 44, 8, 0x8edfff],
  ];
  for (const [at, from, to, color] of strikes) {
    const k = (t - at) / 0.24;
    if (k >= 0 && k < 1)
      bolt(
        g,
        x + from * sc,
        gy - 150 * sc,
        x + to * sc,
        gy,
        7 + Math.floor(t * 25) * 3,
        color,
        (0.65 + 0.35 * hash(Math.floor(t * 40))) * (1 - k * k),
        sc,
      );
  }
  const flash = span(t, 0, 0.5);
  if (flash < 1) {
    g.fillStyle(0xffffff, 0.45 * (1 - flash)).fillEllipse(
      x,
      gy,
      76 * sc * easeOut(flash),
      20 * sc * easeOut(flash),
    );
    g.lineStyle(2 * sc, 0xffe18b, 0.8 * (1 - flash)).strokeEllipse(
      x,
      gy,
      110 * sc * easeOut(flash),
      28 * sc * easeOut(flash),
    );
  }
  const twins: [number, number, number][] = [
    [-1, 0.3, 0xffe18b],
    [1, 0.42, 0x8edfff],
  ];
  const pos = (side: number) => ({
    x: x + side * 46 * sc,
    y: gy - 64 * sc + Math.sin(t * 5 + side) * 5 * sc,
  });
  const gone = span(t, 1.5, 1.72);
  const shown = (start: number) =>
    pop(span(t, start, start + 0.2)) * (1 - gone);
  // The ribbon: two crackling strands between them, behind the head.
  const ribbon = Math.min(shown(0.3), shown(0.42));
  if (ribbon > 0.05) {
    const a = pos(-1),
      b = pos(1);
    for (const [color, seed] of [
      [0xffe18b, 31],
      [0x8edfff, 57],
    ] as const) {
      const pts: Pt[] = [];
      for (let i = 0; i <= 8; i++) {
        const k = i / 8;
        pts.push({
          x: a.x + (b.x - a.x) * k,
          y:
            a.y +
            (b.y - a.y) * k +
            Math.sin(k * Math.PI) * 12 * sc +
            (i % 8
              ? (hash(seed + i + Math.floor(t * 18) * 9) - 0.5) * 7 * sc
              : 0),
        });
      }
      g.lineStyle(2.4 * sc, color, 0.9 * ribbon).strokePoints(pts);
    }
  }
  for (const [side, start, color] of twins) {
    const s = shown(start);
    if (s > 0.02) {
      const p = pos(side);
      jelly(g, p.x, p.y, sc * 1.35 * s, color, t, 1);
    }
  }
  if (gone > 0 && gone < 1)
    for (const [side, , color] of twins) {
      const p = pos(side);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2,
          d = 22 * sc * easeOut(gone);
        sparkle(
          g,
          p.x + Math.cos(a) * d,
          p.y + Math.sin(a) * d,
          3.2 * sc * (1 - gone),
          color,
          1 - gone,
        );
      }
    }
}

/** A paper lantern lit from inside, `glow` how bright (0..2). */
function lantern(
  g: G,
  cx: number,
  cy: number,
  s: number,
  glow: number,
  alpha: number,
  paper: number,
  frame: number,
  flicker: number,
) {
  g.fillStyle(0xffb347, 0.16 * glow * alpha).fillCircle(cx, cy, 28 * s);
  g.fillStyle(0xffd27a, 0.2 * glow * alpha).fillCircle(cx, cy, 17 * s);
  g.fillStyle(paper, alpha).fillEllipse(cx, cy, 21 * s, 25 * s);
  g.fillStyle(0xffe6a6, (0.55 + 0.3 * flicker) * alpha).fillEllipse(
    cx,
    cy + 1 * s,
    12 * s,
    17 * s,
  );
  g.fillStyle(0xfffbe8, (0.75 + 0.25 * flicker) * alpha).fillEllipse(
    cx,
    cy + 3 * s,
    4 * s,
    7 * s,
  );
  g.lineStyle(1 * s, frame, 0.45 * alpha)
    .lineBetween(cx - 6 * s, cy - 10 * s, cx - 6 * s, cy + 10 * s)
    .lineBetween(cx + 6 * s, cy - 10 * s, cx + 6 * s, cy + 10 * s);
  g.fillStyle(frame, alpha)
    .fillRect(cx - 6 * s, cy - 14 * s, 12 * s, 3 * s)
    .fillRect(cx - 5 * s, cy + 11 * s, 10 * s, 3 * s);
}
/**
 * Inkpurr (Shadowstep): a drop of ink falls and splats into a pool at the
 * fighter's feet; a little ink cat peeks out of the pool beside it and
 * blinks, two lanterns of the Lantern Yard light up either side, then the
 * ink drains away.
 */
function inkpurr(g: G, x: number, y: number, sc: number, t: number) {
  const gy = floorOf(y, sc);
  const drop = span(t, 0, 0.22);
  if (drop < 1) {
    const cy = gy - 150 * sc * (1 - easeIn(drop));
    g.fillStyle(0x231a3d, 1)
      .fillCircle(x, cy, 8 * sc)
      .fillTriangle(
        x - 7.5 * sc,
        cy - 3 * sc,
        x + 7.5 * sc,
        cy - 3 * sc,
        x,
        cy - 20 * sc,
      );
    g.lineStyle(1.4 * sc, 0x9c7bff, 0.9).strokeCircle(x, cy, 8 * sc);
    g.fillStyle(0xc9b6ff, 0.9).fillCircle(x - 2.6 * sc, cy - 2 * sc, 2 * sc);
  }
  const pool = easeOut(span(t, 0.2, 0.42)) * (1 - easeIn(span(t, 1.45, 1.9)));
  if (pool > 0.02) {
    g.fillStyle(0x231a3d, 0.92).fillEllipse(
      x,
      gy,
      108 * sc * pool,
      28 * sc * pool,
    );
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2 + 0.4,
        r = (5 + hash(i + 3) * 5) * sc * pool;
      g.fillEllipse(
        x + Math.cos(a) * 54 * sc * pool,
        gy + Math.sin(a) * 14 * sc * pool,
        r * 2,
        r * 0.8,
      );
    }
    g.fillStyle(0x5b4a99, 0.45).fillEllipse(
      x - 10 * sc * pool,
      gy - 2 * sc * pool,
      60 * sc * pool,
      10 * sc * pool,
    );
    // A violet rim of light, so the ink reads on a dark floor too.
    g.lineStyle(1.6 * sc, 0x9c7bff, 0.75).strokeEllipse(
      x,
      gy,
      110 * sc * pool,
      29 * sc * pool,
    );
  }
  const splash = span(t, 0.22, 0.62);
  if (splash > 0 && splash < 1)
    for (let i = 0; i < 8; i++) {
      const a = -Math.PI * (0.12 + (i / 7) * 0.76),
        d = (40 + hash(i) * 26) * sc * easeOut(splash);
      g.fillStyle(0x2b2245, 1 - splash).fillCircle(
        x + Math.cos(a) * d,
        Math.min(gy, gy + Math.sin(a) * d * 0.8 + 40 * sc * splash * splash),
        (2.6 - splash) * sc,
      );
    }
  // The little ink cat beside the fighter, Inkpurr itself: it pops up out
  // of the ink, blinks its lantern eyes, flicks its crescent-moon tail and
  // sinks back.
  const peek = pop(span(t, 0.45, 0.65)) * (1 - easeIn(span(t, 1.1, 1.35)));
  if (peek > 0.02) {
    const cx = x + 50 * sc,
      cy = gy - 1 * sc,
      s = sc * 1.45 * peek,
      flick = Math.sin(t * 7) * 2 * s;
    // Tail, curling up behind it to a crescent moon.
    g.lineStyle(3 * s, 0x231a3d, 1)
      .lineBetween(cx + 8 * s, cy - 4 * s, cx + 14 * s, cy - 12 * s)
      .lineBetween(cx + 14 * s, cy - 12 * s, cx + 13 * s + flick, cy - 19 * s);
    g.fillStyle(0xffd65b, 1).fillCircle(
      cx + 13 * s + flick,
      cy - 22 * s,
      3.6 * s,
    );
    g.fillStyle(0x231a3d, 1).fillCircle(
      cx + 14.6 * s + flick,
      cy - 23.2 * s,
      3 * s,
    );
    g.fillStyle(0x231a3d, 1).fillEllipse(cx, cy - 6 * s, 22 * s, 16 * s);
    g.fillTriangle(
      cx - 10 * s,
      cy - 9 * s,
      cx - 3 * s,
      cy - 12 * s,
      cx - 8 * s,
      cy - 20 * s,
    );
    g.fillTriangle(
      cx + 10 * s,
      cy - 9 * s,
      cx + 3 * s,
      cy - 12 * s,
      cx + 8 * s,
      cy - 20 * s,
    );
    g.lineStyle(1.2 * sc, 0x9c7bff, 0.85).strokeEllipse(
      cx,
      cy - 6 * s,
      22 * s,
      16 * s,
    );
    g.strokeTriangle(
      cx - 10 * s,
      cy - 9 * s,
      cx - 3 * s,
      cy - 12 * s,
      cx - 8 * s,
      cy - 20 * s,
    );
    g.strokeTriangle(
      cx + 10 * s,
      cy - 9 * s,
      cx + 3 * s,
      cy - 12 * s,
      cx + 8 * s,
      cy - 20 * s,
    );
    const blink = t > 0.86 && t < 0.94 ? 0.15 : 1;
    g.fillStyle(0xffd65b, 1)
      .fillEllipse(cx - 4 * s, cy - 8 * s, 3.6 * s, 4.4 * s * blink)
      .fillEllipse(cx + 4 * s, cy - 8 * s, 3.6 * s, 4.4 * s * blink);
  }
  const flicker = hash(Math.floor(t * 12));
  for (const [side, start, lift] of [
    [-1, 0.4, 64],
    [1, 0.56, 70],
  ]) {
    const on = life(t, start, start + 0.25, 1.5, 1.9);
    if (on > 0.02) {
      // Hanging from a string, swaying a little, lit one after the other.
      const sway = Math.sin(t * 3 + side) * 3 * sc,
        cx = x + side * 62 * sc + sway,
        cy = gy - lift * sc;
      g.lineStyle(1.2 * sc, 0x3a2c66, Math.min(1, on * 1.6)).lineBetween(
        cx - sway * 0.6,
        cy - 44 * sc,
        cx,
        cy - 13 * sc,
      );
      lantern(
        g,
        cx,
        cy,
        sc * 0.9,
        on,
        Math.min(1, on * 1.6),
        0xffd65b,
        0x3a2c66,
        flicker,
      );
    }
  }
}

/** The raid entrances that draw (ids are the old boss names: CLAUDE.md). */
export const RAID_DRAWN_ENTRANCES: Record<string, DrawnEntrance> = {
  "lightning-strike": {
    length: 1.75,
    reach: { w: 146, h: 180, feet: 0.778 },
    still: 0.62,
    draw: stormTwins,
  },
  shadowstep: {
    length: 1.9,
    reach: { w: 186, h: 195, feet: 0.785 },
    still: 0.85,
    draw: inkpurr,
  },
};
