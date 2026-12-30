import * as THREE from "three";
import type { Hero } from "../hero/hero";
import { layout } from "../world/layout";
import { moment } from "../world/moment";
import type { Dummy } from "./dummy";
import { PALE, SPARK, type Effects } from "./effects";
import { ATTACKS, KIT, type Attack } from "./kit";
import { jagged } from "./ribbons";

const V = THREE.Vector3;

interface Shot {
  kind: "dart" | "lance";
  at: THREE.Vector3;
  way: THREE.Vector3;
  left: number;
  age: number;
  trail: THREE.Vector3[];
  tick: number;
}

/** What the rest of the game hears of a fight. */
export interface CombatEvents {
  damage(at: THREE.Vector3, amount: number, big: boolean): void;
  sound(name: string, volume?: number): void;
  punch(strength: number): void;
  /** He calls the storm. */
  storm(): void;
  /** Brightness of the sky's flash, 0 to 1. */
  flash(k: number): void;
}

/** Voltkit's attacks, from the button to the straw flying. */
export class Combat {
  /** Seconds left before each attack is ready. */
  readonly wait: Record<Attack, number> = { dart: 0, lance: 0, storm: 0 };
  /** 0 daylight, 1 the storm's dusk. */
  dusk = 0;
  private storm = 0;
  private shots: Shot[] = [];
  private later: { in: number; run: () => void }[] = [];
  private side: "R" | "L" = "L";
  private busy = 0;
  private bonk = 0;
  private gustAge = 9;

  constructor(
    private hero: Hero,
    private dummies: Dummy[],
    private fx: Effects,
    private tell: CombatEvents,
  ) {}

  private after(seconds: number, run: () => void) {
    this.later.push({ in: seconds, run });
  }

  /** The nearest standing dummy, those in front of him first. */
  target(range: number) {
    let best: Dummy | null = null,
      least = Infinity;
    for (const d of this.dummies) {
      const to = d.root.position.clone().sub(this.hero.at),
        far = Math.hypot(to.x, to.z);
      if (d.down || far > range) continue;
      const off = Math.abs(Math.atan2(Math.sin(Math.atan2(to.x, to.z) - this.hero.facing), Math.cos(Math.atan2(to.x, to.z) - this.hero.facing)));
      const cost = far + off * 0.9;
      if (cost < least) [least, best] = [cost, d];
    }
    return best;
  }

  /** Tries an attack; false while it still cools or another is under way. */
  use(what: Attack) {
    if (this.wait[what] > 0 || this.busy > 0 || this.hero.held > 0) return false;
    const foe = this.target(KIT[what].range),
      ahead = new V(Math.sin(this.hero.facing), 0, Math.cos(this.hero.facing)),
      spot = foe ? foe.root.position : this.hero.at.clone().addScaledVector(ahead, what === "storm" ? 3 : 6);
    this.wait[what] = KIT[what].cooldown;
    if (what === "dart") this.dart(foe, spot);
    if (what === "lance") this.lance(foe, spot);
    if (what === "storm") this.thunderstorm(spot.clone());
    return true;
  }

  private dart(foe: Dummy | null, spot: THREE.Vector3) {
    const { hero } = this;
    this.side = this.side === "R" ? "L" : "R";
    const side = this.side;
    this.busy = 0.24;
    hero.face(spot, 0.42);
    hero.motion.play(side === "R" ? "attackR" : "attackL");
    hero.power(0.5);
    hero.grasp(side, "hold", KIT.dart.fires);
    this.after(KIT.dart.fires, () => {
      hero.grasp(side, "open", 0.22);
      hero.feel("throwing", 0.26);
      this.fire("dart", side, foe, spot);
      this.tell.sound(`dart-${1 + Math.floor(Math.random() * 3)}`, 0.75);
      this.tell.punch(0.05);
    });
  }

  private lance(foe: Dummy | null, spot: THREE.Vector3) {
    const { hero, fx } = this;
    this.busy = 0.62;
    hero.held = 0.6;
    hero.face(spot, 0.9);
    hero.motion.play("lance");
    hero.feel("straining", 0.9);
    // His right hand closes round the light, the other balls up; then it lets go.
    hero.grasp("R", "hold", KIT.lance.fires);
    hero.grasp("L", "fist", 0.8);
    // Light runs into his hand while he winds up.
    for (let i = 0; i < 6; i++)
      this.after(i * 0.055, () => {
        const a = Math.random() * 6.28,
          far = hero.heart().add(new V(Math.cos(a) * 0.9, Math.random() * 0.7 - 0.2, Math.sin(a) * 0.9));
        hero.power(0.4 + i * 0.12);
        fx.bolt(() => far, () => hero.hand("R"), { wide: 0.05, stray: 0.16, life: 0.2, halvings: 3 });
      });
    this.after(KIT.lance.fires, () => {
      hero.feel("shouting", 0.5);
      hero.grasp("R", "open", 0.35);
      this.fire("lance", "R", foe, spot);
      const hand = hero.hand("R");
      fx.impact(hand, 0.75);
      fx.dust(hero.at, 6, 2.4, 0.3);
      this.tell.sound("lance");
      this.tell.punch(0.22);
    });
  }

  private fire(kind: Shot["kind"], side: "R" | "L", foe: Dummy | null, spot: THREE.Vector3) {
    const at = this.hero.hand(side),
      goal = foe && !foe.down ? foe.heart() : spot.clone().setY(at.y);
    const way = goal.sub(at).normalize();
    this.fx.mote({ shape: "flare", at, life: 0.16, size: [0.3, 0.55], color: PALE, alpha: 1.2, turn: Math.random() });
    this.fx.shine(at, 4);
    this.shots.push({ kind, at, way, left: KIT[kind].range + 0.8, age: 0, trail: [at.clone()], tick: 0 });
  }

  private thunderstorm(spot: THREE.Vector3) {
    const { hero, fx } = this;
    this.busy = 1.75;
    hero.held = 1.72;
    hero.face(spot, 1.75);
    hero.motion.play("storm");
    // Lips together while it gathers, then the call.
    hero.feel("gathering", 0.5);
    hero.grasp("both", "fist", 0.4);
    this.after(0.3, () => {
      hero.feel("shouting", 1.4);
      hero.grasp("both", "open", 1.3);
    });
    this.storm = 1.55;
    this.tell.sound("storm-call");
    this.tell.storm();
    this.after(0.32, () => {
      this.tell.sound("storm-open", 0.9);
      fx.ring(hero.at, 1.6, 0.4);
      fx.dust(hero.at, 9, 2.8, 0.36);
    });
    for (let i = 0; i < 14; i++)
      this.after(0.3 + i * 0.07, () => {
        hero.power(1);
        const a = Math.random() * 6.28,
          r = 0.5 + Math.random() * 0.5,
          end = hero.heart().add(new V(Math.cos(a) * r, Math.random() * 0.9 - 0.3, Math.sin(a) * r));
        fx.bolt(() => hero.heart(), () => end, { wide: 0.05, stray: 0.2, life: 0.2, halvings: 3 });
      });
    KIT.storm.bolts.forEach((t, i) => {
      const last = i === KIT.storm.bolts.length - 1;
      this.after(t, () => {
        const a = i * 2.2 + 0.6,
          at = last ? spot.clone() : spot.clone().add(new V(Math.cos(a) * 0.55, 0, Math.sin(a) * 0.55)),
          size = last ? 1.35 : 0.85;
        fx.thunder(at, size);
        this.gust(at, last ? 1 : 0.45);
        this.tell.sound(`bolt-${i + 1}`, last ? 1 : 0.8);
        this.tell.punch(last ? 0.62 : 0.28);
        this.tell.flash(last ? 0.17 : 0.08);
        for (const d of this.dummies) {
          const far = d.root.position.distanceTo(spot);
          if (far < KIT.storm.reach && !d.down) this.strike(d, KIT.storm.damage, at.clone().add(new V(0.02, 0, 0.3)), last ? 1.5 : 0.75, KIT.storm.stun, last);
        }
      });
    });
    this.after(2.1, () => this.tell.sound("storm-away", 0.6));
  }

  private gust(at: THREE.Vector3, strength: number) {
    moment.gust.value.set(at.x, at.z, 0, strength);
    this.gustAge = 0;
  }

  private strike(d: Dummy, damage: number, from: THREE.Vector3, force: number, stun = 0, big = false) {
    const at = d.heart(),
      near = Math.hypot(this.hero.at.x - d.root.position.x, this.hero.at.z - d.root.position.z);
    this.tell.damage(at.clone().setY(at.y + 0.75), damage, big);
    this.fx.straw(at, 3 + force * 5, 1.6 + force);
    if (d.hit(damage, from, force, stun)) {
      this.fx.straw(at, 20, 3.2);
      this.tell.punch(0.3);
      this.after(0.3, () => this.fx.dust(d.root.position, 10, 2.6, 0.42));
      this.after(0.5, () => {
        if (!this.hero.motion.doing && this.hero.pace < 0.2) this.cheer();
      });
    } else if (near < 1.25 && this.bonk <= 0 && this.busy <= 0.3) {
      // Stand too close to a training dummy, and it swings round and bonks you.
      this.bonk = 3;
      d.whirl();
      this.after(0.17, () => {
        this.hero.bump(d.root.position, 5.5);
        this.fx.mote({ shape: "flare", light: false, at: this.hero.heart(), life: 0.28, size: [0.3, 0.7], color: new THREE.Color("#fff0b0") });
        this.tell.sound("lance-stand-1");
        this.tell.punch(0.2);
      });
    }
  }

  private cheer() {
    this.hero.motion.play("victory", 1.95);
    this.hero.feel("cheering", 1.8);
    this.hero.grasp("both", "fist", 1.7);
  }

  private flyShots(dt: number) {
    this.shots = this.shots.filter((s) => {
      const step = Math.min(s.left, KIT[s.kind].speed * dt),
        from = s.at.clone();
      s.at.addScaledVector(s.way, step);
      s.left -= step;
      s.age += dt;
      s.trail.push(s.at.clone());
      if (s.trail.length > (s.kind === "dart" ? 9 : 12)) s.trail.shift();
      const wall = this.blocked(s.at);
      const hit = this.dummies.find((d) => !d.down && meets(from, s.at, d.heart(), 0.44));
      if (hit) {
        const k = KIT[s.kind];
        this.fx.impact(s.at, s.kind === "dart" ? 0.8 : 1.7, s.way);
        if (s.kind === "lance") {
          this.fx.ring(hit.root.position, 1.7, 0.42);
          this.fx.mote({ shape: "crack", lie: "flat", at: hit.root.position.clone().setY(hit.root.position.y + 0.12), life: 0.9, size: [0.9, 1.05], color: SPARK, alpha: 1.1, turn: Math.random() * 6 });
          this.gust(hit.root.position, 0.5);
        }
        this.strike(hit, k.damage, s.at.clone().addScaledVector(s.way, -1), s.kind === "dart" ? 0.42 : 1.15, s.kind === "lance" ? KIT.lance.stun : 0, s.kind === "lance");
        this.tell.sound(s.kind === "dart" ? "rod-zap-2" : `lance-hit-${1 + Math.floor(Math.random() * 2)}`, s.kind === "dart" ? 0.5 : 1);
        this.tell.punch(s.kind === "dart" ? 0.07 : 0.36);
        return false;
      }
      if (wall) {
        this.fx.impact(s.at, s.kind === "dart" ? 0.6 : 1.2, s.way.clone().negate());
        this.tell.sound("rod-zap-1", 0.4);
        return false;
      }
      if (s.left <= 0) this.fx.sparks(s.at, 5, 3);
      return s.left > 0;
    });
  }

  /** The log, the frog and the big rocks stop shots. */
  private blocked(at: THREE.Vector3) {
    if (at.y > 1.15) return false;
    return layout.pieces.some((p) =>
      (p.solid ?? []).some(([x = 0, z = 0, r = 0]) => {
        if (r < 0.5) return false;
        const a = THREE.MathUtils.degToRad(p.turn);
        return Math.hypot(at.x - p.x - x * Math.cos(a) - z * Math.sin(a), at.z - p.z + x * Math.sin(a) - z * Math.cos(a)) < r - 0.08;
      }),
    );
  }

  update(dt: number) {
    for (const k of ATTACKS) this.wait[k] = Math.max(0, this.wait[k] - dt);
    this.busy = Math.max(0, this.busy - dt);
    this.bonk = Math.max(0, this.bonk - dt);
    const due = this.later.filter((l) => (l.in -= dt) <= 0);
    this.later = this.later.filter((l) => l.in > 0);
    due.forEach((l) => l.run());
    this.flyShots(dt);
    for (const d of this.dummies) {
      if (d.update(dt)) this.fx.dust(d.root.position, 6, 1.6, 0.28);
      if (d.stunned > 0 && Math.random() < dt * 16) {
        const a = Math.random() * 6.28,
          foot = d.heart().add(new V(Math.cos(a) * 0.42, -0.5, Math.sin(a) * 0.42)),
          head = d.heart().add(new V(Math.cos(a + 2) * 0.4, 0.6, Math.sin(a + 2) * 0.4));
        this.fx.bolt(() => foot, () => head, { wide: 0.045, stray: 0.26, life: 0.22, halvings: 3 });
      }
    }
    this.storm = Math.max(0, this.storm - dt);
    this.dusk += ((this.storm > 0 ? 1 : 0) - this.dusk) * (1 - Math.exp(-dt * (this.storm > 0 ? 7 : 3.2)));
    this.gustAge += dt;
    const g = moment.gust.value;
    g.z = this.gustAge * 9;
    g.w *= Math.exp(-dt * 2.6);
  }

  /** Shots in flight, laid down among the other lights. */
  draw = () => {
    for (const s of this.shots) {
      const lance = s.kind === "lance",
        grow = Math.min(1, s.age / 0.05);
      if (s.trail.length > 1) {
        const wide = lance ? 0.2 : 0.12;
        this.fx.ribbons.line(s.trail, SPARK, (t) => wide * t ** 0.7, (t) => 1.25 * t * grow);
        if (lance) this.fx.ribbons.line(jagged(s.trail[0]!, s.at, 0.32, 4), PALE, (t) => 0.07 + 0.05 * t, (t) => 1.5 * t);
        else this.fx.ribbons.line(jagged(s.trail[0]!, s.at, 0.14, 3), PALE, () => 0.045, (t) => 1.1 * t);
      }
      const size = (lance ? 0.62 : 0.4) * grow;
      this.fx.light.along("glow", s.at, s.way, size * (lance ? 1.7 : 1.15), size * 0.8, SPARK, 1);
      this.fx.light.facing("flare", s.at, size * 0.95, PALE, 1.35, s.age * 14);
      this.fx.light.facing("glow", s.at, size * 0.36, PALE, 2.6);
      this.fx.light.flat("glow", s.at.clone().setY(0.2), size * 1.9, SPARK, 0.28);
      this.fx.shine(s.at, lance ? 6 : 3);
    }
  };
}

/** Whether a step from a to b passes within r of a spot. */
function meets(a: THREE.Vector3, b: THREE.Vector3, spot: THREE.Vector3, r: number) {
  const step = b.clone().sub(a),
    t = THREE.MathUtils.clamp(spot.clone().sub(a).dot(step) / Math.max(step.lengthSq(), 1e-6), 0, 1);
  const near = a.clone().addScaledVector(step, t);
  return Math.hypot(near.x - spot.x, near.z - spot.z) < r && Math.abs(near.y - spot.y) < 0.9;
}
