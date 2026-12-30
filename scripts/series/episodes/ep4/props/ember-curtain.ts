/** Pyranda's Ember Curtain, low and wide along the ice, of the game's own fire
 *  (props/fire/flames.ts): flames that burn as one, a bright foot under them,
 *  and embers that go up, near ones large, far ones small. Upright, in cm. */
import { rng } from "../../../../../apps/client/src/lobby-dens/paint-kit";
import { breathes, type Fire, type Flame } from "../../../props/fire/flames";
import type { Lit } from "../../ep2/kitchen/surfaces";
import type { Place } from "../../ep2/kitchen/lens";
import { upright, type Thing } from "../../ep3/roof/placed-art";
import { drawnAt } from "../lake/shore-things";

type Pen = CanvasRenderingContext2D;
/** From its middle to each end. */
const HALF = 62,
  AREA = { x: -88, y: -104, w: 176, h: 118 } as const;
const FLAMES = 13;
/** Where each stands, the furthest first; a few high ones among many low. */
const STAND = (() => {
  const r = rng(4);
  return Array.from({ length: FLAMES }, (_, i) => {
    const x = -HALF + (i * HALF * 2) / (FLAMES - 1) + (r() - 0.5) * 7,
      edge = 1 - (x / (HALF * 1.25)) ** 2;
    return {
      ...{ x, y: (r() - 0.5) * 3, seed: i * 3.7 + 1 },
      wide: (13 + r() * 9) * (0.55 + 0.45 * edge),
      tall: (20 + r() ** 1.8 * 40) * edge,
    };
  }).sort((a, b) => a.y - b.y);
})();
function drawFlames(c: Pen, { coals }: Fire, high: number, t: number) {
  const flames = STAND.map((it): Flame => ({
    ...{ ...it, t },
    tall: it.tall * high * breathes(t, it.seed),
    wide: it.wide * (0.62 + 0.38 * Math.min(1, high)),
  }));
  coals.together(c, flames);
}
const EMBERS = 46;
/** Each goes up on its own and begins again: small and slow behind, a few near
 *  ones large and fast. */
function drawEmbers(c: Pen, high: number, t: number) {
  const r = rng(13);
  for (let i = 0; i < EMBERS; i++) {
    const near = i % 9 === 0,
      lasts = near ? 0.8 + r() * 0.4 : 1.3 + r() * 1.1,
      life = (t / lasts + r()) % 1,
      x = (r() - 0.5) * HALF * 2.1 + Math.sin(life * 5 + r() * 6) * 4,
      up = 4 + life * (near ? 88 : 62) * high,
      size = (near ? 1.9 : 0.55 + r() * 0.75) * (1 - 0.6 * life);
    c.globalAlpha =
      Math.min(1, life * 8, (1 - life) * 2.2) * Math.min(1, high * 2);
    c.fillStyle = r() < 0.35 ? "#ffe39a" : "#ff8f2e";
    c.beginPath();
    c.ellipse(x, -up, size, size * 1.25, r() * 3, 0, 7);
    c.fill();
  }
  c.globalAlpha = 1;
}
function drawFoot(c: Pen, high: number) {
  c.save();
  c.scale(1, 0.24);
  const glow = c.createRadialGradient(0, 0, 0, 0, 0, HALF * 1.2);
  glow.addColorStop(0, `rgba(255,150,60,${0.75 * Math.min(1, high * 2.5)})`);
  glow.addColorStop(1, "rgba(255,110,30,0)");
  c.fillStyle = glow;
  c.fillRect(-80, -80, 160, 160);
  c.restore();
}
interface Burning {
  /** 1 at its height, 0.3 as it sinks. */
  high?: number;
  t?: number;
  layer?: number;
}
export const emberCurtain =
  (fire: Fire) =>
  (at: Place, { high = 1, t = 0, layer = 6 }: Burning = {}): Thing =>
  (lens) =>
    high <= 0.01
      ? []
      : [
          upright(
            lens,
            drawnAt(AREA, 8, (c) => {
              drawFoot(c, high);
              drawFlames(c, fire, high, t);
              drawEmbers(c, high, t);
            }),
            { at, layer, own: 1.15 },
          ),
        ];
/** What it throws on everybody round it: with `t`, it breathes with the fire. */
export const curtainLight = (at: Place, power = 1, t?: number): Lit => ({
  at: { ...at, y: at.y + 0.2, up: at.up + 0.2 },
  ...{ color: [1.35, 0.72, 0.3], reach: 2.4 },
  power: power * (t === undefined ? 1 : breathes(t)),
});
