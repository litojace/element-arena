/** The New Year film at a moment: `film.frame(t)` paints it. */
import {
  auralynx,
  BURST_AT,
  cindrake,
  coilemur,
  horn,
  loadCast,
  lumoth,
  mystowl,
  flameOf,
  ROCKET,
  ROCKET_TALL,
  rocketAt,
  TIP,
  splash as splashAt,
  tidefin,
  type Actor,
} from "./cast";
import { paintBackdropLayers } from "../christmas-reel/backdrop";
import {
  canvas,
  bump,
  clamp01,
  ellipse,
  ease,
  glow,
  H,
  lerp,
  putStill,
  W,
  type G,
} from "../christmas-reel/kit";
import { drawFilmRig, pointOn, type FilmRig } from "../christmas-reel/rig";
import { friendShadow, roundShadow } from "../christmas-reel/shadows";
import { loadFonts, makeTitles } from "../christmas-reel/titles";
import { burstLight, drawBurst, drawTrail, type Burst } from "./fireworks";
import { FOUNTAIN, makeFountain, WATER_Y } from "./fountain";
import { fuse, FUSE_END, partyHorn, rocket, sparkler, splash } from "./props";
import {
  BACK,
  BURST,
  FUSE,
  HOME,
  LAUNCH,
  LENGTH,
  LEAN,
  MARK,
  POPS,
  PULL,
  THERE,
  TITLE,
  TOUCH,
  WIDE,
} from "./story";

const WORDS = "HAPPY NEW YEAR";

/** The bursts: three small ones over the roofs, the big one, two after. */
const BURSTS: Burst[] = [
  {
    t: POPS[0],
    x: 260,
    y: 470,
    r: 140,
    rgb: "255,84,84",
    inner: "255,206,120",
    n: 32,
    salt: 1,
  },
  {
    t: POPS[1],
    x: 830,
    y: 430,
    r: 150,
    rgb: "190,110,255",
    inner: "255,170,232",
    n: 32,
    salt: 2,
  },
  {
    t: POPS[2],
    x: 420,
    y: 380,
    r: 130,
    rgb: "110,240,130",
    inner: "236,255,170",
    n: 28,
    salt: 3,
  },
  // The big one: a gold heart into orange, reaching near both sides.
  {
    t: BURST,
    x: BURST_AT.x,
    y: BURST_AT.y,
    r: 520,
    rgb: "255,128,44",
    inner: "255,214,96",
    n: 96,
    salt: 4,
  },
  {
    t: BURST + 0.7,
    x: 250,
    y: 540,
    r: 150,
    rgb: "100,160,255",
    inner: "200,232,255",
    n: 32,
    salt: 5,
  },
  {
    t: BURST + 1.15,
    x: 850,
    y: 510,
    r: 160,
    rgb: "255,80,130",
    inner: "255,214,140",
    n: 32,
    salt: 6,
  },
  // Through the words: two soft ones, then two full ones either side under
  // the words for the last frame (the cover).
  {
    t: TITLE + 1.0,
    x: 170,
    y: 560,
    r: 120,
    rgb: "110,240,150",
    inner: "240,255,190",
    n: 26,
    salt: 7,
  },
  {
    t: TITLE + 1.25,
    x: 915,
    y: 560,
    r: 125,
    rgb: "180,120,255",
    inner: "255,190,240",
    n: 26,
    salt: 8,
  },
  {
    t: LENGTH - 0.48,
    x: 215,
    y: 610,
    r: 165,
    rgb: "255,84,84",
    inner: "255,214,96",
    n: 36,
    salt: 9,
  },
  {
    t: LENGTH - 0.43,
    x: 865,
    y: 600,
    r: 165,
    rgb: "100,160,255",
    inner: "190,255,200",
    n: 36,
    salt: 10,
  },
];

const SHOTS: { t: number; x: number; y: number; zoom: number }[] = [
  { t: 0, x: 290, y: 1440, zoom: 2.0 },
  { t: PULL, x: 292, y: 1440, zoom: 2.05 },
  { t: WIDE, x: 540, y: 960, zoom: 1.0 },
  { t: LEAN, x: 540, y: 960, zoom: 1.0 },
  { t: THERE, x: 800, y: 1463, zoom: 2.1 },
  { t: BACK, x: 800, y: 1463, zoom: 2.12 },
  { t: HOME, x: 540, y: 960, zoom: 1.0 },
];
/** The close framing on Cindrake and the rocket (THERE to BACK). */
const CLOSE = { x: 800, y: 1463, zoom: 2.12 };
function camera(t: number) {
  // Up with the rocket: it stays in the picture as the camera opens out to
  // the whole sky for the burst; a small shake as it leaves the snow.
  if (t > BACK && t < HOME) {
    const k = ease(t, BACK, HOME);
    const zoom = Math.exp(lerp(Math.log(CLOSE.zoom), 0, k));
    const r = rocketAt(t);
    const half = H / 2 / zoom,
      halfW = W / 2 / zoom;
    const shake =
      7 *
      Math.exp(-(t - LAUNCH) * 9) *
      Math.sin((t - LAUNCH) * 70) *
      (t > LAUNCH ? 1 : 0);
    return {
      zoom,
      x: Math.min(W - halfW, Math.max(halfW, lerp(CLOSE.x, W / 2, k))) + shake,
      y: Math.min(H - half, Math.max(half, r.y + 170)),
    };
  }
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

/** A point at a part's far end (its box, art units): a paw, a tail's tip. */
function partEnd(rig: FilmRig, part: string, fx: number, fy: number) {
  const p = rig.parts.find((q) => q.part === part);
  if (!p) throw new Error(`${rig.id} (${rig.view}) has no part ${part}`);
  const [bx, by, bw, bh] = p.box;
  return { x: bx + bw * fx, y: by + bh * fy };
}

export async function makeFilm() {
  await loadFonts(WORDS);
  const [rig, backdrop, fountain] = await Promise.all([
    loadCast(),
    paintBackdropLayers(),
    makeFountain(),
  ]);
  const titles = makeTitles({
    words: WORDS,
    title: TITLE,
    mark: MARK,
    snow: 0,
    lightIn: true,
  });
  const out = canvas(W, H);
  const cast = canvas(W, H);
  const shape = canvas(W, H);

  const rigOf = (a: Actor) => rig(a.id, a.view);
  const put = (g: G, a: Actor) => drawFilmRig(g, rigOf(a), a.pose, a.at);
  const spot = (a: Actor, part: string, fx: number, fy: number) => {
    const r = rigOf(a);
    const q = partEnd(r, part, fx, fy);
    return pointOn(r, part as never, q.x, q.y, a.pose, a.at);
  };

  // The fuse's end lies exactly where Cindrake's tail tip lands at FUSE.
  const fuseEnd = spot(cindrake(TOUCH), "tail", TIP.fx, TIP.fy);

  /** `drop` lowers the words, for a story still clear of Instagram's top bar. */
  function frame(t: number, drop = 0) {
    const au = auralynx(t);
    const paw = spot(au, "armL", 0.5, 0.92);
    // The sparkler's tip, for Lumoth to circle (drawn later, over everyone).
    const tipGuess = { x: paw.x - 61, y: paw.y - 61 };
    const lu = lumoth(t, tipGuess),
      ci = cindrake(t),
      my = mystowl(t),
      ti = tidefin(t),
      co = coilemur(t);
    const r = rocketAt(t);
    const sky = Math.max(...BURSTS.map((b) => burstLight(b, t)));

    const g = out.g;
    g.setTransform(1, 0, 0, 1, 0, 0);
    look(g, t);
    // The sky, the fireworks in it, then the street in front: a burst that
    // falls low sinks behind the roofs and pines, with no edge anywhere.
    putStill(g, backdrop.sky);
    // (In the story still the closing two sit 40 px lower, clear of the words.)
    for (const b of BURSTS)
      drawBurst(g, drop && b.t > LENGTH - 1 ? { ...b, y: b.y + 40 } : b, t);
    putStill(g, backdrop.front);
    // Each burst lights the roofs, the snow and the water under it, softly.
    for (const b of BURSTS) {
      const l = burstLight(b, t);
      if (l <= 0) continue;
      glow(g, b.x, 760, b.r * 2.2, b.rgb, 0.12 * l);
      glow(g, b.x, 1300, b.r * 2.6, b.rgb, 0.1 * l);
    }

    // The fountain, its water running as in the Plaza, the bursts in it.
    fountain.back(g);
    fountain.live(
      g,
      t,
      BURSTS.map((b) => ({ rgb: b.rgb, k: burstLight(b, t) })),
    );

    // Everyone on the snow, in one light.
    const c = cast.g;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, W, H);
    look(c, t);
    friendShadow(c, my);
    put(c, my);
    friendShadow(c, ti);
    put(c, ti);
    // Coilemur stands back, right of Tidefin, out of the lighting's way.
    friendShadow(c, co);
    put(c, co);
    friendShadow(c, ci);
    put(c, ci);

    friendShadow(c, au);
    put(c, au);
    // The rocket on clear snow in front, between Coilemur and Cindrake, in
    // sight from the start: the tail lights its fuse, the spark runs, it goes.
    const burnt = clamp01((t - FUSE) / (LAUNCH - FUSE));
    // One drawing from standing to flying: its foot rises with it, the stick
    // slides out of the snow, and its shade fades over a fifth of a second.
    if (!r.gone) {
      const foot = t < LAUNCH ? ROCKET.foot : r.y + ROCKET_TALL;
      const shade = 1 - ease(t, LAUNCH, LAUNCH + 0.2);
      if (shade > 0) {
        c.save();
        c.globalAlpha = shade;
        roundShadow(c, ROCKET.x, ROCKET.foot, 26 * ROCKET.size);
        c.restore();
      }
      rocket(
        c,
        t < LAUNCH ? ROCKET.x : r.x,
        foot,
        t,
        Math.min(30, (ROCKET.foot - foot) / ROCKET.size),
        ROCKET.size,
      );
    }
    // (fuse() ties on 18 px above the foot it is given: the big tube's base.)
    fuse(
      c,
      ROCKET.x + 14,
      ROCKET.foot - 18 * (ROCKET.size - 1),
      t < FUSE ? 0 : burnt,
      t,
      fuseEnd,
    );
    // The moth flies: a soft, wide, faint shade under it, fainter the higher.
    {
      const hi = clamp01((-lu.pose.y * lu.at.size) / 100 / 400);
      c.save();
      c.filter = "blur(10px)";
      ellipse(
        c,
        lu.at.x,
        lu.at.y - 6,
        lu.at.size * 0.34,
        lu.at.size * 0.07,
        `rgba(52,64,124,${0.3 * (1 - 0.6 * hi)})`,
      );
      c.restore();
    }

    shape.g.globalCompositeOperation = "copy";
    shape.g.drawImage(cast.c, 0, 0);
    // The night's blue, lifted toward warm by the fireworks.
    const light = c.createRadialGradient(540, 900, 120, 540, 1100, 900);
    const mix = (a: number[], b: number[], k: number) =>
      `rgb(${a.map((q, i) => Math.round(lerp(q, b[i], k))).join(",")})`;
    light.addColorStop(
      0,
      mix([176, 186, 230], [255, 240, 214], 0.35 + 0.65 * sky),
    );
    light.addColorStop(
      1,
      mix([150, 162, 214], [230, 226, 240], 0.3 + 0.5 * sky),
    );
    c.globalCompositeOperation = "multiply";
    c.fillStyle = light;
    c.fillRect(0, 0, W, H);
    // The burst's gold on whoever faces it, from where it hangs in the sky.
    const big = burstLight(BURSTS[3], t);
    if (big > 0) {
      const warm = c.createRadialGradient(
        BURST_AT.x,
        BURST_AT.y,
        200,
        BURST_AT.x,
        BURST_AT.y,
        1300,
      );
      warm.addColorStop(0, `rgba(255,214,140,${0.32 * big})`);
      warm.addColorStop(1, "rgba(255,214,140,0)");
      c.globalCompositeOperation = "lighter";
      c.fillStyle = warm;
      c.fillRect(0, 0, W, H);
    }
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalCompositeOperation = "destination-in";
    c.drawImage(shape.c, 0, 0);
    c.globalCompositeOperation = "source-over";
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.drawImage(cast.c, 0, 0);
    look(g, t);

    // The sparkler in Auralynx's paw, and the moth on its way round it.
    // The moth first, then the sparkler held in front of it.
    // The tail's flame: it grows as the tail lifts, and where it rests on the
    // fuse a burst of sparks lights Cindrake's face and the snow.
    {
      const tip = spot(ci, "tail", TIP.fx, TIP.fy);
      const f = flameOf(t);
      glow(g, tip.x, tip.y, 36 + 40 * f, "255,170,70", 0.5 * f);
      glow(g, tip.x, tip.y, 14 + 12 * f, "255,236,180", 0.6 * f);
      const hit = bump(t, TOUCH - 0.02, TOUCH + 0.4);
      if (hit > 0) {
        glow(g, tip.x, tip.y - 120, 210, "255,190,110", 0.22 * hit);
        g.save();
        g.globalCompositeOperation = "lighter";
        for (let i = 0; i < 16; i++) {
          const a = -Math.PI * (0.1 + 0.8 * ((i * 0.618) % 1));
          const age = clamp01((t - TOUCH) / 0.45);
          const d = 10 + 60 * age * (0.6 + 0.4 * ((i * 0.37) % 1));
          ellipse(
            g,
            tip.x + Math.cos(a) * d,
            tip.y + Math.sin(a) * d + 40 * age * age,
            2.2,
            2.2,
            `rgba(255,226,150,${0.9 * (1 - age)})`,
          );
        }
        g.restore();
      }
    }
    // Lift-off: fire and a puff of smoke at its foot.
    if (t > LAUNCH - 0.08 && t < LAUNCH + 1.4) {
      const a = t - LAUNCH;
      glow(
        g,
        ROCKET.x,
        ROCKET.foot - 10,
        90,
        "255,170,80",
        0.7 * bump(t, LAUNCH - 0.08, LAUNCH + 0.35),
      );
      for (let i = 0; i < 7; i++) {
        const k = clamp01(a / 1.3);
        const dx = (i - 3) * 22 * (0.4 + k),
          dy = -10 - 30 * k * (0.5 + ((i * 0.43) % 1));
        ellipse(
          g,
          ROCKET.x + dx,
          ROCKET.foot + dy,
          26 + 30 * k,
          18 + 20 * k,
          `rgba(214,220,238,${0.55 * (1 - k) * clamp01(a / 0.06)})`,
        );
      }
    }
    // The rocket's fire on its way up (the rocket itself is with the cast).
    if (t >= LAUNCH && !r.gone) {
      drawTrail(g, r.x, r.y + ROCKET_TALL - 18 * ROCKET.size, ROCKET.foot, t);
    }
    put(g, lu);
    sparkler(g, paw.x, paw.y, t, -0.75);
    // The fuse's end where Cindrake's tail lands; the horn at the owl's beak.
    // From the beak's tip, blown out and down, clear of the eyes.
    const beak = spot(my, "head", 0.5, 0.8);
    partyHorn(g, beak.x + 1, beak.y, horn(t), 1, -0.18);
    splash(g, FOUNTAIN.x + FOUNTAIN.w * 0.4, WATER_Y + 20, splashAt(t));
    void FUSE_END;

    g.setTransform(1, 0, 0, 1, 0, drop);
    titles(g, t);
    return out.c;
  }
  return { frame };
}
