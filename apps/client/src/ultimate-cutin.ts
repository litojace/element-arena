import type { Fighter } from "@arena/shared";
import { portraitAvatar } from "./portraits";
import {
  setHudAttribute,
  setHudHidden,
  setHudMarkup,
  setHudStyle,
  setHudText,
} from "./hud-dom";
import { CUT_IN_MS, type UltimateRole } from "./ultimate-moment";

/**
 * The ultimate's cut-in (ultimate-moment.ts): a slanted band at the top
 * edge of the court, under the score badge, with the champion's portrait
 * and the ultimate's name, for about 0.8 s. Yours and your team's come in
 * from the left, the other side's from the right; a new ultimate replaces
 * the one showing, never stacks. It is DOM, so it costs the battle's GPU
 * nothing, and moves by transform and opacity alone (the Poster look:
 * themes/poster/ult-cutin.css).
 *
 * Portraits are pictures (`<img>`, fighter-art.ts svgPicture) made and
 * decoded when the fighters join, never when the ultimate goes off: each
 * one draws a whole SVG fighter, and art loading mid-fight stalls the
 * frame it lands in (tests/visual/match-flow-budget.spec.ts).
 */
type Seat = Pick<
  Fighter,
  "id" | "character" | "raidLook" | "championLooks" | "raidClears" | "raidBoss"
>;

export class UltimateCutIn {
  readonly root: HTMLElement;
  private readonly band: HTMLElement;
  private readonly portrait: HTMLElement;
  private readonly title: HTMLElement;
  private readonly who: HTMLElement;
  /** Each seat's portrait: its look, and the picture made for it. */
  private readonly pictures = new Map<
    string,
    { look: string; markup: string }
  >();
  private beat = "a";
  private hideTimer: ReturnType<typeof setTimeout> | undefined;

  constructor(parent: HTMLElement) {
    const root = document.createElement("div");
    root.id = "ult-cutin";
    root.className = "ult-cutin";
    root.hidden = true;
    // The name is in the battle already (the caster's skill); a screen
    // reader gets no extra announcement every ultimate.
    root.setAttribute("aria-hidden", "true");
    root.innerHTML =
      '<div class="ult-cutin-band"><span class="ult-cutin-portrait"></span><span class="ult-cutin-words"><b class="ult-cutin-name"></b><small class="ult-cutin-who"></small></span></div>';
    parent.append(root);
    this.root = root;
    this.band = root.querySelector(".ult-cutin-band")!;
    // It goes when its sweep ends (CSS), so it lasts as long as the
    // animation does, wherever the page's clock is.
    this.band.addEventListener("animationend", (e) => {
      if (e.target === this.band) this.hide();
    });
    this.portrait = root.querySelector(".ult-cutin-portrait")!;
    this.title = root.querySelector(".ult-cutin-name")!;
    this.who = root.querySelector(".ult-cutin-who")!;
  }

  /**
   * Make (once per look) and decode each seat's portrait. Called with every
   * snapshot: a seat whose look has not changed costs one comparison.
   */
  prepare(players: readonly Seat[]) {
    for (const p of players) {
      if (p.raidBoss) continue;
      const skin = p.championLooks?.[p.character];
      const look = `${p.character}|${skin?.skin ?? ""}|${skin?.stage ?? ""}|${p.raidLook?.skin ?? ""}`;
      if (this.pictures.get(p.id)?.look === look) continue;
      const markup = portraitAvatar(p, `ult-${p.id}`, true);
      this.pictures.set(p.id, { look, markup });
      // Decode it now, so showing it later paints at once.
      const src = /src="([^"]+)"/.exec(markup)?.[1];
      if (src && typeof Image !== "undefined") {
        const img = new Image();
        img.src = src;
        void img.decode?.().catch(() => {});
      }
    }
  }

  /** Show the cut-in for `caster`'s ultimate `name`, in `color`. */
  show(
    caster: string,
    name: string,
    who: string,
    color: number,
    role: UltimateRole,
  ) {
    const picture = this.pictures.get(caster);
    if (picture) setHudMarkup(this.portrait, picture.markup);
    setHudHidden(this.portrait, !picture);
    setHudText(this.title, name.toUpperCase());
    setHudText(this.who, who);
    setHudStyle(
      this.root,
      "--ult-color",
      `#${(color & 0xffffff).toString(16).padStart(6, "0")}`,
    );
    setHudAttribute(
      this.root,
      "data-side",
      role === "enemy" ? "right" : "left",
    );
    setHudAttribute(this.root, "data-role", role);
    // Two identical animations, taken in turn: switching restarts it from
    // the start without reading layout (themes/poster/ult-cutin.css).
    this.beat = this.beat === "a" ? "b" : "a";
    setHudAttribute(this.root, "data-beat", this.beat);
    setHudHidden(this.root, false);
    this.watch(CUT_IN_MS * 2);
  }
  /** In case no sweep runs to tell it to go (its stylesheet missing): it
   * goes anyway once nothing animates it. */
  private watch(ms: number) {
    clearTimeout(this.hideTimer);
    this.hideTimer = setTimeout(() => {
      if (this.band.getAnimations().length) this.watch(ms);
      else this.hide();
    }, ms);
  }

  hide() {
    clearTimeout(this.hideTimer);
    this.hideTimer = undefined;
    setHudHidden(this.root, true);
  }

  /** A new match: forget the seats (their ids are reused). */
  reset() {
    this.hide();
    this.pictures.clear();
  }
}
