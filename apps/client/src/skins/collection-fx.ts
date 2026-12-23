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
 * High and Medium); only the Founder aura has any.
 */
export function drawCollectionAuraBase(g: G, id: string, x: number, y: number, now: number, reduced: boolean, front?: G, flat: number = WORLD_ART.groundY, lift = AURA_LIFT, lavish = true) {
  // The raid bosses' auras, in their bosses' looks (raid-aura-fx.ts).
  if (drawRaidAura(g, id, x, y, now, reduced, front, flat, lift)) return true;
  // The Founder pack's (founder-aura-fx.ts), before the Journey's generic
  // look, whose list it shares.
  if (id === FOUNDER_AURA_ID) return drawFounderAura({ g, front, x, y, t: reduced ? 0 : now, reduced, flat, lift }, now, lavish);
  const t = reduced ? 0 : now;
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
  switch (id) {
    case "candy-aura": {
      const colors = [0xff6fa8, 0x6fd6ff, 0xffd65b, 0x8fe06a, 0xc89aff];
      ring(16, 46, 20, 3000, (gg, px, py, i, a, d, f) =>
        gg.lineStyle(3 * d, colors[i % colors.length], 0.9 * f).lineBetween(px - Math.cos(a + i) * 3 * d, py - Math.sin(a + i) * 2 * d, px + Math.cos(a + i) * 3 * d, py + Math.sin(a + i) * 2 * d),
        0,
      );
      return true;
    }
    case "galaxy-aura": {
      // A nebula on the ground, its violet and pink clouds turning slowly;
      // stars circle on it, and two small worlds orbit with them, a ringed
      // one and a blue one, passing in front of the fighter and behind.
      const k = reduced ? 0.5 : 0.5 + Math.sin(now / 900) * 0.5;
      g.fillStyle(0x4a3a9a, 0.2 + k * 0.08).fillEllipse(x, y, 108, groundHeight(108));
      g.fillStyle(0xc86bff, 0.16).fillEllipse(x + Math.cos(t / 1800) * 12, y, 72, groundHeight(72));
      g.fillStyle(0xff7fd0, 0.12).fillEllipse(x - Math.cos(t / 2300) * 14, y, 54, groundHeight(54));
      g.lineStyle(1.4, 0x9fd8ff, 0.45 + 0.2 * k).strokeEllipse(x, y, 100, groundHeight(100));
      ring(6, 48, 19, 5000, (gg, px, py, _i, _a, d, f) => sparkle(gg, px, py, 2.4 * d, 0xffffff, 0.85 * f));
      ring(2, 48, 19, 7000, (gg, px, py, i, _a, d, f) => {
        // On the ring's plane, like the stars: in front on the near half.
        const cy = py;
        if (i === 0) {
          gg.fillStyle(0xffc46b, 0.95 * f).fillCircle(px, cy, 4.6 * d);
          gg.lineStyle(1.3 * d, 0xffe7a3, 0.9 * f).strokeEllipse(px, cy, 15 * d, 4.4 * d);
        } else {
          gg.fillStyle(0x6fb6ff, 0.95 * f).fillCircle(px, cy, 3.8 * d);
          gg.fillStyle(0xeafcff, 0.7 * f).fillCircle(px - 1.2 * d, cy - 1.2 * d, 1.2 * d);
        }
      });
      return true;
    }
    case "retro-aura":
      ring(8, 46, 19, 3600, (gg, px, py, _i, _a, d, f) => {
        // A tiny pixel heart.
        const u = 1.6 * d;
        gg.fillStyle(0xff3a5a, 0.95 * f);
        for (const [dx, dy] of [[-2, -1], [-1, -2], [1, -2], [2, -1], [-2, 0], [-1, 0], [0, -1], [0, 0], [1, 0], [2, 0], [-1, 1], [0, 1], [1, 1], [0, 2]])
          gg.fillRect(px + dx * u, py + dy * u, u, u);
      });
      return true;
    case "festival-aura":
      ring(5, 44, 18, 4200, (gg, px, py, i, _a, d, f) => {
        const bob = reduced ? 0 : Math.sin(now / 400 + i) * 2;
        gg.fillStyle(0xd8262a, 0.95 * f).fillEllipse(px, py + (-8 + bob) * d, 9 * d, 11 * d);
        gg.fillStyle(0xffd65b, 0.9 * f).fillRect(px - 3 * d, py + (-14 + bob) * d, 6 * d, 1.6 * d).fillRect(px - 3 * d, py + (-3 + bob) * d, 6 * d, 1.6 * d);
        gg.fillStyle(0xffd65b, 0.25 * f).fillCircle(px, py + (-8 + bob) * d, 9 * d);
      });
      return true;
    case "garden-aura":
      ring(10, 46, 19, 4600, (gg, px, py, i, a, d, f) => {
        const dx = Math.cos(a * 2 + i) * 4 * d,
          dy = Math.sin(a * 2 + i) * 2 * d;
        gg.fillStyle(i % 2 ? 0xffb3cf : 0xfff0f5, 0.95 * f).fillTriangle(px - dx, py - dy, px + dx, py + dy, px - dy, py + dx * 0.6);
      });
      return true;
    case "seaside-aura": {
      // A ring of sea foam on the sand, and shells and starfish circling.
      g.lineStyle(2.4, 0xffffff, 0.55).strokeEllipse(x, y, 100, groundHeight(100));
      g.lineStyle(1.2, 0x7fe0d8, 0.6).strokeEllipse(x, y, 110, groundHeight(110));
      ring(6, 47, 19, 5200, (gg, px, py, i, _a, d, f) => {
        const cy = py - 6 * d;
        d *= 1.25;
        if (i % 2) {
          // A starfish: five arms, turning a little as it goes.
          const turn = reduced ? 0 : Math.sin(now / 900 + i) * 0.25;
          gg.fillStyle(0xff8a6a, 0.95 * f);
          for (let k = 0; k < 5; k++) {
            const a = -Math.PI / 2 + (k / 5) * TAU + turn;
            gg.fillTriangle(px + Math.cos(a) * 6.8 * d, cy + Math.sin(a) * 6.8 * d, px + Math.cos(a + 1.9) * 2.4 * d, cy + Math.sin(a + 1.9) * 2.4 * d, px + Math.cos(a - 1.9) * 2.4 * d, cy + Math.sin(a - 1.9) * 2.4 * d);
          }
          gg.fillStyle(0xffd1b8, 0.9 * f).fillCircle(px, cy, 1.5 * d);
        } else {
          // A scallop shell: a ribbed fan on a small hinge.
          gg.fillStyle(0xffb7a0, 0.96 * f).fillTriangle(px - 3.2 * d, cy + 3 * d, px + 3.2 * d, cy + 3 * d, px, cy + 6.4 * d);
          gg.fillStyle(0xffe6d6, 0.96 * f).fillEllipse(px, cy - 1 * d, 12.5 * d, 10 * d);
          gg.lineStyle(0.9 * d, 0xe88a78, 0.85 * f);
          for (const u of [-0.72, -0.26, 0.26, 0.72]) gg.lineBetween(px, cy + 3.6 * d, px + u * 6 * d, cy - (5 - Math.abs(u) * 2.4) * d);
        }
      });
      return true;
    }
    case "steamworks-aura": {
      // A clock face on the ground: a brass rim and twelve ticks, the
      // quarters longer. Gears turn round it, each against its neighbour.
      g.lineStyle(2.2, 0xe0a23a, 0.8).strokeEllipse(x, y, 104, groundHeight(104));
      g.lineStyle(1.1, 0xffe6a6, 0.7);
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * TAU,
          r0 = i % 3 ? 47 : 43;
        g.lineBetween(x + Math.cos(a) * r0, y + Math.sin(a) * r0 * flat, x + Math.cos(a) * 51, y + Math.sin(a) * 51 * flat);
      }
      ring(5, 47, 19, 6400, (gg, px, py, i, _a, d, f) => {
        const cy = py - 7 * d,
          r = (i % 2 ? 6 : 7.6) * d,
          spin = (reduced ? 0 : now / (i % 2 ? -700 : 900)) + i;
        gg.fillStyle(i % 2 ? 0xc8862a : 0xe0a23a, 0.96 * f);
        for (let k = 0; k < 8; k++) {
          const a = spin + (k / 8) * TAU;
          gg.fillTriangle(px + Math.cos(a - 0.24) * r, cy + Math.sin(a - 0.24) * r, px + Math.cos(a + 0.24) * r, cy + Math.sin(a + 0.24) * r, px + Math.cos(a) * (r + 2.8 * d), cy + Math.sin(a) * (r + 2.8 * d));
        }
        gg.fillCircle(px, cy, r);
        gg.fillStyle(0x4a2f14, 0.9 * f).fillCircle(px, cy, r * 0.36);
        gg.lineStyle(0.9 * d, 0xffe6a6, 0.8 * f).strokeCircle(px, cy, r * 0.7);
      });
      return true;
    }
    case "firefly-aura": {
      // A summer evening: fireflies drift round you in a loose ring at three
      // heights, up to your shoulders, each blinking at its own pace over a
      // faint warm glow on the ground.
      g.fillStyle(0x3a4a1a, 0.2).fillEllipse(x, y, 104, groundHeight(104));
      g.lineStyle(1.2, 0xd8ff7a, 0.4).strokeEllipse(x, y, 100, groundHeight(100));
      ring(8, 66, 20, 7400, (gg, px, py, i, _a, d, f) => {
        const bob = reduced ? 0 : Math.sin(now / 640 + i * 1.9) * 6;
        const cy = py - (14 + (i % 3) * 24 + bob) * d;
        const blink = reduced ? 1 : 0.45 + 0.55 * Math.max(0, Math.sin(now / 380 + i * 2.3)) ** 2;
        gg.fillStyle(0xe6ff8a, 0.2 * blink * f).fillCircle(px, cy, 10 * d);
        gg.fillStyle(0xf4ffa8, 0.45 * blink * f).fillCircle(px, cy, 5.6 * d);
        gg.fillStyle(0xffffe0, blink * f).fillCircle(px, cy, 2.8 * d);
        // The beetle itself: a small dark head ahead of its lit tail.
        gg.fillStyle(0x3a2a14, 0.9 * f).fillEllipse(px - 3.8 * d, cy - 1.6 * d, 3.6 * d, 2.6 * d);
      });
      return true;
    }
    case "crystal-aura": {
      // A ring of cut-glass light on the ground, and crystals that turn as
      // they orbit, violet and ice blue, each catching a glint in turn.
      g.lineStyle(2, 0xb48cff, 0.7).strokeEllipse(x, y, 102, groundHeight(102));
      g.lineStyle(1, 0xe6dcff, 0.6).strokeEllipse(x, y, 92, groundHeight(92));
      ring(6, 47, 19, 6000, (gg, px, py, i, _a, d, f) => {
        const cy = py - (11 + (reduced ? 0 : Math.sin(now / 700 + i) * 3)) * d;
        const h = (i % 2 ? 9 : 11.5) * d;
        const turn = reduced ? 1 : Math.cos(now / 520 + i * 1.3);
        const w = h * 0.5 * (0.35 + 0.65 * Math.abs(turn));
        gg.fillStyle(i % 2 ? 0x8ff0ff : 0xb48cff, 0.94 * f)
          .fillTriangle(px - w, cy, px, cy - h, px + w, cy)
          .fillTriangle(px - w, cy, px, cy + h * 0.55, px + w, cy);
        // The facet facing the light, on the side the crystal has turned to.
        const side = turn > 0 ? -w : w;
        gg.fillStyle(0xffffff, 0.4 * f).fillTriangle(px + side, cy, px, cy - h, px, cy);
        if (!reduced && Math.sin(now / 900 + i * 1.05) > 0.94) sparkle(gg, px, cy - h * 0.6, 3.2 * d, 0xffffff, 0.95 * f);
      });
      return true;
    }
    case "music-aura": {
      // Music notes bob round you to a beat: eighth notes in pink, ice blue
      // and gold hop on each beat over a ring of staff lines.
      g.lineStyle(1, 0xffffff, 0.35).strokeEllipse(x, y, 96, groundHeight(96));
      g.lineStyle(1, 0xffffff, 0.25).strokeEllipse(x, y, 106, groundHeight(106));
      const beat = reduced ? 0 : Math.abs(Math.sin((now / 500) * Math.PI));
      const notes = [0xff6fa8, 0x6fd6ff, 0xffd65b];
      ring(6, 52, 20, 6400, (gg, px, py, i, _a, d, f) => {
        const hop = (i % 2 ? beat : 1 - beat) * 6 * d,
          hy = py - hop,
          c = notes[i % 3];
        gg.fillStyle(c, 0.95 * f).fillEllipse(px, hy, 6 * d, 4.6 * d);
        gg.lineStyle(1.4 * d, c, 0.95 * f).lineBetween(px + 2.6 * d, hy, px + 2.6 * d, hy - 12 * d);
        gg.fillStyle(c, 0.95 * f).fillTriangle(px + 2.6 * d, hy - 12 * d, px + 7 * d, hy - 8 * d, px + 2.6 * d, hy - 8 * d);
      });
      return true;
    }
    case "rune-aura": {
      // A magic circle on the ground: two gold rings with runes between
      // them, turning slowly, and four violet sparks circling above it.
      const turn = auraTurn(t);
      const k = reduced ? 0.5 : 0.5 + 0.5 * Math.sin(now / 700);
      g.fillStyle(0x6a3aff, 0.2 + 0.08 * k).fillEllipse(x, y, 108, groundHeight(108));
      g.lineStyle(2.4, 0xffd36b, 0.95).strokeEllipse(x, y, 108, groundHeight(108));
      g.lineStyle(1.6, 0xffd36b, 0.85).strokeEllipse(x, y, 80, groundHeight(80));
      g.lineStyle(1.8, 0xe6d6ff, 0.75 + 0.25 * k);
      for (let i = 0; i < 10; i++) {
        const a = turn * TAU + (i / 10) * TAU,
          cx = x + Math.cos(a) * 46,
          cy = y + Math.sin(a) * 46 * flat,
          u = 4,
          v = 4 * flat * 2.4;
        // Each rune: a stroke and one of three marks across it.
        g.lineBetween(cx, cy - v, cx, cy + v);
        if (i % 3 === 0) g.lineBetween(cx - u, cy - v * 0.4, cx + u, cy + v * 0.4);
        else if (i % 3 === 1) g.lineBetween(cx, cy - v, cx + u, cy).lineBetween(cx + u, cy, cx, cy + v * 0.3);
        else g.lineBetween(cx - u, cy, cx + u, cy).lineBetween(cx - u, cy - v * 0.6, cx - u, cy + v * 0.6);
      }
      ring(4, 50, 20, 4200, (gg, px, py, i, _a, d, f) => {
        const cy = py - (reduced ? 0 : Math.sin(now / 380 + i * 1.6) * 3) * d;
        gg.fillStyle(0xb48cff, 0.28 * f).fillCircle(px, cy, 7 * d);
        gg.fillStyle(0xf0e6ff, 0.95 * f).fillCircle(px, cy, 2.4 * d);
      });
      return true;
    }
    case "borealis-aura": {
      // Curtains of light: rays stand round a ring of light on the ice,
      // each swaying and rising at its own pace, green at the foot and
      // violet at the crest.
      const k = reduced ? 0.5 : 0.5 + 0.5 * Math.sin(now / 1100);
      g.fillStyle(0x0f3a4a, 0.22).fillEllipse(x, y, 108, groundHeight(108));
      g.lineStyle(1.6, 0x4dffb8, 0.55 + 0.2 * k).strokeEllipse(x, y, 100, groundHeight(100));
      ring(12, 48, 19, 9000, (gg, px, py, i, _a, d, f) => {
        // Tall behind and beside the fighter; short on the near half, which
        // draws in front, so the light never veils its body.
        const h = (34 + 20 * (reduced ? 0.5 : Math.sin(now / 520 + i * 1.7) * 0.5 + 0.5)) * d * (d > 1.04 ? 0.55 : 1),
          w = 5 * d,
          lean = reduced ? 0 : Math.sin(now / 800 + i) * 2.6 * d;
        gg.fillStyle(0x4dffb8, 0.5 * f).fillTriangle(px - w, py, px + w, py, px + lean, py - h);
        gg.fillStyle(0xb48cff, 0.42 * f).fillTriangle(px - w * 0.6 + lean * 0.5, py - h * 0.5, px + w * 0.6 + lean * 0.5, py - h * 0.5, px + lean * 1.4, py - h * 1.5);
        gg.fillStyle(0xeafff6, 0.8 * f).fillCircle(px, py, 1.1 * d);
      }, 0);
      return true;
    }
    case "winter-aura":
      ring(8, 46, 19, 5200, (gg, px, py, i, _a, d, f) => {
        const s = 4 * d;
        gg.lineStyle(1.4 * d, i % 2 ? 0xffffff : 0xbfe8ff, 0.95 * f)
          .lineBetween(px - s, py, px + s, py)
          .lineBetween(px - s / 2, py - s * 0.86, px + s / 2, py + s * 0.86)
          .lineBetween(px - s / 2, py + s * 0.86, px + s / 2, py - s * 0.86);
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
const OWN_FINISH = new Set<string>([FOUNDER_AURA_ID]);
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
