/**
 * Getting started: a short guide for a new player's first minutes. Four
 * steps, in the order that gets them to a fun moment and something to keep
 * fast: a match against a bot, the story's first stage, the first boss, and
 * wearing what it gave them.
 *
 * It shows on the Lobby (in the Journey card's place) for a new account,
 * until every step is done or the player hides it; Settings → Help brings it back.
 * Steps the server already knows about (a won story stage, a Cragmuff clear,
 * something worn)
 * come from the account; the rest (a bot match finished)
 * are remembered per account in this browser, like seen rewards.
 *
 * Markup and rules only; main.ts wires the actions.
 */
import { esc, panel, button, tag, actionBar, actions } from "./ui/components";
import { menuIcon, type IconName } from "./menu-icons";
import { lockBadge, unlockOf, type Feature } from "./feature-unlocks";
import { t } from "./i18n";
import { storyScreensAllowed } from "./story/story-flag";
import "./getting-started.css";

export type GuideStep = "bot" | "story" | "raid" | "wear";
export const GUIDE_STEPS: {
  id: GuideStep;
  title: string;
  hint: string;
  icon: IconName;
}[] = [
  {
    id: "bot",
    title: t("welcome.guide.bot.title"),
    hint: t("welcome.guide.bot.hint"),
    icon: "bot",
  },
  {
    id: "story",
    title: t("welcome.guide.story.title"),
    hint: t("welcome.guide.story.hint"),
    icon: "book",
  },
  {
    id: "raid",
    title: t("welcome.guide.raid.title"),
    hint: t("welcome.guide.raid.hint"),
    icon: "bestiary",
  },
  {
    id: "wear",
    title: t("welcome.guide.wear.title"),
    hint: t("welcome.guide.wear.hint"),
    icon: "wardrobe",
  },
];

/** The steps there are for whoever is signed in: the story's only where the
 *  server has opened it to them (feature-unlocks.ts). */
const stepsNow = () =>
  GUIDE_STEPS.filter((s) => s.id !== "story" || storyScreensAllowed());

/** What this browser remembers for an account. */
export interface GuideSave {
  /** Steps done (kept even if what proved it changes later). */
  done: Partial<Record<GuideStep, true>>;
  /** The guide was shown once: it stays until done or hidden. */
  started?: boolean;
  /** The player hid it (Settings → Help shows it again). */
  hidden?: boolean;
}
/** What the account itself says (from the server). */
export interface GuideFacts {
  /** Player level, or undefined while the account loads. */
  level: number | undefined;
  /** A story stage has been won. */
  storyBegun: boolean;
  cragmuffClears: number;
  /** Something worn in an appearance slot, or a title. */
  wearing: boolean;
}
export interface GuideView {
  done: Record<GuideStep, boolean>;
  count: number;
  /** How many steps there are for this player. */
  total: number;
  /** The first step not done yet, or null when all are. */
  next: GuideStep | null;
  /** Shown on the Lobby now. */
  active: boolean;
}

/** New accounts start the guide on their own; older ones from Settings → Help. */
export const GUIDE_NEW_LEVEL = 5;
const KEY = (account: string) => `arena-guide:${account}`;

/** The guide as it was before the story was one of its steps: who had finished
 *  it then isn't sent back to it. */
const finishedBeforeStory = (raw: { steps?: unknown; done: object }) =>
  raw.steps === undefined &&
  GUIDE_STEPS.every(
    ({ id }) => id === "story" || (raw.done as GuideSave["done"])[id] === true,
  );

export function loadGuide(account: string | undefined): GuideSave {
  if (!account) return { done: {} };
  try {
    const raw = JSON.parse(localStorage.getItem(KEY(account)) ?? "null");
    if (
      raw &&
      typeof raw === "object" &&
      raw.done &&
      typeof raw.done === "object"
    )
      return {
        done: Object.fromEntries(
          GUIDE_STEPS.filter(
            (s) =>
              raw.done[s.id] === true ||
              (s.id === "story" && finishedBeforeStory(raw)),
          ).map((s) => [s.id, true]),
        ),
        started: raw.started === true,
        hidden: raw.hidden === true,
      };
  } catch {
    /* Optional: a fresh guide. */
  }
  return { done: {} };
}
export function saveGuide(account: string | undefined, save: GuideSave) {
  if (!account) return;
  try {
    localStorage.setItem(
      KEY(account),
      JSON.stringify({ ...save, steps: GUIDE_STEPS.length }),
    );
  } catch {
    /* Private mode: the guide forgets on reload. */
  }
}

/** The account's facts fold into the save, so a step never comes undone. */
export function settleGuide(save: GuideSave, facts: GuideFacts): GuideSave {
  const done = { ...save.done };
  if (facts.storyBegun) done.story = true;
  if (facts.cragmuffClears > 0) done.raid = true;
  if (facts.wearing) done.wear = true;
  const all = stepsNow().every((s) => done[s.id]);
  // A new account starts it; one that was shown keeps it.
  const started =
    save.started ||
    (!all &&
      !save.hidden &&
      facts.level !== undefined &&
      facts.level <= GUIDE_NEW_LEVEL);
  return { ...save, done, started };
}

export function guideView(save: GuideSave): GuideView {
  const done = Object.fromEntries(
    GUIDE_STEPS.map((s) => [s.id, !!save.done[s.id]]),
  ) as Record<GuideStep, boolean>;
  const steps = stepsNow();
  const count = steps.filter((s) => done[s.id]).length;
  const next = steps.find((s) => !done[s.id])?.id ?? null;
  return {
    done,
    count,
    total: steps.length,
    next,
    active: !!save.started && !save.hidden && next !== null,
  };
}

const stepOf = (id: GuideStep) => GUIDE_STEPS.find((s) => s.id === id)!;
const progressDots = (v: GuideView) =>
  `<span class="guide-dots" aria-hidden="true">${stepsNow()
    .map(
      (s) =>
        `<i class="${v.done[s.id] ? "is-done" : s.id === v.next ? "is-next" : ""}"></i>`,
    )
    .join("")}</span>`;

/**
 * The Lobby's corner button in a party (lobby-screen.ts), in the Journey
 * star's place: a flag, the steps done ("1/3") and the pips. Its label
 * names the next step.
 */
export function guideStar(v: GuideView) {
  const next = v.next ? stepOf(v.next) : undefined;
  const kicker = t("welcome.guide.cardKicker", {
    count: v.count,
    total: v.total,
  });
  return {
    html: `<i class="lobby-star-icon" aria-hidden="true"></i><b class="lobby-star-tier">${v.count}/${v.total}</b>${progressDots(v)}`,
    label: `${kicker} · ${next?.title ?? t("welcome.guide.allDone")}`,
    spark: 0,
  };
}

/** The Lobby card (in the Journey star's place): the next step. */
export function guideCard(v: GuideView) {
  const next = v.next ? stepOf(v.next) : undefined;
  return `<span class="lobby-card-kicker">${t("welcome.guide.cardKicker", { count: v.count, total: v.total })}</span><b>${esc(next?.title ?? t("welcome.guide.allDone"))}</b>${progressDots(v)}`;
}

/**
 * The sheet: every step, the next one first to act on, and Hide. A step
 * whose feature is still locked at the player's level (`locks`: the boss,
 * until the first win's level) shows the padlock in Go's place.
 */
export function guideMarkup(
  v: GuideView,
  locks: Partial<Record<GuideStep, Feature>> = {},
) {
  const rows = stepsNow()
    .map((s, i) => {
      const done = v.done[s.id],
        next = s.id === v.next,
        lock = locks[s.id];
      const action = done
        ? tag(t("welcome.guide.done"), "ok")
        : lock
          ? `<span role="img" aria-label="${t("welcome.guide.opensAt", { level: unlockOf(lock).level })}">${lockBadge(lock)}</span>`
          : button(t("welcome.guide.go"), {
              icon: "enter",
              size: "s",
              kind: next ? "primary" : "default",
              attrs: {
                "data-guide-go": s.id,
                "aria-label": t("welcome.guide.goAria", { step: s.title }),
              },
            });
      return `<li class="guide-step${done ? " is-done" : ""}${next ? " is-next" : ""}"><span class="guide-step-mark" aria-hidden="true">${done ? menuIcon("check") : i + 1}</span><span class="guide-step-icon" aria-hidden="true">${menuIcon(s.icon)}</span><span class="guide-step-text"><b>${esc(s.title)}</b><small>${esc(s.hint)}</small></span><span class="guide-step-act">${action}</span></li>`;
    })
    .join("");
  const body =
    v.next === null
      ? `<p class="guide-lead">${t("welcome.guide.leadDone")}</p><ol class="guide-steps">${rows}</ol>`
      : `<p class="guide-lead">${t("welcome.guide.lead")}</p><ol class="guide-steps">${rows}</ol>`;
  const foot = actionBar(
    `<small class="ui-note">${t(v.active ? "welcome.guide.footDone" : "welcome.guide.footHidden", { count: v.count, total: v.total })}</small>`,
    actions(
      v.active
        ? button(t("welcome.guide.hide"), {
            icon: "cancel",
            attrs: { "data-guide-hide": true },
          })
        : v.next
          ? button(t("welcome.guide.show"), {
              icon: "home",
              attrs: { "data-guide-show": true },
            })
          : "",
    ),
  );
  return panel({
    kind: "sheet",
    title: t("welcome.guide.title"),
    kicker: t("welcome.guide.kicker", {
      count: v.count,
      total: v.total,
    }),
    body,
    foot,
    attrs: { "data-guide": true },
  });
}
