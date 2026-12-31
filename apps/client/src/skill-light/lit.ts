import type Phaser from "phaser";
import type { Ability, Projectile, Zone } from "@arena/shared";
import { WORLD_ART } from "../../../../packages/shared/src/world-art";
import { smoothstep } from "../animation/fade-curves";
import { fxFor, type Fx } from "../fx-engine";
import { TAU, ease, hash, lifeOf, type FxKit, type Shot } from "../fx-kits";
import { hold } from "../ultimate-fx/held";
import type { Pt } from "../ultimate-fx/solids";
import { glint, lane, pool, rim, touchBodies, type Lamp } from "./lamp";
import { MOVE_LIGHTS, type Flash, type MoveLight } from "./move-lights";
import { lightStrength } from "./strength";
import { lightTones } from "./tones";

/**
 * Moves with their light (move-lights.ts) laid under and behind what they
 * draw. The drawings themselves know nothing of it.
 */
export function lit(kit: Required<FxKit>): Required<FxKit> {
  return {
    ...kit,
    projectile: each(kit.projectile, (draw, light) => (g, pr, now) => {
      draw(g, pr, now);
      withLamp(g.scene, light, pr.color, (lamp) =>
        flight(g.scene, lamp, light, pr),
      );
    }),
    zone: each(kit.zone, (draw, light) => (g, z, progress, now) => {
      draw(g, z, progress, now);
      withLamp(g.scene, light, z.color, (lamp) =>
        zone(g.scene, lamp, light, z, progress),
      );
    }),
    channel: each(
      kit.channel,
      (draw, light) => (g, a, x, y, way, c, now, at) => {
        draw(g, a, x, y, way, c, now, at);
        withLamp(g.scene, light, c, (lamp) =>
          channel(g.scene, lamp, light, a, { x, y }, way, at?.id ?? ""),
        );
      },
    ),
    cast: each(
      kit.cast,
      (draw, light) => (scene, a, x, y, way, c, shot, at) => {
        draw(scene, a, x, y, way, c, shot, at);
        withLamp(scene, light, c, (lamp) =>
          flash(lamp, light.cast, shot, 0, () =>
            // What runs out stays where it began; the rest goes with its caster.
            light.cast?.runs ? { x, y } : (at?.() ?? { x, y }),
          ),
        );
      },
    ),
    impact: each(kit.impact, (draw, light) => (scene, a, x, y, c, shot, at) => {
      draw(scene, a, x, y, c, shot, at);
      withLamp(scene, light, c, (lamp) =>
        flash(lamp, light.impact, shot, a.radius, () => ({ x, y })),
      );
    }),
  };
}

/** Each move that has a light, wrapped; the others as they are. */
const each = <Draw>(
  draws: Record<string, Draw>,
  wrap: (draw: Draw, light: MoveLight) => Draw,
): Record<string, Draw> =>
  Object.fromEntries(
    Object.entries(draws).map(([id, draw]) => {
      const light = MOVE_LIGHTS[id];
      return [id, light ? wrap(draw, light) : draw];
    }),
  );

/** Runs `shine` if light is asked for, and there is a scene to light. */
export function withLamp(
  scene: Phaser.Scene | undefined,
  { source }: Pick<MoveLight, "source">,
  color: number,
  shine: (lamp: Lamp) => void,
) {
  const strength = lightStrength();
  if (!strength || !scene) return;
  shine({ fx: fxFor(scene), tones: lightTones(source, color), strength });
}

/** The floor under a fighter or a shot whose middle is at `at`. */
const under = ({ x, y }: Pt): Pt => ({ x, y: y + WORLD_ART.fighterFeet });
/** Seconds a light that nothing gives any more takes to go. */
const GOES = 0.16;
/** A flame's or a current's own slow unrest, never a flicker. */
const breath = (fx: Fx, seed: number, deep = 0) =>
  fx.reduced
    ? 1
    : 1 -
      deep *
        (0.5 +
          0.3 * Math.sin(fx.time / 173 + seed) +
          0.2 * Math.sin(fx.time / 97 + seed * 2.3));

/** How long a flash takes to come up (ms): never a hard switch. */
const RISES = 90;
/** One flash's light at `k` of its life. */
function flashAt(lamp: Lamp, f: Flash, radius: number, at: Pt, k: number) {
  const { fx } = lamp,
    r = f.r ?? radius * (f.share ?? 1),
    // Up over a few frames, however short it is, then slowly out.
    light =
      f.power * smoothstep(0, Math.min(0.5, RISES / f.ms), k) * (1 - k) ** 1.3,
    out = f.runs && !fx.reduced ? 0.35 + 0.65 * ease(Math.min(1, k * 2)) : 1;
  if (light <= 0.01) return;
  pool(lamp, at, r * out, light);
  touchBodies(lamp, at, r * 1.5, light);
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
function flash(
  lamp: Lamp,
  f: Flash | undefined,
  shot: Shot,
  radius: number,
  at: () => Pt,
) {
  if (f) shot(f.ms, (k) => flashAt(lamp, f, radius, under(at()), k));
}

function flight(
  scene: Phaser.Scene,
  lamp: Lamp,
  light: MoveLight,
  pr: Projectile,
) {
  const carried = light.flight;
  if (!carried) return;
  const flown = Math.max(0, pr.ability.range - pr.remaining);
  hold(scene, `light-shot:${pr.id}`, { x: pr.x, y: pr.y }, GOES, (fx, m) => {
    const at = m.held,
      left =
        smoothstep(-0.02, 0.08, m.age) *
        (1 - m.gone) *
        breath(fx, pr.id, light.glints ? 0 : 0.2);
    pool(lamp, under(at), carried.r, carried.power * left);
    rim(lamp, at, at.y, carried.r * 0.62, carried.power * left);
    touchBodies(lamp, at, carried.r * 1.6, carried.power * left);
    if (light.glints && !m.gone)
      // Once a flight, as its face turns to the light.
      glint(lamp, at, light.glints.size, (flown - 90) / 300);
  });
}

function zone(
  scene: Phaser.Scene,
  lamp: Lamp,
  light: MoveLight,
  z: Zone,
  progress: number,
) {
  // The storm's own zone has no area: it is only its cloud.
  if (z.radius <= 0 && !light.zone) return;
  const a = z.ability,
    lived = lifeOf(z, progress) * (z.until - (z.born ?? z.until - a.duration)),
    strikes = a.tickDelay ?? 0,
    goes = Math.max(GOES, light.strike ? light.strike.ms / 1000 : 0);
  hold(scene, `light-zone:${z.id}`, lived, goes, (fx, m) => {
    const t = m.held + m.gone * goes,
      over = 1 - smoothstep(0, Math.min(1, GOES / goes), m.gone);
    if (light.zone) steady(lamp, light.zone, z, t / (strikes || 1), over, t);
    // A zone cut short before its strike never strikes.
    if (light.strike && t >= strikes && m.held >= strikes - 0.1)
      flashAt(
        lamp,
        light.strike,
        z.radius,
        z,
        Math.min(1, ((t - strikes) * 1000) / light.strike.ms),
      );
    if (light.glints && t >= strikes)
      caught(lamp, light.glints, t - strikes, z.id, over, (share, way) => ({
        x: z.x + Math.cos(way) * z.radius * share,
        y: z.y + Math.sin(way) * z.radius * share,
      }));
  });
}

/** What a zone gives all the while; `falls`, only on its way down. */
function steady(
  lamp: Lamp,
  l: NonNullable<MoveLight["zone"]>,
  z: Zone,
  down: number,
  over: number,
  t: number,
) {
  const r = l.r ?? z.radius * (l.share ?? 1),
    coming = l.falls ? Math.min(1, down) ** 2 : smoothstep(0, 0.2, t),
    // The strike takes over from it.
    struck = l.falls ? 1 - smoothstep(1, 1.25, down) : 1,
    power =
      l.power * coming * struck * over * breath(lamp.fx, z.id, l.breathes);
  if (power <= 0.01) return;
  if (l.line) {
    const [cos, sin] = [Math.cos(z.angle ?? 0), Math.sin(z.angle ?? 0)],
      end = (side: number) =>
        under({
          x: z.x + cos * z.radius * side * 0.85,
          y: z.y + sin * z.radius * side * 0.85,
        });
    lane(lamp, end(-1), end(1), r, power);
  } else pool(lamp, z, r * (l.falls ? 1.25 - 0.25 * coming : 1), power);
  touchBodies(lamp, z, r * 1.4, power);
}

/** Seconds a glint on lying ice takes to come and go. */
const GLINTS = 0.62;
/** Glints here and there on ice, one after the other, never twice in a place. */
function caught(
  lamp: Lamp,
  { count, size, from = 0, to = 1 }: NonNullable<MoveLight["glints"]>,
  t: number,
  seed: number,
  over: number,
  place: (share: number, way: number) => Pt,
) {
  if (over <= 0) return;
  const { fx, strength } = lamp,
    n = Math.max(
      1,
      Math.round(count * strength.glints * (fx.lavish ? 1 : 0.5)),
    );
  for (let i = 0; i < n; i++) {
    const run = t / GLINTS - i / n,
      turn = Math.floor(run),
      own = seed * 3.1 + i * 7.7 + (fx.reduced ? 0 : turn * 13.3);
    if (run < 0) continue;
    glint(
      lamp,
      place(from + (to - from) * hash(own), hash(own + 1) * TAU),
      size * (0.7 + 0.5 * hash(own + 2)),
      // Reduce motion: they come once, hold still, and go with the ice.
      fx.reduced ? Math.min(0.45, run) : run - turn,
      over,
    );
  }
}

function channel(
  scene: Phaser.Scene,
  lamp: Lamp,
  light: MoveLight,
  a: Ability,
  from: Pt,
  way: number,
  id: string,
) {
  const { glints } = light;
  if (!glints) return;
  const half = Math.acos(a.arc ?? 0.7) * 0.8;
  hold(scene, `light-channel:${id}`, { from, way }, GOES, (_fx, m) =>
    caught(lamp, glints, m.age, 5, 1 - m.gone, (share, turn) => {
      const off = m.held.way + (turn / TAU - 0.5) * 2 * half;
      return {
        x: m.held.from.x + Math.cos(off) * a.range * share,
        y: m.held.from.y + Math.sin(off) * a.range * share,
      };
    }),
  );
}

/** A live line of light on the floor (Lightning Rod's current), `alpha` lit. */
export function litLine(
  scene: Phaser.Scene,
  move: string,
  color: number,
  from: Pt,
  to: Pt,
  alpha: number,
) {
  const light = MOVE_LIGHTS[move];
  if (light && alpha > 0.02)
    withLamp(scene, light, color, (lamp) =>
      lane(lamp, under(from), to, 46, 0.7 * alpha * breath(lamp.fx, 3, 0.2)),
    );
}
