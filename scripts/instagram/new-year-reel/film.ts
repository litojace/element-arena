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
  ROCKET,
  rocketAt,
  splash as splashAt,
  tidefin,
  type Actor,
} from "./cast";
import { paintBackdrop } from "../christmas-reel/backdrop";
import {
  canvas,
  clamp01,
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
  LEAN,
  MARK,
  POPS,
  PULL,
  THERE,
  TITLE,
  WIDE,
} from "./story";

const WORDS = "HAPPY NEW YEAR";

/** The bursts: three small ones over the roofs, the big one, two after. */
const BURSTS: Burst[] = [
  { t: POPS[0], x: 250, y: 470, r: 120, rgb: "120,210,255", n: 28, salt: 1 },
  { t: POPS[1], x: 830, y: 430, r: 130, rgb: "255,130,190", n: 30, salt: 2 },
  { t: POPS[2], x: 420, y: 380, r: 110, rgb: "170,255,170", n: 26, salt: 3 },
  { t: BURST, x: BURST_AT.x, y: BURST_AT.y, r: 230, rgb: "255,206,96", n: 52, salt: 4 },
  { t: BURST + 0.7, x: 260, y: 520, r: 130, rgb: "255,150,90", n: 30, salt: 5 },
  { t: BURST + 1.15, x: 850, y: 500, r: 140, rgb: "150,190,255", n: 30, salt: 6 },
];
/** How high the fireworks may reach down before the roofs hide them. */
const ROOFS = 640;

const SHOTS: { t: number; x: number; y: number; zoom: number }[] = [
  { t: 0, x: 240, y: 1330, zoom: 2.0 },
  { t: PULL, x: 242, y: 1328, zoom: 2.05 },
  { t: WIDE, x: 540, y: 1110, zoom: 1.12 },
  { t: LEAN, x: 540, y: 1110, zoom: 1.12 },
  { t: THERE, x: 760, y: 1420, zoom: 1.9 },
  { t: BACK, x: 760, y: 1420, zoom: 1.92 },
  { t: HOME, x: 540, y: 1110, zoom: 1.12 },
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
  g.setTransform(c.zoom, 0, 0, c.zoom, W / 2 - c.x * c.zoom, H / 2 - c.y * c.zoom);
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
    paintBackdrop(),
    makeFountain(),
  ]);
  const titles = makeTitles({ words: WORDS, title: TITLE, mark: MARK, snow: 0 });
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
  const fuseEnd = spot(cindrake(FUSE), "tail", 1, 0.1);

  function frame(t: number) {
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
    putStill(g, backdrop);
    // The fireworks, in the sky above the roofs.
    g.save();
    g.beginPath();
    g.rect(-200, -200, W + 400, ROOFS + 200);
    g.clip();
    for (const b of BURSTS) drawBurst(g, b, t);
    if (t >= LAUNCH && !r.gone) drawTrail(g, r.x, r.y, ROCKET.foot - 70, t);
    g.restore();
    // The whole night lifts a little with each burst.
    glow(g, 540, 600, 900, "255,226,180", 0.08 * sky);

    // The fountain, Tidefin in its water, the tiers.
    fountain.back(g);
    fountain.tiers(g, sky, "255,220,150");
    fountain.water(g, sky, "255,220,150");

    // Everyone on the snow, in one light.
    const c = cast.g;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, W, H);
    look(c, t);
    friendShadow(c, my);
    put(c, my);
    friendShadow(c, ti);
    put(c, ti);
    // The rocket on the snow until it goes.
    const burnt = clamp01((t - FUSE) / (LAUNCH - FUSE));
    if (t < LAUNCH) {
      roundShadow(c, ROCKET.x, ROCKET.foot, 26);
      rocket(c, ROCKET.x, ROCKET.foot, t, false);
    }
    fuse(c, ROCKET.x, ROCKET.foot, t < FUSE ? 0 : burnt, t, fuseEnd);
    friendShadow(c, ci);
    put(c, ci);

    friendShadow(c, au);
    put(c, au);
    friendShadow(c, co);
    put(c, co);
    friendShadow(c, lu, { wide: 0.18 });

    shape.g.globalCompositeOperation = "copy";
    shape.g.drawImage(cast.c, 0, 0);
    // The night's blue, lifted toward warm by the fireworks.
    const light = c.createRadialGradient(540, 900, 120, 540, 1100, 900);
    const mix = (a: number[], b: number[], k: number) =>
      `rgb(${a.map((q, i) => Math.round(lerp(q, b[i], k))).join(",")})`;
    light.addColorStop(0, mix([176, 186, 230], [255, 240, 214], 0.35 + 0.65 * sky));
    light.addColorStop(1, mix([150, 162, 214], [230, 226, 240], 0.3 + 0.5 * sky));
    c.globalCompositeOperation = "multiply";
    c.fillStyle = light;
    c.fillRect(0, 0, W, H);
    // The burst's gold on whoever faces it, from where it hangs in the sky.
    const big = burstLight(BURSTS[3], t);
    if (big > 0) {
      const warm = c.createRadialGradient(BURST_AT.x, BURST_AT.y, 200, BURST_AT.x, BURST_AT.y, 1300);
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
    put(g, lu);
    sparkler(g, paw.x, paw.y, t, -0.75);
    // The fuse's end where Cindrake's tail lands; the horn at the owl's beak.
    const beak = spot(my, "head", 0.5, 0.62);
    partyHorn(g, beak.x + 6, beak.y, horn(t), 1);
    splash(g, FOUNTAIN.x + FOUNTAIN.w * 0.4, WATER_Y + 20, splashAt(t));
    void FUSE_END;

    g.setTransform(1, 0, 0, 1, 0, 0);
    titles(g, t);
    return out.c;
  }
  return { frame };
}
