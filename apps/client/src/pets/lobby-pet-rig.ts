/**
 * The drawing half of pets/lobby-pet.ts, loaded only once a pet shows (it
 * brings the pets' art: kept out of the startup script).
 *
 * The pet you take along, standing with your fighter in the Lobby (owner,
 * 5 Dec 2026: "pet vô lobby đứng với tướng luôn"; docs/pets.md, "In the
 * Lobby"). One small canvas inside the fighter's figure, beside it and a
 * little behind (themes/poster/lobby-pet.css places it), so a glance at the
 * Lobby says which pet comes into the match.
 *
 * It moves part by part as in the Plaza (pet-rig.ts, the parts painted once
 * per skin by pet-paint.ts): it faces straight ahead, breathes, blinks,
 * looks about, and hops or cheers when its champion
 * is tapped. It stays in one spot, its feet on the floor: pets fly only
 * on the move, and its champion stands.
 *
 * Cheap: one canvas the size of the pet, about nine images a frame, drawn
 * only while the Lobby shows (it rests under a screen, as the fighter's rig
 * does). With Reduce motion, at Low graphics, or before its parts are
 * painted, it is one still picture, drawn once; it fades in, and at Low a
 * Mythical's rises as it does.
 */
import { PET_FX_FRAME, petFrameVars } from "./pet-frame";
import type { PetSkin } from "../../../../packages/shared/src/pets";
import { lobbyPetSkin, type LobbyPetHandle } from "./lobby-pet";
import {
  PET_PAINT_RES,
  paintPet,
  paintPetParts,
  petPaintRes,
  type PetPaintRes,
  type PetPart,
  type PetParts,
} from "./pet-paint";
import { petParticleSpots, petStandX, type PetView } from "./pet-art";
import { createLobbyPetShadow } from "./lobby-pet-shadow";
import { PET_UNITS_PER_PX, PetGait, petShade, trickLift } from "./pet-gait";
import {
  drawPetGlow,
  drawPetParticles,
  paintPetFx,
  type PetFx,
} from "./pet-fx";
import { mythicSprites, type MythicSprite } from "./mythic-fx";
import { drawWithMythic, standAt } from "./mythic-fx-canvas";
import { drawStillPet } from "./mythic-still";
import { drawRigParts } from "./rig-canvas";
import {
  withEntrance,
  withEntranceTop,
  type WholePose,
} from "./mythic-entrance";
import { reducedMotion, reducedMotionQuery } from "../reduced-motion";
import { FrameCap } from "../frame-cap";
import { lowGraphics } from "../graphics-quality";
import {
  petMoves,
  trickSeconds,
  PetAnimator,
  partsInOrder,
  trickPose,
  type Mat,
  type PetBone,
  type PetTrick,
} from "./pet-rig";

/**
 * The canvas, in the art's units (its box is 100, the ground at y 92):
 * room round the pet for a hover, a hop, raised arms and every effect it
 * draws (pet-frame.ts).
 */
const FRAME = PET_FX_FRAME;
/** Where the ground is on the canvas, from its top (share of its height). */
export const LOBBY_PET_GROUND = (92 - FRAME.y) / FRAME.size;
/**
 * Never more pixels than this a side: the Lobby's pet at 2× on a 13" iPad,
 * the largest it is shown there (470 points), as sharp as its champion.
 */
const MAX_PX = 960;
/** How long it looks at you, and how long between looks (s). */
/**
 * It stays in its one spot (owner, 5 Dec 2026: "đừng cho nó chạy lung
 * tung, chỉ cần đứng 1 chỗ lâu lâu làm mấy hành động"): now and then, one
 * small trick where it stands. Never a walk, never a spin round.
 */
const TRICK_EVERY = [10, 16] as const;

let seed = 0;
let taps = 0;

/** Put a pet in `host` (the fighter's figure). */
export function mountLobbyPetNow(host: HTMLElement): LobbyPetHandle {
  let skin: PetSkin | null = null;
  let canvas: HTMLCanvasElement | null = null;
  /** Its shadow on the page, under the fighter (pets/lobby-pet-shadow.ts). */
  let shadow: ReturnType<typeof createLobbyPetShadow> | null = null;
  let g: CanvasRenderingContext2D | null = null;
  let anim: PetAnimator | null = null;
  let parts: PetParts | undefined;
  let still: HTMLCanvasElement | undefined;
  /** How it gets about: a flier hovers (pets/pet-gait.ts). */
  let gait: PetGait | null = null;
  /** Its skin's glow and particles, once painted (pets/pet-fx.ts). */
  let fx: PetFx | undefined;
  let frame = 0;
  let last = 0;
  /** Its frames held to about 60 a second on a fast screen. */
  const frames = new FrameCap();
  let clock = 0;
  let covered = false;
  let dead = false;
  let resize: ResizeObserver | undefined;
  /** Canvas pixels per art unit. */
  let k = 1;
  // The trick it is doing, if any.
  let trick: PetTrick | null = null;
  let trickT = 0;
  let trickLen = 1;
  let trickIn = 8;
  /**
   * When its entrance began (the clock), once a showing, as its parts take
   * over (pets/mythic-entrance.ts); -1 before, and for a pet without one.
   */
  let enteredAt = -1;
  const wholePose: WholePose = { lift: 0, tilt: 0, sx: 1, sy: 1 };
  const mats: Partial<Record<PetBone, Mat>> = {};
  /** A Mythical's sprites this frame (mythic-fx.ts), reused. */
  const sprites: MythicSprite[] = [];
  const order: PetPart[] = [];
  let rnd = Math.random;

  /** Part by part; with Reduce motion or at Low graphics, one picture. */
  const moving = () => !reducedMotion() && !lowGraphics();
  /** The switch or the graphics changed: shown again the new way. */
  const again = () => {
    const was = skin;
    if (!was || dead) return;
    clear();
    show(was);
  };
  reducedMotionQuery.addEventListener("change", again);
  document.addEventListener("ea-graphics-change", again);
  const size = () => {
    if (!canvas) return;
    // The size CSS gives it, read when it changes (ResizeObserver), never
    // each frame.
    const css = canvas.clientWidth;
    const px = Math.min(
      MAX_PX,
      Math.max(16, Math.round(css * (window.devicePixelRatio || 1))),
    );
    if (canvas.width !== px) canvas.width = canvas.height = px;
    k = px / FRAME.size;
    // Grown past what it was painted for (a turn of the phone, a bigger
    // window): painted again, finer; the old picture shows meanwhile.
    if (skin && wantRes() > paintedRes) paintAt(skin, wantRes());
    draw();
  };
  const between = (r: readonly [number, number]) =>
    r[0] + rnd() * (r[1] - r[0]);

  /** The picture this frame: its parts on their joints, or the still one. */
  function draw() {
    if (!g || !canvas || !skin) return;
    const c = g;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, canvas.width, canvas.height);
    c.setTransform(k, 0, 0, k, -FRAME.x * k, -FRAME.y * k);
    const live = moving();
    const entering = live && enteredAt >= 0 ? clock - enteredAt : null;
    const pose = withEntrance(
      live && trick
        ? trickPose(trick, 1 - trickT / trickLen, clock, skin.species)
        : { lift: 0, tilt: 0, sx: 1, sy: 1 },
      skin.mythic?.entrance,
      entering,
      wholePose,
    );
    // Beside its champion a walker stands on the ground; a flier
    // (Sproutling) hovers, bobbing, at a fixed height when still
    // (pet-gait.ts).
    gait?.step(false, 0, !live);
    const lift =
      trickLift(gait, pose.lift) +
      (gait ? gait.lift(clock) * PET_UNITS_PER_PX : 0);
    // (Its shadow is the page's, under the canvas: .lobby-pet-shadow.)
    const rig = live && anim ? parts?.[anim.view] : undefined;
    // Its skin's glow behind it (pets/pet-fx.ts), steady when still.
    drawPetGlow(c, skin, fx, clock, !live, lift);
    // Its shadow on the floor, smaller and fainter as it rises (a hop),
    // its shape the way it faces.
    shadow?.setShade(petShade(lift));
    shadow?.setView(rig && anim ? anim.view : "front");
    // Where it stands: its spot and facing, never its pose (its aura).
    const stand =
      rig && anim
        ? {
            ground: standAt(c, anim.face, petStandX(skin, anim.view)),
            lift,
          }
        : undefined;
    c.save();
    c.translate(50, 92 - lift);
    if (pose.tilt) c.rotate(pose.tilt);
    if (rig && anim) {
      c.scale(anim.face * pose.sx, pose.sy);
      // Where it stands, not its box's middle, on its spot (petStandX).
      c.translate(-50 - petStandX(skin, anim.view), -92);
      const m = withEntranceTop(anim.matrices(mats), skin, anim.view, entering);
      // A Mythical's aura and head sprites round its parts (mythic-fx.ts).
      const a = anim;
      mythicSprites(
        skin,
        clock,
        {
          view: a.view,
          moving: false,
          trick: live ? trick : null,
          trickP: trick ? 1 - trickT / trickLen : 0,
          entranceT: entering,
          idle: true,
          orbit: true,
        },
        sprites,
      );
      drawWithMythic(
        c,
        sprites,
        clock,
        { accTop: m.accTop, body: m.body },
        (after) =>
          drawRigParts(c, partsInOrder(rig, a, order), m, a.pose, after),
        stand,
      );
    } else if (still) {
      // Facing straight ahead, as when it moves.
      c.translate(-50, -92);
      drawStillPet(c, skin, still, "front", sprites, {
        ground: standAt(c, 1),
        lift,
      });
    }
    c.restore();
    // ...and its particles round it, in front.
    drawPetParticles(
      c,
      fx,
      clock,
      !live,
      lift,
      petParticleSpots(skin, anim?.view ?? "front", (anim?.face ?? 1) < 0),
    );
  }

  function tick(now: number) {
    frame = 0;
    if (dead || covered || !skin || !anim) return;
    // At most about 60 a second on a fast screen, as its fighter beside it
    // (frame-cap.ts): a skipped refresh costs nothing, and its time goes to
    // the next frame drawn (`last` keeps the last one drawn).
    if (!frames.draw(now)) {
      frame = requestAnimationFrame(tick);
      return;
    }
    const dt = last ? Math.min(0.1, (now - last) / 1000) : 1 / 60;
    last = now;
    clock += dt;
    if (trickT > 0) {
      trickT = Math.max(0, trickT - dt);
      if (!trickT) trick = null;
    } else if ((trickIn -= dt) <= 0) {
      trickIn = between(TRICK_EVERY);
      // Its own species' moves, and a Mythical's signature (pet-rig.ts petMoves).
      const show = petMoves(skin).show;
      trick = show[Math.floor(rnd() * show.length)]!;
      trickT = trickLen = trickSeconds(trick, skin.species);
    }
    // It faces straight ahead, at you, like its champion (owner, 5 Dec:
    // "pet sẽ nhìn hướng thẳng phía trước ... chứ ko phải 3/4"); its eyes
    // still look about.
    const view: PetView = "front";
    gait?.step(false, dt);
    const lift = trick
      ? trickPose(trick, 1 - trickT / trickLen, clock, skin.species).lift
      : 0;
    anim.step({
      dt,
      t: clock,
      speed: 0,
      flip: false,
      airborne: lift > 4 || !!gait?.airborne,
      air: gait?.air,
      trick,
      trickP: trick ? 1 - trickT / trickLen : 0,
      look: null,
      view,
    });
    draw();
    frame = requestAnimationFrame(tick);
  }
  const run = () => {
    if (frame || dead || covered || !anim || !parts || !moving()) return;
    last = 0;
    frames.reset();
    frame = requestAnimationFrame(tick);
  };
  const stop = () => {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
  };

  function clear() {
    stop();
    resize?.disconnect();
    resize = undefined;
    canvas?.remove();
    shadow?.el.remove();
    shadow = null;
    canvas = null;
    g = null;
    anim = null;
    gait = null;
    parts = undefined;
    still = undefined;
    fx = undefined;
    skin = null;
    host.classList.remove("has-pet");
  }

  function show(next: PetSkin) {
    clear();
    skin = next;
    const n = ++seed;
    let s = (n * 2654435761) >>> 0 || 1;
    rnd = () => {
      s ^= s << 13;
      s ^= s >>> 17;
      s ^= s << 5;
      return (s >>> 0) / 4294967296;
    };
    // Its first trick a while after it appears: it settles in first (and
    // the README's Lobby pictures, taken in its first seconds, show it
    // standing).
    trickIn = between([12, 16]);
    trick = null;
    trickT = 0;
    enteredAt = -1;
    anim = new PetAnimator(next, n + 101);
    gait = new PetGait(next);
    anim.reset(false, "front");
    canvas = document.createElement("canvas");
    canvas.className = "lobby-pet";
    // At Low its parts never move: a Mythical arrives as one picture
    // (themes/poster/lobby-pet.css).
    if (next.mythic && lowGraphics() && !reducedMotion())
      canvas.classList.add("arrives-light");
    petFrameVars(canvas);
    // Its shadow: the Lobby's ink, the shape every place draws
    // (pets/lobby-pet-shadow.ts).
    shadow = createLobbyPetShadow(next);
    shadow.setView("front");
    host.append(shadow.el);
    canvas.dataset.pet = next.id;
    canvas.setAttribute("aria-hidden", "true");
    g = canvas.getContext("2d");
    host.append(canvas);
    host.classList.add("has-pet");
    resize = new ResizeObserver(size);
    resize.observe(canvas);
    paintAt(next, wantRes());
  }
  /**
   * How finely to paint it: as many device pixels a unit as its canvas
   * shows (pets/pet-paint.ts petPaintRes; owner, 6 Dec: soft at 1.6 on a
   * 3× phone).
   */
  function wantRes(): PetPaintRes {
    const css = canvas?.clientWidth || 0;
    if (!css) return PET_PAINT_RES[1];
    const px = Math.min(MAX_PX, css * (window.devicePixelRatio || 1));
    return petPaintRes(px / FRAME.size);
  }
  let paintedRes: PetPaintRes = PET_PAINT_RES[0];
  /** It has a picture: it fades in, its shadow with it. */
  function fadeIn() {
    canvas?.classList.add("is-ready");
    shadow?.show();
  }
  /** Its still picture and its parts, `res` px a unit. */
  function paintAt(next: PetSkin, res: PetPaintRes) {
    paintedRes = res;
    void paintPetFx(next).then((f) => {
      if (skin !== next || !f) return;
      fx = f;
      draw();
    });
    // Facing straight ahead, as it will stand.
    void paintPet(next, "front", res).then((c) => {
      if (skin !== next || !c || paintedRes !== res) return;
      still = c;
      fadeIn();
      draw();
    });
    if (moving())
      void paintPetParts(next, res, true).then((p) => {
        if (skin !== next || !p || paintedRes !== res) return;
        parts = p;
        fadeIn();
        canvas?.classList.add("is-rigged");
        // A Mythical arrives as its parts take over (once a showing: not
        // again when painted finer).
        if (next.mythic && enteredAt < 0) enteredAt = clock;
        run();
      });
  }

  return {
    set(pet) {
      const next = lobbyPetSkin(pet);
      if (next?.id === skin?.id) return;
      if (next) show(next);
      else clear();
    },
    play(kind) {
      if (!skin || !moving()) return;
      // A tap's hop is its species' tap move, its cheer its power move: a
      // Quillpup curls up, a Shellkin tucks in (pet-rig.ts petMoves).
      const own = petMoves(skin);
      if (kind === "hop") kind = own.tap[taps++ % own.tap.length]!;
      else if (kind === "cheer") kind = own.power;
      trick = kind;
      trickT = trickLen = trickSeconds(kind, skin.species);
      trickIn = between(TRICK_EVERY);
    },
    suspend(value) {
      covered = value;
      if (value) stop();
      else run();
    },
    get shown() {
      return !!skin;
    },
    get canvas() {
      return canvas;
    },
    destroy() {
      dead = true;
      reducedMotionQuery.removeEventListener("change", again);
      document.removeEventListener("ea-graphics-change", again);
      clear();
    },
  };
}
