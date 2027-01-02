/**
 * The orbs' facts (owner, 2 Jan 2027: too important for a passing line):
 * once the green orb is taken, time stops, the match is dimmed, and a panel
 * says one thing at a time until the player presses Next. It is made with
 * the training, behind the loading, and only shown in the fight.
 */
import { t } from "../i18n";
import { byPointer } from "../input/click-origin";
import { pressOnLift } from "../input/press-on-lift";
import { MatchThumb } from "../results/screen/match-thumb";
import { button, esc } from "../ui/components";
import { focusSheet } from "../ui/hub-panel";
import { healPicture, onePicture, whenPicture } from "./orb-facts-art";
import { ORB_WORDS } from "./orb-rules";
import { PAD, watchPad } from "./pad-press";

const FACTS = [
  { id: "heal", picture: healPicture },
  { id: "one", picture: onePicture },
  { id: "when", picture: whenPicture },
] as const;
/** A page is up this long before it can be turned, the first one longer: it
 *  comes up under a hand that is still playing (ms). */
const TURN_MS = 250,
  FIRST_MS = 700;
/** Fading out (themes/poster/training-facts.css; ms). */
const GONE_MS = 200;
const KEYS = ["Enter", "Space", "ArrowRight"];

export class OrbFacts {
  private readonly root = document.createElement("div");
  private readonly pages: HTMLElement[];
  private readonly next: HTMLButtonElement;
  private page = 0;
  private pageAt = 0;
  private stop?: () => void;

  constructor(
    private readonly host: HTMLElement,
    /** Another question lies over the panel: it answers nothing then. */
    private readonly covered: () => boolean,
  ) {
    this.root.className = "training-facts";
    this.root.hidden = true;
    this.root.innerHTML = `<section class="ui-modal tf-panel" role="dialog" aria-modal="true" aria-label="${esc(t("training.facts.kicker"))}"><div class="tf-pages" aria-live="polite">${FACTS.map(factPage).join("")}</div><footer class="tf-foot"><span class="tf-dots" aria-hidden="true">${"<i></i>".repeat(FACTS.length)}</span>${button(t("welcome.tour.next"), { kind: "primary", attrs: { "data-facts-next": true } })}</footer></section>`;
    this.pages = Array.from(this.root.querySelectorAll(".tf-page"));
    this.next = this.root.querySelector("[data-facts-next]")!;
    pressOnLift(this.root);
    this.host.append(this.root);
  }

  /** Show them; resolves once the last is read. */
  show(pad: boolean): Promise<void> {
    return new Promise((read) => {
      const thumb = new MatchThumb(performance.now());
      const turn = () => {
        const soon = this.page ? TURN_MS : FIRST_MS;
        if (this.covered() || performance.now() - this.pageAt < soon) return;
        if (this.page < FACTS.length - 1) return this.turnTo(this.page + 1);
        this.leave();
        read();
      };
      const down = () => thumb.down(performance.now());
      const click = (event: MouseEvent) => {
        // (A screen reader always means it.)
        const meant = !byPointer(event) || thumb.takeClick() === "meant";
        if (meant && this.next.contains(event.target as Node)) turn();
      };
      const key = (event: KeyboardEvent) => {
        if (this.covered() || !KEYS.includes(event.code)) return;
        event.preventDefault();
        event.stopPropagation();
        if (!event.repeat) turn();
      };
      this.root.addEventListener("pointerdown", down);
      this.root.addEventListener("click", click);
      document.addEventListener("keydown", key, true);
      const padOff = watchPad((i) => void (i === PAD.A && turn()));
      this.stop = () => {
        document.removeEventListener("keydown", key, true);
        padOff();
      };
      if (pad) this.next.insertAdjacentHTML("beforeend", "<kbd>A</kbd>");
      this.root.hidden = false;
      this.turnTo(0);
      focusSheet(this.root.querySelector(".tf-panel")!, this.next);
      // (Laid out once unseen, so that it fades in.)
      void this.root.offsetWidth;
      this.root.classList.add("is-on");
    });
  }

  private turnTo(page: number) {
    this.page = page;
    this.pageAt = performance.now();
    this.pages.forEach((el, i) => el.classList.toggle("is-on", i === page));
    this.root
      .querySelectorAll(".tf-dots > i")
      .forEach((dot, i) => dot.classList.toggle("is-on", i === page));
    const last = page === FACTS.length - 1;
    this.next.querySelector("span")!.textContent = t(
      last ? "welcome.tour.done" : "welcome.tour.next",
    );
  }
  /** It still takes taps while it fades: none falls through to the fight. */
  private leave() {
    this.stop?.();
    this.root.classList.remove("is-on");
    setTimeout(() => this.root.remove(), GONE_MS);
  }
  remove() {
    this.stop?.();
    this.root.remove();
  }
}

function factPage({ id, picture }: (typeof FACTS)[number]) {
  return `<article class="tf-page"><div class="tf-art">${picture()}</div><div class="tf-words"><span class="ui-kicker">${esc(t("training.facts.kicker"))}</span><h2 class="ui-title">${esc(t(`training.facts.${id}.title`, ORB_WORDS))}</h2><p>${esc(t(`training.facts.${id}.text`, ORB_WORDS))}</p></div></article>`;
}
