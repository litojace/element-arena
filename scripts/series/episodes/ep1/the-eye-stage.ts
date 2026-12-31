/** The camera backs away through the trees, and who looks down from them. */
import { CAMPS_VIEW } from "./box-views";
import { movedTail, tailBetween } from "../../engine/tail-moves";
import { THE_EYE_TAILS } from "./tails";
import { alive, blinks, seated } from "../../engine/acting";
import { ALL_PARTS } from "../../engine/parts-shown";
import { playedBy, type Acting } from "../../engine/played-by";
import type { MoveStage } from "../../../../apps/client/src/animation/champion-moves";
import type { SceneScript } from "../../engine/scene";
import type { SceneFilm, ScenePicture } from "../../engine/stage";
import { bump, ease, mix } from "../../engine/time";
import { drawBranch, paintNearPines, type Lean } from "../../places/near-pines";
import { openWoods } from "../../places/woods";
import { drawWatcher, type Look, type Smear } from "../../props/ink-eye";
import { drawCloudShade } from "../../props/cloud-shade";
import { MORNING, morningCast, morningThings, SUNK } from "./morning";
import { stumpBy } from "./road-things";
import { NINE } from "./nine";
import { GOGGLES_TURNED, STILL, voltkitsTail } from "./nine-stage";
import { EYE } from "./the-eye";
import { CAMP, CAMPS_PLACE } from "./the-road";

/** The boughs sway; then, from one frame to the next, none does. */
const leanAt =
  (t: number): Lean =>
  (seed) => {
    const wind = Math.min(t, EYE.still);
    return (
      0.075 * Math.sin(wind * 2.1 + seed * 1.7) +
      0.03 * Math.sin(wind * 3.7 + seed)
    );
  };

/** The watcher, up on the branch, in frame pixels. */
const SMEAR: Smear = {
  x: 690,
  y: 330,
  eye: 118,
  bark: 0.13,
  // The first lies along the branch; the next two hang free, their tips curled;
  // the rest go round it.
  arms: [
    { root: [560, 310], bend: [330, 240], tip: [95, 330], thick: 34, curl: 1 },
    { root: [575, 405], bend: [520, 540], tip: [420, 640], thick: 30, curl: 1 },
    {
      root: [820, 405],
      bend: [880, 520],
      tip: [960, 600],
      thick: 30,
      curl: -1,
    },
    { root: [500, 340], bend: [230, 480], tip: [165, 325], thick: 26, curl: 1 },
    {
      root: [870, 360],
      bend: [1000, 480],
      tip: [1035, 275],
      thick: 28,
      curl: -1,
    },
    {
      root: [540, 270],
      bend: [430, 130],
      tip: [350, 300],
      thick: 26,
      curl: -1,
    },
    { root: [520, 370], bend: [350, 520], tip: [285, 315], thick: 28, curl: 1 },
    {
      root: [850, 270],
      bend: [960, 110],
      tip: [1005, 300],
      thick: 26,
      curl: 1,
    },
  ],
};
/** What it looks at from up there: the box, the moss, and you. */
const GAZES = {
  box: { x: 0.04, y: 1 },
  moss: { x: -1, y: 0.42 },
  you: { x: 0, y: 0 },
} as const;
const DARTS_S = 0.16;
/** Pyranda's nearer ear: back toward what it heard, and it stays there; a
 *  little further with each drop. */
const hearing = (t: number) => {
  const back =
    ease(t, EYE.heard, EYE.heard + 0.3) +
    EYE.drops.reduce((sum, { at }) => sum + 0.12 * ease(t, at, at + 0.2), 0);
  return { left: { by: 0.42 * back, narrower: 0.3 * back } };
};
function lookAt(t: number): Look {
  const wide = ease(t, EYE.atBox - 0.25, EYE.atBox);
  const toMoss = ease(t, EYE.atMoss, EYE.atMoss + DARTS_S),
    toYou = ease(t, EYE.atYou, EYE.atYou + DARTS_S);
  const along = (axis: "x" | "y") =>
    mix(mix(GAZES.box[axis], GAZES.moss[axis], toMoss), GAZES.you[axis], toYou);
  return {
    open:
      0.5 * ease(t, EYE.opens, EYE.opens + 0.7) + 0.42 * wide + 0.18 * toYou,
    x: along("x"),
    y: along("y"),
  };
}

/** How far each has let go of how the last scene left them. */
const letsGo = (t: number) => ease(t, ...EYE.comesUp);
/** Each breathes on as they did, and by and by at this scene's own pace. */
function breathesOn(
  s: MoveStage,
  id: keyof typeof STILL,
  t: number,
  pace: number,
) {
  STILL[id](s, NINE.seconds + t, 1 - letsGo(t));
  alive(s, t, pace, letsGo(t));
}

const voltkit = (t: number): Acting => ({
  facing: "down",
  mouth: "own",
  act(s) {
    seated(s, "voltkit");
    breathesOn(s, "voltkit", t, 3);
    s.p.head.rotation += 0.1 * bump(t, 0.4, 2.4) - 0.1 * bump(t, 2.6, 4.6);
    s.shut(blinks(t, [0.9, 3, 6.4, 8.6, 12]));
  },
});
const pyranda = (t: number): Acting => ({
  facing: "down",
  mouth: "own",
  // (Its last nut went back into the bag: nine-stage.ts.)
  empty: true,
  // (Its tail: laid-tail.ts.)
  only: ALL_PARTS.filter((part) => part !== "tail"),
  act(s) {
    seated(s, "pyranda");
    breathesOn(s, "pyranda", t, 2.4);
    s.p.head.y += 2.2;
    s.p.head.rotation -= 0.05;
    s.p.ears.rotation = 0.16;
    s.shut(blinks(t, [1.6, 4.1, 7.7, 11.7]));
  },
});
const mossloth = (t: number): Acting => ({
  facing: "right",
  mouth: "own",
  act(s) {
    seated(s, "mossloth");
    breathesOn(s, "mossloth", t, 1.3);
    s.shut(blinks(t, [2.2, 6, 10.6], 0.42));
  },
});

export const theEyeFilm = (script: SceneScript): SceneFilm => ({
  script,
  async open(studio): Promise<ScenePicture> {
    const stump = await stumpBy(studio.c);
    const near = paintNearPines();
    const camp = await openWoods(studio, script, {
      where: () => CAMPS_PLACE,
      boxNumber: () => 9,
      placedAt: (t) =>
        morningCast().map((p) =>
          p.id === "pyranda"
            ? { ...p, turned: { ears: hearing(t) } }
            : p.id === "voltkit"
              ? {
                  ...p,
                  turned: { flame: GOGGLES_TURNED * (1 - letsGo(t)) },
                  tail: tailBetween(
                    voltkitsTail(NINE.seconds + t),
                    movedTail(THE_EYE_TAILS.voltkit, t, {
                      sway: (then) => 3 * Math.sin(then * 1.9),
                    }),
                    letsGo(t),
                  ),
                }
              : p,
        ),
      poseAt: playedBy(script, { voltkit, pyranda, mossloth }),
      boxAt: () => ({ ...CAMP.box, hop: 0, tip: 0, lid: 0, view: CAMPS_VIEW }),
      things: () => [stump, ...morningThings(studio, SUNK)],
      sprigAt: (t) => ({
        who: "mossloth",
        view: "right",
        shown: 1,
        // Once, and hardly.
        quiver:
          0.26 *
          bump(t, EYE.atMoss + 0.3, EYE.atMoss + 0.95) *
          Math.sin((t - EYE.atMoss - 0.3) * 20),
      }),
      lightAt: () => ({ night: MORNING, lights: [] }),
      over(c, t) {
        drawCloudShade(studio, ease(t, ...EYE.clouds));
        const back = ease(t, EYE.backs + 0.6, EYE.farBack - 0.6);
        // (No boughs and nobody's arms before what is seen from up there.)
        const [from, to] = EYE.seesBox;
        if (back <= 0 || (t >= from && t < to)) return;
        c.save();
        c.setTransform(1, 0, 0, 1, 0, 0);
        near(c, back, leanAt(t));
        drawBranch(c, back, leanAt(t));
        drawWatcher(c, SMEAR, t, EYE, lookAt(t));
        c.restore();
      },
    });
    /** Everything stops, mid-breath. */
    const held = (t: number) => Math.min(t, EYE.freeze);
    return {
      castAt: (t) => camp.castAt(held(t)),
      poseAt: (t, id) => camp.poseAt(held(t), id),
      draw: (t) => camp.draw(held(t)),
    };
  },
});
