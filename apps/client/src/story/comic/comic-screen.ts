/**
 * The comic screen: a story comic read page by page over whatever screen
 * opened it. Tap the page (or Next, Space, Enter, →) for the next panel;
 * Back (or ←) takes a step back; replies wait for a pick; Skip (or Esc)
 * ends it at once. Panels fade in (cut in with Reduce motion: story.css).
 *
 * Everything is painted and built when it opens (comic-actors.ts,
 * comic-panel.ts); reading it only shows and hides what was built.
 * Behind the story flag (story-flag.ts): no player can open it yet.
 */
import type { CharacterId } from "@arena/shared";
import { t } from "../../i18n";
import type { SkinLook } from "../../creature-design";
import type { Comic, ComicActor } from "./comic-types";
import { paintPoses, poseKey, type PoseOrder } from "./comic-actors";
import { buildPanel } from "./comic-panel";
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

/** Who "you" is in the panels: your champion, in the skin it wears. */
export interface ComicYou {
  champion: CharacterId;
  skin: SkinLook | null;
}

export interface ComicResult {
  /** The reply picked on each page that asked one, by page id. */
  picked: Readonly<Record<string, string>>;
  /** Ended with Skip rather than read to its end. */
  skipped: boolean;
}

/** Each actor as a pose order: "you" becomes your champion and skin. */
function orderFor(a: ComicActor, you: ComicYou): PoseOrder {
  const mine = a.who === "you";
  return {
    champion: mine ? you.champion : (a.who as CharacterId),
    skin: mine ? you.skin : null,
    pose: a.pose,
    at: a.at ?? 0.3,
    facing: a.facing ?? "down",
    shell: a.shell ?? false,
  };
}

const button = (className: string, label: string, action: string) =>
  `<button type="button" class="ui-btn ${className}" data-comic="${action}"><span>${label}</span></button>`;

/**
 * Open a comic and resolve once it is read or skipped. The comic's cast is
 * painted first (about a frame per pose); the screen shows once it is.
 */
export async function openComic(
  comic: Comic,
  you: ComicYou,
): Promise<ComicResult> {
  const actors = comic.pages.flatMap((p) =>
    p.panels.flatMap((panel) => panel.actors),
  );
  let poses = new Map<string, HTMLCanvasElement>();
  try {
    poses = await paintPoses(actors.map((a) => orderFor(a, you)));
  } catch (error) {
    // The words still read without their pictures.
    console.error(
      `comic ${comic.id}: the cast didn't paint (${you.champion}, ${you.skin?.skin ?? "own look"}): ${error instanceof Error ? error.message : String(error)}`,
    );
  }
  const cast = {
    pose: (a: ComicActor) => poses.get(poseKey(orderFor(a, you))),
  };

  const layer = document.createElement("section");
  layer.className = "story-comic";
  layer.setAttribute("role", "dialog");
  layer.setAttribute("aria-modal", "true");
  layer.setAttribute("aria-label", t("story.comic.label"));
  layer.dataset.comic = comic.id;
  layer.style.setProperty("--el", `var(--el-${comic.element})`);
  layer.innerHTML = `<header class="sc-head"><div class="sc-heading"><span class="sc-kicker">${t(comic.kicker)}</span><h2 class="sc-title">${t(comic.title)}</h2></div><span class="sc-pageno" aria-live="polite"></span>${button("sc-skip", t("story.comic.skip"), "skip")}</header><div class="sc-pages"></div><footer class="sc-foot">${button("sc-back", t("story.comic.back"), "back")}<div class="sc-go">${button("is-primary sc-next", t("story.comic.next"), "next")}<div class="sc-replies" role="group"></div></div></footer>`;
  const pagesBox = layer.querySelector<HTMLElement>(".sc-pages")!;
  const pages = comic.pages.map((page) => {
    const node = document.createElement("div");
    node.className = "sc-page";
    node.dataset.page = page.id;
    node.hidden = true;
    node.style.setProperty(
      "grid-template-columns",
      page.panels.map((p) => `minmax(0, ${p.width}fr)`).join(" "),
    );
    node.append(...page.panels.map((panel, i) => buildPanel(panel, cast, i)));
    pagesBox.append(node);
    return node;
  });
  for (const canvas of poses.values()) canvas.width = canvas.height = 0;

  const pageNo = layer.querySelector<HTMLElement>(".sc-pageno")!;
  const back = layer.querySelector<HTMLButtonElement>(".sc-back")!;
  const next = layer.querySelector<HTMLButtonElement>(".sc-next")!;
  const replies = layer.querySelector<HTMLElement>(".sc-replies")!;

  let state: ReaderState = startReading();
  let finish!: (result: ComicResult) => void;
  const ended = new Promise<ComicResult>((resolve) => (finish = resolve));

  const draw = () => {
    const page = comic.pages[state.page];
    pages.forEach((node, i) => {
      node.hidden = i !== state.page;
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
  };
  const close = (skipped: boolean) => {
    document.removeEventListener("keydown", onKey, true);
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
  document.addEventListener("keydown", onKey, true);
  draw();
  document.body.append(layer);
  next.focus({ preventScroll: true });
  return ended;
}
