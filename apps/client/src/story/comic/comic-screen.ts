/**
 * The comic screen: a story comic read page by page over whatever screen
 * opened it, as a motion comic. Tap the page (or Next, Space, Enter, →) for
 * the next panel, and a tap while a panel still plays finishes its motion
 * at once; Back (or ←) takes a step back; replies come once the last bubble
 * is up, and wait for a pick; Auto
 * turns panels by itself once each has played and been read; hold Skip to
 * leave (Esc, or Skip pressed from the keyboard, leaves at once).
 *
 * The newest panel plays: its rigs move, its camera drifts, its words pop
 * in (comic-stage.ts, story.css). Panels fade in; with Reduce motion they
 * only fade, holding their stills.
 *
 * It opens on its first page; the others are made in turn behind the one
 * being read (comic-stage.ts), and a step onto one not ready yet waits, with
 * a word that says so: no page shows before it is whole. Behind the story
 * flag (story-flag.ts): no player can
 * open it yet.
 */
import { ComicBubbles } from "./comic-bubbles";
import { keepFitted } from "./comic-fit";
import { fitLettering } from "./comic-lettering";
import { aimShades } from "./panel-shades";
import { t } from "../../i18n";
import type { Comic, ComicPage } from "./comic-types";
import { buildPanel } from "./comic-panel";
import type { ComicStage, ComicYou } from "./comic-stage";
import { takeStage } from "./comic-ahead";
import { ComicDropped } from "./pace";
import { bubblesUp, motionEnds, panelMs } from "./comic-timing";
import { ComicCues, withRecordings } from "./comic-cues";
import { ComicMusic } from "./comic-music";
import { ComicSoundscape } from "./comic-soundscape";
import { pageWait } from "./page-wait";
import type { ComicAudio } from "./comic-sounds";
import {
  canStepBack,
  pick,
  showsReplies,
  startReading,
  songPage,
  stepBack,
  stepOn,
  waitsForReply,
  type ReaderState,
} from "./comic-reader";

export type { ComicYou } from "./comic-stage";

export interface ComicResult {
  /** The reply picked on each page that asked one, by page id. */
  picked: Readonly<Record<string, string>>;
  /** Ended with Skip rather than read to its end. */
  skipped: boolean;
}

/** While it is got ready: who waits for it. */
export interface ComicOpening {
  /** Ends the wait: the comic never shows, and opening it throws
   *  ComicDropped. */
  signal?: AbortSignal;
  /** It is on the screen. */
  opened?(): void;
}

/** How long Skip is held to leave (story.css fills it over the same time). */
export const SKIP_HOLD_MS = 600;
/**
 * How long the comic takes to fade off what is under it when it closes
 * (story.css reads it as --close-ms): never a cut (CLAUDE.md, "Effects fade
 * in and out, never blink"). With Reduce motion it goes at once.
 */
export const CLOSE_MS = 280;

const button = (className: string, label: string, action: string) =>
  `<button type="button" class="ui-btn ${className}" data-comic="${action}"><span>${label}</span></button>`;

/**
 * The comic's markup: head, a place for every page, foot. `build` fills a
 * page's place once it is ready; those that are, it has.
 */
function buildLayer(comic: Comic, stage: ComicStage) {
  const layer = document.createElement("section");
  layer.className = "story-comic";
  layer.classList.toggle("is-moving", stage.moving);
  layer.classList.toggle("has-live-cast", stage.castLive);
  layer.setAttribute("role", "dialog");
  layer.setAttribute("aria-modal", "true");
  layer.setAttribute("aria-label", t("story.comic.label"));
  layer.dataset.comic = comic.id;
  layer.style.setProperty("--close-ms", `${CLOSE_MS}ms`);
  layer.style.setProperty("--el", `var(--el-${comic.element})`);
  layer.innerHTML = `<header class="sc-head"><div class="sc-heading"><span class="sc-kicker">${t(comic.kicker)}</span><h2 class="sc-title">${t(comic.title)}</h2></div><div class="sc-tools">${button("sc-auto", t("story.comic.auto"), "auto")}${button("sc-skip", t("story.comic.skip"), "skip")}</div></header><div class="sc-pages"></div><footer class="sc-foot">${button("sc-back", t("story.comic.back"), "back")}<p class="sc-wait" role="status"></p><div class="sc-go">${button("is-primary sc-next", t("story.comic.next"), "next")}<div class="sc-replies" role="group"></div></div></footer>`;
  const box = layer.querySelector<HTMLElement>(".sc-pages")!;
  const pages = comic.pages.map((page) => {
    const node = document.createElement("div");
    node.className = "sc-page";
    node.dataset.page = page.id;
    node.style.setProperty(
      "grid-template-columns",
      page.panels.map((p) => `minmax(0, ${p.width}fr)`).join(" "),
    );
    box.append(node);
    return node;
  });
  /** Fill a page's place, if it is ready and still empty. */
  const build = (i: number) => {
    if (!stage.ready(i) || pages[i].hasChildNodes()) return;
    const page = comic.pages[i];
    pages[i].append(
      ...page.panels.map((panel, p) => {
        const built = () =>
          buildPanel(
            panel,
            {
              pose: (a) => stage.still(a, panel),
              prop: (thing) => stage.prop(thing, panel),
            },
            p,
          );
        try {
          return built();
        } catch (error) {
          // (Its words, then: a phone short of memory gives no canvas.)
          stage.leaveOut(panel, page, error);
          return built();
        }
      }),
    );
    // (Every page is there: what looks at them all waits for it.)
    layer.toggleAttribute(
      "data-whole",
      pages.every((node) => node.hasChildNodes()),
    );
  };
  const buildReady = () => pages.forEach((_, i) => build(i));
  buildReady();
  return { layer, pages, build, buildReady };
}

/** How a comic built ahead is shown. */
interface ShowingHow {
  /** Its first panel opens out of the fight it belongs to (comic-cues.ts). */
  carried?: boolean;
  /** Told of each page the reader turns to, the first aside. */
  turned?(page: number): void;
}

/** A comic whose first page is made, not on the page yet: nothing of it
 *  plays. */
export interface PreparedComic {
  /** Show it and resolve once it is read or skipped; once. */
  show(how?: ShowingHow): Promise<ComicResult>;
  /** Let it go unread. */
  drop(): void;
}

/** How a comic is built ahead. */
interface BuildingHow {
  /** Ends it: ComicDropped is thrown. */
  signal?: AbortSignal;
  /** Every page is made before it is ready, none behind what plays then. */
  whole?: boolean;
}

/**
 * Make a comic's first page, or all of them (comic-stage.ts), and load its
 * recorded sounds, ahead.
 */
export async function buildComic(
  script: Comic,
  you: ComicYou,
  audio?: ComicAudio,
  { signal, whole = false }: BuildingHow = {},
): Promise<PreparedComic> {
  const stage = await withRecordings(script, audio, async () => {
    const taken = await takeStage(script, you, signal);
    if (whole) await taken.whole();
    return taken;
  });
  if (signal?.aborted) {
    stage.close();
    throw new ComicDropped();
  }
  const { comic } = stage;
  const built = buildLayer(comic, stage);
  return {
    show: (how = {}) => showComic(comic, stage, built, audio, how),
    drop: () => stage.close(),
  };
}

/**
 * Open a comic and resolve once it is read or skipped: the screen shows
 * once its first page is made.
 */
export async function openComic(
  comic: Comic,
  you: ComicYou,
  audio?: ComicAudio,
  { signal, opened }: ComicOpening = {},
): Promise<ComicResult> {
  const reading = (await buildComic(comic, you, audio, { signal })).show();
  opened?.();
  return reading;
}

/** Put a built comic on the page, and read it. */
function showComic(
  comic: Comic,
  stage: ComicStage,
  { layer, pages, build, buildReady }: ReturnType<typeof buildLayer>,
  audio: ComicAudio | undefined,
  { carried = false, turned }: ShowingHow,
): Promise<ComicResult> {
  const cues = new ComicCues(audio);
  const music = new ComicMusic(comic, audio);
  const soundscape = new ComicSoundscape(audio);
  const skip = layer.querySelector<HTMLButtonElement>(".sc-skip")!;
  const auto = layer.querySelector<HTMLButtonElement>(".sc-auto")!;
  const back = layer.querySelector<HTMLButtonElement>(".sc-back")!;
  const next = layer.querySelector<HTMLButtonElement>(".sc-next")!;
  const replies = layer.querySelector<HTMLElement>(".sc-replies")!;
  const wait = pageWait(layer.querySelector<HTMLElement>(".sc-wait")!);

  let state: ReaderState = startReading();
  let autoOn = false;
  let autoTimer: ReturnType<typeof setTimeout> | undefined;
  let playing: HTMLElement | undefined;
  /** When the newest panel began playing, and whether its motion was cut short. */
  let playedAt = 0;
  /** How far into itself it opened, ms. */
  let opened = 0;
  let finished = false;
  let holdTimer: ReturnType<typeof setTimeout> | undefined;
  let finish!: (result: ComicResult) => void;
  const ended = new Promise<ComicResult>((resolve) => (finish = resolve));

  /**
   * The newest panel plays; the one before goes back to its stills. True
   * when it began just now (not a redraw of the one playing).
   */
  const playNewest = () => {
    const panel = comic.pages[state.page].panels[state.shown - 1];
    const node =
      pages[state.page].querySelectorAll<HTMLElement>(".sc-panel")[
        state.shown - 1
      ];
    if (node === playing) return false;
    playing?.classList.remove(
      "is-live",
      "is-resting",
      "is-playing",
      "is-rigged",
    );
    playing = node;
    opened = stage.opensAt(panel, carried);
    playedAt = performance.now() - opened;
    finished = false;
    node.classList.add("is-playing");
    if (carried) node.classList.add("is-carried");
    node.classList.toggle(
      "is-rigged",
      stage.play(panel, node, { still: !stage.moving, from: opened }),
    );
    if (opened)
      for (const a of node.getAnimations({ subtree: true }))
        if (a instanceof CSSAnimation) a.currentTime = opened;
    cues.play(panel, { carried, from: opened, moving: stage.moving });
    soundscape.play(panel, songPage(comic, state) !== undefined);
    carried = false;
    return true;
  };
  /** With Auto on, the next step once this panel has played and been read. */
  const scheduleAuto = () => {
    clearTimeout(autoTimer);
    if (!autoOn || waitsForReply(comic, state)) return;
    const panel = comic.pages[state.page].panels[state.shown - 1];
    autoTimer = setTimeout(
      () => !wait.on && go(stepOn(comic, state)),
      panelMs(panel, (key) => t(key as never)) - opened,
    );
  };
  /** A tap while the newest panel still plays finishes its motion at once. */
  const finishPlaying = () => {
    const panel = comic.pages[state.page].panels[state.shown - 1];
    if (
      !playing ||
      finished ||
      performance.now() - playedAt >= motionEnds(panel)
    )
      return false;
    finished = true;
    for (const node of [playing, replies])
      for (const a of node.getAnimations({ subtree: true }))
        if (a.effect?.getTiming().iterations !== Infinity) a.finish();
    stage.finish();
    cues.stop();
    music.hurry();
    soundscape.hurry();
    return true;
  };
  /** Next: finish the playing panel's motion first, then step on, unless a
   *  reply is waiting to be picked. */
  const onward = () => {
    if (wait.on) return;
    if (!finishPlaying() && !waitsForReply(comic, state))
      go(stepOn(comic, state));
  };
  /**
   * When the page's replies come, ms into its newest panel: once all has been
   * said (with Reduce motion too), or at once to someone who has answered
   * before. Till then their room is kept (story.css).
   */
  const repliesAt = ({ id, panels }: ComicPage) =>
    state.picked[id] ? 0 : bubblesUp(panels[state.shown - 1]);
  const draw = () => {
    const page = comic.pages[state.page];
    bubbles.ready(state.page);
    pages.forEach((node, i) => {
      node.classList.toggle("is-current", i === state.page);
      if (i === state.page)
        node.querySelectorAll<HTMLElement>(".sc-panel").forEach((panel, p) => {
          panel.classList.toggle("is-shown", p < state.shown);
        });
    });
    // The page left shows beside a panel narrower than it: it fades there.
    layer.classList.toggle("is-part-shown", state.shown < page.panels.length);
    back.disabled = !canStepBack(state);
    const asking = showsReplies(comic, state);
    next.hidden = asking;
    replies.hidden = !asking;
    replies.style.setProperty(
      "--replies-at",
      `${asking ? repliesAt(page) : 0}ms`,
    );
    replies.innerHTML = asking
      ? page
          .replies!.map(
            (r) =>
              `<button type="button" class="ui-btn sc-reply" data-comic="reply" data-reply="${r.id}" aria-pressed="${state.picked[page.id] === r.id}"><span>${t(r.line)}</span></button>`,
          )
          .join("")
      : "";
    layer.dataset.page = page.id;
    // A page that is the title says it once: the head's words leave.
    layer.classList.toggle(
      "is-title",
      page.panels.some((panel) => panel.heading),
    );
    layer.dataset.shown = String(state.shown);
    music.follow(state, playNewest());
    scheduleAuto();
  };
  let closing = false;
  const close = (skipped: boolean) => {
    if (closing) return;
    closing = true;
    stage.enough();
    wait.over();
    clearTimeout(autoTimer);
    clearTimeout(holdTimer);
    document.removeEventListener("keydown", onKey, true);
    cues.close();
    music.close();
    soundscape.close();
    stopFitting();
    bubbles.close();
    // The game goes on at once; the comic fades off what is under it.
    finish({ picked: state.picked, skipped });
    const gone = () => {
      stage.close();
      layer.remove();
    };
    if (!stage.moving) return gone();
    layer.classList.add("is-closing");
    setTimeout(gone, CLOSE_MS);
  };
  const go = (to: ReaderState) => {
    // (Any step ends the wait for another: Back while the next page comes.)
    wait.over();
    if (!to.done && !stage.ready(to.page))
      return wait.until(
        (signal) => stage.until(to.page, signal),
        () => go(to),
      );
    const from = state.page;
    state = to;
    if (state.done) return close(false);
    draw();
    if (state.page !== from) turned?.(state.page);
  };
  const onKey = (event: KeyboardEvent) => {
    const keys: Record<string, () => void> = {
      ArrowRight: onward,
      ArrowLeft: () => go(stepBack(comic, state)),
      Escape: () => close(true),
    };
    // Space and Enter press the focused button; on the page they step on.
    if (
      (event.key === " " || event.key === "Enter") &&
      !(event.target instanceof HTMLButtonElement)
    )
      keys[event.key] = keys.ArrowRight;
    const act = keys[event.key];
    if (!act) return;
    event.preventDefault();
    event.stopPropagation();
    act();
  };
  // A tap anywhere on the comic may start the game's audio.
  layer.addEventListener("pointerdown", () => cues.unlock());
  layer.addEventListener("click", (event) => {
    const target = (event.target as HTMLElement).closest<HTMLElement>(
      "[data-comic]",
    );
    const action = target?.dataset.comic;
    // Skip leaves on a hold (below); pressed from the keyboard, at once.
    if (action === "skip") return event.detail === 0 ? close(true) : undefined;
    if (action === "auto") {
      autoOn = !autoOn;
      auto.setAttribute("aria-pressed", String(autoOn));
      return scheduleAuto();
    }
    if (action === "back") return go(stepBack(comic, state));
    if (action === "reply")
      return go(pick(comic, state, target!.dataset.reply!));
    if (action === "next") return onward();
    if ((event.target as HTMLElement).closest(".sc-pages")) onward();
  });
  // Hold Skip to leave: its block fills with cream while held (story.css);
  // let go before it fills and nothing happens.
  const letGo = () => {
    clearTimeout(holdTimer);
    skip.classList.remove("is-holding");
  };
  skip.addEventListener("pointerdown", (event) => {
    if (event.button > 0) return;
    skip.classList.add("is-holding");
    holdTimer = setTimeout(() => close(true), SKIP_HOLD_MS);
  });
  for (const type of ["pointerup", "pointerleave", "pointercancel"])
    skip.addEventListener(type, letGo);
  auto.setAttribute("aria-pressed", "false");
  document.addEventListener("keydown", onKey, true);
  document.body.append(layer);
  // (Some may have come since it was built.)
  buildReady();
  // (The backdrops first: the bubbles keep off whoever stands in one.)
  stage.paintBackdrops(layer);
  const bubbles = new ComicBubbles(comic, pages);
  const stopFitting = keepFitted(layer, (why) => {
    fitLettering(layer);
    bubbles.refit(why);
    aimShades(layer);
  });
  draw();
  stage.onPage((i) => {
    if (closing) return;
    build(i);
    stage.paintBackdrops(pages[i]);
    fitLettering(pages[i]);
    bubbles.built(i);
    aimShades(pages[i]);
  });
  next.focus({ preventScroll: true });
  return ended;
}
