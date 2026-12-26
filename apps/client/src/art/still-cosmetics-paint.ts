import type Phaser from "phaser";
import type { CharacterId } from "@arena/shared";
import { auraScale } from "../aura-size";
import type { SkinLook } from "../creature-design";
import { menuShadow } from "../fighter-art";
import { MENU_GROUND_FLAT, menuFootprintScale } from "../ground";
import { drawCollectionAura } from "../skins/collection-fx";
import { canvasGraphics } from "../skins/fx-canvas";
import { wornArt } from "../skins/skin-art";
import {
  restOffFace,
  runUp,
  stillHold,
  type Chance,
} from "../skins/still-skin";
import { faceOf } from "../skins/face-guard";
import {
  drawAnyParticle,
  drawSkinFx,
  stepParticle,
  type FxContext,
  type FxParticle,
} from "../skins/skin-fx";

/**
 * What a fighter wears round it (its Aura, its skin's own effects), drawn
 * once and still, in art units, on two canvases: behind the fighter and in
 * front of it. The drawing is the game's own (collection-fx.ts, skin-fx.ts),
 * held at one moment; nothing is drawn for this alone. still-cosmetics.ts
 * turns the canvases into the pictures a stage shows at Low.
 */
type G = Phaser.GameObjects.Graphics;

/** Who wears it, and what. */
export interface StillWearer {
  champion: CharacterId;
  skin?: SkinLook | null;
  aura?: string | null;
  /** The skin's ultimate is going off (the Wardrobe's Ultimate button). */
  ultimate?: boolean;
}

/** The rig's origin in the art; a rig unit is two art units (rig.ts). */
export const RIG_ART = { x: 100, y: 130 },
  RIG_UNIT = 2;
/** The head top in the art, where skin effects take the head's place. */
export const HEAD_TOP_ART = 55;
/**
 * `to` behind a switch, off at first: the steps before the moment held draw
 * nothing. One object all through, because an effect remembers when its
 * moment began by the layer it draws on.
 */
function switched(to: G) {
  let on = false;
  const g: G = new Proxy({} as G, {
    get:
      (_t, name) =>
      (...a: unknown[]) => {
        if (on)
          (to as unknown as Record<PropertyKey, (...a: unknown[]) => void>)[
            name
          ](...a);
        return g;
      },
  });
  return { g, turnOn: () => (on = true) };
}

/**
 * The part of the art the canvases cover: the stages' frame (RIG_FRAME) and
 * 8 units round it. Nothing worn reaches past the frame at that moment
 * (every skin, stage and Aura: still-cosmetics.spec.ts), whichever floor the
 * stage stands the champion on, so every screen shows the same pictures.
 */
export const STILL_BOX = { x: -28, y: -48, w: 256, h: 266 } as const;

/** With its ultimate going off, a skin reaches further (measured over every
 *  Mythical and Legendary: -20 to 247 across, -93 to 215 down). */
const ULTIMATE_BOX = { x: -60, y: -140, w: 350, h: 400 } as const;
export const boxOf = (w: StillWearer) =>
  w.ultimate ? ULTIMATE_BOX : STILL_BOX;

/** Whether this wearer has anything to draw (else no picture is made). */
export const hasStillCosmetics = (w: StillWearer) =>
  !!w.aura || !!wornArt(w.champion, w.skin);

/**
 * Draws `wearer`'s cosmetics on `behind` and `front`, whose transforms
 * already map art units, a part at a time: the caller goes on to the next
 * when it suits (still-cosmetics.ts paints in quiet moments).
 */
export function* paintStillCosmetics(
  behind: CanvasRenderingContext2D,
  front: CanvasRenderingContext2D,
  wearer: StillWearer,
): Generator<void, void> {
  const layers = {
    under: canvasGraphics(behind) as unknown as G,
    g: canvasGraphics(front) as unknown as G,
  };
  paintAura(behind, front, layers, wearer);
  yield;
  paintSkin(layers, wearer);
}

type Layers = { under: G; g: G };

/** The Aura on the champion's own shadow, as Reduce motion's still one. */
function paintAura(
  behind: CanvasRenderingContext2D,
  front: CanvasRenderingContext2D,
  { under, g }: Layers,
  { champion, aura }: StillWearer,
) {
  if (!aura) return;
  const ground = menuShadow(champion),
    scale = auraScale(1) * menuFootprintScale(champion);
  for (const c of [behind, front]) {
    c.save();
    c.translate(ground.cx, ground.cy);
    c.scale(scale, scale);
  }
  drawCollectionAura(under, aura, 0, 0, 0, true, g, MENU_GROUND_FLAT, 0);
  for (const c of [behind, front]) c.restore();
}

/** The skin's own effects held still (still-skin.ts), facing the camera. */
function paintSkin(
  { under, g }: Layers,
  { champion, skin, ultimate }: StillWearer,
) {
  const art = wornArt(champion, skin);
  if (!art) return;
  const groundY = menuShadow(champion).cy;
  const hold = stillHold(skin?.skin, ultimate);
  const particles: (FxParticle & { age: number })[] = [];
  const layers = [switched(under), switched(g)] as const;
  const frame = (
    now: number,
    dt: number,
    chance: Chance = () => false,
  ): FxContext => ({
    under: layers[0].g,
    g: layers[1].g,
    emit: (p) => particles.push({ ...p, age: 0 }),
    chance,
    ...RIG_ART,
    headX: RIG_ART.x,
    headY: HEAD_TOP_ART,
    standing: groundY - HEAD_TOP_ART,
    sc: RIG_UNIT,
    now,
    dt,
    angle: Math.PI / 2,
    moving: false,
    dashing: false,
    hurt: false,
    defeated: false,
    greeting: false,
    celebrating: false,
    knockedOut: false,
    ultimate: hold.casts(now, dt),
    // Low's own share: the ornaments, not the extra motes.
    ambient: false,
    held: true,
    mount: (_part, x, y) => ({ x, y }),
    facing: "down",
    flat: MENU_GROUND_FLAT,
    groundY,
  });
  const stage = skin?.stage ?? 1;
  runUp((now, dt, chance) => {
    drawSkinFx(frame(now, dt, chance), art, stage);
    for (const p of particles) stepParticle(p, dt);
  }, hold.at);
  for (const layer of layers) layer.turnOn();
  const last = frame(hold.at, 0);
  drawSkinFx(last, art, stage);
  for (const p of restOffFace(particles, faceOf(last)))
    if (p.age < p.life)
      drawAnyParticle(p.behind ? under : g, p, 1 - p.age / p.life);
}
