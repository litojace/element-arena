import * as THREE from "three";
import type { ClipName, HeroModel } from "./model";

const LOWER = /^(root|hips|leg|foot|toes|tail)/;
/** Clips that need the whole body, legs too, whatever he was doing. */
const WHOLE = new Set<ClipName>(["storm", "victory", "hit"]);

type Half = "lower" | "upper";

/** Plays his clips: legs and body apart, so he can run and throw at once. */
export class Motion {
  private mixer: THREE.AnimationMixer;
  private actions: Record<Half, Map<ClipName, THREE.AnimationAction>> = {
    lower: new Map(),
    upper: new Map(),
  };
  private playing: Record<Half, ClipName | null> = { lower: null, upper: null };
  private act: { name: ClipName; left: number } | null = null;

  constructor(model: HeroModel) {
    this.mixer = new THREE.AnimationMixer(model.root);
    for (const [name, clip] of Object.entries(model.clips) as [
      ClipName,
      THREE.AnimationClip,
    ][])
      for (const half of ["lower", "upper"] as const) {
        const part = new THREE.AnimationClip(
          `${name} ${half}`,
          clip.duration,
          clip.tracks.filter((t) => LOWER.test(t.name) === (half === "lower")),
        );
        const a = this.mixer.clipAction(part);
        if (name !== "idle" && name !== "run" && name !== "victory")
          a.setLoop(THREE.LoopOnce, 1).clampWhenFinished = true;
        this.actions[half].set(name, a);
      }
  }

  /** Starts a one-off. It ends on its own, or when another begins. */
  play(
    name: ClipName,
    seconds = this.actions.upper.get(name)!.getClip().duration,
  ) {
    this.act = { name, left: seconds };
    this.playing.upper = null;
    if (WHOLE.has(name)) this.playing.lower = null;
  }

  stop(name: ClipName) {
    if (this.act?.name === name) this.act = null;
  }

  get doing(): ClipName | null {
    return this.act?.name ?? null;
  }

  private fade(half: Half, to: ClipName, seconds: number) {
    if (this.playing[half] === to) return;
    const next = this.actions[half].get(to)!;
    this.playing[half] = to;
    for (const [name, a] of this.actions[half])
      if (name !== to && a.isRunning()) a.fadeOut(seconds);
    for (const [name, a] of this.actions[half])
      if (name !== to && a.paused && a.getEffectiveWeight() > 0)
        a.fadeOut(seconds);
    next.reset().setEffectiveWeight(1).fadeIn(seconds).play();
  }

  /** pace: 0 standing, 1 at full run. */
  update(dt: number, pace: number) {
    if (this.act && (this.act.left -= dt) <= 0.12) this.act = null;
    const base: ClipName = pace > 0.12 ? "run" : "idle",
      doing = this.act?.name;
    this.fade("upper", doing ?? base, doing ? 0.06 : 0.16);
    this.fade(
      "lower",
      doing && (WHOLE.has(doing) || base === "idle") ? doing : base,
      0.12,
    );
    for (const half of ["lower", "upper"] as const)
      this.actions[half].get("run")!.setEffectiveTimeScale(0.7 + 0.45 * pace);
    this.mixer.update(dt);
  }
}
