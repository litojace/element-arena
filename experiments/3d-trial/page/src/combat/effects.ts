import * as THREE from "three";
import { jagged, Ribbons } from "./ribbons";
import { Sprites, type Shape } from "./sprites";

const V = THREE.Vector3;
const color = (hex: string, k = 1) => new THREE.Color(hex).multiplyScalar(k);
/** Voltkit's lightning is gold round white, as in the game; the storm's edges are its violet. */
export const SPARK = color("#ffb81f"),
  PALE = color("#fff0b8"),
  VIOLET = color("#8f7bff");

interface Mote {
  shape: Shape;
  light: boolean;
  at: THREE.Vector3;
  go: THREE.Vector3;
  age: number;
  life: number;
  size: [number, number];
  color: THREE.Color;
  alpha: number;
  fall: number;
  drag: number;
  turn: number;
  spin: number;
  seed: number;
  lie: "facing" | "flat" | "along";
}
interface Bolt {
  from: () => THREE.Vector3;
  to: () => THREE.Vector3;
  color: THREE.Color;
  wide: number;
  stray: number;
  power: number;
  age: number;
  life: number;
  path: THREE.Vector3[];
  branches: THREE.Vector3[][];
  redraw: number;
  halvings: number;
}

const spread = (k: number) => new V((Math.random() - 0.5) * 2 * k, (Math.random() - 0.5) * 2 * k, (Math.random() - 0.5) * 2 * k);
/** In quickly, out slowly: nothing appears or goes at full strength. */
const swell = (t: number, rise = 0.12) => (t < rise ? t / rise : (1 - (t - rise) / (1 - rise)) ** 1.5);

/** Lightning, sparks, smoke, rings: everything that is only light and air. */
export class Effects {
  readonly ribbons = new Ribbons();
  readonly light = new Sprites(900, true);
  readonly matter = new Sprites(500, false);
  /** The light a flash throws on grass, stones and Voltkit. */
  readonly lamp = new THREE.PointLight("#ffd97a", 0, 7, 1.6);
  /** 1 all of it, less on a weak phone: fewer sparks, never none. */
  plenty = 1;
  private motes: Mote[] = [];
  private bolts: Bolt[] = [];
  private lampPower = 0;
  private floor: (x: number, z: number) => number;

  constructor(scene: THREE.Scene, floor: (x: number, z: number) => number) {
    this.floor = floor;
    scene.add(this.ribbons.mesh, this.light.mesh, this.matter.mesh, this.lamp);
  }

  mote(m: Partial<Mote> & Pick<Mote, "shape" | "at" | "life" | "size" | "color">) {
    this.motes.push({ light: true, go: new V(), age: 0, alpha: 1, fall: 0, drag: 0, turn: 0, spin: 0, seed: Math.random(), lie: "facing", ...m, at: m.at.clone() });
  }

  bolt(from: () => THREE.Vector3, to: () => THREE.Vector3, o: Partial<Pick<Bolt, "color" | "wide" | "stray" | "power" | "life" | "halvings">> & { forks?: number } = {}) {
    this.bolts.push({ from, to, color: SPARK, wide: 0.13, stray: 0.4, power: 1.5, age: 0, life: 0.26, path: [], redraw: 0, halvings: 4, ...o, branches: Array.from({ length: Math.round((o.forks ?? 0) * this.plenty) }, () => []) });
  }

  shine(at: THREE.Vector3, power: number) {
    if (power < this.lampPower) return;
    this.lamp.position.copy(at);
    this.lampPower = power;
  }

  sparks(at: THREE.Vector3, n: number, speed: number, c = SPARK, along?: THREE.Vector3) {
    for (let i = 0; i < n * this.plenty; i++) {
      const go = spread(1).normalize().multiplyScalar(speed * (0.35 + 0.75 * Math.random()));
      go.y = Math.abs(go.y) * 0.9 + 0.6;
      if (along) go.addScaledVector(along, speed * 0.5);
      this.mote({ shape: "streak", lie: "along", at, go, life: 0.24 + 0.3 * Math.random(), size: [0.15, 0.03], color: Math.random() < 0.3 ? PALE : c, alpha: 1.7, fall: 11, drag: 2.4 });
    }
  }

  straw(at: THREE.Vector3, n: number, speed: number) {
    const straws = [color("#ffe19a"), color("#e2b65c"), color("#fff2c4")];
    for (let i = 0; i < n * this.plenty; i++) {
      const go = spread(1).multiplyScalar(speed);
      go.y = Math.abs(go.y) + speed * 0.5;
      this.mote({ shape: "bit", light: false, at: at.clone().add(spread(0.12)), go, life: 0.7 + 0.5 * Math.random(), size: [0.085, 0.075], color: straws[i % 3]!, fall: 7, drag: 2.2, turn: Math.random() * 6, spin: (Math.random() - 0.5) * 18, seed: 0.22 });
    }
  }

  dust(at: THREE.Vector3, n: number, out: number, size = 0.32, c = color("#c9b488")) {
    for (let i = 0; i < n * this.plenty; i++) {
      const a = Math.random() * 6.28,
        go = new V(Math.cos(a) * out, 0.35 + Math.random() * 0.5, Math.sin(a) * out);
      this.mote({ shape: "puff", light: false, at: at.clone().add(new V(go.x, 0, go.z).multiplyScalar(0.06)), go, life: 0.5 + 0.35 * Math.random(), size: [size * 0.45, size * (1 + 0.6 * Math.random())], color: c, alpha: 0.62, drag: 3.2, turn: a, spin: 0.8 });
    }
  }

  blades(at: THREE.Vector3, n: number, speed: number) {
    const greens = [color("#9cc24a"), color("#6f9e36"), color("#cfe06a")];
    for (let i = 0; i < n * this.plenty; i++) {
      const a = Math.random() * 6.28,
        r = Math.random() * 0.5;
      this.mote({ shape: "bit", light: false, at: at.clone().add(new V(Math.cos(a) * r, 0.1, Math.sin(a) * r)), go: new V(Math.cos(a) * speed, speed * (0.8 + Math.random()), Math.sin(a) * speed), life: 0.8 + 0.5 * Math.random(), size: [0.075, 0.07], color: greens[i % 3]!, fall: 8, drag: 2, turn: a, spin: 14 * (Math.random() - 0.5) });
    }
  }

  ring(at: THREE.Vector3, size: number, life: number, c = SPARK, alpha = 1.2) {
    this.mote({ shape: "ring", lie: "flat", at: at.clone().setY(this.floor(at.x, at.z) + 0.16), life, size: [size * 0.15, size], color: c, alpha });
  }

  /** What a shot does where it lands. */
  impact(at: THREE.Vector3, size: number, along?: THREE.Vector3) {
    this.mote({ shape: "flare", at, life: 0.2, size: [0.55 * size, 1.05 * size], color: PALE, alpha: 1.6, turn: Math.random() });
    this.mote({ shape: "glow", at, life: 0.3, size: [0.6 * size, 1.15 * size], color: SPARK, alpha: 0.85 });
    this.mote({ shape: "ring", at, life: 0.26, size: [0.15 * size, 0.75 * size], color: PALE, alpha: 0.9 });
    this.sparks(at, 9 * size, 5.5 + size, SPARK, along);
    for (let i = 0; i < Math.round(3 * size * this.plenty); i++) {
      const end = at.clone().add(spread(0.55 * size));
      this.bolt(() => at, () => end, { wide: 0.045, stray: 0.2, life: 0.18 + 0.1 * Math.random(), halvings: 3 });
    }
    this.shine(at, 16 * size);
  }

  /** A bolt out of the sky, and what it leaves on the ground. */
  thunder(at: THREE.Vector3, size: number) {
    const foot = at.clone().setY(this.floor(at.x, at.z) + 0.05),
      top = foot.clone().add(new V((Math.random() - 0.5) * 2.4, 9, (Math.random() - 0.5) * 2 - 1.2));
    this.bolt(() => top, () => foot, { wide: 0.34 * size, stray: 1.15, power: 2.1, life: 0.42, halvings: 5, forks: 4 });
    this.bolt(() => top, () => foot, { wide: 0.15 * size, stray: 1.7, power: 1.2, life: 0.34, halvings: 5, color: VIOLET });
    const mid = foot.clone().setY(foot.y + 0.35);
    this.mote({ shape: "flare", at: mid, life: 0.26, size: [1.3 * size, 2.5 * size], color: PALE, alpha: 1.5, turn: Math.random() });
    this.mote({ shape: "glow", at: mid, life: 0.45, size: [1.5 * size, 2.4 * size], color: SPARK, alpha: 0.9 });
    this.mote({ shape: "crack", lie: "flat", at: foot.clone().setY(foot.y + 0.14), life: 1.3, size: [1.25 * size, 1.45 * size], color: SPARK, alpha: 1.5, turn: Math.random() * 6 });
    this.ring(foot, 2.1 * size, 0.48);
    this.sparks(mid, 20 * size, 8, SPARK);
    this.dust(foot, 9 * size, 3, 0.5);
    this.blades(foot, 12 * size, 2.6);
    this.shine(mid, 60 * size);
  }

  private stepMotes(dt: number) {
    this.motes = this.motes.filter((m) => (m.age += dt) < m.life);
    for (const m of this.motes) {
      const t = m.age / m.life,
        into = m.light ? this.light : this.matter;
      m.go.multiplyScalar(Math.exp(-m.drag * dt));
      m.go.y -= m.fall * dt;
      m.at.addScaledVector(m.go, dt);
      m.turn += m.spin * dt;
      const ground = this.floor(m.at.x, m.at.z) + 0.03;
      if (m.fall && m.at.y < ground) {
        m.at.y = ground;
        m.go.multiplyScalar(0.3);
        m.go.y = Math.abs(m.go.y);
        m.spin *= 0.4;
      }
      const size = THREE.MathUtils.lerp(m.size[0], m.size[1], 1 - (1 - t) ** 2.4),
        a = m.alpha * swell(t, m.light ? 0.14 : 0.1);
      if (m.lie === "flat") into.flat(m.shape, m.at, size, m.color, a, m.turn, m.seed);
      else if (m.lie === "along") into.along(m.shape, m.at, m.go, m.size[0] * (0.5 + m.go.length() * 0.09), m.size[1], m.color, a);
      else into.facing(m.shape, m.at, size, m.color, a, m.turn, m.seed, m.shape === "bit" ? 0.3 : 1);
    }
  }

  private stepBolts(dt: number) {
    this.bolts = this.bolts.filter((b) => (b.age += dt) < b.life);
    for (const b of this.bolts) {
      const t = b.age / b.life;
      if ((b.redraw -= dt) <= 0) {
        b.redraw = 0.055;
        b.path = jagged(b.from(), b.to(), b.stray * (1 - 0.4 * t), b.halvings);
        b.branches = b.branches.map(() => {
          const s = b.path[Math.floor(b.path.length * (0.15 + 0.6 * Math.random()))]!,
            e = s.clone().add(spread(b.stray * 1.3));
          e.y = s.y - Math.random() * b.stray * 1.4;
          return jagged(s, e, b.stray * 0.3, 3);
        });
      }
      const k = b.power * swell(t, 0.1);
      this.ribbons.line(b.path, b.color, (u) => b.wide * (0.55 + 0.45 * Math.sin(Math.PI * Math.min(1, u * 0.9 + 0.12))), () => k);
      for (const f of b.branches) this.ribbons.line(f, b.color, (u) => b.wide * 0.5 * (1 - u), (u) => k * (1 - u * 0.6));
    }
  }

  /** draw: what else wants lines and lights this frame (shots in flight). */
  update(dt: number, camera: THREE.Camera, draw: () => void) {
    this.ribbons.begin();
    this.light.begin(camera);
    this.matter.begin(camera);
    this.stepBolts(dt);
    this.stepMotes(dt);
    draw();
    this.ribbons.end();
    this.light.end();
    this.matter.end();
    this.lampPower *= Math.exp(-dt * 9);
    if (this.lampPower < 0.05) this.lampPower = 0;
    this.lamp.intensity = this.lampPower;
  }
}
