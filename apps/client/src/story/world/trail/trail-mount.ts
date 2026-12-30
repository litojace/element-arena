/**
 * Brings a drawn trail (trail-view.ts) to life: measures its window, pans
 * its layers with parallax (trail-pan.ts), opens centred on the picked
 * stop, shades an edge while there is more beyond it, keeps a focused
 * stop in view, and plays what changed since the last look
 * (trail-arrival.ts, trail-seen.ts).
 *
 * The ambient motion (drifting clouds, birds gliding by) is CSS on the
 * trail's own pictures; `is-still` stops it on Low graphics and with
 * Reduce motion. The trail shows only once its pictures are decoded.
 */
import { lowGraphics } from "../../../graphics-quality";
import { reducedMotion } from "../../../reduced-motion";
import { stopId, type TrailStop } from "../world-model";
import {
  arrivalStart,
  playArrival,
  stageBefore,
  type ArrivalScene,
} from "./trail-arrival";
import {
  centredOffset,
  fitTrailHeight,
  panReach,
  TRAIL_SHOWN,
} from "./trail-layout";
import { trailPan, type TrailPan } from "./trail-pan";
import { loadTrailPictures, trailPicturesReady } from "./trail-pictures";
import { readSeen, trailNews, trailNow, writeSeen } from "./trail-seen";
import { hasTurned } from "./trail-turns";
import { coverWithBefore } from "./trail-turning";
import { TRAIL_RATES } from "./trail-view";
import { wayLayout } from "./trail-way";

/** Coming down on the trail (world-flight.ts), the view glides on to its stop
 *  from this much of a screen off, in this long. */
const APPROACH = { share: 0.3, ms: 1100 };

export interface TrailMount {
  readonly chapter: string;
  readonly root: HTMLElement;
  /** Mark another stop picked, without redrawing the trail. */
  pick(id: string): void;
  /** Resolves once its painting shows. */
  readonly drawn: Promise<void>;
  /** Resolves once the news (if any) has played (tests). */
  readonly settled: Promise<void>;
  destroy(): void;
}

export function mountTrail(
  root: HTMLElement,
  o: {
    chapter: string;
    stops: readonly TrailStop[];
    picked: string | null;
    token: TrailStop | null;
    /** How much of the view's right side the card covers (read on a
     *  resize only, never in a frame). */
    cover?: () => number;
    /** The player is still on the way here, through the clouds: resolves once
     *  they part. The news waits for it. */
    arrive?: Promise<void>;
  },
): TrailMount {
  const layout = wayLayout(o.stops, o.chapter);
  const ids = o.stops.map(stopId);
  const still = () => reducedMotion();
  root.classList.toggle("is-still", still() || lowGraphics());
  const layer = (cls: string) => root.querySelector<HTMLElement>(cls)!;
  let height = 0;
  /** How far the trail pans (panReach), in pixels. */
  let reach = 0;
  let measured = false;
  let edges = "";

  const now = trailNow(o.stops, o.token);
  const seen = readSeen(o.chapter);
  const news = still() ? null : trailNews(seen, now, ids);
  writeSeen(o.chapter, now);
  const tokenTo = o.token ? o.stops.indexOf(o.token) : -1;

  const turned = hasTurned(o.chapter, now.stars);
  // Won since the last look: the place turns while the player watches.
  const turning = !!news && turned && !hasTurned(o.chapter, seen!.stars);
  const before = turning ? coverWithBefore(root, o.chapter) : null;
  const pictures = Promise.all([
    trailPicturesReady(root, o.chapter, turned),
    turning && loadTrailPictures(o.chapter, false),
  ]);
  let draw!: () => void;
  const drawn = new Promise<void>((r) => (draw = r));
  let settle!: () => void;
  const settled = new Promise<void>((r) => (settle = r)).then(() => {
    root.dataset.settled = "";
  });

  const pan: TrailPan = trailPan(
    root,
    [
      { el: layer(".wt-far"), rate: TRAIL_RATES.far },
      { el: layer(".wt-world"), rate: TRAIL_RATES.world },
    ],
    {
      still,
      onSize(_w, viewH) {
        if (viewH <= 0) return;
        // Scaled so the lowest stop's stars sit just above the view's foot:
        // measured on a resize only, twice, as the discs grow with it.
        const h = fitHeight(viewH);
        height = h;
        pan.setCover(o.cover?.() ?? 0);
        reach = panReach(layout, h, pan.viewW, pan.fullW);
        pan.setWorld(reach);
        markUnder(pan.offset);
        if (measured) return;
        measured = true;
        const at = scene
          ? arrivalStart(scene)
          : Math.max(0, ids.indexOf(o.picked ?? ""));
        const opensAt = centredOffset(
          layout.spots[at]?.[0] ?? 0,
          h,
          pan.viewW,
          layout.width,
          pan.fullW,
        );
        pan.jump(o.arrive && !still() ? approachFrom(opensAt) : opensAt);
        // The painting shows once decoded (never ink before it), then the
        // news plays.
        void pictures.then(async () => {
          root.classList.remove("is-loading");
          draw();
          if (o.arrive) {
            void pan.glide(opensAt, APPROACH.ms);
            await o.arrive;
          }
          if (scene) void playArrival(scene).finally(settle);
          else settle();
        });
      },
    },
  );
  /** From further back along the road, or from ahead where it starts. */
  function approachFrom(offset: number) {
    const run = APPROACH.share * pan.viewW;
    return offset + run <= 0 ? offset + run : offset - run;
  }
  /**
   * How far each stop's box (disc and stars) reaches below its spot, in
   * pixels at the current size: from layout boxes, not the screen, since
   * a stop's transform eases when its size changes. Its disc is centred
   * on the spot (story-trail.css).
   */
  function belowSpots() {
    const each = ids.map((id) => {
      const el = root.querySelector<HTMLElement>(
        `[data-wm-stop="${CSS.escape(id)}"]`,
      );
      const dot = el?.querySelector<HTMLElement>(".wm-dot");
      if (!el || !dot || !el.offsetHeight) return NaN;
      return el.offsetHeight - (dot.offsetTop + dot.offsetHeight / 2);
    });
    const most = Math.max(0, ...each.filter((b) => !Number.isNaN(b)));
    return each.map((b) => (Number.isNaN(b) ? most : b));
  }
  function fitHeight(viewH: number) {
    let h = viewH / TRAIL_SHOWN;
    for (let pass = 0; pass < 2; pass++) {
      root.style.setProperty("--trail-h", `${h}px`);
      h = fitTrailHeight(layout, viewH, belowSpots());
    }
    root.style.setProperty("--trail-h", `${h}px`);
    halves = stopEls.map((el) => (el?.offsetWidth ?? 0) / 2);
    return h;
  }

  /**
   * A stop never shows half under the card (owner's lead, 21 Dec: a stop
   * peeking out under the card read as cut): one that reaches past the
   * card's left edge fades out, and fades back as the trail pans it clear.
   * From the layout's numbers and the pan's offset, no layout read.
   */
  const stopEls = ids.map((id) =>
    root.querySelector<HTMLElement>(`[data-wm-stop="${CSS.escape(id)}"]`),
  );
  const tokenEl = root.querySelector<HTMLElement>(".wt-token");
  let halves: number[] = [];
  const under: boolean[] = [];
  function markUnder(x: number) {
    if (!height) return;
    stopEls.forEach((el, i) => {
      const now =
        pan.fullW > pan.viewW &&
        layout.spots[i][0] * height + x + (halves[i] ?? 0) > pan.viewW - 6;
      if (now === under[i]) return;
      under[i] = now;
      el?.classList.toggle("is-under", now);
      if (i === tokenTo) tokenEl?.classList.toggle("is-under", now);
    });
  }
  pan.onMove = (x) => {
    markUnder(x);
    const next = `${x < -1 ? "l" : ""}${x > pan.fullW - reach + 1 ? "r" : ""}`;
    if (next === edges) return;
    edges = next;
    root.classList.toggle("can-left", next.includes("l"));
    root.classList.toggle("can-right", next.includes("r"));
  };

  /** The stop picked now, read when asked: the player may pick another. */
  const picked = () =>
    ids.indexOf(
      root
        .querySelector("[data-wm-stop].is-picked")
        ?.getAttribute("data-wm-stop") ?? "",
    );
  const scene: ArrivalScene | null = news
    ? {
        root,
        layout,
        ids,
        news,
        tokenTo,
        picked,
        pan,
        height: () => height,
        turn: before?.fade,
      }
    : null;
  if (scene) stageBefore(scene);

  // A stop reached with Tab comes into view.
  const onFocus = (e: FocusEvent) => {
    const id = (e.target as Element)
      .closest?.("[data-wm-stop]")
      ?.getAttribute("data-wm-stop");
    const i = id ? ids.indexOf(id) : -1;
    if (i < 0 || !height) return;
    const x = layout.spots[i][0] * height + pan.offset;
    if (x > 40 && x < pan.viewW - 40) return;
    void pan.glide(
      centredOffset(
        layout.spots[i][0],
        height,
        pan.viewW,
        layout.width,
        pan.fullW,
      ),
      320,
    );
  };
  root.addEventListener("focusin", onFocus);

  return {
    chapter: o.chapter,
    root,
    drawn,
    settled,
    pick(id) {
      for (const el of Array.from(
        root.querySelectorAll<HTMLElement>("[data-wm-stop]"),
      )) {
        const on = el.dataset.wmStop === id;
        el.classList.toggle("is-picked", on);
        el.setAttribute("aria-pressed", String(on));
      }
    },
    destroy() {
      pan.destroy();
      root.removeEventListener("focusin", onFocus);
      settle();
    },
  };
}
