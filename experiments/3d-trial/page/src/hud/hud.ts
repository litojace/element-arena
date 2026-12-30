import { ATTACKS, KIT, type Attack } from "../combat/kit";
import type { Height } from "../camera";
import type { Level } from "../render/quality";

const $ = <T extends HTMLElement>(id: string) => document.querySelector<T>(`#${id}`)!;

/** The words and buttons over the picture. Writes only what changed. */
export class Hud {
  private buttons = new Map(ATTACKS.map((a) => [a, document.querySelector<HTMLElement>(`[data-attack="${a}"]`)!]));
  private said = new Map<string, string>();

  constructor(o: { level(): void; sound(): boolean; center(): void; height(): Height; chat(): void }) {
    $("level").addEventListener("click", o.level);
    $("center").addEventListener("click", o.center);
    $("sound").addEventListener("click", () => $("sound").setAttribute("aria-pressed", String(o.sound())));
    $("height").addEventListener("click", () => this.stands(o.height()));
    $("chat").addEventListener("click", o.chat);
    setTimeout(() => this.seenHint(), 9000);
  }

  private once(key: string, value: string, write: () => void) {
    if (this.said.get(key) === value) return;
    this.said.set(key, value);
    write();
  }

  private stands(height: Height) {
    $("height").dataset.height = height;
  }

  show(height: Height) {
    this.stands(height);
    $("hud").hidden = false;
    $("loading").classList.add("gone");
    setTimeout(() => $("loading").remove(), 600);
  }

  seenHint() {
    $("hint").classList.add("gone");
  }

  turned(yes: boolean) {
    this.once("turned", String(yes), () => ($("center").hidden = !yes));
  }

  reading(fps: number, level: Level, auto: boolean) {
    this.once("fps", String(fps), () => ($("fps").textContent = String(fps)));
    const name = `${auto ? "AUTO · " : ""}${level.toUpperCase()}`;
    this.once("level", name, () => ($("level-name").textContent = name));
  }

  waits(wait: Record<Attack, number>) {
    for (const [a, b] of this.buttons) {
      // The basic attack is back before a number could be read.
      const left = a === "dart" ? 0 : wait[a];
      this.once(`${a} cooling`, String(left > 0), () => b.classList.toggle("cooling", left > 0));
      if (left <= 0) continue;
      const turn = `${((left / KIT[a].cooldown) * 100).toFixed(0)}%`,
        word = left < 1 ? left.toFixed(1) : String(Math.ceil(left));
      this.once(`${a} turn`, turn, () => b.style.setProperty("--cooldown", turn));
      this.once(`${a} word`, word, () => (b.querySelector("em")!.textContent = word));
    }
  }
}

export function loading(share: number) {
  $("loading-bar").style.transform = `scaleX(${share})`;
}

export function trouble(what: unknown) {
  $("loading-note").textContent = `This trial couldn't start: ${what instanceof Error ? what.message : String(what)}`;
}
