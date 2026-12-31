/**
 * The Shop's pet moves part by part on its stage, as it does in the Plaza
 * (owner, 5 Dec 2026: "trong shop pet cứng đờ, tay chân body mắt mũi bộ
 * phận cơ thể ko cử động được sinh động như ở ngoài plaza"). The same rig
 * (pets/pet-rig.ts) and the same painted parts (pets/pet-paint.ts): it
 * breathes, blinks, looks about and fidgets, a flier (Sproutling) hovering
 * (pets/pet-gait.ts). Picked, it says hello once, its species' own greeting
 * (petMoves greet), and again on a tap; nothing else plays of itself
 * (owner, 7 Dec: "ko cần show tất cả hành động của pet ở trong shop/pet
 * của bạn đâu, chỉ cần 1 hành động chào của riêng từng pet lúc bấm chọn là
 * đc rồi"). It faces you: never a turn to its side.
 *
 * A canvas over the stage's svg, which keeps its glow, particles and label
 * and hides its own figure and shadow once the parts are painted (until
 * then, and if they fail, the svg's pet shows as before). Moving for as
 * long as the stage shows, by the owner's leave like the Lobby's den
 * (docs/ui-themes.md): it waits while the page is hidden or the stage is
 * gone, and doesn't run at all with Reduce motion or on Low graphics (the
 * svg's pet stands still there, as before). One rAF, a dozen pictures a
 * frame; the canvas is measured once and on a resize, never per frame.
 */
import {
  PET_SKIN_BY_ID,
  type PetSkin,
} from "../../../../packages/shared/src/pets";
import {
  paintPetParts,
  petPaintRes,
  type PetPart,
  type PetParts,
} from "../pets/pet-paint";
import { petShadowShape, petStandX, type PetView } from "../pets/pet-art";
import { mythicSprites, type MythicSprite } from "../pets/mythic-fx";
import { drawWithMythic, standAt } from "../pets/mythic-fx-canvas";
import { drawRigParts } from "../pets/rig-canvas";
import {
  ENTRANCE_SECONDS,
  auraLight,
  withEntrance,
  withEntranceTop,
  type WholePose,
} from "../pets/mythic-entrance";
import {
  petMoves,
  trickSeconds,
  PetAnimator,
  partsInOrder,
  trickPose,
  type Mat,
  type PetBone,
  type PetTrick,
} from "../pets/pet-rig";
import {
  PET_FOLLOW_SCALE,
  PetGait,
  petShade,
  trickLift,
} from "../pets/pet-gait";
import { PET_FX_FRAME, petFrameVars } from "../pets/pet-frame";
import { artTop, withinStage } from "./pet-stage-room";

/** Its shadow on the stage's ring (the canvas in the art's units). */
export function drawStageShadow(
  g: CanvasRenderingContext2D,
  skin: PetSkin,
  view: PetView,
  shade: number,
) {
  // The svg's shape (pet-art.ts): a Shellkin's its shell's on the floor.
  const { cy, rx, ry } = petShadowShape(skin, view);
  g.fillStyle = `rgba(10,12,28,${0.28 * shade})`;
  g.beginPath();
  // It stands on its own middle (petStandX): its shadow is centred under it.
  g.ellipse(50, cy, rx * shade, ry * shade, 0, 0, 7);
  g.fill();
}

/** On the stage's svg once the canvas draws its pet. */
export const RIGGED_CLASS = "is-rigged";
/** The canvas's class. */
export const RIG_CANVAS_CLASS = "pet-stage-rig";
/** Art units per Plaza px (a pet's box there is 52 px): the same hop and flight. */
const UNITS_PER_PX = 100 / (52 * PET_FOLLOW_SCALE);
/** What visual tests can have it do on the stage. */
export type StageAct =
  { kind: "trick"; trick: PetTrick } | { kind: "fly"; seconds: number };

/** Its hello on the stage: its species' own, or a Mythical's signature (pets/pet-rig.ts petMoves). */
export function stageGreeting(skin: PetSkin): PetTrick {
  return petMoves(skin).greet;
}

export interface StageEnv {
  /** The stage's live pet svg now, if any. */
  pet: () => SVGSVGElement | null;
  /** Nothing should move: Reduce motion, Low graphics. */
  still: () => boolean;
}

let seed = 0;

/**
 * The stage's rig, apart from fitting-room.ts. `onPainted`: the parts of the
 * pet now on the stage are there, or failed to paint (the svg stays).
 */
export function createPetStageRig(env: StageEnv, onPainted: () => void) {
  let svg: SVGSVGElement | null = null;
  let skin: PetSkin | null = null;
  let canvas: HTMLCanvasElement | null = null;
  let g: CanvasRenderingContext2D | null = null;
  let parts: PetParts | null = null;
  let anim: PetAnimator | null = null;
  let gait: PetGait | null = null;
  let flyT = 0;
  /** Hellos so far for this skin (tests). */
  let greets = 0;
  let trick: PetTrick | null = null;
  let trickT = 0;
  /**
   * A Mythical's entrance (pets/mythic-entrance.ts): seconds into it, or
   * null; its hello follows it.
   */
  let entering: number | null = null;
  const wholePose: WholePose = { lift: 0, tilt: 0, sx: 1, sy: 1 };
  let raf = 0;
  let last = 0;
  let px = 0;
  let pxH = 0;
  let stopped = false;
  let painting = false;
  let paintedRes = 0;
  /** The stage's top edge and the pet's drawing's, in art units (pet-stage-room.ts). */
  let stageEdge: number = PET_FX_FRAME.y;
  let top = 0;
  const mats: Partial<Record<PetBone, Mat>> = {};
  const order: PetPart[] = [];
  /** A Mythical's sprites this frame (pets/mythic-fx.ts), reused. */
  const sprites: MythicSprite[] = [];
  const sizer = new ResizeObserver(() => measure());

  function measure() {
    if (!canvas) return;
    const r = canvas.getBoundingClientRect();
    // As sharp as the screen (a 3× iPhone too: owner, 6 Dec).
    const dpr = Math.min(3, window.devicePixelRatio || 1);
    px = Math.max(1, Math.round(r.width * dpr));
    pxH = Math.max(1, Math.round(r.height * dpr));
    if (canvas.width !== px) canvas.width = px;
    if (canvas.height !== pxH) canvas.height = pxH;
    const stage = canvas.closest(".pet-stage")?.getBoundingClientRect();
    stageEdge = stage
      ? PET_FX_FRAME.y + ((stage.top - r.top) / r.width) * PET_FX_FRAME.size
      : PET_FX_FRAME.y;
  }
  function teardown() {
    cancelAnimationFrame(raf);
    raf = 0;
    painting = false;
    sizer.disconnect();
    canvas?.remove();
    svg?.classList.remove(RIGGED_CLASS);
    svg = skin = canvas = g = parts = anim = gait = null;
  }
  function play(t: PetTrick) {
    trick = t;
    trickT = trickSeconds(t, skin!.species);
  }
  function act(a: StageAct) {
    if (a.kind === "fly") flyT = a.seconds;
    else play(a.trick);
  }
  /** Its hello: once when picked, again on a tap, never over another. */
  function greet() {
    if (!skin || !parts || trick || flyT || entering !== null) return;
    greets++;
    play(stageGreeting(skin));
  }
  /**
   * A tap on its stage, or on its own tile again: hello again. (The stage's
   * pet itself lets taps through to the stage: themes/poster/pets.css.)
   */
  function onTap(e: Event) {
    const el = e.target instanceof Element ? e.target : null;
    if (!el || !svg || !skin) return;
    const tile = el.closest("[data-pet-skin]");
    const again =
      tile && !svg.contains(tile)
        ? tile.getAttribute("data-pet-skin") === skin.id
        : !el.closest("button, a, input, select") &&
          el.closest(".pet-stage") === svg.closest(".pet-stage");
    if (again) greet();
  }
  document.addEventListener("click", onTap);
  function frame(now: number) {
    raf = 0;
    if (stopped || !svg?.isConnected || !anim || !parts || !g || !canvas)
      return;
    if (document.hidden) {
      last = 0;
      raf = requestAnimationFrame(frame);
      return;
    }
    const dt = last ? Math.min(0.1, (now - last) / 1000) : 1 / 60;
    last = now;
    const t = now / 1000;
    // Its hello plays out; then it only breathes and looks about.
    flyT = Math.max(0, flyT - dt);
    if (trickT > 0) {
      trickT = Math.max(0, trickT - dt);
      if (!trickT) trick = null;
    }
    // Its entrance plays out, then its hello.
    if (entering !== null) {
      entering += dt;
      if (entering >= ENTRANCE_SECONDS) {
        entering = null;
        greet();
      }
    }
    gait!.step(flyT > 0, dt);
    const p = trick ? 1 - trickT / trickSeconds(trick, skin!.species) : 0;
    const pose = withEntrance(
      trick
        ? trickPose(trick, p, t, skin?.species)
        : { lift: 0, tilt: 0, sx: 1, sy: 1 },
      skin?.mythic?.entrance,
      entering,
      wholePose,
    );
    anim.step({
      dt,
      t,
      speed: 0,
      flip: false,
      airborne: gait!.airborne || pose.lift > 4,
      air: gait!.air,
      flight: gait!.flight,
      trick,
      trickP: p,
      look: null,
      view: "front",
    });
    draw(t, pose);
    raf = requestAnimationFrame(frame);
  }
  function draw(
    t: number,
    pose: { lift: number; tilt: number; sx: number; sy: number },
  ) {
    const rig = parts![anim!.view];
    if (!g || !canvas || !rig) return;
    // The canvas reaches past the svg's box on every side (pet-frame.ts):
    // room for a hop, a flight and every effect, never cut.
    const k = px / PET_FX_FRAME.size;
    // In art units (100 to the box, the ground at y = 92), as high as it
    // would go in the Plaza.
    const hover = gait!.lift(t) * UNITS_PER_PX;
    const up = withinStage(
      { edge: stageEdge, top, hover },
      { lift: trickLift(gait, pose.lift) * UNITS_PER_PX, sy: pose.sy },
    );
    const lift = hover + up.lift;
    const q = gait!.squash();
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, px, pxH);
    g.setTransform(k, 0, 0, k, -PET_FX_FRAME.x * k, -PET_FX_FRAME.y * k);
    // Its shadow on the ground, smaller as it rises (the svg's, moved here).
    const shade = petShade(lift);
    drawStageShadow(g, skin!, anim!.view, shade);
    // Where it stands: its spot and facing, never its pose (its aura).
    const stand = {
      ground: standAt(g, anim!.face, petStandX(skin!, anim!.view)),
      lift,
    };
    g.translate(50, 92 - lift);
    if (pose.tilt) g.rotate(pose.tilt);
    g.scale(anim!.face * pose.sx * q.sx, up.sy * q.sy);
    // Where it stands, not its box's middle, on the ring (petStandX).
    g.translate(-50 - petStandX(skin!, anim!.view), -92);
    const m = withEntranceTop(
      anim!.matrices(mats),
      skin!,
      anim!.view,
      entering,
    );
    // A Mythical's aura and head sprites round its parts (mythic-fx.ts).
    mythicSprites(
      skin!,
      t,
      {
        view: anim!.view,
        moving: false,
        trick,
        trickP: trick ? 1 - trickT / trickSeconds(trick, skin!.species) : 0,
        entranceT: entering,
        light: auraLight(entering),
        idle: true,
        orbit: true,
      },
      sprites,
    );
    drawWithMythic(
      g,
      sprites,
      t,
      { accTop: m.accTop, body: m.body },
      (after) =>
        drawRigParts(g!, partsInOrder(rig, anim!, order), m, anim!.pose, after),
      stand,
    );
  }
  // Visual tests drive and read it (development builds only).
  if (import.meta.env.DEV)
    (window as unknown as { __petStage?: unknown }).__petStage = {
      act: (a: StageAct) => act(a),
      state: () => ({
        skin: skin?.id ?? null,
        running: raf !== 0,
        air: gait?.air ?? 0,
        flight: gait?.flight ?? 0,
        /** Painted px per art unit, and the canvas's px per unit. */
        res: paintedRes,
        need: px / 100,
        view: anim?.view ?? null,
        trick,
        greets,
      }),
      /** Tapped: hello again. */
      greet: () => greet(),
    };
  return {
    /** After each render: a new skin on the stage gets its own rig. */
    sync() {
      if (stopped) return;
      const next = env.still() ? null : env.pet();
      const id = next?.getAttribute("data-pet-skin") ?? null;
      if (next && id === skin?.id && canvas) {
        // The same skin, its stage drawn again (a purchase, a timer): the
        // same pet carries on, on the new stage.
        if (next !== svg) {
          svg?.classList.remove(RIGGED_CLASS);
          svg = next;
          next.parentElement?.append(canvas);
          if (parts) next.classList.add(RIGGED_CLASS);
          measure();
        }
        if (!raf && parts) raf = requestAnimationFrame(frame);
        return;
      }
      teardown();
      const s = id ? PET_SKIN_BY_ID[id] : undefined;
      const host = next?.parentElement;
      if (!next || !s || !host) return;
      svg = next;
      skin = s;
      anim = new PetAnimator(s, ++seed);
      gait = new PetGait(s);
      greets = 0;
      flyT = trickT = 0;
      trick = null;
      entering = null;
      last = 0;
      canvas = document.createElement("canvas");
      canvas.className = RIG_CANVAS_CLASS;
      petFrameVars(canvas);
      canvas.setAttribute("aria-hidden", "true");
      host.append(canvas);
      g = canvas.getContext("2d");
      measure();
      sizer.observe(canvas);
      const mine = canvas;
      // Painted as finely as the stage shows it (pets/pet-paint.ts).
      const res = petPaintRes(px / 100);
      const shown = () => canvas === mine && !stopped;
      const takeOver = (painted: PetParts | undefined) => {
        if (!painted || !shown()) return;
        parts = painted;
        paintedRes = res;
        top = artTop(painted.front);
        anim!.reset(false, "front");
        svg!.classList.add(RIGGED_CLASS);
        // A skin picked: a Mythical arrives (its hello after), any other
        // says hello at once.
        if (s.mythic) entering = 0;
        else greet();
        raf = requestAnimationFrame(frame);
      };
      painting = true;
      void paintPetParts(s, res, true)
        .then(takeOver)
        .finally(() => {
          if (!shown()) return;
          painting = false;
          onPainted();
        });
    },
    /** The parts of the pet on the stage are being painted. */
    get painting() {
      return painting;
    },
    /** It moves now (tests). */
    get running() {
      return raf !== 0;
    },
    stop() {
      stopped = true;
      document.removeEventListener("click", onTap);
      teardown();
    },
  };
}
