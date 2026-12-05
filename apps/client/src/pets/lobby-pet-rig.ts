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
 * painted, it is one still picture, drawn once.
 */
import type { PetSkin } from "../../../../packages/shared/src/pets";
import { lobbyPetSkin, type LobbyPetHandle } from "./lobby-pet";
import {
  paintPet,
  paintPetParts,
  type PetPart,
  type PetParts,
} from "./pet-paint";
import type { PetView } from "./pet-art";
import { reducedMotion, reducedMotionQuery } from "../reduced-motion";
import { lowGraphics } from "../graphics-quality";
import {
  PET_TRICK_SECONDS,
  PetAnimator,
  partsInOrder,
  trickPose,
  type Mat,
  type PetBone,
  type PetTrick,
} from "./pet-rig";

/**
 * The canvas, in the art's units (its box is 100, the ground at y 92):
 * room round the pet for a hover, a hop and raised arms.
 */
const FRAME = { x: -15, y: -30, size: 130 } as const;
/** Where the ground is on the canvas, from its top (share of its height). */
export const LOBBY_PET_GROUND = (92 - FRAME.y) / FRAME.size;
/** Never more pixels than this a side (a desktop at 2×: still sharp enough). */
const MAX_PX = 480;
/** How long it looks at you, and how long between looks (s). */
/**
 * It stays in its one spot (owner, 5 Dec 2026: "đừng cho nó chạy lung
 * tung, chỉ cần đứng 1 chỗ lâu lâu làm mấy hành động"): now and then, one
 * small trick where it stands. Never a walk, never a spin round.
 */
const IDLE_TRICKS: readonly PetTrick[] = ["hop", "giggle", "love", "cheer"];
const TRICK_EVERY = [10, 16] as const;

let seed = 0;

/** Put a pet in `host` (the fighter's figure). */
export function mountLobbyPetNow(host: HTMLElement): LobbyPetHandle {
  let skin: PetSkin | null = null;
  let canvas: HTMLCanvasElement | null = null;
  let g: CanvasRenderingContext2D | null = null;
  let anim: PetAnimator | null = null;
  let parts: PetParts | undefined;
  let still: HTMLCanvasElement | undefined;
  let frame = 0;
  let last = 0;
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
  const mats: Partial<Record<PetBone, Mat>> = {};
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
    const pose =
      live && trick
        ? trickPose(trick, 1 - trickT / trickLen, clock)
        : { lift: 0, tilt: 0, sx: 1, sy: 1 };
    // Standing beside its champion, every pet is on the ground, whatever
    // its skin's motion: pets fly only on the move (pet-gait.ts, the
    // Plaza and matches), and land when their champion stands.
    const lift = pose.lift;
    // Its shadow: the same kind as its champion's (owner, 5 Dec, the
    // Lobby's fighter shadow in themes/poster/lobby.css): one soft dark
    // ellipse, 5 wide to 1 tall, under its feet on the floor, black at half
    // strength in the middle, a quarter at 60% of the way out, nothing at
    // the edge; no ring, no rim. Sized to the pet (a Shellkin's shell is
    // wider); fainter as it rises in a hop.
    const shade = Math.max(0.45, 1 - lift / 40);
    const rx = (skin.species === "shellkin" ? 34 : 26) * shade;
    c.save();
    c.translate(50, 92);
    c.scale(1, 0.2);
    const fall = c.createRadialGradient(0, 0, 0, 0, 0, rx);
    fall.addColorStop(0, `rgba(0,0,0,${0.5 * shade})`);
    fall.addColorStop(0.6, `rgba(0,0,0,${0.24 * shade})`);
    fall.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = fall;
    c.beginPath();
    c.arc(0, 0, rx, 0, Math.PI * 2);
    c.fill();
    c.restore();
    const rig = live && anim ? parts?.[anim.view] : undefined;
    c.translate(50, 92 - lift);
    if (pose.tilt) c.rotate(pose.tilt);
    if (rig && anim) {
      c.scale(anim.face * pose.sx, pose.sy);
      c.translate(-50, -92);
      const m = anim.matrices(mats);
      for (const p of partsInOrder(rig, anim, order)) {
        const t = m[p.layer];
        if (t) {
          c.save();
          c.transform(t[0], t[1], t[2], t[3], t[4], t[5]);
          c.drawImage(p.image, p.x, p.y, p.w, p.h);
          c.restore();
        } else c.drawImage(p.image, p.x, p.y, p.w, p.h);
      }
    } else if (still) {
      // Facing straight ahead, as when it moves.
      c.drawImage(still, -50, -92, 100, 100);
    }
  }

  function tick(now: number) {
    frame = 0;
    if (dead || covered || !skin || !anim) return;
    const dt = last ? Math.min(0.1, (now - last) / 1000) : 1 / 60;
    last = now;
    clock += dt;
    if (trickT > 0) {
      trickT = Math.max(0, trickT - dt);
      if (!trickT) trick = null;
    } else if ((trickIn -= dt) <= 0) {
      trickIn = between(TRICK_EVERY);
      trick = IDLE_TRICKS[Math.floor(rnd() * IDLE_TRICKS.length)]!;
      trickT = trickLen = PET_TRICK_SECONDS[trick];
    }
    // It faces straight ahead, at you, like its champion (owner, 5 Dec:
    // "pet sẽ nhìn hướng thẳng phía trước ... chứ ko phải 3/4"); its eyes
    // still look about.
    const view: PetView = "front";
    const lift = trick
      ? trickPose(trick, 1 - trickT / trickLen, clock).lift
      : 0;
    anim.step({
      dt,
      t: clock,
      speed: 0,
      flip: false,
      airborne: lift > 4,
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
    canvas = null;
    g = null;
    anim = null;
    parts = undefined;
    still = undefined;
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
    trickIn = between([6, 10]);
    trick = null;
    trickT = 0;
    anim = new PetAnimator(next, n + 101);
    anim.reset(false, "front");
    canvas = document.createElement("canvas");
    canvas.className = "lobby-pet";
    canvas.dataset.pet = next.id;
    canvas.setAttribute("aria-hidden", "true");
    g = canvas.getContext("2d");
    host.append(canvas);
    host.classList.add("has-pet");
    resize = new ResizeObserver(size);
    resize.observe(canvas);
    // Facing straight ahead, as it will stand.
    void paintPet(next, "front").then((c) => {
      if (skin !== next || !c) return;
      still = c;
      canvas?.classList.add("is-ready");
      draw();
    });
    if (moving())
      void paintPetParts(next).then((p) => {
        if (skin !== next || !p) return;
        parts = p;
        canvas?.classList.add("is-ready", "is-rigged");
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
      trick = kind;
      trickT = trickLen = PET_TRICK_SECONDS[kind];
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
