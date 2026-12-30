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
  tailEnd,
  splash as splashAt,
  tidefin,
  type Actor,
} from "./cast";
import {
  canvas,
  bump,
  clamp01,
  ellipse,
  ease,
  glow,
  H,
  hash,
  lerp,
  putStill,
  W,
  type G,
} from "../christmas-reel/kit";
import { drawFilmRig, pointOn, type FilmRig } from "../christmas-reel/rig";
import { friendShadow, roundShadow } from "../christmas-reel/shadows";
import { loadFonts, makeTitles } from "../christmas-reel/titles";
import { burstLight, drawBurst } from "./fireworks";
import { makeGameLogo } from "../game-logo";
import { CREDIT_LETTERS, makeAppStoreBadge } from "../app-store-badge";
import { BURSTS } from "./bursts";
import { FOUNTAIN, makeFountain, WATER_Y } from "./fountain";
import { paintVillage } from "./village";
import { embers, fire, firelight } from "./fire";
import { makePets } from "./pets";
import { confetti, flakes, snowHeap, squareLive } from "./square";
import { fuse, fuseSpark, partyHorn, rocket, sparkler, splash } from "./props";
import {
  BACK,
  BURST,
  FUSE,
  HOME,
  LAUNCH,
  LENGTH,
  LEAN,
  LIFT,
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

const SHOTS: { t: number; x: number; y: number; zoom: number }[] = [
  // Before the film's 0: a little further off while the opening's window
  // shows it, then closer as the window opens.
  { t: -0.7, x: 290, y: 1440, zoom: 1.9 },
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

/** Where the rocket's nozzle is at a moment. */
const nozzle = (t: number) => {
  const q = rocketAt(t);
  return { x: q.x, y: q.y + ROCKET_TALL - 16 * ROCKET.size };
};
/** What a real firework rocket leaves behind it: a thin, pale thread of smoke
 *  and a narrow spray of gold sparks, each flung down from the nozzle at its
 *  own moment, slowing, falling and going out. */
function rocketSparks(g: G, t: number) {
  // The smoke: puffs left where the nozzle was, spreading as they thin.
  const SMOKE = 1.1;
  for (let j = Math.floor((t - SMOKE) * 60); j <= Math.floor(t * 60); j++) {
    const born = j / 60;
    if (born < LAUNCH || born >= BURST) continue;
    const age = (t - born) / SMOKE;
    if (age <= 0 || age >= 1) continue;
    const q = nozzle(born);
    const x = q.x + (hash(j, 181) - 0.5) * (6 + 26 * age) + 10 * age,
      y = q.y + 26 + (hash(j, 182) - 0.5) * 14;
    const r = 7 + 19 * age;
    const al = 0.2 * clamp01(age / 0.1) * (1 - age) ** 1.4;
    const f = g.createRadialGradient(x, y, 0, x, y, r);
    f.addColorStop(0, `rgba(226,230,246,${al})`);
    f.addColorStop(1, "rgba(200,208,236,0)");
    g.fillStyle = f;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  const RATE = 420,
    LIFE = 0.55;
  g.save();
  g.lineCap = "round";
  for (let j = Math.floor((t - LIFE) * RATE); j <= Math.floor(t * RATE); j++) {
    const born = j / RATE;
    if (born < LAUNCH || born >= BURST) continue;
    const mine = LIFE * (0.3 + 0.7 * hash(j, 191));
    const s = t - born,
      age = s / mine;
    if (age < 0 || age >= 1) continue;
    const q = nozzle(born);
    // A narrow cone, a few strays wider.
    const lean = (hash(j, 192) - 0.5) * (hash(j, 193) < 0.12 ? 1.5 : 0.42);
    const speed = 170 + 330 * hash(j, 194);
    const at = (v: number) => {
      const gone = (1 - Math.exp(-3.2 * v)) / 3.2;
      return [
        q.x + (hash(j, 195) - 0.5) * 9 + Math.sin(lean) * speed * gone,
        q.y + Math.cos(lean) * speed * gone + 190 * v * v,
      ];
    };
    const [x, y] = at(s),
      [bx, by] = at(Math.max(0, s - 0.028));
    const hot = 1 - age;
    const w = (1.3 + 1.7 * hash(j, 196)) * (0.5 + 0.5 * hot);
    g.strokeStyle = `rgba(255,${Math.round(120 + 70 * hot)},30,${0.32 * hot})`;
    g.lineWidth = w * 2.6;
    g.beginPath();
    g.moveTo(bx, by);
    g.lineTo(x, y);
    g.stroke();
    g.strokeStyle = `rgba(255,${Math.round(176 + 70 * hot)},${Math.round(60 + 150 * hot * hot)},${Math.min(1, 1.5 * hot)})`;
    g.lineWidth = w;
    g.stroke();
  }
  g.restore();
  // The nozzle's own glare, small and white-hot.
  if (t < BURST) {
    const q = nozzle(t);
    firelight(g, q.x, q.y + 6, 60, 0.5);
    ellipse(g, q.x, q.y + 3, 7, 5, "rgba(255,206,96,.95)");
    ellipse(g, q.x, q.y + 2, 4, 3, "#fffbe2");
  }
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
  const [rig, backdrop, fountain, pets] = await Promise.all([
    loadCast(),
    paintVillage(),
    makeFountain(),
    makePets(),
  ]);
  /** The greeting, with the game's logo under it (owner, 30 Dec: "đổi logo to
   *  hơn đi cho đồng bộ nhé"): large without the badge (TikTok's cut and
   *  the cover), smaller over it. */
  const titles = makeTitles({
    words: WORDS,
    title: TITLE,
    mark: LENGTH + 1,
    snow: 0,
    lightIn: true,
  });
  const logo = await makeGameLogo({ top: 406, width: 424 });
  /** Over the badge, and on the story still (lower, clear of Lumoth). */
  const overBadge = await makeGameLogo({ top: 390, width: 290 });
  const onStory = await makeGameLogo({ top: 402, width: 330 });
  // The App Store badge in the clear sky under the wordmark, between the last
  // fireworks; its credit at the very bottom (owner, 28 Dec).
  const archivo = await new FontFace(
    "Archivo",
    "url(/assets/fonts/archivo-latin-wght-normal.woff2)",
    { weight: "100 900" },
  ).load();
  document.fonts.add(archivo);
  if (!document.fonts.check("600 22px Archivo", CREDIT_LETTERS))
    throw new Error("the badge's credit has no font");
  const badge = await makeAppStoreBadge({ top: 608, height: 92, credit: 1868 });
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

  /** Where the tail's fire sits just now. */
  const tailTip = (a: Actor) =>
    pointOn(rigOf(a), "tail", tailEnd().x, tailEnd().y, a.pose, a.at);

  // The fuse's end lies exactly where Cindrake's tail tip lands at FUSE.
  const fuseEnd = tailTip(cindrake(TOUCH));

  /** `drop` lowers the words, for a story still clear of Instagram's top bar. */
  function frame(t: number, drop = 0, still = drop > 0, clean = false) {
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
    backdrop.live(
      g,
      t,
      BURSTS.map((b) => ({ x: b.x, rgb: b.rgb, k: burstLight(b, t) })),
    );
    // Each burst lights the roofs, the snow and the water under it, softly.
    for (const b of BURSTS) {
      const l = burstLight(b, t);
      if (l <= 0) continue;
      glow(g, b.x, 760, b.r * 2.2, b.rgb, 0.12 * l);
      glow(g, b.x, 1300, b.r * 2.6, b.rgb, 0.1 * l);
    }

    // The ice lanterns' light on the square, and paper coming down on it.
    squareLive(g, t);

    // The fountain, its water running as in the Plaza, the bursts in it.
    fountain.back(g);
    fountain.live(
      g,
      t,
      BURSTS.map((b) => ({ rgb: b.rgb, k: burstLight(b, t) })),
    );

    confetti(g, t, BURST + 0.2, false);

    // The tail's fire lights the stones and the snow, under everybody.
    {
      const tip = tailTip(ci);
      const f = flameOf(t);
      firelight(g, tip.x, tip.y, 120 + 150 * f, 0.34 + 0.08 * f);
    }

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
    pets.back(c, t);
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
        // One small shade where the stick enters the snow, and a little
        // mound of snow holding it.
        const sx = ROCKET.x + 11 * ROCKET.size,
          sy = ROCKET.foot + 20 * ROCKET.size;
        c.save();
        c.globalAlpha = shade;
        roundShadow(c, sx - 14, sy + 3, 62);
        c.restore();
      }
      rocket(
        c,
        t < LAUNCH ? ROCKET.x : r.x,
        foot,
        t,
        Math.min(22, (ROCKET.foot - foot) / ROCKET.size),
        ROCKET.size,
        ease(t, LAUNCH, LAUNCH + 0.25),
      );
    }
    // (fuse() ties on 18 px above the foot it is given: the big tube's base.)
    const spark = fuse(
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

    pets.front(c, t);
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

    if (burnt > 0 && burnt < 1) fuseSpark(g, spark.x, spark.y, t);
    // The heap of snow the stick stands in, over its foot: it stays.
    snowHeap(
      g,
      ROCKET.x + 11 * ROCKET.size - 8,
      ROCKET.foot + 22 * ROCKET.size,
      62,
      86,
    );
    // The sparkler in Auralynx's paw, and the moth on its way round it.
    // The moth first, then the sparkler held in front of it.
    // The tail's fire: small while it waits, it catches with a whoosh as the
    // tail lifts, and lights Cindrake, the rocket and the ground round it.
    {
      const tip = tailTip(ci);
      const f = flameOf(t);
      const tall = 58 + 74 * f,
        wide = 36 + 30 * f;
      // It leans back from where the tail is going.
      const was = tailTip(cindrake(t - 0.07));
      const lean = Math.max(-46, Math.min(46, (was.x - tip.x) * 0.8));
      glow(g, tip.x, tip.y - tall * 0.3, 70 + 50 * f, "255,130,40", 0.2);
      fire(g, tip.x, tip.y + 9, wide, tall, t, { lean, salt: 3 });
      embers(
        g,
        t,
        (born) => {
          const q = tailTip(cindrake(born));
          const k = flameOf(born);
          return { x: q.x, y: q.y - 30 - 60 * k, k: 0.2 + k };
        },
        { salt: 151, rise: 170 },
      );
      // The whoosh: a ring of sparks thrown out as it catches.
      const catching = (t - LIFT - 0.06) / 0.5;
      if (catching > 0 && catching < 1) {
        firelight(g, tip.x, tip.y - 50, 150, 0.22 * bump(catching, 0, 1));
        for (let i = 0; i < 22; i++) {
          const a = -Math.PI * (-0.08 + 1.16 * hash(i, 161));
          const d =
            34 + 120 * (1 - (1 - catching) ** 2) * (0.5 + 0.5 * hash(i, 162));
          ellipse(
            g,
            tip.x + Math.cos(a) * d,
            tip.y - 40 + Math.sin(a) * d + 50 * catching ** 2,
            2.6 * (1 - 0.6 * catching),
            2.6 * (1 - 0.6 * catching),
            `rgba(255,${Math.round(210 - 80 * catching)},90,${clamp01(catching / 0.1) * (1 - catching)})`,
          );
        }
      }
      const hit = bump(t, TOUCH - 0.02, TOUCH + 0.4);
      if (hit > 0) {
        firelight(g, tip.x, tip.y - 60, 150, 0.16 * hit);
        g.save();
        g.globalCompositeOperation = "lighter";
        for (let i = 0; i < 16; i++) {
          const a = -Math.PI * (0.02 + 0.96 * hash(i, 171));
          const age = clamp01((t - TOUCH) / 0.45);
          const d =
            14 + 150 * (1 - (1 - age) ** 2) * (0.25 + 0.75 * hash(i, 172));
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
    // Lift-off: a glow and a puff of smoke at its foot.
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
      // Smoke: round puffs of different sizes rolling out along the snow
      // from the stick's foot, covering it, lit on top and shaded below,
      // gone by about 0.8 s.
      const fx = ROCKET.x + 11 * ROCKET.size,
        fy = ROCKET.foot + 20 * ROCKET.size;
      for (let i = 0; i < 8; i++) {
        const side = i % 2 ? 1 : -1;
        const h = ((i * 0.618) % 1) * 0.8 + 0.2;
        const k = clamp01(a / 0.8);
        const roll = 1 - Math.exp(-a * 4.5);
        const x = fx + side * (8 + 70 * h) * roll + (i < 2 ? 0 : side * 6);
        const y = fy - 6 - 14 * h * roll - 10 * k;
        const r = (16 + 22 * h) * (0.6 + 0.7 * roll);
        const al = clamp01(a / 0.05) * (1 - k) ** 1.3;
        if (al <= 0) continue;
        const puff = g.createRadialGradient(
          x - r * 0.25,
          y - r * 0.4,
          r * 0.1,
          x,
          y,
          r,
        );
        puff.addColorStop(0, `rgba(250,250,255,${0.95 * al})`);
        puff.addColorStop(0.6, `rgba(214,220,236,${0.85 * al})`);
        puff.addColorStop(1, `rgba(160,170,200,${0.0})`);
        g.fillStyle = puff;
        g.beginPath();
        g.arc(x, y, r, 0, Math.PI * 2);
        g.fill();
      }
    }
    // On its way up it spits sparks from its nozzle and leaves thin smoke:
    // no flame (owner, 29 Dec: "thực tế chỉ có spark thôi").
    if (t >= LAUNCH && t < BURST + 1.1) rocketSparks(g, t);
    put(g, lu);
    sparkler(g, paw.x, paw.y, t, -0.75);
    // The fuse's end where Cindrake's tail lands; the horn at the owl's beak.
    // From the beak's tip, blown out and down, clear of the eyes.
    const beak = spot(my, "head", 0.5, 0.8);
    partyHorn(g, beak.x + 1, beak.y, horn(t), 1, -0.18);
    splash(g, FOUNTAIN.x + FOUNTAIN.w * 0.4, WATER_Y + 20, splashAt(t));
    confetti(g, t, BURST + 0.2, true);
    flakes(g, t);

    g.setTransform(1, 0, 0, 1, 0, drop);
    titles(g, t);
    (drop ? onStory : clean || still ? logo : overBadge)(g, t - MARK);
    // It shares the wordmark's fade (titles.ts), and is not on the stills.
    const shown = still || clean ? 0 : ease(t, MARK, MARK + 0.4);
    if (shown) {
      g.globalAlpha = shown;
      badge(g);
      g.globalAlpha = 1;
    }
    return out.c;
  }
  return { frame };
}
