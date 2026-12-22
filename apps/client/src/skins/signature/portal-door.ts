import { smoothstep } from "../../animation/fade-curves";
import { BATTLE_GROUND_FLAT } from "../../ground";
import { easeOut, hash, mix, span } from "../fx-timing";
import type { DrawnEntrance } from "../raid-entrance-fx";
import {
  cutStar,
  limb,
  softPool,
  stageAt,
  TAU,
  type G,
  type Pt,
  type Stage,
} from "./shapes";

/**
 * Portal: an upright oval door screws open behind the fighter, a rim of
 * licking light round a dark blue depth with a spiral turning in it; its
 * light falls through onto the floor. It screws shut to a point.
 *
 * Seconds: a slit at 0.05, open at 0.45, turning until 1.75, shut at 2.2.
 */
const LENGTH = 2.4;

const RIM = { ink: 0x2a1259, base: 0x8d4dff, lit: 0xd9c0ff, teal: 0x35e0d0 };
const DEEP = { rim: 0x3a2aa8, mid: 0x1c1a6e, core: 0x0b0d3a };
/**
 * The door: its middle and half its width and height. It stands to one side,
 * so the depth shows past the fighter who has just stepped out of it.
 */
const DOOR = { x: 40, y: -66, rx: 52, ry: 66 };

/** How wide and tall it stands open (0 to 1 each), and its twist. */
function openAt(t: number) {
  const shut = smoothstep(1.75, 2.2, t),
    tall = easeOut(span(t, 0.02, 0.3)) * (1 - shut ** 1.6),
    wide = easeOut(span(t, 0.12, 0.45)) * (1 - shut);
  return { tall, wide, twist: t * 2.6 - 1.6 * (1 - wide) + shut * 3 };
}
type Open = ReturnType<typeof openAt>;

/** A point of the door at `r` of the way out, `a` round it. */
const doorAt = (s: Stage, o: Open, a: number, r: number): Pt =>
  s.at({
    x: DOOR.x + Math.cos(a) * DOOR.rx * o.wide * r,
    y: DOOR.y + Math.sin(a) * DOOR.ry * o.tall * r,
  });

function depth(g: G, s: Stage, o: Open, plain: boolean) {
  const oval = (r: number, n = plain ? 20 : 34) =>
    Array.from({ length: n }, (_, i) => doorAt(s, o, (i / n) * TAU, r));
  g.fillStyle(DEEP.rim).fillPoints(oval(1), true);
  g.fillStyle(DEEP.mid).fillPoints(oval(0.8), true);
  // Spiral arms, each a blade that narrows into the middle.
  const arms = plain ? 3 : 5;
  for (let i = 0; i < arms; i++) {
    const n = plain ? 7 : 12,
      edge = (lead: number) =>
        Array.from({ length: n + 1 }, (_, j) => {
          const r = mix(0.12, 0.99, j / n);
          return doorAt(
            s,
            o,
            (i / arms) * TAU + o.twist - 2.7 * Math.sqrt(r) + lead * r,
            r,
          );
        });
    g.fillStyle(i % 2 ? RIM.teal : RIM.base, 0.72).fillPoints(
      [...edge(0), ...edge(0.5).reverse()],
      true,
    );
    if (!plain)
      g.fillStyle(RIM.lit, 0.6).fillPoints(
        [...edge(0.38), ...edge(0.5).reverse()],
        true,
      );
  }
  g.fillStyle(DEEP.core).fillPoints(oval(0.3), true);
}

/** The rim: tongues of flame that lean the way the door turns. */
function rim(g: G, s: Stage, o: Open, t: number, plain: boolean) {
  const tongues = plain ? 10 : 13,
    step = TAU / tongues,
    per = plain ? 4 : 7,
    /** A band from `inner` out to flames `lick` high, each in its own time. */
    band = (inner: number, out: number, lick: number) => {
      const edge: Pt[] = [];
      for (let i = 0; i < tongues; i++) {
        const high =
          lick * (0.55 + 0.45 * Math.sin(t * 7 + i * 2.4 + Math.sin(i * 5)));
        for (let j = 0; j < per; j++) {
          // Up slowly along its back, round its curling tip, down steeply.
          const k = j / per,
            lean = k + 0.34 * k * (1 - k) * 4 * (high / lick);
          edge.push(
            doorAt(
              s,
              o,
              o.twist * 0.35 + (i + lean) * step,
              out + high * Math.sin(Math.PI * k) ** 1.5,
            ),
          );
        }
      }
      const n = plain ? 22 : 36,
        hole = Array.from({ length: n + 1 }, (_, i) =>
          doorAt(s, o, o.twist * 0.35 - (i / n) * TAU, inner),
        );
      return [...edge, edge[0], ...hole];
    };
  g.fillStyle(RIM.ink).fillPoints(band(0.9, 1.07, 0.27), true);
  g.fillStyle(RIM.base).fillPoints(band(0.93, 1.03, 0.22), true);
  g.fillStyle(RIM.teal).fillPoints(band(0.94, 1.0, 0.1), true);
  if (!plain) g.fillStyle(0xf2ecff).fillPoints(band(0.94, 0.965, 0.03), true);
}

/** Its light on the floor: a doorway's shape, longer toward us. */
function doorLight(g: G, s: Stage, o: Open, flat: number, plain: boolean) {
  const a = o.wide * o.tall;
  softPool(
    g,
    s,
    { x: 14, y: 6, w: 180 * o.wide, flat },
    RIM.teal,
    0.75 * a,
    plain ? 4 : 8,
  );
  softPool(
    g,
    s,
    { x: 26, y: 2, w: 116 * o.wide, flat: flat * 0.8 },
    0xe8dcff,
    0.6 * a,
    plain ? 3 : 6,
  );
}

/** Drops of light thrown off the rim, round the way it turns. */
function sparks(g: G, s: Stage, o: Open, t: number, plain: boolean) {
  for (let i = 0; i < (plain ? 5 : 12); i++) {
    const k = (t * 1.5 + hash(i)) % 1,
      a = i * 2.4 + t * 1.1,
      r = 1.06 + 0.24 * easeOut(k),
      shine = Math.sin(Math.PI * k) * o.wide * o.tall;
    if (shine < 0.05) continue;
    const line = [0, 0.5, 1].map((f) =>
      doorAt(s, o, a - 0.2 * f * (1 - k * 0.5), r - 0.05 * f),
    );
    const w = 2.3 * shine * s.u;
    g.fillStyle(RIM.ink, 0.8 * shine).fillPoints(
      limb(line, (f) => w * 1.7 * (1 - f * 0.9), 4),
      true,
    );
    g.fillStyle(i % 3 ? RIM.teal : RIM.lit, shine).fillPoints(
      limb(line, (f) => w * (1 - f), 4),
      true,
    );
  }
}

export const PORTAL_DOOR: DrawnEntrance = {
  length: LENGTH,
  still: 0.75,
  reach: { w: 230, h: 200, feet: 0.685 },
  draw(
    under,
    x,
    y,
    sc,
    t,
    _front = under,
    flat = BATTLE_GROUND_FLAT,
    plain = false,
  ) {
    if (t <= 0 || t >= LENGTH) return;
    const s = stageAt(x, y, sc),
      o = openAt(t);
    if (o.tall > 0.02 && o.wide > 0.005) {
      doorLight(under, s, o, flat, plain);
      if (o.wide > 0.04) {
        depth(under, s, o, plain);
        rim(under, s, o, t, plain);
        sparks(under, s, o, t, plain);
      }
    }
    // The slit it opens from, the point it shuts to.
    for (const [from, to, r] of [
      [0, 0.3, 46],
      [2.02, 2.38, 22],
    ]) {
      const k = Math.sin(Math.PI * span(t, from, to)),
        p = s.at({ x: DOOR.x, y: DOOR.y });
      if (k > 0.02)
        cutStar(
          under,
          p.x,
          p.y,
          r * k * s.u,
          { ink: RIM.base, lit: 0xffffff, shade: RIM.lit },
          Math.min(1, k * 1.6),
        );
    }
  },
};
