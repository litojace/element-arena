/**
 * The champions and pets round the App Store screenshots
 * (docs/app-store-screenshots.md), drawn the way the v8 key art draws them
 * (docs/store/creative-assets.md): the game's own art with its own 0.8 line
 * (creatureSvg, petSvgById), no sticker edge and no shadow stuck to the
 * figure. Each one acts: a pose turned round the match rig's joints
 * (store-art/pose.ts), a mood, a lean or a jump. A figure that stands on the
 * strip's floor casts its shadow on it (store-art/v8/shadows.ts); one in
 * the air casts none.
 */
import type { CharacterId } from "../../packages/shared/src/index";
import type { Mood, SkinLook } from "../../apps/client/src/creature-design";
import { petSvgById } from "../../apps/client/src/pets/pet-art";
import type { Pose } from "../store-art/pose";
import { fig, px } from "../store-art/v7/kit";
import { noGroundShadow, raised } from "../store-art/v8/perform";
import { castShadows, figureShadows, type Cast } from "../store-art/v8/shadows";
import type { Ctx } from "./compose";

/**
 * Where the strip's floor starts, as a share of the canvas height: its
 * horizon. Every figure that stands stands below it.
 */
export const floorTop = (c: Pick<Ctx, "ipad">) => (c.ipad ? 0.68 : 0.78);

/**
 * The strip's one light: high, in front and to the left of the camera, so
 * every shadow falls back across the floor and a little to the right
 * (shadows.ts leans a shadow left for a positive lean).
 */
export const LIGHT: Cast = { lean: -0.42, length: 0.22, dark: 0.42 };
/** A spotlight right overhead (the Shop's line-up): a short shadow straight back. */
export const SPOTLIT: Cast = { lean: 0, length: 0.12, dark: 0.5 };

/**
 * Arm turns that keep the paw in sight: past about 100 degrees a raised
 * arm goes behind the head (measured on renders of Voltkit, Cindrake,
 * Halcyra and Pangrove). Raised arms ride onto the shoulder (perform.ts).
 */
const up = (arm: "armL" | "armR", turn: number) =>
  raised(arm, arm === "armL" ? turn : -turn);

/** The acts, as poses round the match rig's joints (front view unless named). */
export const ACTS = {
  /** Both paws up, head back. */
  cheer: { armL: up("armL", 105), armR: up("armR", 105), head: -6 },
  /** A paw up and out, head tipped towards it. */
  wave: { armR: up("armR", 100), head: 8 },
  /** A paw straight out to our right (mirror the figure for our left). */
  point: { armR: up("armR", 88), head: 5 },
  /** Fists up, feet apart: ready for it. */
  guard: {
    armL: up("armL", 70),
    armR: up("armR", 70),
    legL: 14,
    legR: -14,
  },
  /** In profile: a fist thrown forward, the back foot pushing off. */
  punch: { armL: -70, armR: 40, legL: -25, legR: 20, head: -4 },
  /** In profile: a front kick, the tail swung for balance. */
  kick: { legL: -55, armL: -40, armR: 50, tail: 15 },
  /** Arms out wide for balance, a foot up: mid-leap. */
  leap: {
    armL: up("armL", 80),
    armR: up("armR", 95),
    legL: -22,
    legR: 18,
    head: -5,
  },
  /** Head tipped, a paw out: "huh?" */
  shrug: { armL: up("armL", 60), armR: up("armR", 60), head: 12 },
} satisfies Record<string, Pose>;

export type Actor = {
  /** Centre of its feet (or, in the air, of the floor under it), as fractions of the canvas. */
  x: number;
  y: number;
  /** Height in u. */
  h: number;
  dir?: "down" | "left" | "up";
  /** Mirror (a "left" profile then faces right). */
  flip?: boolean;
  mood?: Mood;
  pose?: Pose;
  look?: SkinLook;
  /** Lean, in degrees, round its feet. */
  rot?: number;
  /** How high off the floor, in u: in the air it casts no shadow. */
  air?: number;
  /** Its shadows, when it stands (LIGHT unless given; [] for none). */
  casts?: Cast[];
  z?: number;
};

/** A champion acting: its own art, posed, with its shadow on the floor when it stands. */
export function actor(c: Ctx, id: CharacterId, o: Actor) {
  const h = o.h * c.u;
  const x = o.x * c.width;
  const y = o.y * c.height - (o.air ?? 0) * c.u;
  const z = o.z ?? 5;
  const look = {
    x,
    y,
    h,
    dir: o.dir ?? "down",
    flip: o.flip,
    mood: o.mood ?? "happy",
    pose: o.pose ?? {},
    look: o.look,
    rot: o.rot,
    tweak: noGroundShadow,
    edge: "none" as const,
    whole: true,
    shadow: false,
  };
  const standing = !o.air;
  return (
    (standing ? figureShadows(id, look, o.casts ?? [LIGHT], z - 1) : "") +
    fig(id, { ...look, z })
  );
}

let scope = 0;
export type PetActor = {
  /** Centre of the ground under it, as fractions of the canvas. */
  x: number;
  y: number;
  /** Height of its box in u. */
  h: number;
  flip?: boolean;
  rot?: number;
  /** How high off the floor, in u; or "off" for a pet on no floor at all (peeking round the screen): neither casts a shadow. */
  air?: number | "off";
  z?: number;
};
/** A pet: its own art (petSvgById), with its shadow on the floor when it sits on it. */
export function petActor(c: Ctx, skin: string, o: PetActor) {
  const h = o.h * c.u;
  const lift = typeof o.air === "number" ? o.air * c.u : 0;
  const x = o.x * c.width;
  const y = o.y * c.height - lift;
  const z = o.z ?? 6;
  const draw = (fx: number, fy: number, zz: number) => {
    const svg = petSvgById(skin, { scope: `as${++scope}`, fx: true });
    if (!svg) throw new Error(`app store shots: no pet skin "${skin}"`);
    // The art's box is 100 x 100 with the ground at y = 92.
    return `<img src="data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}" style="position:absolute;left:${px(fx - h / 2)};top:${px(fy - h * 0.92)};width:${px(h)};height:${px(h)};transform:rotate(${o.rot ?? 0}deg)${o.flip ? " scaleX(-1)" : ""};transform-origin:50% 92%;z-index:${zz}">`;
  };
  const standing = o.air === undefined || o.air === 0;
  return (
    (standing
      ? castShadows(
          (fx, fy) => draw(fx, fy, 0),
          { x, y },
          h * 0.8,
          [LIGHT],
          z - 1,
        )
      : "") + draw(x, y, z)
  );
}
