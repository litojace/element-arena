import { smoothstep } from "../animation/fade-curves";
import { TAU, ease, type Shot } from "../fx-kits";
import type { Pt } from "../ultimate-fx/solids";
import { thrownOff } from "./glints";
import { lane, pool, rim, under, type Lamp } from "./lamp";
import type { Flash, MoveLight } from "./move-light";

/** How long a flash takes to come up (ms): never a hard switch. */
const RISES = 90;
/** Up over a few frames, however short it is, then slowly out. */
const swell = (ms: number, k: number) =>
  smoothstep(0, Math.min(0.5, RISES / ms), k) * (1 - k) ** 1.3;

/** How strong a flash is at `k` of its life, and how far it has run out. */
export const flashNow = (f: Flash, k: number, still: boolean) => ({
  light: f.power * swell(f.ms, k),
  out: f.runs && !still ? 0.35 + 0.65 * ease(Math.min(1, k * 2)) : 1,
});

/** One flash's light on the floor round `at`, at `k` of its life. `lies`: its
 * glints lie there too, those beyond a fighter behind them. */
export function flashAt(
  lamp: Lamp,
  f: Flash,
  radius: number,
  at: Pt,
  k: number,
  lies = false,
) {
  const r = f.r ?? radius * (f.share ?? 1),
    { light, out } = flashNow(f, k, lamp.fx.reduced);
  if (f.glints)
    thrownOff(
      lamp,
      f.glints,
      k,
      at.x + at.y,
      (share, way) => ({
        // Within what shows of its pool.
        x: at.x + Math.cos(way) * r * 0.6 * share,
        y: at.y + Math.sin(way) * r * 0.5 * share,
      }),
      lies,
    );
  if (light <= 0.01) return;
  pool(lamp, at, r * out, light);
  if (f.tall)
    rim(
      lamp,
      { x: at.x, y: at.y - f.tall / 2 },
      at.y,
      f.tall * 0.42,
      light,
      1.6,
    );
}
/** A cast's or a hit's, `way` along its aim. A cast's glints lie round its
 * caster (`lies`): none is ever over the back of their head. */
export function flash(
  lamp: Lamp,
  f: Flash | undefined,
  shot: Shot,
  radius: number,
  way: number,
  at: () => Pt,
  lies = false,
) {
  if (!f) return;
  const { ahead = 0 } = f,
    [on, over] = [Math.cos(way) * ahead, Math.sin(way) * ahead];
  // Glints lie where they are thrown off, though the caster runs on.
  const first = f.glints && !f.ahead ? at() : undefined;
  shot(f.ms, (k) => {
    const { x, y } = first ?? at();
    flashAt(lamp, f, radius, under({ x: x + on, y: y + over }), k, lies);
  });
}

/** Along a beam, and stronger where it ends. */
export function beamFlash(
  lamp: Lamp,
  f: MoveLight["beam"],
  shot: Shot,
  from: Pt,
  to: Pt,
) {
  if (!f) return;
  const [a, b] = [under(from), under(to)];
  shot(f.ms, (k) => {
    const light = f.power * swell(f.ms, k);
    if (light > 0.01) {
      lane(lamp, a, b, f.r, light);
      pool(lamp, b, f.r * 1.3, light * 0.7);
    }
    if (f.glints)
      thrownOff(lamp, f.glints, k, from.x + to.y, (share, way) => ({
        x: from.x + (to.x - from.x) * (way / TAU),
        y: from.y + (to.y - from.y) * (way / TAU) - 10 + (share - 0.5) * 14,
      }));
  });
}
