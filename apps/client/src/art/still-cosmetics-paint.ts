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
}

/** The rig's origin in the art; a rig unit is two art units (rig.ts). */
const RIG_ART = { x: 100, y: 130 },
  RIG_UNIT = 2;
/** The head top in the art, where skin effects take the head's place. */
const HEAD_TOP_ART = 55;
/**
 * The moment held (ms of the effects' clock): a scan line is below the face
 * and a pulse half open, and the glint that sweeps across the head is gone,
 * which held still would be a white star stuck on the forehead (skin-fx.ts
 * `detail`).
 */
export const STILL_AT_MS = 600;
/** What a skin sheds (snow, stars) is run this long first, in these steps,
 *  so some of it is in the air. */
const RUN_UP_S = 0.8,
  STEP_S = 0.05;

/** Graphics that draw nothing: the steps before the moment held. */
const NONE = new Proxy({}, { get: () => () => NONE }) as unknown as G;

/**
 * The part of the art the canvases cover: the stages' frame (RIG_FRAME) and
 * 8 units round it. Nothing worn reaches past the frame at that moment
 * (every skin, stage and Aura: still-cosmetics.spec.ts), whichever floor the
 * stage stands the champion on, so every screen shows the same pictures.
 */
export const STILL_BOX = { x: -28, y: -48, w: 256, h: 266 } as const;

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

/** The skin's own effects at STILL_AT_MS, standing, facing the camera. */
function paintSkin({ under, g }: Layers, { champion, skin }: StillWearer) {
  const art = wornArt(champion, skin);
  if (!art) return;
  const groundY = menuShadow(champion).cy;
  const particles: (FxParticle & { age: number })[] = [];
  const frame = (now: number, to: Layers): FxContext => ({
    ...to,
    emit: (p) => particles.push({ ...p, age: 0 }),
    chance: (rate, dt) => Math.random() < rate * dt,
    ...RIG_ART,
    headX: RIG_ART.x,
    headY: HEAD_TOP_ART,
    standing: groundY - HEAD_TOP_ART,
    sc: RIG_UNIT,
    now,
    dt: STEP_S,
    angle: Math.PI / 2,
    moving: false,
    dashing: false,
    hurt: false,
    defeated: false,
    greeting: false,
    celebrating: false,
    knockedOut: false,
    ultimate: false,
    // Low's own share: the ornaments, not the extra motes.
    ambient: false,
    mount: (_part, x, y) => ({ x, y }),
    facing: "down",
    flat: MENU_GROUND_FLAT,
    groundY,
  });
  const stage = skin?.stage ?? 1;
  for (let left = Math.round(RUN_UP_S / STEP_S); left >= 0; left--) {
    const last = left === 0;
    drawSkinFx(
      frame(STILL_AT_MS - left * STEP_S * 1000, last ? { under, g } : NOTHING),
      art,
      stage,
    );
    if (!last) for (const p of particles) stepParticle(p, STEP_S);
  }
  for (const p of particles)
    if (p.age < p.life)
      drawAnyParticle(p.behind ? under : g, p, 1 - p.age / p.life);
}
const NOTHING: Layers = { under: NONE, g: NONE };
