import { CRACKED } from "../floor-marks/looks/stone";
import type Phaser from "phaser";
import { RULES, type Ability } from "@arena/shared";
import { WORLD_ART } from "../../../../packages/shared/src/world-art";
import { mixColour } from "../animation/colour-cycle";
import { smoothstep } from "../animation/fade-curves";
import { fxFor, type Fx } from "../fx-engine";
import { hash, type G, type Shot } from "../fx-kits";
import { PLUME, feather } from "../fx-bits/feather";
import { lane } from "../fx-bits/lane";
import { clamp01, easeIn, pop } from "../skins/fx-timing";
import { footShade, leaf, type Pt } from "./solids";
import { comesIn, givesWay } from "./still-fade";

/**
 * Halcyra · Skyline Lance: "A lance of aura across the whole court." While it
 * charges, wings of light open behind Halcyra and a lance puts itself together
 * along the aim, feather by feather, behind a crystal point like the beak. It
 * is thrown, not shone: it crosses the court in a blink, drives into the floor
 * where the server stopped it and stands there shivering, then comes apart,
 * while the feathers it shed on the way sink to the floor.
 *
 * Its fletching is as wide as the lane it hits.
 */
const { ink: INK, sky: SKY, pale: PALE, rust: ORANGE } = PLUME;
const WHITE = 0xffffff;
const LANE = { edge: INK, rim: PALE };

/** How deep its point goes into the floor. */
const DEEP = 16;
/** How high over the ground line it is held and flies. */
const LIFT = 14;
const FEET = WORLD_ART.fighterFeet;
/** Its tip ahead of Halcyra: as it is put together, and drawn back to throw. */
const AHEAD = 92,
  DRAWN = 66;
/**
 * Seconds: across the court, until it comes apart, and until it is gone. The
 * server has struck when it is thrown: its point is at whoever it hit in the
 * first frame, the torn air behind it, and in the floor in the next.
 */
const FLIES = 0.034,
  THROWN = 0.031;
/** Seconds until it leans in the floor, and until its point has got there:
 * whole until then, it goes in only after. */
const DROPS = 0.1,
  TOUCHES = 0.05;
/** How far past where the server stopped it its point goes, at least. */
const PAST = 14;
const STANDS = 0.55;
const GONE = 1.15;

/* The lance, back from its tip at 0 (world units, at its plain width). */
const POINT = 48;
/** How long the shaft's own two ends are drawn out. */
const SPIKE = 12;
const LONG = 158;
/** Where the air it tore begins behind its tip: hidden under its feathers. */
const TORN = 84;
/** The radius its fletching is drawn at. */
const RADIUS = 26;

interface Pose {
  tip: Pt;
  /** From its tip to its tail: a whole length is 1, less when seen end on. */
  back: Pt;
  /** Its width against its plain one. */
  size: number;
  alpha: number;
  /** 0 to 1: put together from the hand out. */
  made: number;
  /** 0 to 1: its feathers let go. */
  loose: number;
  /** How much of its point is in the floor. */
  sunk: number;
}

function lance(g: G, p: Pose, color: number) {
  if (p.alpha <= 0.01) return;
  const across = Math.atan2(p.back.y, p.back.x) + Math.PI / 2,
    n = { x: Math.cos(across) * p.size, y: Math.sin(across) * p.size },
    /** `d` back from the tip and `o` across. */
    at = (d: number, o = 0): Pt => ({
      x: p.tip.x + p.back.x * d + n.x * o,
      y: p.tip.y + p.back.y * d + n.y * o,
    }),
    // Which side across is turned to the light.
    lit = n.x + n.y < 0 ? 1 : -1,
    // Out of the hand both ways: to the feathers first, then to the point.
    tail = AHEAD + (LONG - AHEAD) * clamp01(p.made / 0.2),
    from = AHEAD - (AHEAD - POINT) * clamp01(p.made / 0.45),
    fade = p.alpha * (1 - p.loose);
  // The shaft, from its tail to the collar.
  if (fade > 0) {
    // Its ink goes round its two ends as well, each drawn out to a point: until
    // the crystal and the feathers are there, they are all there is to see.
    const bar = (o0: number, o1: number, c: number, inset: number) => {
      const point = Math.min(SPIKE, (tail - from) / 2) - inset;
      if (point <= 0) return;
      const front = from + inset,
        back = tail - inset;
      g.fillStyle(c, fade).fillPoints([
        at(front, 0),
        at(front + point, o0),
        at(back - point, o0),
        at(back, 0),
        at(back - point, o1),
        at(front + point, o1),
      ]);
    };
    bar(-4.6, 4.6, INK, 0);
    bar(-3, 3, color, 1.6);
    bar(0.4 * lit, 2.6 * lit, PALE, 1.6);
  }
  // The fletching, the hindmost first: each pair a little wider than the next.
  for (let i = 3; i >= 0; i--) {
    const up = pop(clamp01((p.made - 0.15 - (3 - i) * 0.12) / 0.3)),
      root = 74 + i * 21,
      wide = RADIUS - i * 2.5;
    if (up <= 0) continue;
    for (const side of [-1, 1]) {
      const s = i * 2 + side,
        out = 14 * p.loose * (1 + hash(s)),
        drop = 26 * p.loose * p.loose,
        base = at(root + 4 * p.loose, side * (2 + out)),
        tip = at(root + 36 * up + 8 * p.loose, side * (wide * up + out * 1.3));
      base.y += drop;
      tip.y += drop + 10 * p.loose * hash(s + 5);
      feather(
        g,
        base,
        tip,
        7 * p.size,
        mixColour(i % 2 ? SKY : color, PALE, 0.12),
        p.alpha * (1 - smoothstep(0.35, 1, p.loose)),
      );
    }
  }
  // The crystal point, cut like the beak, and its collar.
  const cut = pop(clamp01((p.made - 0.45) / 0.3));
  if (cut <= 0 || fade <= 0) return;
  const d0 = Math.max(p.sunk, POINT * (1 - cut)),
    broad = 30,
    wide = (d: number) =>
      (d < broad
        ? (d / broad) * 11
        : 11 - ((d - broad) / (POINT - broad)) * 7) * cut,
    face = (o: number, grow: number) => [
      at(d0 - grow, 0),
      at(d0, o * (wide(d0) + grow)),
      at(broad, o * (wide(broad) + grow)),
      at(POINT, o * (wide(POINT) + grow)),
      at(POINT, 0),
    ];
  for (const side of [-1, 1])
    g.fillStyle(INK, fade).fillPoints(face(side, 2), true);
  g.fillStyle(PALE, fade).fillPoints(face(lit, 0), true);
  g.fillStyle(mixColour(SKY, color, 0.35), fade).fillPoints(
    face(-lit, 0),
    true,
  );
  g.lineStyle(1.4, WHITE, fade);
  const a = at(d0, 0),
    b = at(POINT - 4, 0);
  g.lineBetween(a.x, a.y, b.x, b.y);
  for (const [w, c] of [
    [5.5, INK],
    [4, ORANGE],
  ])
    g.fillStyle(c, fade).fillPoints(
      [
        at(POINT - w / 2, -w - 2),
        at(POINT - w / 2, w + 2),
        at(POINT + w, w + 1),
        at(POINT + w, -w - 1),
      ],
      true,
    );
}

/**
 * Two wings behind Halcyra, `open` 0 folded to 1 spread. They are only light:
 * no ink and half see-through, so the lance in front of them stays the thing.
 */
function wings(fx: Fx, x: number, y: number, open: number, color: number) {
  if (open <= 0.02) return;
  const g = fx.stand(y + FEET - 26),
    n = fx.lavish ? 5 : 3,
    alpha = Math.min(1, open * 1.6);
  for (let i = n - 1; i >= 0; i--)
    for (const side of [-1, 1]) {
      const a = (0.16 + (i / (n - 1)) * 1.1) * open,
        long = (76 - 8 * i) * (0.5 + 0.5 * open),
        root = { x: x + side * 7, y: y - 8 },
        out = (k: number): Pt => ({
          x: root.x + Math.sin(a) * side * long * k,
          y: root.y - Math.cos(a) * long * k,
        });
      leaf(g, root, out(1), 9, mixColour(color, SKY, 0.5), 0.5 * alpha);
      leaf(g, out(0.12), out(0.9), 4.5, PALE, 0.6 * alpha);
    }
}

export function lanceWindup(
  g: G,
  a: Ability,
  x: number,
  y: number,
  angle: number,
  _aimX: number,
  _aimY: number,
  color: number,
  k: number,
  now: number,
) {
  const fx = fxFor(g.scene),
    cos = Math.cos(angle),
    sin = Math.sin(angle),
    at = (d: number): Pt => ({ x: x + cos * d, y: y - LIFT + sin * d }),
    made = fx.reduced ? 1 : k;
  lane(fx, a, at(0), at(a.range), color, Math.min(1, k * 8), k, LANE);
  // Barbs run down the lane: the way it will fly.
  const barbs = fx.lavish ? 9 : 5,
    run = fx.reduced ? 0 : now / 900;
  for (let i = 0; i < barbs; i++) {
    const t = (run + i / barbs) % 1,
      p = at(70 + t * (a.range - 70)),
      shown = Math.sin(t * Math.PI) ** 0.5 * (0.3 + 0.6 * k);
    for (const side of [-1, 1])
      fx.floorSolid
        .lineStyle(2.5, PALE, shown)
        .lineBetween(
          p.x,
          p.y,
          p.x - cos * 13 - sin * side * 10,
          p.y - sin * 13 + cos * side * 10,
        );
  }
  wings(fx, x, y, pop(clamp01(made / 0.6)), color);
  // Drawn back as it is ready to go, like an arrow on its string.
  lance(
    fx.stand(y + FEET - 10),
    {
      tip: at(AHEAD - (AHEAD - DRAWN) * smoothstep(0.5, 1, made)),
      back: { x: -cos, y: -sin },
      size: a.radius / RADIUS,
      alpha: Math.min(1, k * 10),
      made,
      loose: 0,
      sunk: 0,
    },
    color,
  );
}

/** Feathers it shed on the way, rocking down to the floor. */
function shed(fx: Fx, from: Pt, to: Pt, t: number, color: number) {
  const long = Math.hypot(to.x - from.x, to.y - from.y),
    n = Math.min(fx.lavish ? 14 : 5, Math.floor(long / (fx.lavish ? 48 : 110)));
  for (let i = 0; i < n; i++) {
    const share = (i + 0.7) / (n + 0.4),
      age = t - share * FLIES,
      life = clamp01(age / (0.75 + 0.3 * hash(i)));
    // None falls on Halcyra.
    if (age <= 0 || life >= 1 || long * share < 55) continue;
    const s = i + long,
      sway = Math.sin(age * 7 + s) * (1 - life),
      down = LIFT + FEET - 4,
      lands = smoothstep(0, 0.8, life),
      p = {
        x:
          from.x +
          (to.x - from.x) * share +
          (hash(s) - 0.5) * 30 * Math.min(1, age * 8) +
          sway * 9,
        y:
          from.y +
          (to.y - from.y) * share +
          (hash(s + 3) - 0.5) * 34 * Math.min(1, age * 8) +
          down * lands -
          10 * Math.sin(Math.min(1, life * 2) * Math.PI),
      },
      turn = hash(s + 1) * 6.28 + sway * 0.7,
      half = 8 + 3 * hash(s + 2);
    feather(
      fx.solid,
      { x: p.x - Math.cos(turn) * half, y: p.y - Math.sin(turn) * half * 0.7 },
      { x: p.x + Math.cos(turn) * half, y: p.y + Math.sin(turn) * half * 0.7 },
      3.6,
      i % 2 ? SKY : color,
      Math.min(1, age * 14) * (1 - smoothstep(0.65, 1, life)),
    );
  }
}

/** How the lance is `t` seconds after it struck. */
interface Thrown {
  /** Its point, `sunk` past the floor's line, and the way to its tail. */
  tip: Pt;
  back: Pt;
  sunk: number;
  /** 0 to 1 of its way, and how long it has stood in the floor (s). */
  flown: number;
  stood: number;
}
/**
 * From where Halcyra held it (`from`, as the wind-up left it) into the floor
 * at `foot`, where it leans back the way it came, its tail still shivering.
 */
export function thrown(
  from: Pt,
  foot: Pt,
  dir: number,
  t: number,
  reduced: boolean,
): Thrown {
  const cos = Math.cos(dir),
    sin = Math.sin(dir),
    held = Math.min(DRAWN, Math.hypot(foot.x - from.x, foot.y - from.y)),
    hand = { x: from.x + cos * held, y: from.y + sin * held },
    flown = reduced ? 1 : clamp01((t + THROWN) / FLIES),
    stood = Math.max(0, t + THROWN - FLIES),
    lean = flown < 1 ? 0 : reduced ? 1 : smoothstep(0, DROPS, stood),
    shiver = reduced
      ? 0
      : Math.sin(stood * 70) * 0.09 * Math.exp(-stood * 9) * lean,
    // Shot up the court it leans less, or it would be seen end on.
    rise = 0.44 - 0.3 * Math.max(0, -sin),
    axis = { x: -cos * (1 - 0.14 * lean), y: -sin * (1 - 0.3 * lean) },
    back = {
      x: axis.x - axis.y * shiver,
      y: axis.y + axis.x * shiver - rise * lean,
    },
    down = flown < 1 ? 0 : reduced ? 1 : smoothstep(0, TOUCHES, stood),
    sunk =
      DEEP * (reduced ? 1 : smoothstep(TOUCHES, TOUCHES + DROPS / 2, stood)),
    // It flies as high as it was held, then its point drops to the floor.
    high = foot.y - LIFT - FEET + 5,
    // What shows of it ends at the floor: its point is `sunk` past there.
    tip = {
      x: hand.x + (foot.x - hand.x) * flown - back.x * sunk,
      y:
        hand.y +
        (high - hand.y) * flown +
        (foot.y - high) * down -
        back.y * sunk,
    };
  return { tip, back, sunk, flown, stood };
}

/** The air it tore, thinning from Halcyra's end to under its feathers. */
function wake(
  g: G,
  from: Pt,
  tip: Pt,
  back: Pt,
  r: number,
  t: number,
  color: number,
) {
  const to = { x: tip.x + back.x * TORN, y: tip.y + back.y * TORN };
  const k = clamp01(t / 0.3),
    // Stopped close by, it stands over all of its way.
    torn = (to.x - from.x) * (tip.x - to.x) + (to.y - from.y) * (tip.y - to.y);
  if (k >= 1 || torn <= 0) return;
  const tail = easeIn(k),
    dir = Math.atan2(to.y - from.y, to.x - from.x),
    start = {
      x: from.x + (to.x - from.x) * tail,
      y: from.y + (to.y - from.y) * tail,
    },
    slip = (half: number, c: number, alpha: number) =>
      g
        .fillStyle(c, alpha * (1 - k))
        .fillPoints(
          [
            start,
            { x: to.x - Math.sin(dir) * half, y: to.y + Math.cos(dir) * half },
            { x: to.x + Math.sin(dir) * half, y: to.y - Math.cos(dir) * half },
          ],
          true,
        );
  slip(r * 0.8 * (1 - k * 0.6), color, 0.35);
  slip(r * 0.42 * (1 - k * 0.6), PALE, 0.6);
}

/**
 * How far past `end`, where its edge touched theirs, its point has to go to be
 * in whoever stopped it: at the hit it is seen in them, not short of them.
 */
function pastEnd(fx: Fx, end: Pt, way: Pt, radius: number) {
  const touches = radius + RULES.radius * 1.5;
  let past = PAST;
  for (const at of fx.fighters()) {
    const x = at.x - end.x,
      y = at.y - end.y,
      ahead = x * way.x + y * way.y,
      aside = Math.abs(x * way.y - y * way.x);
    if (ahead < touches && aside < touches) past = Math.max(past, ahead);
  }
  return past;
}

export function skylineLance(
  scene: Phaser.Scene,
  a: Ability,
  x: number,
  y: number,
  tx: number,
  ty: number,
  color: number,
  shot: Shot,
) {
  const fx = fxFor(scene),
    dir = Math.atan2(ty - y, tx - x),
    cos = Math.cos(dir),
    sin = Math.sin(dir),
    size = a.radius / RADIUS,
    from = { x, y: y - LIFT },
    end = { x: tx, y: ty - LIFT },
    // It drives into the floor just past where it was stopped.
    past = pastEnd(fx, { x: tx, y: ty }, { x: cos, y: sin }, a.radius),
    foot = { x: tx + cos * past, y: ty + sin * past + FEET - 5 },
    lasts = fx.reduced ? 0.7 : GONE;
  fx.ultimate(color, 900);
  fx.shake(260, 0.007);
  let landed = false;
  shot(lasts * 1000, (k) => {
    const t = k * lasts,
      { tip, back, sunk, stood } = thrown(from, foot, dir, t, fx.reduced),
      left = 1 - smoothstep(0.04, 0.32, t);
    // All of the lane it warned of fades: it never ends in the open.
    if (left > 0)
      lane(
        fx,
        a,
        from,
        { x: from.x + cos * a.range, y: from.y + sin * a.range },
        color,
        left,
        1,
        LANE,
      );
    wings(fx, x, y, 1 - smoothstep(0, 0.3, t), color);
    // It stands where its point is, just behind whoever stopped it, so it
    // never lies over their face; in Halcyra's hand, behind her too.
    const g = fx.stand(ty + FEET - 10);
    if (!fx.reduced) {
      wake(g, from, tip, back, a.radius, t, color);
      shed(fx, from, end, t, color);
    }
    // It doesn't fly: it goes from the hand as it comes in the floor.
    if (fx.reduced)
      lance(
        fx.stand(Math.min(y, ty) + FEET - 10),
        {
          tip: { x: from.x + cos * DRAWN, y: from.y + sin * DRAWN },
          back: { x: -cos, y: -sin },
          ...{ size, alpha: givesWay(t), made: 1, loose: 0, sunk: 0 },
        },
        color,
      );
    lance(
      g,
      {
        tip,
        back,
        size,
        alpha:
          (fx.reduced ? comesIn(t) : 1) *
          (1 - smoothstep(lasts - 0.12, lasts, t)),
        made: 1,
        loose: smoothstep(STANDS, lasts, t),
        sunk,
      },
      color,
    );
    // The floor breaks as its point gets there, not while it is over it.
    if (stood < TOUCHES && !fx.reduced) return;
    if (!landed) {
      landed = true;
      strikes(fx, foot, dir, color);
    }
    // Its hole, and its shade lying along the floor behind it.
    const shade =
      (fx.reduced ? 1 : smoothstep(0, 0.06, stood - TOUCHES)) *
      (1 - smoothstep(STANDS, lasts, t));
    footShade(fx, foot.x, foot.y, 22, shade);
    leaf(
      fx.floorSolid,
      foot,
      { x: foot.x + 6 - cos * LONG * 0.85, y: foot.y + 2 - sin * LONG * 0.85 },
      8,
      INK,
      0.2 * shade,
      0,
    );
    burst(fx, foot, stood, color);
  });
}

/** The floor it hit: chips of crystal, a little dust, a crack. */
function strikes(fx: Fx, foot: Pt, dir: number, color: number) {
  const at = { x: foot.x, y: foot.y };
  fx.mark({ look: CRACKED, ...at, r: 40, life: 3 });
  fx.burst({
    ...at,
    z: 4,
    count: fx.lavish ? 16 : 8,
    kind: "debris",
    color: [PALE, SKY, color],
    angle: dir,
    spread: 1.3,
    speed: [90, 300],
    up: [130, 330],
    life: [0.5, 0.9],
    size: [2, 4],
    grav: 1100,
    bounce: 0.35,
  });
  fx.burst({
    ...at,
    z: 4,
    count: fx.lavish ? 7 : 3,
    kind: "smoke",
    color: [0xcfd8e6, PALE],
    speed: [40, 120],
    up: [10, 40],
    life: [0.5, 0.9],
    size: [9, 15],
    drag: 2.6,
  });
}

/** A small star at its point as it strikes. */
function burst(fx: Fx, foot: Pt, t: number, color: number) {
  const k = clamp01(t / 0.16);
  if (k >= 1) return;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.3,
      far = (i % 2 ? 24 : 38) * (0.5 + 0.5 * k),
      near = far * k * 0.8;
    leaf(
      fx.solid,
      { x: foot.x + Math.cos(a) * near, y: foot.y + Math.sin(a) * near * 0.8 },
      { x: foot.x + Math.cos(a) * far, y: foot.y + Math.sin(a) * far * 0.8 },
      3.4 * (1 - k * 0.5),
      i % 2 ? mixColour(color, SKY, 0.6) : PALE,
      1 - k,
    );
  }
}
