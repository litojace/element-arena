/** The acts in a page: where the body takes its tail's root, frame by frame, for
 *  the soft chain, and the film's own picture of them with the tail it gave. */
import { castOf, drawFigure } from "../engine/figure";
import type { FigurePose } from "../engine/figures";
import { loadFonts, type FontUrls } from "../engine/fonts";
import { GROUND } from "../engine/legs";
import { newCanvas } from "../engine/paint";
import type { Placed } from "../engine/stage";
import { BODY_ART_IN_RIG, createStudio, RIG_TALL } from "../engine/studio";
import type { TailPose } from "../engine/tail-chain";
import { tailSeen } from "../engine/tail-faults";
import { lateTail, movedTail, swung, tailThrough } from "../engine/tail-moves";
import { createTails, tailSide } from "../engine/tails";
import { paintArms } from "../props/arms";
import { ACTS, type Act } from "./acts";
import { facesFor } from "./bodies";
import { breathing } from "./holds";
import { drawSoftCoil, NO_TAIL } from "./coil";

export const FPS = 30;
/** One frame for the soft chain, in the body's art units: x the way the tail
 *  goes, `up` over the ground. */
export interface Rooted {
  x: number;
  up: number;
  told: number[];
  hangs?: number;
  fire?: number;
}
const VIEW = { w: 1280, h: 470, floor: 400, rig: 3.7 } as const;
/** Its tail isn't one of the engine's: it is drawn on a line (coil.ts). */
const COILED = "coilemur";
const round = (it: number) => Math.round(it * 1000) / 1000;

/** What stands up from the level ground. */
function drawFloor(c: CanvasRenderingContext2D, { floor }: Act) {
  if (!floor) return;
  c.beginPath();
  for (const [x, up] of floor)
    c.lineTo(VIEW.w / 2 + x * VIEW.rig, VIEW.floor - up * VIEW.rig);
  c.closePath();
  c.fillStyle = "#7f8f94";
  c.fill();
}

export async function openActs(fonts: FontUrls) {
  await loadFonts(fonts);
  const CAST = ["pyranda", "voltkit", "cindrake"] as const,
    EVERYONE = [...CAST, COILED],
    studio = await createStudio(EVERYONE, facesFor(EVERYONE)),
    arms = await paintArms(),
    tails = await createTails(CAST),
    { c, canvas, figures } = studio;
  studio.tails = tails;
  const placedAt = ({ who, body }: Act, t: number, tail: TailPose): Placed => {
    const { x, up = 0, limbs } = body(t);
    return {
      ...{ id: who, tall: RIG_TALL * VIEW.rig, rise: up, ...limbs },
      ...(who !== COILED && { tail }),
      x: VIEW.w / 2 + x * VIEW.rig,
      y: VIEW.floor - (GROUND + up) * VIEW.rig,
      shadow: true,
    };
  };
  const poseAt = (act: Act, t: number): FigurePose => {
    const { mood = "normal", act: moves = () => {} } = act.body(t);
    return {
      ...{ facing: act.facing, mood, mouth: "own", act: moves },
      ...(act.who === COILED && { only: NO_TAIL }),
    };
  };
  /** Its figure as it is at `t`, on the studio's own canvas. */
  function stand(act: Act, t: number, tail: TailPose) {
    const p = placedAt(act, t, tail);
    figures.draw(
      t,
      castOf({ placedAt: () => [p], poseAt: () => poseAt(act, t) }).poseAt.bind(
        null,
        t,
      ),
    );
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, canvas.width, canvas.height);
    tails.drawn.length = 0;
    const coils = () => p.id === COILED && drawSoftCoil(studio, p, tail);
    // (From behind, a tail is what is nearest.)
    if (act.facing !== "up") coils();
    drawFigure(studio, arms, p);
    if (act.facing === "up") coils();
    return p;
  }
  /** Where its tail starts, in rig units from its foot. */
  function rootOf(p: Placed, pose: TailPose) {
    if (p.id === COILED) return studio.figures.joint(p.id, "tail");
    const tip = tails.tipOf(studio, p, pose),
      chain = tails.drawn[0].chain.at(-1)!,
      side = tailSide(figures.facing(p.id));
    return {
      x: tip.x - chain.x * side * BODY_ART_IN_RIG,
      y: tip.y - chain.y * BODY_ART_IN_RIG,
    };
  }
  const frames = (act: Act) =>
    Array.from(
      { length: Math.round(act.seconds * FPS) + 1 },
      (_, i) => i / FPS,
    );
  /** How its owner holds it: its pose, its slow sway, and what its tip does. */
  function wantedAt({ wants, breath, sways, plays }: Act, t: number): TailPose {
    const pose = swung(tailThrough(wants, t), plays?.(t) ?? 0),
      far = sways?.(t) ?? 1,
      last = pose.bends.length - 1;
    return {
      ...pose,
      bends: pose.bends.map(
        (it, i) => it + far * breathing(breath, t, i / last),
      ),
    };
  }
  /** As episode 2 does it. */
  const before = ({ before: { moves, sway }, body }: Act, t: number) =>
    movedTail(moves, t, {
      sway,
      stands: (then) => ({
        x: body(then).x * VIEW.rig,
        y: -(body(then).up ?? 0) * VIEW.rig,
      }),
    });
  return {
    names: Object.keys(ACTS),
    /** What the soft chain has to know of an act. */
    track(name: string) {
      const act = ACTS[name],
        side = tailSide(act.facing);
      const roots = frames(act).map((t): Rooted => {
        // (Its owner moves it from the root out, the tip a moment late; its own
        //  weight makes it later still.)
        const pose = lateTail((then) => wantedAt(act, then), t),
          root = rootOf(stand(act, t, pose), pose),
          { x, up = 0 } = act.body(t);
        return {
          x: round(((x + root.x) * side) / BODY_ART_IN_RIG),
          up: round((GROUND + up - root.y) / BODY_ART_IN_RIG),
          told: pose.bends.map(round),
          ...(act.hangs && { hangs: round(act.hangs(t)) }),
          ...(act.fire && { fire: round(act.fire(t)) }),
        };
      });
      const floor = act.floor?.map(([x, up]) => [
        round((x * side) / BODY_ART_IN_RIG),
        round(up / BODY_ART_IN_RIG),
      ]);
      return { drawn: `${act.who} ${act.facing}`, roots, floor };
    },
    /** One frame: above with the soft tail, below as episode 2 does it. */
    picture(name: string, t: number, soft: TailPose) {
      const act = ACTS[name],
        sheet = newCanvas(VIEW.w, 2 * VIEW.h),
        to = sheet.c,
        faults: string[] = [];
      [soft, before(act, t)].forEach((tail, row) => {
        to.save();
        to.translate(0, row * VIEW.h);
        to.beginPath();
        to.rect(0, 0, VIEW.w, VIEW.h);
        to.clip();
        to.fillStyle = "#c9d6dc";
        to.fillRect(0, 0, VIEW.w, VIEW.floor);
        to.fillStyle = "#9fb0b6";
        to.fillRect(0, VIEW.floor, VIEW.w, VIEW.h);
        drawFloor(to, act);
        stand(act, t, tail);
        to.drawImage(canvas, 0, 0);
        to.fillStyle = "#20303a";
        to.font = "22px Archivo";
        to.fillText(
          `${name}: ${row ? "episode 2's way (movedTail)" : "soft chain"}  ${t.toFixed(2)} s`,
          14,
          30,
        );
        to.restore();
        if (!row)
          for (const seen of tails.drawn) faults.push(...tailSeen(seen).faults);
      });
      return { picture: sheet.canvas.toDataURL("image/jpeg", 0.92), faults };
    },
  };
}
