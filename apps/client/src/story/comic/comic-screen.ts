/**
 * The comic screen: a story comic read page by page over whatever screen
 * opened it, as a motion comic. Tap the page (or Next, Space, Enter, →) for
 * the next panel; Back (or ←) takes a step back; replies wait for a pick;
 * Auto turns panels by itself once each has played and been read; Skip (or
 * Esc) ends it at once.
 *
 * The newest panel plays: its rigs move, its camera drifts, its words pop
 * in (comic-stage.ts, story.css). Panels fade in; with Reduce motion they
 * only fade, holding their stills.
 *
 * Everything is painted when it opens; reading it only shows, hides and
 * plays what was made. Behind the story flag (story-flag.ts): no player can
 * open it yet.
 */
import { t } from "../../i18n";
import type { Comic } from "./comic-types";
import { buildPanel } from "./comic-panel";
import { ComicStage, type ComicYou } from "./comic-stage";
import { panelMs } from "./comic-timing";
import {
  canStepBack,
  pagesOnPath,
  pick,
  showsReplies,
  startReading,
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

const button = (className: string, label: string, action: string) =>
  `<button type="button" class="ui-btn ${className}" data-comic="${action}"><span>${label}</span></button>`;

/** The comic's markup: head, every page built, foot. */
function buildLayer(comic: Comic, stage: ComicStage) {
  const layer = document.createElement("section");
  layer.className = "story-comic";
  layer.classList.toggle("is-moving", stage.moving);
  layer.setAttribute("role", "dialog");
  layer.setAttribute("aria-modal", "true");
  layer.setAttribute("aria-label", t("story.comic.label"));
  layer.dataset.comic = comic.id;
  layer.style.setProperty("--el", `var(--el-${comic.element})`);
  layer.innerHTML = `<header class="sc-head"><div class="sc-heading"><span class="sc-kicker">${t(comic.kicker)}</span><h2 class="sc-title">${t(comic.title)}</h2></div><span class="sc-pageno" aria-live="polite"></span><div class="sc-tools">${button("sc-auto", t("story.comic.auto"), "auto")}${button("sc-skip", t("story.comic.skip"), "skip")}</div></header><div class="sc-pages"></div><footer class="sc-foot">${button("sc-back", t("story.comic.back"), "back")}<div class="sc-go">${button("is-primary sc-next", t("story.comic.next"), "next")}<div class="sc-replies" role="group"></div></div></footer>`;
  const box = layer.querySelector<HTMLElement>(".sc-pages")!;
  const pages = comic.pages.map((page) => {
    const node = document.createElement("div");
    node.className = "sc-page";
    node.dataset.page = page.id;
    node.style.setProperty(
      "grid-template-columns",
      page.panels.map((p) => `minmax(0, ${p.width}fr)`).join(" "),
    );
    node.append(
      ...page.panels.map((panel, i) =>
        buildPanel(panel, { pose: (a) => stage.still(a) }, i),
      ),
    );
    box.append(node);
    return node;
  });
  return { layer, pages };
}

/**
 * Open a comic and resolve once it is read or skipped. The cast is painted
 * first (comic-stage.ts); the screen shows once it is.
 */
export async function openComic(
  comic: Comic,
  you: ComicYou,
): Promise<ComicResult> {
  const stage = await ComicStage.open(comic, you);
  const { layer, pages } = buildLayer(comic, stage);
  const pageNo = layer.querySelector<HTMLElement>(".sc-pageno")!;
  const auto = layer.querySelector<HTMLButtonElement>(".sc-auto")!;
  const back = layer.querySelector<HTMLButtonElement>(".sc-back")!;
  const next = layer.querySelector<HTMLButtonElement>(".sc-next")!;
  const replies = layer.querySelector<HTMLElement>(".sc-replies")!;

  let state: ReaderState = startReading();
  let autoOn = false;
  let autoTimer: ReturnType<typeof setTimeout> | undefined;
  let playing: HTMLElement | undefined;
  let finish!: (result: ComicResult) => void;
  const ended = new Promise<ComicResult>((resolve) => (finish = resolve));

  /** The newest panel plays; the one before goes back to its stills. */
  const playNewest = () => {
    const panel = comic.pages[state.page].panels[state.shown - 1];
    const node =
      pages[state.page].querySelectorAll<HTMLElement>(".sc-panel")[
        state.shown - 1
      ];
    if (node === playing) return;
    playing?.classList.remove("is-live", "is-playing");
    playing = node;
    node.classList.add("is-playing");
    stage.play(panel, node);
  };
  /** With Auto on, the next step once this panel has played and been read. */
  const scheduleAuto = () => {
    clearTimeout(autoTimer);
    if (!autoOn || waitsForReply(comic, state)) return;
    const panel = comic.pages[state.page].panels[state.shown - 1];
    autoTimer = setTimeout(
      () => go(stepOn(comic, state)),
      panelMs(panel, (key) => t(key as never)),
    );
  };
  const draw = () => {
    const page = comic.pages[state.page];
    pages.forEach((node, i) => {
      node.classList.toggle("is-current", i === state.page);
      if (i === state.page)
        node.querySelectorAll<HTMLElement>(".sc-panel").forEach((panel, p) => {
          panel.classList.toggle("is-shown", p < state.shown);
        });
    });
    const path = pagesOnPath(comic, state);
    pageNo.textContent = t("story.comic.page", {
      page: path.indexOf(page) + 1,
      pages: path.length,
    });
    back.disabled = !canStepBack(state);
    const asking = showsReplies(comic, state);
    next.hidden = asking;
    replies.hidden = !asking;
    replies.innerHTML = asking
      ? page
          .replies!.map(
            (r) =>
              `<button type="button" class="ui-btn sc-reply" data-comic="reply" data-reply="${r.id}" aria-pressed="${state.picked[page.id] === r.id}"><span>${t(r.line)}</span></button>`,
          )
          .join("")
      : "";
    layer.dataset.page = page.id;
    layer.dataset.shown = String(state.shown);
    playNewest();
    scheduleAuto();
  };
  const close = (skipped: boolean) => {
    clearTimeout(autoTimer);
    document.removeEventListener("keydown", onKey, true);
    stage.close();
    layer.remove();
    finish({ picked: state.picked, skipped });
  };
  const go = (to: ReaderState) => {
    state = to;
    if (state.done) return close(false);
    draw();
  };
  const onKey = (event: KeyboardEvent) => {
    const keys: Record<string, () => void> = {
      ArrowRight: () => go(stepOn(comic, state)),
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
  layer.addEventListener("click", (event) => {
    const target = (event.target as HTMLElement).closest<HTMLElement>(
      "[data-comic]",
    );
    const action = target?.dataset.comic;
    if (action === "skip") return close(true);
    if (action === "auto") {
      autoOn = !autoOn;
      auto.setAttribute("aria-pressed", String(autoOn));
      return scheduleAuto();
    }
    if (action === "back") return go(stepBack(comic, state));
    if (action === "reply")
      return go(pick(comic, state, target!.dataset.reply!));
    if (action === "next") return go(stepOn(comic, state));
    // A tap on the page goes on, unless a reply is waiting to be picked.
    if (
      (event.target as HTMLElement).closest(".sc-pages") &&
      !waitsForReply(comic, state)
    )
      go(stepOn(comic, state));
  });
  auto.setAttribute("aria-pressed", "false");
  document.addEventListener("keydown", onKey, true);
  document.body.append(layer);
  stage.paintBackdrops(layer);
  draw();
  next.focus({ preventScroll: true });
  return ended;
}
