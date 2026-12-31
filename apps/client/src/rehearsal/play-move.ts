import {
  CHARACTERS,
  cycloneBlades,
  turretShot,
  type Ability,
  type CharacterId,
  type Projectile,
  type Zone,
} from "@arena/shared";
import { WORLD_ART } from "../../../../packages/shared/src/world-art";
import { reducedMotion } from "../app/app-state";
import { fxFor } from "../fx-engine";
import type { Drawn, Follow } from "../fx-kits";
import {
  drawChannel,
  drawProjectile,
  drawWindup,
  drawZone,
  effectKit,
  playBeam,
  playCast,
  playHit,
  playImpact,
  playRewindDive,
} from "../skill-effects";
import { drawLasting } from "../skill-fx";
import { holdLiveWire } from "../skill-fx/coilemur/live-wire";
import { holdClampFuse } from "../skill-fx/coilemur/static-clamp";
import { holdPin } from "../skill-fx/halcyra/pinning-quill";
import { holdKindled } from "../skill-fx/lumoth/kindle";
import { holdRodLine } from "../skill-fx/voltkit/rod-line";
import { mix } from "../skins/fx-timing";
import { krakenHold } from "../ultimate-fx/kraken-grasp";
import { drawLeafStorm } from "../ultimate-fx/leaf-storm";
import { drawMountain } from "../ultimate-fx/mountain-wake";
import { holdSunlink } from "../ultimate-fx/sunlink";
import type { StandInScene } from "./stand-in-scene";

/** Who casts, and whom it is cast at. */
const CASTER = "caster",
  FOE = "foe";
/** Where the two stand: as far apart as most moves reach. */
const FROM = { x: 640, y: 360 },
  TO = { x: 800, y: 420 };
const AIM = Math.atan2(TO.y - FROM.y, TO.x - FROM.x);

/** How many frames each part of a move is played in. */
const FRAMES = { windup: 4, goes: 10, lands: 6 };
/** How long what a move leaves is played for (s). */
const LANDS = 1.2;
/** The shortest and the longest its middle is played for (s). */
const GOES = { least: 0.5, most: 8 };

/** A moment of a move that is under way. */
interface Moment {
  stand: StandInScene;
  a: Ability;
  color: number;
  /** Seconds since it was cast, and how many it goes on for. */
  age: number;
  lasts: number;
  zone: Zone;
}
/**
 * What the battle draws each frame for as long as a move holds on, besides
 * its zone, its shot and its breath: by the move.
 */
export const HOLDS: Readonly<Record<string, (m: Moment) => void>> = {
  "lightning-rod": ({ stand, zone, color, age }) =>
    holdRodLine(stand.scene, {
      owner: CASTER,
      ...FROM,
      rod: zone,
      color,
      live: age > 0.4,
    }),
  kindle: ({ stand, color, age, lasts }) =>
    holdKindled(stand.scene, {
      owner: CASTER,
      ...FROM,
      color,
      left: lasts - age,
    }),
  "static-clamp": ({ stand, age, lasts }) =>
    holdClampFuse(stand.scene, { id: FOE, ...TO, left: lasts - age }),
  "live-wire": ({ stand, color, age, lasts }) =>
    holdLiveWire(stand.scene, {
      owner: CASTER,
      ...FROM,
      target: FOE,
      tx: TO.x,
      ty: TO.y,
      color,
      strain: age / lasts,
    }),
  "pinning-quill": ({ stand, color }) =>
    holdPin(stand.scene, { id: FOE, at: TO, from: TO, reach: 110, color }),
  sunlink: ({ stand }) =>
    holdSunlink(stand.scene, CASTER, { ...FROM, tx: TO.x, ty: TO.y }),
  "kraken-grasp": ({ stand, color }) =>
    krakenHold(stand.scene, { id: CASTER, from: FROM, to: TO, color }),
  "mountain-wake": ({ stand, age }) =>
    drawMountain(stand.scene, {
      id: CASTER,
      x: FROM.x,
      middle: FROM.y,
      feetY: FROM.y + WORLD_ART.fighterFeet,
      size: 1,
      age,
      standing: true,
      stood: 1,
      walking: true,
      alpha: 1,
    }),
  "leaf-storm": ({ stand, a, age, lasts }) =>
    drawLeafStorm(
      stand.scene,
      CASTER,
      FROM.x,
      FROM.y,
      cycloneBlades({ ...FROM, cyclone: { at: 0 } }, a, age),
      a,
      lasts - age,
      reducedMotion,
    ),
};

/** Every move of a champion: its basic attack, then its skills. */
export const movesOf = (champion: CharacterId): readonly Ability[] => [
  CHARACTERS[champion].basic,
  ...CHARACTERS[champion].skills,
];

/** The two as the battle would have them drawn, for effects that follow them. */
export function standFighters({ scene }: StandInScene) {
  const drawn = new Map<string, Drawn>([
    [CASTER, { ...FROM, looks: "left" }],
    [FOE, { ...TO, looks: "left" }],
  ]);
  fxFor(scene).setFighters(drawn, (id, _part, x, y) => {
    const at = drawn.get(id);
    // About where the art's own canvas (200 × 190) lies over a fighter.
    return at && { x: at.x + (x - 100) * 0.4, y: at.y + (y - 110) * 0.4 };
  });
}

/**
 * Plays one move through on the stand-in, from its wind-up to what it leaves,
 * by the very functions the battle draws it with (scene-events.ts,
 * arena-scene.ts). It rests after every frame.
 */
export function* playMove(
  stand: StandInScene,
  a: Ability,
  color: number,
): Generator<void> {
  const { scene, layer: g } = stand,
    fx = fxFor(scene),
    at = fx.follow(CASTER),
    foe = fx.follow(FOE);

  if (effectKit.windup[a.id])
    for (let i = 1; i <= FRAMES.windup; i++) {
      stand.frame((Math.max(0.2, a.cast) * 1000) / FRAMES.windup, () =>
        windUp(stand, a, color, i / FRAMES.windup, at),
      );
      yield;
    }

  const lasts = Math.min(GOES.most, Math.max(GOES.least, a.duration || 0)),
    zone = zoneOf(a, color, stand.now / 1000),
    shot = shotOf(a, color);
  for (let i = 0; i < FRAMES.goes; i++) {
    const age = (lasts * i) / FRAMES.goes;
    stand.frame((lasts * 1000) / FRAMES.goes, () => {
      if (i === 0)
        playCast(
          scene,
          a,
          FROM.x,
          FROM.y,
          AIM,
          color,
          reducedMotion,
          a.kind === "nova" ? undefined : at,
        );
      if (effectKit.projectile[shot.ability.id]) {
        // Seen for a fifth of a second of its flight, as most are.
        const flown = i * 0.02;
        drawProjectile(
          g,
          { ...shot, x: shot.x + shot.vx * flown, y: shot.y + shot.vy * flown },
          stand.now,
          reducedMotion,
        );
      }
      if (effectKit.zone[a.id]) {
        // One that walks leaves its way behind it.
        if (a.kind === "steer") zone.x = TO.x + i * a.radius * 0.6;
        // A cage closes all the way, so it breaks as it does in the fight.
        if (a.cage)
          zone.radius = mix(a.radius, a.cage.shrinkTo, i / (FRAMES.goes - 1));
        drawZone(
          g,
          zone,
          age / (a.duration || lasts),
          stand.now,
          reducedMotion,
        );
      }
      if (effectKit.channel[a.id])
        drawChannel(
          g,
          a,
          FROM.x,
          FROM.y,
          AIM,
          color,
          stand.now,
          reducedMotion,
          at,
        );
      HOLDS[a.id]?.({ stand, a, color, age, lasts, zone });
      drawLasting(scene, a, { id: CASTER, ...FROM, other: TO, color, at });
    });
    yield;
  }

  for (let i = 0; i < FRAMES.lands; i++) {
    stand.frame((LANDS * 1000) / FRAMES.lands, () => {
      if (i === 0) land(stand, a, color, at, foe);
    });
    yield;
  }
}

const windUp = (
  { layer, now }: StandInScene,
  a: Ability,
  color: number,
  k: number,
  at: Follow,
) => drawWindup(layer, a, FROM.x, FROM.y, AIM, TO.x, TO.y, color, k, now, at);

/** Everything a move can end in: its ray, its blow, and whom it hits. */
function land(
  { scene }: StandInScene,
  a: Ability,
  color: number,
  at: Follow,
  foe: Follow,
) {
  const { x, y } = TO;
  if (effectKit.beam[a.id])
    playBeam(scene, a, FROM.x, FROM.y, x, y, color, reducedMotion, at);
  if (effectKit.impact[a.id])
    playImpact(scene, a, x, y, color, reducedMotion, at);
  if (a.kind === "rewind" && !reducedMotion)
    playRewindDive(scene, FROM.x, FROM.y, x, y, color);
  playHit(scene, a.element, x, y, color, reducedMotion, a.id, foe);
}

const zoneOf = (a: Ability, color: number, born: number): Zone => ({
  id: 1,
  owner: CASTER,
  ...TO,
  radius: a.radius,
  born,
  until: born + a.duration,
  nextTick: born,
  ability: a,
  color,
  angle: AIM,
});
/** Its shot, or the one its turret fires. */
function shotOf(a: Ability, color: number): Projectile {
  const ability = a.turret ? turretShot(a) : a,
    speed = ability.speed || 600;
  return {
    id: 1,
    owner: CASTER,
    ...FROM,
    vx: Math.cos(AIM) * speed,
    vy: Math.sin(AIM) * speed,
    remaining: ability.range,
    ability,
    color,
  };
}
