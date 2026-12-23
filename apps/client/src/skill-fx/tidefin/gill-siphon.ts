import { mixColour } from "../../animation/colour-cycle";
import { smoothstep } from "../../animation/fade-curves";
import { inBackOf } from "../../fx-bits/around";
import { landmark } from "../../fx-bits/landmarks";
import {
  WATER,
  bead,
  crown,
  foamBank,
  waterRope,
  type Stretch,
} from "../../fx-bits/water";
import { fxFor, type Fx } from "../../fx-engine";
import { hash, type G } from "../../fx-kits";
import { hold, type Moment } from "../../ultimate-fx/held";
import type { Pt } from "../../ultimate-fx/solids";
import type { LastingFx, MoveFx } from "../move";
import { soaked } from "./splat";

/**
 * Gill Siphon: "Tether the enemy nearest your aim, draining it." A hose of
 * water hangs between them, heavy enough to sag. It sucks at the enemy with a
 * mouth of foam, and gulps bulge along it to Tidefin's gills, one for each
 * tick of damage. Let go, it parts in the middle: both ends drop and fade at
 * their full thickness, and a few drops fall from the break and splash.
 */
/** Seconds: across to the enemy, between gulps, along the hose, and gone. */
const REACHES = 0.12,
  EVERY = 0.3,
  TRAVELS = 0.62,
  GOES = 0.48;
/** How far over the floor its lowest point hangs (px). */
const CLEARS = 11;
/** How far along from the middle the break opens, each way. */
const PARTS = 0.26;
/** What falls from the break: [along from the middle, size, seconds later]. */
const SPILT = [
  [0.02, 4.4, 0],
  [-0.12, 3, 0.03],
  [0.17, 3.5, 0.05],
  [-0.21, 2.3, 0.07],
] as const;
/** How a spilt drop falls (px a second, squared), and how long its splash is. */
const FALLS = 900,
  SPLASHES = 0.15;
const GILLS = ["gillL", "gillR"] as const;
/**
 * How far below or beside its gill it has come clear of his head (px): past
 * his chin from the side; from the front the gills are beside his face, and
 * it has only their frill to clear.
 */
const CHIN = 16.5,
  SNOUT = 22,
  FRILL = 7.5;
/** A gill this far from his middle is beside his face (px). */
const BESIDE = 12;
/** How far its hidden length runs on under the one in front (px). */
const LAPS = 8;
/** The foe is this far nearer the camera: it goes in front of him (px). */
const NEARER = 36;

interface Hose {
  id: string;
  gill: { x: number; y: number };
  foe: { x: number; y: number };
  /** His middle, and the ground under him. */
  x: number;
  y: number;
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

/** Places along it looked at, a px or two apart. */
const STEPS = 160;
/** How far along the hose is clear of his head, at `x`: 1 if it never is. */
function clearsHead(at: (t: number) => Pt, x: number) {
  const gill = at(0),
    down = Math.abs(gill.x - x) > BESIDE ? FRILL : CHIN;
  for (let i = 1; i < STEPS; i++) {
    const p = at(i / STEPS);
    if (p.y - gill.y > down || Math.abs(p.x - gill.x) > SNOUT) return i / STEPS;
  }
  return 1;
}

function drawHose(fx: Fx, { held, age, gone }: Moment<Hose>) {
  const { gill, foe, color } = held,
    reach = smoothstep(0, REACHES, age),
    to = {
      x: gill.x + (foe.x - gill.x) * reach,
      y: gill.y + (foe.y - gill.y) * reach,
    },
    long = Math.hypot(to.x - gill.x, to.y - gill.y),
    /** The ground under it at `t`. */
    floor = (t: number) => held.ground + (foe.y + 11 - held.ground) * t,
    // It hangs as low as it can with its shadow still under it.
    sag =
      Math.max(
        4,
        Math.min(6 + long * 0.13, floor(0.5) - (gill.y + to.y) / 2 - CLEARS),
      ) * reach,
    time = fx.reduced ? 0 : fx.time / 1000,
    // The two ends fall away from where it parted.
    gap = fx.reduced ? 0 : PARTS * smoothstep(0, 0.6, gone),
    alpha = 1 - smoothstep(0.35, 0.95, gone),
    at = (t: number) => ({
      x: gill.x + (to.x - gill.x) * t,
      y: Math.min(
        floor(t) - 4,
        gill.y +
          (to.y - gill.y) * t +
          Math.sin(Math.PI * t) * (sag + 60 * gone * gone) +
          1.6 * Math.sin(time * 9 - t * 9) * Math.sin(Math.PI * t),
      ),
    }),
    stretch = (from: number, till: number) => {
      const n = Math.max(3, Math.round(((till - from) * long) / 5));
      return Array.from({ length: n + 1 }, (_, i) => {
        const t = from + ((till - from) * i) / n,
          torn = gap
            ? smoothstep(0, 0.14, Math.abs(t - 0.5) - gap)
            : // A round end while it is still on its way.
              reach < 1
              ? Math.sqrt(1 - Math.max(0, (t - 0.9) / 0.1) ** 2)
              : 1;
        return { ...at(t), w: thickness(t, age) * torn };
      });
    };
  shadow(fx, held, to, 0.26 * alpha * (1 - gone));
  // Out from behind his head, over whatever it reaches: toward the camera
  // it comes round in front once it is past his chin, never over his face.
  const behind = fx.stand(inBackOf(held.y)),
    past = foe.y > held.y + NEARER ? clearsHead(at, held.x) : 1,
    layerAt = (t: number) => (t < past ? behind : fx.solid),
    // What is behind runs on a little under the rest, which hides its end.
    under = Math.min(1, past + LAPS / Math.max(LAPS, long)),
    rope = (from: number, till: number) => {
      const litAs = stretch(from, till);
      if (from < past)
        waterRope(behind, stretch(from, Math.min(till, under)), color, alpha, {
          litAs,
        });
      if (till > past)
        waterRope(fx.solid, stretch(Math.max(from, past), till), color, alpha, {
          runsOn: from < past,
          litAs,
        });
    };
  if (gap) {
    rope(0, 0.5 - gap);
    rope(0.5 + gap, 1);
    SPILT.forEach(([off, r, late]) => {
      const t = 0.5 + off,
        from = gill.y + (to.y - gill.y) * t + Math.sin(Math.PI * t) * sag;
      spill(
        fx,
        { x: gill.x + (to.x - gill.x) * t, y: Math.min(from, floor(t)) },
        floor(t),
        r,
        color,
        gone * GOES - late,
      );
    });
  } else {
    rope(0, 1);
    if (reach === 1 && !gone) inside(layerAt, stretch(0, 1), color, age, time);
  }
  if (reach > 0.9) mouth(fx, to, time, alpha * (1 - gone));
}

/** One drop from the break, `t` seconds in: it falls, and splashes once. */
function spill(
  fx: Fx,
  from: { x: number; y: number },
  ground: number,
  r: number,
  color: number,
  t: number,
) {
  if (t < 0) return;
  const lands = Math.sqrt((2 * (ground - from.y)) / FALLS),
    k = (t - lands) / SPLASHES;
  if (k < 0) bead(fx.solid, from.x, from.y + (FALLS * t * t) / 2, r, color);
  else if (k < 1)
    crown(
      fx.solid,
      from.x,
      ground,
      r * (2.1 + 0.9 * k),
      r * 2.6 * smoothstep(-0.4, 0.3, k),
      color,
      1 - smoothstep(0.35, 1, k),
    );
}

/** What is in it: light broken up along its top, and air in each gulp. */
function inside(
  layerAt: (t: number) => G,
  line: readonly Stretch[],
  color: number,
  age: number,
  time: number,
) {
  const last = line.length - 1,
    spot = (t: number) => line[Math.round(Math.min(1, Math.max(0, t)) * last)];
  // Darker breaks slide along the lit band toward him.
  for (let i = 0; i < 6; i++) {
    const t = 1 - ((time * 0.55 + i / 6) % 1),
      [a, b] = [spot(t), spot(t + 0.045)],
      ends = Math.min(1, 8 * t * (1 - t));
    layerAt(t)
      .lineStyle(a.w * 0.62, mixColour(color, WATER.glass, 0.5), ends)
      .lineBetween(a.x, a.y - a.w * 0.55, b.x, b.y - b.w * 0.55);
  }
  for (let n = Math.floor(age / EVERY); n >= 0; n--) {
    const gone = (age - n * EVERY) / TRAVELS;
    if (gone > 1) break;
    const seen = Math.min(1, 6 * gone * (1 - gone));
    for (const [behind, up, r] of [
      [0, 0.15, 2.3],
      [0.03, -0.3, 1.5],
    ]) {
      const t = 1 - gone + behind,
        p = spot(t);
      bead(layerAt(t), p.x, p.y - p.w * up, r * seen, WATER.foam, seen);
    }
  }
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
  // Toward the camera it hangs from the gill on that side of his face.
  const root =
      other.y + 9 <= y + NEARER ? "nape" : other.x < x ? "gillL" : "gillR",
    gill = landmark(at, "tidefin", root) ?? { x, y: y - 14 };
  hold<Hose>(
    scene,
    `gill-siphon:${id}`,
    {
      id,
      gill,
      foe: { x: other.x, y: other.y + 9 },
      x,
      y,
      ground: y + 22,
      color,
    },
    GOES,
    drawHose,
  );
};

/** The gills open and let bubbles go as they start to draw. */
const cast: MoveFx["cast"] = (scene, _a, x, y, _angle, color, shot, at) => {
  const fx = fxFor(scene);
  shot(fx.reduced ? 200 : 420, (k) => {
    // They rise past the back of his head, never over his eyes.
    const g = fx.stand(inBackOf(at?.()?.y ?? y));
    GILLS.forEach((gill, side) => {
      const from = landmark(at, "tidefin", gill) ?? {
        x: x + (side ? 22 : -22),
        y: y - 18,
      };
      for (let i = 0; i < 2; i++) {
        const own = Math.min(1, Math.max(0, k * 1.5 - i * 0.4)),
          out = side ? 1 : -1;
        bead(
          g,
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
  hit: soaked(9),
};
