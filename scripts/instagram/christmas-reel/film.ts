/** The whole picture at a moment: `film.frame(t)` paints it. */
import {
  astrabun,
  BALL_FOOT,
  BALL_FROM,
  BALL_R,
  ballX,
  flameSize,
  GLACELLE_NOSE,
  glacelle,
  lit,
  loadCast,
  PLUG,
  pyranda,
  snowmanAt,
  sunbara,
  TAIL_TIP,
  voltkit,
  wombolder,
  type Actor,
} from "./cast";
import { paintBackdrop } from "./backdrop";
import {
  canvas,
  clamp01,
  ease,
  ellipse,
  glow,
  H,
  hash,
  lerp,
  putStill,
  W,
  type G,
} from "./kit";
import {
  BLUE,
  boxInside,
  boxShadow,
  boxSides,
  flame,
  gift,
  GOLD,
  lid,
  puff,
  RED,
  snowball,
  VIOLET,
  type Box,
} from "./props";
import { drawFilmRig, pointOn } from "./rig";
import { drawSnowman } from "./snowman";
import { BACK, HOME, LEAN, LIGHTS, LIT, THERE, TURN } from "./story";
import { loadFonts, makeTitles } from "./titles";
import { cord, makeTree } from "./tree";

const SNOWMAN = { x: 958, foot: 1528 };
const ASTRABUN_BOX: Box = {
  x: 222,
  foot: 1450,
  w: 180,
  h: 122,
  dx: 36,
  dy: 24,
  paper: BLUE,
};
const RED_GIFT: Box = {
  x: 700,
  foot: 1330,
  w: 150,
  h: 98,
  dx: 40,
  dy: 28,
  paper: RED,
};
const GOLD_GIFT: Box = {
  x: 432,
  foot: 1338,
  w: 74,
  h: 62,
  dx: 20,
  dy: 15,
  paper: GOLD,
};
const VIOLET_GIFT: Box = {
  x: 590,
  foot: 1346,
  w: 66,
  h: 50,
  dx: 18,
  dy: 13,
  paper: VIOLET,
};

/** Where the camera looks and how close: eased between these. */
const SHOTS: { t: number; x: number; y: number; zoom: number }[] = [
  { t: 0, x: 545, y: 1040, zoom: 1.05 },
  { t: LIGHTS - 0.05, x: 543, y: 1045, zoom: 1.075 },
  { t: LIT, x: 540, y: 965, zoom: 1.01 },
  { t: LEAN, x: 540, y: 965, zoom: 1.01 },
  { t: THERE, x: 835, y: 1400, zoom: 1.98 },
  { t: BACK, x: 845, y: 1408, zoom: 2.12 },
  { t: HOME, x: 540, y: 960, zoom: 1 },
];
function camera(t: number) {
  let i = 0;
  while (i + 1 < SHOTS.length && SHOTS[i + 1].t <= t) i++;
  const a = SHOTS[i],
    b = SHOTS[i + 1] ?? a;
  const k = b === a ? 0 : ease(t, a.t, b.t);
  const zoom = Math.exp(lerp(Math.log(a.zoom), Math.log(b.zoom), k));
  const inside = (v: number, all: number) => {
    const half = all / 2 / zoom;
    return Math.min(all - half, Math.max(half, v));
  };
  return {
    zoom,
    x: inside(lerp(a.x, b.x, k), W),
    y: inside(lerp(a.y, b.y, k), H),
  };
}
function look(g: G, t: number) {
  const c = camera(t);
  g.setTransform(
    c.zoom,
    0,
    0,
    c.zoom,
    W / 2 - c.x * c.zoom,
    H / 2 - c.y * c.zoom,
  );
}

/** A shadow on the snow: dark where the thing stands, gone at its rim. */
function soft(g: G, x: number, y: number, rx: number, dark: number) {
  g.save();
  g.translate(x, y);
  g.scale(1, 0.24);
  const f = g.createRadialGradient(0, 0, 0, 0, 0, rx);
  f.addColorStop(0, `rgba(46,58,116,${dark})`);
  f.addColorStop(0.5, `rgba(52,64,124,${dark * 0.66})`);
  f.addColorStop(1, "rgba(58,72,134,0)");
  ellipse(g, 0, 0, rx, rx, f);
  g.restore();
}
/** A friend's shadow on the snow: smaller and fainter as it leaves it. */
function shadow(g: G, a: Actor, wide = 0.27) {
  const up = clamp01((-a.pose.y * a.at.size) / 100 / 70);
  const k = 1 - 0.45 * up;
  const x = a.at.x + (a.at.flip ? -1 : 1) * a.pose.x * (a.at.size / 100);
  const rx = a.at.size * wide * k;
  // The art's soles end a little above its foot line: the dark sits there.
  soft(g, x, a.at.y - a.at.size * 0.024, rx * 1.2, 0.72 * k);
}

/** The sleeper's z's: each rises, sways and fades. */
function zeds(g: G, t: number) {
  for (let i = 0; i < 3; i++) {
    const k = ((t + 0.4 + i * 0.85) % 2.55) / 2.55;
    g.save();
    g.translate(842 + 42 * k + 6 * Math.sin(k * 7 + i), 1062 - 74 * k);
    g.rotate(0.14 * Math.sin(k * 6 + i));
    g.globalAlpha = clamp01(k * 5) * clamp01((1 - k) * 3);
    g.font = `400 ${18 + 20 * k}px Anton`;
    g.lineJoin = "round";
    g.lineWidth = 5;
    g.strokeStyle = "#27315f";
    g.strokeText("Z", 0, 0);
    g.fillStyle = "#fff3da";
    g.fillText("Z", 0, 0);
    g.restore();
  }
}

/** A six-armed flake. */
function flake(
  g: G,
  x: number,
  y: number,
  r: number,
  turn: number,
  alpha: number,
) {
  g.save();
  g.translate(x, y);
  g.rotate(turn);
  g.globalAlpha = alpha;
  g.lineCap = "round";
  for (const [w, c] of [
    [r * 0.42, "rgba(70,120,190,.75)"],
    [r * 0.2, "#ffffff"],
  ] as const) {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3,
        at = (d: number, q: number) =>
          [Math.cos(a + d) * r * q, Math.sin(a + d) * r * q] as const;
      g.moveTo(0, 0);
      g.lineTo(...at(0, 1));
      g.moveTo(...at(0, 0.58));
      g.lineTo(...at(0.32, 0.86));
      g.moveTo(...at(0, 0.58));
      g.lineTo(...at(-0.32, 0.86));
    }
    g.stroke();
  }
  g.restore();
}

/** Falling snow, `near` in front of everyone or behind them. */
function snowfall(
  g: G,
  t: number,
  near: boolean,
  faces: [number, number, number][],
) {
  const n = near ? 26 : 110;
  for (let i = 0; i < n; i++) {
    const s = near ? 60 : 0;
    const speed = near ? 105 + 60 * hash(i, s + 1) : 42 + 46 * hash(i, s + 1);
    const y = ((hash(i, s + 2) * 2000 + t * speed) % 2000) - 40;
    const x =
      hash(i, s + 3) * (W + 60) -
      30 +
      Math.sin(t * (0.6 + hash(i, s + 4)) + i) * (near ? 26 : 14);
    const r = near ? 3.4 + 3 * hash(i, s + 5) : 1.4 + 2.4 * hash(i, s + 5);
    // Never over a face: a near flake thins out as it comes to one.
    let a = near ? 0.8 : 0.72;
    for (const [fx, fy, fr] of faces)
      a *= clamp01((Math.hypot(x - fx, y - fy) - fr) / 40);
    if (a > 0.01) ellipse(g, x, y, r, r, `rgba(244,248,255,${a})`);
  }
}

export async function makeFilm() {
  await loadFonts();
  const [rig, backdrop, titles] = await Promise.all([
    loadCast(),
    paintBackdrop(),
    makeTitles(),
  ]);
  const tree = makeTree();
  const out = canvas(W, H);
  const cast = canvas(W, H);
  const shape = canvas(W, H);

  const put = (g: G, a: Actor) =>
    drawFilmRig(g, rig(a.id, a.view), a.pose, a.at);
  const spot = (a: Actor, part: "tail" | "head", q: { x: number; y: number }) =>
    pointOn(rig(a.id, a.view), part, q.x, q.y, a.pose, a.at);

  function frame(t: number) {
    const L = lit(t);
    const v = voltkit(t),
      gl = glacelle(t),
      as = astrabun(t),
      wo = wombolder(t),
      su = sunbara(t),
      py = pyranda(t);
    const fire = flameSize(t);
    const tip = spot(py, "tail", TAIL_TIP[py.view as "left" | "down"]);

    const g = out.g;
    g.setTransform(1, 0, 0, 1, 0, 0);
    look(g, t);
    putStill(g, backdrop);
    g.fillStyle = `rgba(16,20,66,${0.3 * (1 - L)})`;
    g.fillRect(0, 0, W, H);
    // The tree's light lies on the snow round it.
    g.save();
    g.translate(540, 1390);
    g.scale(1, 0.4);
    const pool = g.createRadialGradient(0, 0, 40, 0, 0, 620);
    pool.addColorStop(0, `rgba(255,214,150,${0.62 * L})`);
    pool.addColorStop(0.5, `rgba(255,212,158,${0.34 * L})`);
    pool.addColorStop(1, "rgba(255,212,160,0)");
    g.fillStyle = pool;
    g.fillRect(-620, -620, 1240, 1240);
    g.restore();
    glow(g, 540, 880, 560, "255,176,88", 0.13 * L);
    tree.draw(g, t);
    tree.star(g, t);
    snowfall(g, t, false, []);

    // Everyone and everything on the snow, in one light.
    const c = cast.g;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, W, H);
    look(c, t);
    gift(c, GOLD_GIFT);
    gift(c, VIOLET_GIFT);
    shadow(c, v);
    put(c, v);
    cord(c, spot(v, "tail", PLUG), t);
    gift(c, RED_GIFT, false);
    ellipse(c, su.at.x, su.at.y + 1, 58, 10, "rgba(80,8,24,.42)");
    put(c, su);
    boxShadow(c, ASTRABUN_BOX);
    boxInside(c, ASTRABUN_BOX);
    c.save();
    c.beginPath();
    c.rect(0, 0, W, ASTRABUN_BOX.foot - 12);
    c.clip();
    put(c, as);
    c.restore();
    boxSides(c, ASTRABUN_BOX);
    lid(c, 262, 1494, 176, BLUE);
    soft(c, SNOWMAN.x + 4, SNOWMAN.foot - 3, 112, 0.7);
    drawSnowman(c, SNOWMAN.x, SNOWMAN.foot, snowmanAt(t));
    shadow(c, gl, 0.15);
    put(c, gl);
    shadow(c, py);
    put(c, py);
    const bx = ballX(t);
    soft(c, bx + 4, BALL_FOOT - 3, BALL_R * 1.2, 0.75);
    snowball(c, bx, BALL_FOOT, BALL_R, (bx - BALL_FROM) / BALL_R);
    shadow(c, wo);
    put(c, wo);

    shape.g.globalCompositeOperation = "copy";
    shape.g.drawImage(cast.c, 0, 0);
    // The night's blue, warming toward the tree as it lights.
    const light = c.createRadialGradient(540, 1080, 120, 540, 1080, 820);
    const mix = (a: number[], b: number[]) =>
      `rgb(${a.map((q, i) => Math.round(lerp(q, b[i], L))).join(",")})`;
    light.addColorStop(0, mix([140, 152, 206], [255, 244, 222]));
    light.addColorStop(1, mix([126, 140, 200], [214, 218, 240]));
    c.globalCompositeOperation = "multiply";
    c.fillStyle = light;
    c.fillRect(0, 0, W, H);
    // The tail's fire lights whoever is by it.
    glow(c, tip.x, tip.y - 60 * fire, 230, "255,120,40", 0.24 * fire);
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalCompositeOperation = "destination-in";
    c.drawImage(shape.c, 0, 0);
    c.globalCompositeOperation = "source-over";
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.drawImage(cast.c, 0, 0);
    look(g, t);

    zeds(g, t);
    // The plug's spark, and the tail's fire.
    const plug = spot(v, "tail", PLUG);
    const charge =
      ease(t, 0.1, LIGHTS) * (1 - ease(t, LIGHTS + 0.1, LIGHTS + 0.7));
    glow(g, plug.x, plug.y, 34 + 46 * charge, "130,235,255", 0.75 * charge);
    glow(g, tip.x, tip.y - 70 * fire, 210 * fire, "255,140,50", 0.26 * fire);
    flame(g, tip.x, tip.y + 4, fire, 30, t);
    puff(g, tip.x + 16, tip.y - 12, (t - TURN + 0.1) / 1.1);

    // The flake that finds Glacelle's nose as the camera comes home.
    const nose = spot(gl, "head", GLACELLE_NOSE);
    const down = clamp01((t - (HOME - 2)) / 2);
    if (t > HOME - 2)
      flake(
        g,
        nose.x + (1 - down) * 70 + Math.sin(down * 9) * 26 * (1 - down),
        nose.y - (1 - down) * 330,
        13,
        (1 - down) * 4,
        ease(t, HOME - 2, HOME - 1.6),
      );

    const head = (
      a: Actor,
      dy: number,
      r: number,
    ): [number, number, number] => [
      a.at.x,
      a.at.y + (a.pose.y * a.at.size) / 100 - dy,
      r,
    ];
    snowfall(g, t, true, [
      head(v, 165, 110),
      head(gl, 175, 95),
      head(as, 160, 110),
      head(wo, 165, 110),
      head(su, 130, 90),
      head(py, 185, 125),
      [SNOWMAN.x, 1375, 95],
    ]);

    g.setTransform(1, 0, 0, 1, 0, 0);
    titles(g, t);
    return out.c;
  }
  return { frame };
}
