import { smoothstep } from "../../animation/fade-curves";
import { WATER, bead, foamBank, waterRope } from "../../fx-bits/water";
import { fxFor, type Fx } from "../../fx-engine";
import { hash } from "../../fx-kits";
import { hold, type Moment } from "../../ultimate-fx/held";
import type { LastingFx, MoveFx } from "../move";
import { splash } from "./splat";

/**
 * Gill Siphon: "Tether the enemy nearest your aim, draining it." A hose of
 * water hangs between them, heavy enough to sag. It sucks at the enemy with a
 * mouth of foam, and gulps bulge along it to Tidefin's gills, one for each
 * tick of damage. Let go, it parts in the middle and both ends drop.
 */
/** Seconds: across to the enemy, between gulps, along the hose, and gone. */
const REACHES = 0.12,
  EVERY = 0.3,
  TRAVELS = 0.62,
  GOES = 0.42;
/** The roots of the gills on the front art, one each side. */
const GILLS = [
  [48, 84],
  [152, 84],
] as const;
/** Between them, behind his head: where the hose goes in. */
const NAPE = [100, 96] as const;

interface Hose {
  id: string;
  gill: { x: number; y: number };
  foe: { x: number; y: number };
  /** The ground under him. */
  ground: number;
  color: number;
}

/** How thick it is at `t` (0 at the gills, 1 at the enemy), gulps and all. */
function thickness(t: number, age: number) {
  let w = 3.1 + 1 * t;
  for (let n = Math.floor(age / EVERY); n >= 0; n--) {
    const gone = (age - n * EVERY) / TRAVELS;
    if (gone > 1.1) break;
    w += 3.8 * Math.exp(-(((t - 1 + gone) / 0.075) ** 2));
  }
  return w;
}

function drawHose(fx: Fx, { held, age, gone }: Moment<Hose>) {
  const { gill, foe, color } = held,
    reach = smoothstep(0, REACHES, age),
    to = {
      x: gill.x + (foe.x - gill.x) * reach,
      y: gill.y + (foe.y - gill.y) * reach,
    },
    long = Math.hypot(to.x - gill.x, to.y - gill.y),
    sag = Math.min(46, 6 + long * 0.13) * reach,
    time = fx.reduced ? 0 : fx.time / 1000,
    // The two ends fall away from where it parted.
    gap = 0.5 * smoothstep(0, 0.9, gone),
    alpha = 1 - smoothstep(0.6, 1, gone),
    at = (t: number) => ({
      x: gill.x + (to.x - gill.x) * t,
      y:
        gill.y +
        (to.y - gill.y) * t +
        Math.sin(Math.PI * t) * (sag + 60 * gone * gone) +
        2.2 * Math.sin(time * 9 - t * 9) * Math.sin(Math.PI * t),
    }),
    stretch = (from: number, till: number) => {
      const n = Math.max(3, Math.round(((till - from) * long) / 5));
      return Array.from({ length: n + 1 }, (_, i) => {
        const t = from + ((till - from) * i) / n,
          torn = gone
            ? smoothstep(0, 0.14, Math.abs(t - 0.5) - gap)
            : // A round end while it is still on its way.
              reach < 1
              ? Math.sqrt(1 - Math.max(0, (t - 0.9) / 0.1) ** 2)
              : 1;
        return { ...at(t), w: thickness(t, age) * torn * (1 - 0.3 * gone) };
      });
    };
  shadow(fx, held, to, 0.2 * alpha * (1 - gone));
  // Out from behind his head, over whatever it reaches.
  const g = foe.y > held.ground + 14 ? fx.solid : fx.stand(held.ground - 5);
  if (!gone) waterRope(g, stretch(0, 1), color);
  else {
    if (gap < 0.44) {
      waterRope(g, stretch(0, 0.5 - gap), color, alpha);
      waterRope(g, stretch(0.5 + gap, 1), color, alpha);
    }
    // What was in the gap comes down as beads, no lower than the ground.
    for (let i = 0; i < 6; i++) {
      const t = 0.5 + (i - 2.5) * 0.09,
        late = Math.min(1, Math.max(0, gone * 1.5 - Math.abs(t - 0.5)));
      if (Math.abs(t - 0.5) >= gap) continue;
      const p = at(t),
        floor = held.ground + (foe.y + 22 - held.ground) * t;
      bead(
        fx.solid,
        p.x + 5 * (hash(i + 8) - 0.5),
        Math.min(floor, p.y + (14 + 22 * hash(i)) * late * late),
        1.8 + 1.8 * hash(i + 3),
        color,
        alpha,
      );
    }
  }
  if (reach > 0.9) mouth(fx, to, time, alpha * (1 - gone));
}

/** Its shade on the floor under its whole length, thin at both ends. */
function shadow(fx: Fx, h: Hose, to: { x: number }, alpha: number) {
  if (alpha <= 0) return;
  const n = 10,
    row = (side: number) =>
      Array.from({ length: n + 1 }, (_, i) => {
        const t = i / n;
        return {
          x: h.gill.x + (to.x - h.gill.x) * t,
          y:
            h.ground +
            (h.foe.y + 20 - h.ground) * t +
            side * 4 * Math.sqrt(Math.sin(Math.PI * t)),
        };
      });
  fx.floorSolid
    .fillStyle(WATER.ink, alpha)
    .fillPoints([...row(-1), ...row(1).reverse()], true);
}

/** Foam boiling where it sucks at the enemy: small, on the chest. */
function mouth(
  fx: Fx,
  at: { x: number; y: number },
  time: number,
  alpha: number,
) {
  const n = fx.lavish ? 7 : 5;
  foamBank(
    fx.solid,
    Array.from({ length: n }, (_, i) => {
      const a = i * 2.4 + time * 2,
        beat = 0.5 + 0.5 * Math.sin(time * 11 + i * 2.3),
        far = i ? 5.5 + beat : 0;
      return {
        x: at.x + Math.cos(a) * far * 1.1,
        y: at.y + Math.sin(a) * far * 0.8,
        r: i ? 2 + 1.4 * hash(i) + 0.8 * beat : 4,
      };
    }),
    alpha,
  );
}

const lasting: LastingFx = (scene, { id, x, y, other, color, at }) => {
  if (!other) return;
  const gill = at.part?.("ears", ...NAPE) ?? { x, y: y - 14 };
  hold<Hose>(
    scene,
    `gill-siphon:${id}`,
    { id, gill, foe: { x: other.x, y: other.y + 9 }, ground: y + 22, color },
    GOES,
    drawHose,
  );
};

/** The gills open and let bubbles go as they start to draw. */
const cast: MoveFx["cast"] = (scene, _a, x, y, _angle, color, shot, at) => {
  const fx = fxFor(scene);
  shot(fx.reduced ? 200 : 420, (k) => {
    GILLS.forEach(([ax, ay], side) => {
      const from = at?.part?.("ears", ax, ay) ?? {
        x: x + (side ? 22 : -22),
        y: y - 18,
      };
      for (let i = 0; i < 2; i++) {
        const own = Math.min(1, Math.max(0, k * 1.5 - i * 0.4)),
          out = side ? 1 : -1;
        bead(
          fx.solid,
          from.x + out * (4 + 9 * own + 3 * Math.sin(own * 9 + i)),
          from.y - 22 * own,
          3.2 * smoothstep(0, 0.2, own),
          color,
          1 - smoothstep(0.7, 1, own),
        );
      }
    });
  });
};

export const gillSiphon: MoveFx = {
  cast,
  lasting,
  // One a tick: a little water out of its mouth, nothing more.
  hit: (scene, x, y, color, shot) => splash(scene, x, y + 4, 9, color, shot),
};
