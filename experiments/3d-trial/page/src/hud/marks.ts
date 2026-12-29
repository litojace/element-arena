import * as THREE from "three";
import type { Dummy } from "../combat/dummy";

interface Number3D {
  el: HTMLElement;
  at: THREE.Vector3;
  age: number;
  drift: number;
  big: boolean;
}

/** What floats over the world in words and bars: damage and the dummies' health. */
export class Marks {
  private box = document.querySelector<HTMLElement>("#marks")!;
  private numbers: Number3D[];
  private next = 0;
  private bars: { el: HTMLElement; fill: HTMLElement; shown: number }[];
  private width = 1;
  private height = 1;

  constructor(private dummies: Dummy[]) {
    this.bars = dummies.map((d) => {
      const el = this.make("div", "health"),
        fill = document.createElement("i");
      el.append(fill);
      return { el, fill, shown: d.full };
    });
    // After the bars, so a number is never behind one.
    this.numbers = Array.from({ length: 14 }, () => ({ el: this.make("b", "damage"), at: new THREE.Vector3(), age: 9, drift: 0, big: false }));
  }

  private make(tag: string, name: string) {
    const el = document.createElement(tag);
    el.className = name;
    el.style.opacity = "0";
    this.box.append(el);
    return el;
  }

  size(width: number, height: number) {
    this.width = width;
    this.height = height;
  }

  damage(at: THREE.Vector3, amount: number, big: boolean) {
    const n = this.numbers[this.next++ % this.numbers.length]!;
    n.el.textContent = String(amount);
    n.el.className = big ? "damage big" : "damage";
    n.at.copy(at);
    n.age = 0;
    n.big = big;
    // Neighbours in time fly apart, so four quick blows are four numbers.
    n.drift = [-30, 26, -8, 44][this.next % 4]! + (Math.random() - 0.5) * 12;
  }

  private place(el: HTMLElement, p: THREE.Vector3, camera: THREE.Camera, dx: number, dy: number, scale: number, alpha: number) {
    const s = p.clone().project(camera);
    const on = s.z < 1 && alpha > 0.01;
    el.style.opacity = on ? alpha.toFixed(2) : "0";
    if (on) el.style.transform = `translate(${((s.x * 0.5 + 0.5) * this.width + dx).toFixed(1)}px, ${((0.5 - s.y * 0.5) * this.height + dy).toFixed(1)}px) translate(-50%, -50%) scale(${scale.toFixed(3)})`;
  }

  update(dt: number, camera: THREE.Camera) {
    for (const n of this.numbers) {
      if (n.age > 1) continue;
      n.age += dt;
      const t = Math.min(1, n.age / 0.95),
        pop = t < 0.12 ? 0.5 + (t / 0.12) * 0.85 : 1 + 0.35 * Math.exp(-(t - 0.12) * 16),
        fade = t < 0.08 ? t / 0.08 : 1 - THREE.MathUtils.smoothstep(t, 0.6, 1);
      this.place(n.el, n.at, camera, n.drift * t, -58 * (1 - (1 - t) ** 2.2), pop, fade);
    }
    this.dummies.forEach((d, i) => {
      const b = this.bars[i]!;
      b.shown += (d.hp - b.shown) * (1 - Math.exp(-dt * 14));
      b.fill.style.transform = `scaleX(${(b.shown / d.full).toFixed(3)})`;
      const p = d.root.position.clone();
      p.y += 2.2;
      this.place(b.el, p, camera, 0, 0, 1, d.down ? Math.max(0, 1 - (2.6 - d.down) * 3) : 1);
    });
  }
}
