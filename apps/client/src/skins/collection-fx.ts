import { WORLD_ART } from "../../../../packages/shared/src/world-art";
import { entranceFloor, floorShock } from "./entrance-floor";
import { JOURNEY_ITEM_BY_ID } from "../../../../packages/shared/src/journey";
import type Phaser from "phaser";
import { clamp01, easeOut, pop } from "./fx-timing";
import type { FxParticle } from "./skin-fx";
import { sparkle } from "./skin-fx";
import { auraFlourish, entranceFlourish } from "./tier-fx";
import { RAID_DRAWN_ENTRANCES, type DrawnEntrance } from "./raid-entrance-fx";
import { drawRaidAura } from "./raid-aura-fx";
import { drawFounderAura, FOUNDER_AURA_ID } from "./founder-aura-fx";
import { auraTurn } from "./aura-turn";
import { drawShopAura, SHOP_AURAS } from "./auras";
import { SIGNATURE_ENTRANCES, SIGNATURE_VICTORIES } from "./signature";

/**
 * The Shop's all-fighter collection pieces in play: auras under the fighter,
 * entrances at round start and victory finales. Frames and Colours are drawn
 * elsewhere (CSS portraits and the rig's restyled textures).
 */
type G = Phaser.GameObjects.Graphics;
const TAU = Math.PI * 2;

/**
 * How high above the ground the aura's items circle (aura units): just off
 * the floor, around the shadow, so the near half passes in front of the feet
 * and the far half behind them.
 */
export const AURA_LIFT = 3;
/**
 * Auras: a ring on the ground plus items circling the fighter. Pass `front`
 * (a layer drawn over the fighter) and the items come round in front of the
 * fighter on the near half of the circle, a little larger, and pass behind
 * it on the far half, a little smaller and fainter, so the ring has depth.
 * Without it everything draws on `g`. Returns false if the id is unknown.
 */
/**
 * The piece's own ring and items, without its rarity flourish. `lavish`:
 * draw an aura's extra layers (the effects engine's switch, fx-engine.ts:
 * High and Medium): the Founder aura and the Shop's have some.
 */
export function drawCollectionAuraBase(g: G, id: string, x: number, y: number, now: number, reduced: boolean, front?: G, flat: number = WORLD_ART.groundY, lift = AURA_LIFT, lavish = true) {
  // The raid bosses' auras, in their bosses' looks (raid-aura-fx.ts).
  if (drawRaidAura(g, id, x, y, now, reduced, front, flat, lift)) return true;
  // The Founder pack's (founder-aura-fx.ts), before the Journey's generic
  // look, whose list it shares.
  if (id === FOUNDER_AURA_ID) return drawFounderAura({ g, front, x, y, t: reduced ? 0 : now, reduced, flat, lift }, now, lavish);
  const t = reduced ? 0 : now;
  // The Shop's, a drawing each (auras/).
  if (drawShopAura(id, { back: g, front: front ?? g, x, y, t, reduced, flat, lavish })) return true;
  /** Height of a floor ellipse this wide, on the aura's plane. */
  const groundHeight = (w: number) => w * flat;
  /** Each item gets its layer, a size factor `d` and an opacity factor `f`. */
  const ring = (
    n: number,
    rx: number,
    _legacyRy: number,
    _legacySpeed: number,
    draw: (gg: G, px: number, py: number, i: number, a: number, d: number, f: number) => void,
    itemLift = lift,
  ) => {
    for (let i = 0; i < n; i++) {
      // Every aura turns at one speed (aura-turn.ts).
      const a = auraTurn(t) + (i / n) * TAU;
      const near = Math.sin(a);
      draw(
        front && near > 0 ? front : g,
        x + Math.cos(a) * rx,
        y - itemLift + near * rx * flat,
        i,
        a,
        1 + 0.16 * near,
        0.82 + 0.18 * near,
      );
    }
  };
  if (id === "solar-aura") {
    // Lv 80: a sun on the ground. A blazing ring, corona rays turning round
    // it (long gold and short orange in turn) and three small suns in orbit.
    const turn = auraTurn(t);
    const pulse = reduced ? 0.5 : 0.5 + 0.5 * Math.sin(now / 420);
    g.fillStyle(0xffb347, 0.2 + 0.08 * pulse).fillEllipse(x, y, 96, groundHeight(96));
    // The long rays reach past the Mythical prismatic rings (radius 52–60).
    for (const long of [true, false]) {
      g.fillStyle(long ? 0xffd36b : 0xff8a4c, long ? 0.85 : 0.75);
      for (let i = long ? 0 : 1; i < 12; i += 2) {
        const a = turn + (i / 12) * TAU,
          w = long ? 0.12 : 0.1,
          r0 = 44,
          r1 = long ? 66 + 4 * pulse : 56;
        g.fillTriangle(
          x + Math.cos(a - w) * r0,
          y + Math.sin(a - w) * r0 * flat,
          x + Math.cos(a + w) * r0,
          y + Math.sin(a + w) * r0 * flat,
          x + Math.cos(a) * r1,
          y + Math.sin(a) * r1 * flat,
        );
      }
    }
    g.lineStyle(3, 0xffc85a, 0.9).strokeEllipse(x, y, 92, groundHeight(92));
    g.lineStyle(1.2, 0xfff1c4, 0.75).strokeEllipse(x, y, 84, groundHeight(84));
    ring(3, 49, 20, 5200, (gg, px, py, i, _a, d, f) => {
      const flare = (reduced ? 1 : 0.8 + 0.2 * Math.sin(now / 260 + i * 2)) * d;
      gg.fillStyle(0xff8a4c, 0.3 * f).fillCircle(px, py - 4 * d, 7.5 * flare);
      gg.fillStyle(0xfff1c4, 0.95 * f).fillCircle(px, py - 4 * d, 3 * flare);
    });
    return true;
  }
  const journey=JOURNEY_ITEM_BY_ID[id];
  if (journey?.slot === 'aura') {
    const color=parseInt(journey.color.slice(1),16), accent=parseInt(journey.accent.slice(1),16);
    g.lineStyle(1.6,color,.7).strokeEllipse(x,y,102,groundHeight(102));
    g.lineStyle(1,accent,.4).strokeEllipse(x,y,114,groundHeight(114));
    ring(id==='astral-aura'?8:6,49,20,6200,(gg,px,py,i,_a,d,f)=>{
      const c=i%2?color:accent;
      gg.fillStyle(c,.9*f).fillTriangle(px,py-5*d,px+3*d,py,px,py+5*d).fillTriangle(px,py-5*d,px-3*d,py,px,py+5*d);
    });
    return true;
  }
  return false;
}

type Emit = (p: FxParticle) => void;
const rnd = (a: number, b: number) => a + Math.random() * (b - a);
/** A rainbow's bands, outside in. */
const RAINBOW = [0xff4f5a, 0xff9f43, 0xffe066, 0x5fdc7a, 0x4fb6ff, 0xa77bff];

/** A one-off burst when the round greeting starts. Returns false if unknown. */
function baseEntrance(emit: Emit, id: string, x: number, y: number, sc: number) {
  const burst = (n: number, make: (i: number) => Omit<FxParticle, "x" | "y"> & { x?: number; y?: number }) => {
    for (let i = 0; i < n; i++) {
      const p = make(i);
      emit({ x: x, y: y, ...p } as FxParticle);
    }
  };
  if (id==='comet-arrival') {
    burst(18,i=>({x:x+(i-9)*3*sc,y:y-60*sc,vx:(i-9)*9,vy:-40+Math.abs(i-9)*10,life:.7+(i%3)*.15,size:(i%4===0?5:2)*sc,color:i%2?0xffd991:0x9ff3d8,shape:'star',spin:i%2?2:-2}));
    return true;
  }
  switch (id) {
    // The raid bosses' entrances draw too (raid-entrance-fx.ts); these are
    // their bursts, on the floor where the feet stand.
    case "lightning-strike": {
      const gy = entranceFloor(y, sc);
      floorShock(emit, x, y, sc, { life: 0.5, size: 8 * sc, color: 0xffe18b });
      burst(12, (i) => {
        const a = -Math.PI * (0.1 + (i / 11) * 0.8);
        return { x: x + (i % 2 ? 8 : -8) * sc, y: gy - 4 * sc, vx: Math.cos(a) * rnd(120, 200), vy: Math.sin(a) * rnd(140, 220), life: rnd(0.35, 0.6), size: 3.2 * sc, color: i % 2 ? 0x8edfff : 0xffe18b, shape: "spark", drag: 2 };
      });
      return true;
    }
    case "firefall": {
      const gy = entranceFloor(y, sc);
      floorShock(emit, x, y, sc, { life: 0.6, size: 9 * sc, color: 0xffb347 });
      burst(14, (i) => ({ x: x + rnd(-40, 40) * sc, y: gy - rnd(0, 30) * sc, vx: rnd(-20, 20), vy: rnd(-90, -40), life: rnd(1, 1.5), size: rnd(1.8, 2.8) * sc, color: i % 3 ? 0xffb347 : 0xfff1c2, shape: "dot", sway: 4, fadeIn: 0.2 }));
      return true;
    }
    case "sunburst": {
      const gy = entranceFloor(y, sc);
      floorShock(emit, x, y, sc, { life: 0.6, size: 8 * sc, color: 0xffe27a });
      burst(10, (i) => ({ x: x + rnd(-30, 30) * sc, y: gy - rnd(0, 20) * sc, vx: rnd(-30, 30), vy: rnd(-120, -60), life: rnd(0.9, 1.3), size: 2.8 * sc, color: [0xff7d9c, 0xffe27a, 0x8ff0b5, 0x7fd8ff, 0xb59bff][i % 5], shape: "star", drag: 1.2, fadeIn: 0.25 }));
      return true;
    }
    case "dreamdrift": {
      const gy = entranceFloor(y, sc);
      floorShock(emit, x, y, sc, { life: 0.8, size: 8 * sc, color: 0xc9a3ff });
      burst(10, (i) => ({ x: x + rnd(-36, 36) * sc, y: gy - rnd(10, 50) * sc, vx: rnd(-15, 15), vy: rnd(-40, -15), life: rnd(1.1, 1.6), size: 2.6 * sc, color: i % 2 ? 0xd1b2ff : 0xffd86b, shape: "star", fadeIn: 0.3, sway: 3 }));
      return true;
    }
    case "riptide": {
      const gy = entranceFloor(y, sc);
      floorShock(emit, x, y, sc, { life: 0.6, size: 9 * sc, color: 0x7fe9ff });
      burst(12, (i) => ({ x: x + (i - 5.5) * 12 * sc, y: gy - 4 * sc, vx: rnd(-20, 20), vy: rnd(-110, -50), life: rnd(0.8, 1.2), size: rnd(2, 3.4) * sc, color: 0xe6fbff, shape: "bubble", sway: 3 }));
      return true;
    }
    case "shadowstep": {
      const gy = entranceFloor(y, sc);
      floorShock(emit, x, y, sc, { life: 0.6, size: 10 * sc, color: 0x8f7bd8 });
      burst(8, (i) => ({ x: x + (i % 2 ? 58 : -58) * sc, y: gy - 92 * sc, vx: rnd(-25, 25), vy: rnd(-60, -20), life: rnd(0.8, 1.2), size: 2.4 * sc, color: 0xffd65b, shape: "spark", fadeIn: 0.45 }));
      return true;
    }
    case "rainbow-entrance":
      // The arch itself draws over the greeting (DRAWN_ENTRANCES): this is
      // the fighter's arrival under it, stars in every band's colour
      // fountaining up round the body.
      for (let i = 0; i < 12; i++) {
        const side = i % 2 ? 1 : -1,
          a = -Math.PI / 2 + side * (0.35 + (i >> 1) * 0.13);
        emit({ x: x + side * 14 * sc, y: y - 8 * sc, vx: Math.cos(a) * rnd(120, 170), vy: Math.sin(a) * rnd(150, 210), life: rnd(0.8, 1.05), size: (i % 3 ? 2.6 : 3.6) * sc, color: RAINBOW[i % 6], shape: "star", drag: 1.6, spin: side * 3 });
      }
      return true;
  }
  return false;
}

/**
 * Auras whose own layers are their rarity's finish, drawn instead of the
 * generic flourish (the Founder aura: founder-aura-fx.ts).
 */
const OWN_FINISH = new Set<string>([FOUNDER_AURA_ID, ...Object.keys(SHOP_AURAS)]);
/**
 * Auras: the piece's own ring and items, then its rarity flourish
 * (tier-fx.ts). Returns false if the id is unknown.
 */
export function drawCollectionAura(g: G, id: string, x: number, y: number, now: number, reduced: boolean, front?: G, flat: number = WORLD_ART.groundY, lift = AURA_LIFT, lavish = true) {
  if (!drawCollectionAuraBase(g, id, x, y, now, reduced, front, flat, lift, lavish)) return false;
  if (!OWN_FINISH.has(id)) auraFlourish(g, id, x, y, now, reduced, flat, front);
  return true;
}
/**
 * How many particles one entrance may emit: the fighter's rig keeps 48 and
 * drops the oldest for each new one (rig.ts MAX_PARTICLES). Emitting more
 * lost the piece's own burst, which goes first: a Mythical entrance's
 * flourish alone is 50, so Galaxy's star tunnel and Borealis's ribbons
 * never showed, and both looked the same.
 */
export const ENTRANCE_BUDGET = 48;
const STRUCTURAL = new Set(["shock", "beam", "ring"]);
/** Every n-th of a list, evenly spread, so rings of particles stay rings. */
const spread = <T,>(a: T[], n: number) => (n >= a.length ? a : Array.from({ length: n }, (_, i) => a[Math.floor((i * a.length) / n)]));
/**
 * Fit a burst into the budget: shockwaves, pillars and rings always stay;
 * the rest is thinned evenly, the piece's own burst ahead of its flourish.
 */
export function fitEntrance(own: FxParticle[], extra: FxParticle[], budget = ENTRANCE_BUDGET): FxParticle[] {
  if (own.length + extra.length <= budget) return [...own, ...extra];
  const keep = (a: FxParticle[]) => a.filter((p) => STRUCTURAL.has(p.shape));
  const rest = (a: FxParticle[]) => a.filter((p) => !STRUCTURAL.has(p.shape));
  const [keepO, keepE, restO, restE] = [keep(own), keep(extra), rest(own), rest(extra)];
  const room = Math.max(0, budget - keepO.length - keepE.length);
  const nO = Math.min(restO.length, Math.max(Math.ceil(room * 0.6), room - restE.length));
  return [...keepO, ...spread(restO, nO), ...keepE, ...spread(restE, Math.min(restE.length, room - nO))];
}
/** Entrances whole without their rarity's shared ring, beam and star burst. */
const OWN_ARRIVAL = new Set(["rainbow-entrance"]);
/** A one-off burst when the round greeting starts, plus its rarity flourish. */
export function playCollectionEntrance(emit0: Emit, id: string, x: number, y: number, sc: number, flourishOnly = false) {
  // A signature entrance is all drawn: no burst, no shared flourish.
  if (id in SIGNATURE_ENTRANCES) return true;
  // A soft halo under each particle, unless it says otherwise (big pieces
  // such as a gift box's walls would turn into a blur).
  const own: FxParticle[] = [],
    extra: FxParticle[] = [];
  const known = flourishOnly || baseEntrance((p) => own.push({ glow: true, ...p }), id, x, y, sc);
  if (known && !OWN_ARRIVAL.has(id)) entranceFlourish((p) => extra.push({ glow: true, ...p }), id, x, y, sc);
  for (const p of fitEntrance(own, extra)) emit0(p);
  return known;
}
/** Rainbow entrance's arch, in seconds from the greeting. */
const ARCH = {
  /** It springs out of the left cloud and lands on the right one. */
  grow: 0.34,
  /** A sheen runs along it. */
  sheen: [0.75, 1.35],
  /** It rolls up into the right cloud, and the clouds puff away. */
  roll: [1.45, 1.9],
  clouds: [1.85, 2.15],
};
/** A cartoon cloud standing on the floor at (cx, cy), `s` its scale. */
function cloud(g: G, cx: number, cy: number, s: number, alpha: number) {
  g.fillStyle(0xbcc9ec, 0.85 * alpha).fillEllipse(cx, cy + 2 * s, 42 * s, 11 * s);
  g.fillStyle(0xffffff, alpha)
    .fillCircle(cx - 11 * s, cy - 4 * s, 8 * s)
    .fillCircle(cx + 1 * s, cy - 10 * s, 11 * s)
    .fillCircle(cx + 12 * s, cy - 4 * s, 7.5 * s)
    .fillEllipse(cx, cy - 1 * s, 40 * s, 12 * s);
}
/**
 * Rainbow (Epic entrance): a six-band rainbow springs out of a cloud beside
 * the fighter, arcs over its head and lands on a cloud on the other side
 * with a burst of sparkles; a sheen runs along it and stars twinkle on the
 * bands, then it rolls up into the far cloud and the clouds puff away. All
 * behind the fighter, which stands framed under the arch.
 */
function drawRainbowArch(g: G, x: number, y0: number, sc: number, t: number) {
  // It stands on the floor, where the fighter's feet are.
  const y = y0 + WORLD_ART.fighterFeet * sc;
  const bw = 6 * sc,
    rOut = 112 * sc,
    rMid = rOut - 3 * bw;
  const head = easeOut(clamp01(t / ARCH.grow)),
    tail = clamp01((t - ARCH.roll[0]) / (ARCH.roll[1] - ARCH.roll[0])) ** 2;
  const a0 = Math.PI * (1 + tail),
    a1 = Math.PI * (1 + head);
  const at = (a: number, r: number) => ({ x: x + Math.cos(a) * r, y: y + Math.sin(a) * r });
  if (a1 - a0 > 0.01) {
    // The bands, and a bright rim.
    RAINBOW.forEach((c, i) => {
      g.lineStyle(bw + 0.8 * sc, c, 0.92).beginPath();
      g.arc(x, y, rOut - bw * (i + 0.5), a0, a1).strokePath();
    });
    g.lineStyle(1.6 * sc, 0xffffff, 0.6).beginPath();
    g.arc(x, y, rOut, a0, a1).strokePath();
    // The sheen: a band of light sweeping along the arch.
    const k = (t - ARCH.sheen[0]) / (ARCH.sheen[1] - ARCH.sheen[0]);
    if (k > 0 && k < 1) {
      const a = Math.PI * (1.04 + k * 0.92);
      g.lineStyle(bw * 6, 0xffffff, 0.42 * Math.sin(k * Math.PI)).beginPath();
      g.arc(x, y, rMid, Math.max(a0, a - 0.13), Math.min(a1, a + 0.13)).strokePath();
    }
    // Stars twinkle on the bands while it stands.
    if (t > ARCH.grow)
      for (let i = 0; i < 5; i++) {
        const a = Math.PI * (1.14 + i * 0.18);
        const blink = Math.max(0, Math.sin(t * 7 + i * 2.1)) ** 3;
        if (a > a0 && blink > 0.05) {
          const p = at(a, rOut - bw * (1 + (i % 3) * 2));
          sparkle(g, p.x, p.y, 4.5 * sc, 0xffffff, 0.95 * blink);
        }
      }
  }
  // A star rides the tip as it arcs over.
  if (t < ARCH.grow + 0.08) {
    const p = at(a1, rMid),
      fade = 1 - clamp01((t - ARCH.grow) / 0.08);
    g.fillStyle(0xffffff, 0.3 * fade).fillCircle(p.x, p.y, 13 * sc);
    sparkle(g, p.x, p.y, 9 * sc, 0xffffff, fade);
  }
  // Where it lands: a ring over the floor and sparkles in every colour.
  const landed = t - ARCH.grow * 0.92;
  if (landed > 0 && landed < 0.6) {
    const k = landed / 0.6,
      lx = x + rMid;
    g.lineStyle(2.2 * sc, 0xffffff, 0.7 * (1 - k)).strokeEllipse(lx, y, 40 * sc * (0.4 + k), 12 * sc * (0.4 + k));
    for (let i = 0; i < 8; i++) {
      const a = -Math.PI * (0.2 + (i / 7) * 0.6),
        d = 36 * sc * easeOut(k);
      sparkle(g, lx + Math.cos(a) * d, y - 8 * sc + Math.sin(a) * d * 0.9, (3.6 - k * 1.6) * sc, RAINBOW[i % 6], 1 - k * k);
    }
  }
  // The clouds: the first pops up at once, the second as the arch lands;
  // they puff away at the end.
  const gone = clamp01((t - ARCH.clouds[0]) / (ARCH.clouds[1] - ARCH.clouds[0]));
  const left = pop(clamp01(t / 0.18)),
    right = pop(clamp01((t - ARCH.grow * 0.8) / 0.18));
  if (left > 0) cloud(g, x - rMid, y, sc * left * (1 + gone * 0.3), 1 - gone);
  if (t > ARCH.grow * 0.8) cloud(g, x + rMid, y, sc * right * (1 + gone * 0.3), 1 - gone);
}
/**
 * Entrances that draw as well as burst (call each frame of the greeting with
 * t seconds into it), behind the fighter. `reach` is the room the drawing
 * takes in a thumbnail, in entrance units (its usual frame is 104 wide by 92
 * tall, the effect's origin 0.82 of the way down), and `still` the moment a
 * catalogue tile shows.
 */
export const DRAWN_ENTRANCES: Record<string, DrawnEntrance> = {
  "rainbow-entrance": { length: ARCH.clouds[1], reach: { w: 256, h: 136, feet: 0.74 }, still: 0.55, draw: drawRainbowArch },
  ...RAID_DRAWN_ENTRANCES,
  ...SIGNATURE_ENTRANCES,
};
/** The room an entrance's burst takes in a thumbnail (DrawnEntrance.reach). */
export type EntranceReach = DrawnEntrance["reach"];
/** The usual thumbnail frame: a burst round the fighter's feet. */
export const ENTRANCE_FRAME: EntranceReach = { w: 104, h: 92, feet: 0.82 };
/**
 * The room an entrance takes in a thumbnail: its scene's, or the usual.
 * tests/unit/entrance-frame.test.ts checks every entrance against it.
 */
export const entranceReach = (id: string): EntranceReach =>
  DRAWN_ENTRANCES[id]?.reach ?? ENTRANCE_FRAME;
/** The room a finale takes in a thumbnail: its scene's, or the usual. */
export const victoryReach = (id: string): EntranceReach =>
  SIGNATURE_VICTORIES[id]?.reach ?? { w: 165, h: 118, feet: 0.82 };
/** The moment a finale's catalogue tile shows, if it names its own. */
export const victoryStill = (id: string): number | undefined => SIGNATURE_VICTORIES[id]?.still;
/**
 * The room the scene a look plays as `action` takes round the fighter, in
 * entrance units: `half` its width to either side, `top` over the rig's
 * centre. A stage smaller than that zooms out. 0 for what fits the usual
 * frame.
 */
export function sceneRoom(action: string, look: { entrance?: string | null; victory?: string | null }) {
  const reach =
    action === "entrance"
      ? DRAWN_ENTRANCES[look.entrance ?? ""]?.reach
      : action === "victory"
        ? SIGNATURE_VICTORIES[look.victory ?? ""]?.reach
        : undefined;
  return { half: (reach?.w ?? 0) / 2, top: (reach?.h ?? 0) * (reach?.feet ?? 0) };
}
/** Whether a finale is a scene of its own, without the shared sparkles. */
export const hasOwnFinale = (id: string | undefined | null) => !!id && id in SIGNATURE_VICTORIES;
/** Draw an entrance's drawn part. False when it has none or has played. */
export function drawCollectionEntrance(under: G, id: string, x: number, y: number, sc: number, t: number, front?: G, flat?: number, plain = false) {
  const drawn = DRAWN_ENTRANCES[id];
  if (!drawn || t < 0 || t > drawn.length) return false;
  drawn.draw(under, x, y, sc, t, front, flat, plain);
  return true;
}
/**
 * Victory finales (t seconds in): each a signature scene, all of it drawn on
 * `under`, behind the champion, so it never covers its face. False if the id
 * is unknown. `_front`, `_emit` and `_chance` are accepted for the call shape
 * the other effects share, and never used. `flat`: how flat the ground is
 * seen, where the caller knows it. `plain`: Low graphics (the scene without
 * its extras).
 */
export function drawCollectionVictory(
  _front: G,
  under: G,
  _emit: Emit,
  _chance: (rate: number, dt: number) => boolean,
  id: string,
  x: number,
  y: number,
  sc: number,
  t: number,
  _dt: number,
  _first: boolean,
  flat?: number,
  plain = false,
) {
  const scene = SIGNATURE_VICTORIES[id];
  if (!scene) return false;
  if (t >= 0 && t <= scene.length) scene.draw(under, x, y, sc, t, flat, plain);
  return true;
}
