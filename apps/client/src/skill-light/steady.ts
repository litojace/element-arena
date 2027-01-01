import type Phaser from "phaser";
import type { Ability, Projectile, Zone } from "@arena/shared";
import { smoothstep } from "../animation/fade-curves";
import { TAU, lifeOf } from "../fx-kits";
import type { Lasting } from "../skill-fx/move";
import { hold } from "../ultimate-fx/held";
import type { Pt } from "../ultimate-fx/solids";
import { flashAt } from "./flashes";
import { caught, type Place } from "./glints";
import { breath, glint, lane, pool, rim, under, type Lamp } from "./lamp";
import type { MoveLight } from "./move-light";

/** Lights that stay while the server keeps what gives them. */

/** Seconds a light that nothing gives any more takes to go. */
const GOES = 0.16;

export function flight(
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
      power =
        carried.power *
        smoothstep(-0.02, 0.08, m.age) *
        (1 - m.gone) *
        breath(fx, pr.id, carried.glint ? 0 : 0.2);
    pool(lamp, under(at), carried.r, power);
    rim(lamp, at, at.y, carried.r * 0.62, power);
    if (carried.glint && !m.gone)
      // Once a flight, as its face turns to the light.
      glint(lamp, at, carried.glint, (flown - 90) / 300);
  });
}

export function zone(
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
  hold(scene, `light-zone:${z.id}`, lived, goes, (_fx, m) => {
    const t = m.held + m.gone * goes,
      left = 1 - smoothstep(0, Math.min(1, GOES / goes), m.gone);
    if (light.zone) fromZone(lamp, light.zone, z, t / (strikes || 1), left, t);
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
      caught(
        lamp,
        light.glints,
        t - strikes,
        z.id,
        left,
        light.glints.across ? alongFront(z) : allOver(z),
      );
  });
}
const allOver =
  (z: Zone): Place =>
  (share, way) => ({
    x: z.x + Math.cos(way) * z.radius * share,
    y: z.y + Math.sin(way) * z.radius * share,
  });
/** Anywhere on the front of a wave that rolls along its angle. */
const alongFront =
  (z: Zone): Place =>
  (share, way) => {
    const side = (way / TAU - 0.5) * 1.8 * z.radius,
      angle = z.angle ?? 0;
    return {
      x: z.x - Math.sin(angle) * side,
      y: z.y + Math.cos(angle) * side - 34 * share,
    };
  };

/** What a zone gives all the while; `falls`, only on its way down. */
function fromZone(
  lamp: Lamp,
  l: NonNullable<MoveLight["zone"]>,
  z: Zone,
  down: number,
  left: number,
  t: number,
) {
  const r = l.r ?? z.radius * (l.share ?? 1),
    coming = l.falls ? Math.min(1, down) ** 2 : smoothstep(0, 0.2, t),
    // The strike takes over from it.
    struck = l.falls ? 1 - smoothstep(1, 1.25, down) : 1,
    power =
      l.power * coming * struck * left * breath(lamp.fx, z.id, l.breathes);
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
}

export function channel(
  scene: Phaser.Scene,
  lamp: Lamp,
  light: MoveLight,
  a: Ability,
  from: Pt,
  way: number,
  id: string,
) {
  const pours = light.channel;
  if (!pours) return;
  const half = Math.acos(a.arc ?? 0.7) * 0.8;
  hold(scene, `light-channel:${id}`, { from, way }, GOES, (fx, m) => {
    const left = 1 - m.gone,
      on = (share: number, off = 0): Pt => ({
        x: m.held.from.x + Math.cos(m.held.way + off) * a.range * share,
        y: m.held.from.y + Math.sin(m.held.way + off) * a.range * share,
      }),
      { r, power, breathes, glints } = pours;
    if (r && power)
      pool(
        lamp,
        under(on(0.55)),
        r,
        power * smoothstep(0, 0.12, m.age) * left * breath(fx, 3, breathes),
      );
    if (glints)
      caught(lamp, glints, m.age, 5, left, (share, turn) =>
        on(share, (turn / TAU - 0.5) * 2 * half),
      );
  });
}

export function lasting(
  scene: Phaser.Scene,
  lamp: Lamp,
  light: MoveLight,
  { id, x, y, other, at }: Lasting,
) {
  const stays = light.lasting;
  if (!stays || (stays.on !== "caster" && !other)) return;
  // Let go, it stays with its caster, and where the other was last seen: a copy,
  // for their own place goes on with them, into stealth too.
  const held = { from: { x, y }, to: { ...(other ?? { x, y }) } };
  hold(scene, `light-lasting:${light.source}:${id}`, held, GOES, (fx, m) => {
    const from = m.gone > 0 ? (at() ?? m.held.from) : m.held.from,
      { to } = m.held,
      mid = stays.on === "double" ? to : from,
      { r = 0, power = 0, breathes, glints } = stays,
      left = 1 - m.gone,
      shines =
        power * smoothstep(0, 0.2, m.age) * left * breath(fx, 3, breathes);
    if (shines > 0.01) {
      if (stays.on === "line") lane(lamp, under(from), under(to), r, shines);
      else pool(lamp, under(mid), r, shines);
    }
    if (glints)
      caught(lamp, glints, m.age, 5, left, (share, turn) =>
        stays.on === "line"
          ? {
              x: from.x + (to.x - from.x) * share,
              y: from.y + (to.y - from.y) * share + 8,
            }
          : // Round the feet, up to the hip.
            {
              x: mid.x + Math.cos(turn) * 34 * share,
              y: mid.y + 8 + Math.sin(turn) * 14,
            },
      );
  });
}
