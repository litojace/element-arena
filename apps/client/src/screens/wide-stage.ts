import { leftToPlay } from "../lobby/stage-aside";
import { viewportSize } from "../viewport-size";
import {
  STAGE_MOVE_MS,
  stagePlace,
  type StagePlace,
  widerThanStage,
} from "../shop-stage/camera";
import type { StageScene } from "./stage-scene";

/**
 * The Shop's and the Wardrobe's stage on a phone held sideways is about 200 px
 * wide, and an entrance or a victory wider than that was shown by zooming out,
 * the fighter a quarter of its size (LEAD, 25 Dec 2026). So while such a scene
 * plays the stage grows over the list, which fades out with the stage's own
 * buttons, and it goes back as the scene ends. The list is only covered: it
 * keeps its place, its layout and its scroll (themes/poster/wide-stage.css).
 *
 * A tap anywhere, Escape (a controller's Back) or a press of any key ends it at
 * once, and does nothing else: no tap lands on what can't be seen.
 */
export interface WideStageHost {
  /** The panel, which holds the stage and the list. */
  root(): HTMLElement;
  /** Hold the live fighter's picture at the size it has now, while the stage
   *  it stands in moves; let go, it is measured again. */
  hold(on: boolean): void;
  /** The stage is back at its own size: the fighter stands there again. */
  ended(): void;
  /** Reduce motion: the wide stage fades in, and nothing grows. */
  calm(): boolean;
}
export interface WideStage {
  /** Plays `scene` on the wide stage, if it is wider than the stage. */
  play(scene: StageScene): void;
  /** Back at once, without going there: something else is to be shown. */
  finish(): void;
  destroy(): void;
}

/** What `at` has to become to lie where `from` is, from the fighter's feet. */
const onto = (at: StagePlace, from: StagePlace) => ({
  translate: `${from.x - at.x}px ${from.y - at.y}px`,
  scale: String(from.unit / at.unit),
});

/** The live stage's last picture where it is on the screen, cut to `frame`,
 *  fading out: its canvas is empty for a frame as it changes size, and the
 *  fighter goes from its bow to its rest behind it. */
function leavePicture(live: HTMLElement, frame: DOMRect, over: HTMLElement) {
  const canvas = live.querySelector("canvas");
  if (!canvas?.width || !frame.width) return;
  const at = canvas.getBoundingClientRect(),
    cut = document.createElement("div"),
    copy = document.createElement("canvas");
  cut.className = "wide-stage-left";
  copy.width = canvas.width;
  copy.height = canvas.height;
  copy.getContext("2d")?.drawImage(canvas, 0, 0);
  const place = (el: HTMLElement, box: DOMRect, x = 0, y = 0) =>
    Object.assign(el.style, {
      left: `${box.left - x}px`,
      top: `${box.top - y}px`,
      width: `${box.width}px`,
      height: `${box.height}px`,
    });
  place(cut, frame);
  place(copy, at, frame.left, frame.top);
  cut.append(copy);
  over.append(cut);
  const fade = cut.animate(
    { opacity: [1, 0] },
    { duration: STAGE_MOVE_MS, delay: 40, fill: "both" },
  );
  fade.onfinish = fade.oncancel = () => cut.remove();
}

export function mountWideStage(host: WideStageHost): WideStage {
  const find = (s: string) => host.root().querySelector<HTMLElement>(s);
  let phase: "closed" | "open" | "closing" = "closed",
    moves: Animation[] = [],
    frame = 0,
    done: ReturnType<typeof setTimeout> | undefined,
    /** Where the fighter stood in its own stage, and how much of the wide one
     *  that stage was (px). */
    home: StagePlace | undefined,
    own = new DOMRect(),
    hidden = 0,
    current: StageScene | undefined;

  const stop = () => {
    for (const move of moves) move.cancel();
    moves = [];
    clearTimeout(done);
    cancelAnimationFrame(frame);
  };
  /** The stage grows from its own place (or goes back to it), and what it
   *  covers fades out (or in). */
  const move = (out: boolean) => {
    const stage = find(".fit-stage")!,
      live = find(".shop-live-stage")!,
      timing: KeyframeAnimationOptions = {
        duration: STAGE_MOVE_MS,
        easing: "ease-in-out",
        direction: out ? "normal" : "reverse",
        fill: "both",
      };
    const place = stagePlace(live, current!.box);
    if (host.calm()) moves.push(stage.animate({ opacity: [0, 1] }, timing));
    else if (home && place) {
      const box = live.getBoundingClientRect();
      live.style.transformOrigin = `${place.x - box.left}px ${place.y - box.top}px`;
      moves.push(
        stage.animate(
          {
            clipPath: [
              `inset(0 ${hidden}px 0 0 round var(--rad-lg))`,
              "inset(0 round var(--rad-lg))",
            ],
          },
          timing,
        ),
        // Its corners' light goes with its edge: by its scale, which like the
        // cut keeps moving while the scene's first frame keeps the page busy.
        stage.animate(
          { scale: [`${own.width / (own.width + hidden)} 1`, "1 1"] },
          { ...timing, pseudoElement: "::before" },
        ),
        live.animate(
          [onto(place, home), { translate: "0px 0px", scale: "1" }],
          timing,
        ),
      );
    }
    // The stage's buttons go first, before the fighter has reached them.
    for (const [part, gone] of [
      [".fit-stage-top", 0.4],
      [".fit-stage-info", 0.4],
      [".ui-split-main", 1],
    ] as const) {
      const fade = [
        { opacity: 1 },
        { opacity: 0, offset: gone },
        { opacity: 0 },
      ];
      const el = find(part);
      if (el) moves.push(el.animate(fade, timing));
    }
  };

  const finish = () => {
    if (phase === "closed") return;
    const live = find(".shop-live-stage");
    // Gone all the way back first: on a slow phone the timer can come before
    // the move's last frames, and the picture was left beside the fighter.
    if (phase === "closing") for (const move of moves) move.finish();
    if (phase === "closing" && live && !host.calm())
      leavePicture(live, own, document.body);
    stop();
    phase = "closed";
    const root = host.root();
    delete root.dataset.wideStage;
    for (const size of ["--wide-stage", "--wide-past"])
      root.style.removeProperty(size);
    find(".ui-split-main")?.removeAttribute("inert");
    live?.style.removeProperty("transform-origin");
    listen(false);
    // (What it shows first: measured before, it was framed for the scene.)
    host.ended();
    host.hold(false);
  };
  const close = () => {
    if (phase !== "open") return;
    stop();
    phase = "closing";
    host.root().dataset.wideStage = "closing";
    find(".ui-split-main")?.removeAttribute("inert");
    host.hold(true);
    move(false);
    done = setTimeout(() => {
      finish();
      // (Nothing grew: its own stage comes in as the wide one did.)
      if (host.calm())
        find(".fit-stage")?.animate({ opacity: [0, 1] }, STAGE_MOVE_MS);
    }, STAGE_MOVE_MS);
  };

  /** The click of the tap that ended it goes nowhere: under the finger the
   *  list is back by then. It comes before any other tap or key, or never. */
  const swallowClick = () => {
    const others = ["pointerdown", "keydown"],
      off = () => {
        removeEventListener("click", eat, true);
        for (const type of others) removeEventListener(type, off, true);
      },
      eat = (event: Event) => {
        event.preventDefault();
        event.stopPropagation();
        off();
      };
    addEventListener("click", eat, true);
    // (Not the pointerdown it is called from.)
    setTimeout(() => {
      for (const type of others) addEventListener(type, off, true);
    });
  };
  const onPress = (event: Event) => {
    if (phase !== "open") return;
    event.stopPropagation();
    if (event.type === "pointerdown") swallowClick();
    else event.preventDefault();
    close();
  };
  const listen = (on: boolean) => {
    const set = on ? addEventListener : removeEventListener;
    for (const type of ["pointerdown", "keydown", "click"])
      set(type, onPress, true);
    set("resize", finish);
  };

  return {
    play(scene) {
      finish();
      const root = host.root(),
        live = find(".shop-live-stage:not(.is-frame)"),
        stage = find(".fit-stage"),
        main = find(".ui-split-main");
      if (!live || !stage || !main || viewportSize().height > 500) return;
      if (!widerThanStage(live, scene.box)) return;
      current = scene;
      phase = "open";
      home = stagePlace(live);
      const from = stage.getBoundingClientRect(),
        wide = main.getBoundingClientRect().right - from.left;
      own = from;
      hidden = wide - from.width;
      root.style.setProperty("--wide-stage", `${wide}px`);
      root.style.setProperty("--wide-past", `${hidden}px`);
      root.dataset.wideStage = "open";
      main.setAttribute("inert", "");
      host.hold(true);
      move(true);
      listen(true);
      const left = leftToPlay(scene.ms, scene.clock),
        opened = performance.now();
      let growing = true;
      const follow = () => {
        if (growing && performance.now() - opened >= STAGE_MOVE_MS) {
          growing = false;
          for (const m of moves) m.cancel();
          moves = [];
          host.hold(false);
        }
        if (left() <= 0) return close();
        frame = requestAnimationFrame(follow);
      };
      frame = requestAnimationFrame(follow);
    },
    finish,
    destroy() {
      stop();
      phase = "closed";
      listen(false);
    },
  };
}
