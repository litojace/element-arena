/**
 * The training's own bar at the top of the battle, where a match has its
 * clock: a pip for each step, and the way out, always in reach.
 */
import { t } from "../i18n";
import { button } from "../ui/components";

export class LessonBar {
  private readonly root = document.createElement("div");
  private step = -1;
  private on = true;

  constructor(
    host: HTMLElement,
    private readonly total: number,
    onSkip: () => void,
  ) {
    this.root.className = "training-bar";
    this.root.innerHTML = `<div class="training-pips" role="img">${"<i></i>".repeat(total)}</div>${button(t("training.skip"), { size: "s", icon: "leave", attrs: { class: "training-skip", "data-training-skip": true } })}`;
    this.root
      .querySelector("[data-training-skip]")!
      .addEventListener("click", onSkip);
    host.append(this.root);
  }
  show(step: number, on: boolean) {
    if (on !== this.on) this.root.classList.toggle("is-off", !(this.on = on));
    if (step === this.step) return;
    this.step = step;
    const pips = this.root.querySelector(".training-pips")!;
    pips.setAttribute(
      "aria-label",
      t("training.count", {
        n: Math.min(step + 1, this.total),
        total: this.total,
      }),
    );
    Array.from(pips.children).forEach((pip, i) => {
      pip.className = i < step ? "is-done" : i === step ? "is-now" : "";
    });
  }
  remove() {
    this.root.remove();
  }
}
