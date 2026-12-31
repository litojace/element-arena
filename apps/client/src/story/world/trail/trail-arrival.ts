/**
 * What changed since the player last looked at a chapter's trail, played
 * once (owner, 21 Dec): the stars just won fill in, the place turns if one
 * of them turns it (its lanterns catch), the road draws itself
 * on to the newly opened stop, the champion's token hops along it and the
 * new stop pops in, the view gliding along, then on to the stop whose card
 * is shown if the token went elsewhere. Everything fades and scales
 * in, nothing blinks (CLAUDE.md, "Effects fade in and out"). With Reduce
 * motion the trail simply shows as it is (trail-mount.ts never calls this).
 *
 * Only transforms, opacity and the road's dash offset move; positions
 * come from the layout and the measured height, never read from the page.
 */
import { centredOffset, pointOn, type TrailLayout } from "./trail-layout";
import type { TrailPan } from "./trail-pan";
import type { TrailNews } from "./trail-seen";
import { dustPuff, openRing } from "./trail-fx";

export interface ArrivalScene {
  root: HTMLElement;
  layout: TrailLayout;
  /** Each stop's id, in trail order. */
  ids: readonly string[];
  news: TrailNews;
  /** Where the token goes (its stop's index), -1 if nowhere. */
  tokenTo: number;
  /** The stop whose card is shown now (its index), -1 if none. */
  picked: () => number;
  pan: TrailPan;
  /** The trail's measured height in pixels. */
  height: () => number;
  /** The place turns, once the stars that turn it are in (trail-turning.ts). */
  turn?: () => Promise<void>;
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const stopEl = (s: ArrivalScene, i: number) =>
  s.root.querySelector<HTMLElement>(
    `[data-wm-stop="${CSS.escape(s.ids[i] ?? "")}"]`,
  );
const bendEl = (s: ArrivalScene, i: number) =>
  s.root.querySelector<SVGPathElement>(`[data-bend="${i}"]`);
const token = (s: ArrivalScene) =>
  s.root.querySelector<HTMLElement>(".wt-token");

/** Each newly won star of a stop: its index among the three pips. */
function newStars(s: ArrivalScene) {
  const out: HTMLElement[] = [];
  for (const [id, bits] of Object.entries(s.news.stars)) {
    const pips = s.root
      .querySelector(`[data-wm-stop="${CSS.escape(id)}"]`)
      ?.querySelectorAll<HTMLElement>(".wm-star");
    [1, 2, 4].forEach((b, i) => {
      if (bits & b && pips?.[i]) out.push(pips[i]);
    });
  }
  return out;
}

const tokenFrom = (s: ArrivalScene) =>
  s.news.token ? s.ids.indexOf(s.news.token) : -1;

/**
 * Put the trail back as it was when last seen, before the first paint:
 * the new stretches of road not yet walked, the new stops and stars not
 * yet there, the token where it stood.
 */
export function stageBefore(s: ArrivalScene) {
  for (let i = s.news.from + 1; i <= s.news.to; i++) {
    bendEl(s, i)?.classList.remove("is-walked");
    const el = stopEl(s, i);
    if (el) el.style.opacity = "0";
  }
  for (const star of newStars(s)) star.classList.remove("is-lit");
  const from = tokenFrom(s);
  const t = token(s);
  if (t && from >= 0) setSpot(t, s.layout.spots[from]);
  else if (t && s.tokenTo >= 0) t.style.opacity = "0";
}

function setSpot(el: HTMLElement, [x, y]: readonly [number, number]) {
  el.style.setProperty("--x", String(x));
  el.style.setProperty("--y", String(y));
}

const centreOn = (s: ArrivalScene, i: number, ms: number) =>
  s.pan.glide(
    centredOffset(
      s.layout.spots[i][0],
      s.height(),
      s.pan.viewW,
      s.layout.width,
      s.pan.fullW,
    ),
    ms,
  );

const world = (s: ArrivalScene) =>
  s.root.querySelector<HTMLElement>(".wt-world");

function popIn(s: ArrivalScene, i: number) {
  const el = stopEl(s, i);
  if (!el) return;
  el.style.opacity = "";
  el.animate(
    [
      { opacity: 0, scale: "0.2" },
      { opacity: 1, scale: "1.28", offset: 0.55 },
      { opacity: 1, scale: "0.94", offset: 0.8 },
      { opacity: 1, scale: "1" },
    ],
    { duration: 560, easing: "ease-out" },
  );
  const w = world(s);
  if (w) openRing(w, s.layout.spots[i][0], s.layout.spots[i][1]);
}

/** The road's stretch `i` draws itself on. */
function drawBend(s: ArrivalScene, i: number, ms: number) {
  const el = bendEl(s, i);
  if (!el) return Promise.resolve();
  el.classList.add("is-walked");
  return el
    .animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], {
      duration: ms,
      easing: "ease-in-out",
      fill: "backwards",
    })
    .finished.then(
      () => undefined,
      () => undefined,
    );
}

/** The token hops along stretch `i`, from stop i-1 to stop i. */
async function hop(s: ArrivalScene, i: number, ms: number) {
  const el = token(s);
  if (!el) return;
  const h = s.height();
  const bend = s.layout.bends[i];
  const [x0, y0] = bend[0];
  const frames = Array.from({ length: 9 }, (_, k) => {
    const t = k / 8;
    const [x, y] = pointOn(bend, t);
    const lift = Math.sin(t * Math.PI) * 0.1 * h;
    return {
      translate: `${Math.round((x - x0) * h)}px ${Math.round((y - y0) * h - lift)}px`,
    };
  });
  await el
    .animate(frames, { duration: ms, easing: "ease-in-out" })
    .finished.catch(() => undefined);
  setSpot(el, bend[3]);
}

/** The stop the news starts at (its index): where the view opens. */
export function arrivalStart(s: ArrivalScene) {
  const from = tokenFrom(s);
  return from >= 0 ? from : Math.max(0, s.news.from);
}

/** Play the news. Resolves when it is over. */
export async function playArrival(s: ArrivalScene) {
  const from = tokenFrom(s);
  const start = arrivalStart(s);
  s.pan.jump(
    centredOffset(
      s.layout.spots[start][0],
      s.height(),
      s.pan.viewW,
      s.layout.width,
      s.pan.fullW,
    ),
  );
  await wait(320);

  const stars = newStars(s);
  stars.forEach((star, k) => {
    setTimeout(() => {
      star.classList.add("is-lit");
      star.animate(
        [
          { opacity: 0, scale: "0.2", filter: "brightness(1)" },
          { opacity: 1, scale: "2.1", filter: "brightness(1.6)", offset: 0.5 },
          { opacity: 1, scale: "1", filter: "brightness(1)" },
        ],
        { duration: 520, easing: "ease-out" },
      );
    }, k * 240);
  });
  if (stars.length) await wait(stars.length * 240 + 420);
  await s.turn?.();

  const t = token(s);
  const forward = from >= 0 && s.tokenTo > from;
  const last = Math.max(s.news.to, forward ? s.tokenTo : -1);
  for (let i = start + 1; i <= last; i++) {
    const draw = i > s.news.from;
    const move = forward && i <= s.tokenTo;
    if (!draw && !move) continue;
    const step = 560;
    const moves: Promise<unknown>[] = [centreOn(s, i, step)];
    if (draw) moves.push(drawBend(s, i, step));
    if (move) moves.push(hop(s, i, step));
    await Promise.all(moves);
    if (move && i === s.tokenTo) {
      const w = world(s);
      if (w) dustPuff(w, s.layout.spots[i][0], s.layout.spots[i][1]);
    }
    if (draw) popIn(s, i);
  }
  // A token that moves back (to a side stage earlier on the road) or
  // arrives for the first time fades out and in at its stop.
  if (t && s.tokenTo >= 0 && !forward) {
    const fade = { duration: 260, easing: "ease-out" };
    if (from >= 0 && from !== s.tokenTo)
      await t
        .animate([{ opacity: 1 }, { opacity: 0 }], fade)
        .finished.catch(() => undefined);
    setSpot(t, s.layout.spots[s.tokenTo]);
    t.style.opacity = "";
    t.animate(
      [
        { opacity: 0, scale: "0.6" },
        { opacity: 1, scale: "1" },
      ],
      fade,
    );
    await centreOn(s, s.tokenTo, 420);
  }
  // The card may show another stop than the token's: a side stage's, which
  // the token passes by. The view ends where the card is.
  const at = t && s.tokenTo >= 0 && !forward ? s.tokenTo : last;
  const shown = s.picked();
  if (shown >= 0 && shown !== at) await centreOn(s, shown, 620);
}
