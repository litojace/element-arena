/*
 * The Plaza: what each fighter wears, shown off. The Plaza is where players
 * meet, so the wardrobe's effects show here as in a match, the Lobby and the
 * Shop, drawn by the same code (collection-fx.ts) through the
 * plain-canvas stand-in for Phaser's Graphics (fx-canvas.ts):
 *
 * - the Aura slot: its ring on the fighter's shadow, its items circling
 *   behind the fighter on the far half and in front on the near half;
 * - a champion skin's own effects, as the match rig draws them
 *   (skin-fx.ts): Rare trails, Epic details and signatures, the Vanguard's
 *   marks, the Mythicals' Awakening;
 * - the Entrance slot when someone arrives (and the skin's own landing),
 *   the Victory slot when they score, finish a lap or dance (and the
 *   skin's own celebration).
 *
 * Sized as everywhere, from the game's one aura size (aura-size.ts),
 * against the fighter's art as the Plaza draws it. On Low graphics an aura keeps its ring and
 * items but not its rarity flourish, and Colors draw no particles; with
 * reduced motion everything holds still: a skin's effects at one moment of
 * theirs, an entrance or a victory as a still picture that fades in and out,
 * as in a match (plaza-still.ts).
 *
 * A crowd costs a phone's GPU: only you and the few nearest to you
 * (WornOptions.full) get a skin's ambient particles and play the big scenes:
 * victory finales, entrances that draw, and those a skin brings of its own
 * (own-scene.ts). Everyone keeps its ornaments (signatures, details), its
 * landing and its burst. Who is near is settled as a move begins
 * (settleNear), so no scene appears, goes or thins out as people walk by.
 */
import type Phaser from "phaser";
import {
  AURA_LIFT,
  drawCollectionAura,
  drawCollectionAuraBase,
} from "../skins/collection-fx";
import { canvasGraphics } from "../skins/fx-canvas";
import { canvasRingSink } from "../skins/ring-bake";
import { plazaHaloMask } from "./halo-mask";
import {
  drawAnyParticle,
  drawSkinFx,
  stepParticle,
  type FxContext,
  type FxParticle,
} from "../skins/skin-fx";
import {
  DRAWN_ENTRANCES,
  drawCollectionEntrance,
  drawCollectionVictory,
  entranceLift,
  victoryLift,
  playCollectionEntrance,
} from "../skins/collection-fx";
import { wornArt, type SkinArt } from "../skins/skin-art";
import { faceOf } from "../skins/face-guard";
import { headBack } from "../skins/head-seat";
import { auraScale } from "../aura-size";
import { BATTLE_GROUND_FLAT, footprintScale, groundDrop } from "../ground";
import { CHARACTERS, type CharacterId } from "@arena/shared";
import { CREATURE_VIEWBOX, type CreaturePart } from "../creature-design";
import { plazaFxAngle, type PlazaView } from "./plaza-view";
import { STILL_AT_MS, type Chance } from "../skins/still-skin";
import {
  stillPieceAlpha,
  type PieceSlot,
  type StillWearer,
} from "../skins/still-piece";
import { playedPieces } from "../skins/still-skin-piece";
import type { SceneOut } from "../skins/own-scene";
import {
  drawPlazaMoment,
  heldShed,
  ownSceneSeen,
  stillPieceOver,
  type MomentSide,
  type PlazaMoment,
} from "./plaza-still";
import { WORLD_ART } from "../../../../packages/shared/src/world-art";

type G = Phaser.GameObjects.Graphics;
type Ctx = CanvasRenderingContext2D;

/** The Plaza draws a fighter's art (its 200-unit-wide frame) 84 px wide. */
export const PLAZA_SPRITE_PX = 84;
/** A rig unit there (animation/assets.ts), half a unit of the 200 wide art. */
export const PLAZA_RIG_PX = PLAZA_SPRITE_PX / 100;
/** Where the art's frame sits on the feet: its top this many sprite widths
 *  above them, its height this many sprite widths (plaza-scene's drawSprite). */
export const PLAZA_SPRITE_TOP = 0.9;
export const PLAZA_SPRITE_TALL = 1.01;
const ART_W = Number(CREATURE_VIEWBOX.split(" ")[2]);
const ART_H = Number(CREATURE_VIEWBOX.split(" ")[3]);
/** Plaza px per art unit. */
export const PLAZA_PX_PER_ART = PLAZA_SPRITE_PX / ART_W;
/** Plaza px per aura unit: the game's one aura size (aura-size.ts), as in
 *  the menus (owner, 23 Dec 2026; it was 1.35 times that before). */
export const PLAZA_AURA_SCALE = auraScale(PLAZA_PX_PER_ART);
/**
 * The Plaza's ground is seen from above, as the court is: the battle's
 * flatness (ground.ts), shadow and aura alike.
 */
export const PLAZA_AURA_FLAT = BATTLE_GROUND_FLAT;
/** The champion a wearer's id names, if it names one. */
export const knownCharacter = (id?: string | null) =>
  id && id in CHARACTERS ? (id as CharacterId) : undefined;
/**
 * A champion's ground on the Plaza (ground.ts): how far below the feet its
 * shadow and aura sit (Plaza px), and how much wider they are than the
 * standard footprint. The Plaza's own shadow uses it too (plaza-scene.ts).
 */
export const plazaGround = (id?: string | null) => {
  const known = knownCharacter(id);
  return {
    drop: known ? groundDrop(known) * PLAZA_PX_PER_ART : 0,
    wide: known ? footprintScale(known) : 1,
  };
};
/**
 * Where a fighter's shadow is centred on the Plaza (world px): its spot,
 * lowered by its champion's drop. Its shadow, its Aura and its skin's floor
 * rings all lie here, never on the drawn body, which rises and falls with
 * each breath, step and jump (owner, 16 Dec: "aura luôn được pin down ở mặt
 * đất ngang level với shadow").
 */
export const plazaGroundY = (b: { y: number; character?: string | null }) =>
  b.y + plazaGround(b.character).drop;
/** Effects' scale (Plaza px per rig unit; a rig unit is two art units). */
export const PLAZA_RIG_SCALE = PLAZA_PX_PER_ART * 2;
/** At most this many skin, entrance and victory particles per fighter. */
export const PLAZA_SKIN_FX_CAP = 60;
/** A victory finale plays this long (as the thumbnails loop it). */
export const PLAZA_VICTORY_S = 3.6;
/** The rig's origin in the art (rig units are two art units, centred on
 *  x 100, y 130: animation/rig.ts `mount`). */
const RIG_ART = { x: 100, y: 130 };

/** Graphics that draw nothing: the half of an effect drawn at the other time. */
const NONE = new Proxy({}, { get: () => () => NONE }) as unknown as G;
const graphics = new WeakMap<Ctx, G>();
const gfx = (g: Ctx) => {
  let out = graphics.get(g);
  if (!out) {
    out = canvasGraphics(g) as unknown as G;
    graphics.set(g, out);
  }
  return out;
};

/** A fighter on the Plaza, as far as its worn effects go. */
export interface Wearer {
  x: number;
  y: number;
  z: number;
  /** Walking speed (px/s). */
  sp?: number;
  /** Velocity (px/s), facing (> 0 right), dashing, stunned. */
  vx?: number;
  vy?: number;
  face?: number;
  /** Drawn the other way round from its face this frame: a pair emote with an
   *  umbrella (plaza-arms.ts `standsTurned`), a robe that is never mirrored
   *  (plaza-one-way.ts). */
  turned?: boolean;
  dash?: number;
  stun?: number;
  /** How far the walk lifts the picture this frame (px). */
  bob?: number;
  /** How far what it wears raises it this frame (px): a winners' podium under
   *  its feet (`raisedByWorn`). */
  raised?: number;
  /** The view the fighter turns to: front, back or side (plaza-view.ts). */
  view?: PlazaView;
  /**
   * The view actually drawn this frame: the front until the turned view's
   * own picture or walking rig is ready (plaza-scene.ts `spriteOf`,
   * `gaitMove`). Effects follow this, so a halo never goes over a face
   * still shown. Falls back to `view`.
   */
  shown?: PlazaView;
  /** The champion, whose skins are its own. */
  character?: string;
  /** A champion skin. */
  skin?: { skin: string; stage?: number } | null;
  /** The Entrance and Victory slots. */
  entrance?: string | null;
  victory?: string | null;
  /** A skin's effects in play (skinFx). */
  sfx?: SkinFxState;
  /** The Aura slot. */
  aura?: string | null;
}
/** The way a body is drawn facing this frame: 1 right, -1 left (as its art). */
export const shownFace = (b: Pick<Wearer, "face" | "turned">) =>
  (b.face ?? -1) * (b.turned ? -1 : 1);
export interface WornOptions {
  /** ms */
  now: number;
  reduced: boolean;
  low: boolean;
  /** Within the crowd's budget for a skin's ambient particles (you and the
   *  nearest few). */
  full?: boolean;
}
/** Does this fighter wear anything that shows on the Plaza? */
export const wearsFx = (b: Wearer) =>
  !!b.aura ||
  !!b.entrance ||
  !!b.victory ||
  !!(b.character && wornArt(b.character, b.skin));

function aura(g: Ctx, b: Wearer, o: WornOptions, front: boolean) {
  if (!b.aura) return;
  g.save();
  // The champion's ground point and footprint, as everywhere (ground.ts).
  const ground = plazaGround(b.character);
  g.translate(b.x, plazaGroundY(b));
  g.scale(PLAZA_AURA_SCALE * ground.wide, PLAZA_AURA_SCALE * ground.wide);
  const G = gfx(g);
  const draw = o.low ? drawCollectionAuraBase : drawCollectionAura;
  // Behind: the ring and the far items; in front: the near items only.
  draw(
    front ? NONE : G,
    b.aura,
    0,
    0,
    o.now,
    o.reduced,
    front ? G : NONE,
    PLAZA_AURA_FLAT,
    AURA_LIFT,
    // Extra layers (the Founder aura's) off on Low, with the flourish.
    !o.low,
  );
  g.restore();
}
/* ---------- a champion skin's effects, entrances and victories ---------- */

type Op = [string, unknown[]];
const OPS = Symbol("ops");
/**
 * Graphics that keep their calls to draw later. The rig draws a skin's
 * effects once a frame on two layers at the same time (behind and in front
 * of the fighter); the Plaza paints in order on one canvas, so the front
 * layer's calls wait here until the sprite is down. One per fighter, for
 * good: the effects keep their moments (a landing, a celebration) keyed by
 * their front layer.
 */
function recorder(): G {
  const ops: Op[] = [];
  const rec: G = new Proxy({} as G, {
    get: (_t, k) =>
      k === OPS
        ? ops
        : (...args: unknown[]) => {
            // Point lists are copied: an effect may reuse its array.
            ops.push([
              k as string,
              args.map((a) =>
                Array.isArray(a)
                  ? a.map((q) => (q && typeof q === "object" ? { ...q } : q))
                  : a,
              ),
            ]);
            return rec;
          },
  });
  return rec;
}
/** Whether a recorder holds anything to draw. */
const recorded = (rec: G) =>
  (rec as unknown as Record<symbol, Op[]>)[OPS].length > 0;
function replay(rec: G, to: G) {
  const ops = (rec as unknown as Record<symbol, Op[]>)[OPS];
  for (const [k, args] of ops)
    (to as unknown as Record<string, (...a: unknown[]) => unknown>)[k](...args);
  ops.length = 0;
}
export interface SkinFxState {
  /** The front layer (a recorder) and the back one (drawn at once). */
  front: G;
  back: G;
  /** A back halo's layers in front and behind (recorders: halo-mask.ts). */
  haloFront: G;
  haloBack: G;
  /** Whether it drew a halo last frame. */
  halo: boolean;
  backOn: Ctx;
  particles: (FxParticle & { age: number })[];
  at: number;
  /** An entrance to play on the next frame. */
  greet: boolean;
  /** When an entrance that draws (Rainbow's arch) started (ms). */
  greetAt: number | null;
  /** When the victory started (ms), and whether its first frame is next. */
  cheerAt: number | null;
  cheerFirst: boolean;
  /** Whether its scenes play whole: one of the few near enough (settleNear). */
  near: boolean;
  /** When that was last settled for a move (ms): it holds while one plays. */
  nearAt: number;
  /** Why the skin's own scene stays out of the entrance and of the victory
   *  under way ("worn": the one picked plays), settled as each starts. */
  greetOut?: SceneOut;
  cheerOut?: SceneOut;
  /** How much of the wearer its skin's moment lets show (showWearer). */
  seen?: number;
  /** Reduce motion: the still moment showing, and who it hangs round. */
  moment?: PlazaMoment & { who?: CharacterId; wearer: StillWearer };
}
const state = (g: Ctx, b: Wearer, now: number) => {
  let s = b.sfx;
  if (!s)
    s = b.sfx = {
      front: recorder(),
      back: canvasGraphics(g) as unknown as G,
      haloFront: recorder(),
      haloBack: recorder(),
      halo: false,
      backOn: g,
      particles: [],
      at: now,
      greet: false,
      greetAt: null,
      cheerAt: null,
      cheerFirst: false,
      near: false,
      nearAt: -Infinity,
    };
  if (s.backOn !== g) {
    s.back = canvasGraphics(g) as unknown as G;
    s.backOn = g;
  }
  return s;
};
/** The state before the first frame draws it (state() fills in the rest). */
const pending = (b: Wearer) =>
  (b.sfx ??= {
    front: recorder(),
    back: undefined as unknown as G,
    haloFront: recorder(),
    haloBack: recorder(),
    halo: false,
    backOn: undefined as unknown as Ctx,
    particles: [],
    at: 0,
    greet: false,
    greetAt: null,
    cheerAt: null,
    cheerFirst: false,
    near: false,
    nearAt: -Infinity,
  });
/** Play this fighter's entrance (the Entrance slot, the skin's landing). */
export function greetWearer(b: Wearer) {
  if (b.entrance || b.skin?.skin) pending(b).greet = true;
}
/** Play this fighter's victory (the Victory slot, the skin's celebration). */
export function cheerWearer(b: Wearer, now: number) {
  if (!b.victory && !b.skin?.skin) return;
  const s = pending(b);
  s.cheerAt = now;
  s.cheerFirst = true;
}
/** Where the Plaza draws an art point of this fighter (its picture is the
 *  front art, mirrored to face right). */
function artPoint(b: Wearer, ax: number, ay: number) {
  const feet = b.y - b.z - (b.bob ?? 0) - (b.raised ?? 0);
  const k = PLAZA_SPRITE_PX / ART_W,
    ky = (PLAZA_SPRITE_PX * PLAZA_SPRITE_TALL) / ART_H;
  return {
    x: b.x + (ax - ART_W / 2) * k * (shownFace(b) > 0 ? -1 : 1),
    y: feet - PLAZA_SPRITE_PX * PLAZA_SPRITE_TOP + ay * ky,
  };
}
/** The head top in art units, where skin effects take the head's place. */
const HEAD_TOP_ART = 55;
/** How tall the wearer stands: its ground to its head top at rest, the
 *  step's bob, the jump and a podium taken back out, which artPoint adds. */
const standing = (b: Wearer) =>
  plazaGroundY(b) -
  (artPoint(b, 100, HEAD_TOP_ART).y + (b.bob ?? 0) + (b.raised ?? 0) + b.z);
/** How far the Entrance or Victory under way raises its fighter (px): what
 *  this frame's `raised` is to be, asked before anything of it is drawn. */
export function raisedByWorn(b: Wearer, now: number) {
  const s = b.sfx;
  if (!s) return 0;
  const since = (at: number) => (now - at) / 1000;
  const up = s.moment
    ? Math.max(0, ...s.moment.pieces.map((piece) => piece.lift)) *
      stillPieceAlpha(s.moment.slot, s.moment.t)
    : s.cheerAt != null
      ? s.cheerOut === "worn" && b.victory
        ? victoryLift(b.victory, since(s.cheerAt))
        : 0
      : s.greetAt != null && s.greetOut === "worn" && b.entrance
        ? entranceLift(b.entrance, since(s.greetAt))
        : 0;
  return up * PLAZA_RIG_SCALE;
}
/**
 * Settles, as an entrance or a victory starts, whether it plays whole, and
 * leaves that be until it is over: people walking by change nothing under way.
 */
function settleNear(b: Wearer, s: SkinFxState, o: WornOptions) {
  const starts = s.greet || s.cheerFirst,
    over = o.now - s.nearAt > PLAZA_VICTORY_S * 1000;
  if (starts || over) s.near = !!o.full;
  if (!starts) return;
  s.nearAt = o.now;
  const outOf = (worn?: string | null): SceneOut | undefined =>
    !s.near ? "crowd" : worn ? "worn" : undefined;
  if (s.greet) s.greetOut = outOf(b.entrance);
  if (s.cheerFirst) s.cheerOut = outOf(b.victory);
}
/** Runs a skin's effects, entrance and victory for this frame: draws the
 *  back layer, keeps the front layer's calls for skinFxFront. */
function skinFx(g: Ctx, b: Wearer, o: WornOptions) {
  const art = b.character ? wornArt(b.character, b.skin) : undefined;
  if (!art && !b.entrance && !b.victory) {
    if (b.sfx) b.sfx.particles.length = 0;
    return;
  }
  const champion = knownCharacter(b.character);
  const s = state(g, b, o.now);
  if (o.reduced) s.particles.length = 0;
  const dt = Math.min(0.05, Math.max(0, (o.now - s.at) / 1000));
  s.at = o.now;
  s.seen = 1;
  const sc = PLAZA_RIG_SCALE;
  const origin = artPoint(b, RIG_ART.x, RIG_ART.y),
    head = artPoint(b, 100, HEAD_TOP_ART),
    x = origin.x,
    // The body's origin: it rises and falls with the breath and the jump.
    y = origin.y,
    // The ground, where its shadow and Aura lie: it stays down.
    ground = plazaGroundY(b),
    // Entrances and finales take the feet as their origin, on that ground.
    floor = ground - WORLD_ART.fighterFeet * sc;
  const emit = (p: FxParticle) => {
    if (s.particles.length < PLAZA_SKIN_FX_CAP)
      s.particles.push({ ...p, age: 0 });
  };
  settleNear(b, s, o);
  const extras = s.near && !o.low;
  const luck = (rate: number, d: number) => Math.random() < rate * d;
  const moving = (b.sp ?? 0) > 10;
  const greeting = s.greet && !o.reduced;
  if (s.greet && o.reduced) s.greetAt = o.now;
  s.greet = false;
  let t = 0,
    celebrating = false;
  if (s.cheerAt != null) {
    t = (o.now - s.cheerAt) / 1000;
    celebrating = s.cheerFirst;
    s.cheerFirst = false;
    if (t > PLAZA_VICTORY_S) s.cheerAt = null;
  }
  // The view drawn, not the step's heading (plaza-view.ts).
  const angle = plazaFxAngle(b.shown ?? b.view ?? "down", shownFace(b));
  if (o.reduced)
    stepHeldMoment(
      b,
      o,
      s,
      { x, y: floor, sc },
      {
        standing: standing(b) / sc,
        headX: (head.x - x) / sc,
        angle,
      },
    );
  const drawSkin = (
    art: SkinArt,
    now: number,
    dt: number,
    emit: (p: FxParticle) => void,
    chance: Chance,
    layers: Pick<FxContext, "g" | "under" | "halo" | "haloBehind" | "rings">,
  ) =>
    drawSkinFx(
      {
        ...layers,
        emit,
        chance,
        x,
        y,
        headX: head.x,
        headY: head.y,
        // What turns behind the back clears a redesigned head, as in a match.
        headBack: champion ? headBack(champion) : 0,
        standing: standing(b),
        sc,
        hop: (b.z + (b.raised ?? 0)) / sc,
        now,
        dt,
        angle,
        moving: moving && !o.reduced,
        dashing: !!b.dash && !o.reduced,
        hurt: !!b.stun && !o.reduced,
        defeated: false,
        greeting,
        celebrating: celebrating && !o.reduced,
        sceneOut: greeting ? s.greetOut : s.cheerOut,
        knockedOut: false,
        ultimate: false,
        ambient: extras,
        held: !!o.reduced,
        stillScene: s.moment && ownSceneSeen(s.moment),
        mount: (_part: CreaturePart, ax: number, ay: number) =>
          artPoint(b, ax, ay),
        // The view the Plaza draws (plaza-view.ts): marks on the art sit
        // where that view has them; artPoint mirrors them with the sprite.
        facing: b.shown ?? b.view ?? "down",
        flat: PLAZA_AURA_FLAT,
        groundY: ground,
        showWearer: (seen) => (s.seen = seen),
      },
      art,
      b.skin?.stage ?? 1,
    );
  if (art) {
    if (o.reduced) {
      const facing = `${b.shown ?? b.view ?? "down"}${shownFace(b) > 0}`;
      const look = `${b.character}:${b.skin?.skin}:${b.skin?.stage ?? 1}`;
      s.particles = heldShed(
        `${look}:${facing}:${extras}`,
        x,
        y,
        faceOf({
          headX: head.x,
          headY: head.y,
          standing: standing(b),
          angle,
          facing: b.shown ?? b.view ?? "down",
        }),
        (now, dt, emit, chance) =>
          drawSkin(art, now, dt, emit, chance, { g: NONE, under: NONE }),
      );
    }
    drawSkin(
      art,
      o.reduced ? STILL_AT_MS : o.now,
      o.reduced ? 0 : dt,
      o.reduced ? () => {} : emit,
      luck,
      {
        g: s.front,
        under: s.back,
        // A halo's layers, recorded apart to keep them off pets (halo-mask.ts).
        halo: s.haloFront,
        haloBehind: s.haloBack,
        // A Mythical's still rings as painted pictures, at the canvas's
        // size on screen (ring-bake.ts).
        rings: canvasRingSink(g, { under: s.back, front: s.front }, o.now, {
          under: s.haloBack,
          front: s.haloFront,
        }),
      },
    );
  }
  s.halo = recorded(s.haloBack) || recorded(s.haloFront);
  if (o.reduced) heldMomentSide(g, o, s, "behindHalo");
  // Its far side and soft light, behind the fighter as the rest of `back`.
  plazaHaloMask.drawHalo(g, b, (to) => replay(s.haloBack, gfx(to)));
  if (o.reduced) {
    heldMomentSide(g, o, s, "behind");
    for (const p of s.particles)
      if (p.behind) drawAnyParticle(s.back, p, 1 - p.age / p.life);
    return;
  }
  if (greeting && b.entrance) {
    playCollectionEntrance(emit, b.entrance, x, floor, sc);
    s.greetAt = o.now;
  }
  // An entrance that draws (Rainbow's arch), behind the fighter: like a
  // finale, only for you and the nearest few.
  if (
    s.greetAt != null &&
    !(
      b.entrance &&
      s.greetOut === "worn" &&
      drawCollectionEntrance(
        s.back,
        b.entrance,
        x,
        floor,
        sc,
        (o.now - s.greetAt) / 1000,
      )
    )
  )
    s.greetAt = null;
  // A finale is the heaviest effect: twenty dancing at once halved the
  // Plaza's frame rate (a CPU-drawn canvas, 20 Nov 2026), so only you and
  // the nearest few play it; the rest keep their skin's celebration.
  if (s.cheerAt != null && b.victory && s.cheerOut === "worn")
    drawCollectionVictory(
      s.back,
      b.victory,
      x,
      floor,
      sc,
      t,
      undefined,
      false,
      false,
      champion,
    );
  for (const p of s.particles) stepParticle(p, dt);
  for (let i = s.particles.length - 1; i >= 0; i--)
    if (s.particles[i].age >= s.particles[i].life) s.particles.splice(i, 1);
  for (const p of s.particles)
    if (p.behind) drawAnyParticle(s.back, p, 1 - p.age / p.life);
}
/**
 * Reduce motion: the Entrance or Victory under way with the skin's own,
 * still, fading where they began. The heavy ones worn only for you and the
 * nearest few, as when they move.
 */
function stepHeldMoment(
  b: Wearer,
  o: WornOptions,
  s: SkinFxState,
  at: PlazaMoment["at"],
  wearer: StillWearer,
) {
  const start = s.cheerAt ?? s.greetAt,
    slot = s.cheerAt != null ? "victory" : "entrance",
    t = start == null ? 0 : (o.now - start) / 1000;
  if (start == null || stillPieceOver(slot, t)) {
    s.cheerAt = s.greetAt = null;
    s.moment = undefined;
    return;
  }
  // One that has begun plays out, though others came nearer since.
  const begun = s.moment?.slot === slot ? s.moment : undefined;
  s.moment = begun
    ? { ...begun, t }
    : {
        slot,
        pieces: momentPieces(b, slot, s.near),
        at,
        who: knownCharacter(b.character),
        wearer,
        t,
      };
}
/** Draws one side of the still moment under way, if any. */
function heldMomentSide(
  g: Ctx,
  o: WornOptions,
  { moment }: SkinFxState,
  side: MomentSide,
) {
  if (moment)
    drawPlazaMoment(g, gfx(g), moment, side, {
      flat: PLAZA_AURA_FLAT,
      plain: o.low,
      who: moment.who,
      wearer: moment.wearer,
    });
}
/** The piece worn in the slot or the skin's own scene, for one of the few
 *  `near`; and a Legendary's landing under either. */
function momentPieces(b: Wearer, slot: PieceSlot, near: boolean) {
  const id = b[slot],
    shows = near || (slot === "entrance" && !DRAWN_ENTRANCES[id ?? ""]);
  return playedPieces(slot, b.skin?.skin, shows ? id : undefined, !near);
}
function skinFxFront(g: Ctx, b: Wearer, o: WornOptions) {
  const s = b.sfx;
  if (!s) return;
  const G = gfx(g);
  plazaHaloMask.drawHalo(g, b, (to) => replay(s.haloFront, gfx(to)));
  replay(s.front, G);
  for (const p of s.particles)
    if (!p.behind) drawAnyParticle(G, p, 1 - p.age / p.life);
  if (o.reduced) heldMomentSide(g, o, s, "front");
}

/** Whether the wearer drew a halo last frame (halo-mask.ts). */
export const wearsHalo = (b: Wearer) => !!b.sfx?.halo;
/** How much of the fighter shows this frame, 0 to 1: less while its skin's
 *  entrance closes round it. Call after drawWornBehind. */
export const wearerSeen = (b: Wearer) => b.sfx?.seen ?? 1;
/** What goes behind the fighter: call before drawing its sprite. */
export function drawWornBehind(g: Ctx, b: Wearer, o: WornOptions) {
  aura(g, b, o, false);
  skinFx(g, b, o);
}
/** What comes round in front of the fighter: call after its sprite. */
export function drawWornFront(g: Ctx, b: Wearer, o: WornOptions) {
  aura(g, b, o, true);
  skinFxFront(g, b, o);
}
