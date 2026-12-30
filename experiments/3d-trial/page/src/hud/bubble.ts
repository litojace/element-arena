import * as THREE from "three";
import { onScreen, type Screen } from "./place";

const EDGE = 10;

/** His words, in a bubble at his cheek. The whole line keeps its place while its letters come out. */
export class Bubble {
  private box = document.querySelector<HTMLElement>("#bubble")!;
  private out = document.createElement("span");
  private coming = document.createElement("span");
  private words = "";
  private said = -1;
  private size = { width: 0, height: 0 };

  constructor() {
    this.coming.className = "coming";
    this.box.querySelector("p")!.append(this.out, this.coming);
  }

  /** At his cheek, on the camera's right; where the screen is too narrow for that, over his crown. */
  update(now: { words: string; said: number } | null, { cheek, crown }: { cheek: THREE.Vector3; crown: THREE.Vector3 }, camera: THREE.Camera, screen: Screen) {
    this.box.classList.toggle("shown", now !== null);
    if (!now) return;
    if (now.words !== this.words || now.said !== this.said) {
      const fresh = now.words !== this.words;
      [this.words, this.said] = [now.words, now.said];
      this.out.textContent = now.words.slice(0, now.said);
      this.coming.textContent = now.words.slice(now.said);
      if (fresh) this.size = { width: this.box.offsetWidth, height: this.box.offsetHeight };
    }
    const beside = onScreen(cheek, camera, screen),
      over = onScreen(crown, camera, screen);
    if (!beside || !over) return;
    const room = screen.width - this.size.width - EDGE,
      p = beside.x <= room ? beside : over,
      x = Math.max(EDGE, Math.min(p.x, room)),
      y = Math.max(p.y - this.size.height, EDGE);
    this.box.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
  }
}
